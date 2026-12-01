/* Реферальная программа.
   • «Пригласить друзей» в меню настроек и в окне тарифа: копировать ссылку, почта, Telegram, WhatsApp, MAX, imo.
   • Ссылка ведёт на invite.html (картинка-превью + текст через Open Graph), оттуда — в приложение с ?ref=КОД.
   • По ссылке открывается страница «Мои данные» с формой «Создать аккаунт»; плашка «Вас пригласил…»; после входа/регистрации
     бонус запрашивается автоматически; сервер сам отклоняет старые аккаунты, повторы и собственную ссылку. */
(() => {
'use strict';
if (window.__foodRef) return;
window.__foodRef = true;
const API = 'https://food-pro-api.onrender.com';
const SITE = 'https://set-up.pro';
const LS = localStorage, SS = sessionStorage;
const auth = () => { try { return JSON.parse(LS.getItem('setup_auth')); } catch (e) { return null; } };
const jget = k => { try { return JSON.parse(LS.getItem(k) || 'null'); } catch (e) { return null; } };
const say = m => { try { toast(m); } catch (e) {} };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dword = n => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? 'дней' : b === 1 ? 'день' : b > 1 && b < 5 ? 'дня' : 'дней'; };
const CODE_RE = /^[A-Z0-9]{4,12}$/;
const MSG = 'Смотри, что разработала команда Set-Up.pro — думаю, тебе будет интересно. Кстати, после регистрации по моей ссылке тебе будет доступен тариф Pro на один месяц бонусом!';
const SUBJECT = 'Приглашение в Set-Up.pro — Pro на месяц в подарок';

/* Ссылка-приглашение открыта: запоминаем код и проверяем его */
try {
  const u = new URL(location.href);
  const r = (u.searchParams.get('ref') || '').trim().toUpperCase();
  if (CODE_RE.test(r)) {
    LS.setItem('setup_ref', r);
    LS.removeItem('setup_ref_info');
    SS.removeItem('fr_nav'); SS.removeItem('fr_auto');
    u.searchParams.delete('ref');
    history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    fetch(API + '/api/ref/check?code=' + encodeURIComponent(r)).then(x => x.ok ? x.json() : Promise.reject(x.status)).then(j => {
      LS.setItem('setup_ref_info', JSON.stringify({ code: r, inviter: j.inviter, days: j.days }));
    }).catch(s => { if (s === 404 || s === 422) { LS.removeItem('setup_ref'); LS.removeItem('setup_ref_info'); } });
  }
} catch (e) {}

const css = document.createElement('style');
css.id = 'food-referral-style';
css.textContent = '.fr-note{margin:0 0 12px;padding:10px 12px;border-radius:14px;background:rgba(198,248,92,.1);border:1px solid rgba(198,248,92,.3);font-size:13px;line-height:1.4}.fr-invite{margin-top:14px;padding:12px;border-radius:16px;border:1px solid rgba(198,248,92,.3);background:rgba(198,248,92,.07)}.fr-invite b{display:block;margin-bottom:2px}.fr-invite span{display:block;font-size:12.5px;opacity:.8;margin-bottom:10px}.fr-invite button{width:100%;min-height:44px;border-radius:14px;border:0;background:linear-gradient(135deg,#dcff85,#b5ec3f);color:#0a1914;font:800 14px system-ui,sans-serif;cursor:pointer}#fr-sheet .fr-stat{display:flex;gap:10px;margin:6px 0 12px}#fr-sheet .fr-stat div{flex:1;padding:10px;border-radius:14px;background:linear-gradient(160deg,#16403a,#0e2822);border:1px solid rgba(178,232,207,.18);text-align:center}#fr-sheet .fr-stat b{display:block;font-size:20px}#fr-sheet .fr-stat small{color:#98b5aa;font-size:11.5px}#fr-sheet .fr-link{display:block;width:100%;padding:12px;border-radius:12px;border:1px solid rgba(178,232,207,.25);background:#08140f;color:#fff;font-size:14px;margin:0 0 10px}#fr-sheet .fr-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}#fr-sheet .fr-b{min-height:48px;border-radius:14px;border:1px solid rgba(178,232,207,.25);background:linear-gradient(160deg,#16403a,#0e2822);color:#eef7f2;font:700 14px system-ui,sans-serif;cursor:pointer}#fr-sheet .fr-b.main{grid-column:1/-1;border:0;background:linear-gradient(135deg,#dcff85,#b5ec3f);color:#0a1914}#fr-sheet .fr-rules{font-size:12.5px;color:#98b5aa;margin:12px 0 0;line-height:1.45}';
document.head.appendChild(css);

let sh = null, link = '';
function sheet() {
  if (sh) return sh;
  const base = document.getElementById('food-plan-style');
  if (base && !document.getElementById('fr-sheet-style')) {
    const s = document.createElement('style');
    s.id = 'fr-sheet-style';
    s.textContent = base.textContent.replace(/#fp-sheet/g, '#fr-sheet');
    document.head.appendChild(s);
  }
  sh = document.createElement('dialog');
  sh.id = 'fr-sheet';
  document.body.appendChild(sh);
  sh.addEventListener('click', e => { if (e.target === sh) sh.close(); });
  return sh;
}
const head = (title, sub) => '<div class="fp-grab"></div><div class="fp-head"><div><div class="fp-eye">Реферальная программа</div><h3>' + esc(title) + '</h3>' + (sub ? '<div class="fp-sub">' + esc(sub) + '</div>' : '') + '</div><button type="button" class="fp-x" data-fr="close" aria-label="Закрыть">✕</button></div>';
const fullText = () => MSG + '\n' + link;

async function openShare() {
  const a = auth();
  if (!a) { say('Войдите в аккаунт, чтобы получить свою ссылку'); return; }
  ['fa-sheet', 'fp-sheet'].forEach(id => { const d = document.getElementById(id); if (d && d.open) d.close(); });
  sheet();
  sh.innerHTML = head('Пригласить друзей', '') + '<div class="fp-body"><p class="fp-sub">Загрузка…</p></div>';
  if (!sh.open) sh.showModal();
  try {
    const r = await fetch(API + '/api/ref/me', { headers: { Authorization: 'Bearer ' + a.token } });
    let j = null; try { j = await r.json(); } catch (x) {}
    if (!r.ok) throw new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера');
    link = SITE + '/invite.html?ref=' + j.code;
    const canShare = typeof navigator.share === 'function';
    sh.innerHTML = head('Пригласить друзей', 'Другу — ' + j.invited_days + ' ' + dword(j.invited_days) + ' Pro, вам — +' + j.inviter_days + ' ' + dword(j.inviter_days) + ' за каждого') + '<div class="fp-body">' +
      '<div class="fr-stat"><div><b>' + j.invited + '</b><small>приглашено</small></div><div><b>+' + j.earned_days + '</b><small>' + dword(j.earned_days) + ' Pro вам</small></div></div>' +
      '<input class="fr-link" readonly value="' + esc(link) + '" onfocus="this.select()">' +
      '<div class="fr-grid"><button class="fr-b main" data-fr="copy">Копировать ссылку</button>' +
      '<button class="fr-b" data-fr="mail">Почта</button><button class="fr-b" data-fr="tg">Telegram</button>' +
      '<button class="fr-b" data-fr="wa">WhatsApp</button><button class="fr-b" data-fr="max">MAX</button>' +
      '<button class="fr-b" data-fr="imo">imo</button>' + (canShare ? '<button class="fr-b" data-fr="native">Другое…</button>' : '') + '</div>' +
      '<p class="fr-rules">Друг получит Pro на ' + j.invited_days + ' ' + dword(j.invited_days) + ' после регистрации по вашей ссылке. Вам начисляются +' + j.inviter_days + ' ' + dword(j.inviter_days) + ' Pro за каждого нового пользователя (не более ' + j.inviter_max + ' друзей). Собственную ссылку использовать нельзя.</p></div><div class="fp-bar"><button class="fp-btn" data-fr="close">Закрыть</button></div>';
  } catch (x) {
    sh.innerHTML = head('Пригласить друзей', '') + '<div class="fp-body"><p>' + esc(x.message) + '</p></div><div class="fp-bar"><button class="fp-btn" data-fr="close">Закрыть</button></div>';
  }
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
  try {
    const t = document.createElement('textarea');
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  } catch (e) { return false; }
}
const open = url => { window.open(url, '_blank', 'noopener'); };
const enc = encodeURIComponent;

async function act(a) {
  if (a === 'close') { sh && sh.close(); return; }
  if (!link) return;
  if (a === 'copy') say(await copy(link) ? 'Ссылка скопирована' : 'Не удалось скопировать, выделите ссылку вручную');
  else if (a === 'mail') location.href = 'mailto:?subject=' + enc(SUBJECT) + '&body=' + enc(fullText());
  else if (a === 'tg') open('https://t.me/share/url?url=' + enc(link) + '&text=' + enc(MSG));
  else if (a === 'wa') open('https://wa.me/?text=' + enc(fullText()));
  else if (a === 'max') open('https://max.ru/:share?text=' + enc(fullText()));
  else if (a === 'imo' || a === 'native') {
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ title: SUBJECT, text: MSG, url: link }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    say(await copy(fullText()) ? 'Текст скопирован — откройте imo и вставьте в чат' : 'Скопируйте ссылку и отправьте вручную');
  }
}

document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-fr]');
  if (!b) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (b.dataset.fr === 'open') openShare(); else act(b.dataset.fr);
}, true);

