/* Планирование питания (по аналогии с тренировками).
   • В окне «Добавить» появляется переключатель «Съел сейчас / Запланировать» и выбор дня (Сегодня / Завтра / Послезавтра / дата).
     В режиме планирования кнопка «Добавить» сохраняет блюдо в план (localStorage setup_meal_plan, синхронизируется с аккаунтом через food-persist.js), а не в дневник.
   • В дневнике под выбором приёма пищи стоит блок «Запланировано» для выбранного дня. Галочка «съедено» создаёт обычную запись дневника
     (тем же способом, что и diary-entry-ui.js) — калории сразу учитываются; повторное нажатие снимает отметку и удаляет эту запись.
   • «Все планы» — список ближайших дней с удалением.
   Важно: перерисовка блока и строки режима не должна зацикливаться: события из собственных элементов игнорируются, место блока проверяется мягко, запуски редкие. */
(() => {
'use strict';
if (window.__foodMealPlan) return;
window.__foodMealPlan = true;
const KEY = 'setup_meal_plan';
const MEALS = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];
const DEF_TIME = { 'Завтрак': '08:00', 'Обед': '13:00', 'Ужин': '19:00', 'Перекус': '16:00' };
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const say = m => { try { toast(m); } catch (e) {} };
const r1 = v => Math.round(v * 10) / 10;
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayIso = () => iso(new Date());
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const fmtD = s => { try { if (typeof fmt === 'function') return fmt(s); } catch (e) {} return new Date(s + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }); };
const label = s => s === todayIso() ? 'Сегодня' : s === addDays(1) ? 'Завтра' : s === addDays(2) ? 'Послезавтра' : fmtD(s);
const curDay = () => { try { return typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : todayIso(); } catch (e) { return todayIso(); } };
const mealNowSafe = () => { try { if (typeof mealNow === 'function') { const m = mealNow(); if (MEALS.includes(m)) return m; } } catch (e) {} const h = new Date().getHours(); return h < 11 ? MEALS[0] : h < 16 ? MEALS[1] : h < 21 ? MEALS[2] : MEALS[3]; };

function load() { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter(x => x && x.id && x.date && x.name) : []; } catch (e) { return []; } }
function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(-500))); } catch (e) {} }
function allFoods() {
  let a = [];
  try { if (typeof FD !== 'undefined' && Array.isArray(FD)) a = a.concat(FD); } catch (e) {}
  ['setup_ai_foods', 'setup_fav_foods'].forEach(k => { try { a = a.concat(JSON.parse(localStorage.getItem(k) || '[]')); } catch (e) {} });
  return a.filter(f => f && f.n);
}
const findFood = n => { const l = allFoods(), s = String(n).toLowerCase(); return l.find(f => f.n === n) || l.find(f => String(f.n).toLowerCase() === s); };
const itemFrom = (f, g) => { const m = g / 100; return { name: f.n, g: Math.round(g), k: Math.round(f.k * m), p: r1(f.p * m), f: r1(f.f * m), c: r1(f.u * m) }; };
const num = t => parseFloat(String(t == null ? '' : t).replace(',', '.').replace(/[^0-9.\-]/g, '')) || 0;

