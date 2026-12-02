"""Web Push: подписки устройств и уведомления о сообщениях и приглашениях на странице Up.

Ключи VAPID создаются при первом обращении и хранятся в таблице push_config. Подписки лежат в push_subs.
Уведомление уходит, когда собеседнику пишут в мини-чат или приглашают его в друзья. В пуше приходит и число
для значка на иконке приложения: непрочитанные сообщения плюс входящие приглашения.
Отправка сообщения и приглашение остаются в своих модулях; здесь их обработчики оборачиваются и после успешного
ответа отправляют пуш (ошибка пуша никогда не ломает сам запрос).
"""
import base64
import json
import logging
import os
import threading
import time

from fastapi import HTTPException, Request
from pydantic import BaseModel, Field

import auth_api as A

log = logging.getLogger('uvicorn.error')
INVITE_TTL = 30 * 86400
MAX_SUBS = 10
HOOKED = []
_lock = threading.Lock()
_ready = False
_keys = None


def _schema(cur):
    global _ready
    if _ready:
        return
    with _lock:
        if _ready:
            return
        cur.execute('CREATE TABLE IF NOT EXISTS push_subs (id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, endpoint TEXT NOT NULL UNIQUE, p256dh TEXT NOT NULL, auth TEXT NOT NULL, created_at BIGINT NOT NULL)')
        cur.execute('CREATE INDEX IF NOT EXISTS push_subs_user_idx ON push_subs (user_id)')
        cur.execute('CREATE TABLE IF NOT EXISTS push_config (name TEXT PRIMARY KEY, value TEXT NOT NULL)')
        cur.connection.commit()
        _ready = True


def _b64(raw):
    return base64.urlsafe_b64encode(raw).rstrip(b'=').decode()


def _vapid_keys(cur):
    """(публичный ключ в base64url, закрытый ключ в PEM); создаются один раз и живут в базе."""
    global _keys
    if _keys:
        return _keys
    cur.execute("SELECT name, value FROM push_config WHERE name IN ('pub', 'priv')")
    cfg = dict(cur.fetchall())
    if 'pub' not in cfg or 'priv' not in cfg:
        from cryptography.hazmat.primitives import serialization
        from py_vapid import Vapid
        v = Vapid()
        v.generate_keys()
        priv = v.private_pem().decode()
        pub = _b64(v.public_key.public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint))
        cur.execute("INSERT INTO push_config (name, value) VALUES ('pub', %s), ('priv', %s) ON CONFLICT (name) DO NOTHING", (pub, priv))
        cur.connection.commit()
        cur.execute("SELECT name, value FROM push_config WHERE name IN ('pub', 'priv')")
        cfg = dict(cur.fetchall())
    _keys = (cfg['pub'], cfg['priv'])
    return _keys


def _badge(cur, uid):
    """Непрочитанные сообщения плюс входящие приглашения."""
    cur.execute("SELECT COUNT(*) FROM chat_messages m WHERE (m.user_lo=%(u)s OR m.user_hi=%(u)s) AND m.sender_id<>%(u)s AND m.id > COALESCE((SELECT r.last_id FROM chat_reads r WHERE r.user_id=%(u)s AND r.peer_id = CASE WHEN m.user_lo=%(u)s THEN m.user_hi ELSE m.user_lo END), 0)", {'u': uid})
    unread = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM friend_access WHERE friend_id=%s AND status='pending' AND created_at>%s", (uid, int(time.time()) - INVITE_TTL))
    return int(unread) + int(cur.fetchone()[0])


def _send(uid, payload):
    from py_vapid import Vapid
    from pywebpush import WebPushException, webpush
    try:
        with A._conn() as c, c.cursor() as cur:
            _schema(cur)
            cur.execute('SELECT id, endpoint, p256dh, auth FROM push_subs WHERE user_id=%s', (uid,))
            subs = cur.fetchall()
            if not subs:
                return
            try:
                import social_api as S
                S._schema(cur)
                payload['badge'] = _badge(cur, uid)
            except Exception:
                log.exception('push badge failed')
                payload['badge'] = 1
            priv = _vapid_keys(cur)[1]
        vv = Vapid.from_pem(priv.encode())
        subject = os.environ.get('VAPID_SUBJECT', 'mailto:admin@set-up.pro')
        data = json.dumps(payload, ensure_ascii=False)
        dead = []
        for sid, endpoint, p256dh, auth in subs:
            try:
                webpush(subscription_info={'endpoint': endpoint, 'keys': {'p256dh': p256dh, 'auth': auth}}, data=data, vapid_private_key=vv, vapid_claims={'sub': subject}, ttl=86400)
            except WebPushException as exc:
                code = getattr(getattr(exc, 'response', None), 'status_code', None)
                if code in (404, 410):
                    dead.append(sid)
                else:
                    log.warning('push failed %s %s', code, str(exc)[:200])
            except Exception:
                log.exception('push error')
        if dead:
            with A._conn() as c, c.cursor() as cur:
                cur.execute('DELETE FROM push_subs WHERE id = ANY(%s)', (dead,))
    except Exception:
        log.exception('push send failed')


