"""Друзья: доступ к странице другого пользователя.

Владелец (тариф Pro) приглашает друга по логину и задаёт права по четырём разделам (питание, спорт, привычки,
«Мои данные»): 0 — нет, 1 — чтение, 2 — чтение и правка. Срок — дни с момента принятия или бессрочно.
Пока друг работает в режиме правки, на странице владельца действует блокировка: сессия держится сигналами (ping)
и снимается сама, если сигналов нет LOCK_TTL секунд (3 минуты). Владелец может закрыть сессию друга.
Правки друга попадают в данные владельца только по явному «Сохранить» и только в разрешённых разделах.

Дружба взаимная: когда приглашённый принимает приглашение, у него автоматически создаётся встречная запись
(все разделы скрыты, чат включён), и оба видят друг друга в списке друзей. Доступ к разделам остаётся
односторонним. Флаг chat в каждой записи — разрешил ли владелец записи переписку; чат работает, если ни одна
из сторон его не выключила. Тариф Pro нужен, только чтобы открыть хотя бы один раздел; дружба и чат — на любом тарифе.
"""
import json
import re
import threading
import time

from fastapi import HTTPException, Request
from pydantic import BaseModel, Field

import admin_api as M
import auth_api as A

DAY = 86400
LOCK_TTL = 180
INVITE_TTL = 30 * DAY
MAX_OUT = 10
MAX_FRIENDS = 200
HIDDEN = '{"food": 0, "sport": 0, "habits": 0, "profile": 0}'
SECTIONS = ('food', 'sport', 'habits', 'profile')
_lock = threading.Lock()
_ready = False
_thr = {}
AVATAR_RE = re.compile(r'^(p:\d{1,3}|data:image/[a-z+.-]+;base64,[A-Za-z0-9+/=]+)$')


def _schema(cur):
    global _ready
    M._schema(cur)
    if _ready:
        return
    with _lock:
        if _ready:
            return
        cur.execute("CREATE TABLE IF NOT EXISTS friend_access (id BIGSERIAL PRIMARY KEY, owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, friend_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, status TEXT NOT NULL DEFAULT 'pending', perms TEXT NOT NULL DEFAULT '{}', days INT, expires BIGINT, created_at BIGINT NOT NULL, updated_at BIGINT NOT NULL, UNIQUE (owner_id, friend_id))")
        cur.execute("CREATE TABLE IF NOT EXISTS friend_sessions (access_id BIGINT PRIMARY KEY REFERENCES friend_access(id) ON DELETE CASCADE, mode TEXT NOT NULL, started BIGINT NOT NULL, last_seen BIGINT NOT NULL, closed BOOLEAN NOT NULL DEFAULT FALSE, closed_by TEXT NOT NULL DEFAULT '')")
        cur.execute('ALTER TABLE friend_access ADD COLUMN IF NOT EXISTS chat BOOLEAN NOT NULL DEFAULT TRUE')
        # взаимная дружба для уже принятых доступов: встречная запись без разделов, но с чатом
        now = int(time.time())
        cur.execute("INSERT INTO friend_access (owner_id, friend_id, status, perms, days, expires, created_at, updated_at, chat) SELECT a.friend_id, a.owner_id, 'accepted', %s, NULL, NULL, %s, %s, TRUE FROM friend_access a WHERE a.status='accepted' ON CONFLICT (owner_id, friend_id) DO NOTHING", (HIDDEN, now, now))
        cur.execute("CREATE TABLE IF NOT EXISTS friend_log (id BIGSERIAL PRIMARY KEY, access_id BIGINT, owner_id BIGINT, friend_id BIGINT, ts BIGINT NOT NULL, action TEXT NOT NULL, details TEXT NOT NULL DEFAULT '')")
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


def _log(cur, aid, owner, friend, action, details=''):
    cur.execute('INSERT INTO friend_log (access_id, owner_id, friend_id, ts, action, details) VALUES (%s,%s,%s,%s,%s,%s)', (aid, owner, friend, int(time.time()), action, details[:300]))


