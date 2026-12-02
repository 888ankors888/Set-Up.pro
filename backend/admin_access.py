"""Администратор по умолчанию имеет полный доступ ко всем пользователям через «Совместный доступ».

При запросе /api/friends/list от администратора (тариф admin) для каждого другого пользователя создаётся (или восстанавливается)
принятая запись friend_access: владелец — пользователь, друг — администратор, все четыре раздела = 2 (чтение и правка),
без срока. Всё остальное (открытие сессии, блокировка, сохранение) работает как обычный совместный доступ.
Также создаётся встречная запись (администратор → пользователь, разделы скрыты, чат включён), чтобы работала переписка.
Для доступа администратора тариф Pro у владельца не требуется. Подключается из access_boot.py.
"""
import json
import logging
import time

import admin_api as M
import auth_api as A
import friends_api as F

log = logging.getLogger('uvicorn.error')
FULL = json.dumps({'food': 2, 'sport': 2, 'habits': 2, 'profile': 2})
_seen = {}


def is_admin(cur, uid):
    cur.execute('SELECT login, created_at FROM users WHERE id=%s', (uid,))
    u = cur.fetchone()
    if not u:
        return False
    cur.execute('SELECT status, paid_until, plan FROM admin_meta WHERE user_id=%s', (uid,))
    meta = cur.fetchone()
    info = M._tier_info(u[0], u[1], tuple(meta) if meta else None, int(time.time()))
    return info['tier'] == 'admin'


def ensure_for(request):
    with A._conn() as c, c.cursor() as cur:
        uid, login, _ = A._user_from(request, cur)
        F._schema(cur)
        if not is_admin(cur, uid):
            return
        t = time.time()
        if t - _seen.get(uid, 0) < 60:
            return
        _seen[uid] = t
        n = int(t)
        cur.execute("INSERT INTO friend_access (owner_id, friend_id, status, perms, days, expires, created_at, updated_at, chat) SELECT u.id, %s, 'accepted', %s, NULL, NULL, %s, %s, TRUE FROM users u WHERE u.id<>%s ON CONFLICT (owner_id, friend_id) DO UPDATE SET status='accepted', perms=EXCLUDED.perms, days=NULL, expires=NULL, updated_at=EXCLUDED.updated_at WHERE friend_access.status<>'accepted' OR friend_access.perms<>EXCLUDED.perms OR friend_access.expires IS NOT NULL", (uid, FULL, n, n, uid))
        cur.execute("INSERT INTO friend_access (owner_id, friend_id, status, perms, days, expires, created_at, updated_at, chat) SELECT %s, u.id, 'accepted', %s, NULL, NULL, %s, %s, TRUE FROM users u WHERE u.id<>%s ON CONFLICT (owner_id, friend_id) DO NOTHING", (uid, F.HIDDEN, n, n, uid))


def _patch_reason():
    orig = F._reason
    if getattr(orig, '_adm', False):
        return

    def reason(cur, row, now):
        try:
            if row[3] == 'accepted' and is_admin(cur, row[2]):
                return ''
        except Exception:
            log.exception('admin reason check failed')
        return orig(cur, row, now)
    reason._adm = True
    F._reason = reason


def _guard(orig):
    def wrapper(**kw):
        try:
            if kw.get('request') is not None:
                ensure_for(kw['request'])
        except Exception:
            log.exception('admin access ensure failed')
        return orig(**kw)
    wrapper._adm = True
    return wrapper


def _wrap(app):
    for route in app.router.routes:
        dep = getattr(route, 'dependant', None)
        if getattr(route, 'path', None) == '/api/friends/list' and dep is not None and not getattr(dep.call, '_adm', False):
            dep.call = _guard(dep.call)


def install_admin_access(app):
    if getattr(app.state, 'admin_access_routes', False):
        return
    app.state.admin_access_routes = True
    _patch_reason()
    _wrap(app)
    app.add_event_handler('startup', lambda: _wrap(app))
