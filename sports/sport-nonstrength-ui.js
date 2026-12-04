/* Set-Up.pro: экран каталога «Кардио» и «Мобильность и йога» внутри окна «Добавить тренировку».
   Не меняет sport-hub.js: после отрисовки хабом заменяет абзац-заглушку на кнопку настроек, виды и карточки
   (оформление карточек как у силовых упражнений). Также ставит «Программы» перед «Упражнениями»
   в меню добавления. Список фильтруется по ответам спортивной анкеты. По «＋» занятие
   записывается в журнал тренировок (nt1.workouts.entries). */
(() => {
'use strict';
if (window.__sportNsUi) return;
window.__sportNsUi = true;
const CATS = {cardio: true, mobility: true};
const KIND_OF = {run: 'run', walk: 'walk', bike: 'bike'};
const KIND_LBL = {run: 'Бег', walk: 'Ходьба', bike: 'Велосипед', other: 'Другое', mobility: 'Мобильность'};
const INT = {low: 'лёгкая', mid: 'средняя', high: 'высокая'};
const COL = {cardio: '#ff9f43', mobility: '#4fd1c5'};
const LV_CUM = {novice: ['beginner'], middle: ['beginner', 'intermediate'], advanced: []};
const STYLE_G = {stretch: 'stretch', yoga: 'yoga', pilates: 'pilates', joint: 'joints', recovery: 'recovery'};
const INT_FMT = {calm: 'basic', interval: 'explosive'};
const GEAR_ICON = "<svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' aria-hidden='true'><path d='M4 7h10M18 7h2M4 17h2M10 17h10'/><circle cx='16' cy='7' r='2'/><circle cx='8' cy='17' r='2'/></svg>";
const PLUS_ICON = "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' aria-hidden='true'><path d='M12 5v14M5 12h14'/></svg>";
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const arr = v => Array.isArray(v) ? v : [];
const pad = n => String(n).padStart(2, '0');
const grp = {cardio: 'all', mobility: 'all'};
const toast2 = t => { try { toast(t); } catch (e) {} };

function curDate() {
  let d = '';
  try { d = day; } catch (e) {}
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d))) { const t = new Date(); d = t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); }
  return d;
}

/* «Программы» должны стоять перед «Упражнениями» */
function swapTabs() {
  const root = document.querySelector('.sh-adds');
  if (!root) return;
  const bs = [...root.querySelectorAll('button')];
  const prog = bs.find(b => b.dataset.act === 'apanel' && b.dataset.v === 'prog') || bs.find(b => b.textContent.trim() === 'Программы');
  const lib = bs.find(b => b.dataset.act === 'apanel' && b.dataset.v === 'lib') || bs.find(b => b.textContent.trim() === 'Упражнения');
  if (!prog || !lib || prog.parentElement !== lib.parentElement) return;
  if (lib.compareDocumentPosition(prog) & Node.DOCUMENT_POSITION_FOLLOWING) lib.parentElement.insertBefore(prog, lib);
}

/* ответы анкеты → какие тренировки показывать */
function visible(cat) {
  const C = window.SportCatalog, p = window.SetUpSportProfile, items = C.items(cat);
  if (!p) return items;
  const a = p.normalize(p.stored());
  const lv = LV_CUM[p.levelOf(a, cat)] || [];
  const pl = [...new Set(arr(a.places).map(x => x.startsWith('home') ? 'home' : x === 'outdoor' ? 'outdoor' : 'gym'))];
  const kinds = cat === 'cardio' ? arr(a.cardio_kind).filter(k => k !== 'unknown') : [];
  const styles = cat === 'mobility' ? arr(a.mobility_style).filter(k => k !== 'unknown').map(s => STYLE_G[s] || s) : [];
  const inten = cat === 'cardio' ? arr(a.cardio_intensity) : [];
  const fm = inten.length && !inten.includes('mixed') ? inten.map(i => INT_FMT[i]).filter(Boolean) : [];
  return items.filter(x => x.free || (
    (!lv.length || lv.includes(x.level)) &&
    (!pl.length || (x.place || []).some(q => pl.includes(q))) &&
    (!kinds.length || kinds.includes(x.group)) &&
    (!styles.length || styles.includes(x.group)) &&
    (!fm.length || fm.includes(x.format))));
}