def _tags(raw):
    try:
        p = json.loads(raw) if raw else {}
    except Exception:
        p = {}
    out = {}
    for s in SECTIONS:
        try:
            v = int((p or {}).get(s, 0))
        except Exception:
            v = 0
        out[s] = v if v in (0, 1, 2) else 0
    return out


def _clean_perms(p):
    if not isinstance(p, dict):
        raise HTTPException(422, 'Неверные права')
    return _tags(json.dumps(p))


def _user(cur, uid):
    cur.execute('SELECT login, created_at FROM users WHERE id=%s', (uid,))
    return cur.fetchone()


def _is_pro(cur, uid, login, created, now):
    cur.execute('SELECT status, paid_until, plan FROM admin_meta WHERE user_id=%s', (uid,))
    meta = cur.fetchone()
    info = M._tier_info(login, created, tuple(meta) if meta else None, now)
    return info['tier'] in ('pro', 'admin')


def _sec_key(k):
    s = str(k).lower()
    if s in ('profile', 'weights'):
        return 'profile'
    if 'habit' in s:
        return 'habits'
    if re.search(r'sport|workout|training|exercise', s):
        return 'sport'
    if re.search(r'entr|meal|diary|water|food|fav|nutri|recipe|deliv|groc|video|calor', s):
        return 'food'
    return None


def _empty(v):
    if isinstance(v, list):
        return []
    if isinstance(v, dict):
        return {}
    if isinstance(v, bool):
        return False
    if isinstance(v, (int, float)):
        return 0
    if isinstance(v, str):
        return ''
    return None


def _load(raw):
    try:
        d = json.loads(raw) if raw else {}
    except Exception:
        d = {}
    return d if isinstance(d, dict) else {}


def _state_of(raw_nt1):
    try:
        s = json.loads(raw_nt1) if raw_nt1 else {}
    except Exception:
        s = {}
    return s if isinstance(s, dict) else {}


def _build(owner_data, perms):
    S = _state_of(owner_data.get('nt1'))
    fp = S.get('foodPrefs') if isinstance(S.get('foodPrefs'), dict) else {}
    extras = fp.get('d') if isinstance(fp.get('d'), dict) else {}
    others = any(perms.get(x, 0) >= 1 for x in ('food', 'sport', 'habits'))
    view = {}
    for k, v in S.items():
        if k == 'foodPrefs':
            continue
        sec = _sec_key(k)
        if sec is None or perms.get(sec, 0) >= 1:
            view[k] = v
        elif sec == 'profile' and k == 'profile' and others:
            view[k] = v
        else:
            view[k] = _empty(v)
    ex = {}
    for k, v in extras.items():
        sec = _sec_key(k)
        if sec and perms.get(sec, 0) >= 1 and isinstance(v, str):
            ex[k] = v
    view['foodPrefs'] = {'t': int(time.time() * 1000), 'd': dict(ex)}
    out = {'nt1': json.dumps(view, ensure_ascii=False)}
    if perms.get('sport', 0) >= 1 and isinstance(owner_data.get('sportHubFavs'), str):
        out['sportHubFavs'] = owner_data['sportHubFavs']
    out.update(ex)
    return out


def _merge(owner_data, submitted, perms):
    S = _state_of(owner_data.get('nt1'))
    new = _state_of(submitted.get('nt1'))
    for k, v in new.items():
        if k == 'foodPrefs':
            continue
        sec = _sec_key(k)
        if sec and perms.get(sec, 0) >= 2:
            S[k] = v
    fp = S.get('foodPrefs') if isinstance(S.get('foodPrefs'), dict) else {}
    d = fp.get('d') if isinstance(fp.get('d'), dict) else {}
    editable = [k for k in list(d.keys()) if _sec_key(k) and perms.get(_sec_key(k), 0) >= 2]
    new_ex = {k: v for k, v in submitted.items() if k not in ('nt1', 'sportHubFavs') and isinstance(v, str)}
    for k, v in new_ex.items():
        sec = _sec_key(k)
        if sec and perms.get(sec, 0) >= 2:
            d[k] = v
    for k in editable:
        if k not in new_ex:
            d.pop(k, None)
    fp['d'] = d
    fp['t'] = int(time.time() * 1000)
    S['foodPrefs'] = fp
    owner_data['nt1'] = json.dumps(S, ensure_ascii=False)
    if perms.get('sport', 0) >= 2 and isinstance(submitted.get('sportHubFavs'), str):
        owner_data['sportHubFavs'] = submitted['sportHubFavs']
    return owner_data


