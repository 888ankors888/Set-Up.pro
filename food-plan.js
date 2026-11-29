/* Тарифы Free / Pro / Admin: значок статуса в карточке аккаунта, окна тарифов, лимит «30 добавлений без регистрации»,
   лимит ИИ-функций на Free, выбор тарифа при регистрации. Тариф определяет сервер (/api/plan/me). */
(() => {
'use strict';
if (window.__foodPlan) return;
window.__foodPlan = true;
if (/admin\.html$/.test(location.pathname)) return;
const API = 'https://food-pro-api.onrender.com';
const CFG = { GUEST_ADDS: 30, FREE_AI_PER_DAY: 3, PRICES: { 1: null, 3: null, 12: null } };
const LS = localStorage, SS = sessionStorage;
const auth = () => { try { return JSON.parse(LS.getItem('setup_auth')); } catch (e) { return null; } };
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const say = m => { try { toast(m); } catch (e) {} };
const todayKey = () => new Date().toISOString().slice(0, 10);
const fmtDate = ts => new Date(ts * 1000).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const dword = n => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? 'дней' : b === 1 ? 'день' : b > 1 && b < 5 ? 'дня' : 'дней'; };

const FREE = [
  'Дневник питания и подсчёт КБЖУ: каталог блюд и продуктов',
  'Учёт воды и трекер привычек',
  'Спорт: план и журнал тренировок',
  'Рецепты, видео и заказ блюд и продуктов',
  'Синхронизация данных между устройствами через аккаунт',
  'ИИ-функции (поиск через ИИ, распознавание по фото, сканер тарелки): ' + CFG.FREE_AI_PER_DAY + ' в день'
];
const PRO = [
  'Всё, что есть в Free',
  'ИИ-функции без дневного лимита: поиск через ИИ, фото, сканер тарелки',
  'ИИ-разбор дня и сводные отчёты по питанию и спорту',
  'Ранний доступ к новым функциям',
  'Поддержка разработчика в первую очередь'
];

let P = null;
const tier = () => { if (!auth()) return 'guest'; return (P && P.tier) || 'unknown'; };
async function loadPlan(force) {
  const a = auth();
  if (!a) { P = null; return null; }
  const key = a.token.slice(-8);
  if (!force) { try { const o = JSON.parse(SS.getItem('setup_plan_cache') || 'null'); if (o && o.k === key && Date.now() - o.t < 120000) { P = o.d; return P; } } catch (e) {} }
  try {
    const r = await fetch(API + '/api/plan/me', { headers: { Authorization: 'Bearer ' + a.token } });
    if (r.ok) { P = await r.json(); SS.setItem('setup_plan_cache', JSON.stringify({ t: Date.now(), k: key, d: P })); }
  } catch (e) {}
  return P;
}
async function api(path, body) {
  const a = auth();
  const r = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.token }, body: JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера');
  return j;
}

