/* Планирование питания (по аналогии с тренировками).
   Логика кнопки «Добавить» в окне добавления блюда (дата = выбранный день дневника):
   • будущая дата → сразу в план, без вопроса;
   • прошедшая дата → спрашиваем «съел или планируете»;
   • сегодня → если приём пищи совпадает со временем суток (или это Перекус) — записываем сразу, иначе спрашиваем.
   План хранится в localStorage setup_meal_plan (синхронизируется с аккаунтом через food-persist.js).
   В дневнике невыполненные строки плана стоят в списке своего приёма пищи. Галочка создаёт запись дневника (как в diary-entry-ui.js; нужно для подсчёта
   калорий), а сама плановая строка скрывается: её место занимает обычная запись с зелёным оформлением (food-eaten-style.js)
   и кнопкой удаления. Если запись удалили, плановая строка тоже удаляется.
   design/neutral-food-diary.js прячет блок .meal-eaten, если в списке нет элемента .ent, поэтому внутри каждой строки плана
   стоит скрытый маркер .ent. Заголовок .meal-eaten-heading («Скушали сегодня») скрыт стилями (разделительная линия остаётся).
   Нажатие на строку открывает окно рецепта (food-recipe-ui.js, window.__frOpenRecipe экспортируется из food-add-meals.js), которое перестраивается в openPlanRecipe.
   Окно рецепта (#fr-recipe) раскрывается на весь экран с отступами 5 px; кнопки плана делаются с классом .plb
   (не .fr-btn, чтобы не попадать под глобальные стили food-ui-polish.js, которые подставляют иконку и текст по data-fr).
   Календарь дневника: будущие даты разблокированы (до +366 дней). Будущий день хранится в futDay. */
(() => {
'use strict';
if (window.__foodMealPlan) return;
window.__foodMealPlan = true;
const KEY = 'setup_meal_plan';
const FAVK = 'setup_fav_foods';
const MEALS = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];
const DEF_TIME = { 'Завтрак': '08:00', 'Обед': '13:00', 'Ужин': '19:00', 'Перекус': '16:00' };
const MN = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const say = m => { try { toast(m); } catch (e) {} };
const r1 = v => Math.round(v * 10) / 10;
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayIso = () => iso(new Date());
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const fmtD = s => { try { if (typeof fmt === 'function') return fmt(s); } catch (e) {} return new Date(s + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }); };
const shortD = s => new Date(s + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
const label = s => s === todayIso() ? 'сегодня' : s === addDays(1) ? 'завтра' : s === addDays(2) ? 'послезавтра' : fmtD(s);
let futDay = null;
const globalDay = () => { try { return typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null; } catch (e) { return null; } };
const curDay = () => { if (futDay && inDiary()) return futDay; return globalDay() || todayIso(); };
const autoMeal = () => { const h = new Date().getHours(); return h < 11 ? MEALS[0] : h < 16 ? MEALS[1] : h < 21 ? MEALS[2] : MEALS[3]; };
function inDiary() { try { return tab === 'diary'; } catch (e) { return false; } }
function adoptFuture() { const g = globalDay(); if (inDiary() && g && g > todayIso() && g <= addDays(366)) futDay = g; }

function load() { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter(x => x && x.id && x.date && x.name) : []; } catch (e) { return []; } }
function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(-800))); } catch (e) {} }
function allFoods() {
  let a = [];
  try { if (typeof FD !== 'undefined' && Array.isArray(FD)) a = a.concat(FD); } catch (e) {}
  [FAVK, 'setup_ai_foods'].forEach(k => { try { a = a.concat(JSON.parse(localStorage.getItem(k) || '[]')); } catch (e) {} });
  return a.filter(f => f && f.n);
}
const findFood = n => { const l = allFoods(), s = String(n).toLowerCase(); return l.find(f => f.n === n) || l.find(f => String(f.n).toLowerCase() === s); };
const itemFrom = (f, g) => { const m = g / 100; return { name: f.n, g: Math.round(g), k: Math.round(f.k * m), p: r1(f.p * m), f: r1(f.f * m), c: r1(f.u * m) }; };
const num = t => parseFloat(String(t == null ? '' : t).replace(',', '.').replace(/[^0-9.\-]/g, '')) || 0;
const isFavName = n => { try { return JSON.parse(localStorage.getItem(FAVK) || '[]').some(f => f && f.n === n); } catch (e) { return false; } };
function toggleFavName(n) {
  try {
    let a = JSON.parse(localStorage.getItem(FAVK) || '[]').filter(f => f && f.n);
    if (a.some(f => f.n === n)) a = a.filter(f => f.n !== n);
    else { const f = findFood(n); if (!f) return false; a.push({ n: f.n, k: f.k, p: f.p, f: f.f, u: f.u, kd: f.kd, pc: f.pc, ai: f.ai }); }
    localStorage.setItem(FAVK, JSON.stringify(a));
    return true;
  } catch (e) { return false; }
}

