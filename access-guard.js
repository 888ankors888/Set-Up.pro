/* Блокировка аккаунта и ограничения Free: экран блокировки с поддержкой, автоматический выход, кнопка «Только в Pro». */
(() => {
'use strict';
if (window.__accessGuard) return;
window.__accessGuard = true;
const API = 'https://food-pro-api.onrender.com';
const KEY = 'setup_blocked';
const LS = localStorage;
const read = k => { try { return JSON.parse(LS.getItem(k)); } catch (e) { return null; } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rawFetch = window.fetch.bind(window);
let tier = '', seen = 0, timer = 0;

const css = document.createElement('style');
css.textContent = '#ag-box{position:fixed;inset:0;z-index:2147483000;overflow-y:auto;background:radial-gradient(120% 50% at 50% -10%,rgba(198,248,92,.14),transparent 60%),#06130f;color:#eef7f2;font:15px/1.45 system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;padding:calc(20px + env(safe-area-inset-top)) 18px calc(20px + env(safe-area-inset-bottom))}.ag-card{width:100%;max-width:400px;text-align:center}.ag-ic{width:64px;height:64px;margin:0 auto 14px;border-radius:50%;background:rgba(255,122,122,.16);color:#ff7a7a;font:800 32px/64px system-ui;border:1px solid rgba(255,122,122,.4)}.ag-card h2{margin:0 0 8px;font-size:22px}.ag-card p{margin:0 0 16px;color:#b9d0c6}.ag-btn{display:block;width:100%;min-height:48px;border:0;border-radius:14px;background:linear-gradient(135deg,#dcff85,#b5ec3f);color:#0a1914;font:800 15px system-ui;cursor:pointer}.ag-link{display:block;margin:14px auto 0;background:none;border:0;color:#98b5aa;font:600 13px system-ui;text-decoration:underline;cursor:pointer}.ag-msgs{display:flex;flex-direction:column;gap:6px;height:min(40vh,320px);overflow-y:auto;text-align:left;margin:0 0 10px;padding:4px 2px}.ag-m{max-width:84%;padding:8px 11px;border-radius:14px;font-size:14px;overflow-wrap:anywhere}.ag-m.me{align-self:flex-end;background:#c6f85c;color:#0a1914}.ag-m.th{align-self:flex-start;background:#173a33;border:1px solid rgba(178,232,207,.16)}.ag-comp{display:flex;gap:8px}.ag-comp input{flex:1;min-width:0;padding:12px;border-radius:12px;border:1px solid rgba(178,232,207,.25);background:#08140f;color:#fff;font-size:16px}.ag-comp button{flex:none;padding:0 16px;border:0;border-radius:12px;background:#c6f85c;color:#0a1914;font:800 14px system-ui;cursor:pointer}.ag-err{min-height:18px;margin:6px 0 0;color:#ff8a7a;font-size:13px}.fd-go.ag-lock{opacity:.55;filter:blur(.7px);cursor:default}';
document.head.append(css);

async function sapi(path, body) {
  const b = read(KEY);
  const r = await rawFetch(API + path, { method: body ? 'POST' : 'GET', headers: Object.assign({ Authorization: 'Bearer ' + (b ? b.token : '') }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера'); e.status = r.status; throw e; }
  return j;
}

function tokenOf(input, init) {
  let h = init && init.headers;
  if (!h && input && typeof input === 'object' && input.headers) h = input.headers;
  let v = '';
  if (h) v = typeof h.get === 'function' ? (h.get('Authorization') || '') : (h.Authorization || h.authorization || '');
  return /^Bearer /i.test(v) ? v.slice(7).trim() : '';
}

function lock(token, login) {
  if (!token) return;
  const wasIn = !!read('setup_auth');
  LS.setItem(KEY, JSON.stringify({ token, login: login || '' }));
  LS.removeItem('setup_auth');
  if (wasIn) location.reload(); else show();
}

window.fetch = async function (input, init) {
  const res = await rawFetch(input, init);
  try {
    const url = typeof input === 'string' ? input : ((input && input.url) || '');
    if (res.status === 423 && url.indexOf(API) === 0) {
      const j = await res.clone().json().catch(() => null);
      const a = read('setup_auth');
      lock((j && j.support_token) || tokenOf(input, init) || (a && a.token) || '', (j && j.login) || (a && a.login) || '');
    }
  } catch (e) {}
  return res;
};

function paint(msgs) {
  const box = document.getElementById('ag-msgs');
  if (!box) return;
  box.innerHTML = msgs.length ? msgs.map(m => '<div class="ag-m ' + (m.mine ? 'me' : 'th') + '">' + esc(m.body) + '</div>').join('') : '<div class="ag-m th">Опишите ситуацию, и администратор ответит вам здесь.</div>';
  box.scrollTop = box.scrollHeight;
  const chat = document.getElementById('ag-chat'), open = document.getElementById('ag-open');
  const lastAdmin = msgs.filter(m => !m.mine).reduce((a, m) => Math.max(a, m.id), 0);
  if (chat && !chat.hidden) seen = lastAdmin;
  if (open && chat && chat.hidden) open.textContent = lastAdmin > seen ? 'Написать в поддержку · новый ответ' : 'Написать в поддержку';
}

async function poll() {
  if (!read(KEY)) return;
  try {
    const r = await sapi('/api/support/state');
    if (!r.blocked) {
      LS.removeItem(KEY);
      const card = document.querySelector('.ag-card');
      if (card) card.innerHTML = '<div class="ag-ic" style="color:#5ee6a0;border-color:#5ee6a0">✓</div><h2>Доступ восстановлен</h2><p>Войдите в аккаунт снова.</p>';
      setTimeout(() => location.reload(), 1500);
      return;
    }
    paint(r.messages);
  } catch (e) {
    if (e.status === 401) { LS.removeItem(KEY); location.reload(); }
  }
}

async function send() {
  const i = document.getElementById('ag-in'), err = document.getElementById('ag-err');
  const t = i ? i.value.trim() : '';
  if (!t) return;
  i.value = '';
  err.textContent = '';
  try { await sapi('/api/support/send', { body: t }); await poll(); } catch (e) { i.value = t; err.textContent = e.message; }
}

function show() {
  const b = read(KEY);
  if (!b || document.getElementById('ag-box')) return;
  const el = document.createElement('div');
  el.id = 'ag-box';
  el.innerHTML = '<div class="ag-card"><div class="ag-ic">!</div><h2>Аккаунт заблокирован</h2><p>Ваш аккаунт' + (b.login ? ' @' + esc(b.login) : '') + ' заблокирован администратором. Доступ к приложению закрыт, пока администратор не сменит статус.</p><button class="ag-btn" id="ag-open" type="button">Написать в поддержку</button><div id="ag-chat" hidden><div class="ag-msgs" id="ag-msgs"></div><div class="ag-comp"><input id="ag-in" maxlength="1000" placeholder="Сообщение в поддержку" autocomplete="off"><button id="ag-send" type="button">Отправить</button></div><p class="ag-err" id="ag-err"></p></div><button class="ag-link" id="ag-other" type="button">Войти в другой аккаунт</button></div>';
  document.body.append(el);
  document.documentElement.style.overflow = 'hidden';
  el.addEventListener('click', e => {
    if (e.target.closest('#ag-open')) {
      const chat = document.getElementById('ag-chat');
      chat.hidden = !chat.hidden;
      e.target.closest('#ag-open').hidden = !chat.hidden;
      if (!chat.hidden) { poll(); document.getElementById('ag-in').focus(); }
    } else if (e.target.closest('#ag-send')) send();
    else if (e.target.closest('#ag-other')) { LS.removeItem(KEY); location.reload(); }
  });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'ag-in') send(); });
  poll();
  timer = setInterval(poll, 8000);
}

async function check() {
  const a = read('setup_auth');
  if (!a || read(KEY)) return;
  try { await window.fetch(API + '/api/auth/me', { headers: { Authorization: 'Bearer ' + a.token } }); } catch (e) {}
}

async function loadTier() {
  const a = read('setup_auth');
  if (!a || read(KEY)) { tier = ''; return; }
  try {
    const r = await window.fetch(API + '/api/plan/me', { headers: { Authorization: 'Bearer ' + a.token } });
    if (r.ok) { tier = (await r.json()).tier || ''; lockButtons(); }
  } catch (e) {}
}

function lockButtons() {
  if (tier !== 'free') return;
  document.querySelectorAll('#ff-sheet .fd-sw .fd-fb').forEach(fb => {
    let go = fb.querySelector('.fd-go');
    if (go && go.dataset.ag) return;
    if (!go) { go = document.createElement('button'); go.type = 'button'; go.className = 'fd-go'; fb.prepend(go); }
    go.dataset.ag = '1';
    go.classList.add('ag-lock');
    go.disabled = true;
    go.removeAttribute('data-fd');
    go.innerHTML = '<span>Только в Pro</span>';
  });
}

let raf = 0;
new MutationObserver(() => {
  if (raf) return;
  raf = requestAnimationFrame(() => { raf = 0; lockButtons(); });
}).observe(document.body, { childList: true, subtree: true });

show();
setTimeout(() => { check(); loadTier(); }, 1500);
setInterval(() => { if (!document.hidden) { check(); loadTier(); } }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { check(); loadTier(); } });
})();
