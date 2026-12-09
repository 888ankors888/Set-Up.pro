/* Meal buttons (Завтрак / Обед / Ужин / Перекус) above the search field of the add-food window */
(() => {
'use strict';
if (!document.getElementById('food-admin-js')) { const s = document.createElement('script'); s.id = 'food-admin-js'; s.src = 'food-admin.js?v=1'; document.head.appendChild(s); }
if (!document.getElementById('food-plan-js')) { const s = document.createElement('script'); s.id = 'food-plan-js'; s.src = 'food-plan.js?v=2'; document.head.appendChild(s); }
if (!document.getElementById('food-plan-gift-js')) { const s = document.createElement('script'); s.id = 'food-plan-gift-js'; s.src = 'food-plan-gift.js?v=4'; document.head.appendChild(s); }
if (!document.getElementById('food-referral-js')) { const s = document.createElement('script'); s.id = 'food-referral-js'; s.src = 'food-referral.js?v=2'; document.head.appendChild(s); }
if (!document.getElementById('food-referral-ui-js')) { const s = document.createElement('script'); s.id = 'food-referral-ui-js'; s.src = 'food-referral-ui.js?v=1'; document.head.appendChild(s); }
if (!document.getElementById('food-plan-ui-js')) { const s = document.createElement('script'); s.id = 'food-plan-ui-js'; s.src = 'food-plan-ui.js?v=4'; document.head.appendChild(s); }
if (!document.getElementById('food-account-js')) { const s = document.createElement('script'); s.id = 'food-account-js'; s.src = 'food-account.js?v=2'; document.head.appendChild(s); }
if (!document.getElementById('food-trim-js')) { const s = document.createElement('script'); s.id = 'food-trim-js'; s.src = 'food-trim.js?v=2'; document.head.appendChild(s); }
if (!document.getElementById('food-persist-js')) { const s = document.createElement('script'); s.id = 'food-persist-js'; s.src = 'food-persist.js?v=3'; s.async = false; document.head.appendChild(s); }
if (!document.getElementById('food-catalog-loader-js')) { const s = document.createElement('script'); s.id = 'food-catalog-loader-js'; s.src = 'food-catalog-loader.js?v=1'; document.head.appendChild(s); }
if (!document.getElementById('food-categories-ui-js')) { const s = document.createElement('script'); s.id = 'food-categories-ui-js'; s.src = 'food-categories-ui.js?v=2'; document.head.appendChild(s); }
if (!document.getElementById('food-marquee-js')) { const s = document.createElement('script'); s.id = 'food-marquee-js'; s.src = 'food-marquee.js?v=1'; document.head.appendChild(s); }
/* Рецепт: грузим food-recipe-ui.js с экспортом window.__frOpenRecipe (нужен плану питания для окна рецепта из дневника). При любой ошибке — обычная загрузка. */
if (!document.getElementById('food-recipe-ui-js')) {
  const put = (code) => { if (document.getElementById('food-recipe-ui-js')) return; const s = document.createElement('script'); s.id = 'food-recipe-ui-js'; if (code != null) s.textContent = code; else s.src = 'food-recipe-ui.js?v=2'; document.head.appendChild(s); };
  fetch('food-recipe-ui.js?v=2').then(r => { if (!r.ok) throw new Error('http'); return r.text(); }).then(t => { const i = t.lastIndexOf('})();'); put(i > 0 ? t.slice(0, i) + 'window.__frOpenRecipe = openRecipe;\n' + t.slice(i) : t); }).catch(() => put(null));
}
if (!document.getElementById('food-ui-polish-js')) { const s = document.createElement('script'); s.id = 'food-ui-polish-js'; s.src = 'food-ui-polish.js?v=3'; document.head.appendChild(s); }
if (!document.getElementById('food-delivery-js')) { const s = document.createElement('script'); s.id = 'food-delivery-js'; s.src = 'food-delivery.js?v=1'; document.head.appendChild(s); }
if (!document.getElementById('food-grocery-js')) { const s = document.createElement('script'); s.id = 'food-grocery-js'; s.src = 'food-grocery.js?v=1'; document.head.appendChild(s); }
if (!document.getElementById('food-video-js')) { const s = document.createElement('script'); s.id = 'food-video-js'; s.src = 'food-video.js?v=1'; document.head.appendChild(s); }
if (!document.getElementById('food-quickmenu-js')) { const s = document.createElement('script'); s.id = 'food-quickmenu-js'; s.src = 'food-quickmenu.js?v=2'; document.head.appendChild(s); }
if (!document.getElementById('food-voice-js')) { const s = document.createElement('script'); s.id = 'food-voice-js'; s.src = 'food-voice.js?v=1'; document.head.appendChild(s); }
/* Поднимает окно над экранной клавиатурой, чтобы был виден список найденных блюд */
(() => {
  const vv = window.visualViewport;
  if (!vv) return;
  const fit = () => {
    const d = document.getElementById('food-add-dialog');
    if (!d || !d.open) return;
    const kb = window.innerHeight - vv.height > 120;
    if (!kb) { d.style.top = ''; d.style.margin = ''; d.style.bottom = ''; return; }
    d.style.position = 'fixed';
    d.style.left = '0';
    d.style.right = '0';
    d.style.bottom = 'auto';
    d.style.margin = '0 auto';
    d.style.top = (vv.offsetTop + 8) + 'px';
    d.style.maxHeight = Math.max(260, vv.height - 16) + 'px';
  };
  vv.addEventListener('resize', fit);
  vv.addEventListener('scroll', fit);
  document.addEventListener('focusin', e => { if (e.target && e.target.id === 'fam-input') { setTimeout(fit, 60); setTimeout(fit, 350); } });
})();
const MEALS = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];
const base = window.foodOpenMealWindow;
if (typeof base !== 'function') return;

const nowMeal = () => { const h = new Date().getHours(); return h < 11 ? MEALS[0] : h < 16 ? MEALS[1] : h < 21 ? MEALS[2] : MEALS[3]; };
let selected = nowMeal();

/* Приём пищи определяется автоматически по времени; сменить можно нажатием на слово в заголовке «Добавить · Ужин».
   Строка кнопок приёма пищи скрыта (она остаётся в DOM как переключатель для заголовка). Кнопки способов добавления
   (каталог, фото, штрихкод, избранное, ИИ) стоят над строкой поиска и уменьшены; строка поиска ниже по высоте. */
const style = document.createElement('style');
style.id = 'food-add-meals-style';
style.textContent = `
#food-add-dialog .fam-mealrow{display:none!important}
#food-add-dialog .fam-top{display:flex;flex-direction:column}
#food-add-dialog .fam-top .fam-dock{order:-1;margin:0 0 8px;gap:6px}
#food-add-dialog .fam-dock .fam-ib{height:34px;min-height:34px;border-radius:12px}
#food-add-dialog .fam-dock .fam-ib svg{width:17px;height:17px}
#food-add-dialog .fam-dock .fam-ib.catalog{order:1}
#food-add-dialog .fam-dock .fam-ib.photo{order:2}
#food-add-dialog .fam-dock .fam-ib.barcode{order:3}
#food-add-dialog .fam-dock .fam-ib.fav{order:4}
#food-add-dialog .fam-dock .fam-ib.ai{order:5}
#food-add-dialog .fam-dock .fam-badge-n{top:-6px;right:-4px;min-width:16px;height:16px;font-size:9.5px}
#food-add-dialog .fam-search{height:38px;border-radius:12px;padding:0 10px 0 12px;gap:8px}
#food-add-dialog .fam-search svg{width:16px;height:16px}
#food-add-dialog .fam-mealpick{display:inline;padding:0 1px;margin:0;font:inherit;color:#c6f85c!important;background:none!important;border:0!important;border-bottom:1.5px dashed rgba(198,248,92,.65)!important;border-radius:0!important;cursor:pointer;-webkit-tap-highlight-color:transparent}
#food-add-dialog .fam-mealmenu{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#food-add-dialog .fam-mealmenu button{min-height:30px;padding:0 12px;border-radius:999px;background:#112d25!important;border:1px solid rgba(178,232,207,.16)!important;color:#98b5aa;font-size:12px;font-weight:600}
#food-add-dialog .fam-mealmenu button.is-now{background:rgba(198,248,92,.12)!important;border-color:#c6f85c!important;color:#c6f85c}
#food-add-dialog .fam-mealmenu button.is-active{background:#c6f85c!important;border-color:#c6f85c!important;color:#000!important;font-weight:800}
#food-add-dialog .fs-count{margin:0 4px 6px;font-size:12px;font-weight:600;color:#98b5aa;font-variant-numeric:tabular-nums;text-align:right}
#food-add-dialog .fam-work{padding-left:8px!important;padding-right:8px!important}
#food-add-dialog .fam-work .fam-cats{margin-left:-8px;margin-right:-8px;padding-left:8px;padding-right:8px}
#food-add-dialog .fam-cats:not(.fs-row){gap:6px}
#food-add-dialog .fam-cats:not(.fs-row) .fam-chip{min-height:30px;padding:0 10px 0 9px;gap:4px;font-size:11.5px;border-radius:11px}
#food-add-dialog .fam-cats:not(.fs-row) .fam-chip[data-ic]::before{font-size:14px}
#food-add-dialog .fam-cats:not(.fs-row) .fam-chip[data-n]::after{min-width:17px;height:16px;padding:0 5px;font-size:9.5px;line-height:16px}
#food-add-dialog .fam-cats.fs-row{gap:6px;padding-top:2px;padding-bottom:8px}
#food-add-dialog .fam-cats.fs-row .fam-chip{min-height:28px;padding:0 9px 0 8px;gap:4px;font-size:11.5px;border-radius:10px}
#food-add-dialog .fam-cats.fs-row .fam-chip[data-ic]::before{font-size:13px}
#food-add-dialog .fam-cats.fs-row .fam-chip[data-n]::after{min-width:17px;height:16px;padding:0 5px;font-size:9.5px;line-height:16px}
#food-add-dialog .fam-cats .fam-chip.fs-ico{font-size:0!important;gap:0!important;padding:0 10px!important;min-width:34px;justify-content:center}
#food-add-dialog .fam-cats .fam-chip.fs-ico::before{font-size:16px!important}
#food-add-dialog .fam-cats .fam-chip.fs-ico::after{display:none!important}
#food-add-dialog .fam-cats.fs-row .fam-chip.fs-ico{min-width:32px;padding:0 8px!important}
#food-add-dialog .fs-ico{font-size:0!important;gap:0!important;padding:0 9px!important;min-width:32px;justify-content:center;align-items:center}
#food-add-dialog .fs-ico[data-ic]::before{content:attr(data-ic);font-size:16px!important;line-height:1}
#food-add-dialog .fs-ico::after{display:none!important}
#food-add-dialog .fs-compact{gap:6px}
#food-add-dialog .fs-compact>*{min-height:28px!important;padding-top:0!important;padding-bottom:0!important;font-size:11.5px;border-radius:10px}
#food-add-dialog .fs-compact>.fs-ico{font-size:0!important}
#food-add-dialog .fam-work.fs-cat{display:flex;flex-direction:column;overflow:hidden!important}
#food-add-dialog .fam-work.fs-cat>*{flex:none}
#food-add-dialog .fam-work.fs-cat>.fam-list{flex:0 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
@keyframes famIn2{from{opacity:0}to{opacity:1}}
#food-add-dialog[open]{animation:famIn2 .16s ease-out!important}
#food-add-dialog .fam-in{animation:none!important}
#food-add-dialog .fam-work,#food-add-dialog .fam-list{touch-action:pan-y}
html body #food-add-dialog .fam-cats,html body #food-add-dialog .fam-cats.fs-row{touch-action:pan-x pan-y;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch}
`;
document.head.appendChild(style);

function sync(row) {
  row.querySelectorAll('button').forEach(b => {
    const m = b.dataset.meal;
    b.classList.toggle('is-active', m === selected);
    b.setAttribute('aria-pressed', String(m === selected));
  });
}

function decorate() {
  const dlg = document.getElementById('food-add-dialog');
  const top = dlg && dlg.querySelector('.fam-top');
  if (!top) return;
  let row = top.querySelector('.fam-mealrow');
  if (!row) {
    row = document.createElement('div');
    row.className = 'fam-mealrow';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Приём пищи');
    row.innerHTML = MEALS.map(m => '<button type="button" data-meal="' + m + '">' + m + '</button>').join('');
    row.addEventListener('click', e => {
      const b = e.target.closest('button[data-meal]');
      if (!b || b.dataset.meal === selected) return;
      const input = dlg.querySelector('#fam-input');
      const q = input ? input.value : '';
      selected = b.dataset.meal;
      base(selected);
      const again = dlg.querySelector('#fam-input');
      if (again && q) {
        again.value = q;
        again.dispatchEvent(new Event('input', { bubbles: true }));
      }
      sync(row);
    });
    top.insertBefore(row, top.firstChild);
  }
  sync(row);
}

/* Слово с приёмом пищи в заголовке становится кнопкой */
function decorateTitle() {
  const dlg = document.getElementById('food-add-dialog');
  const t = dlg && dlg.querySelector('#fam-title');
  if (!t || t.querySelector('.fam-mealpick')) return;
  const m = /^Добавить · (.+)$/.exec(t.textContent);
  if (!m) return;
  t.textContent = '';
  t.appendChild(document.createTextNode('Добавить · '));
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'fam-mealpick';
  b.setAttribute('aria-haspopup', 'true');
  b.title = 'Сменить приём пищи';
  b.textContent = m[1];
  t.appendChild(b);
}
/* Старый второй уровень групп в «Продукты» («Все группы», «Мясо и птица» и т.д.) дублирует новую строку из food-categories-ui.js (.fs-row) — скрываем его */
const OLDG = ['Все группы', 'Мясо и птица', 'Рыба и морепродукты', 'Яйца и молочное', 'Крупы и гарниры', 'Хлеб и выпечка', 'Фрукты и ягоды', 'Орехи и масла', 'Соусы и приправы'];
const ownText = el => Array.from(el.childNodes).filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').trim();
function hideOldGroups() {
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg) return;
  const bar = dlg.querySelector('.fam-cats:not(.fs-row)');
  dlg.querySelectorAll('button,[role="button"],.fam-chip,[data-act]').forEach(el => {
    if (el.closest('.fs-row') || el.closest('.fam-mealmenu') || el.closest('.fam-dock')) return;
    if (!OLDG.includes(ownText(el))) return;
    const c = el.parentElement;
    if (c && c !== bar && !c.contains(bar) && !c.closest('.fs-row') && c.id !== 'food-add-dialog') c.style.display = 'none';
    else el.style.display = 'none';
  });
}
/* Кнопки «Все» (первая строка), «Все группы» (вторая) и «Все кухни» / «Любая кухня» (🌍) — только иконкой; названия остальных кухонь не трогаем */
const CUIS = ['Любая кухня', 'Все кухни'];
const CIC = { 'Любая кухня': '🌍', 'Все кухни': '🌍' };
function iconAll() {
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg) return;
  dlg.querySelectorAll('.fam-cats .fam-chip').forEach(ch => {
    const isAll = ch.classList.contains('fs-all') || (!ch.closest('.fs-row') && ownText(ch) === 'Все');
    if (!isAll) return;
    if (!ch.classList.contains('fs-ico')) {
      ch.classList.add('fs-ico');
      ch.setAttribute('aria-label', ch.classList.contains('fs-all') ? 'Все группы' : 'Все');
      ch.title = ch.getAttribute('aria-label');
    }
  });
  dlg.querySelectorAll('button,[role="button"],.fam-chip,[data-act],[data-cuisine]').forEach(el => {
    if (el.classList.contains('fs-ico')) return;
    if (el.closest('.fam-dock') || el.closest('.fam-mealmenu')) return;
    const t = ownText(el);
    if (!CUIS.includes(t)) return;
    el.classList.add('fs-ico');
    el.setAttribute('data-ic', CIC[t]);
    el.setAttribute('aria-label', t);
    el.title = t;
    if (el.parentElement && el.parentElement.id !== 'food-add-dialog') el.parentElement.classList.add('fs-compact');
  });
}
/* На сенсорных экранах поле поиска в открытом окне не должно держать фокус (экранная клавиатура перехватывает прокрутку): снимаем фокус при открытии и при касании списка или рядов категорий */
const coarse = () => !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches);
new MutationObserver(() => {
  const d = document.getElementById('food-add-dialog');
  if (!d) return;
  if (!d.open) { d.__famBl = false; return; }
  if (d.__famBl) return;
  d.__famBl = true;
  if (!coarse()) return;
  [60, 350, 900].forEach(ms => setTimeout(() => {
    const i = d.querySelector('#fam-input');
    if (d.open && i && document.activeElement === i && !i.value) i.blur();
  }, ms));
}).observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true, childList: true });
document.addEventListener('touchstart', e => {
  const a = document.activeElement;
  if (!a || a.id !== 'fam-input') return;
  const t = e.target;
  if (t && t.closest && t.closest('#food-add-dialog .fam-work,#food-add-dialog .fam-cats')) a.blur();
}, { passive: true, capture: true });
/* Ряд первого уровня не двигается при любом нажатии на кнопку каталога (категория, кухня, группа): в течение 1,2 с после нажатия держим прежнюю прокрутку, автоцентрирование из food-categories-ui.js гасим */
let keep = null, keepT = 0;
const mainBar = () => document.querySelector('#food-add-dialog .fam-cats:not(.fs-row)');
function keepBar() {
  if (!keep || Date.now() > keep.until) return;
  const bar = mainBar();
  if (bar && Math.abs(bar.scrollLeft - keep.left) > 1) bar.scrollLeft = keep.left;
}
document.addEventListener('click', e => {
  const c = e.target && e.target.closest ? e.target.closest('#food-add-dialog .fam-chip') : null;
  if (!c) return;
  const b = mainBar();
  if (!b) return;
  keep = { left: b.scrollLeft, until: Date.now() + 1200 };
  clearInterval(keepT);
  keepT = setInterval(() => { if (!keep || Date.now() > keep.until) { clearInterval(keepT); return; } keepBar(); }, 40);
}, true);
/* Вторая строка (группы продуктов): при выборе подгруппы («Ветчина») ряд остаётся на месте; при выборе группы поведение прежнее (группа закрепляется слева) */
let keep2 = null, keep2T = 0;
const subRow = () => document.querySelector('#food-add-dialog .fs-row');
function keepSub() {
  if (!keep2 || Date.now() > keep2.until) return;
  const r = subRow();
  if (r && Math.abs(r.scrollLeft - keep2.left) > 1) r.scrollLeft = keep2.left;
}
document.addEventListener('click', e => {
  const c = e.target && e.target.closest ? e.target.closest('#food-add-dialog .fs-row .fs-sub') : null;
  if (!c) return;
  const r = subRow();
  if (!r) return;
  keep2 = { left: r.scrollLeft, until: Date.now() + 1000 };
  clearInterval(keep2T);
  keep2T = setInterval(() => { if (!keep2 || Date.now() > keep2.until) { clearInterval(keep2T); return; } keepSub(); }, 30);
}, true);
/* Ряд кухонь и любые другие горизонтальные ряды кнопок (кроме первого ряда и ряда групп продуктов): при нажатии на кнопку («Европейская») запоминаем прокрутку и 1,2 с её держим */
let keep3 = null, keep3T = 0;
function scrollers() {
  const d = document.getElementById('food-add-dialog');
  if (!d) return [];
  const mb = mainBar();
  const set = new Set();
  d.querySelectorAll('button').forEach(b => {
    if (b.closest('.fam-list') || b.closest('.fam-dock') || b.closest('.fam-head') || b.closest('.fam-mealmenu')) return;
    const p = b.parentElement;
    if (p && p !== d) set.add(p);
  });
  return Array.from(set).filter(el => {
    if (el === mb || el.classList.contains('fs-row') || el.classList.contains('fam-work') || el.classList.contains('fam-list')) return false;
    const ox = getComputedStyle(el).overflowX;
    return ox === 'auto' || ox === 'scroll';
  });
}
function keepAll() {
  if (!keep3 || Date.now() > keep3.until) return;
  const cur = scrollers();
  if (cur.length !== keep3.vals.length) return;
  cur.forEach((el, i) => { if (Math.abs(el.scrollLeft - keep3.vals[i]) > 1) el.scrollLeft = keep3.vals[i]; });
}
document.addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('#food-add-dialog button') : null;
  if (!b || b.closest('.fam-list') || b.closest('.fam-dock') || b.closest('.fam-head') || b.closest('.fam-mealmenu')) return;
  keep3 = { vals: scrollers().map(el => el.scrollLeft), until: Date.now() + 1200 };
  clearInterval(keep3T);
  keep3T = setInterval(() => { if (!keep3 || Date.now() > keep3.until) { clearInterval(keep3T); return; } keepAll(); }, 40);
}, true);
const origScrollTo = Element.prototype.scrollTo;
Element.prototype.scrollTo = function () {
  if (keep && Date.now() < keep.until && this.classList && this.classList.contains('fam-cats') && !this.classList.contains('fs-row') && this.closest && this.closest('#food-add-dialog')) {
    return origScrollTo.call(this, { left: keep.left, top: 0, behavior: 'auto' });
  }
  if (keep2 && Date.now() < keep2.until && this.classList && this.classList.contains('fs-row') && this.closest && this.closest('#food-add-dialog')) {
    return origScrollTo.call(this, { left: keep2.left, top: 0, behavior: 'auto' });
  }
  if (keep3 && Date.now() < keep3.until && this.closest && this.closest('#food-add-dialog')) {
    const i = scrollers().indexOf(this);
    if (i >= 0 && keep3.vals[i] != null) return origScrollTo.call(this, { left: keep3.vals[i], top: 0, behavior: 'auto' });
  }
  return origScrollTo.apply(this, arguments);
};
const origSIV = Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView = function () {
  if (keep3 && Date.now() < keep3.until && this.closest && this.closest('#food-add-dialog .fam-cats, #food-add-dialog .fs-compact')) return;
  return origSIV.apply(this, arguments);
};
/* Ряд кухонь («Любая кухня» …) скрыт, пока выбрано «Все»; появляется после выбора категории первого уровня */
function gateSecond() {
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg) return;
  const bar = dlg.querySelector('.fam-cats:not(.fs-row)');
  const act = bar && bar.querySelector('.fam-chip.on');
  const isAll = !!bar && (!act || ownText(act) === 'Все');
  dlg.querySelectorAll('.fs-compact').forEach(r => {
    if (r === bar || r.contains(bar) || r.classList.contains('fs-row')) return;
    r.style.display = isAll ? 'none' : '';
  });
}
/* Каталог: убираем кнопку «Назад» (вместе со старой строкой с количеством) и показываем количество позиций справа, непосредственно над списком (под всеми рядами кнопок). В каталоге кнопки закреплены, прокручивается только список (класс fs-cat на .fam-work). */
const plural = n => { const a = n % 100, b = n % 10; return (a > 10 && a < 15) ? 'позиций' : b === 1 ? 'позиция' : (b > 1 && b < 5) ? 'позиции' : 'позиций'; };
function catalogTweaks() {
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg) return;
  const bar = dlg.querySelector('.fam-cats:not(.fs-row)');
  const work = dlg.querySelector('.fam-work');
  let cnt = dlg.querySelector('.fs-count');
  if (!bar) { if (cnt) cnt.remove(); if (work) work.classList.remove('fs-cat'); return; }
  let total = null;
  const lab = dlg.querySelector('.fam-label');
  if (lab) { const m = /(\d[\d\s]*)/.exec(lab.textContent); if (m) total = parseInt(m[1].replace(/\s/g, ''), 10); }
  dlg.querySelectorAll('.fam-back,[data-act="back"]').forEach(b => { const sub = b.closest('.fam-sub'); (sub || b).style.display = 'none'; });
  const rows = dlg.querySelectorAll('.fam-row[data-key]');
  const hid = dlg.querySelectorAll('.fam-row[data-fs-h]').length;
  const first = rows[0];
  const list = first ? (first.closest('.fam-list') || first.parentElement) : null;
  if (work) work.classList.toggle('fs-cat', !!(list && list.classList.contains('fam-list') && list.parentElement === work));
  let n = total;
  if (hid > 0) n = rows.length - hid;
  if (n == null && rows.length) n = rows.length;
  if (n == null) { if (cnt) cnt.style.display = 'none'; return; }
  if (!cnt) { cnt = document.createElement('div'); cnt.className = 'fs-count'; }
  if (list && list !== bar && !list.contains(bar)) {
    if (cnt.nextElementSibling !== list) list.insertAdjacentElement('beforebegin', cnt);
  } else {
    const anchor = bar.nextElementSibling && bar.nextElementSibling.classList.contains('fs-row') ? bar.nextElementSibling : bar;
    if (cnt.previousElementSibling !== anchor) anchor.insertAdjacentElement('afterend', cnt);
  }
  const txt = n + ' ' + plural(n);
  if (cnt.textContent !== txt) cnt.textContent = txt;
  cnt.style.display = '';
}
let rafT = 0;
const schedT = () => { if (rafT) return; rafT = requestAnimationFrame(() => { rafT = 0; try { keepBar(); keepSub(); keepAll(); decorateTitle(); hideOldGroups(); iconAll(); gateSecond(); catalogTweaks(); } catch (e) {} }); };
new MutationObserver(schedT).observe(document.body, { childList: true, subtree: true });

