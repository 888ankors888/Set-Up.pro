"""Поиск аккаунтов, запросы в друзья с настройкой доступов, чат до дружбы и удаление из друзей.

Поиск: GET /api/users/search?q=... — логины, начинающиеся с введённых символов (от 2 символов, до 8 штук),
с отметкой отношения: friend / out (запрос отправлен) / in (запрос пришёл) / none.
Принятие запроса: POST /api/friends/accept — как /api/friends/respond, но принимающий сразу задаёт, что откроет
пригласившему (по умолчанию всё закрыто), срок и группу.
Удаление: POST /api/friends/remove {login, scope: 'me'|'both'} — все доступы между двумя закрываются в обоих случаях
(дружба взаимная), группы удаляются; переписка: 'me' — скрывается только у удаляющего (chat_hidden), 'both' — удаляется у обоих.
Чат: пока люди не друзья, между ними доступен только чат (никакие разделы не открываются без принятого запроса).
Чат с незнакомыми ограничен по частоте. Если друг выключил чат в своей записи, чат закрыт и для него.
Модуль подключается из push_api.install_push_routes и подменяет _peers/_peer в social_api.
"""
import json
import threading
import time

from fastapi import HTTPException, Request
from pydantic import BaseModel, Field

import auth_api as A
import friends_api as FR
import social_api as S

DAY = 86400
_orig_peers = S._peers
_hid_ready = False
_hid_lock = threading.Lock()


def _hid_schema(cur):
    global _hid_ready
    if _hid_ready:
        return
    with _hid_lock:
        if _hid_ready:
            return
        cur.execute('CREATE TABLE IF NOT EXISTS chat_hidden (user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, peer_id BIGINT NOT NULL, up_to BIGINT NOT NULL, PRIMARY KEY (user_id, peer_id))')
        cur.connection.commit()
        _hid_ready = True


def _chat_off(cur, uid):
    cur.execute("SELECT owner_id, friend_id FROM friend_access WHERE status='accepted' AND NOT chat AND (owner_id=%s OR friend_id=%s)", (uid, uid))
    return {(f if o == uid else o) for o, f in cur.fetchall()}


def _partners(cur, uid):
    cur.execute('SELECT DISTINCT CASE WHEN user_lo=%s THEN user_hi ELSE user_lo END FROM chat_messages WHERE user_lo=%s OR user_hi=%s', (uid, uid, uid))
    ids = [r[0] for r in cur.fetchall()]
    if not ids:
        return {}
    cur.execute('SELECT id, login FROM users WHERE id = ANY(%s)', (ids,))
    return dict(cur.fetchall())


def peers(cur, uid):
    """Друзья с включённым чатом плюс те, с кем уже есть переписка."""
    out = dict(_orig_peers(cur, uid))
    off = _chat_off(cur, uid)
    for pid, pl in _partners(cur, uid).items():
        if pid not in off and pid != uid:
            out[pid] = pl
    return out


def peer(cur, uid, login):
    """Писать можно любому существующему аккаунту, если чат не выключен в записи дружбы."""
    lg = str(login).strip().lstrip('@').lower()
    cur.execute('SELECT id, login FROM users WHERE lower(login)=%s', (lg,))
    row = cur.fetchone()
    if not row or row[0] == uid:
        raise HTTPException(404, 'Пользователь не найден')
    if row[0] in _chat_off(cur, uid):
        raise HTTPException(404, 'Чат с этим человеком выключен')
    return row[0], row[1]


def _is_friend(cur, a, b):
    cur.execute("SELECT 1 FROM friend_access WHERE status='accepted' AND ((owner_id=%s AND friend_id=%s) OR (owner_id=%s AND friend_id=%s)) LIMIT 1", (a, b, b, a))
    return bool(cur.fetchone())


class AcceptIn(BaseModel):
    id: int
    perms: dict | None = None
    days: int | None = Field(default=None, ge=1, le=3650)
    chat: bool | None = None
    group_id: int | None = None


class RemoveIn(BaseModel):
    login: str = Field(min_length=1, max_length=41)
    scope: str = Field(default='me', max_length=4)


def _wrap(app, path, method, make):
    for route in app.router.routes:
        dep = getattr(route, 'dependant', None)
        if getattr(route, 'path', None) != path or dep is None or method not in (getattr(route, 'methods', None) or ()):
            continue
        if getattr(dep.call, '_people_wrapped', False):
            continue
        wrapper = make(dep.call)
        wrapper._people_wrapped = True
        dep.call = wrapper


def _make_send(orig):
    def wrapper(**kw):
        body = kw['body']
        with A._conn() as c, c.cursor() as cur:
            uid, _login, _ = A._user_from(kw['request'], cur)
            lg = str(body.login).strip().lstrip('@').lower()
            cur.execute('SELECT id FROM users WHERE lower(login)=%s', (lg,))
            row = cur.fetchone()
            if row and row[0] != uid and not _is_friend(cur, uid, row[0]):
                S._throttle('st:%d' % uid, 40, 3600)
                S._throttle('st:%d:%d' % (uid, row[0]), 20, 3600)
        return orig(**kw)
    return wrapper