/* ---------- стили ---------- */
const st = document.createElement('style');
st.id = 'food-meal-plan-style';
st.textContent = [
  '#food-add-dialog .pl-mode{margin:0 0 10px}',
  '#food-add-dialog .pl-seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:4px;border-radius:14px;background:#0b1f1a;border:1px solid rgba(178,232,207,.16)}',
  '#food-add-dialog .pl-seg button,#food-add-dialog .pl-dates button{min-height:36px;border-radius:10px;background:transparent!important;border:0!important;color:#98b5aa;font-size:13px;font-weight:700}',
  '#food-add-dialog .pl-seg button.on{background:#c6f85c!important;color:#0a1914}',
  '#food-add-dialog.plan-on .pl-seg button.on{background:#7fd0ff!important;color:#06202c}',
  '#food-add-dialog .pl-dates{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
  '#food-add-dialog .pl-dates[hidden]{display:none}',
  '#food-add-dialog .pl-dates button{padding:0 12px;background:#112d25!important;border:1px solid rgba(127,208,255,.35)!important;color:#7fd0ff}',
  '#food-add-dialog .pl-dates button.on{background:#7fd0ff!important;color:#06202c}',
  '#food-add-dialog .pl-dates input{height:36px;padding:0 8px;border-radius:10px;border:1px solid rgba(127,208,255,.35);background:#0b1f1a;color:#7fd0ff;font-size:13px;color-scheme:dark}',
  '#food-add-dialog .pl-hint{margin:6px 2px 0;font-size:11.5px;color:#98b5aa}',
  '#food-add-dialog .pl-hint[hidden]{display:none}',
  '#food-add-dialog.plan-on .fam-primary{background:#7fd0ff!important;color:#06202c!important;box-shadow:0 8px 22px -6px rgba(127,208,255,.5)!important}',
  '#plan-block{margin-top:12px;padding:14px}',
  '#plan-block .pl-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}',
  '#plan-block .pl-h b{font-size:15px}',
  '#plan-block .pl-link{background:none;border:0;color:#7fd0ff;font:700 12.5px system-ui,sans-serif;cursor:pointer;padding:6px 0}',
  '.pl-row{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid rgba(255,255,255,.07)}',
  '.pl-chk{flex:none;width:30px;height:30px;border-radius:50%;border:2px solid rgba(127,208,255,.7);background:transparent;color:transparent;font-size:16px;font-weight:900;line-height:1;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}',
  '.pl-row.done .pl-chk{background:#c6f85c;border-color:#c6f85c;color:#0a1914}',
  '.pl-tx{flex:1;min-width:0}',
  '.pl-tx b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '.pl-row.done .pl-tx b{text-decoration:line-through;opacity:.6}',
  '.pl-tx small{display:block;margin-top:1px;font-size:12px;color:#98b5aa}',
  '.pl-del{flex:none;width:30px;height:30px;border-radius:50%;border:0;background:rgba(255,255,255,.06);color:#98b5aa;font-size:16px;cursor:pointer;padding:0}',
  '.pl-sum{margin:8px 0 2px;font-size:12.5px;color:#98b5aa}',
  '.pl-sum b{color:#c6f85c}',
  '.pl-add{display:block;width:100%;margin-top:8px;min-height:42px;border-radius:12px;border:1px dashed rgba(127,208,255,.45);background:rgba(127,208,255,.07);color:#7fd0ff;font:700 13.5px system-ui,sans-serif;cursor:pointer}',
  '#pl-sheet{width:min(440px,100vw);max-height:88dvh;margin:auto auto 0;padding:0;border:1px solid rgba(178,232,207,.22);border-bottom:0;border-radius:26px 26px 0 0;background:linear-gradient(180deg,#0d2620,#081713);color:#eef7f2;font:14px/1.45 system-ui,sans-serif;overflow:hidden}',
  '#pl-sheet[open]{display:flex;flex-direction:column}',
  '#pl-sheet::backdrop{background:rgba(2,9,7,.74);backdrop-filter:blur(7px)}',
  '#pl-sheet .pl-sh{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 8px 22px}',
  '#pl-sheet .pl-sh h3{margin:0;font-size:20px;font-weight:800}',
  '#pl-sheet .pl-sb{flex:1;overflow-y:auto;padding:0 20px 8px}',
  '#pl-sheet .pl-d{margin:14px 0 4px;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#7fd0ff}',
  '#pl-sheet .pl-empty{padding:26px 6px;text-align:center;color:#98b5aa}',
  '#pl-sheet .pl-foot{padding:10px 18px 18px}',
  '#pl-sheet .pl-foot button{width:100%;min-height:48px;border-radius:14px;border:0;background:#7fd0ff;color:#06202c;font:800 15px system-ui,sans-serif;cursor:pointer}',
  '#pl-sheet .pl-x{width:36px;height:36px;border-radius:50%;border:1px solid rgba(178,232,207,.2);background:rgba(255,255,255,.06);color:#bcd3c9;cursor:pointer}'
].join('\n');
document.head.appendChild(st);