/* карточка как у силовых: пунктирная рамка, цветная точка, название, маленькая подпись, круг справа */
function card(x, col, grLabel) {
  const sub = (grLabel ? `<span style='color:${col};font-weight:700'>${esc(grLabel)}</span> · ` : '') + esc((x.free ? 'любое время' : x.min + ' мин') + (INT[x.intensity] ? ' · ' + INT[x.intensity] : ''));
  return `<div class='sh-item' style='border:1px dashed rgba(255,255,255,.18);border-left:1px dashed rgba(255,255,255,.18);border-radius:14px;background:transparent;align-items:center;gap:10px;padding:6px 10px'>` +
    `<button type='button' data-ns-add='${esc(x.id)}' style='flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-align:left;padding:2px 0'>` +
    `<span style='flex:none;width:10px;height:10px;border-radius:50%;background:${col}'></span>` +
    `<span style='flex:1;min-width:0'>${esc(x.name)}<br><span class='sh-mu' style='font-size:12px'>${sub}</span></span></button>` +
    `<button type='button' data-ns-add='${esc(x.id)}' aria-label='Добавить' title='Добавить' style='flex:none;width:28px;height:28px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:transparent;color:rgba(255,255,255,.75);display:inline-flex;align-items:center;justify-content:center;padding:0'>${PLUS_ICON}</button></div>`;
}

function parts(cat) {
  const C = window.SportCatalog;
  const m = C.meta(cat) || {}, groups = m.groupLabels || [], col = COL[cat];
  const vis = visible(cat), present = new Set(vis.map(x => x.group));
  const gs = groups.filter(x => present.has(x.id));
  if (grp[cat] !== 'all' && !present.has(grp[cat])) grp[cat] = 'all';
  const g = grp[cat], gl = Object.fromEntries(groups.map(x => [x.id, x]));
  const items = vis.filter(x => g === 'all' || x.group === g);
  const chips = [{id: 'all', label: 'Все', icon: ''}].concat(gs).map(x => `<button type='button' class='sh-chip${x.id === g ? ' on' : ''}' data-ns-g='${esc(x.id)}' style='flex:none'>${esc((x.icon ? x.icon + ' ' : '') + x.label)}</button>`).join('');
  const cards = items.map(x => card(x, col, gl[x.group] && g === 'all' && !x.free ? gl[x.group].label : '')).join('');
  return {chips, list: cards || `<p class='sh-mu' style='margin-top:10px'>По вашим ответам в анкете подходящих тренировок нет. Измените фильтры в настройках.</p>`};
}

function fill(box) {
  const p = parts(box.dataset.cat);
  const ch = box.querySelector('#ns-chips'), li = box.querySelector('#ns-list');
  if (ch) ch.innerHTML = p.chips;
  if (li) li.innerHTML = p.list;
}

function mount() {
  swapTabs();
  const on = document.querySelector('button[data-act="catset"].on');
  if (!on) return;
  const cat = on.dataset.v;
  if (!CATS[cat]) return;
  const rest = document.querySelector('[data-arest]');
  if (!rest) return;
  const old = rest.querySelector('#ns-box');
  if (old && old.dataset.cat === cat) return;
  if (old) old.remove();
  const last = rest.lastElementChild;
  if (!last || last.tagName !== 'P') return;
  const box = document.createElement('div');
  box.id = 'ns-box';
  box.dataset.cat = cat;
  box.innerHTML = `<div id='ns-top' style='display:flex;align-items:stretch;gap:6px;margin:10px 0 8px'><button type='button' class='sh-chip' data-ss-gear title='Фильтры' aria-label='Фильтры' style='flex:none;align-self:stretch;display:inline-flex;align-items:center;justify-content:center;padding:0 9px;line-height:0'>${GEAR_ICON}</button><div id='ns-chips' class='sh-chips' style='flex:1;min-width:0;margin:0;flex-wrap:nowrap;overflow-x:auto'></div></div><div id='ns-list'></div>`;
  last.replaceWith(box);
  fill(box);
  try { if (window.__sportSectionsRender) window.__sportSectionsRender(); } catch (e) {}
}

function save(e) {
  const raw = localStorage.getItem('nt1');
  if (!raw) throw new Error('Сначала заполните профиль');
  const st = JSON.parse(raw), W = window.FoodWorkoutsStore;
  if (!st.workouts || typeof st.workouts !== 'object') st.workouts = W && W.empty ? JSON.parse(JSON.stringify(W.empty)) : {version: 1, plansByDate: {}, entries: []};
  if (!Array.isArray(st.workouts.entries)) st.workouts.entries = [];
  st.workouts.entries.push(e);
  if (W && W.validate) W.validate(st.workouts);
  localStorage.setItem('nt1', JSON.stringify(st));
  try { S.workouts = st.workouts; } catch (x) {}
}

