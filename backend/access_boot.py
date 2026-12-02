"""Блокировка аккаунтов: подключается при запуске сервера и дополняет auth_api, не меняя сам файл.

Заблокированный (admin_meta.status = blocked) получает 423 на любой запрос с токеном, кроме поддержки
(allow_blocked=True). Вход заблокированного возвращает 423 и support_token: этим токеном можно только писать в поддержку.
После установки маршрутов подключаются статусы и поддержка из access_api, быстрая разблокировка из access_unblock и массовые действия из access_admin.
Также подключается присутствие (presence_api): онлайн/офлайн и время последнего визита друзей,
и полный доступ администратора ко всем пользователям (admin_access).
"""
import logging

from fastapi import HTTPException
from fastapi.responses import JSONResponse

import auth_api as A

log = logging.getLogger('uvicorn.error')
_seen = False
_USER, _INSTALL = A._user_from, A.install_auth_routes


def is_blocked(cur, uid):
    global _seen
    if not _seen:
        cur.execute('SELECT to_regclass(%s) IS NOT NULL', ('admin_meta',))
        if not cur.fetchone()[0]:
            return False
        _seen = True
    cur.execute('SELECT 1 FROM admin_meta WHERE user_id=%s AND status=%s', (uid, 'blocked'))
    return cur.fetchone() is not None


def user_from(request, cur, allow_blocked=False):
    res = _USER(request, cur)
    if not allow_blocked and is_blocked(cur, res[0]):
        raise HTTPException(423, 'Аккаунт заблокирован')
    return res


def _guard(orig):
    def wrapper(**kw):
        res = orig(**kw)
        if isinstance(res, dict) and res.get('token'):
            with A._conn() as c, c.cursor() as cur:
                cur.execute('SELECT id FROM users WHERE lower(login)=lower(%s)', (str(res.get('login', '')),))
                row = cur.fetchone()
                if row and is_blocked(cur, row[0]):
                    return JSONResponse(status_code=423, content={'detail': 'Аккаунт заблокирован', 'blocked': True, 'login': res.get('login'), 'support_token': res['token']})
        return res
    wrapper._blk = True
    return wrapper


def install(app):
    _INSTALL(app)
    for route in app.router.routes:
        dep = getattr(route, 'dependant', None)
        if getattr(route, 'path', None) in ('/api/auth/login', '/api/auth/login/2fa') and dep is not None and not getattr(dep.call, '_blk', False):
            dep.call = _guard(dep.call)
    try:
        from access_api import install_access_routes
        install_access_routes(app)
    except Exception:
        log.exception('access routes failed')
    try:
        from access_unblock import install_unblock
        install_unblock(app)
    except Exception:
        log.exception('unblock routes failed')
    try:
        from access_admin import install_admin_tools
        install_admin_tools(app)
    except Exception:
        log.exception('admin tools failed')
    try:
        from presence_api import install_presence
        install_presence(app)
    except Exception:
        log.exception('presence routes failed')
    try:
        from admin_access import install_admin_access
        install_admin_access(app)
    except Exception:
        log.exception('admin access failed')


A._is_blocked, A._user_from, A.install_auth_routes = is_blocked, user_from, install