let busy = false, tries = 0;
async function claim() {
  const code = LS.getItem('setup_ref_reg') || LS.getItem('setup_ref'), a = auth();
  if (!code || !a || busy) return;
  busy = true;
  const done = () => { LS.removeItem('setup_ref_reg'); LS.removeItem('setup_ref'); LS.removeItem('setup_ref_info'); tries = 0; };
  try {
    const r = await fetch(API + '/api/ref/claim', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.token }, body: JSON.stringify({ code }) });
    let j = null; try { j = await r.json(); } catch (x) {}
    if (r.ok) {
      done();
      say('Бонус за приглашение: Pro на ' + j.days + ' ' + dword(j.days));
      SS.removeItem('setup_plan_cache');
      if (window.FoodPlan && window.FoodPlan.load) await window.FoodPlan.load(true);
      if (window.FoodPlan && window.FoodPlan.open) window.FoodPlan.open();
    } else if (r.status < 500) {
      done();
      if (r.status !== 409) say((j && typeof j.detail === 'string' && j.detail) || 'Приглашение не применено');
    } else if (++tries >= 5) { done(); }
  } catch (x) { if (++tries >= 5) done(); }
  busy = false;
}
setInterval(claim, 3500);
setTimeout(claim, 1200);

/* Переход по ссылке: сразу открываем страницу «Мои данные» (блок аккаунта) */
let navTries = 0;
const navTimer = setInterval(() => {
  if (auth() || !LS.getItem('setup_ref') || ++navTries > 40) { clearInterval(navTimer); return; }
  if (document.getElementById('fa-box')) {
    if (!SS.getItem('fr_nav')) { SS.setItem('fr_nav', '1'); try { window.scrollTo(0, 0); } catch (e) {} }
    clearInterval(navTimer);
    return;
  }
  try {
    if (typeof tab !== 'undefined' && typeof render === 'function' && tab !== 'goals') { tab = 'goals'; render(); }
  } catch (e) {}
}, 500);

