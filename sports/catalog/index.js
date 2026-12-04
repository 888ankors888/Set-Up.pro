(() => {
'use strict';
if (window.SportCatalog) return;
const base = (() => { try { return document.currentScript.src.replace(/[^/]*$/, ''); } catch (e) { return 'sports/catalog/'; } })();
const categories = [
  {id:'strength', label:'Силовые', file:'strength.js'},
  {id:'cardio', label:'Кардио', file:'cardio.js'},
  {id:'mobility', label:'Мобильность и йога', file:'mobility-yoga.js'},
  {id:'martial', label:'Единоборства', file:'martial-arts.js'},
  {id:'swimming', label:'Плавание', file:'swimming.js'},
  {id:'games', label:'Игровые виды', file:'team-games.js'},
  {id:'winter', label:'Зимние виды', file:'winter-sports.js'},
  {id:'dance', label:'Танцы и групповые занятия', file:'dance-group.js'},
  {id:'functional', label:'Функциональный тренинг', file:'functional.js'}
];
const strengthGroups = [
  {id:'chest', label:'Грудь'}, {id:'back', label:'Спина'}, {id:'traps', label:'Трапеции'},
  {id:'lower_back', label:'Поясница'}, {id:'shoulders', label:'Плечи'}, {id:'biceps', label:'Бицепс'},
  {id:'triceps', label:'Трицепс'}, {id:'forearms', label:'Предплечья'}, {id:'abs', label:'Пресс и корпус'},
  {id:'quads', label:'Квадрицепсы'}, {id:'hamstrings', label:'Бицепс бедра'}, {id:'glutes', label:'Ягодицы'},
  {id:'calves', label:'Икры'}
];
const filters = {
  equipment: [
    {id:'bodyweight', label:'Без инвентаря'}, {id:'dumbbell', label:'Гантели'}, {id:'barbell', label:'Штанга'},
    {id:'cable', label:'Блок / кроссовер'}, {id:'machine', label:'Тренажёр'}, {id:'pullup_bar', label:'Турник / брусья'},
    {id:'bench', label:'Скамья'}, {id:'band', label:'Резина / эспандер'}, {id:'kettlebell', label:'Гиря'},
    {id:'ab_wheel', label:'Ролик для пресса'}
  ],
  level: [
    {id:'beginner', label:'Начинающий'}, {id:'intermediate', label:'Средний'}, {id:'advanced', label:'Продвинутый'}
  ],
  place: [
    {id:'home', label:'Дом'}, {id:'gym', label:'Зал'}, {id:'outdoor', label:'Улица'}
  ],
  format: [
    {id:'basic', label:'Базовое (многосуставное)'}, {id:'isolation', label:'Изолирующее'},
    {id:'static', label:'Статика'}, {id:'explosive', label:'Динамика / взрывное'}
  ]
};
const registry = {};
const inSet = (sel, v) => !sel || !sel.length || sel.includes(v);
/* Упражнения, где нужен ОДИН из перечисленных снарядов (гантель ИЛИ гиря), а не все сразу. */
const ANY_OF = new Set(['Гоблет-присед', 'Приседания сумо с гантелью']);
/* Оборудование: упражнение подходит, если всё нужное для него оборудование выбрано.
   Упражнения без инвентаря показываются только при выбранном «Без инвентаря». */
const equipmentOk = (x, sel) => {
  if (!sel || !sel.length) return true;
  const need = (x.equipment || []).filter(e => e !== 'bodyweight');
  if (!need.length) return sel.includes('bodyweight');
  return (x.eqAny || ANY_OF.has(x.name)) ? need.some(e => sel.includes(e)) : need.every(e => sel.includes(e));
};
const api = {
  version: 1, base, categories, strengthGroups, filters,
  register(id, items, meta) { registry[id] = {items: Array.isArray(items) ? items : [], meta: meta || {}}; },
  items(id) { return (registry[id] || {items: []}).items; },
  meta(id) { return (registry[id] || {meta: {}}).meta; },
  counts() { const o = {}; categories.forEach(c => { o[c.id] = api.items(c.id).length; }); return o; },
  groupCounts() { const o = {}; strengthGroups.forEach(g => { o[g.id] = 0; }); api.items('strength').forEach(x => { o[x.group] = (o[x.group] || 0) + 1; }); return o; },
  query(id, f) {
    f = f || {};
    const text = String(f.text || '').trim().toLowerCase();
    return api.items(id).filter(x =>
      (!f.group || x.group === f.group) &&
      equipmentOk(x, f.equipment) &&
      inSet(f.level, x.level) &&
      (!f.place || !f.place.length || x.place.some(p => f.place.includes(p))) &&
      inSet(f.format, x.format) &&
      (!text || x.name.toLowerCase().includes(text)));
  },
  toLegacyLib() {
    return api.items('strength').map(x => ({n: x.name, m: x.legacy.m, w: x.w, r: x.r, rest: x.rest, tempo: x.tempo, e: x.legacy.e}));
  }
};
let resolveReady;
api.ready = new Promise(r => { resolveReady = r; });
window.SportCatalog = api;
let i = 0;
function next() {
  if (i >= categories.length) {
    resolveReady(api);
    try { window.dispatchEvent(new CustomEvent('sportcatalog:ready')); } catch (e) {}
    for (const name of ['sport-sections.js?v=1', 'sport-ai-bridge.js?v=1']) { try { const s = document.createElement('script'); s.src = new URL(name, document.baseURI).href; document.head.appendChild(s); } catch (e) {} }
    try { const s2 = document.createElement('script'); s2.src = base + '../sport-nonstrength-ui.js?v=1'; document.head.appendChild(s2); } catch (e) {}
    return;
  }
  const s = document.createElement('script');
  s.src = base + categories[i++].file + '?v=1';
  s.onload = s.onerror = next;
  document.head.appendChild(s);
}
next();
})();