/* ---------- режим планирования в окне «Добавить» ---------- */
let planOn = false, planDate = addDays(1);
const dlgEl = () => document.getElementById('food-add-dialog');
function rowHtml() {
  return '<div class="pl-seg" role="group" aria-label="Режим"><button type="button" data-plm="now">Съел сейчас</button><button type="button" data-plm="plan">Запланировать</button></div>' +
    '<div class="pl-dates" hidden><button type="button" data-pld="0">Сегодня</button><button type="button" data-pld="1">Завтра</button><button type="button" data-pld="2">Послезавтра</button><input type="date" class="pl-date" aria-label="Другая дата"></div>' +
    '<div class="pl-hint" hidden>Блюдо попадёт в план, а в дневник — когда вы отметите «съедено».</div>';
}
function relabel(dlg) {
  dlg.querySelectorAll('.fam-primary').forEach(b => {
    const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (planOn && /^\s*Добавить/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/^(\s*)Добавить/, '$1Запланировать');
      else if (!planOn && /^\s*Запланировать/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/^(\s*)Запланировать/, '$1Добавить');
    }
  });
}
function ensureRow() {
  const dlg = dlgEl();
  if (!dlg) return;
  const top = dlg.querySelector('.fam-top');
  if (!top) return;
  let row = top.querySelector('.pl-mode');
  if (!row) {
    row = document.createElement('div');
    row.className = 'pl-mode';
    row.innerHTML = rowHtml();
    const mr = top.querySelector('.fam-mealrow');
    if (mr) mr.after(row); else top.insertBefore(row, top.firstChild);
  }
  row.querySelectorAll('[data-plm]').forEach(b => { const on = (b.dataset.plm === 'plan') === planOn; if (b.classList.contains('on') !== on) b.classList.toggle('on', on); });
  const dates = row.querySelector('.pl-dates'), hint = row.querySelector('.pl-hint');
  if (dates.hidden === planOn) dates.hidden = !planOn;
  if (hint.hidden === planOn) hint.hidden = !planOn;
  dates.querySelectorAll('[data-pld]').forEach(b => { const on = addDays(+b.dataset.pld) === planDate; if (b.classList.contains('on') !== on) b.classList.toggle('on', on); });
  const inp = dates.querySelector('.pl-date');
  if (inp.min !== todayIso()) inp.min = todayIso();
  if (inp.value !== planDate) inp.value = planDate;
  if (dlg.classList.contains('plan-on') !== planOn) dlg.classList.toggle('plan-on', planOn);
  relabel(dlg);
}
let tmr = 0;
const sched = () => { if (tmr) return; tmr = setTimeout(() => { tmr = 0; try { ensureRow(); } catch (e) {} try { renderBlock(); } catch (e) {} }, 140); };
const own = n => !!(n && n.nodeType === 1 && n.closest && n.closest('#plan-block, .pl-mode, #pl-sheet, .pl-seg'));
new MutationObserver(ms => { if (ms.every(m => own(m.target) && Array.from(m.addedNodes).concat(Array.from(m.removedNodes)).every(x => x.nodeType !== 1 || own(x) || x.id === 'plan-block'))) return; sched(); }).observe(document.body, { childList: true, subtree: true });
document.addEventListener('close', e => { if (e.target && e.target.id === 'food-add-dialog') { planOn = false; planDate = addDays(1); sched(); } }, true);
document.addEventListener('click', e => {
  const m = e.target.closest && e.target.closest('[data-plm]');
  if (m) { planOn = m.dataset.plm === 'plan'; sched(); return; }
  const d = e.target.closest && e.target.closest('[data-pld]');
  if (d) { planDate = addDays(+d.dataset.pld); sched(); }
});
document.addEventListener('change', e => {
  if (e.target && e.target.classList && e.target.classList.contains('pl-date')) { const v = e.target.value; if (/^\d{4}-\d{2}-\d{2}$/.test(v) && v >= todayIso()) planDate = v; sched(); }
});