const css = document.createElement('style');
css.id = 'food-plan-style';
css.textContent = `
.fp-badge{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:6px 13px 6px 9px;border-radius:999px;border:1px solid;font:800 12px/1 system-ui,-apple-system,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;-webkit-text-fill-color:currentColor;-webkit-tap-highlight-color:transparent;transition:transform .15s}
.fp-badge:active{transform:scale(.95)}
.fp-badge svg{width:15px;height:15px;flex:none}
.fp-badge small{font:700 10.5px/1 system-ui;letter-spacing:.02em;text-transform:none;opacity:.8;margin-left:2px}
.fp-badge.free,.fp-badge.unknown{color:#cfe2d9;background:rgba(255,255,255,.07);border-color:rgba(207,226,217,.4)}
.fp-badge.pro{color:#0a1914;background:linear-gradient(135deg,#dcff85,#b5ec3f);border-color:transparent;box-shadow:0 0 18px -4px rgba(198,248,92,.7)}
.fp-badge.admin{color:#07151b;background:linear-gradient(135deg,#d3a6ff,#5fe7ff);border-color:transparent;box-shadow:0 0 18px -4px rgba(120,200,255,.7)}
.fp-guest{margin:0 0 12px;padding:10px 12px;border-radius:14px;background:rgba(198,248,92,.08);border:1px solid rgba(198,248,92,.28);font-size:13px;line-height:1.4}
.fp-guest b{color:#c6f85c}
.fp-pick{margin:4px 0 10px}
.fp-pick-t{font-size:12px;opacity:.7;margin:0 0 6px}
.fp-opt{display:block;width:100%;margin:0 0 8px;padding:11px 13px;border-radius:14px;border:1.5px solid rgba(178,232,207,.25);background:rgba(255,255,255,.04);color:inherit;text-align:left;cursor:pointer;font:inherit}
.fp-opt b{display:flex;justify-content:space-between;font-size:15px}
.fp-opt b em{font-style:normal;font-size:11px;color:#c6f85c;font-weight:800}
.fp-opt span{display:block;font-size:12.5px;opacity:.8;margin-top:3px;line-height:1.35}
.fp-opt.on{border-color:#c6f85c;background:rgba(198,248,92,.1);box-shadow:0 0 0 2px rgba(198,248,92,.14)}
.fp-pick-n{font-size:12px;opacity:.75;margin:2px 0 0;line-height:1.4}
#fp-sheet{width:min(440px,100vw);max-height:90dvh;margin:auto auto 0;padding:0;border:1px solid rgba(178,232,207,.22);border-bottom:0;border-radius:28px 28px 0 0;background:radial-gradient(120% 40% at 50% -6%,rgba(198,248,92,.14),transparent 62%),linear-gradient(180deg,#0d2620,#081713);color:#eef7f2;font:14px/1.45 system-ui,-apple-system,sans-serif;overflow:hidden;box-shadow:0 -24px 70px -14px rgba(0,0,0,.9)}
#fp-sheet[open]{display:flex;flex-direction:column;animation:fpUp .3s cubic-bezier(.22,1.15,.36,1)}
@keyframes fpUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
#fp-sheet::backdrop{background:rgba(2,9,7,.74);backdrop-filter:blur(7px)}
#fp-sheet *{box-sizing:border-box}
.fp-grab{width:42px;height:4px;border-radius:4px;background:rgba(255,255,255,.2);margin:10px auto 0;flex:none}
.fp-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:14px 18px 6px 22px;flex:none}
.fp-eye{font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#c6f85c}
.fp-head h3{margin:2px 0 0;font-size:24px;font-weight:900;letter-spacing:-.02em}
.fp-sub{font-size:12.5px;color:#98b5aa;margin-top:2px}
.fp-x{width:36px;height:36px;flex:none;border-radius:50%;border:1px solid rgba(178,232,207,.2);background:rgba(255,255,255,.06);color:#bcd3c9;font-size:15px;cursor:pointer}
.fp-body{flex:1 1 auto;overflow-y:auto;padding:6px 20px 8px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.fp-h{font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#98b5aa;margin:14px 0 8px}
.fp-list{list-style:none;margin:0;padding:0}
.fp-list li{position:relative;padding:8px 0 8px 28px;font-size:13.5px;border-bottom:1px solid rgba(255,255,255,.06)}
.fp-list li:last-child{border-bottom:0}
.fp-list li::before{content:'\2713';position:absolute;left:0;top:8px;width:20px;height:20px;border-radius:50%;background:rgba(198,248,92,.16);color:#c6f85c;font-size:12px;font-weight:900;display:grid;place-items:center}
.fp-list.pro li::before{content:'\2605';background:linear-gradient(135deg,#dcff85,#b5ec3f);color:#0a1914}
.fp-card{padding:14px;border-radius:18px;background:linear-gradient(160deg,#16403a,#0e2822);border:1px solid rgba(178,232,207,.18);margin:8px 0}
.fp-big{font-size:22px;font-weight:900;letter-spacing:-.02em}
.fp-prog{height:8px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden;margin:10px 0 4px}
.fp-prog i{display:block;height:100%;background:linear-gradient(90deg,#c6f85c,#7fd14b);border-radius:99px}
.fp-note{padding:10px 12px;border-radius:14px;background:rgba(255,207,92,.1);border:1px solid rgba(255,207,92,.3);font-size:13px;margin:8px 0}
.fp-per{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}
.fp-per button{padding:12px 6px;border-radius:14px;border:1.5px solid rgba(178,232,207,.25);background:rgba(255,255,255,.04);color:inherit;font:inherit;cursor:pointer;text-align:center}
.fp-per button b{display:block;font-size:16px}.fp-per button small{display:block;color:#98b5aa;font-size:11.5px;margin-top:2px}
.fp-per button.on{border-color:#c6f85c;background:rgba(198,248,92,.12)}
.fp-bar{flex:none;padding:8px 18px 18px;display:grid;gap:8px}
.fp-btn{min-height:50px;border-radius:16px;border:1px solid rgba(178,232,207,.25);background:linear-gradient(160deg,#16403a,#0e2822);color:#eef7f2;font:800 15px system-ui,sans-serif;cursor:pointer}
.fp-btn.pri{border:0;background:linear-gradient(135deg,#dcff85,#b5ec3f);color:#0a1914;box-shadow:0 12px 26px -10px rgba(198,248,92,.6)}
.fp-btn:disabled{opacity:.55}
`;
document.head.appendChild(css);