def _make_messages(orig):
    """Сообщения, удалённые «только у меня», не отдаются удалившему."""
    def wrapper(**kw):
        try:
            with A._conn() as c, c.cursor() as cur:
                uid, _login, _ = A._user_from(kw['request'], cur)
                S._schema(cur)
                _hid_schema(cur)
                lg = str(kw.get('login', '')).strip().lstrip('@').lower()
                cur.execute('SELECT h.up_to FROM chat_hidden h JOIN users u ON u.id=h.peer_id WHERE h.user_id=%s AND lower(u.login)=%s', (uid, lg))
                r = cur.fetchone()
                if r:
                    kw['after'] = max(int(kw.get('after') or 0), int(r[0]))
        except Exception:
            pass
        return orig(**kw)
    return wrapper


def _make_threads(orig):
    def wrapper(**kw):
        res = orig(**kw)
        try:
            with A._conn() as c, c.cursor() as cur:
                uid, _login, _ = A._user_from(kw['request'], cur)
                S._schema(cur)
                _hid_schema(cur)
                cur.execute('SELECT h.up_to, u.id, u.login FROM chat_hidden h JOIN users u ON u.id=h.peer_id WHERE h.user_id=%s', (uid,))
                hid = {lg.lower(): (pid, up) for up, pid, lg in cur.fetchall()}
                keep = []
                for t in res.get('threads', []):
                    h = hid.get(str(t.get('login', '')).lower())
                    if h:
                        pid, up = h
                        lo, hi = S._pair(uid, pid)
                        cur.execute('SELECT id, sender_id, body, ts FROM chat_messages WHERE user_lo=%s AND user_hi=%s AND id>%s ORDER BY id DESC LIMIT 1', (lo, hi, up))
                        last = cur.fetchone()
                        cur.execute('SELECT last_id FROM chat_reads WHERE user_id=%s AND peer_id=%s', (uid, pid))
                        rd = cur.fetchone()
                        cur.execute('SELECT COUNT(*) FROM chat_messages WHERE user_lo=%s AND user_hi=%s AND sender_id<>%s AND id>%s', (lo, hi, uid, max(up, rd[0] if rd else 0)))
                        t['unread'] = int(cur.fetchone()[0])
                        t['last'] = {'body': last[2][:80], 'ts': last[3], 'mine': last[1] == uid} if last else None
                        if not last and not _is_friend(cur, uid, pid):
                            continue
                    keep.append(t)
                res['threads'] = keep
                cur.execute("SELECT COUNT(*) FROM friend_access WHERE friend_id=%s AND status='pending' AND created_at>%s", (uid, int(time.time()) - FR.INVITE_TTL))
                res['unread'] = sum(int(t.get('unread', 0)) for t in keep) + int(cur.fetchone()[0])
        except Exception:
            pass
        return res
    return wrapper