def _active_edit(cur, owner_id, now, exclude=None):
    cur.execute("SELECT a.id, u.login, s.started FROM friend_sessions s JOIN friend_access a ON a.id=s.access_id JOIN users u ON u.id=a.friend_id WHERE a.owner_id=%s AND s.mode='edit' AND NOT s.closed AND s.last_seen>%s AND a.status='accepted'", (owner_id, now - LOCK_TTL))
    for aid, login, started in cur.fetchall():
        if exclude is None or aid != exclude:
            return aid, login, started
    return None


def _session(cur, aid, now):
    cur.execute('SELECT mode, last_seen, closed FROM friend_sessions WHERE access_id=%s', (aid,))
    r = cur.fetchone()
    if r and not r[2] and r[1] > now - LOCK_TTL:
        return {'mode': r[0]}
    return None


def _access(cur, aid):
    cur.execute('SELECT id, owner_id, friend_id, status, perms, days, expires, created_at FROM friend_access WHERE id=%s', (aid,))
    return cur.fetchone()


def _reason(cur, row, now):
    """'' — доступ активен, иначе код причины."""
    _id, owner_id, _f, status, _p, _d, expires, _c = row
    if status != 'accepted':
        return 'not_accepted'
    if expires and expires < now:
        return 'expired'
    ow = _user(cur, owner_id)
    if not ow or not _is_pro(cur, owner_id, ow[0], ow[1], now):
        return 'owner_not_pro'
    return ''


def _limits(cur, uid, fid, perms):
    """Не больше MAX_FRIENDS записей и не больше MAX_OUT людей с открытыми разделами."""
    cur.execute("SELECT perms FROM friend_access WHERE owner_id=%s AND status IN ('pending','accepted') AND friend_id<>%s", (uid, fid))
    rows = cur.fetchall()
    if len(rows) >= MAX_FRIENDS:
        raise HTTPException(409, 'Можно добавить не более %d друзей' % MAX_FRIENDS)
    if any(perms.values()) and sum(1 for (p,) in rows if any(_tags(p).values())) >= MAX_OUT:
        raise HTTPException(409, 'Открыть разделы можно не более чем %d друзьям' % MAX_OUT)


def _mutual(cur, uid, peer, now):
    """Принявший приглашение тоже становится «владельцем» записи к пригласившему: разделы скрыты, чат включён.
    Если у принявшего уже было своё приглашение пригласившему — оно принимается с его правами."""
    cur.execute('SELECT id, status, days FROM friend_access WHERE owner_id=%s AND friend_id=%s', (uid, peer))
    r = cur.fetchone()
    if not r:
        cur.execute("INSERT INTO friend_access (owner_id, friend_id, status, perms, days, expires, created_at, updated_at, chat) VALUES (%s,%s,'accepted',%s,NULL,NULL,%s,%s,TRUE) RETURNING id", (uid, peer, HIDDEN, now, now))
        _log(cur, cur.fetchone()[0], uid, peer, 'mutual')
    elif r[1] == 'pending':
        cur.execute("UPDATE friend_access SET status='accepted', expires=%s, updated_at=%s WHERE id=%s", ((now + r[2] * DAY) if r[2] else None, now, r[0]))
        _log(cur, r[0], uid, peer, 'mutual')
    elif r[1] != 'accepted':
        cur.execute("UPDATE friend_access SET status='accepted', perms=%s, days=NULL, expires=NULL, chat=TRUE, created_at=%s, updated_at=%s WHERE id=%s", (HIDDEN, now, now, r[0]))
        _log(cur, r[0], uid, peer, 'mutual')


class InviteIn(BaseModel):
    login: str = Field(min_length=1, max_length=40)
    perms: dict
    days: int | None = Field(default=None, ge=1, le=3650)
    chat: bool = True


class IdIn(BaseModel):
    id: int


class RespondIn(BaseModel):
    id: int
    accept: bool