const ICON = {
  free: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></svg>',
  pro: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
  admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/></svg>'
};
function badgeInner(t) {
  const k = t === 'unknown' ? 'free' : t;
  let small = '';
  if (t === 'pro' && P && P.days_left != null) small = '<small>' + P.days_left + ' ' + dword(P.days_left) + '</small>';
  return ICON[k] + (k === 'free' ? 'Free' : k === 'pro' ? 'Pro' : 'Admin') + small;
}
function paintBadge() {
  const out = document.querySelector('#ac-top button[aria-label="Выйти из аккаунта"]');
  const name = out && out.previousElementSibling;
  if (!name) return;
  const t = tier();
  if (t === 'guest') return;
  let b = name.querySelector('.fp-badge');
  if (!b) { name.appendChild(document.createElement('br')); b = document.createElement('button'); b.type = 'button'; b.dataset.fpOpen = '1'; b.setAttribute('aria-label', 'Мой тариф'); name.appendChild(b); }
  const key = t + ':' + (P && P.days_left);
  if (b.dataset.k !== key) { b.dataset.k = key; b.className = 'fp-badge ' + t; b.innerHTML = badgeInner(t); }
}
function guestLeft() { return Math.max(0, CFG.GUEST_ADDS - (parseInt(LS.getItem('setup_guest_adds') || '0', 10) || 0)); }
function paintGuest() {
  const sec = document.querySelector('#ac-top');
  if (!sec || auth()) return;
  let p = sec.querySelector('.fp-guest');
  const txt = 'Без регистрации доступно <b>' + CFG.GUEST_ADDS + '</b> добавлений. Осталось: <b>' + guestLeft() + '</b>. После регистрации — 1 месяц Pro в подарок.';
  if (!p) { p = document.createElement('div'); p.className = 'fp-guest'; sec.insertBefore(p, sec.firstChild); }
  if (p.dataset.k !== txt) { p.dataset.k = txt; p.innerHTML = txt; }
}

const PICK = [
  ['pro', 'Pro', '1 месяц в подарок', 'ИИ-функции без лимита, ИИ-разбор дня, сводные отчёты, ранний доступ к новинкам.'],
  ['free', 'Free', 'бесплатно', 'Дневник, вода, привычки, спорт, рецепты и заказ; ИИ-функции — ' + CFG.FREE_AI_PER_DAY + ' в день.']
];
const prefPlan = () => LS.getItem('setup_pref_plan') || 'pro';
function pickHTML() {
  const cur = prefPlan();
  return '<div class="fp-pick"><div class="fp-pick-t">Выберите тариф</div>' + PICK.map(([k, n, tag, d]) => '<button type="button" class="fp-opt' + (cur === k ? ' on' : '') + '" data-fp-pick="' + k + '"><b>' + n + '<em>' + tag + '</em></b><span>' + d + '</span></button>').join('') +
    '<p class="fp-pick-n">Первый месяц Pro начисляется в подарок при любом выборе. После него тариф перейдёт на Free, если не продлить Pro. Выбор можно изменить позже.</p></div>';
}
function injectPick() {
  const forms = [];
  document.querySelectorAll('#ac-top form[data-mode]').forEach(f => forms.push([f, f.dataset.mode === 'register']));
  document.querySelectorAll('.ac-back .ac-card').forEach(f => { const h = f.querySelector('h2'); forms.push([f, !!h && h.textContent.trim() === 'Создать аккаунт']); });
  forms.forEach(([f, reg]) => {
    let box = f.querySelector('.fp-pick');
    if (reg && !box) {
      const tmp = document.createElement('div'); tmp.innerHTML = pickHTML(); box = tmp.firstChild;
      const err = f.querySelector('.ac-err');
      if (err) err.before(box); else f.appendChild(box);
    }
    if (box) box.style.display = reg ? '' : 'none';
  });
}