def install_people_routes(app):
    if getattr(app.state, 'people_routes', False):
        return
    app.state.people_routes = True
    S._peers = peers
    S._peer = peer

    def who(request, cur):
        uid, login, _ = A._user_from(request, cur)
        S._schema(cur)
        _hid_schema(cur)
        return uid, login

    @app.get('/api/users/search')
    def u_search(q: str, request: Request):
        now = int(time.time())
        term = ' '.join(str(q).split()).lstrip('@').lower()[:40]
        if len(term) < 2:
            return {'users': []}
        like = term.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_') + '%'
        with A._conn() as c, c.cursor() as cur:
            uid, _login = who(request, cur)
            S._throttle('us:%d' % uid, 90, 60)
            cur.execute('SELECT id, login FROM users WHERE lower(login) LIKE %s AND id<>%s ORDER BY lower(login) LIMIT 8', (like, uid))
            rows = cur.fetchall()
            ids = [r[0] for r in rows]
            rel = {}
            if ids:
                cur.execute("SELECT id, owner_id, friend_id, status, created_at FROM friend_access WHERE status IN ('pending','accepted') AND ((owner_id=%s AND friend_id = ANY(%s)) OR (friend_id=%s AND owner_id = ANY(%s)))", (uid, ids, uid, ids))
                for aid, o, f, st, cr in cur.fetchall():
                    other = f if o == uid else o
                    if rel.get(other, ('',))[0] == 'friend':
                        continue
                    if st == 'accepted':
                        rel[other] = ('friend', None)
                    elif o == uid:
                        rel[other] = ('out', None)
                    elif cr > now - FR.INVITE_TTL:
                        rel[other] = ('in', aid)
        return {'users': [{'login': lg, 'relation': rel.get(i, ('none', None))[0], 'invite_id': rel.get(i, ('none', None))[1]} for i, lg in rows]}

    @app.post('/api/friends/accept')
    def f_accept(body: AcceptIn, request: Request):
        now = int(time.time())
        perms = FR._clean_perms(body.perms) if body.perms is not None else None
        with A._conn() as c, c.cursor() as cur:
            uid, _login = who(request, cur)
            row = FR._access(cur, body.id)
            if not row or row[2] != uid or row[3] != 'pending':
                raise HTTPException(404, 'Приглашение не найдено')
            if now - row[7] > FR.INVITE_TTL:
                raise HTTPException(410, 'Срок приглашения истёк')
            if perms and any(perms.values()):
                me = FR._user(cur, uid)
                if not FR._is_pro(cur, uid, me[0], me[1], now):
                    raise HTTPException(403, 'Открыть разделы можно на тарифе Pro. Поставьте «Скрыть» во всех разделах, чтобы просто принять в друзья')
                FR._limits(cur, uid, row[1], perms)
            if body.group_id:
                g = S._group(cur, body.group_id)
                if not g or g[1] != uid or g[2] != 'share':
                    raise HTTPException(404, 'Группа не найдена')
            exp = (now + row[5] * DAY) if row[5] else None
            cur.execute("UPDATE friend_access SET status='accepted', expires=%s, updated_at=%s WHERE id=%s", (exp, now, row[0]))
            FR._log(cur, row[0], row[1], uid, 'accept')
            FR._mutual(cur, uid, row[1], now)
            cur.execute('SELECT id FROM friend_access WHERE owner_id=%s AND friend_id=%s', (uid, row[1]))
            mid = cur.fetchone()[0]
            if perms is not None:
                cur.execute('UPDATE friend_access SET perms=%s, days=%s, expires=%s, updated_at=%s, chat=COALESCE(%s, chat) WHERE id=%s', (json.dumps(perms), body.days, (now + body.days * DAY) if body.days else None, now, body.chat, mid))
                FR._log(cur, mid, uid, row[1], 'update', json.dumps(perms))
            if body.group_id:
                cur.execute('INSERT INTO friend_group_members (user_id, access_id, group_id) VALUES (%s,%s,%s) ON CONFLICT (user_id, access_id) DO UPDATE SET group_id=EXCLUDED.group_id', (uid, mid, body.group_id))
        return {'ok': True, 'id': mid}

    @app.post('/api/friends/remove')
    def f_remove(body: RemoveIn, request: Request):
        now = int(time.time())
        scope = 'both' if body.scope == 'both' else 'me'
        with A._conn() as c, c.cursor() as cur:
            uid, _login = who(request, cur)
            S._throttle('fr:%d' % uid, 30, 3600)
            cur.execute('SELECT id FROM users WHERE lower(login)=%s', (str(body.login).strip().lstrip('@').lower(),))
            row = cur.fetchone()
            if not row or row[0] == uid:
                raise HTTPException(404, 'Пользователь не найден')
            pid = row[0]
            cur.execute("UPDATE friend_access SET status='revoked', updated_at=%s WHERE status IN ('pending','accepted') AND ((owner_id=%s AND friend_id=%s) OR (owner_id=%s AND friend_id=%s)) RETURNING id, owner_id, friend_id", (now, uid, pid, pid, uid))
            rows = cur.fetchall()
            ids = [r[0] for r in rows]
            if ids:
                cur.execute("UPDATE friend_sessions SET closed=TRUE, closed_by=%s WHERE access_id = ANY(%s)", ('owner', ids))
                cur.execute('DELETE FROM friend_group_members WHERE access_id = ANY(%s)', (ids,))
                for aid, o, f in rows:
                    FR._log(cur, aid, o, f, 'revoke', 'remove:' + scope)
            lo, hi = S._pair(uid, pid)
            if scope == 'both':
                cur.execute('DELETE FROM chat_messages WHERE user_lo=%s AND user_hi=%s', (lo, hi))
                cur.execute('DELETE FROM chat_reads WHERE (user_id=%s AND peer_id=%s) OR (user_id=%s AND peer_id=%s)', (uid, pid, pid, uid))
                cur.execute('DELETE FROM chat_hidden WHERE (user_id=%s AND peer_id=%s) OR (user_id=%s AND peer_id=%s)', (uid, pid, pid, uid))
            else:
                cur.execute('SELECT COALESCE(MAX(id),0) FROM chat_messages WHERE user_lo=%s AND user_hi=%s', (lo, hi))
                mx = cur.fetchone()[0]
                if mx:
                    cur.execute('INSERT INTO chat_hidden (user_id, peer_id, up_to) VALUES (%s,%s,%s) ON CONFLICT (user_id, peer_id) DO UPDATE SET up_to=GREATEST(chat_hidden.up_to, EXCLUDED.up_to)', (uid, pid, mx))
                    cur.execute('INSERT INTO chat_reads (user_id, peer_id, last_id) VALUES (%s,%s,%s) ON CONFLICT (user_id, peer_id) DO UPDATE SET last_id=GREATEST(chat_reads.last_id, EXCLUDED.last_id)', (uid, pid, mx))
        return {'ok': True, 'scope': scope}

    _wrap(app, '/api/chat/send', 'POST', _make_send)
    _wrap(app, '/api/chat/messages', 'GET', _make_messages)
    _wrap(app, '/api/chat/threads', 'GET', _make_threads)
