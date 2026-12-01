"""Быстрая разблокировка из окна поддержки: запоминает статус до блокировки и возвращает его.

Перед сохранением статуса blocked через /api/admin/user/meta прежний статус (pro, admin или free) записывается в
status_prev. Кнопка «Снять блокировку» возвращает его; если записи нет, берётся pro при оплаченном сроке в будущем,
иначе free. Pro с истёкшим сроком сам считается Free.
"""
import logging
import time

from fastapi import HTTPException, Request
from pydantic import BaseModel

import access_api as X
import admin_api as M
import auth_api as A

log = logging.getLogger('uvicorn.error')
_ready = False


def _schema(cur):
    global _ready
    M._schema(cur)
    if _ready:
        return
    cur.execute('CREATE TABLE IF NOT EXISTS status_prev (user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, status TEXT NOT NULL, ts BIGINT NOT NULL)')
    cur.connection.commit()
    _ready = True


def _remember(kw):
    body = kw.get('body')
    if body is None or getattr(body, 'status', '') != 'blocked':
        return
    now = int(time.time())
    with A._conn() as c, c.cursor() as cur:
        _schema(cur)
        cur.execute('SELECT status FROM admin_meta WHERE user_id=%s', (body.user_id,))
        row = cur.fetchone()
        if row:
            old = X._norm(row[0])
        else:
            cur.execute('SELECT login, created_at FROM users WHERE id=%s', (body.user_id,))
            u = cur.fetchone()
            old = M._tier_info(u[0], u[1], None, now)['tier'] if u else 'free'
            old = 'pro' if old in ('pro', 'admin') else 'free'
        if old in ('pro', 'admin', 'free'):
            cur.execute('INSERT INTO status_prev (user_id, status, ts) VALUES (%s,%s,%s) ON CONFLICT (user_id) DO UPDATE SET status=EXCLUDED.status, ts=EXCLUDED.ts', (body.user_id, old, now))


def _guard(orig):
    def wrapper(**kw):
        try:
            _remember(kw)
        except Exception:
            log.exception('remember status failed')
        return orig(**kw)
    wrapper._prev = True
    return wrapper


def _wrap(app):
    for route in app.router.routes:
        dep = getattr(route, 'dependant', None)
        if getattr(route, 'path', None) == '/api/admin/user/meta' and dep is not None and not getattr(dep.call, '_prev', False):
            dep.call = _guard(dep.call)


class UnblockIn(BaseModel):
    user_id: int


def install_unblock(app):
    if getattr(app.state, 'unblock_routes', False):
        return
    app.state.unblock_routes = True
    _wrap(app)
    app.add_event_handler('startup', lambda: _wrap(app))

    @app.post('/api/admin/support/unblock')
    def unblock(body: UnblockIn, request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            X._admin(request, cur)
            _schema(cur)
            cur.execute('SELECT status, paid_until FROM admin_meta WHERE user_id=%s', (body.user_id,))
            row = cur.fetchone()
            if not row or row[0] != 'blocked':
                raise HTTPException(409, 'Пользователь не заблокирован')
            cur.execute('SELECT status FROM status_prev WHERE user_id=%s', (body.user_id,))
            prev = cur.fetchone()
            status = prev[0] if prev and prev[0] in ('pro', 'admin', 'free') else ('pro' if row[1] and row[1] > now else 'free')
            cur.execute('UPDATE admin_meta SET status=%s, updated_at=%s WHERE user_id=%s', (status, now, body.user_id))
            cur.execute('DELETE FROM status_prev WHERE user_id=%s', (body.user_id,))
        return {'ok': True, 'status': status}