let sheet = null;
function ensureSheet() {
  if (sheet) return sheet;
  sheet = document.createElement('dialog');
  sheet.id = 'fp-sheet';
  document.body.appendChild(sheet);
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  return sheet;
}
const head = (eye, title, sub) => '<div class="fp-grab"></div><div class="fp-head"><div><div class="fp-eye">' + eye + '</div><h3>' + title + '</h3>' + (sub ? '<div class="fp-sub">' + sub + '</div>' : '') + '</div><button type="button" class="fp-x" data-fp="close" aria-label="Закрыть">✕</button></div>';
const aiUsed = () => { try { const o = JSON.parse(LS.getItem('setup_ai_uses') || '{}'); return o.d === todayKey() ? o.n || 0 : 0; } catch (e) { return 0; } };
let buyMonths = 1;
const priceTxt = m => CFG.PRICES[m] ? CFG.PRICES[m] + ' ₽' : 'цена уточняется';

function screen(name, extra) {
  ensureSheet();
  const t = tier();
  let html = '';
  if (name === 'free') {
    const used = aiUsed(), lim = CFG.FREE_AI_PER_DAY;
    html = head('Ваш тариф', 'Free', 'Бесплатный тариф без подписки') + '<div class="fp-body">' +
      (P && P.gift_expired ? '<div class="fp-note">Подарочный месяц Pro закончился, тариф перешёл на Free. Данные сохранены.</div>' : '') +
      '<div class="fp-h">Что доступно вам</div><ul class="fp-list">' + FREE.map(x => '<li>' + E(x) + '</li>').join('') + '</ul>' +
      '<div class="fp-card"><b>ИИ-функции сегодня: ' + Math.min(used, lim) + ' из ' + lim + '</b><div class="fp-prog"><i style="width:' + Math.min(100, Math.round(used / lim * 100)) + '%"></i></div></div>' +
      '<div class="fp-h">Что даёт Pro</div><ul class="fp-list pro">' + PRO.slice(1, 4).map(x => '<li>' + E(x) + '</li>').join('') + '</ul></div>' +
      '<div class="fp-bar"><button class="fp-btn pri" data-fp="upgrade">Перейти на Pro</button></div>';
  } else if (name === 'upgrade') {
    html = head('Тариф Pro', 'Возможности Pro', 'Всё из Free и больше') + '<div class="fp-body"><ul class="fp-list pro">' + PRO.map(x => '<li>' + E(x) + '</li>').join('') + '</ul>' +
      '<div class="fp-h">Стоимость</div><div class="fp-per">' + [1, 3, 12].map(m => '<button type="button" class="' + (buyMonths === m ? 'on' : '') + '" data-fp-m="' + m + '"><b>' + m + ' мес.</b><small>' + priceTxt(m) + '</small></button>').join('') + '</div>' +
      (t === 'guest' ? '<div class="fp-note">Pro доступен после регистрации: первый месяц в подарок.</div>' : '<p class="fp-sub">Оплата пока подтверждается вручную: отправьте заявку, после подтверждения подписка продлится в вашем аккаунте.</p>' + (P && P.pending ? '<div class="fp-note">Заявка на ' + P.pending.months + ' мес. уже отправлена (' + fmtDate(P.pending.ts) + '). Можно изменить срок и отправить снова.</div>' : '')) + '</div>' +
      '<div class="fp-bar">' + (t === 'guest' ? '<button class="fp-btn pri" data-fp="register">Зарегистрироваться и получить месяц Pro</button>' : '<button class="fp-btn pri" data-fp="send">' + (t === 'pro' ? 'Продлить' : 'Оформить Pro') + ' на ' + buyMonths + ' мес.</button>') + '<button class="fp-btn" data-fp="close">Позже</button></div>';
  } else if (name === 'pro') {
    const left = P.days_left, tot = P.total_days || Math.max(30, left || 0);
    html = head('Ваш тариф', 'Pro', P.gift ? 'Месяц Pro в подарок' : 'Подписка активна') + '<div class="fp-body">' +
      (P.paid_until ? '<div class="fp-card"><small class="fp-sub">Подписка действует до</small><div class="fp-big">' + fmtDate(P.paid_until) + '</div><div class="fp-prog"><i style="width:' + Math.min(100, Math.round(left / tot * 100)) + '%"></i></div><b>Осталось ' + left + ' ' + dword(left) + '</b></div>' : '<div class="fp-card"><div class="fp-big">Без срока</div></div>') +
      (P.gift ? '<div class="fp-note">После окончания подарочного месяца тариф перейдёт на Free. Продлить можно заранее: дни сложатся.</div>' : '') +
      (P.pending ? '<div class="fp-note">Заявка на продление (' + P.pending.months + ' мес.) отправлена ' + fmtDate(P.pending.ts) + ', ждёт подтверждения.</div>' : '') +
      '<div class="fp-h">Что входит в подписку</div><ul class="fp-list pro">' + PRO.map(x => '<li>' + E(x) + '</li>').join('') + '</ul></div>' +
      '<div class="fp-bar"><button class="fp-btn pri" data-fp="upgrade">Продлить подписку</button></div>';
  } else if (name === 'guest') {
    html = head('Лимит достигнут', 'Нужна регистрация', 'Без аккаунта можно сделать ' + CFG.GUEST_ADDS + ' добавлений') + '<div class="fp-body"><p>Вы использовали все ' + CFG.GUEST_ADDS + ' добавлений. Зарегистрируйтесь — данные сохранятся и будут доступны на любом устройстве.</p><div class="fp-h">Тарифы</div><div class="fp-card"><div class="fp-big">Pro · 1 месяц в подарок</div><div class="fp-sub">ИИ-функции без лимита, ИИ-разбор дня, сводные отчёты</div></div><div class="fp-card"><div class="fp-big">Free · после подарка</div><div class="fp-sub">Дневник, вода, привычки, спорт, рецепты; ИИ — ' + CFG.FREE_AI_PER_DAY + ' в день</div></div></div><div class="fp-bar"><button class="fp-btn pri" data-fp="register">Зарегистрироваться</button></div>';
  } else if (name === 'ai') {
    html = head('Лимит ИИ', 'На сегодня всё', 'На тарифе Free — ' + CFG.FREE_AI_PER_DAY + ' ИИ-действия в день') + '<div class="fp-body"><p>Вы использовали все ' + CFG.FREE_AI_PER_DAY + ' ИИ-действия сегодня. Счётчик обновится завтра. С Pro ИИ-функции работают без лимита.</p><ul class="fp-list pro">' + PRO.slice(1, 4).map(x => '<li>' + E(x) + '</li>').join('') + '</ul></div><div class="fp-bar"><button class="fp-btn pri" data-fp="upgrade">' + (t === 'guest' ? 'Узнать о Pro' : 'Перейти на Pro') + '</button><button class="fp-btn" data-fp="close">Закрыть</button></div>';
  }
  sheet.innerHTML = html;
  if (!sheet.open) sheet.showModal();
}
function openMine() {
  const t = tier();
  if (t === 'admin') { LS.setItem('setup_admin_mode', 'admin'); location.href = 'admin.html'; return; }
  if (t === 'pro' && P) screen('pro'); else screen(t === 'guest' ? 'upgrade' : 'free');
}

