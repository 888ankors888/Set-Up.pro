"""Аккаунты и синхронизация данных между устройствами.

Хранилище: Postgres по переменной DATABASE_URL. Без неё регистрация отключена
(ready=false), чтобы не терять аккаунты на временном диске.
"""
import hashlib
import hmac
import json
import os
import re
import secrets
import smtplib
import ssl
import threading
import time
from email.message import EmailMessage

from fastapi import HTTPException, Request
from pydantic import BaseModel, Field

try:
    import psycopg
except Exception:  # зависимость ещё не установлена
    psycopg = None

LOGIN_RE = re.compile(r'^[A-Za-z0-9_.\-@а-яА-ЯёЁ]{3,40}$')
MAX_DATA = 3_000_000
TOKEN_DAYS = 120
_lock = threading.Lock()
_ready_schema = False
_attempts: dict[str, list[float]] = {}


def _url():
    return os.environ.get('DATABASE_URL', '').strip()


def _enabled():
    return bool(_url()) and psycopg is not None


def _conn():
    if not _enabled():
        raise HTTPException(503, 'Аккаунты пока недоступны')
    c = psycopg.connect(_url(), connect_timeout=10)
    global _ready_schema
    if not _ready_schema:
        with _lock:
            if not _ready_schema:
                with c.cursor() as cur:
                    cur.execute('CREATE TABLE IF NOT EXISTS users (id BIGSERIAL PRIMARY KEY, login TEXT UNIQUE NOT NULL, pw_hash TEXT NOT NULL, created_at BIGINT NOT NULL)')
                    cur.execute('CREATE TABLE IF NOT EXISTS tokens (hash TEXT PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires BIGINT NOT NULL)')
                    cur.execute('ALTER TABLE users ADD COLUMN IF NOT EXISTS email TEXT')
                    cur.execute('ALTER TABLE users ADD COLUMN IF NOT EXISTS twofa BOOLEAN NOT NULL DEFAULT FALSE')
                    cur.execute('CREATE TABLE IF NOT EXISTS codes (key TEXT PRIMARY KEY, user_id BIGINT NOT NULL, email TEXT NOT NULL, code_hash TEXT NOT NULL, expires BIGINT NOT NULL, attempts INT NOT NULL DEFAULT 0, created BIGINT NOT NULL)')
                    cur.execute('CREATE TABLE IF NOT EXISTS user_data (user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT NOT NULL, updated_at BIGINT NOT NULL)')
                c.commit()
                _ready_schema = True
    return c


def _hash_pw(pw: str, salt: bytes | None = None) -> str:
    salt = salt or secrets.token_bytes(16)
    h = hashlib.scrypt(pw.encode(), salt=salt, n=2 ** 14, r=8, p=1, dklen=32)
    return 'scrypt$' + salt.hex() + '$' + h.hex()


def _check_pw(pw: str, stored: str) -> bool:
    try:
        _, salt, h = stored.split('$')
        calc = hashlib.scrypt(pw.encode(), salt=bytes.fromhex(salt), n=2 ** 14, r=8, p=1, dklen=32)
        return hmac.compare_digest(calc.hex(), h)
    except Exception:
        return False


def _throttle(key: str):
    now = time.time()
    lst = [t for t in _attempts.get(key, []) if now - t < 600]
    if len(lst) >= 10:
        raise HTTPException(429, 'Слишком много попыток, попробуйте через несколько минут')
    lst.append(now)
    _attempts[key] = lst


def _new_token(cur, uid: int) -> str:
    tok = secrets.token_urlsafe(32)
    cur.execute('INSERT INTO tokens (hash, user_id, expires) VALUES (%s,%s,%s)', (hashlib.sha256(tok.encode()).hexdigest(), uid, int(time.time()) + TOKEN_DAYS * 86400))
    return tok