function closeMenu() { document.querySelectorAll('#food-add-dialog .fam-mealmenu').forEach(x => x.remove()); }
document.addEventListener('click', e => {
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg || !e.target.closest) return;
  const pick = e.target.closest('.fam-mealpick');
  const opt = e.target.closest('.fam-mealmenu button[data-meal]');
  if (opt) {
    e.preventDefault();
    const row = dlg.querySelector('.fam-mealrow') || (decorate(), dlg.querySelector('.fam-mealrow'));
    const b = row && row.querySelector('button[data-meal="' + opt.dataset.meal + '"]');
    closeMenu();
    if (b) b.click();
    return;
  }
  if (pick) {
    e.preventDefault();
    if (dlg.querySelector('.fam-mealmenu')) { closeMenu(); return; }
    const menu = document.createElement('div');
    menu.className = 'fam-mealmenu';
    const now = nowMeal();
    menu.innerHTML = MEALS.map(m => '<button type="button" data-meal="' + m + '" class="' + (m === selected ? 'is-active' : (m === now ? 'is-now' : '')) + '">' + m + '</button>').join('');
    pick.closest('#fam-title').parentNode.appendChild(menu);
    return;
  }
  if (dlg.querySelector('.fam-mealmenu') && !e.target.closest('.fam-mealmenu')) closeMenu();
});

window.foodOpenMealWindow = function (meal) {
  selected = MEALS.includes(meal) ? meal : nowMeal();
  base(selected);
  decorate();
  schedT();
};
})();