document.addEventListener('click', async e => {
  const t = e.target;
  if (!t.closest) return;
  if (t.closest('[data-fp-open]')) { await loadPlan(); openMine(); return; }
  const pick = t.closest('[data-fp-pick]');
  if (pick) { LS.setItem('setup_pref_plan', pick.dataset.fpPick); document.querySelectorAll('.fp-opt').forEach(o => o.classList.toggle('on', o.dataset.fpPick === pick.dataset.fpPick)); return; }
  if (!sheet || !sheet.open || !sheet.contains(t)) return;
  const m = t.closest('[data-fp-m]');
  if (m) { buyMonths = +m.dataset.fpM; screen('upgrade'); return; }
  const b = t.closest('[data-fp]');
  if (!b) return;
  const a = b.dataset.fp;
  if (a === 'close') sheet.close();
  else if (a === 'upgrade') screen('upgrade');
  else if (a === 'register') { sheet.close(); if (window.setupAccount) window.setupAccount.open('register'); else say('Регистрация в профиле'); }
  else if (a === 'send') {
    b.disabled = true;
    try { const r = await api('/api/plan/request', { months: buyMonths }); P = Object.assign({}, P, { pending: { months: r.months, ts: r.ts } }); SS.removeItem('setup_plan_cache'); say('Заявка отправлена'); screen(tier() === 'pro' ? 'pro' : 'upgrade'); }
    catch (x) { say(x.message); b.disabled = false; }
  }
});

