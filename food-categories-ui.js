/* Категории каталога: одна строка со свайпом влево/вправо (движение 1:1 за пальцем), иконки, счётчики и логичный порядок. Текст кнопок не меняется. */
(() => {
'use strict';
if (window.__foodCategoriesUi) return;
window.__foodCategoriesUi = true;
const ICONS = {
  'Все': '✨', 'Горячее': '🍲', 'Завтраки': '🍳', 'Продукты': '🥦', 'Боулы': '🥗', 'Салаты': '🥬', 'Супы': '🍜',
  'Паста': '🍝', 'Бутерброды': '🥪', 'Выпечка': '🥐', 'Десерты': '🍰', 'Напитки': '🥤', 'Перекусы': '🍎',
  'Закуски': '🧀', 'Гарниры': '🍚', 'Азия': '🍣', 'Индийская': '🍛', 'Мексиканская': '🌮', 'Греческая': '🫒',
  'Ближний Восток': '🧆', 'Фастфуд': '🍔', 'Эстонская': '🥔', 'Русская': '🥟', 'Европейская': '🍕',
  'Азербайджанская': '🥘', 'Грузинская': '🫓', 'Узбекская': '🍚', 'Белок': '🥩', 'Углеводы': '🌾',
  'Жиры': '🥑', 'Лёгкое': '🥒', 'Другое': '📦', 'Мясо': '🥩', 'Рыба': '🐟', 'Молочные': '🥛', 'Овощи': '🥕',
  'Фрукты': '🍌', 'Крупы': '🌾', 'Сладкое': '🍬', 'Орехи': '🥜'
};
/* Порядок: Продукты, Напитки, затем блюда по приёмам пищи и типам до Десертов, далее кухни и подгруппы продуктов */
const ORDER = [
  'Все',
  'Продукты', 'Напитки', 'Завтраки', 'Супы', 'Горячее', 'Гарниры', 'Паста', 'Боулы', 'Салаты',
  'Бутерброды', 'Закуски', 'Перекусы', 'Выпечка', 'Десерты',
  'Русская', 'Европейская', 'Азербайджанская', 'Грузинская', 'Узбекская', 'Эстонская',
  'Азия', 'Индийская', 'Мексиканская', 'Греческая', 'Ближний Восток', 'Фастфуд',
  'Мясо', 'Рыба', 'Молочные', 'Овощи', 'Фрукты', 'Крупы', 'Орехи', 'Сладкое',
  'Другое'
];
/* Эти группы убраны: их записи переносятся в «Продукты» (еда) или «Другое» (блюда) */
const DROP = { 'белок': 1, 'углеводы': 1, 'легкое': 1, 'жиры': 1 };
const RANK = {};
ORDER.forEach((n, i) => { RANK[n] = i; });
const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').trim();

function regroup() {
  let arr = [];
  try { arr = typeof FD !== 'undefined' && Array.isArray(FD) ? FD : []; } catch (e) { arr = []; }
  for (const f of arr) {
    if (!f) continue;
    const c = f.cat;
    if (typeof c === 'string' && DROP[norm(c)]) f.cat = f.kd === 'dish' ? 'Другое' : 'Продукты';
  }
}
document.addEventListener('food-catalog-ready', () => { try { regroup(); } catch (e) {} });

const css = document.createElement('style');
css.id = 'food-categories-ui-style';
css.textContent = `
#food-add-dialog .fam-cats{display:flex;flex-wrap:nowrap;gap:8px;overflow-x:auto;overflow-y:hidden;max-height:none;padding:4px 14px 10px;margin:0 -14px 4px;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;touch-action:pan-x;scrollbar-width:none;cursor:grab;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 14px,#000 calc(100% - 22px),transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 14px,#000 calc(100% - 22px),transparent 100%)}
#food-add-dialog .fam-cats::-webkit-scrollbar{display:none}
#food-add-dialog .fam-cats.fc-drag{cursor:grabbing}
#food-add-dialog .fam-cats.fc-drag .fam-chip{pointer-events:none}
#food-add-dialog .fam-cats .fam-chip{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 13px 0 11px;border-radius:14px;font-size:12.5px;font-weight:700;letter-spacing:.01em;white-space:nowrap;background:linear-gradient(160deg,#143a30,#0e261f)!important;border:1px solid rgba(178,232,207,.16)!important;color:#bcd3c9;box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 6px 14px -8px rgba(0,0,0,.6);transition:transform .16s,border-color .16s,background .16s,color .16s,box-shadow .16s}
#food-add-dialog .fam-cats .fam-chip[data-hide]{display:none}
#food-add-dialog .fam-cats .fam-chip[data-ic]::before{content:attr(data-ic);font-size:15px;line-height:1}
#food-add-dialog .fam-cats .fam-chip[data-n]::after{content:attr(data-n);min-width:20px;height:18px;padding:0 6px;border-radius:999px;background:rgba(198,248,92,.14);color:#c6f85c;font-size:10.5px;font-weight:800;line-height:18px;text-align:center}
#food-add-dialog .fam-cats .fam-chip:active{transform:scale(.95)}
#food-add-dialog .fam-cats .fam-chip.on{background:linear-gradient(160deg,#d6ff7a,#b5ec3f)!important;border-color:#c6f85c!important;color:#0a1914;box-shadow:0 0 0 2px rgba(198,248,92,.18),0 10px 22px -8px rgba(198,248,92,.65)}
#food-add-dialog .fam-cats .fam-chip.on::after{background:rgba(10,25,20,.16);color:#0a1914}
#food-add-dialog .fc-more{display:none!important}
@media(hover:hover){#food-add-dialog .fam-cats .fam-chip:hover{color:#eef7f2;border-color:rgba(198,248,92,.45)!important}}
@media(prefers-reduced-motion:reduce){#food-add-dialog .fam-cats .fam-chip{transition:none}}
`;
document.head.appendChild(css);

function counts() {
  const m = {};
  let arr = [];
  try { arr = typeof FD !== 'undefined' && Array.isArray(FD) ? FD : []; } catch (e) { arr = []; }
  for (const f of arr) { const c = f && (f.cat || f.category || f.t); if (typeof c === 'string') { const k = norm(c); m[k] = (m[k] || 0) + 1; } }
  return m;
}

function enableMouseDrag(bar) {
  if (bar.__fcDrag) return;
  bar.__fcDrag = true;
  let down = false, sx = 0, sl = 0, moved = false;
  bar.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = bar.scrollLeft; });
  window.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (!moved && Math.abs(dx) > 4) { moved = true; bar.classList.add('fc-drag'); }
    if (moved) bar.scrollLeft = sl - dx;
  });
  const up = () => { if (!down) return; down = false; setTimeout(() => bar.classList.remove('fc-drag'), 0); };
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}

let lastActive = '';
function decorate() {
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg) return;
  const bar = dlg.querySelector('.fam-cats');
  if (!bar) return;
  regroup();
  const cnt = counts();
  let active = null;
  bar.querySelectorAll('.fam-chip').forEach((ch, idx) => {
    const name = ch.textContent.trim();
    if (name === 'Избранное' || DROP[norm(name)]) { ch.setAttribute('data-hide', '1'); return; }
    ch.setAttribute('data-ic', ICONS[name] || '🍽️');
    ch.style.order = String(name in RANK ? RANK[name] : 100 + idx);
    const n = cnt[norm(name)];
    if (n > 0) ch.setAttribute('data-n', n > 999 ? '999+' : String(n)); else ch.removeAttribute('data-n');
    if (ch.classList.contains('on')) active = ch;
  });
  dlg.querySelectorAll('.fc-more').forEach(b => b.remove());
  enableMouseDrag(bar);
  const key = active ? active.textContent.trim() : '';
  if (active && key !== lastActive) {
    lastActive = key;
    const left = active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2;
    bar.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }
}

let raf = 0;
const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { decorate(); } catch (e) {} }); };
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
schedule();
})();
