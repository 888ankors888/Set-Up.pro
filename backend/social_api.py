"""Группы контактов в «Совместном доступе» и мини-чат между аккаунтами.

Группы личные: каждый пользователь группирует людей в своих двух списках — «Доступ ко мне» (kind='share',
владелец доступа) и «Войти в другой аккаунт» (kind='mine', получатель доступа). Группа — только способ
организации; права выдаются как раньше, но владелец может одним действием применить права ко всей группе.

Чат доступен между друзьями (принятая запись доступа в любую сторону), если ни один из двоих не выключил
чат в своей записи (friend_access.chat).
Сообщения хранятся парой (меньший id, больший id), на пару хранится не более KEEP последних сообщений.
"""
import json
import threading
import time

from fastapi import HTTPException, Request
from pydantic import BaseModel, Field

import auth_api as A
import friends_api as FR

DAY = 86400
KINDS = ('share', 'mine')
MAX_GROUPS = 10
MAX_MSG = 1000
KEEP = 500
_lock = threading.Lock()
_ready = False
_thr = {}


def _schema(cur):
    global _ready
    FR._schema(cur)
    if _ready:
        return
    with _lock:
        if _ready:
            return
        cur.execute('CREATE TABLE IF NOT EXISTS friend_groups (id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, kind TEXT NOT NULL, name TEXT NOT NULL, created_at BIGINT NOT NULL)')
        cur.execute('CREATE TABLE IF NOT EXISTS friend_group_members (user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, access_id BIGINT NOT NULL REFERENCES friend_access(id) ON DELETE CASCADE, group_id BIGINT NOT NULL REFERENCES friend_groups(id) ON DELETE CASCADE, PRIMARY KEY (user_id, access_id))')
        cur.execute('CREATE TABLE IF NOT EXISTS chat_messages (id BIGSERIAL PRIMARY KEY, user_lo BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, user_hi BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, sender_id BIGINT NOT NULL, body TEXT NOT NULL, ts BIGINT NOT NULL)')
        cur.execute('CREATE INDEX IF NOT EXISTS chat_pair_idx ON chat_messages (user_lo, user_hi, id)')
        cur.execute('CREATE TABLE IF NOT EXISTS chat_reads (user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, peer_id BIGINT NOT NULL, last_id BIGINT NOT NULL DEFAULT 0, PRIMARY KEY (user_id, peer_id))')
        cur.connection.commit()
        _ready = True


def _throttle(key, limit, window):
    now = time.time()
    lst = [t for t in _thr.get(key, []) if now - t < window]
    if len(lst) >= limit:
        raise HTTPException(429, 'Слишком много действий, подождите')
    lst.append(now)
    _thr[key] = lst
    if len(_thr) > 5000:
        _thr.clear()


def _clean_name(name):
    n = ' '.join(str(name).split())
    if not n:
        raise HTTPException(422, 'Введите название группы')
    return n[:30]


def _peers(cur, uid):
    """{id собеседника: логин} для всех друзей, с кем чат не выключен ни одной из сторон."""
    cur.execute("SELECT a.owner_id, a.friend_id, uo.login, uf.login, a.chat FROM friend_access a JOIN users uo ON uo.id=a.owner_id JOIN users uf ON uf.id=a.friend_id WHERE a.status='accepted' AND (a.owner_id=%s OR a.friend_id=%s)", (uid, uid))
    out, off = {}, set()
    for oid, fid, ol, fl, chat in cur.fetchall():
        pid, pl = (fid, fl) if oid == uid else (oid, ol)
        out[pid] = pl
        if not chat:
            off.add(pid)
    return {k: v for k, v in out.items() if k not in off}


def _peer(cur, uid, login):
    lg = str(login).strip().lstrip('@').lower()
    for pid, pl in _peers(cur, uid).items():
        if pl.lower() == lg:
            return pid, pl
    raise HTTPException(404, 'Чат с этим человеком недоступен: вы не друзья или чат выключен')


def _pair(a, b):
    return (a, b) if a < b else (b, a)


def _group(cur, gid):
    cur.execute('SELECT id, user_id, kind, name FROM friend_groups WHERE id=%s', (gid,))
    return cur.fetchone()


class GCreate(BaseModel):
    kind: str = Field(max_length=8)
    name: str = Field(min_length=1, max_length=60)


class GRename(BaseModel):
    id: int
    name: str = Field(min_length=1, max_length=60)


class GId(BaseModel):
    id: int


class GAssign(BaseModel):
    access_id: int
    group_id: int | None = None


class GPerms(BaseModel):
    id: int
    perms: dict
    days: int | None = Field(default=None, ge=1, le=3650)
    chat: bool | None = None


class SendIn(BaseModel):
    login: str = Field(min_length=1, max_length=41)
    body: str = Field(min_length=1, max_length=MAX_MSG * 2)