def _user_from(request: Request, cur):
    h = request.headers.get('authorization', '')
    if not h.lower().startswith('bearer '):
        raise HTTPException(401, 'Нужен вход в аккаунт')
    th = hashlib.sha256(h[7:].strip().encode()).hexdigest()
    cur.execute('SELECT t.user_id, u.login, t.expires FROM tokens t JOIN users u ON u.id=t.user_id WHERE t.hash=%s', (th,))
    row = cur.fetchone()
    if not row or row[2] < time.time():
        raise HTTPException(401, 'Сессия закончилась, войдите снова')
    return row[0], row[1], th


EMAIL_RE = re.compile(r'^[^@\s]{1,64}@[^@\s]{1,255}\.[^@\s.]{2,}$')


def _mail_ready():
    return bool(os.environ.get('SMTP_HOST') and os.environ.get('SMTP_USER') and os.environ.get('SMTP_PASSWORD'))


def _send_code(email: str, code: str, what: str):
    if not _mail_ready():
        raise HTTPException(503, 'Отправка писем пока не настроена')
    msg = EmailMessage()
    msg['Subject'] = f'Set-Up: код {code}'
    msg['From'] = os.environ.get('SMTP_FROM') or os.environ['SMTP_USER']
    msg['To'] = email
    msg.set_content(f'Ваш код для {what}: {code}\n\nОн действует 10 минут. Если это были не вы, просто проигнорируйте письмо.')
    host, port = os.environ['SMTP_HOST'], int(os.environ.get('SMTP_PORT', '587'))
    try:
        if port == 465:
            with smtplib.SMTP_SSL(host, port, timeout=15, context=ssl.create_default_context()) as sm:
                sm.login(os.environ['SMTP_USER'], os.environ['SMTP_PASSWORD'])
                sm.send_message(msg)
        else:
            with smtplib.SMTP(host, port, timeout=15) as sm:
                sm.starttls(context=ssl.create_default_context())
                sm.login(os.environ['SMTP_USER'], os.environ['SMTP_PASSWORD'])
                sm.send_message(msg)
    except Exception:
        raise HTTPException(502, 'Не удалось отправить письмо, проверьте адрес и попробуйте позже') from None


def _mask(email: str) -> str:
    n, _, d = email.partition('@')
    return (n[:1] + '***@' + d) if email else ''


def _issue(cur, key: str, uid: int, email: str, what: str):
    cur.execute('SELECT created FROM codes WHERE key=%s', (key,))
    row = cur.fetchone()
    if row and time.time() - row[0] < 30:
        raise HTTPException(429, 'Код уже отправлен, повторить можно через 30 секунд')
    code = '%06d' % secrets.randbelow(1_000_000)
    now = int(time.time())
    cur.execute('DELETE FROM codes WHERE key=%s', (key,))
    cur.execute('INSERT INTO codes (key, user_id, email, code_hash, expires, attempts, created) VALUES (%s,%s,%s,%s,%s,0,%s)', (key, uid, email, hashlib.sha256((key + code).encode()).hexdigest(), now + 600, now))
    _send_code(email, code, what)


def _verify(cur, key: str, code: str):
    cur.execute('SELECT user_id, email, code_hash, expires, attempts FROM codes WHERE key=%s FOR UPDATE', (key,))
    row = cur.fetchone()
    if not row or row[3] < time.time():
        raise HTTPException(400, 'Код устарел, запросите новый')
    if row[4] >= 5:
        cur.execute('DELETE FROM codes WHERE key=%s', (key,))
        raise HTTPException(429, 'Слишком много попыток, запросите новый код')
    if not hmac.compare_digest(row[2], hashlib.sha256((key + code.strip()).encode()).hexdigest()):
        cur.execute('UPDATE codes SET attempts=attempts+1 WHERE key=%s', (key,))
        cur.connection.commit()
        raise HTTPException(400, 'Неверный код')
    cur.execute('DELETE FROM codes WHERE key=%s', (key,))
    return row[0], row[1]


class Creds(BaseModel):
    login: str = Field(min_length=3, max_length=40)
    password: str = Field(min_length=6, max_length=128)


class EmailIn(BaseModel):
    email: str = Field(min_length=5, max_length=320)


class CodeIn(BaseModel):
    code: str = Field(min_length=4, max_length=8)


