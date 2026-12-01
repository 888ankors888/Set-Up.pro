/* Set-Up: пуш-уведомления (сообщения и приглашения на странице Up), число на иконке приложения и рамка телефона на компьютере. */
(() => {
'use strict';

/* Компьютер: приложение открывается в рамке шириной с телефон, вёрстка и media-запросы как на iPhone */
if (window.self === window.top && window.innerWidth >= 700 && window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches && !window.__setupPhoneFrame) {
  window.__setupPhoneFrame = true;
  const h = document.documentElement, b = document.body;
  h.style.cssText = 'height:100%;background:#050d0a';
  b.innerHTML = '';
  b.style.cssText = 'margin:0;padding:0;height:100%;display:flex;align-items:center;justify-content:center;background:radial-gradient(120% 90% at 50% 0%,#0f2a20,#050d0a);overflow:hidden';
  const f = document.createElement('iframe');
  f.src = location.href;
  f.title = 'Set-Up';
  f.allow = 'camera; microphone; geolocation; clipboard-read; clipboard-write; fullscreen';
  f.style.cssText = 'width:430px;max-width:100vw;height:min(100vh,932px);border:0;border-radius:32px;background:#0a1914;box-shadow:0 30px 90px rgba(0,0,0,.65),0 0 0 1px rgba(184,255,44,.18)';
  b.append(f);
  const fix = () => { f.style.borderRadius = window.innerHeight <= 940 ? '0' : '32px'; };
  fix();
  addEventListener('resize', fix);
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { try { f.contentWindow.postMessage(e.data, location.origin); } catch (x) {} });
  return;
}

if (window.__setupPush) return;
window.__setupPush = true;
{ const g = document.createElement('script'); g.src = 'access-guard.js?v=1'; document.head.append(g); }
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
css.textContent = '#pc-banner{margin:8px 12px 0;padding:10px 12px;border-radius:16px;border:1px solid rgba(255,138,42,.5);background:rgba(255,138,42,.12);color:#ffd9b8;font:600 13px/1.35 system-ui,-apple-system,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 0 18px rgba(255,138,42,.2)}#pc-banner span{flex:1;min-width:0}#pc-banner button{flex:none;padding:9px 14px;border-radius:12px;border:0;background:#ff8a2a;color:#1a0d00;font:800 13px system-ui,-apple-system,sans-serif;cursor:pointer}html:root body.pc-kb #nav{display:none!important}';
document.head.append(css);

function draw() {
  const d = document.getElementById('ff-sheet');
  let b = document.getElementById('pc-banner');
  if (!d || !d.open || !kind) { if (b) b.remove(); return; }
  if (b && b.dataset.k === kind && b.parentNode === d && d.firstElementChild === b) return;
  if (b) b.remove();
  b = document.createElement('div');
  b.id = 'pc-banner';
  b.dataset.k = kind;
  const t = document.createElement('span');
  t.textContent = kind === 'enable' ? 'Включите уведомления о сообщениях и приглашениях' : kind === 'denied' ? 'Уведомления выключены. Включите их для Set-Up в настройках телефона.' : 'Чтобы получать уведомления, добавьте Set-Up на экран «Домой» и откройте приложение с иконки.';
  b.append(t);
  if (kind === 'enable') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Включить';
    btn.addEventListener('click', enable);
    b.append(btn);
  }
  d.prepend(b);
}

async function badge() {
  if (!sup || !auth() || !('setAppBadge' in navigator) || Notification.permission !== 'granted') return;
  try {
    const j = await api('/api/push/badge');
    if (j.badge > 0) await navigator.setAppBadge(j.badge); else await navigator.clearAppBadge();
  } catch (e) {}
}

async function refresh() {
  let k = '';
  if (auth()) {
    if (!sup) { if (ios && !standalone) k = 'ios'; }
    else if (Notification.permission === 'denied') k = 'denied';
    else {
      let sub = null;
      try { sub = await (await reg()).pushManager.getSubscription(); } catch (e) {}
      if (Notification.permission === 'granted' && sub) {
        if (!synced) { synced = true; api('/api/push/subscribe', sub.toJSON()).catch(() => {}); }
      } else k = 'enable';
    }
  } else if (sup) {
    try {
      const sub = await (await reg()).pushManager.getSubscription();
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

/* Окно Up и клавиатура: пока курсор в поле ввода и клавиатура сдвигает экран, панель подгоняется под видимую область */
const vv = window.visualViewport;
function fitReset(d) {
  document.body.classList.remove('pc-kb');
  if (d && d.style.height) { d.style.removeProperty('top'); d.style.removeProperty('bottom'); d.style.removeProperty('height'); }
}
function fit() {
  const d = document.getElementById('ff-sheet');
  if (!d || !vv || !d.open) return fitReset(d);
  const a = document.activeElement;
  const typing = !!(a && d.contains(a) && /^(INPUT|TEXTAREA)$/.test(a.tagName));
  if (!typing || vv.height > window.innerHeight - 100) return fitReset(d);
  const topVar = parseFloat(document.documentElement.style.getPropertyValue('--ff-top')) || 0;
  const top = vv.offsetTop > 0 ? vv.offsetTop : topVar;
  document.body.classList.add('pc-kb');
  d.style.setProperty('top', top + 'px');
  d.style.setProperty('bottom', 'auto');
  d.style.setProperty('height', Math.max(120, vv.height - (top - vv.offsetTop)) + 'px');
  try { a.scrollIntoView({ block: 'nearest' }); } catch (e) {}
}
if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
document.addEventListener('focusin', () => { fit(); setTimeout(fit, 120); setTimeout(fit, 400); });
document.addEventListener('focusout', () => setTimeout(fit, 120));

if (new URLSearchParams(location.search).get('open') === 'up') {
  openUp();
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
}
window.addEventListener('message', e => {
  if (e.origin !== location.origin) return;
  const m = e.data || {};
  if (m.type === 'open-up') openUp(); else if (m.type === 'push') badge();
});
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
})();
