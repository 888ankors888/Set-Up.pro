/* Set-Up: пуш-уведомления (сообщения и приглашения на странице Up) и число на иконке приложения. */
(() => {
'use strict';
if (window.__setupPush) return;
window.__setupPush = true;
const API = 'https://food-pro-api.onrender.com', AUTH = 'setup_auth';
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const sup = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const auth = () => { try { return JSON.parse(localStorage.getItem(AUTH)); } catch (e) { return null; } };
const say = m => { try { toast(m); } catch (e) {} };

async function api(path, body, anon) {
  const a = auth(), h = { 'Content-Type': 'application/json' };
  if (a && !anon) h.Authorization = 'Bearer ' + a.token;
  const r = await fetch(API + path, { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера'); e.status = r.status; throw e; }
  return j;
}
const toBytes = s => { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
let regP = null;
const reg = () => regP || (regP = navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready));
let kind = '', synced = false, lastAuth = !!auth();

const css = document.createElement('style');
css.textContent = '#pc-banner{position:fixed;left:12px;right:12px;top:calc(var(--ff-top,0px) + 8px);z-index:58;margin:0;padding:10px 12px;border-radius:16px;border:1px solid rgba(255,138,42,.5);background:rgba(255,138,42,.12);color:#ffd9b8;font:600 13px/1.35 system-ui,-apple-system,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 0 18px rgba(255,138,42,.2)}#pc-banner span{flex:1;min-width:0}#pc-banner button{flex:none;padding:9px 14px;border-radius:12px;border:0;background:#ff8a2a;color:#1a0d00;font:800 13px system-ui,-apple-system,sans-serif;cursor:pointer}';
document.head.append(css);

function draw() {
  const d = document.getElementById('ff-sheet');
  let b = document.getElementById('pc-banner');
  if (!d || !d.open || !kind) { if (b) b.remove(); return; }
  if (b && b.dataset.k === kind && b.parentNode === document.body) return;
  if (b) b.remove();
  b = document.createElement('div');
  b.id = 'pc-banner';
  b.dataset.k = kind;
  const t = document.createElement('span');
  t.textContent = kind === 'enable' ? 'Включите уведомления о сообщениях и приглашениях' : kind === 'nosup' ? 'Этот телефон не даёт включить уведомления. Нужен iOS 16.4 или новее: удалите иконку и добавьте Set-Up на экран «Домой» заново.' : kind === 'denied' ? 'Уведомления выключены. Включите их для Set-Up в настройках телефона.' : 'Чтобы получать уведомления, добавьте Set-Up на экран «Домой» и откройте приложение с иконки.';
  b.append(t);
  if (kind === 'enable') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Включить';
    btn.addEventListener('click', enable);
    b.append(btn);
  }
  document.body.append(b);
}

async function badge() {
  if (!sup || !auth() || !('setAppBadge' in navigator) || Notification.permission !== 'granted') return;
  try {
    const j = await api('/api/push/badge');
    if (j.badge > 0) await navigator.setAppBadge(j.badge); else await navigator.clearAppBadge();
  } catch (e) {}
}

const tmo = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);

async function refresh() {
  let k = '';
  if (auth()) {
    if (!sup) k = standalone ? 'nosup' : (ios ? 'ios' : '');
    else if (Notification.permission === 'denied') k = 'denied';
    else if (Notification.permission === 'default') { k = 'enable'; kind = k; draw(); }
    if (sup && Notification.permission === 'granted') {
      let sub = null;
      try { sub = await tmo((async () => (await reg()).pushManager.getSubscription())(), 4000); } catch (e) {}
      if (sub) { if (!synced) { synced = true; api('/api/push/subscribe', sub.toJSON()).catch(() => {}); } }
      else k = 'enable';
    }
  } else if (sup) {
    try {
      const sub = await tmo((async () => (await reg()).pushManager.getSubscription())(), 4000);
      if (sub) { await api('/api/push/unsubscribe', { endpoint: sub.endpoint }, true); await sub.unsubscribe(); }
    } catch (e) {}
    synced = false;
    try { if ('clearAppBadge' in navigator) navigator.clearAppBadge(); } catch (e) {}
  }
  kind = k;
  draw();
  badge();
}

async function enable() {
  try {
    if (!auth()) { say('Сначала войдите в аккаунт'); return; }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { say('Уведомления не разрешены'); return refresh(); }
    const r = await reg();
    let sub = await r.pushManager.getSubscription();
    if (!sub) {
      const k = await api('/api/push/key');
      sub = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(k.key) });
    }
    await api('/api/push/subscribe', sub.toJSON());
    synced = true;
    say('Уведомления включены');
  } catch (e) {
    say(e && e.message === 'Failed to fetch' ? 'Нет связи с сервером' : (e && e.message) || 'Не удалось включить уведомления');
  }
  refresh();
}

