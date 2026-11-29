/* Быстрое меню «+» и окно добавления еды: перестановка плиток, кнопка «Каталог продуктов», в окне добавления каталог первым слева, без кнопки «Поиск через ИИ» и открыт сразу. */
(() => {
'use strict';
if (window.__foodQuickMenu) return;
window.__foodQuickMenu = true;
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/></svg>';
const st = document.createElement('style');
st.id = 'food-quickmenu-style';
st.textContent = '.sqm .qm-catalog span.sqm-label{white-space:normal;line-height:1.15;font-size:12.5px}\n#food-add-dialog .fam-dock{grid-template-columns:repeat(4,1fr)!important}\n#food-add-dialog .fam-dock .fam-ib.ai{display:none!important}\n#food-add-dialog .fam-dock .fam-ib.catalog{order:-1}';
document.head.appendChild(st);

const has = (el, re) => re.test(el.textContent || '') || re.test(el.getAttribute('aria-label') || '');
function kindOf(el) {
  if (el.classList.contains('qm-catalog')) return 'catalog';
  if (el.querySelector('.sqm-water') || el.classList.contains('sqm-water')) return 'water';
  if (el.querySelector('.sqm-scanner') || el.classList.contains('sqm-scanner') || has(el, /Сканер/i)) return 'scanner';
  if (el.querySelector('.sqm-duo') || el.classList.contains('sqm-duo')) return 'duo';
  if (has(el, /Отч[её]т/i)) return 'reports';
  if (has(el, /Данные/i)) return 'data';
  return '';
}
const ORDER = { reports: 1, catalog: 2, water: 3, scanner: 4, duo: 5 };

function makeCatalog(src) {
  const c = src.cloneNode(true);
  [c, ...c.querySelectorAll('*')].forEach(n => {
    [...n.attributes].forEach(a => { if (a.name.startsWith('data-') || a.name === 'id' || a.name === 'href' || a.name === 'onclick') n.removeAttribute(a.name); });
  });
  c.classList.add('qm-catalog');
  c.style.display = '';
  c.setAttribute('aria-label', 'Каталог продуктов');
  const lab = c.querySelector('.sqm-label');
  if (lab) lab.textContent = 'Каталог продуктов';
  else c.textContent = 'Каталог продуктов';
  const ico = c.querySelector('.sqm-ico');
  if (ico) { const w = document.createElement('span'); w.innerHTML = ICON; const s = w.firstChild; s.setAttribute('class', ico.getAttribute('class') || 'sqm-ico'); ico.replaceWith(s); }
  return c;
}

function arrange() {
  document.querySelectorAll('.sqm .sqm-grid').forEach(grid => {
    const kids = [...grid.children];
    let dataEl = null;
    kids.forEach((el, i) => {
      const k = kindOf(el);
      if (k === 'data') dataEl = el;
      el.style.order = String(k in ORDER ? ORDER[k] : 10 + i);
    });
    if (dataEl) {
      dataEl.style.display = 'none';
      if (!grid.querySelector('.qm-catalog')) {
        const cat = makeCatalog(dataEl);
        cat.style.order = String(ORDER.catalog);
        dataEl.after(cat);
      }
    }
  });
}
let raf = 0;
const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { arrange(); } catch (e) {} }); };
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
schedule();

const mealNow = () => { const h = new Date().getHours(); return h < 11 ? 'Завтрак' : h < 16 ? 'Обед' : h < 21 ? 'Ужин' : 'Перекус'; };
function showCatalog(tries) {
  const dlg = document.getElementById('food-add-dialog');
  const btn = dlg && dlg.open && dlg.querySelector('.fam-dock .fam-ib.catalog');
  if (btn) { if (!btn.classList.contains('on')) btn.click(); return; }
  if (tries > 0) setTimeout(() => showCatalog(tries - 1), 60);
}
const prevOpen = window.foodOpenMealWindow;
if (typeof prevOpen === 'function') {
  window.foodOpenMealWindow = function () {
    const r = prevOpen.apply(this, arguments);
    showCatalog(8);
    return r;
  };
}
window.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.qm-catalog');
  if (!b) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  document.querySelector('.setup-menu-trigger.sqm-open')?.click();
  if (typeof window.foodOpenMealWindow === 'function') window.foodOpenMealWindow(mealNow());
}, true);
})();
