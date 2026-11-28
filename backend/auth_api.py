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
import threading
import time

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


class Creds(BaseModel):
    login: str = Field(min_length=3, max_length=40)
    password: str = Field(min_length=6, max_length=128)


class Push(BaseModel):
    data: dict
    base: int = 0


def install_auth_routes(app):
    @app.get('/api/auth/status')
    def status():
        return {'ready': _enabled()}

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
            cur.execute('SELECT id, login, pw_hash FROM users WHERE lower(login)=lower(%s)', (lg,))
            row = cur.fetchone()
            if not row or not _check_pw(body.password, row[2]):
                raise HTTPException(401, 'Неверный логин или пароль')
            tok = _new_token(cur, row[0])
        return {'token': tok, 'login': row[1]}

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