/* лимиты */
window.addEventListener('click', e => {
  const t = e.target;
  if (!t.closest) return;
  const k = tier();
  if (k === 'guest') {
    const add = t.closest('#food-add-dialog [data-act="quick"], #food-add-dialog .fam-primary');
    if (add && (add.dataset.act === 'quick' || /^Добавить/.test(add.textContent.trim()))) {
      const n = parseInt(LS.getItem('setup_guest_adds') || '0', 10) || 0;
      if (n >= CFG.GUEST_ADDS) { e.preventDefault(); e.stopImmediatePropagation(); screen('guest'); return; }
      LS.setItem('setup_guest_adds', String(n + 1));
      const left = CFG.GUEST_ADDS - n - 1;
      if (left <= 5) say(left > 0 ? 'Осталось добавлений без регистрации: ' + left : 'Это последнее добавление без регистрации');
    }
  }
  if (k === 'guest' || k === 'free') {
    const ai = t.closest('#food-add-dialog .fam-ib.photo, #food-add-dialog .fam-aifb, .sqm .sqm-scanner');
    if (ai) {
      const used = aiUsed();
      if (used >= CFG.FREE_AI_PER_DAY) { e.preventDefault(); e.stopImmediatePropagation(); screen('ai'); return; }
      LS.setItem('setup_ai_uses', JSON.stringify({ d: todayKey(), n: used + 1 }));
    }
  }
}, true);

document.addEventListener('submit', e => {
  const f = e.target;
  if (f && f.querySelector && f.querySelector('.fp-pick') && f.querySelector('.fp-pick').style.display !== 'none') LS.setItem('setup_pick_pending', '1');
}, true);

let lastTok = null;
async function sync() {
  const a = auth();
  const tok = a ? a.token : null;
  if (tok !== lastTok) {
    lastTok = tok;
    SS.removeItem('setup_plan_cache');
    P = null;
    if (tok && LS.getItem('setup_pick_pending') === '1') {
      LS.removeItem('setup_pick_pending');
      try { await api('/api/plan/choose', { plan: prefPlan() }); } catch (e) {}
    }
    if (tok) { await loadPlan(true); }
    if (tok && typeof tab !== 'undefined' && (tab === 'profile' || tab === 'goals') && typeof render === 'function') render();
  } else if (tok && !P) await loadPlan();
  paintBadge(); paintGuest(); injectPick();
}
let raf = 0;
const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { paintBadge(); paintGuest(); injectPick(); } catch (e) {} }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
setInterval(sync, 3000);
setInterval(() => { if (auth()) loadPlan(true); }, 600000);
sync();
window.FoodPlan = { tier, load: loadPlan, open: openMine, cfg: CFG };
})();
