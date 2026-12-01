"""Админ-панель Set-Up: метрики, статусы подписки, платежи, заметки, тарифы Free/Pro/Admin, промокоды.

Доступ к админке только для аккаунта из ADMIN_LOGIN (по умолчанию ankors). Проверка идёт на сервере по токену входа,
пароль нигде не хранится в коде: это обычный пароль аккаунта.
Подарочный Pro: для аккаунтов, созданных до GIFT_CUTOFF, — 30 дней (как обещали), для новых — GIFT_DAYS (14) дней.
Если при регистрации выбран Free — тариф Free без подарка, а GIFT_DAYS дней Pro доступны один раз позже
(/api/plan/gift). Промокоды (/api/promo/redeem) добавляют дни Pro поверх текущего срока и не тратят подарок;
/api/promo/check — публичная проверка кода до регистрации (ограничена по частоте).
"""
import json
import os
import re
import threading
import time

from fastapi import HTTPException, Request
from pydantic import BaseModel, Field

import auth_api as A

STATUSES = ('free', 'trial', 'paid', 'vip', 'expired', 'blocked')
DAY = 86400
GIFT_DAYS = 14
GIFT_DAYS_LEGACY = 30
GIFT_CUTOFF = 1795964400
GIFT_PLAN = 'Подарок'
TAG_FREE = 'выбрал Free'
TAG_USED = 'подарок использован'
PROMO_RE = re.compile(r'^[A-ZА-ЯЁ0-9_\-]{2,32}$')
_lock = threading.Lock()
_ready = False
_cache = {}
_chk = {}
ENTRY_KEYS = re.compile(r'entr|meal|diary', re.I)


def _admin_login():
    return os.environ.get('ADMIN_LOGIN', 'ankors').strip().lower()


def _gift_days(created):
    return GIFT_DAYS_LEGACY if created < GIFT_CUTOFF else GIFT_DAYS


def _schema(cur):
    global _ready
    if _ready:
        return
    with _lock:
        if _ready:
            return
        cur.execute("CREATE TABLE IF NOT EXISTS admin_meta (user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, status TEXT NOT NULL DEFAULT 'free', plan TEXT NOT NULL DEFAULT '', paid_until BIGINT, note TEXT NOT NULL DEFAULT '', tags TEXT NOT NULL DEFAULT '[]', updated_at BIGINT NOT NULL DEFAULT 0)")
        cur.execute("CREATE TABLE IF NOT EXISTS admin_payments (id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, amount DOUBLE PRECISION NOT NULL, currency TEXT NOT NULL DEFAULT 'RUB', plan TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', ts BIGINT NOT NULL)")
        cur.execute("CREATE TABLE IF NOT EXISTS plan_requests (id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, months INT NOT NULL, status TEXT NOT NULL DEFAULT 'new', ts BIGINT NOT NULL, resolved BIGINT)")
        cur.execute("CREATE TABLE IF NOT EXISTS promo_codes (code TEXT PRIMARY KEY, days INT NOT NULL, max_uses INT NOT NULL DEFAULT 0, used INT NOT NULL DEFAULT 0, valid_until BIGINT, active BOOLEAN NOT NULL DEFAULT TRUE, note TEXT NOT NULL DEFAULT '', created_at BIGINT NOT NULL DEFAULT 0)")
        cur.execute("CREATE TABLE IF NOT EXISTS promo_redemptions (id BIGSERIAL PRIMARY KEY, code TEXT NOT NULL, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, ts BIGINT NOT NULL, UNIQUE (code, user_id))")
        cur.connection.commit()
        _ready = True


def _admin(request, cur):
    uid, login, _ = A._user_from(request, cur)
    if login.strip().lower() != _admin_login():
        raise HTTPException(403, 'Нет доступа')
    _schema(cur)
    return uid


def _tags(raw):
    try:
        t = json.loads(raw) if raw else []
    except Exception:
        return []
    return [str(x) for x in t] if isinstance(t, list) else []


def _count(v):
    if isinstance(v, list):
        return len(v)
    if isinstance(v, dict):
        return sum(_count(x) if isinstance(x, (list, dict)) else 1 for x in v.values())
    return 0


