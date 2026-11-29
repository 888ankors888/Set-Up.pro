/* Красивый список категорий каталога: иконки, счётчики, перенос на несколько строк и кнопка «все категории». Текст кнопок не меняется. */
(() => {
'use strict';
if (window.__foodCategoriesUi) return;
window.__foodCategoriesUi = true;
const ICONS = {
  'Все': '✨', 'Избранное': '❤️', 'Горячее': '🍲', 'Завтраки': '🍳', 'Продукты': '🥦', 'Боулы': '🥗', 'Салаты': '🥬', 'Супы': '🍜',
  'Паста': '🍝', 'Бутерброды': '🥪', 'Выпечка': '🥐', 'Десерты': '🍰', 'Напитки': '🥤', 'Перекусы': '🍎',
  'Закуски': '🧀', 'Гарниры': '🍚', 'Азия': '🍣', 'Индийская': '🍛', 'Мексиканская': '🌮', 'Греческая': '🫒',
  'Ближний Восток': '🧆', 'Фастфуд': '🍔', 'Эстонская': '🥔', 'Русская': '🥟', 'Европейская': '🍕',
  'Азербайджанская': '🥘', 'Грузинская': '🫓', 'Узбекская': '🍚', 'Белок': '🥩', 'Углеводы': '🌾',
  'Жиры': '🥑', 'Лёгкое': '🥒', 'Другое': '📦', 'Мясо': '🥩', 'Рыба': '🐟', 'Молочные': '🥛', 'Овощи': '🥕',
  'Фрукты': '🍌', 'Крупы': '🌾', 'Сладкое': '🍬', 'Орехи': '🥜'
};
const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').trim();

const css = document.createElement('style');
css.id = 'food-categories-ui-style';
css.textContent = `
#food-add-dialog .fam-cats{display:flex;flex-wrap:wrap;gap:8px;overflow:hidden;max-height:90px;padding:2px 0 0;margin-bottom:6px;transition:max-height .35s cubic-bezier(.22,1.15,.36,1)}
#food-add-dialog .fam-cats.fc-open{max-height:720px}
#food-add-dialog .fam-cats .fam-chip{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 13px 0 11px;border-radius:14px;font-size:12.5px;font-weight:700;letter-spacing:.01em;background:linear-gradient(160deg,#143a30,#0e261f)!important;border:1px solid rgba(178,232,207,.16)!important;color:#bcd3c9;box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 6px 14px -8px rgba(0,0,0,.6);transition:transform .16s,border-color .16s,background .16s,color .16s,box-shadow .16s}
#food-add-dialog .fam-cats .fam-chip[data-ic]::before{content:attr(data-ic);font-size:15px;line-height:1}
#food-add-dialog .fam-cats .fam-chip[data-n]::after{content:attr(data-n);min-width:20px;height:18px;padding:0 6px;border-radius:999px;background:rgba(198,248,92,.14);color:#c6f85c;font-size:10.5px;font-weight:800;line-height:18px;text-align:center}
#food-add-dialog .fam-cats .fam-chip:hover{transform:translateY(-1px);color:#eef7f2;border-color:rgba(198,248,92,.45)!important}
#food-add-dialog .fam-cats .fam-chip:active{transform:scale(.95)}
#food-add-dialog .fam-cats .fam-chip.on{background:linear-gradient(160deg,#d6ff7a,#b5ec3f)!important;border-color:#c6f85c!important;color:#0a1914;box-shadow:0 0 0 2px rgba(198,248,92,.18),0 10px 22px -8px rgba(198,248,92,.65)}
#food-add-dialog .fam-cats .fam-chip.on::after{background:rgba(10,25,20,.16);color:#0a1914}
#food-add-dialog .fc-more{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:34px;margin:0 0 8px;border-radius:12px;background:rgba(198,248,92,.07)!important;border:1px dashed rgba(198,248,92,.3)!important;color:#c6f85c;font-size:12px;font-weight:700;cursor:pointer}
#food-add-dialog .fc-more:active{transform:scale(.98)}
#food-add-dialog .fc-more i{display:inline-block;font-style:normal;transition:transform .25s}
#food-add-dialog .fc-more.fc-open i{transform:rotate(180deg)}
@media(prefers-reduced-motion:reduce){#food-add-dialog .fam-cats,#food-add-dialog .fam-cats .fam-chip,#food-add-dialog .fc-more i{transition:none}}
`;
document.head.appendChild(css);

function counts() {
  const m = {};
  let arr = [];
  try { arr = typeof FD !== 'undefined' && Array.isArray(FD) ? FD : []; } catch (e) { arr = []; }
  for (const f of arr) { const c = f && (f.cat || f.category || f.t); if (typeof c === 'string') { const k = norm(c); m[k] = (m[k] || 0) + 1; } }
  return m;
}

function decorate() {
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg) return;
  const bar = dlg.querySelector('.fam-cats');
  if (!bar) return;
  const cnt = counts();
  bar.querySelectorAll('.fam-chip').forEach(ch => {
    const name = ch.textContent.trim();
    ch.setAttribute('data-ic', ICONS[name] || '🍽️');
    const n = cnt[norm(name)];
    if (n > 0) ch.setAttribute('data-n', n > 999 ? '999+' : String(n)); else ch.removeAttribute('data-n');
  });
  let more = bar.nextElementSibling;
  if (!more || !more.classList.contains('fc-more')) {
    more = document.createElement('button');
    more.type = 'button';
    more.className = 'fc-more';
    more.innerHTML = '<span>Все категории</span><i>▾</i>';
    more.addEventListener('click', e => {
      e.stopPropagation();
      const open = bar.classList.toggle('fc-open');
      more.classList.toggle('fc-open', open);
      more.firstChild.textContent = open ? 'Свернуть' : 'Все категории';
    });
    bar.after(more);
  }
  const wide = bar.scrollHeight > 96 || bar.classList.contains('fc-open');
  more.style.display = wide ? '' : 'none';
}

let raf = 0;
const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { decorate(); } catch (e) {} }); };
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
schedule();
})();