class Challenge(BaseModel):
    challenge: str = Field(min_length=10, max_length=100)
    code: str = Field(min_length=4, max_length=8)


class ResetStart(BaseModel):
    login: str = Field(min_length=3, max_length=40)


class ResetConfirm(BaseModel):
    challenge: str = Field(min_length=10, max_length=100)
    code: str = Field(min_length=4, max_length=8)
    password: str = Field(min_length=6, max_length=128)


class PwIn(BaseModel):
    password: str = Field(min_length=1, max_length=128)


class Push(BaseModel):
    data: dict
    base: int = 0


def install_auth_routes(app):
    @app.get('/api/auth/status')
    def status():
        return {'ready': _enabled(), 'twofa': _enabled() and _mail_ready()}

    @app.post('/api/auth/register')
    def register(body: Creds, request: Request):
        login = body.login.strip()
        if not LOGIN_RE.match(login):
            raise HTTPException(422, 'Логин: 3–40 символов, буквы, цифры и . _ - @')
        _throttle('r:' + (request.client.host if request.client else '?'))
        with _conn() as c, c.cursor() as cur:
            cur.execute('SELECT 1 FROM users WHERE lower(login)=lower(%s)', (login,))
            if cur.fetchone():
                raise HTTPException(409, 'Такой логин уже занят')
            cur.execute('INSERT INTO users (login, pw_hash, created_at) VALUES (%s,%s,%s) RETURNING id', (login, _hash_pw(body.password), int(time.time())))
            uid = cur.fetchone()[0]
            tok = _new_token(cur, uid)
        return {'token': tok, 'login': login}

    @app.post('/api/auth/login')
    def login(body: Creds, request: Request):
        lg = body.login.strip()
        _throttle('l:' + (request.client.host if request.client else '?') + ':' + lg.lower())
        with _conn() as c, c.cursor() as cur:
            cur.execute('SELECT id, login, pw_hash, twofa, email FROM users WHERE lower(login)=lower(%s)', (lg,))
            row = cur.fetchone()
            if not row or not _check_pw(body.password, row[2]):
                raise HTTPException(401, 'Неверный логин или пароль')
            if row[3] and row[4]:
                ch = secrets.token_urlsafe(24)
                _issue(cur, 'login:' + ch, row[0], row[4], 'входа в аккаунт')
                return {'need_2fa': True, 'challenge': ch, 'email': _mask(row[4])}
            tok = _new_token(cur, row[0])
        return {'token': tok, 'login': row[1]}

    @app.post('/api/auth/login/2fa')
    def login_2fa(body: Challenge, request: Request):
        _throttle('t:' + (request.client.host if request.client else '?'))
        with _conn() as c, c.cursor() as cur:
            uid, _ = _verify(cur, 'login:' + body.challenge, body.code)
            cur.execute('SELECT login FROM users WHERE id=%s', (uid,))
            lg = cur.fetchone()[0]
            tok = _new_token(cur, uid)
        return {'token': tok, 'login': lg}

    @app.get('/api/auth/me')
    def me(request: Request):
        with _conn() as c, c.cursor() as cur:
            uid, login, _ = _user_from(request, cur)
            cur.execute('SELECT email, twofa FROM users WHERE id=%s', (uid,))
            e, t = cur.fetchone()
        return {'login': login, 'twofa': bool(t), 'email': _mask(e or '')}

    @app.post('/api/auth/2fa/start')
    def twofa_start(body: EmailIn, request: Request):
        email = body.email.strip().lower()
        if not EMAIL_RE.match(email):
            raise HTTPException(422, 'Проверьте адрес почты')
        with _conn() as c, c.cursor() as cur:
            uid, _, _ = _user_from(request, cur)
            _throttle('s:%d' % uid)
            _issue(cur, 'enable:%d' % uid, uid, email, 'подтверждения почты')
        return {'sent': True, 'email': _mask(email)}

    @app.post('/api/auth/2fa/enable')
    def twofa_enable(body: CodeIn, request: Request):
        with _conn() as c, c.cursor() as cur:
            uid, _, _ = _user_from(request, cur)
            _, email = _verify(cur, 'enable:%d' % uid, body.code)
            cur.execute('UPDATE users SET email=%s, twofa=TRUE WHERE id=%s', (email, uid))
        return {'twofa': True, 'email': _mask(email)}

    @app.post('/api/auth/2fa/disable')
    def twofa_disable(body: PwIn, request: Request):
        with _conn() as c, c.cursor() as cur:
            uid, _, _ = _user_from(request, cur)
            _throttle('d:%d' % uid)
            cur.execute('SELECT pw_hash FROM users WHERE id=%s', (uid,))
            if not _check_pw(body.password, cur.fetchone()[0]):
                raise HTTPException(401, 'Неверный пароль')
            cur.execute('UPDATE users SET twofa=FALSE WHERE id=%s', (uid,))
        return {'twofa': False}

    @app.post('/api/auth/reset/start')
    def reset_start(body: ResetStart, request: Request):
        lg = body.login.strip()
        ip = request.client.host if request.client else '?'
        _throttle('p:' + ip)
        _throttle('p:' + lg.lower())
        ch = secrets.token_urlsafe(24)
        masked = ''
        with _conn() as c, c.cursor() as cur:
            cur.execute('SELECT id, email FROM users WHERE lower(login)=lower(%s)', (lg,))
            row = cur.fetchone()
            if row and row[1]:
                _issue(cur, 'reset:' + ch, row[0], row[1], 'смены пароля')
                masked = _mask(row[1])
        # ответ одинаковый для любого логина, чтобы нельзя было подбирать существующие аккаунты
        return {'challenge': ch, 'email': masked}

    @app.post('/api/auth/reset/confirm')
    def reset_confirm(body: ResetConfirm, request: Request):
        _throttle('q:' + (request.client.host if request.client else '?'))
        with _conn() as c, c.cursor() as cur:
            uid, _ = _verify(cur, 'reset:' + body.challenge, body.code)
            cur.execute('UPDATE users SET pw_hash=%s WHERE id=%s', (_hash_pw(body.password), uid))
            cur.execute('DELETE FROM tokens WHERE user_id=%s', (uid,))
        return {'ok': True}

    @app.post('/api/auth/logout')
    def logout(request: Request):
        with _conn() as c, c.cursor() as cur:
            _, _, th = _user_from(request, cur)
            cur.execute('DELETE FROM tokens WHERE hash=%s', (th,))
        return {'ok': True}

    @app.get('/api/sync')
    def pull(request: Request):
        with _conn() as c, c.cursor() as cur:
            uid, login, _ = _user_from(request, cur)
            cur.execute('SELECT data, updated_at FROM user_data WHERE user_id=%s', (uid,))
            row = cur.fetchone()
        if not row:
            return {'login': login, 'data': None, 'updated_at': 0}
        return {'login': login, 'data': json.loads(row[0]), 'updated_at': row[1]}

    @app.post('/api/sync')
    def push(body: Push, request: Request):
        raw = json.dumps(body.data, ensure_ascii=False)
        if len(raw) > MAX_DATA:
            raise HTTPException(413, 'Слишком много данных')
        if not all(isinstance(v, str) for v in body.data.values()):
            raise HTTPException(422, 'Неверный формат данных')
        with _conn() as c, c.cursor() as cur:
            uid, _, _ = _user_from(request, cur)
            cur.execute('SELECT updated_at FROM user_data WHERE user_id=%s FOR UPDATE', (uid,))
            row = cur.fetchone()
            if row and row[0] > body.base:
                raise HTTPException(409, 'На сервере более новые данные')
            now = int(time.time() * 1000)
            if row:
                cur.execute('UPDATE user_data SET data=%s, updated_at=%s WHERE user_id=%s', (raw, now, uid))
            else:
                cur.execute('INSERT INTO user_data (user_id, data, updated_at) VALUES (%s,%s,%s)', (uid, raw, now))
        return {'updated_at': now}