function openDlg(cat, id) {
  const it = window.SportCatalog.items(cat).find(x => x.id === id);
  if (!it) return;
  const free = !!it.free, cardio = cat === 'cardio';
  let d = document.getElementById('ns-dlg');
  if (d) d.remove();
  d = document.createElement('dialog');
  d.id = 'ns-dlg';
  d.style.cssText = 'max-width:420px;width:92vw;border-radius:18px;padding:18px;background:#0f2b1e;color:#e8f5ee;border:1px solid rgba(120,200,150,.35)';
  const inp = 'width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:inherit;font:inherit';
  const lab = 'display:block;margin-top:10px;font-size:13px;opacity:.85';
  d.innerHTML = `<form method='dialog'><h3 style='margin:0 0 4px'>${esc(it.name)}</h3>` +
    `<p style='margin:0 0 8px;font-size:12.5px;opacity:.75'>${esc(it.desc || '')}</p>` +
    (free && cardio ? `<label style='${lab}'>Вид<select id='ns-kind' style='${inp}'><option value='run'>Бег</option><option value='walk'>Ходьба</option><option value='bike'>Велосипед</option><option value='other'>Другое (скакалка, эллипс, гребля)</option></select></label>` : '') +
    (free ? `<label style='${lab}'>Название<input id='ns-name' maxlength='120' placeholder='Например, кросс в парке' style='${inp}'></label>` : '') +
    `<label style='${lab}'>Время, минут<input id='ns-min' type='number' inputmode='numeric' min='1' max='1440' value='${it.min || 30}' style='${inp}'></label>` +
    (cardio ? `<label style='${lab}'>Дистанция, км (по желанию)<input id='ns-dist' type='number' inputmode='decimal' min='0' max='10000' step='0.1' style='${inp}'></label><label style='${lab}'>Средний пульс (по желанию)<input id='ns-pulse' type='number' inputmode='numeric' min='30' max='240' style='${inp}'></label>` : '') +
    `<label style='${lab}'>Заметка<textarea id='ns-note' rows='2' maxlength='500' style='${inp}'></textarea></label>` +
    `<p id='ns-err' role='alert' style='color:#ff6b6b;font-size:13px;margin:8px 0 0'></p>` +
    `<div style='display:flex;gap:8px;margin-top:12px'><button type='button' class='sh-btn ghost' data-ns-cancel style='flex:1'>Отмена</button><button type='button' class='sh-btn' data-ns-ok style='flex:1'>Добавить</button></div></form>`;
  document.body.appendChild(d);
  const q = s => d.querySelector(s), err = t => { q('#ns-err').textContent = t; };
  q('[data-ns-cancel]').onclick = () => d.close();
  q('[data-ns-ok]').onclick = () => {
    try {
      const minutes = Math.round(Number(q('#ns-min').value));
      if (!Number.isFinite(minutes) || minutes < 1 || minutes > 1440) return err('Укажите время от 1 до 1440 минут');
      const kind = cardio ? (free ? q('#ns-kind').value : (KIND_OF[it.group] || 'other')) : 'mobility';
      let dist = null;
      if (cardio && q('#ns-dist').value !== '') { dist = Number(q('#ns-dist').value); if (!Number.isFinite(dist) || dist < 0 || dist > 10000) return err('Дистанция указана неверно'); }
      const pulse = cardio ? q('#ns-pulse').value : '';
      const typed = free ? q('#ns-name').value.trim() : '';
      const name = free ? (typed || (cardio ? 'Свободная тренировка: ' + KIND_LBL[kind] : 'Свободная тренировка: мобильность')) : it.name;
      const notes = [pulse ? 'Средний пульс: ' + pulse : '', q('#ns-note').value.trim()].filter(Boolean).join('. ').slice(0, 2000);
      const entry = {id: 'ns-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: curDate(), kind, name: name.slice(0, 160), minutes, distance: dist, sets: null, reps: null, weight: null, muscleGroup: null, exerciseId: null, notes};
      save(entry);
      d.close();
      toast2('Добавлено: ' + entry.name + ' · ' + minutes + ' мин');
      const x = document.querySelector('.sh-modal [data-act="mclose"]');
      if (x) x.click();
      try { window.dispatchEvent(new Event('setupdatechange')); } catch (e) {}
    } catch (e) { err(e && e.message ? e.message : 'Не удалось сохранить'); }
  };
  d.showModal();
}

document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-ns-g],[data-ns-add]');
  if (!t) return;
  ev.preventDefault();
  ev.stopPropagation();
  const box = t.closest('#ns-box');
  if (!box) return;
  const cat = box.dataset.cat;
  if (t.hasAttribute('data-ns-g')) { grp[cat] = t.dataset.nsG; fill(box); return; }
  openDlg(cat, t.dataset.nsAdd);
}, true);

window.addEventListener('sportprofile:changed', () => {
  const box = document.getElementById('ns-box');
  if (box) { try { fill(box); } catch (e) {} }
});

let timer = 0;
const mo = new MutationObserver(() => {
  clearTimeout(timer);
  timer = setTimeout(() => { mo.disconnect(); try { mount(); } catch (e) {} finally { mo.observe(document.body, {childList: true, subtree: true}); } }, 60);
});
mo.observe(document.body, {childList: true, subtree: true});
try { mount(); } catch (e) {}
})();