def _stats(raw):
    out = {'size': len(raw or ''), 'entries': 0, 'habit_days': 0, 'water_days': 0, 'sport': False, 'profile': False, 'extra_keys': 0}
    try:
        data = json.loads(raw) if raw else {}
        s = json.loads(data.get('nt1') or '{}') if isinstance(data, dict) else {}
    except Exception:
        return out
    if not isinstance(s, dict):
        return out
    out['profile'] = bool(s.get('profile'))
    out['entries'] = sum(_count(v) for k, v in s.items() if ENTRY_KEYS.search(str(k)) and isinstance(v, (list, dict)))
    ht = s.get('habitTracker')
    rec = ht.get('records') if isinstance(ht, dict) else None
    if isinstance(rec, dict):
        out['habit_days'] = sum(1 for d in rec.values() if d)
    sp = s.get('sports')
    out['sport'] = bool(isinstance(sp, dict) and sp.get('plan'))
    w = s.get('water')
    out['water_days'] = len(w) if isinstance(w, dict) else 0
    fp = s.get('foodPrefs')
    ex = fp.get('d') if isinstance(fp, dict) else None
    out['extra_keys'] = len(ex) if isinstance(ex, dict) else 0
    return out


def _eff(status, paid_until, now):
    if status in ('paid', 'trial') and paid_until and paid_until < now:
        return 'expired'
    return status