/* перехват «Добавить» в режиме планирования (только когда режим включён) */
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
window.addEventListener('click', e => {
  if (!planOn) return;
  const dlg = dlgEl();
  if (!dlg || !dlg.open) return;
  const t = e.target.closest && e.target.closest('[data-act="quick"], .fam-primary');
  if (!t || !dlg.contains(t)) return;
  if (t.matches('.fam-primary')) {
    if (!/^\s*(Добавить|Запланировать)/.test(t.textContent)) return;
    if (!dlg.querySelector('.fam-pname')) {
      e.preventDefault(); e.stopImmediatePropagation();
      say('Для плана выберите блюдо из каталога');
      return;
    }
  }
  e.preventDefault();
  e.stopImmediatePropagation();
  const it = grab(dlg, t);
  if (!it) { say('Не удалось прочитать блюдо. Выберите его из списка'); return; }
  const ttl = (dlg.querySelector('#fam-title') || {}).textContent || '';
  const m = (ttl.split('·')[1] || '').trim();
  const meal = MEALS.includes(m) ? m : mealNowSafe();
  const a = load();
  a.push(Object.assign({ id: 'pl' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: planDate, meal, done: false }, it));
  save(a);
  try { dlg.close(); } catch (er) {}
  say('Запланировано: ' + it.name + ' · ' + meal + ' · ' + label(planDate));
  sched();
}, true);

/* ---------- блок «Запланировано» в дневнике ---------- */
function itemsFor(D) {
  const td = todayIso(), min = addDays(-7);
  return load().filter(i => i.date === D || (D === td && !i.done && i.date < D && i.date >= min))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal)));
}
function renderBlock(force) {
  const picker = document.getElementById('meal-picker');
  let blk = document.getElementById('plan-block'), on = false;
  try { on = tab === 'diary' && !!S && !!S.profile; } catch (e) { on = false; }
  if (!picker || !on) { if (blk) blk.remove(); return; }
  const D = curDay(), td = todayIso();
  const items = itemsFor(D);
  const upcoming = load().filter(i => !i.done && i.date > td).length;
  const sig = D + '|' + items.map(i => i.id + (i.done ? '1' : '0')).join(',') + '|' + upcoming;
  const placed = !!blk && blk.isConnected && blk.parentNode === picker.parentNode;
  if (placed && blk.dataset.sig === sig && !force) return;
  if (!blk) { blk = document.createElement('section'); blk.id = 'plan-block'; blk.className = 'card'; }
  blk.dataset.sig = sig;
  const eaten = items.filter(i => i.done).reduce((s, i) => s + (i.k || 0), 0);
  const total = items.reduce((s, i) => s + (i.k || 0), 0);
  let h = '<div class="pl-h"><b>Запланировано · ' + E(label(D)) + '</b><button type="button" class="pl-link" data-pl="all">Все планы' + (upcoming ? ' (' + upcoming + ')' : '') + '</button></div>';
  h += items.map(i => '<div class="pl-row' + (i.done ? ' done' : '') + '"><button type="button" class="pl-chk" data-pl="toggle" data-id="' + E(i.id) + '" aria-label="Съедено" aria-pressed="' + !!i.done + '">✓</button><div class="pl-tx"><b>' + E(i.name) + '</b><small>' + E(i.meal) + (i.date !== D ? ' · ' + E(label(i.date)) : '') + ' · ' + (i.g || 0) + ' г · ' + (i.k || 0) + ' ккал</small></div><button type="button" class="pl-del" data-pl="del" data-id="' + E(i.id) + '" aria-label="Удалить из плана">×</button></div>').join('');
  if (items.length) h += '<div class="pl-sum">Съедено из плана: <b>' + eaten + '</b> из ' + total + ' ккал</div>';
  h += '<button type="button" class="pl-add" data-pl="new">＋ Запланировать еду</button>';
  blk.innerHTML = h;
  if (!placed) picker.after(blk);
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
}
function uneat(id) {
  const a = load(), it = a.find(x => x.id === id);
  if (!it || !it.done) return;
  try {
    if (it.eid) {
      const next = Object.assign({}, S, { entries: S.entries.filter(e => e.id !== it.eid) });
      localStorage.setItem('nt1', JSON.stringify(next));
      S = next;
    }
  } catch (e) { say('Не удалось снять отметку'); return; }
  it.done = false; delete it.eid;
  save(a);
  try { render(); } catch (e) {}
  say('Отметка снята, запись удалена из дневника');
}
function del(id) { save(load().filter(x => x.id !== id)); }
function refresh() {
  try { renderBlock(true); } catch (e) {}
  const s = document.getElementById('pl-sheet');
  if (s && s.open) paintSheet(s);
}