function openUp() {
  let n = 0;
  const t = setInterval(() => {
    const b = document.querySelector('[data-setup-destination="up"]');
    if (b) { b.click(); clearInterval(t); } else if (++n > 40) clearInterval(t);
  }, 250);
}

if (new URLSearchParams(location.search).get('open') === 'up') {
  openUp();
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
}
if (sup) {
  navigator.serviceWorker.addEventListener('message', e => {
    const m = e.data || {};
    if (m.type === 'open-up') openUp(); else if (m.type === 'push') badge();
  });
  reg().catch(() => {});
}

let raf = 0;
const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
setInterval(() => { if (!document.hidden) badge(); }, 60000);
setInterval(() => { const has = !!auth(); if (has !== lastAuth) { lastAuth = has; refresh(); } }, 3000);
refresh();

/* Постоянная кнопка в «Мои данные», после блока адреса */
(() => {
  const st = document.createElement('style');
  st.textContent = '#pc-force{margin:12px 0}#pc-force button{width:100%;padding:13px;border-radius:14px;border:1px solid rgba(255,138,42,.6);background:rgba(255,138,42,.14);color:#ffb878;font:800 15px system-ui,-apple-system,sans-serif;cursor:pointer;box-shadow:0 0 16px rgba(255,138,42,.22)}#pc-force p{margin:6px 2px 0;font:500 12px/1.35 system-ui,-apple-system,sans-serif;color:#ffd9b8}';
  document.head.append(st);
  const info = () => !sup ? 'Не поддерживается в этом режиме. Откройте Set-Up с иконки на экране «Домой» (iOS 16.4+).' : Notification.permission === 'granted' ? 'Разрешение выдано. Нажмите, чтобы переподключить.' : Notification.permission === 'denied' ? 'Запрещено. Включите уведомления для Set-Up в Настройках iPhone.' : 'Нажмите, чтобы запросить разрешение.';
  async function force() {
    const m = document.querySelector('#pc-force p');
    const set = t => { if (m) m.textContent = t; };
    if (!sup) { set(info()); return; }
    if (!auth()) { set('Сначала войдите в аккаунт.'); return; }
    try {
      set('Запрашиваю разрешение...');
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { set(perm === 'denied' ? info() : 'Разрешение не выдано.'); return; }
      const r = await tmo(reg(), 8000);
      if (!r) { set('Не запустился обработчик уведомлений. Закройте приложение и откройте снова.'); return; }
      let sub = await r.pushManager.getSubscription();
      if (!sub) { const k = await api('/api/push/key'); sub = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(k.key) }); }
      await api('/api/push/subscribe', sub.toJSON());
      synced = true;
      set('Уведомления включены.');
      try { await r.showNotification('Set-Up', { body: 'Проверка: уведомления работают', icon: 'apple-touch-icon.png' }); } catch (e) {}
      refresh();
    } catch (e) { set('Ошибка: ' + ((e && e.message) || e)); }
  }
  function place() {
    const g = document.getElementById('gl-box');
    let b = document.getElementById('pc-force');
    if (!g || !auth()) { if (b) b.remove(); return; }
    if (b && b.previousElementSibling === g) return;
    if (b) b.remove();
    b = document.createElement('div');
    b.id = 'pc-force';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Включить уведомления';
    btn.addEventListener('click', force);
    const p = document.createElement('p');
    p.textContent = info();
    b.append(btn, p);
    g.after(b);
  }
  let q = 0;
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; place(); }); }).observe(document.body, { childList: true, subtree: true });
  place();
})();
})();