class UpdateIn(BaseModel):
    id: int
    perms: dict
    days: int | None = Field(default=None, ge=1, le=3650)
    chat: bool | None = None


class OpenIn(BaseModel):
    id: int
    mode: str = Field(default='read', max_length=8)


class SaveIn(BaseModel):
    id: int
    base: int = 0
    data: dict


def install_friends_routes(app):
    def who(request, cur):
        uid, login, _ = A._user_from(request, cur)
        _schema(cur)
        return uid, login

    @app.get('/api/friends/list')
    def f_list(request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, login = who(request, cur)
            me = _user(cur, uid)
            pro = _is_pro(cur, uid, me[0], me[1], now)
            cur.execute("SELECT a.id, u.login, a.status, a.perms, a.days, a.expires, a.created_at, a.chat FROM friend_access a JOIN users u ON u.id=a.friend_id WHERE a.owner_id=%s AND a.status IN ('pending','accepted') ORDER BY a.created_at DESC", (uid,))
            sharing = []
            for aid, fl, st, perms, days, exp, cr, chat in cur.fetchall():
                sharing.append({'id': aid, 'login': fl, 'status': st, 'perms': _tags(perms), 'days': days, 'expires': exp, 'created': cr, 'session': _session(cur, aid, now), 'reason': '', 'chat': bool(chat)})
            cur.execute("SELECT a.id, a.owner_id, u.login, a.perms, a.days, a.expires, a.chat FROM friend_access a JOIN users u ON u.id=a.owner_id WHERE a.friend_id=%s AND a.status='accepted' ORDER BY a.updated_at DESC", (uid,))
            shared = []
            for aid, oid, ol, perms, days, exp, chat in cur.fetchall():
                row = _access(cur, aid)
                reason = _reason(cur, row, now)
                busy = _active_edit(cur, oid, now)
                shared.append({'id': aid, 'login': ol, 'perms': _tags(perms), 'days': days, 'expires': exp, 'reason': reason, 'busy_by': (busy[1] if busy and busy[0] != aid else ''), 'mine_active': bool(busy and busy[0] == aid), 'chat': bool(chat)})
            cur.execute("SELECT a.id, u.login, a.perms, a.days, a.created_at, a.chat FROM friend_access a JOIN users u ON u.id=a.owner_id WHERE a.friend_id=%s AND a.status='pending' AND a.created_at>%s ORDER BY a.created_at DESC", (uid, now - INVITE_TTL))
            inv = [{'id': i, 'login': ol, 'perms': _tags(p), 'days': d, 'created': cr, 'chat': bool(ch)} for i, ol, p, d, cr, ch in cur.fetchall()]
        return {'pro': pro, 'sharing': sharing, 'shared': shared, 'invites_in': inv, 'server_time': now, 'mutual': True}

    @app.post('/api/friends/invite')
    def f_invite(body: InviteIn, request: Request):
        now = int(time.time())
        perms = _clean_perms(body.perms)
        with A._conn() as c, c.cursor() as cur:
            uid, login = who(request, cur)
            _throttle('inv:%d' % uid, 20, 3600)
            me = _user(cur, uid)
            if any(perms.values()) and not _is_pro(cur, uid, me[0], me[1], now):
                raise HTTPException(403, 'Открыть разделы можно на тарифе Pro. Поставьте «Скрыть» во всех разделах, чтобы просто добавить в друзья')
            cur.execute('SELECT id FROM users WHERE lower(login)=lower(%s)', (body.login.strip().lstrip('@'),))
            row = cur.fetchone()
            if row and row[0] == uid:
                raise HTTPException(422, 'Нельзя пригласить самого себя')
            if not row:
                raise HTTPException(404, 'Пользователь с таким логином не найден. Проверьте написание')
            fid = row[0]
            _limits(cur, uid, fid, perms)
            new_exp = (now + body.days * DAY) if body.days else None
            cur.execute("INSERT INTO friend_access (owner_id, friend_id, status, perms, days, expires, created_at, updated_at, chat) VALUES (%s,%s,'pending',%s,%s,NULL,%s,%s,%s) ON CONFLICT (owner_id, friend_id) DO UPDATE SET status=CASE WHEN friend_access.status='accepted' THEN 'accepted' ELSE 'pending' END, perms=EXCLUDED.perms, days=EXCLUDED.days, chat=EXCLUDED.chat, expires=CASE WHEN friend_access.status='accepted' THEN %s::bigint ELSE NULL::bigint END, created_at=CASE WHEN friend_access.status='accepted' THEN friend_access.created_at ELSE EXCLUDED.created_at END, updated_at=EXCLUDED.updated_at RETURNING id", (uid, fid, json.dumps(perms), body.days, now, now, body.chat, new_exp))
            aid = cur.fetchone()[0]
            _log(cur, aid, uid, fid, 'invite', json.dumps(perms))
        return {'ok': True}

    @app.post('/api/friends/respond')
    def f_respond(body: RespondIn, request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, login = who(request, cur)
            row = _access(cur, body.id)
            if not row or row[2] != uid or row[3] != 'pending':
                raise HTTPException(404, 'Приглашение не найдено')
            if now - row[7] > INVITE_TTL:
                raise HTTPException(410, 'Срок приглашения истёк')
            if body.accept:
                exp = (now + row[5] * DAY) if row[5] else None
                cur.execute("UPDATE friend_access SET status='accepted', expires=%s, updated_at=%s WHERE id=%s", (exp, now, row[0]))
                _log(cur, row[0], row[1], uid, 'accept')
                _mutual(cur, uid, row[1], now)
            else:
                cur.execute("UPDATE friend_access SET status='declined', updated_at=%s WHERE id=%s", (now, row[0]))
                _log(cur, row[0], row[1], uid, 'decline')
        return {'ok': True}

    @app.post('/api/friends/update')
    def f_update(body: UpdateIn, request: Request):
        now = int(time.time())
        perms = _clean_perms(body.perms)
        with A._conn() as c, c.cursor() as cur:
            uid, login = who(request, cur)
            row = _access(cur, body.id)
            if not row or row[1] != uid or row[3] not in ('pending', 'accepted'):
                raise HTTPException(404, 'Доступ не найден')
            if any(perms.values()):
                me = _user(cur, uid)
                if not _is_pro(cur, uid, me[0], me[1], now):
                    raise HTTPException(403, 'Открыть разделы можно на тарифе Pro. Поставьте «Скрыть» во всех разделах, чтобы оставить только дружбу и чат')
                _limits(cur, uid, row[2], perms)
            exp = ((now + body.days * DAY) if body.days else None) if row[3] == 'accepted' else None
            cur.execute('UPDATE friend_access SET perms=%s, days=%s, expires=%s, updated_at=%s, chat=COALESCE(%s, chat) WHERE id=%s', (json.dumps(perms), body.days, exp, now, body.chat, row[0]))
            _log(cur, row[0], uid, row[2], 'update', json.dumps(perms))
        return {'ok': True}

    @app.post('/api/friends/revoke')
    def f_revoke(body: IdIn, request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, login = who(request, cur)
            row = _access(cur, body.id)
            if not row or uid not in (row[1], row[2]):
                raise HTTPException(404, 'Доступ не найден')
            cur.execute("UPDATE friend_access SET status='revoked', updated_at=%s WHERE id=%s", (now, row[0]))
            cur.execute("UPDATE friend_sessions SET closed=TRUE, closed_by=%s WHERE access_id=%s", ('owner' if uid == row[1] else 'friend', row[0]))
            _log(cur, row[0], row[1], row[2], 'revoke', 'owner' if uid == row[1] else 'friend')
        return {'ok': True}

    @app.post('/api/friends/open')
    def f_open(body: OpenIn, request: Request):
        now = int(time.time())
        mode = 'edit' if body.mode == 'edit' else 'read'
        with A._conn() as c, c.cursor() as cur:
            uid, login = who(request, cur)
            row = _access(cur, body.id)
            if not row or row[2] != uid:
                raise HTTPException(404, 'Доступ не найден')
            reason = _reason(cur, row, now)
            if reason:
                raise HTTPException(403, {'expired': 'Срок доступа истёк', 'owner_not_pro': 'Доступ приостановлен: у владельца нет тарифа Pro'}.get(reason, 'Доступ недоступен'))
            perms = _tags(row[4])
            if mode == 'edit':
                if not any(v == 2 for v in perms.values()):
                    raise HTTPException(403, 'Права на редактирование не выданы')
                busy = _active_edit(cur, row[1], now, exclude=row[0])
                if busy:
                    raise HTTPException(409, 'Сейчас на этой странице работает @' + busy[1])
            cur.execute('SELECT data, updated_at FROM user_data WHERE user_id=%s', (row[1],))
            ud = cur.fetchone()
            data = _load(ud[0]) if ud else {}
            version = ud[1] if ud else 0
            payload = _build(data, perms)
            cur.execute("INSERT INTO friend_sessions (access_id, mode, started, last_seen, closed, closed_by) VALUES (%s,%s,%s,%s,FALSE,'') ON CONFLICT (access_id) DO UPDATE SET mode=EXCLUDED.mode, started=EXCLUDED.started, last_seen=EXCLUDED.last_seen, closed=FALSE, closed_by=''", (row[0], mode, now, now))
            owner = _user(cur, row[1])
            _log(cur, row[0], row[1], uid, 'open', mode)
        return {'owner': {'id': row[1], 'login': owner[0]}, 'perms': perms, 'mode': mode, 'version': version, 'data': payload, 'ttl': LOCK_TTL}

    @app.post('/api/friends/ping')
    def f_ping(body: IdIn, request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, login = who(request, cur)
            row = _access(cur, body.id)
            if not row or row[2] != uid:
                return {'closed': True, 'by': 'revoked'}
            reason = _reason(cur, row, now)
            cur.execute('SELECT mode, closed, closed_by FROM friend_sessions WHERE access_id=%s', (row[0],))
            s = cur.fetchone()
            if reason or not s or s[1]:
                if reason and s and not s[1]:
                    cur.execute('UPDATE friend_sessions SET closed=TRUE, closed_by=%s WHERE access_id=%s', (reason, row[0]))
                return {'closed': True, 'by': reason or (s[2] if s else 'timeout') or 'timeout'}
            if s[0] == 'edit':
                other = _active_edit(cur, row[1], now, exclude=row[0])
                if other:
                    cur.execute("UPDATE friend_sessions SET closed=TRUE, closed_by='other' WHERE access_id=%s", (row[0],))
                    return {'closed': True, 'by': 'other'}
            cur.execute('UPDATE friend_sessions SET last_seen=%s WHERE access_id=%s', (now, row[0]))
        return {'ok': True, 'perms': _tags(row[4]), 'mode': s[0]}

    @app.post('/api/friends/close')
    def f_close(body: IdIn, request: Request):
        with A._conn() as c, c.cursor() as cur:
            uid, login = who(request, cur)
            row = _access(cur, body.id)
            if not row or row[2] != uid:
                raise HTTPException(404, 'Доступ не найден')
            cur.execute("UPDATE friend_sessions SET closed=TRUE, closed_by='friend' WHERE access_id=%s AND NOT closed", (row[0],))
            _log(cur, row[0], row[1], uid, 'close')
        return {'ok': True}

    @app.post('/api/friends/kick')
    def f_kick(body: IdIn, request: Request):
        with A._conn() as c, c.cursor() as cur:
            uid, login = who(request, cur)
            row = _access(cur, body.id)
            if not row or row[1] != uid:
                raise HTTPException(404, 'Доступ не найден')
            cur.execute("UPDATE friend_sessions SET closed=TRUE, closed_by='owner' WHERE access_id=%s", (row[0],))
            _log(cur, row[0], uid, row[2], 'kick')
        return {'ok': True}

    @app.get('/api/friends/avatars')
    def f_avatars(request: Request):
        """Аватары друзей: готовый пресет (p:N) или фото data:image. Только для тех, с кем есть запись доступа."""
        with A._conn() as c, c.cursor() as cur:
            uid, login = who(request, cur)
            cur.execute("SELECT DISTINCT u.id, u.login FROM friend_access a JOIN users u ON u.id = CASE WHEN a.owner_id=%s THEN a.friend_id ELSE a.owner_id END WHERE (a.owner_id=%s OR a.friend_id=%s) AND a.status IN ('pending','accepted')", (uid, uid, uid))
            peers = {pid: pl for pid, pl in cur.fetchall()}
            out = {}
            if peers:
                cur.execute('SELECT user_id, substring(data from %s) FROM user_data WHERE user_id = ANY(%s)', ('"setup_avatar"\\s*:\\s*"([^"]+)"', list(peers.keys())))
                for pid, v in cur.fetchall():
                    if v and AVATAR_RE.match(v):
                        out[peers[pid].lower()] = v
        return {'avatars': out}

    @app.get('/api/friends/lock')
    def f_lock(request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, login = who(request, cur)
            cur.execute("SELECT COUNT(*) FROM friend_access WHERE owner_id=%s AND status='accepted'", (uid,))
            if not cur.fetchone()[0]:
                return {'locked': False, 'viewers': []}
            ed = _active_edit(cur, uid, now)
            cur.execute("SELECT u.login FROM friend_sessions s JOIN friend_access a ON a.id=s.access_id JOIN users u ON u.id=a.friend_id WHERE a.owner_id=%s AND s.mode='read' AND NOT s.closed AND s.last_seen>%s AND a.status='accepted'", (uid, now - LOCK_TTL))
            viewers = [r[0] for r in cur.fetchall()]
        if ed:
            return {'locked': True, 'access_id': ed[0], 'login': ed[1], 'since': ed[2], 'viewers': viewers}
        return {'locked': False, 'viewers': viewers}

    @app.post('/api/friends/save')
    def f_save(body: SaveIn, request: Request):
        now = int(time.time())
        if not all(isinstance(v, str) for v in body.data.values()):
            raise HTTPException(422, 'Неверный формат данных')
        if len(json.dumps(body.data, ensure_ascii=False)) > A.MAX_DATA:
            raise HTTPException(413, 'Слишком много данных')
        with A._conn() as c, c.cursor() as cur:
            uid, login = who(request, cur)
            row = _access(cur, body.id)
            if not row or row[2] != uid:
                raise HTTPException(404, 'Доступ не найден')
            reason = _reason(cur, row, now)
            if reason:
                raise HTTPException(403, 'Доступ больше не действует')
            perms = _tags(row[4])
            if not any(v == 2 for v in perms.values()):
                raise HTTPException(403, 'Права на редактирование не выданы')
            cur.execute('SELECT mode, last_seen, closed, closed_by FROM friend_sessions WHERE access_id=%s', (row[0],))
            s = cur.fetchone()
            if not s or s[2] or s[0] != 'edit' or s[1] < now - LOCK_TTL:
                raise HTTPException(409, 'Сессия завершена' + (' владельцем' if s and s[3] == 'owner' else '') + ', изменения не сохранены')
            cur.execute('SELECT data, updated_at FROM user_data WHERE user_id=%s FOR UPDATE', (row[1],))
            ud = cur.fetchone()
            cur_ver = ud[1] if ud else 0
            if cur_ver != body.base:
                raise HTTPException(409, 'Владелец изменил данные, откройте страницу заново')
            data = _merge(_load(ud[0]) if ud else {}, body.data, perms)
            raw = json.dumps(data, ensure_ascii=False)
            ms = int(time.time() * 1000)
            if ud:
                cur.execute('UPDATE user_data SET data=%s, updated_at=%s WHERE user_id=%s', (raw, ms, row[1]))
            else:
                cur.execute('INSERT INTO user_data (user_id, data, updated_at) VALUES (%s,%s,%s)', (row[1], raw, ms))
            cur.execute('UPDATE friend_sessions SET last_seen=%s WHERE access_id=%s', (now, row[0]))
            _log(cur, row[0], row[1], uid, 'save')
        return {'ok': True, 'updated_at': ms}

    # группы контактов и мини-чат живут в отдельном модуле; ошибка там не должна ронять остальной API
    try:
        from social_api import install_social_routes
        install_social_routes(app)
    except Exception:
        import logging
        logging.getLogger('uvicorn.error').exception('social routes failed')
