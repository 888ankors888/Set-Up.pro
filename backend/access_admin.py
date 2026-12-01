"""Админ-панель: массовая смена статуса, безвозвратное удаление пользователей и очистка базы данных.

Удаление и очистка требуют слово УДАЛИТЬ и пароль администратора.
Главный администратор — аккаунт из ADMIN_LOGIN (ankors). Только он назначает и снимает статус admin; остальные
администраторы (статус admin) меняют статусы только обычных пользователей. Удаление недоступно для
администраторов (ADMIN_LOGIN, логины из PROTECTED_LOGINS, статус admin) и для самого запрашивающего.
При удалении сначала чистятся все таблицы, ссылающиеся на users (по каталогу PostgreSQL), затем сама запись;
отдельно стираются коды, журнал друзей и метки прочтения чата.
"""
import logging
import time
from types import SimpleNamespace

from fastapi import HTTPException, Request
from pydantic import BaseModel, Field

import access_unblock as U
import admin_api as M
import auth_api as A

log = logging.getLogger('uvicorn.error')
DAY = 86400
STATUSES = ('free', 'pro', 'admin', 'blocked')
WORD = 'УДАЛИТЬ'
PROTECTED_LOGINS = ('admin',)
FK_SQL = "SELECT c.conrelid::regclass::text, a.attname FROM pg_constraint c JOIN pg_attribute a ON a.attrelid=c.conrelid AND a.attnum = ANY(c.conkey) WHERE c.contype='f' AND c.confrelid='users'::regclass"
SET_STATUS = 'INSERT INTO admin_meta (user_id,status,plan,paid_until,updated_at) VALUES (%s,%s,%s,%s,%s) ON CONFLICT (user_id) DO UPDATE SET status=EXCLUDED.status, paid_until=EXCLUDED.paid_until, updated_at=EXCLUDED.updated_at'


class StatusIn(BaseModel):
    user_ids: list[int] = Field(min_length=1, max_length=500)
    status: str = Field(max_length=10)


class DangerIn(BaseModel):
    user_ids: list[int] = Field(default_factory=list, max_length=500)
    confirm: str = Field(max_length=20)
    password: str = Field(max_length=128)


def _danger(request, cur, body):
    import access_api as X
    uid = X._admin(request, cur)
    if body.confirm.strip().upper() != WORD:
        raise HTTPException(422, 'Введите слово ' + WORD)
    A._throttle('adm:%d' % uid)
    cur.execute('SELECT pw_hash FROM users WHERE id=%s', (uid,))
    row = cur.fetchone()
    if not row or not A._check_pw(body.password, row[0]):
        raise HTTPException(401, 'Неверный пароль')
    return uid


def _is_root(login):
    return login.strip().lower() == M._admin_login()


def _is_protected(login, status):
    name = login.strip().lower()
    return name == M._admin_login() or name in PROTECTED_LOGINS or status == 'admin'


def _is_root_uid(cur, uid):
    cur.execute('SELECT login FROM users WHERE id=%s', (uid,))
    row = cur.fetchone()
    return bool(row and _is_root(row[0]))


def _targets(cur, ids, me, root=False):
    cur.execute("SELECT u.id, u.login, COALESCE(m.status,'') FROM users u LEFT JOIN admin_meta m ON m.user_id=u.id WHERE u.id = ANY(%s)", (list(set(ids)),))
    ok, skipped = [], []
    for uid, login, st in cur.fetchall():
        if uid == me:
            skipped.append({'login': login, 'reason': 'это вы'})
        elif root and not _is_root(login):
            ok.append((uid, login, st))
        elif _is_protected(login, st):
            skipped.append({'login': login, 'reason': 'администратор'})
        else:
            ok.append((uid, login, st))
    return ok, skipped


def _try(cur, sql, params=()):
    try:
        with cur.connection.transaction():
            cur.execute(sql, params)
            return cur.rowcount
    except Exception:
        return None