/* ---------- все планы ---------- */
function paintSheet(dlg) {
  const td = todayIso();
  const list = load().filter(i => !i.done && i.date >= td).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal)));
  let h = '<div class="pl-sh"><h3>План питания</h3><button type="button" class="pl-x" data-pl="close" aria-label="Закрыть">✕</button></div><div class="pl-sb">';
  if (!list.length) h += '<div class="pl-empty">Пока ничего не запланировано.<br>Нажмите «Запланировать» и выберите блюдо.</div>';
  let last = '';
  list.forEach(i => {
    if (i.date !== last) { last = i.date; h += '<div class="pl-d">' + E(label(i.date)) + (label(i.date) !== fmtD(i.date) ? ' · ' + E(fmtD(i.date)) : '') + '</div>'; }
    h += '<div class="pl-row"><div class="pl-tx"><b>' + E(i.name) + '</b><small>' + E(i.meal) + ' · ' + (i.g || 0) + ' г · ' + (i.k || 0) + ' ккал</small></div><button type="button" class="pl-del" data-pl="del" data-id="' + E(i.id) + '" aria-label="Удалить">×</button></div>';
  });
  h += '</div><div class="pl-foot"><button type="button" data-pl="new">＋ Запланировать еду</button></div>';
  dlg.innerHTML = h;
}
function openAll() {
  let dlg = document.getElementById('pl-sheet');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'pl-sheet';
    document.body.appendChild(dlg);
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }
  paintSheet(dlg);
  if (!dlg.open) dlg.showModal();
}
function openPlan() {
  const s = document.getElementById('pl-sheet');
  if (s && s.open) s.close();
  const d = curDay();
  planDate = d > todayIso() ? d : addDays(1);
  if (typeof window.foodOpenMealWindow === 'function') window.foodOpenMealWindow(mealNowSafe());
  planOn = true;
  [60, 250, 600].forEach(ms => setTimeout(sched, ms));
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-pl]');
  if (!b) return;
  const a = b.dataset.pl, id = b.dataset.id;
  if (a === 'toggle') { const it = load().find(x => x.id === id); if (it) { if (it.done) uneat(id); else eat(id); } refresh(); }
  else if (a === 'del') { del(id); refresh(); }
  else if (a === 'new') openPlan();
  else if (a === 'all') openAll();
  else if (a === 'close') { const s = document.getElementById('pl-sheet'); if (s && s.open) s.close(); }
});
sched();
window.FoodMealPlan = { load, eat, uneat, open: openAll };
})();