def install_social_routes(app):
    if getattr(app.state, 'social_routes', False):
        return
    app.state.social_routes = True

    def who(request, cur):
        uid, login, _ = A._user_from(request, cur)
        _schema(cur)
        return uid, login

    # ---------- группы ----------
    @app.get('/api/friends/groups')
    def g_list(request: Request):
        with A._conn() as c, c.cursor() as cur:
            uid, _ = who(request, cur)
            cur.execute('SELECT id, kind, name FROM friend_groups WHERE user_id=%s ORDER BY id', (uid,))
            groups = {r[0]: {'id': r[0], 'kind': r[1], 'name': r[2], 'members': []} for r in cur.fetchall()}
            cur.execute('SELECT group_id, access_id FROM friend_group_members WHERE user_id=%s', (uid,))
            for gid, aid in cur.fetchall():
                if gid in groups:
                    groups[gid]['members'].append(aid)
        return {'groups': list(groups.values()), 'max': MAX_GROUPS}

    @app.post('/api/friends/groups/create')
    def g_create(body: GCreate, request: Request):
        if body.kind not in KINDS:
            raise HTTPException(422, 'Неверный тип группы')
        name = _clean_name(body.name)
        with A._conn() as c, c.cursor() as cur:
            uid, _ = who(request, cur)
            _throttle('gc:%d' % uid, 30, 3600)
            cur.execute('SELECT COUNT(*) FROM friend_groups WHERE user_id=%s AND kind=%s', (uid, body.kind))
            if cur.fetchone()[0] >= MAX_GROUPS:
                raise HTTPException(409, 'Можно создать не более %d групп' % MAX_GROUPS)
            cur.execute('SELECT 1 FROM friend_groups WHERE user_id=%s AND kind=%s AND lower(name)=lower(%s)', (uid, body.kind, name))
            if cur.fetchone():
                raise HTTPException(409, 'Группа с таким названием уже есть')
            cur.execute('INSERT INTO friend_groups (user_id, kind, name, created_at) VALUES (%s,%s,%s,%s) RETURNING id', (uid, body.kind, name, int(time.time())))
            gid = cur.fetchone()[0]
        return {'id': gid, 'name': name}

    @app.post('/api/friends/groups/rename')
    def g_rename(body: GRename, request: Request):
        name = _clean_name(body.name)
        with A._conn() as c, c.cursor() as cur:
            uid, _ = who(request, cur)
            g = _group(cur, body.id)
            if not g or g[1] != uid:
                raise HTTPException(404, 'Группа не найдена')
            cur.execute('SELECT 1 FROM friend_groups WHERE user_id=%s AND kind=%s AND lower(name)=lower(%s) AND id<>%s', (uid, g[2], name, g[0]))
            if cur.fetchone():
                raise HTTPException(409, 'Группа с таким названием уже есть')
            cur.execute('UPDATE friend_groups SET name=%s WHERE id=%s', (name, g[0]))
        return {'ok': True}

    @app.post('/api/friends/groups/delete')
    def g_delete(body: GId, request: Request):
        with A._conn() as c, c.cursor() as cur:
            uid, _ = who(request, cur)
            g = _group(cur, body.id)
            if not g or g[1] != uid:
                raise HTTPException(404, 'Группа не найдена')
            cur.execute('DELETE FROM friend_groups WHERE id=%s', (g[0],))
        return {'ok': True}

    @app.post('/api/friends/groups/assign')
    def g_assign(body: GAssign, request: Request):
        with A._conn() as c, c.cursor() as cur:
            uid, _ = who(request, cur)
            row = FR._access(cur, body.access_id)
            if not row:
                raise HTTPException(404, 'Доступ не найден')
            if row[1] == uid and row[3] in ('pending', 'accepted'):
                role = 'share'
            elif row[2] == uid and row[3] == 'accepted':
                role = 'mine'
            else:
                raise HTTPException(404, 'Доступ не найден')
            if body.group_id is None or body.group_id == 0:
                cur.execute('DELETE FROM friend_group_members WHERE user_id=%s AND access_id=%s', (uid, row[0]))
            else:
                g = _group(cur, body.group_id)
                if not g or g[1] != uid or g[2] != role:
                    raise HTTPException(404, 'Группа не найдена')
                cur.execute('INSERT INTO friend_group_members (user_id, access_id, group_id) VALUES (%s,%s,%s) ON CONFLICT (user_id, access_id) DO UPDATE SET group_id=EXCLUDED.group_id', (uid, row[0], g[0]))
        return {'ok': True}

    @app.post('/api/friends/groups/perms')
    def g_perms(body: GPerms, request: Request):
        now = int(time.time())
        perms = FR._clean_perms(body.perms)
        with A._conn() as c, c.cursor() as cur:
            uid, _ = who(request, cur)
            _throttle('gp:%d' % uid, 30, 3600)
            g = _group(cur, body.id)
            if not g or g[1] != uid or g[2] != 'share':
                raise HTTPException(404, 'Группа не найдена')
            cur.execute("SELECT a.id, a.status, a.friend_id FROM friend_group_members m JOIN friend_access a ON a.id=m.access_id WHERE m.group_id=%s AND m.user_id=%s AND a.owner_id=%s AND a.status IN ('pending','accepted')", (g[0], uid, uid))
            rows = cur.fetchall()
            if not rows:
                raise HTTPException(422, 'В группе нет участников')
            if any(perms.values()):
                me = FR._user(cur, uid)
                if not FR._is_pro(cur, uid, me[0], me[1], now):
                    raise HTTPException(403, 'Открыть разделы можно на тарифе Pro')
            for aid, st, fid in rows:
                exp = ((now + body.days * DAY) if body.days else None) if st == 'accepted' else None
                cur.execute('UPDATE friend_access SET perms=%s, days=%s, expires=%s, updated_at=%s, chat=COALESCE(%s, chat) WHERE id=%s', (json.dumps(perms), body.days, exp, now, body.chat, aid))
                FR._log(cur, aid, uid, fid, 'update', 'group:' + json.dumps(perms))
        return {'ok': True, 'count': len(rows)}

    # ---------- мини-чат ----------
    @app.get('/api/chat/threads')
    def c_threads(request: Request):
        with A._conn() as c, c.cursor() as cur:
            uid, _ = who(request, cur)
            out, total = [], 0
            for pid, pl in _peers(cur, uid).items():
                lo, hi = _pair(uid, pid)
                cur.execute('SELECT id, sender_id, body, ts FROM chat_messages WHERE user_lo=%s AND user_hi=%s ORDER BY id DESC LIMIT 1', (lo, hi))
                last = cur.fetchone()
                cur.execute('SELECT last_id FROM chat_reads WHERE user_id=%s AND peer_id=%s', (uid, pid))
                r = cur.fetchone()
                cur.execute('SELECT COUNT(*) FROM chat_messages WHERE user_lo=%s AND user_hi=%s AND sender_id<>%s AND id>%s', (lo, hi, uid, r[0] if r else 0))
                unread = cur.fetchone()[0]
                total += unread
                out.append({'login': pl, 'unread': unread, 'last': ({'body': last[2][:80], 'ts': last[3], 'mine': last[1] == uid} if last else None)})
        return {'threads': out, 'unread': total}

    @app.get('/api/chat/messages')
    def c_messages(login: str, request: Request, after: int = 0):
        with A._conn() as c, c.cursor() as cur:
            uid, _ = who(request, cur)
            pid, pl = _peer(cur, uid, login)
            lo, hi = _pair(uid, pid)
            cur.execute('SELECT id, sender_id, body, ts FROM (SELECT id, sender_id, body, ts FROM chat_messages WHERE user_lo=%s AND user_hi=%s AND id>%s ORDER BY id DESC LIMIT 100) t ORDER BY id', (lo, hi, max(0, after)))
            msgs = [{'id': i, 'mine': s == uid, 'body': b, 'ts': t} for i, s, b, t in cur.fetchall()]
            cur.execute('SELECT COALESCE(MAX(id),0) FROM chat_messages WHERE user_lo=%s AND user_hi=%s', (lo, hi))
            mx = cur.fetchone()[0]
            if mx:
                cur.execute('INSERT INTO chat_reads (user_id, peer_id, last_id) VALUES (%s,%s,%s) ON CONFLICT (user_id, peer_id) DO UPDATE SET last_id=GREATEST(chat_reads.last_id, EXCLUDED.last_id)', (uid, pid, mx))
            cur.execute('SELECT last_id FROM chat_reads WHERE user_id=%s AND peer_id=%s', (pid, uid))
            pr = cur.fetchone()
        return {'peer': pl, 'messages': msgs, 'peer_read': pr[0] if pr else 0}

    @app.post('/api/chat/send')
    def c_send(body: SendIn, request: Request):
        text = body.body.strip()
        if not text:
            raise HTTPException(422, 'Введите сообщение')
        if len(text) > MAX_MSG:
            raise HTTPException(422, 'Сообщение длиннее %d символов' % MAX_MSG)
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, _ = who(request, cur)
            _throttle('cs:%d' % uid, 40, 60)
            pid, pl = _peer(cur, uid, body.login)
            lo, hi = _pair(uid, pid)
            cur.execute('INSERT INTO chat_messages (user_lo, user_hi, sender_id, body, ts) VALUES (%s,%s,%s,%s,%s) RETURNING id', (lo, hi, uid, text, now))
            mid = cur.fetchone()[0]
            cur.execute('INSERT INTO chat_reads (user_id, peer_id, last_id) VALUES (%s,%s,%s) ON CONFLICT (user_id, peer_id) DO UPDATE SET last_id=GREATEST(chat_reads.last_id, EXCLUDED.last_id)', (uid, pid, mid))
            cur.execute('DELETE FROM chat_messages WHERE id IN (SELECT id FROM chat_messages WHERE user_lo=%s AND user_hi=%s ORDER BY id DESC OFFSET %s)', (lo, hi, KEEP))
        return {'ok': True, 'message': {'id': mid, 'mine': True, 'body': text, 'ts': now}}

    # пуш-уведомления о сообщениях и приглашениях; ошибка там не должна ронять остальной API
    try:
        from push_api import install_push_routes
        install_push_routes(app)
    except Exception:
        import logging
        logging.getLogger('uvicorn.error').exception('push routes failed')