def install_admin_tools(app):
    if getattr(app.state, 'admin_tools', False):
        return
    app.state.admin_tools = True

    @app.post('/api/admin/users/status')
    def bulk_status(body: StatusIn, request: Request):
        import access_api as X
        if body.status not in STATUSES:
            raise HTTPException(422, 'Неизвестный статус')
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            me = X._admin(request, cur)
            root = _is_root_uid(cur, me)
            if body.status == 'admin' and not root:
                raise HTTPException(403, 'Администраторов назначает только главный администратор')
            ok, skipped = _targets(cur, body.user_ids, me, root)
            changed = 0
            for uid, login, st in ok:
                if body.status == 'blocked':
                    try:
                        U._remember({'body': SimpleNamespace(status='blocked', user_id=uid)})
                    except Exception:
                        log.exception('remember status failed')
                cur.execute('SELECT paid_until FROM admin_meta WHERE user_id=%s', (uid,))
                row = cur.fetchone()
                until = row[0] if row else None
                if body.status == 'pro' and until and until < now:
                    until = None
                cur.execute(SET_STATUS, (uid, body.status, '', until, now))
                changed += 1
            M._cache.clear()
        return {'ok': True, 'changed': changed, 'skipped': skipped}

    @app.post('/api/admin/users/delete')
    def bulk_delete(body: DangerIn, request: Request):
        if not body.user_ids:
            raise HTTPException(422, 'Никто не выбран')
        with A._conn() as c, c.cursor() as cur:
            me = _danger(request, cur, body)
            ok, skipped = _targets(cur, body.user_ids, me)
            ids = [u[0] for u in ok]
            if ids:
                cur.execute(FK_SQL)
                refs = cur.fetchall()
                for _ in range(3):
                    for tbl, col in refs:
                        _try(cur, 'DELETE FROM ' + tbl + ' WHERE "' + col + '" = ANY(%s)', (ids,))
                _try(cur, 'DELETE FROM codes WHERE user_id = ANY(%s)', (ids,))
                _try(cur, 'DELETE FROM friend_log WHERE owner_id = ANY(%s) OR friend_id = ANY(%s)', (ids, ids))
                _try(cur, 'DELETE FROM chat_reads WHERE peer_id = ANY(%s)', (ids,))
                cur.execute('DELETE FROM users WHERE id = ANY(%s)', (ids,))
            M._cache.clear()
        return {'ok': True, 'deleted': len(ids), 'skipped': skipped}

    @app.post('/api/admin/db/cleanup')
    def db_cleanup(body: DangerIn, request: Request):
        now = int(time.time())
        removed = {}
        with A._conn() as c, c.cursor() as cur:
            _danger(request, cur, body)
            jobs = (
                ('просроченные сессии', 'DELETE FROM tokens WHERE expires < %s', (now,)),
                ('просроченные коды', 'DELETE FROM codes WHERE expires < %s', (now,)),
                ('закрытые приглашения', "DELETE FROM friend_access WHERE status IN ('declined','revoked') AND updated_at < %s", (now - 30 * DAY,)),
                ('старые приглашения', "DELETE FROM friend_access WHERE status='pending' AND created_at < %s", (now - 30 * DAY,)),
                ('журнал друзей', 'DELETE FROM friend_log WHERE ts < %s OR owner_id NOT IN (SELECT id FROM users) OR friend_id NOT IN (SELECT id FROM users)', (now - 180 * DAY,)),
                ('метки чата', 'DELETE FROM chat_reads WHERE peer_id NOT IN (SELECT id FROM users)', ()),
                ('сообщения без аккаунта', 'DELETE FROM chat_messages WHERE sender_id NOT IN (SELECT id FROM users)', ()),
                ('запомненные статусы', 'DELETE FROM status_prev WHERE user_id NOT IN (SELECT id FROM users)', ()),
            )
            for name, sql, params in jobs:
                removed[name] = _try(cur, sql, params)
        vacuum = False
        try:
            import psycopg
            with psycopg.connect(A._url(), autocommit=True, connect_timeout=10) as vc:
                vc.execute('VACUUM (ANALYZE)')
            vacuum = True
        except Exception:
            log.exception('vacuum failed')
        return {'ok': True, 'removed': removed, 'vacuum': vacuum}
