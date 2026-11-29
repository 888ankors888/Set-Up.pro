"""Реферальная программа Set-Up.

Каждый зарегистрированный пользователь получает постоянный код. Приглашённый друг после регистрации по ссылке получает
Pro на REF_INVITED_DAYS дней в совокупности (не суммируется с подарком регистрации: срок — максимум из текущего и «сейчас +30 дней»),
пригласивший — +REF_INVITER_DAYS дней Pro за каждого (не более REF_INVITER_MAX друзей, дни прибавляются к сроку).
Защита: нельзя пригласить самого себя, один аккаунт — одно приглашение, бонус только для аккаунтов не старше REF_WINDOW.
"""
import logging
import secrets
import threading
import time

from fastapi import HTTPException, Request
from pydantic import BaseModel, Field

import admin_api as M
import auth_api as A

REF_INVITED_DAYS = 30
REF_INVITER_DAYS = 14
REF_INVITER_MAX = 20
REF_WINDOW = 3 * 86400
ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
_lock = threading.Lock()
_ready = False
_chk = {}


class ClaimIn(BaseModel):
    code: str = Field(max_length=20)


def _schema(cur):
    global _ready
    M._schema(cur)
    if _ready:
        return
    with _lock:
        if _ready:
            return
        cur.execute('CREATE TABLE IF NOT EXISTS ref_codes (user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, code TEXT UNIQUE NOT NULL, created_at BIGINT NOT NULL DEFAULT 0)')
        cur.execute('CREATE TABLE IF NOT EXISTS referrals (id BIGSERIAL PRIMARY KEY, referrer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, referred_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE, ts BIGINT NOT NULL, inviter_rewarded BOOLEAN NOT NULL DEFAULT FALSE)')
        cur.connection.commit()
        _ready = True


def _norm(code):
    c = ''.join((code or '').split()).upper()
    if not (4 <= len(c) <= 12) or any(ch not in ALPHABET for ch in c):
        raise HTTPException(422, 'Неверная ссылка-приглашение')
    return c


def _my_code(cur, uid, now):
    cur.execute('SELECT code FROM ref_codes WHERE user_id=%s', (uid,))
    row = cur.fetchone()
    if row:
        return row[0]
    for _ in range(8):
        code = ''.join(secrets.choice(ALPHABET) for _ in range(7))
        cur.execute('INSERT INTO ref_codes (user_id, code, created_at) VALUES (%s,%s,%s) ON CONFLICT DO NOTHING', (uid, code, now))
        cur.execute('SELECT code FROM ref_codes WHERE user_id=%s', (uid,))
        row = cur.fetchone()
        if row:
            return row[0]
    raise HTTPException(503, 'Не удалось создать ссылку, попробуйте ещё раз')


def _mask(login):
    login = (login or '').strip()
    return (login[:2] + '***') if len(login) > 2 else login + '***'


def _ensure_days(cur, uid, created, days, label, now):
    """Приглашённому: Pro не менее чем на days дней от сейчас (подарок регистрации не суммируется)."""
    cur.execute('SELECT status, paid_until, plan FROM admin_meta WHERE user_id=%s', (uid,))
    row = cur.fetchone()
    if row and row[0] == 'blocked':
        raise HTTPException(403, 'Аккаунт заблокирован')
    cur_until = row[1] if row and row[1] else (created + M._gift_days(created) * M.DAY if not row else 0)
    until = max(cur_until, now + days * M.DAY)
    keep = bool(row and row[0] in ('paid', 'vip'))
    status = row[0] if keep else 'trial'
    plan = row[2] if keep else label
    cur.execute('INSERT INTO admin_meta (user_id,status,plan,paid_until,updated_at) VALUES (%s,%s,%s,%s,%s) ON CONFLICT (user_id) DO UPDATE SET status=EXCLUDED.status, plan=EXCLUDED.plan, paid_until=EXCLUDED.paid_until, updated_at=EXCLUDED.updated_at', (uid, status, plan, until, now))
    return until


