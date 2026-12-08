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
if (!document.getElementById('food-catalog-extra-js')) { const s = document.createElement('script'); s.id = 'food-catalog-extra-js'; s.src = 'food-catalog-extra.js?v=1'; document.head.appendChild(s); }
if (!document.getElementById('food-catalog-cuisines-js')) { const s = document.createElement('script'); s.id = 'food-catalog-cuisines-js'; s.src = 'food-catalog-cuisines.js?v=1'; document.head.appendChild(s); }
if (!document.getElementById('food-catalog-uzbek-js')) { const s = document.createElement('script'); s.id = 'food-catalog-uzbek-js'; s.src = 'food-catalog-uzbek.js?v=1'; document.head.appendChild(s); }
if (!document.getElementById('food-categories-ui-js')) { const s = document.createElement('script'); s.id = 'food-categories-ui-js'; s.src = 'food-categories-ui.js?v=2'; document.head.appendChild(s); }
if (!document.getElementById('food-marquee-js')) { const s = document.createElement('script'); s.id = 'food-marquee-js'; s.src = 'food-marquee.js?v=1'; document.head.appendChild(s); }
/* Рецепт: грузим food-recipe-ui.js с экспортом window.__frOpenRecipe (нужен плану питания для окна рецепта из дневника). При любой ошибке — обычная загрузка. */
if (!document.getElementById('food-recipe-ui-js')) {
  const put = (code) => { if (document.getElementById('food-recipe-ui-js')) return; const s = document.createElement('script'); s.id = 'food-recipe-ui-js'; if (code != null) s.textContent = code; else s.src = 'food-recipe-ui.js?v=1'; document.head.appendChild(s); };
  fetch('food-recipe-ui.js?v=1').then(r => { if (!r.ok) throw new Error('http'); return r.text(); }).then(t => { const i = t.lastIndexOf('})();'); put(i > 0 ? t.slice(0, i) + 'window.__frOpenRecipe = openRecipe;\n' + t.slice(i) : t); }).catch(() => put(null));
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
let selected = MEALS[0];

const style = document.createElement('style');
style.id = 'food-add-meals-style';
style.textContent = `
#food-add-dialog .fam-mealrow{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 10px}
#food-add-dialog .fam-mealrow button{min-height:40px;padding:0 4px;border-radius:12px;background:#112d25!important;border:1px solid rgba(178,232,207,.16)!important;color:#98b5aa;font-size:12.5px;font-weight:600;text-align:center;transition:background .18s,border-color .18s,color .18s,box-shadow .18s,transform .18s}
#food-add-dialog .fam-mealrow button:hover{color:#eef7f2;border-color:rgba(198,248,92,.4)!important}
#food-add-dialog .fam-mealrow button:active{transform:scale(.95)}
#food-add-dialog .fam-mealrow button.is-now{background:rgba(198,248,92,.12)!important;border-color:#c6f85c!important;color:#c6f85c;font-weight:700;box-shadow:0 0 16px -5px rgba(198,248,92,.55)}
#food-add-dialog .fam-mealrow button.is-active{background:#c6f85c!important;border-color:#c6f85c!important;color:#000!important;font-weight:800;box-shadow:0 0 18px -4px rgba(198,248,92,.6)}
`;
document.head.appendChild(style);

function sync(row) {
  const now = nowMeal();
  row.querySelectorAll('button').forEach(b => {
    const m = b.dataset.meal;
    b.classList.toggle('is-active', m === selected);
    b.classList.toggle('is-now', m === now && m !== selected);
    b.setAttribute('aria-pressed', String(m === selected));
    b.title = m === now ? 'Подходит по времени' : '';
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

window.foodOpenMealWindow = function (meal) {
  if (MEALS.includes(meal)) selected = meal;
  base(meal);
  decorate();
};
})();
