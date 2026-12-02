"""Присутствие: онлайн/офлайн и время последнего визита друзей.

Клиент раз в 30 секунд присылает ping, сервер запоминает время. Список отдаётся только по принятым друзьям
(запись в friend_access со статусом accepted в любую сторону). Подключается из access_boot.py.
"""
import time

from fastapi import Request

import auth_api as A

_ready = False


def _schema(cur):
    global _ready
    if _ready:
        return
    cur.execute('CREATE TABLE IF NOT EXISTS user_presence (user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, last_seen BIGINT NOT NULL)')
    cur.connection.commit()
    _ready = True


def install_presence(app):
    if getattr(app.state, 'presence_routes', False):
        return
    app.state.presence_routes = True

    @app.post('/api/presence/ping')
    def presence_ping(request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, login, _ = A._user_from(request, cur)
            _schema(cur)
            cur.execute('INSERT INTO user_presence (user_id, last_seen) VALUES (%s,%s) ON CONFLICT (user_id) DO UPDATE SET last_seen=EXCLUDED.last_seen', (uid, now))
        return {'ok': True, 'now': now}

    @app.get('/api/presence/friends')
    def presence_friends(request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, login, _ = A._user_from(request, cur)
            _schema(cur)
            cur.execute("SELECT DISTINCT u.id, u.login FROM friend_access a JOIN users u ON u.id = CASE WHEN a.owner_id=%s THEN a.friend_id ELSE a.owner_id END WHERE (a.owner_id=%s OR a.friend_id=%s) AND a.status='accepted'", (uid, uid, uid))
            peers = {pid: pl for pid, pl in cur.fetchall()}
            out = {}
            if peers:
                cur.execute('SELECT user_id, last_seen FROM user_presence WHERE user_id = ANY(%s)', (list(peers.keys()),))
                for pid, ts in cur.fetchall():
                    out[peers[pid].lower()] = ts
        return {'now': now, 'users': out}