def notify_async(uid, title, body, tag, url='./?open=up'):
    payload = {'title': title, 'body': body, 'tag': tag, 'url': url}
    threading.Thread(target=_send, args=(uid, payload), daemon=True).start()


def _target(request, login):
    """(id получателя или None, логин отправителя)."""
    with A._conn() as c, c.cursor() as cur:
        uid, me, _ = A._user_from(request, cur)
        cur.execute('SELECT id FROM users WHERE lower(login)=lower(%s)', (str(login).strip().lstrip('@'),))
        row = cur.fetchone()
    return (row[0] if row else None), me


def _on_message(kw):
    body = kw['body']
    target, me = _target(kw['request'], body.login)
    if target is not None:
        notify_async(target, '@' + me, body.body.strip()[:140], 'chat:' + me.lower())


def _on_invite(kw):
    body = kw['body']
    target, me = _target(kw['request'], body.login)
    if target is not None:
        notify_async(target, 'Set-Up', '@' + me + ' приглашает вас в друзья', 'invite:' + me.lower())


def _make_wrapper(orig, hook):
    def wrapper(**kw):
        result = orig(**kw)
        try:
            hook(kw)
        except Exception:
            log.exception('push hook failed')
        return result
    wrapper._push_wrapped = True
    return wrapper


def _wrap_routes(app):
    hooks = {'/api/chat/send': _on_message, '/api/friends/invite': _on_invite}
    for route in app.router.routes:
        path = getattr(route, 'path', None)
        dep = getattr(route, 'dependant', None)
        hook = hooks.get(path)
        if not hook or dep is None or 'POST' not in (getattr(route, 'methods', None) or ()) or getattr(dep.call, '_push_wrapped', False):
            continue
        dep.call = _make_wrapper(dep.call, hook)
        HOOKED.append(path)


class SubIn(BaseModel):
    endpoint: str = Field(min_length=10, max_length=1200)
    keys: dict


class EndpointIn(BaseModel):
    endpoint: str = Field(min_length=10, max_length=1200)


def install_push_routes(app):
    if getattr(app.state, 'push_routes', False):
        return
    app.state.push_routes = True

    @app.get('/api/push/key')
    def p_key():
        with A._conn() as c, c.cursor() as cur:
            _schema(cur)
            pub = _vapid_keys(cur)[0]
        return {'key': pub}

    @app.post('/api/push/subscribe')
    def p_subscribe(body: SubIn, request: Request):
        p256dh = str(body.keys.get('p256dh') or '')
        auth = str(body.keys.get('auth') or '')
        if not body.endpoint.startswith('https://') or not p256dh or not auth or len(p256dh) > 200 or len(auth) > 100:
            raise HTTPException(422, 'Неверная подписка')
        with A._conn() as c, c.cursor() as cur:
            uid, _login, _ = A._user_from(request, cur)
            _schema(cur)
            cur.execute('INSERT INTO push_subs (user_id, endpoint, p256dh, auth, created_at) VALUES (%s,%s,%s,%s,%s) ON CONFLICT (endpoint) DO UPDATE SET user_id=EXCLUDED.user_id, p256dh=EXCLUDED.p256dh, auth=EXCLUDED.auth, created_at=EXCLUDED.created_at', (uid, body.endpoint, p256dh, auth, int(time.time())))
            cur.execute('DELETE FROM push_subs WHERE user_id=%s AND id NOT IN (SELECT id FROM push_subs WHERE user_id=%s ORDER BY id DESC LIMIT %s)', (uid, uid, MAX_SUBS))
        return {'ok': True}

    @app.post('/api/push/unsubscribe')
    def p_unsubscribe(body: EndpointIn):
        # адрес подписки известен только самому устройству, поэтому вход в аккаунт для отписки не нужен
        with A._conn() as c, c.cursor() as cur:
            _schema(cur)
            cur.execute('DELETE FROM push_subs WHERE endpoint=%s', (body.endpoint,))
        return {'ok': True}

    @app.get('/api/push/badge')
    def p_badge(request: Request):
        with A._conn() as c, c.cursor() as cur:
            uid, _login, _ = A._user_from(request, cur)
            _schema(cur)
            import social_api as S
            S._schema(cur)
            return {'badge': _badge(cur, uid)}

    @app.get('/api/push/status')
    def p_status():
        return {'ok': True, 'hooks': list(HOOKED)}

    _wrap_routes(app)

    # поиск аккаунтов, принятие запроса с настройкой доступов и чат до дружбы; ошибка там не должна ронять остальной API
    try:
        from people_api import install_people_routes
        install_people_routes(app)
    except Exception:
        log.exception('people routes failed')