/* ---------- SVG-иконки для кнопок окна рецепта ---------- */
const sv = (body, fill) => '<svg viewBox="0 0 24 24" fill="' + (fill ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
const IC = {
  cart: sv('<path d="M3 4h2l2.4 11h10.2l2-8H6.2"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>'),
  play: sv('<path d="M8 5v14l11-7z"/>', true),
  bag: sv('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  heart: sv('<path d="M12 20.5s-7-4.4-9.2-8.6C1.1 8.6 3.2 5 6.8 5c2.1 0 3.8 1.1 5.2 2.8C13.4 6.1 15.1 5 17.2 5c3.6 0 5.7 3.6 4 6.9-2.2 4.2-9.2 8.6-9.2 8.6Z"/>'),
  heartOn: sv('<path d="M12 20.5s-7-4.4-9.2-8.6C1.1 8.6 3.2 5 6.8 5c2.1 0 3.8 1.1 5.2 2.8C13.4 6.1 15.1 5 17.2 5c3.6 0 5.7 3.6 4 6.9-2.2 4.2-9.2 8.6-9.2 8.6Z"/>', true),
  check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  trash: sv('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'),
  chev: sv('<path d="m9 6 6 6-6 6"/>')
};

/* ---------- стили ---------- */
const st = document.createElement('style');
st.id = 'food-meal-plan-style';
st.textContent = [
  '#food-add-dialog.plan-on .fam-primary{background:#7fd0ff!important;color:#06202c!important;box-shadow:0 8px 22px -6px rgba(127,208,255,.5)!important}',
  'html:root:root:root body #meal-picker .meal-eaten-heading{font-size:0!important;line-height:0!important;margin:0!important;padding:0!important;color:transparent!important}',
  '.plan-ent{display:grid;grid-template-columns:minmax(0,1fr) auto 38px;gap:10px;align-items:center;width:100%;min-width:0;box-sizing:border-box;padding:12px;border-radius:16px;border:1px dashed rgba(127,208,255,.55);background:rgba(127,208,255,.07);cursor:pointer;-webkit-tap-highlight-color:transparent}',
  '.plan-ent .pe-main{min-width:0}',
  '.plan-ent .pe-main b{display:block;font-size:15px;line-height:1.3;overflow-wrap:anywhere}',
  '.plan-ent .pe-main small{display:block;margin-top:2px;font-size:11px;color:#98b5aa}',
  '.plan-ent .pe-st{font-weight:800;color:#7fd0ff}',
  '.plan-ent .pe-kcal{text-align:right}',
  '.plan-ent .pe-kcal b{display:block;font-size:20px;line-height:1.1}',
  '.plan-ent .pe-kcal small{font-size:11px;color:#98b5aa}',
  '.plan-ent .pe-chk{width:38px;height:38px;border-radius:50%;border:2px solid rgba(127,208,255,.75);background:transparent;color:transparent;font-size:18px;font-weight:900;line-height:1;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center}',
  '.plan-ent .pe-chk[data-wait]{opacity:.45}',
  '@media(max-width:480px){.plan-ent{grid-template-columns:minmax(0,1fr) 38px;gap:6px 10px;padding:10px}.plan-ent .pe-kcal{grid-column:1;grid-row:2;text-align:left}.plan-ent .pe-kcal b{display:inline;font-size:18px}.plan-ent .pe-kcal small{margin-left:4px}.plan-ent .pe-chk{grid-column:2;grid-row:1 / span 2}}',
  /* окно рецепта на весь экран, отступы 5px (шапка и меню не учитываются) */
  'html:root:root body #fr-recipe[open]{position:fixed!important;left:5px!important;right:5px!important;top:max(5px,env(safe-area-inset-top,0px))!important;bottom:max(5px,env(safe-area-inset-bottom,0px))!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important}',
  /* новые кнопки окна рецепта */
  '#fr-recipe .plb{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:0 16px;box-sizing:border-box;border-radius:18px;border:1px solid rgba(178,232,207,.2);background:linear-gradient(160deg,#16403a,#0e2822);color:#eef7f2;font:700 15px/1.2 system-ui,-apple-system,sans-serif;text-align:left;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 10px 22px -14px rgba(0,0,0,.8);-webkit-tap-highlight-color:transparent;transition:transform .16s cubic-bezier(.22,1.15,.36,1),border-color .18s,background .18s}',
  '#fr-recipe .plb:active{transform:scale(.97)}',
  '#fr-recipe .plb svg{width:23px;height:23px;flex:none;color:#c6f85c}',
  '#fr-recipe .plb .t{flex:1;min-width:0;display:block}',
  '#fr-recipe .plb .t b{display:block;font-weight:700;font-size:15px}',
  '#fr-recipe .plb .t small{display:block;margin-top:2px;font-size:12px;font-weight:500;color:#98b5aa}',
  '#fr-recipe .plb .chev{width:18px;height:18px;color:#98b5aa;opacity:.8}',
  '#fr-recipe .plb.video svg:first-child{color:#ff6b6b}',
  '#fr-recipe .plb.sq{flex:none;width:58px;padding:0;justify-content:center}',
  '#fr-recipe .plb.sq svg{width:25px;height:25px}',
  '#fr-recipe .plb.sq.on{background:linear-gradient(160deg,rgba(198,248,92,.28),rgba(198,248,92,.1));border-color:rgba(198,248,92,.7)}',
  '#fr-recipe .plb.sq.on svg{color:#eaffb3}',
  '#fr-recipe .plb.danger svg{color:#ff8a96}',
  '#fr-recipe .plb.danger{border-color:rgba(255,107,122,.35);background:linear-gradient(160deg,rgba(255,107,122,.14),rgba(255,107,122,.04))}',
  '#fr-recipe .plb.pri{border:0;background:linear-gradient(135deg,#dcff85 0%,#b5ec3f 100%);color:#0a1914;min-height:62px;box-shadow:0 14px 30px -10px rgba(198,248,92,.65),inset 0 1px 0 rgba(255,255,255,.55)}',
  '#fr-recipe .plb.pri svg{color:#0a1914;width:26px;height:26px;stroke-width:2.6}',
  '#fr-recipe .plb.pri .t b{font-size:16px;font-weight:800}',
  '#fr-recipe .plb.pri .t small{color:#2c4a07;font-weight:700;font-size:12.5px}',
  '#fr-recipe .plr-gap{margin-top:12px}',
  '#fr-recipe .plr-row{display:flex;gap:10px;margin-top:12px}',
  '#fr-recipe .plr-foot{display:flex!important;gap:10px;align-items:stretch}',
  '#pl-fallback{margin:12px 0 0;padding:14px;display:grid;gap:8px}',
  '#pl-fallback .pl-fh{font-size:15px;font-weight:800}',
  '#pl-ask{width:min(420px,calc(100vw - 16px));margin:auto auto 8px;padding:18px;border:1px solid rgba(178,232,207,.25);border-radius:22px;background:linear-gradient(180deg,#0d2620,#081713);color:#eef7f2;font:14px/1.4 system-ui,sans-serif}',
  '#pl-ask::backdrop{background:rgba(2,9,7,.7);backdrop-filter:blur(6px)}',
  '#pl-ask .pl-ak-t{font-size:18px;font-weight:800;margin-bottom:4px}',
  '#pl-ask .pl-ak-s{font-size:13px;color:#98b5aa;margin-bottom:14px;overflow-wrap:anywhere}',
  '#pl-ask .pl-ak-b{display:block;width:100%;min-height:50px;margin-bottom:8px;border-radius:15px;border:0;font:800 15px system-ui,sans-serif;cursor:pointer}',
  '#pl-ask .pl-ak-b.eat{background:linear-gradient(135deg,#dcff85,#b5ec3f);color:#0a1914}',
  '#pl-ask .pl-ak-b.plan{background:#7fd0ff;color:#06202c}',
  '#pl-ask .pl-ak-c{display:block;width:100%;min-height:42px;border:0;background:transparent;color:#98b5aa;font:600 14px system-ui,sans-serif;cursor:pointer}'
].join('\n');
document.head.appendChild(st);

function cleanOld() { document.querySelectorAll('.pl-mode, #plan-block, #pl-sheet, #pl-upcoming').forEach(x => x.remove()); }

const dlgEl = () => document.getElementById('food-add-dialog');
function relabel(dlg, plan) {
  dlg.querySelectorAll('.fam-primary').forEach(b => {
    const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (plan && /^\s*Добавить/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/^(\s*)Добавить/, '$1Запланировать');
      else if (!plan && /^\s*Запланировать/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/^(\s*)Запланировать/, '$1Добавить');
    }
  });
}
function syncDialog() {
  const dlg = dlgEl();
  if (!dlg) return;
  const f = curDay() > todayIso();
  if (dlg.classList.contains('plan-on') !== f) dlg.classList.toggle('plan-on', f);
  relabel(dlg, f);
}

/* ---------- перехват «Добавить» ---------- */
function grab(dlg, trig) {
  if (trig.matches('[data-act="quick"]')) {
    const f = findFood(trig.dataset.key);
    return f ? itemFrom(f, (f.pc && f.pc.g) || 100) : null;
  }
  const nm = dlg.querySelector('.fam-pname');
  if (!nm) return null;
  const name = nm.textContent.trim();
  const gi = dlg.querySelector('input.fam-g');
  const g = gi ? num(gi.value) : 0;
  const f = findFood(name);
  if (f && g > 0) return itemFrom(f, g);
  const kb = dlg.querySelector('.fam-kcal b');
  let p = 0, fa = 0, c = 0;
  dlg.querySelectorAll('.fam-mgrid div').forEach(d => {
    const t = ((d.querySelector('small') || {}).textContent || '').trim();
    const v = num((d.querySelector('b') || {}).textContent);
    if (/^Б/.test(t)) p = v; else if (/^Ж/.test(t)) fa = v; else if (/^У/.test(t)) c = v;
  });
  return { name, g: Math.round(g || 100), k: Math.round(num(kb && kb.textContent)), p: r1(p), f: r1(fa), c: r1(c) };
}
const mealOfDialog = dlg => { const ttl = (dlg.querySelector('#fam-title') || {}).textContent || ''; const m = (ttl.split('·')[1] || '').trim(); return MEALS.includes(m) ? m : autoMeal(); };
const closeAdd = () => { const d = dlgEl(); if (d && d.open) { try { d.close(); } catch (e) {} } };
function addPlan(it, meal, D) {
  const a = load();
  a.push(Object.assign({ id: 'pl' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: D, meal, done: false }, it));
  save(a);
  if (D > todayIso()) { futDay = D; try { day = D; } catch (e) {} }
  say('Запланировано: ' + it.name + ' · ' + meal + ' · ' + shortD(D));
  closeAdd();
  setTimeout(() => { try { render(); } catch (e) {} }, 60);
  [200, 600, 1200].forEach(ms => setTimeout(sched, ms));
}

let bypass = false, pend = null;
function ensureAsk() {
  let a = document.getElementById('pl-ask');
  if (!a) { a = document.createElement('dialog'); a.id = 'pl-ask'; document.body.appendChild(a); a.addEventListener('click', e => { if (e.target === a) { pend = null; a.close(); } }); }
  return a;
}
function askUser(it, meal, D, trig) {
  const a = ensureAsk();
  pend = { it, meal, D, trig };
  a.innerHTML = '<div class="pl-ak-t">Вы уже съели или планируете?</div><div class="pl-ak-s">' + E(it.name) + ' · ' + E(meal) + ' · ' + E(label(D)) + '</div>' +
    '<button type="button" class="pl-ak-b eat" data-plk="eat">✓ Уже съел(а)</button><button type="button" class="pl-ak-b plan" data-plk="plan">🗓 Запланировать</button><button type="button" class="pl-ak-c" data-plk="cancel">Отмена</button>';
  if (!a.open) a.showModal();
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-plk]');
  if (!b) return;
  const a = document.getElementById('pl-ask');
  const p = pend;
  pend = null;
  if (a && a.open) a.close();
  if (!p || b.dataset.plk === 'cancel') return;
  if (b.dataset.plk === 'plan') { addPlan(p.it, p.meal, p.D); return; }
  bypass = true;
  try { if (p.trig && p.trig.isConnected) p.trig.click(); } finally { bypass = false; }
});
window.addEventListener('click', e => {
  if (bypass) return;
  const dlg = dlgEl();
  if (!dlg || !dlg.open) return;
  const t = e.target.closest && e.target.closest('[data-act="quick"], .fam-primary');
  if (!t || !dlg.contains(t)) return;
  if (t.matches('.fam-primary') && !/^\s*(Добавить|Запланировать)/.test(t.textContent)) return;
  adoptFuture();
  const D = curDay(), td = todayIso();
  const meal = mealOfDialog(dlg);
  const catalog = t.matches('[data-act="quick"]') || !!dlg.querySelector('.fam-pname');
  let mode;
  if (D > td) mode = 'plan';
  else if (D < td) mode = 'ask';
  else mode = (meal === autoMeal() || meal === 'Перекус') ? 'eat' : 'ask';
  if (mode === 'eat') return;
  if (!catalog) {
    if (mode === 'plan') { e.preventDefault(); e.stopImmediatePropagation(); say('Для плана выберите блюдо из каталога'); }
    return;
  }
  e.preventDefault();
  e.stopImmediatePropagation();
  const it = grab(dlg, t);
  if (!it) { say('Не удалось прочитать блюдо. Выберите его из списка'); return; }
  if (mode === 'plan') { addPlan(it, meal, D); return; }
  askUser(it, meal, D, t);
}, true);

