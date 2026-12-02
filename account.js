/* Аккаунт: регистрация (логин + пароль), вход с другого устройства, синхронизация данных. */
(() => {
'use strict';
if (window.setupAccount) return;
const API = 'https://food-pro-api.onrender.com';
const AUTH = 'setup_auth', META = 'setup_sync_meta';
const KEYS = ['nt1', 'sportHubFavs', 'setup_data_saved', 'setup_avatar', 'setup_lang'];
const LS = localStorage, rawSet = Storage.prototype.setItem;
let twofaOn = false, me = null, ready = false, dirty = false, timer = 0, busy = false, dlg = null;
const J = (k, d) => { try { return JSON.parse(LS.getItem(k)) || d; } catch (e) { return d; } };
const auth = () => J(AUTH, null);
const meta = () => J(META, { base: 0 });
const setMeta = m => rawSet.call(LS, META, JSON.stringify(m));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
async function api(path, opt = {}) {
  const a = auth(), h = { 'Content-Type': 'application/json' };
  if (a && opt.auth !== false) h.Authorization = 'Bearer ' + a.token;
  const r = await fetch(API + path, { method: opt.body ? 'POST' : (opt.method || 'GET'), headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined, keepalive: !!opt.keepalive });
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((j && (typeof j.detail === 'string' ? j.detail : 'Проверьте введённые данные')) || 'Ошибка сервера'); e.status = r.status; e.body = j; throw e; }
  return j;
}
function collect() { const o = {}; KEYS.forEach(k => { const v = LS.getItem(k); if (v != null) o[k] = v; }); return o; }
function apply(data) { KEYS.forEach(k => { if (data && data[k] != null) rawSet.call(LS, k, data[k]); }); }
async function push(keepalive) {
  const a = auth(); if (!a || busy) return;
  busy = true; clearTimeout(timer);
  try {
    const r = await api('/api/sync', { body: { data: collect(), base: meta().base }, keepalive });
    setMeta({ base: r.updated_at }); dirty = false;
  } catch (e) {
    if (e.status === 401) { LS.removeItem(AUTH); }
    else if (e.status === 409) { busy = false; await pull(true); }
  } finally { busy = false; }
}
async function pull(force) {
  const a = auth(); if (!a) return;
  try {
    const r = await api('/api/sync');
    if (!r.data) { if (dirty || force) await push(); return; }
    if (r.updated_at > meta().base && (!dirty || force)) {
      const cur = LS.getItem('nt1'); if (cur && dirty) rawSet.call(LS, 'nt1_backup_local', cur);
      apply(r.data); setMeta({ base: r.updated_at }); dirty = false;
      location.reload();
    }
  } catch (e) { if (e.status === 401) LS.removeItem(AUTH); }
}
Storage.prototype.setItem = function (k, v) {
  rawSet.call(this, k, v);
  if (this === LS && KEYS.includes(k) && auth()) { dirty = true; clearTimeout(timer); timer = setTimeout(() => push(), 2000); }
};
addEventListener('pagehide', () => { if (dirty && auth()) push(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (dirty) push(true); } else pull(); });
setInterval(() => { if (!document.hidden) pull(); }, 60000);

const css = document.createElement('style');
css.textContent = `.ac-back{position:fixed;inset:0;z-index:9500;background:rgba(2,9,7,.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px}
.ac-card{width:100%;max-width:400px;background:#0c1d17;border:1px solid rgba(184,255,44,.35);border-radius:24px;padding:22px;color:#effff6;font-family:system-ui,-apple-system,sans-serif}
.ac-card h2{margin:0 0 6px;font-size:22px}.ac-card p{margin:0 0 12px;font-size:14px;line-height:1.4;color:#c9ddd2}
.ac-card input{width:100%;box-sizing:border-box;margin:0 0 10px;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:#08140f;color:#fff;font-size:16px}
.ac-btn{display:block;width:100%;padding:13px;border-radius:14px;border:0;background:#b8ff2c;color:#000;font:700 15px system-ui;cursor:pointer;margin-top:4px}
.ac-btn.ghost{background:transparent;color:#b8ff2c;border:1px solid rgba(184,255,44,.4)}
.ac-err{color:#ff8a7a;font-size:13px;min-height:16px;margin:0 0 6px}`;
document.head.append(css);

function modal(inner) {
  return new Promise(res => {
    const b = document.createElement('div'); b.className = 'ac-back'; b.style.zIndex = 9700; b.innerHTML = '<form class="ac-card">' + inner + '</form>'; document.body.append(b);
    const f = b.firstChild; const done = v => { b.remove(); res(v); };
    f.querySelectorAll('[data-x]').forEach(x => x.onclick = () => done(null));
    f.onsubmit = async e => { e.preventDefault(); const err = f.querySelector('.ac-err'), btn = f.querySelector('.ac-btn'); err.textContent = ''; btn.disabled = true; try { const r = await f.__submit(f); done(r === undefined ? true : r); } catch (x) { err.textContent = x.message === 'Failed to fetch' ? 'Нет связи с сервером' : x.message; btn.disabled = false; } };
    f.__open = true; b.__f = f; setTimeout(() => { const i = f.querySelector('input'); i && i.focus(); }, 50);
    res.f = f; modal.last = f;
  });
}
const ERR = '<p class="ac-err" role="alert"></p>';
function askCode(r) {
  const p = modal(`<h2>Код из письма</h2><p>Мы отправили код на ${esc(r.email)}. Он действует 10 минут.</p><input name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="Код" required>${ERR}<button class="ac-btn">Подтвердить</button><button type="button" class="ac-btn ghost" data-x>Отмена</button>`);
  modal.last.__submit = f => api('/api/auth/login/2fa', { body: { challenge: r.challenge, code: f.c.value.trim() }, auth: false });
  return p;
}
async function twofaDialog(prefill) {
  let email = prefill;
  if (!email) {
    const p = modal(`<h2>Двойная защита входа</h2><p>Укажите почту: при входе мы будем присылать на неё код. Это необязательно, отключить можно в любой момент.</p><input name="e" type="email" autocomplete="email" placeholder="Почта" required>${ERR}<button class="ac-btn">Получить код</button><button type="button" class="ac-btn ghost" data-x>Не сейчас</button>`);
    modal.last.__submit = async f => { const v = f.e.value.trim(); await api('/api/auth/2fa/start', { body: { email: v } }); return v; };
    email = await p; if (!email || email === true) return false;
  } else { try { await api('/api/auth/2fa/start', { body: { email } }); } catch (e) { if (typeof toast === 'function') toast(e.message); return false; } }
  const p2 = modal(`<h2>Подтвердите почту</h2><p>Код отправлен на ${esc(email)}. Введите его, чтобы включить защиту.</p><input name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="Код" required>${ERR}<button class="ac-btn">Включить защиту</button><button type="button" class="ac-btn ghost" data-x>Отмена</button>`);
  modal.last.__submit = f => api('/api/auth/2fa/enable', { body: { code: f.c.value.trim() } });
  const ok = await p2; if (ok) { if (typeof toast === 'function') toast('Двойная защита включена'); await fetchMe(); }
  return !!ok;
}
async function twofaOff() {
  const p = modal(`<h2>Отключить двойную защиту</h2><p>Для подтверждения введите пароль.</p><input name="p" type="password" autocomplete="current-password" placeholder="Пароль" required>${ERR}<button class="ac-btn">Отключить</button><button type="button" class="ac-btn ghost" data-x>Отмена</button>`);
  modal.last.__submit = f => api('/api/auth/2fa/disable', { body: { password: f.p.value } });
  if (await p) { if (typeof toast === 'function') toast('Двойная защита отключена'); await fetchMe(); }
}
async function resetDialog(login0) {
  const p = modal(`<h2>Восстановление пароля</h2><p>Введите логин. Если к аккаунту привязана подтверждённая почта, мы отправим на неё код.</p><input name="l" autocomplete="username" autocapitalize="none" placeholder="Логин" value="${esc(login0 || '')}" required minlength="3" maxlength="40">${ERR}<button class="ac-btn">Отправить код</button><button type="button" class="ac-btn ghost" data-x>Отмена</button>`);
  modal.last.__submit = f => api('/api/auth/reset/start', { body: { login: f.l.value.trim() }, auth: false });
  const r = await p; if (!r || r === true) return;
  const p2 = modal(`<h2>Новый пароль</h2><p>${r.email ? 'Код отправлен на ' + esc(r.email) + '.' : 'Если у аккаунта есть подтверждённая почта, код уже отправлен.'} Введите его и новый пароль.</p><input name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="Код" required><input name="p" type="password" autocomplete="new-password" placeholder="Новый пароль (от 6 символов)" required minlength="6" maxlength="128">${ERR}<button class="ac-btn">Сменить пароль</button><button type="button" class="ac-btn ghost" data-x>Отмена</button>`);
  modal.last.__submit = f => api('/api/auth/reset/confirm', { body: { challenge: r.challenge, code: f.c.value.trim(), password: f.p.value }, auth: false });
  if (await p2) { LS.removeItem(AUTH); if (typeof toast === 'function') toast('Пароль изменён, войдите с новым паролем'); }
}
async function fetchMe() { if (!auth() || !twofaOn) { me = null; return; } try { me = await api('/api/auth/me'); } catch (e) { me = null; } if (typeof render === 'function') render(); }
async function doAuth(mode, login, password, after, email) {
  const reg = mode === 'register';
  try {
    let r = await api('/api/auth/' + mode, { body: { login: login.trim(), password }, auth: false });
    if (r.need_2fa) { r = await askCode(r); if (!r) throw new Error('Вход отменён'); }
    rawSet.call(LS, AUTH, JSON.stringify({ token: r.token, login: r.login }));
    setMeta({ base: 0 });
    const s = await api('/api/sync');
    close();
    if (s.data && !reg) {
      const cur = LS.getItem('nt1'); if (cur) rawSet.call(LS, 'nt1_backup_local', cur);
      apply(s.data); setMeta({ base: s.updated_at }); rawSet.call(LS, 'setup_onboard', 'done');
      location.reload();
    } else {
      dirty = true; await push();
      if (typeof toast === 'function') toast(reg ? 'Аккаунт создан' : 'Вы вошли, данные сохранены в аккаунт');
      after && after(true); if (typeof render === 'function') render();
      if (reg && email && twofaOn) twofaDialog(email.trim()); else fetchMe();
    }
  } catch (x) { throw new Error(x.message === 'Failed to fetch' ? 'Нет связи с сервером' : x.message); }
}
function inlineCard() {
  const a = auth(), sl = window.setupAvatar ? window.setupAvatar.slot() : '';
  if (a) return `<section class="card ac-top" id="ac-top"><div style="display:flex;align-items:center;gap:16px">${sl}<div style="min-width:0;font:800 30px/1.1 system-ui,-apple-system,sans-serif;letter-spacing:-.01em;overflow-wrap:anywhere"><span style="background:linear-gradient(100deg,#b8ff2c,#38e8ff);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 14px rgba(184,255,44,.35))">${esc(a.login)}</span></div><button type="button" onclick="setupAccount.logout()" aria-label="Выйти из аккаунта" title="Выйти из аккаунта" style="margin-left:auto;flex:none;width:42px;height:42px;border-radius:50%;border:1.5px solid rgba(184,255,44,.5);background:rgba(184,255,44,.08);color:#b8ff2c;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg></button></div></section>`;
  return `<section class="card ac-top" id="ac-top"><div style="display:flex;align-items:center;gap:14px;margin-bottom:12px">${sl}<div style="min-width:0"><h2 style="margin:0 0 2px">Аккаунт</h2><p class="mu" data-t style="margin:0">Создайте аккаунт, чтобы продолжить работу с другого устройства. Нужны только логин и пароль.</p></div></div><form data-mode="register"><input name="l" autocomplete="username" autocapitalize="none" placeholder="Логин" required minlength="3" maxlength="40"><input name="p" type="password" autocomplete="new-password" placeholder="Пароль (от 6 символов)" required minlength="6" maxlength="128">${twofaOn ? `<label class="ac-2fa" style="display:flex;gap:8px;align-items:center;font-size:13px;margin:2px 0 8px"><input type="checkbox" data-2fa style="width:auto;margin:0"> Двойная защита входа кодом на почту (необязательно)</label><input name="e" type="email" autocomplete="email" placeholder="Почта для кодов" hidden>` : ''}<p class="ac-err" role="alert" style="color:#ff6b57;font-size:13px;min-height:16px;margin:4px 0"></p><button class="btn" data-go>Зарегистрироваться</button><button type="button" class="btn s" data-sw style="margin-top:8px">У меня уже есть аккаунт</button>${twofaOn ? '<button type="button" class="btn s" data-forgot hidden style="margin-top:8px;display:none">Забыли пароль?</button>' : ''}</form><p class="subtle">${twofaOn ? 'Почта нужна только для необязательной двойной защиты. Забытый пароль восстановить нельзя.' : 'Почта не запрашивается, поэтому восстановить забытый пароль нельзя.'}</p></section>`;
}
document.addEventListener('click', e => {
  const sw = e.target.closest('#ac-top [data-sw]'); if (!sw) return;
  const f = sw.closest('form'), reg = f.dataset.mode === 'register';
  f.dataset.mode = reg ? 'login' : 'register';
  f.querySelector('[data-go]').textContent = reg ? 'Войти' : 'Зарегистрироваться';
  sw.textContent = reg ? 'Создать новый аккаунт' : 'У меня уже есть аккаунт';
  const fg = f.querySelector('[data-forgot]'); if (fg) { fg.hidden = !reg; fg.style.display = reg ? '' : 'none'; }
  const cb = f.querySelector('[data-2fa]'); if (cb) { cb.closest('label').hidden = reg; f.e.hidden = reg || !cb.checked; f.e.required = !f.e.hidden; }
  f.p.autocomplete = reg ? 'current-password' : 'new-password';
  f.closest('section').querySelector('[data-t]').textContent = reg ? 'Введите логин и пароль, данные подтянутся на это устройство.' : 'Создайте аккаунт, чтобы продолжить работу с другого устройства. Нужны только логин и пароль.';
});
document.addEventListener('click', e => { const b = e.target.closest('#ac-top [data-forgot]'); if (b) resetDialog(b.closest('form').l.value); });
document.addEventListener('change', e => {
  const c = e.target.closest('#ac-top [data-2fa]'); if (!c) return;
  const f = c.closest('form'); f.e.hidden = !c.checked || f.dataset.mode !== 'register'; f.e.required = !f.e.hidden;
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('#ac-top form'); if (!f) return;
  e.preventDefault(); const err = f.querySelector('.ac-err'), btn = f.querySelector('[data-go]'); err.textContent = ''; btn.disabled = true;
  try { await doAuth(f.dataset.mode, f.l.value, f.p.value, null, f.dataset.mode === 'register' && f.querySelector('[data-2fa]')?.checked ? f.e.value : ''); } catch (x) { err.textContent = x.message; btn.disabled = false; }
}, true);
function close() { if (dlg) { dlg.remove(); dlg = null; } }
function open(mode, after) {
  close();
  dlg = document.createElement('div'); dlg.className = 'ac-back';
  const reg = mode === 'register';
  dlg.innerHTML = `<form class="ac-card"><h2>${reg ? 'Создать аккаунт' : 'Вход в аккаунт'}</h2><p>${reg ? 'Только логин и пароль. Данные сохранятся и будут доступны на любом устройстве.' : 'Введите логин и пароль, данные подтянутся на это устройство.'}</p><input name="l" autocomplete="username" autocapitalize="none" placeholder="Логин" required minlength="3" maxlength="40"><input name="p" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="Пароль (от 6 символов)" required minlength="6" maxlength="128"><p class="ac-err" role="alert"></p><button class="ac-btn">${reg ? 'Зарегистрироваться' : 'Войти'}</button><button type="button" class="ac-btn ghost" data-sw>${reg ? 'У меня уже есть аккаунт' : 'Создать новый аккаунт'}</button>${reg || !twofaOn ? '' : '<button type="button" class="ac-btn ghost" data-forgot>Забыли пароль?</button>'}<button type="button" class="ac-btn ghost" data-x>Закрыть</button></form>`;
  const f = dlg.firstChild, err = f.querySelector('.ac-err');
  f.querySelector('[data-x]').onclick = () => { close(); after && after(false); };
  const fg = f.querySelector('[data-forgot]'); if (fg) fg.onclick = () => { const l = f.l.value; close(); resetDialog(l); };
  f.querySelector('[data-sw]').onclick = () => open(reg ? 'login' : 'register', after);
  f.onsubmit = async e => {
    e.preventDefault(); err.textContent = ''; const btn = f.querySelector('.ac-btn'); btn.disabled = true;
    try { await doAuth(mode, f.l.value, f.p.value, after); } catch (x) { err.textContent = x.message; btn.disabled = false; }
  };
  document.body.append(dlg);
}
async function logout() {
  try { await push(); await api('/api/auth/logout', { body: {} }); } catch (e) {}
  LS.removeItem(AUTH); LS.removeItem(META); me = null; if (typeof render === 'function') render();
}
function card() {
  const a = auth();
  return `<section class="card" id="ac-card"><h2>Аккаунт</h2>${a ? `<p class="mu">Вы вошли как <b>${esc(a.login)}</b>. Данные синхронизируются автоматически, на другом устройстве войдите с этим логином и паролем.</p><button class="btn s" onclick="setupAccount.logout()">Выйти</button>${twofaOn ? (me ? (me.twofa ? `<p class="mu" style="margin-top:12px">Двойная защита включена: коды приходят на ${esc(me.email)}.</p><button class="btn s" onclick="setupAccount.twofaOff()">Отключить двойную защиту</button>` : `<p class="mu" style="margin-top:12px">Дополнительно можно включить вход по коду из письма. Это необязательно.</p><button class="btn s" onclick="setupAccount.twofa()">Включить двойную защиту</button>`) : '') : ''}` : `<p class="mu">Создайте аккаунт, чтобы продолжить работу с другого устройства. Нужны только логин и пароль. Без аккаунта данные хранятся только в этом браузере.</p><div class="tools"><button class="btn s" onclick="setupAccount.open('register')">Создать аккаунт</button><button class="btn s" onclick="setupAccount.open('login')">Войти</button></div><p class="subtle">Почта не запрашивается, поэтому восстановить забытый пароль нельзя.</p>`}</section>`;
}
window.setupAccount = { open, logout, reset: resetDialog, twofa: () => twofaDialog(''), twofaOff, logged: () => !!auth(), ready: () => ready };
fetch(API + '/api/auth/status').then(r => r.json()).then(s => {
  ready = !!s.ready; twofaOn = !!s.twofa; if (!ready) return;
  if (typeof profileView === 'function') {
    const prev = profileView;
    profileView = function () { return card() + prev(); };
  }
  if (typeof window.foodGoalsPage === 'function') {
    const pg = window.foodGoalsPage;
    window.foodGoalsPage = function () { return inlineCard() + pg(); };
    if (typeof tab !== 'undefined' && (tab === 'profile' || tab === 'goals') && typeof render === 'function') render();
  }
  if (auth()) { pull(); fetchMe(); }
}).catch(() => {});
})();