def install_referral_routes(app):
    try:
        from friends_api import install_friends_routes
        install_friends_routes(app)
    except Exception:
        logging.getLogger('uvicorn.error').exception('friends_api disabled')

    @app.get('/api/ref/me')
    def ref_me(request: Request):
        now = int(time.time())
        with A._conn() as c, c.cursor() as cur:
            uid, _login, _ = A._user_from(request, cur)
            _schema(cur)
            code = _my_code(cur, uid, now)
            cur.execute('SELECT COUNT(*), COUNT(*) FILTER (WHERE inviter_rewarded) FROM referrals WHERE referrer_id=%s', (uid,))
            total, rewarded = cur.fetchone()
        return {'code': code, 'invited': total, 'earned_days': rewarded * REF_INVITER_DAYS, 'invited_days': REF_INVITED_DAYS, 'inviter_days': REF_INVITER_DAYS, 'inviter_max': REF_INVITER_MAX}

    @app.get('/api/ref/check')
    def ref_check(request: Request, code: str = ''):
        now = int(time.time())
        ip = (request.headers.get('x-forwarded-for') or (request.client.host if request.client else '?')).split(',')[0].strip()
        if len(_chk) > 5000:
            _chk.clear()
        hist = [t for t in _chk.get(ip, []) if t > now - 60]
        if len(hist) >= 20:
            raise HTTPException(429, 'Слишком много попыток, подождите минуту')
        hist.append(now)
        _chk[ip] = hist
        norm = _norm(code)
        with A._conn() as c, c.cursor() as cur:
            _schema(cur)
            cur.execute('SELECT u.login FROM ref_codes r JOIN users u ON u.id=r.user_id WHERE r.code=%s', (norm,))
            row = cur.fetchone()
        if not row:
            raise HTTPException(404, 'Приглашение не найдено')
        return {'ok': True, 'code': norm, 'inviter': _mask(row[0]), 'days': REF_INVITED_DAYS}

    @app.post('/api/ref/claim')
    def ref_claim(body: ClaimIn, request: Request):
        now = int(time.time())
        code = _norm(body.code)
        with A._conn() as c, c.cursor() as cur:
            uid, login, _ = A._user_from(request, cur)
            _schema(cur)
            if login.strip().lower() == M._admin_login():
                raise HTTPException(409, 'У администратора уже есть всё')
            cur.execute('SELECT created_at FROM users WHERE id=%s', (uid,))
            created = cur.fetchone()[0]
            if now - created > REF_WINDOW:
                raise HTTPException(409, 'Бонус по приглашению доступен только для новых аккаунтов')
            cur.execute('SELECT 1 FROM referrals WHERE referred_id=%s', (uid,))
            if cur.fetchone():
                raise HTTPException(409, 'Вы уже использовали приглашение')
            cur.execute('SELECT r.user_id, u.login, u.created_at FROM ref_codes r JOIN users u ON u.id=r.user_id WHERE r.code=%s', (code,))
            ref = cur.fetchone()
            if not ref:
                raise HTTPException(404, 'Приглашение не найдено')
            ref_uid, ref_login, ref_created = ref
            if ref_uid == uid:
                raise HTTPException(409, 'Нельзя использовать собственную ссылку')
            until = _ensure_days(cur, uid, created, REF_INVITED_DAYS, 'Приглашение', now)
            rewarded = False
            if ref_login.strip().lower() != M._admin_login():
                cur.execute('SELECT COUNT(*) FROM referrals WHERE referrer_id=%s AND inviter_rewarded', (ref_uid,))
                if cur.fetchone()[0] < REF_INVITER_MAX:
                    try:
                        M._grant(cur, ref_uid, ref_created, REF_INVITER_DAYS, 'Приглашение друга', now)
                        rewarded = True
                    except HTTPException:
                        rewarded = False
            cur.execute('INSERT INTO referrals (referrer_id, referred_id, ts, inviter_rewarded) VALUES (%s,%s,%s,%s)', (ref_uid, uid, now, rewarded))
        return {'ok': True, 'days': REF_INVITED_DAYS, 'paid_until': until}