def _rows(cur):
    now = int(time.time())
    cur.execute("SELECT u.id, u.login, u.created_at, COALESCE(u.email,''), u.twofa, COALESCE(d.updated_at,0), m.status, m.paid_until, COALESCE(m.plan,''), COALESCE(m.note,''), COALESCE(m.tags,'[]') FROM users u LEFT JOIN user_data d ON d.user_id=u.id LEFT JOIN admin_meta m ON m.user_id=u.id WHERE lower(u.login)<>%s ORDER BY u.id", (_admin_login(),))
    base = cur.fetchall()
    upd = {r[0]: r[5] for r in base}
    need = [uid for uid, u in upd.items() if u and (uid, u) not in _cache]
    if need:
        if len(_cache) > 20000:
            _cache.clear()
        cur.execute('SELECT user_id, data FROM user_data WHERE user_id = ANY(%s)', (need,))
        for uid, raw in cur.fetchall():
            _cache[(uid, upd[uid])] = _stats(raw)
    empty = _stats('')
    out = []
    for uid, login, created, email, twofa, u, status, paid_until, plan, note, tags in base:
        if status is None:
            status, paid_until, plan = 'trial', created + _gift_days(created) * DAY, GIFT_PLAN
        st = _cache.get((uid, u), empty)
        try:
            tg = json.loads(tags)
        except Exception:
            tg = []
        out.append({'id': uid, 'login': login, 'created': created, 'email': email, 'twofa': bool(twofa), 'last_sync': (u // 1000) if u else 0, 'status': _eff(status, paid_until, now), 'status_raw': status, 'paid_until': paid_until, 'plan': plan, 'note': note, 'tags': tg if isinstance(tg, list) else [], **st})
    return out


def _day(ts):
    return time.strftime('%Y-%m-%d', time.gmtime(ts))


def _segment(rows, seg, now):
    if seg == 'expiring':
        return [r for r in rows if r['status_raw'] in ('paid', 'trial') and r['paid_until'] and now <= r['paid_until'] <= now + 7 * DAY]
    if seg == 'expired':
        return [r for r in rows if r['status'] == 'expired']
    if seg == 'inactive':
        return [r for r in rows if r['last_sync'] and r['last_sync'] < now - 14 * DAY and r['entries'] > 0]
    if seg == 'nodata':
        return [r for r in rows if r['created'] < now - 3 * DAY and r['entries'] == 0 and r['habit_days'] == 0 and not r['sport']]
    if seg == 'new7':
        return [r for r in rows if r['created'] >= now - 7 * DAY]
    if seg == 'paying':
        return [r for r in rows if r['status'] in ('paid', 'vip')]
    if seg == 'trial':
        return [r for r in rows if r['status'] == 'trial']
    return rows


def _tier_info(login, created, meta, now, gift_used=False):
    """meta = (status, paid_until, plan) или None. Тариф: admin / pro / free."""
    if login.strip().lower() == _admin_login():
        return {'tier': 'admin', 'status': 'admin', 'plan': 'Admin', 'paid_until': None, 'days_left': None, 'gift': False, 'gift_expired': False, 'total_days': None}
    status, until, plan = meta if meta else ('trial', created + _gift_days(created) * DAY, GIFT_PLAN)
    gift = (plan or '') == GIFT_PLAN
    eff = _eff(status, until, now)
    tier = 'pro' if eff in ('paid', 'trial', 'vip') else 'free'
    days = None
    if until:
        days = max(0, -(-(until - now) // DAY)) if until >= now else 0
    total = (GIFT_DAYS if gift_used else _gift_days(created)) if gift else None
    return {'tier': tier, 'status': eff, 'plan': plan or '', 'paid_until': until, 'days_left': days, 'gift': gift and tier == 'pro', 'gift_expired': gift and eff == 'expired', 'total_days': total}


class MetaIn(BaseModel):
    user_id: int
    status: str
    plan: str = Field(default='', max_length=40)
    paid_until: int | None = None
    note: str = Field(default='', max_length=2000)
    tags: list[str] = Field(default_factory=list, max_length=10)


class PayIn(BaseModel):
    user_id: int
    amount: float = Field(gt=0, le=10000000)
    currency: str = Field(default='RUB', max_length=8)
    plan: str = Field(default='', max_length=40)
    note: str = Field(default='', max_length=200)
    extend_days: int = Field(default=0, ge=0, le=3650)


class UidIn(BaseModel):
    user_id: int


class ChooseIn(BaseModel):
    plan: str = Field(max_length=8)


class ReqIn(BaseModel):
    months: int = Field(ge=1, le=24)


class ResolveIn(BaseModel):
    id: int
    approve: bool
    amount: float | None = Field(default=None, ge=0, le=10000000)
    currency: str = Field(default='RUB', max_length=8)


class PromoIn(BaseModel):
    code: str = Field(max_length=40)
    days: int = Field(ge=1, le=3650)
    max_uses: int = Field(default=0, ge=0, le=10000000)
    valid_until: int | None = None
    active: bool = True
    note: str = Field(default='', max_length=200)


class PromoDel(BaseModel):
    code: str = Field(max_length=40)


class RedeemIn(BaseModel):
    code: str = Field(max_length=40)


def _promo_code(raw):
    code = re.sub(r'\s+', '', raw or '').upper()
    if not PROMO_RE.match(code):
        raise HTTPException(422, 'Промокод: 2–32 символа, буквы, цифры, «-» или «_»')
    return code


def _ensure_user(cur, uid):
    cur.execute('SELECT 1 FROM users WHERE id=%s', (uid,))
    if not cur.fetchone():
        raise HTTPException(404, 'Пользователь не найден')


def _extend(cur, uid, created, days, plan, now):
    cur.execute('SELECT status, paid_until, plan FROM admin_meta WHERE user_id=%s', (uid,))
    row = cur.fetchone()
    cur_until = row[1] if row and row[1] else (created + _gift_days(created) * DAY if not row else 0)
    until = max(now, cur_until) + days * DAY
    status = 'vip' if row and row[0] == 'vip' else 'paid'
    new_plan = plan or ('Pro' if not row or row[2] == GIFT_PLAN else row[2])
    cur.execute('INSERT INTO admin_meta (user_id,status,plan,paid_until,updated_at) VALUES (%s,%s,%s,%s,%s) ON CONFLICT (user_id) DO UPDATE SET status=EXCLUDED.status, plan=EXCLUDED.plan, paid_until=EXCLUDED.paid_until, updated_at=EXCLUDED.updated_at', (uid, status, new_plan, until, now))
    return until


def _grant(cur, uid, created, days, label, now):
    """Добавляет дни Pro поверх текущего срока (промокод). Оплаченный/VIP статус не меняется."""
    cur.execute('SELECT status, paid_until, plan FROM admin_meta WHERE user_id=%s', (uid,))
    row = cur.fetchone()
    if row and row[0] == 'blocked':
        raise HTTPException(403, 'Аккаунт заблокирован')
    cur_until = row[1] if row and row[1] else (created + _gift_days(created) * DAY if not row else 0)
    until = max(now, cur_until) + days * DAY
    keep = bool(row and row[0] in ('paid', 'vip'))
    status = row[0] if keep else 'trial'
    plan = row[2] if keep else label
    cur.execute('INSERT INTO admin_meta (user_id,status,plan,paid_until,updated_at) VALUES (%s,%s,%s,%s,%s) ON CONFLICT (user_id) DO UPDATE SET status=EXCLUDED.status, plan=EXCLUDED.plan, paid_until=EXCLUDED.paid_until, updated_at=EXCLUDED.updated_at', (uid, status, plan, until, now))
    return until


def _promo_state(cur, code, now):
    """Возвращает число дней промокода или поднимает HTTPException."""
    cur.execute('SELECT days, max_uses, used, valid_until, active FROM promo_codes WHERE code=%s', (code,))
    p = cur.fetchone()
    if not p or not p[4]:
        raise HTTPException(404, 'Промокод не найден')
    days, max_uses, used, valid_until, _a = p
    if valid_until and valid_until < now:
        raise HTTPException(410, 'Срок действия промокода истёк')
    if max_uses and used >= max_uses:
        raise HTTPException(409, 'Промокод больше не действует')
    return days


def install_admin_routes(app):
    @app.get('/api/admin/me')
    def admin_me(request: Request):
        with A._conn() as c, c.cursor() as cur:
            _, login, _ = A._user_from(request, cur)
        return {'admin': login.strip().lower() == _admin_login()}

    @app.get('/api/plan/me')
    def plan_me(request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, login, _ = A._user_from(request, cur)
            _schema(cur)
            cur.execute('SELECT created_at FROM users WHERE id=%s', (uid,))
            created = cur.fetchone()[0]
            cur.execute('SELECT status, paid_until, plan, tags FROM admin_meta WHERE user_id=%s', (uid,))
            mrow = cur.fetchone()
            cur.execute("SELECT months, ts FROM plan_requests WHERE user_id=%s AND status='new' ORDER BY ts DESC LIMIT 1", (uid,))
            rq = cur.fetchone()
        meta = tuple(mrow[:3]) if mrow else None
        tags = _tags(mrow[3]) if mrow else []
        info = _tier_info(login, created, meta, now, TAG_USED in tags)
        info['gift_available'] = info['tier'] == 'free' and TAG_FREE in tags and TAG_USED not in tags and (mrow[2] or '') != GIFT_PLAN
        info['gift_days'] = GIFT_DAYS
        info['pending'] = {'months': rq[0], 'ts': rq[1]} if rq else None
        info['server_time'] = now
        return info

    @app.post('/api/plan/choose')
    def plan_choose(body: ChooseIn, request: Request):
        if body.plan not in ('free', 'pro'):
            raise HTTPException(422, 'Неизвестный тариф')
        now = int(time.time())
        tag = 'выбрал ' + ('Pro' if body.plan == 'pro' else 'Free')
        with A._conn() as c, c.cursor() as cur:
            uid, _, _ = A._user_from(request, cur)
            _schema(cur)
            cur.execute('SELECT created_at FROM users WHERE id=%s', (uid,))
            created = cur.fetchone()[0]
            if now - created > 2 * DAY:
                return {'ok': False}
            cur.execute('SELECT status, plan, tags FROM admin_meta WHERE user_id=%s', (uid,))
            row = cur.fetchone()
            if row:
                old = _tags(row[2])
                tags = [t for t in old if not str(t).startswith('выбрал ')][:9] + [tag]
                if body.plan == 'free' and row[0] == 'trial' and (row[1] or '') == GIFT_PLAN and TAG_USED not in old:
                    cur.execute('UPDATE admin_meta SET status=%s, plan=%s, paid_until=NULL, tags=%s, updated_at=%s WHERE user_id=%s', ('free', '', json.dumps(tags, ensure_ascii=False), now, uid))
                else:
                    cur.execute('UPDATE admin_meta SET tags=%s, updated_at=%s WHERE user_id=%s', (json.dumps(tags, ensure_ascii=False), now, uid))
            elif body.plan == 'free':
                cur.execute('INSERT INTO admin_meta (user_id,status,plan,paid_until,tags,updated_at) VALUES (%s,%s,%s,NULL,%s,%s)', (uid, 'free', '', json.dumps([tag], ensure_ascii=False), now))
            else:
                cur.execute('INSERT INTO admin_meta (user_id,status,plan,paid_until,tags,updated_at) VALUES (%s,%s,%s,%s,%s,%s)', (uid, 'trial', GIFT_PLAN, created + _gift_days(created) * DAY, json.dumps([tag], ensure_ascii=False), now))
        return {'ok': True}

    @app.post('/api/plan/gift')
    def plan_gift(request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, login, _ = A._user_from(request, cur)
            _schema(cur)
            if login.strip().lower() == _admin_login():
                raise HTTPException(409, 'У администратора уже есть всё')
            cur.execute('SELECT status, paid_until, plan, tags FROM admin_meta WHERE user_id=%s', (uid,))
            row = cur.fetchone()
            tags = _tags(row[3]) if row else []
            if not row or TAG_FREE not in tags or TAG_USED in tags or (row[2] or '') == GIFT_PLAN or _eff(row[0], row[1], now) in ('paid', 'trial', 'vip'):
                raise HTTPException(409, 'Подарочный период недоступен')
            until = now + GIFT_DAYS * DAY
            tags = (tags + [TAG_USED])[-10:]
            cur.execute('UPDATE admin_meta SET status=%s, plan=%s, paid_until=%s, tags=%s, updated_at=%s WHERE user_id=%s', ('trial', GIFT_PLAN, until, json.dumps(tags, ensure_ascii=False), now, uid))
        return {'ok': True, 'paid_until': until, 'days': GIFT_DAYS}

    @app.get('/api/promo/check')
    def promo_check(request: Request, code: str = ''):
        now = int(time.time())
        ip = (request.headers.get('x-forwarded-for') or (request.client.host if request.client else '?')).split(',')[0].strip()
        if len(_chk) > 5000:
            _chk.clear()
        hist = [t for t in _chk.get(ip, []) if t > now - 60]
        if len(hist) >= 15:
            raise HTTPException(429, 'Слишком много попыток, подождите минуту')
        hist.append(now)
        _chk[ip] = hist
        norm = _promo_code(code)
        with A._conn() as c, c.cursor() as cur:
            _schema(cur)
            days = _promo_state(cur, norm, now)
        return {'ok': True, 'code': norm, 'days': days}

    @app.post('/api/promo/redeem')
    def promo_redeem(body: RedeemIn, request: Request):
        now = int(time.time())
        code = _promo_code(body.code)
        with A._conn() as c, c.cursor() as cur:
            uid, login, _ = A._user_from(request, cur)
            _schema(cur)
            if login.strip().lower() == _admin_login():
                raise HTTPException(409, 'У администратора уже есть всё')
            cur.execute('SELECT days, max_uses, used, valid_until, active FROM promo_codes WHERE code=%s FOR UPDATE', (code,))
            p = cur.fetchone()
            if not p or not p[4]:
                raise HTTPException(404, 'Промокод не найден')
            days, max_uses, used, valid_until, _a = p
            if valid_until and valid_until < now:
                raise HTTPException(410, 'Срок действия промокода истёк')
            if max_uses and used >= max_uses:
                raise HTTPException(409, 'Промокод больше не действует')
            cur.execute('SELECT 1 FROM promo_redemptions WHERE code=%s AND user_id=%s', (code, uid))
            if cur.fetchone():
                raise HTTPException(409, 'Вы уже использовали этот промокод')
            cur.execute('SELECT created_at FROM users WHERE id=%s', (uid,))
            created = cur.fetchone()[0]
            until = _grant(cur, uid, created, days, ('Промокод ' + code)[:40], now)
            cur.execute('INSERT INTO promo_redemptions (code, user_id, ts) VALUES (%s,%s,%s)', (code, uid, now))
            cur.execute('UPDATE promo_codes SET used=used+1 WHERE code=%s', (code,))
        return {'ok': True, 'days': days, 'paid_until': until}

    @app.get('/api/admin/promos')
    def admin_promos(request: Request):
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            cur.execute('SELECT code, days, max_uses, used, valid_until, active, note, created_at FROM promo_codes ORDER BY created_at DESC, code')
            items = [{'code': cd, 'days': d, 'max_uses': m, 'used': u, 'valid_until': v, 'active': a, 'note': n, 'created_at': ca} for cd, d, m, u, v, a, n, ca in cur.fetchall()]
        return {'items': items}

    @app.post('/api/admin/promo')
    def admin_promo_save(body: PromoIn, request: Request):
        code = _promo_code(body.code)
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            cur.execute('INSERT INTO promo_codes (code,days,max_uses,valid_until,active,note,created_at) VALUES (%s,%s,%s,%s,%s,%s,%s) ON CONFLICT (code) DO UPDATE SET days=EXCLUDED.days, max_uses=EXCLUDED.max_uses, valid_until=EXCLUDED.valid_until, active=EXCLUDED.active, note=EXCLUDED.note',
                        (code, body.days, body.max_uses, body.valid_until, body.active, body.note.strip(), now))
        return {'ok': True, 'code': code}

    @app.post('/api/admin/promo/delete')
    def admin_promo_delete(body: PromoDel, request: Request):
        code = _promo_code(body.code)
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            cur.execute('DELETE FROM promo_redemptions WHERE code=%s', (code,))
            cur.execute('DELETE FROM promo_codes WHERE code=%s', (code,))
        return {'ok': True}

    @app.post('/api/plan/request')
    def plan_request(body: ReqIn, request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, _, _ = A._user_from(request, cur)
            _schema(cur)
            cur.execute("SELECT id FROM plan_requests WHERE user_id=%s AND status='new'", (uid,))
            if cur.fetchone():
                cur.execute("UPDATE plan_requests SET months=%s, ts=%s WHERE user_id=%s AND status='new'", (body.months, now, uid))
            else:
                cur.execute('INSERT INTO plan_requests (user_id, months, ts) VALUES (%s,%s,%s)', (uid, body.months, now))
        return {'ok': True, 'months': body.months, 'ts': now}

    @app.get('/api/admin/requests')
    def admin_requests(request: Request):
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            cur.execute('SELECT r.id, r.user_id, u.login, r.months, r.status, r.ts, r.resolved FROM plan_requests r JOIN users u ON u.id=r.user_id ORDER BY (r.status=%s) DESC, r.ts DESC LIMIT 200', ('new',))
            items = [{'id': i, 'user_id': uid, 'login': lg, 'months': m, 'status': s, 'ts': t, 'resolved': rs} for i, uid, lg, m, s, t, rs in cur.fetchall()]
        return {'items': items}

    @app.post('/api/admin/request/resolve')
    def admin_resolve(body: ResolveIn, request: Request):
        now = int(time.time())
        until = None
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            cur.execute("SELECT r.user_id, r.months, u.created_at FROM plan_requests r JOIN users u ON u.id=r.user_id WHERE r.id=%s AND r.status='new'", (body.id,))
            row = cur.fetchone()
            if not row:
                raise HTTPException(404, 'Заявка не найдена или уже обработана')
            uid, months, created = row
            if body.approve:
                until = _extend(cur, uid, created, months * 30, 'Pro', now)
                if body.amount and body.amount > 0:
                    cur.execute('INSERT INTO admin_payments (user_id,amount,currency,plan,note,ts) VALUES (%s,%s,%s,%s,%s,%s)', (uid, body.amount, body.currency.strip().upper() or 'RUB', 'Pro', 'заявка #%d' % body.id, now))
            cur.execute('UPDATE plan_requests SET status=%s, resolved=%s WHERE id=%s', ('done' if body.approve else 'rejected', now, body.id))
        return {'ok': True, 'paid_until': until}

    @app.get('/api/admin/overview')
    def admin_overview(request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            rows = _rows(cur)
            cur.execute('SELECT currency, COALESCE(SUM(amount),0), COALESCE(SUM(amount) FILTER (WHERE ts>%s),0), COUNT(*) FROM admin_payments GROUP BY currency', (now - 30 * DAY,))
            rev = {cu: {'total': t, 'last30': l, 'count': n} for cu, t, l, n in cur.fetchall()}
            cur.execute('SELECT COUNT(DISTINCT user_id) FROM admin_payments')
            payers = cur.fetchone()[0]
            cur.execute("SELECT to_char(to_timestamp(ts),'YYYY-MM'), currency, SUM(amount) FROM admin_payments GROUP BY 1,2 ORDER BY 1 DESC LIMIT 24")
            months = [{'m': m, 'cur': cu, 'sum': s} for m, cu, s in cur.fetchall()]
            cur.execute("SELECT COUNT(*) FROM plan_requests WHERE status='new'")
            reqs = cur.fetchone()[0]
        total = len(rows)
        sign = {}
        for r in rows:
            if r['created'] >= now - 30 * DAY:
                sign[_day(r['created'])] = sign.get(_day(r['created']), 0) + 1
        signups = [{'d': _day(now - i * DAY), 'n': sign.get(_day(now - i * DAY), 0)} for i in range(29, -1, -1)]
        old = [r for r in rows if r['created'] < now - 7 * DAY]
        ret7 = round(100 * sum(1 for r in old if r['last_sync'] >= now - 7 * DAY) / len(old), 1) if old else None
        statuses = {}
        for r in rows:
            statuses[r['status']] = statuses.get(r['status'], 0) + 1
        funnel = [
            {'k': 'Регистрация', 'n': total},
            {'k': 'Есть данные в аккаунте', 'n': sum(1 for r in rows if r['last_sync'])},
            {'k': 'Заполнена анкета', 'n': sum(1 for r in rows if r['profile'])},
            {'k': 'Ведут дневник питания', 'n': sum(1 for r in rows if r['entries'] > 0)},
            {'k': 'Отмечают привычки', 'n': sum(1 for r in rows if r['habit_days'] > 0)},
            {'k': 'Есть план спорта', 'n': sum(1 for r in rows if r['sport'])},
        ]
        att = {k: len(_segment(rows, k, now)) for k in ('expiring', 'expired', 'inactive', 'nodata', 'trial')}
        att['requests'] = reqs
        return {
            'total': total,
            'new_24h': sum(1 for r in rows if r['created'] >= now - DAY),
            'new_7d': sum(1 for r in rows if r['created'] >= now - 7 * DAY),
            'new_30d': sum(1 for r in rows if r['created'] >= now - 30 * DAY),
            'dau': sum(1 for r in rows if r['last_sync'] >= now - DAY),
            'wau': sum(1 for r in rows if r['last_sync'] >= now - 7 * DAY),
            'mau': sum(1 for r in rows if r['last_sync'] >= now - 30 * DAY),
            'retention7': ret7,
            'signups': signups,
            'statuses': statuses,
            'funnel': funnel,
            'revenue': rev,
            'revenue_months': months,
            'payers': payers,
            'conversion': round(100 * payers / total, 1) if total else 0,
            'twofa': sum(1 for r in rows if r['twofa']),
            'emails': sum(1 for r in rows if r['email']),
            'avg_size_kb': round(sum(r['size'] for r in rows) / total / 1024, 1) if total else 0,
            'attention': att,
            'server_time': now,
        }

    @app.get('/api/admin/users')
    def admin_users(request: Request, q: str = '', status: str = '', seg: str = '', sort: str = 'created', page: int = 1, per: int = 40):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            rows = _segment(_rows(cur), seg, now)
        if status:
            rows = [r for r in rows if r['status'] == status]
        ql = q.strip().lower()
        if ql:
            rows = [r for r in rows if ql in r['login'].lower() or ql in r['email'].lower() or ql in r['note'].lower() or any(ql in t.lower() for t in r['tags'])]
        key = {'created': 'created', 'last': 'last_sync', 'entries': 'entries', 'size': 'size'}.get(sort, 'created')
        rows.sort(key=lambda r: r[key], reverse=True)
        per = max(10, min(per, 100))
        page = max(1, page)
        return {'total': len(rows), 'page': page, 'per': per, 'items': rows[(page - 1) * per: page * per]}

    @app.get('/api/admin/user/{uid}')
    def admin_user(uid: int, request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            row = next((r for r in _rows(cur) if r['id'] == uid), None)
            if not row:
                raise HTTPException(404, 'Пользователь не найден')
            cur.execute('SELECT id, amount, currency, plan, note, ts FROM admin_payments WHERE user_id=%s ORDER BY ts DESC LIMIT 50', (uid,))
            pays = [{'id': i, 'amount': a, 'currency': cu, 'plan': p, 'note': n, 'ts': t} for i, a, cu, p, n, t in cur.fetchall()]
            cur.execute('SELECT COUNT(*) FROM tokens WHERE user_id=%s AND expires>%s', (uid, now))
            sessions = cur.fetchone()[0]
        return {'user': row, 'payments': pays, 'sessions': sessions}

    @app.post('/api/admin/user/meta')
    def admin_meta(body: MetaIn, request: Request):
        if body.status not in STATUSES:
            raise HTTPException(422, 'Неизвестный статус')
        tags = [t.strip()[:24] for t in body.tags if t.strip()][:10]
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            _ensure_user(cur, body.user_id)
            cur.execute('INSERT INTO admin_meta (user_id,status,plan,paid_until,note,tags,updated_at) VALUES (%s,%s,%s,%s,%s,%s,%s) ON CONFLICT (user_id) DO UPDATE SET status=EXCLUDED.status, plan=EXCLUDED.plan, paid_until=EXCLUDED.paid_until, note=EXCLUDED.note, tags=EXCLUDED.tags, updated_at=EXCLUDED.updated_at',
                        (body.user_id, body.status, body.plan.strip(), body.paid_until, body.note, json.dumps(tags, ensure_ascii=False), int(time.time())))
        return {'ok': True}

    @app.post('/api/admin/payment')
    def admin_payment(body: PayIn, request: Request):
        now = int(time.time())
        until = None
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            _ensure_user(cur, body.user_id)
            cur.execute('INSERT INTO admin_payments (user_id,amount,currency,plan,note,ts) VALUES (%s,%s,%s,%s,%s,%s)', (body.user_id, body.amount, body.currency.strip().upper() or 'RUB', body.plan.strip(), body.note.strip(), now))
            if body.extend_days:
                cur.execute('SELECT created_at FROM users WHERE id=%s', (body.user_id,))
                created = cur.fetchone()[0]
                until = _extend(cur, body.user_id, created, body.extend_days, body.plan.strip(), now)
        return {'ok': True, 'paid_until': until}

    @app.post('/api/admin/user/revoke')
    def admin_revoke(body: UidIn, request: Request):
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            _ensure_user(cur, body.user_id)
            cur.execute('DELETE FROM tokens WHERE user_id=%s', (body.user_id,))
        return {'ok': True}

    @app.get('/api/admin/payments')
    def admin_payments(request: Request, limit: int = 100):
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            cur.execute('SELECT p.id, u.login, p.amount, p.currency, p.plan, p.note, p.ts FROM admin_payments p JOIN users u ON u.id=p.user_id ORDER BY p.ts DESC LIMIT %s', (max(1, min(limit, 500)),))
            items = [{'id': i, 'login': lg, 'amount': a, 'currency': cu, 'plan': p, 'note': n, 'ts': t} for i, lg, a, cu, p, n, t in cur.fetchall()]
        return {'items': items}

    @app.get('/api/admin/export')
    def admin_export(request: Request):
        with A._conn() as c, c.cursor() as cur:
            _admin(request, cur)
            return {'rows': _rows(cur)}
