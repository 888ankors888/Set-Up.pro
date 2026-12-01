"""Статусы Free / Pro / Admin / Заблокирован, обращения заблокированных в поддержку и пуши администраторам.

В admin_meta.status теперь free, pro, admin, blocked. Старые paid и vip переводятся в pro при первом обращении,
trial (подарочный период) читается как pro. Pro со сроком в прошлом считается Free, Pro без срока бессрочный.
Admin = Pro + вход в админ-панель (аккаунт из ADMIN_LOGIN остаётся админом всегда).
Заблокированный: любой запрос с его токеном получает 423 (см. auth_api._user_from), кроме поддержки;
вход возвращает 423 и support_token. Пока админ не сменит статус, доступа нет.
Гость (не вошёл в аккаунт) статусом в базе не является.
"""
import logging
import threading
import time

from fastapi import HTTPException, Request
from pydantic import BaseModel, Field

import admin_api as M
import auth_api as A
import friends_api as FR

log = logging.getLogger('uvicorn.error')
DAY = 86400
STATUSES = ('free', 'pro', 'admin', 'blocked')
PRO_OLD = ('pro', 'paid', 'trial', 'vip')
UPSERT = 'INSERT INTO admin_meta (user_id,status,plan,paid_until,updated_at) VALUES (%s,%s,%s,%s,%s) ON CONFLICT (user_id) DO UPDATE SET status=EXCLUDED.status, plan=EXCLUDED.plan, paid_until=EXCLUDED.paid_until, updated_at=EXCLUDED.updated_at'
_lock = threading.Lock()
_ready = False
_migrated = False
_thr = {}
_O_EFF, _O_SCHEMA, _O_ROWS, _O_REASON = M._eff, M._schema, M._rows, FR._reason


def _throttle(key, limit, window):
    now = time.time()
    lst = [t for t in _thr.get(key, []) if now - t < window]
    if len(lst) >= limit:
        raise HTTPException(429, 'Слишком много сообщений, подождите')
    lst.append(now)
    _thr[key] = lst
    if len(_thr) > 5000:
        _thr.clear()


def _eff(status, until, now):
    if status == 'pro':
        status = 'paid'
    if status in ('blocked', 'admin'):
        return status
    return _O_EFF(status, until, now)


def _norm(s):
    if s in PRO_OLD:
        return 'pro'
    return s if s in STATUSES else 'free'


def _schema(cur):
    global _migrated
    _O_SCHEMA(cur)
    if _migrated:
        return
    with _lock:
        if _migrated:
            return
        cur.execute("UPDATE admin_meta SET status='pro', paid_until=NULL WHERE status='vip'")
        cur.execute("UPDATE admin_meta SET status='pro' WHERE status='paid'")
        cur.execute("UPDATE admin_meta SET status='free' WHERE status='expired'")
        cur.connection.commit()
        _migrated = True


def _rows(cur):
    out = _O_ROWS(cur)
    for r in out:
        r['status'] = _norm(r['status'])
        r['status_raw'] = _norm(r['status_raw'])
    return out


def _segment(rows, seg, now):
    if seg == 'expiring':
        return [r for r in rows if r['status'] == 'pro' and r['paid_until'] and now <= r['paid_until'] <= now + 7 * DAY]
    if seg == 'expired':
        return [r for r in rows if r['status'] == 'free' and r['status_raw'] == 'pro' and r['paid_until'] and r['paid_until'] < now]
    if seg == 'inactive':
        return [r for r in rows if r['last_sync'] and r['last_sync'] < now - 14 * DAY and r['entries'] > 0]
    if seg == 'nodata':
        return [r for r in rows if r['created'] < now - 3 * DAY and r['entries'] == 0 and r['habit_days'] == 0 and not r['sport']]
    if seg == 'new7':
        return [r for r in rows if r['created'] >= now - 7 * DAY]
    if seg == 'paying':
        return [r for r in rows if r['status'] == 'pro']
    if seg == 'trial':
        return [r for r in rows if r['status'] == 'pro' and r['plan'] == M.GIFT_PLAN]
    return rows