function patch() {
  const box = document.getElementById('fa-box');
  if (box && !auth()) {
    const info = jget('setup_ref_info'), code = LS.getItem('setup_ref');
    let n = box.querySelector('.fr-note');
    if (code && !SS.getItem('fr_auto')) {
      const a = box.querySelector('[data-fa="register"]');
      if (a) { SS.setItem('fr_auto', '1'); a.click(); return; }
    }
    if (!code || !info || info.code !== code) { if (n) n.remove(); }
    else {
      const t = 'Вас пригласил(а) ' + info.inviter + '. После регистрации — Pro на ' + info.days + ' ' + dword(info.days) + ' бонусом.';
      if (!n) {
        n = document.createElement('p');
        n.className = 'fr-note';
        const anchor = box.querySelector('.fa-p') || box.querySelector('.fa-h');
        if (anchor) anchor.after(n); else box.prepend(n);
      }
      if (n.textContent !== t) n.textContent = t;
    }
  }
  const m = document.getElementById('fa-sheet');
  if (m && m.open && auth()) {
    const out = m.querySelector('[data-fa="logout"]');
    if (out && !m.querySelector('[data-fr="open"]')) {
      const b = document.createElement('button');
      b.className = 'fa-item'; b.dataset.fr = 'open'; b.textContent = 'Пригласить друзей';
      out.before(b);
    }
  }
  const p = document.getElementById('fp-sheet');
  if (p && p.open && auth()) {
    const body = p.querySelector('.fp-body');
    if (body && !body.querySelector('.fr-invite')) {
      const d = document.createElement('div');
      d.className = 'fr-invite';
      d.innerHTML = '<b>Пригласите друга</b><span>Другу — 30 дней Pro, вам — +14 дней Pro за каждого</span><button type="button" data-fr="open">Поделиться ссылкой</button>';
      body.appendChild(d);
    }
  }
}
let raf = 0;
const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { patch(); } catch (e) {} }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
setInterval(sched, 1500);
sched();
window.FoodReferral = { open: openShare };
})();