/* ---------- календарь: будущие даты в дневнике ---------- */
const MAX_AHEAD = 366;
function patchCalendar() {
  if (!inDiary()) return;
  const maxD = addDays(MAX_AHEAD), td = todayIso();
  document.querySelectorAll('.setup-calendar [data-setup-date][disabled]').forEach(b => { if (b.dataset.setupDate <= maxD) b.removeAttribute('disabled'); });
  const d = curDay();
  if (d > td) {
    document.querySelectorAll('.setup-calendar [data-setup-date]').forEach(b => { const on = b.dataset.setupDate === d; if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', String(on)); });
    const dd = new Date(d + 'T12:00:00');
    document.querySelectorAll('.setup-calendar .sc-cap').forEach(c => { const tx = fmtD(d); if (c.textContent !== tx) c.textContent = tx; });
    document.querySelectorAll('.setup-calendar .sc-big').forEach(c => { const tx = MN[dd.getMonth()] + ' ' + dd.getFullYear(); if (c.textContent !== tx) c.textContent = tx; });
  }
}
window.addEventListener('click', e => {
  if (!inDiary()) return;
  const btn = e.target.closest && e.target.closest('.setup-calendar button');
  if (!btn) return;
  const b = btn.closest('[data-setup-date]');
  const ds = b && b.dataset.setupDate;
  if (!(ds && ds > todayIso())) {
    if (!btn.hasAttribute('data-setup-monthtoggle') && !btn.dataset.setupMonth) futDay = null;
    return;
  }
  e.preventDefault();
  e.stopImmediatePropagation();
  if (ds > addDays(MAX_AHEAD)) return;
  futDay = ds;
  try { day = ds; } catch (er) {}
  const pop = b.closest('.sc-pop');
  if (pop) { pop.hidden = true; const tg = document.querySelector('.setup-calendar [data-setup-monthtoggle]'); if (tg) tg.setAttribute('aria-expanded', 'false'); }
  try { render(); } catch (er) {}
  [50, 300, 800].forEach(ms => setTimeout(sched, ms));
}, true);
try {
  const pr = render;
  let busy = false;
  render = function () {
    try {
      if (!inDiary()) futDay = null;
      else adoptFuture();
      if (futDay) day = futDay;
      else if (tab !== 'diary' && tab !== 'sport' && typeof day === 'string' && day > todayIso() && window.SetupCalendar) day = window.SetupCalendar.get();
    } catch (e) {}
    const r = pr.apply(this, arguments);
    try {
      if (!busy && futDay && inDiary() && day !== futDay) { busy = true; day = futDay; try { pr.apply(this, arguments); } finally { busy = false; } }
    } catch (e) { busy = false; }
    return r;
  };
} catch (e) {}

/* ---------- строки плана в дневнике ---------- */
function reconcile() {
  try {
    if (!inDiary() || !S || !S.profile || !Array.isArray(S.entries)) return;
    const ids = new Set(S.entries.map(e => String(e.id)));
    const a = load();
    const out = a.filter(i => !(i.done && i.eid && !ids.has(String(i.eid))));
    if (out.length !== a.length) save(out);
  } catch (e) {}
}
function itemsFor(D) {
  return load().filter(i => i.date === D && !i.done).sort((a, b) => MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal));
}
function rowHtml(i) {
  const td = todayIso();
  return '<div class="plan-ent" data-plan-id="' + E(i.id) + '" role="button" tabindex="0"><i class="ent" aria-hidden="true" style="display:none!important"></i><div class="pe-main"><b>' + E(i.name) + '</b><small><span class="pe-st">Запланировано</span> · ' + (i.g || 0) + ' г</small></div><div class="pe-kcal"><b>' + (i.k || 0) + '</b><small>ккал</small></div><button type="button" class="pe-chk" data-pec="' + E(i.id) + '" aria-pressed="false" aria-label="Отметить съеденным"' + (i.date > td ? ' data-wait="1"' : '') + '>✓</button></div>';
}
const sigOf = i => i.id + i.k + i.g + (i.date > todayIso() ? 'w' : '');
const visible = el => !!(el && el.isConnected && el.getClientRects().length && el.offsetHeight > 0);
function renderRows() {
  const picker = document.getElementById('meal-picker');
  const fb = document.getElementById('pl-fallback');
  if (!inDiary()) { document.querySelectorAll('.plan-ent, #pl-fallback').forEach(x => x.remove()); return; }
  adoptFuture();
  reconcile();
  const items = itemsFor(curDay());
  if (picker) {
    MEALS.forEach((m, idx) => {
      let list = picker.querySelector('[data-record-meal="' + idx + '"]');
      if (!list) {
        const btn = picker.querySelector('[data-meal-index="' + idx + '"]');
        if (!btn) return;
        list = document.createElement('div');
        list.className = 'meal-record-list';
        list.dataset.recordMeal = String(idx);
        list.setAttribute('role', 'group');
        btn.after(list);
      }
      const want = items.filter(i => i.meal === m);
      const have = Array.from(list.children).filter(x => x.classList && x.classList.contains('plan-ent'));
      if (want.map(sigOf).join(',') !== have.map(x => x.dataset.sig).join(',')) {
        have.forEach(x => x.remove());
        want.slice().reverse().forEach(i => {
          const tmp = document.createElement('div');
          tmp.innerHTML = rowHtml(i);
          const el = tmp.firstChild;
          el.dataset.sig = sigOf(i);
          list.prepend(el);
        });
      }
    });
  }
  const inLists = Array.from(document.querySelectorAll('.meal-record-list .plan-ent'));
  const ok = items.length === 0 || (inLists.length === items.length && inLists.every(visible));
  if (ok) { if (fb) fb.remove(); return; }
  const host = picker || document.getElementById('app');
  if (!host) return;
  let box = fb;
  const fsig = items.map(sigOf).join(',');
  if (!box) { box = document.createElement('section'); box.id = 'pl-fallback'; box.className = 'card'; }
  if (box.dataset.sig !== fsig || !box.isConnected) {
    box.dataset.sig = fsig;
    let h = '<div class="pl-fh">Запланировано · ' + E(label(curDay())) + '</div>';
    items.forEach(i => { h += rowHtml(i); });
    box.innerHTML = h;
  }
  if (!box.isConnected) { if (picker) picker.after(box); else host.prepend(box); }
}

function eat(id) {
  const a = load(), it = a.find(x => x.id === id);
  if (!it || it.done) return;
  const td = todayIso();
  if (it.date > td) { say('Этот день ещё не наступил'); return; }
  const time = it.date === td ? new Date().toTimeString().slice(0, 5) : (DEF_TIME[it.meal] || '12:00');
  const entry = { id: crypto.randomUUID(), date: it.date, time, meal: it.meal, name: it.name, g: it.g || 0, k: it.k || 0, p: it.p || 0, f: it.f || 0, c: it.c || 0, thumb: '' };
  try {
    const next = Object.assign({}, S, { entries: S.entries.concat([entry]) });
    localStorage.setItem('nt1', JSON.stringify(next));
    S = next;
  } catch (e) { say('Не удалось сохранить запись'); return; }
  it.done = true; it.eid = entry.id;
  save(a);
  try { render(); } catch (e) {}
  say('Съедено: ' + it.name + ' · +' + (it.k || 0) + ' ккал');
  sched();
}
function del(id) { save(load().filter(x => x.id !== id)); }
function toggleItem(id) {
  const it = load().find(x => x.id === id);
  if (!it || it.done) return;
  eat(id);
}

/* ---------- рецепт из строки плана ---------- */
function plb(cls, data, icon, title, sub, chev) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'plb ' + cls;
  Object.keys(data).forEach(k => { b.dataset[k] = data[k]; });
  b.innerHTML = icon + (title ? '<span class="t"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' : '') + (chev ? IC.chev.replace('<svg', '<svg class="chev"') : '');
  return b;
}
async function openPlanRecipe(it) {
  if (typeof window.__frOpenRecipe !== 'function') { say('Рецепт ещё не загрузился. Перезапустите приложение и попробуйте снова'); return; }
  try { await window.__frOpenRecipe(it.name, it.meal); } catch (e) { say('Не удалось открыть рецепт'); return; }
  const rd = document.getElementById('fr-recipe');
  if (!rd) return;
  rd.dataset.planId = it.id;
  const meta = rd.querySelector('.fr-meta');
  if (meta) { const s = document.createElement('span'); s.textContent = '🔥 ' + (it.k || 0) + ' ккал · ' + (it.g || 0) + ' г · ' + it.meal; meta.appendChild(s); }
  rd.querySelectorAll('.fr-note').forEach(n => { if (/Состав подобран/.test(n.textContent)) n.remove(); });

  const buy = plb('', { fr: 'buy' }, IC.cart, 'Заказать продукты домой', 'Собрать список и открыть Яндекс Лавку', true);
  buy.classList.add('plr-gap');
  const ul = rd.querySelector('.fr-ing');
  if (ul) ul.after(buy);
  else { const h = rd.querySelectorAll('.fr-h')[1]; if (h) h.before(buy); }

  const yt = plb('video', { fr: 'yt' }, IC.play, 'Видео рецепта', 'YouTube и RuTube', true);
  yt.classList.add('plr-gap');
  const ol = rd.querySelector('.fr-steps');
  if (ol) ol.after(yt); else { const bd = rd.querySelector('.fr-body'); if (bd) bd.appendChild(yt); }

  const fav = isFavName(it.name);
  const row = document.createElement('div');
  row.className = 'plr-row';
  row.appendChild(plb('', { fr: 'eda2' }, IC.bag, 'Заказать блюдо домой', 'Доставка готового блюда', false));
  const fb = plb('sq' + (fav ? ' on' : ''), { plr: 'fav' }, fav ? IC.heartOn : IC.heart, '', '', false);
  fb.setAttribute('aria-label', 'Избранное');
  row.appendChild(fb);
  yt.after(row);

  const foot = rd.querySelector('.fr-foot');
  if (foot) {
    foot.innerHTML = '';
    foot.classList.add('plr-foot');
    foot.appendChild(plb('pri', { plr: 'toggle' }, IC.check, 'Отметить съеденным', E(it.meal) + ' · ' + E(shortD(it.date)), false));
    const tr = plb('sq danger', { plr: 'del' }, IC.trash, '', '', false);
    tr.setAttribute('aria-label', 'Убрать из плана');
    foot.appendChild(tr);
  }
}
window.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-plr]');
  if (!b) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const rd = document.getElementById('fr-recipe');
  const id = rd && rd.dataset.planId;
  if (!id) return;
  if (b.dataset.plr === 'fav') {
    const it = load().find(x => x.id === id);
    if (!it) return;
    if (!toggleFavName(it.name)) { say('Не удалось изменить избранное'); return; }
    const on = isFavName(it.name);
    b.classList.toggle('on', on);
    b.innerHTML = on ? IC.heartOn : IC.heart;
    say(on ? 'Добавлено в избранное' : 'Убрано из избранного');
    return;
  }
  if (rd && rd.open) rd.close();
  if (b.dataset.plr === 'toggle') toggleItem(id);
  else if (b.dataset.plr === 'del') { del(id); say('Убрано из плана'); sched(); }
}, true);
document.addEventListener('click', e => {
  const chk = e.target.closest && e.target.closest('.plan-ent .pe-chk');
  if (chk) { e.preventDefault(); e.stopPropagation(); toggleItem(chk.dataset.pec); return; }
  const row = e.target.closest && e.target.closest('.plan-ent');
  if (row) { const it = load().find(x => x.id === row.dataset.planId); if (it) openPlanRecipe(it); }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const row = e.target.closest && e.target.closest('.plan-ent');
  if (!row || (e.target.closest && e.target.closest('.pe-chk'))) return;
  e.preventDefault();
  const it = load().find(x => x.id === row.dataset.planId);
  if (it) openPlanRecipe(it);
});

/* ---------- перерисовка ---------- */
let tmr = 0;
function sched() { if (tmr) return; tmr = setTimeout(() => { tmr = 0; try { cleanOld(); } catch (e) {} try { syncDialog(); } catch (e) {} try { renderRows(); } catch (e) {} try { patchCalendar(); } catch (e) {} }, 140); }
const OWN = '.plan-ent, #pl-ask, #pl-fallback';
const ownNode = n => !!(n && n.nodeType === 1 && (n.matches(OWN) || (n.closest && n.closest(OWN))));
new MutationObserver(ms => {
  const own = ms.every(m => ownNode(m.target) || (m.addedNodes.length + m.removedNodes.length > 0 && Array.from(m.addedNodes).concat(Array.from(m.removedNodes)).every(ownNode)));
  if (!own) sched();
}).observe(document.body, { childList: true, subtree: true });
sched();
window.FoodMealPlan = { load, eat };
})();