def _tier_info(login, created, meta, now, gift_used=False):
    if login.strip().lower() == M._admin_login() or (meta and meta[0] == 'admin'):
        return {'tier': 'admin', 'status': 'admin', 'plan': 'Admin', 'paid_until': None, 'days_left': None, 'gift': False, 'gift_expired': False, 'total_days': None}
    status, until, plan = meta if meta else ('trial', created + M._gift_days(created) * DAY, M.GIFT_PLAN)
    gift = (plan or '') == M.GIFT_PLAN
    if status == 'blocked':
        return {'tier': 'free', 'status': 'blocked', 'plan': plan or '', 'paid_until': until, 'days_left': 0, 'gift': False, 'gift_expired': False, 'total_days': None, 'blocked': True}
    tier = 'pro' if _eff(status, until, now) in ('paid', 'trial', 'vip') else 'free'
    lapsed = status in ('pro', 'paid', 'trial') and bool(until) and until < now
    legacy = ('trial' if gift else 'paid') if tier == 'pro' else ('expired' if lapsed else 'free')
    days = None
    if until:
        days = max(0, -(-(until - now) // DAY)) if until >= now else 0
    total = (M.GIFT_DAYS if gift_used else M._gift_days(created)) if gift else None
    return {'tier': tier, 'status': legacy, 'plan': plan or '', 'paid_until': until, 'days_left': days, 'gift': gift and tier == 'pro', 'gift_expired': gift and legacy == 'expired', 'total_days': total}


def _extend(cur, uid, created, days, plan, now):
    cur.execute('SELECT status, paid_until, plan FROM admin_meta WHERE user_id=%s', (uid,))
    row = cur.fetchone()
    cur_until = row[1] if row and row[1] else (created + M._gift_days(created) * DAY if not row else 0)
    until = max(now, cur_until) + days * DAY
    status = row[0] if row and row[0] in ('admin', 'blocked') else 'pro'
    new_plan = plan or ('Pro' if not row or row[2] == M.GIFT_PLAN else row[2])
    cur.execute(UPSERT, (uid, status, new_plan, until, now))
    return until


def _grant(cur, uid, created, days, label, now):
    cur.execute('SELECT status, paid_until, plan FROM admin_meta WHERE user_id=%s', (uid,))
    row = cur.fetchone()
    if row and row[0] == 'blocked':
        raise HTTPException(403, 'Аккаунт заблокирован')
    cur_until = row[1] if row and row[1] else (created + M._gift_days(created) * DAY if not row else 0)
    until = max(now, cur_until) + days * DAY
    keep = bool(row and row[0] in ('paid', 'vip', 'pro', 'admin') and row[2] != M.GIFT_PLAN)
    status = (row[0] if row[0] == 'admin' else 'pro') if keep else 'pro'
    plan = row[2] if keep else label
    cur.execute(UPSERT, (uid, status, plan, until, now))
    return until


def _is_admin(cur, uid, login):
    if login.strip().lower() == M._admin_login():
        return True
    M._schema(cur)
    cur.execute('SELECT status FROM admin_meta WHERE user_id=%s', (uid,))
    r = cur.fetchone()
    return bool(r and r[0] == 'admin')


def _admin(request, cur):
    uid, login, _ = A._user_from(request, cur)
    if not _is_admin(cur, uid, login):
        raise HTTPException(403, 'Нет доступа')
    M._schema(cur)
    return uid


def _reason(cur, row, now):
    r = _O_REASON(cur, row, now)
    if r:
        return r
    me = FR._user(cur, row[2])
    if not me or not FR._is_pro(cur, row[2], me[0], me[1], now):
        return 'visitor_not_pro'
    return ''


def _support_schema(cur):
    global _ready
    M._schema(cur)
    if _ready:
        return
    with _lock:
        if _ready:
            return
        cur.execute('CREATE TABLE IF NOT EXISTS support_msgs (id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, from_admin BOOLEAN NOT NULL DEFAULT FALSE, admin_id BIGINT, body TEXT NOT NULL, ts BIGINT NOT NULL)')
        cur.execute('CREATE INDEX IF NOT EXISTS support_user_idx ON support_msgs (user_id, id)')
        cur.execute('CREATE TABLE IF NOT EXISTS support_state (user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, admin_read BIGINT NOT NULL DEFAULT 0, user_read BIGINT NOT NULL DEFAULT 0)')
        cur.connection.commit()
        _ready = True


def _admin_ids(cur):
    cur.execute("SELECT u.id FROM users u LEFT JOIN admin_meta m ON m.user_id=u.id WHERE lower(u.login)=%s OR m.status='admin'", (M._admin_login(),))
    return [r[0] for r in cur.fetchall()]


def _push(uids, title, body, tag, url):
    try:
        from push_api import notify_async
        for u in uids:
            notify_async(u, title, body, tag, url)
    except Exception:
        log.exception('support push failed')


class SendIn(BaseModel):
    body: str = Field(min_length=1, max_length=2000)


class ReplyIn(BaseModel):
    user_id: int
    body: str = Field(min_length=1, max_length=2000)


def install_access_routes(app):
    if getattr(app.state, 'access_routes', False):
        return
    app.state.access_routes = True
    M.STATUSES = STATUSES
    M._eff, M._schema, M._rows, M._segment, M._tier_info = _eff, _schema, _rows, _segment, _tier_info
    M._extend, M._grant, M._admin = _extend, _grant, _admin
    FR._reason = _reason

    @app.get('/api/admin/me')
    def admin_me2(request: Request):
        with A._conn() as c, c.cursor() as cur:
            uid, login, _ = A._user_from(request, cur)
            return {'admin': _is_admin(cur, uid, login)}

    app.router.routes.insert(0, app.router.routes.pop())

    @app.get('/api/support/state')
    def s_state(request: Request):
        with A._conn() as c, c.cursor() as cur:
            uid, login, _ = A._user_from(request, cur, allow_blocked=True)
            _support_schema(cur)
            blocked = A._is_blocked(cur, uid)
            cur.execute('SELECT id, from_admin, body, ts FROM (SELECT id, from_admin, body, ts FROM support_msgs WHERE user_id=%s ORDER BY id DESC LIMIT 100) t ORDER BY id', (uid,))
            rows = cur.fetchall()
            if rows:
                cur.execute('INSERT INTO support_state (user_id, user_read) VALUES (%s,%s) ON CONFLICT (user_id) DO UPDATE SET user_read=GREATEST(support_state.user_read, EXCLUDED.user_read)', (uid, rows[-1][0]))
        return {'blocked': blocked, 'login': login, 'messages': [{'id': i, 'mine': not fa, 'body': b, 'ts': t} for i, fa, b, t in rows]}

    @app.post('/api/support/send')
    def s_send(body: SendIn, request: Request):
        text = body.body.strip()
        if not text:
            raise HTTPException(422, 'Введите сообщение')
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, login, _ = A._user_from(request, cur, allow_blocked=True)
            _support_schema(cur)
            if not A._is_blocked(cur, uid):
                raise HTTPException(403, 'Поддержка доступна, когда аккаунт заблокирован')
            _throttle('sp:%d' % uid, 10, 60)
            cur.execute('INSERT INTO support_msgs (user_id, from_admin, body, ts) VALUES (%s,FALSE,%s,%s) RETURNING id', (uid, text, now))
            mid = cur.fetchone()[0]
            admins = _admin_ids(cur)
        _push(admins, 'Поддержка: @' + login, text[:140], 'support:' + login.lower(), './admin.html')
        return {'ok': True, 'message': {'id': mid, 'mine': True, 'body': text, 'ts': now}}

    @app.get('/api/admin/support')
    def a_support(request: Request):
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            _support_schema(cur)
            cur.execute("SELECT u.id, u.login, COALESCE(m.status,''), l.body, l.ts, l.from_admin, (SELECT COUNT(*) FROM support_msgs x WHERE x.user_id=u.id AND NOT x.from_admin AND x.id > COALESCE(s.admin_read,0)) FROM users u JOIN (SELECT DISTINCT user_id FROM support_msgs) t ON t.user_id=u.id LEFT JOIN admin_meta m ON m.user_id=u.id LEFT JOIN support_state s ON s.user_id=u.id JOIN LATERAL (SELECT body, ts, from_admin FROM support_msgs WHERE user_id=u.id ORDER BY id DESC LIMIT 1) l ON TRUE ORDER BY l.ts DESC LIMIT 200")
            items = [{'user_id': i, 'login': lg, 'blocked': st == 'blocked', 'last': b[:100], 'ts': ts, 'mine': fa, 'unread': int(n)} for i, lg, st, b, ts, fa, n in cur.fetchall()]
        return {'items': items, 'unread': sum(x['unread'] for x in items)}

    @app.get('/api/admin/support/thread')
    def a_thread(user_id: int, request: Request):
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            _support_schema(cur)
            cur.execute('SELECT u.login, COALESCE(m.status, %s) FROM users u LEFT JOIN admin_meta m ON m.user_id=u.id WHERE u.id=%s', ('', user_id))
            u = cur.fetchone()
            if not u:
                raise HTTPException(404, 'Пользователь не найден')
            cur.execute('SELECT id, from_admin, body, ts FROM (SELECT id, from_admin, body, ts FROM support_msgs WHERE user_id=%s ORDER BY id DESC LIMIT 200) t ORDER BY id', (user_id,))
            rows = cur.fetchall()
            if rows:
                cur.execute('INSERT INTO support_state (user_id, admin_read) VALUES (%s,%s) ON CONFLICT (user_id) DO UPDATE SET admin_read=GREATEST(support_state.admin_read, EXCLUDED.admin_read)', (user_id, rows[-1][0]))
        return {'login': u[0], 'blocked': u[1] == 'blocked', 'messages': [{'id': i, 'mine': fa, 'body': b, 'ts': t} for i, fa, b, t in rows]}

    @app.post('/api/admin/support/reply')
    def a_reply(body: ReplyIn, request: Request):
        text = body.body.strip()
        if not text:
            raise HTTPException(422, 'Введите сообщение')
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            aid = _admin(request, cur)
            _support_schema(cur)
            cur.execute('SELECT 1 FROM users WHERE id=%s', (body.user_id,))
            if not cur.fetchone():
                raise HTTPException(404, 'Пользователь не найден')
            cur.execute('INSERT INTO support_msgs (user_id, from_admin, admin_id, body, ts) VALUES (%s,TRUE,%s,%s,%s) RETURNING id', (body.user_id, aid, text, now))
            mid = cur.fetchone()[0]
        _push([body.user_id], 'Ответ поддержки Set-Up', text[:140], 'support', './')
        return {'ok': True, 'message': {'id': mid, 'mine': True, 'body': text, 'ts': now}}
