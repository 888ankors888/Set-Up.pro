/* Быстрое меню «+» и окно добавления еды: перестановка плиток, кнопка «Каталог продуктов», круглая кнопка «Чат» вместо счётчика воды (в правом нижнем углу),
   «Завтрак», «Обед» и «Ужин» в одном ряду; в окне добавления каталог первым слева, без кнопки «Поиск через ИИ» и открыт сразу. */
(() => {
'use strict';
if (window.__foodQuickMenu) return;
window.__foodQuickMenu = true;
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/></svg>';
const CHAT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><path d="M8 10h8"/><path d="M8 13h5"/></svg>';
const st = document.createElement('style');
st.id = 'food-quickmenu-style';
st.textContent = [
  '.sqm .qm-catalog span.sqm-label{white-space:normal;line-height:1.15;font-size:12.5px}',
  '#food-add-dialog .fam-dock{grid-template-columns:repeat(4,1fr)!important}',
  '#food-add-dialog .fam-dock .fam-ib.ai{display:none!important}',
  '#food-add-dialog .fam-dock .fam-ib.catalog{order:-1}',
  '.sqm .qm-chat{grid-column:1 / -1;justify-self:end;width:52px;height:52px;min-width:0;padding:0!important;border-radius:50%!important;display:flex;align-items:center;justify-content:center}',
  '.sqm .qm-chat .sqm-label{display:none!important}',
  '.sqm .qm-chat .sqm-ico,.sqm .qm-chat svg{width:24px;height:24px;margin:0}',
  '.sqm .qm-meals{grid-column:1 / -1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:center}',
  '.sqm .qm-meals>*{width:100%;min-width:0;margin:0;justify-content:center;padding-left:6px!important;padding-right:6px!important;gap:4px}',
  '.sqm .qm-meals .sqm-ico{display:none}',
  '.sqm .qm-meals span.sqm-label,.sqm .qm-meals>*{font-size:12.5px;overflow:hidden;text-overflow:ellipsis}'
].join('\n');
document.head.appendChild(st);

const has = (el, re) => re.test(el.textContent || '') || re.test(el.getAttribute('aria-label') || '');
function kindOf(el) {
  if (el.classList.contains('qm-catalog')) return 'catalog';
  if (el.classList.contains('qm-chat')) return 'chat';
  if (el.classList.contains('qm-meals')) return 'meals';
  if (el.querySelector('.sqm-water') || el.classList.contains('sqm-water')) return 'water';
  if (el.querySelector('.sqm-scanner') || el.classList.contains('sqm-scanner') || has(el, /Сканер/i)) return 'scanner';
  if (el.querySelector('.sqm-duo') || el.classList.contains('sqm-duo')) return 'duo';
  if (has(el, /Отч[её]т/i)) return 'reports';
  if (has(el, /Данные/i)) return 'data';
  return '';
}
const ORDER = { reports: 1, catalog: 2, meals: 3, water: 3, scanner: 4, duo: 5, chat: 99 };

function swapIcon(c, svgHtml) {
  const ico = c.querySelector('.sqm-ico');
  if (ico) { const w = document.createElement('span'); w.innerHTML = svgHtml; const s = w.firstChild; s.setAttribute('class', ico.getAttribute('class') || 'sqm-ico'); ico.replaceWith(s); }
}
function cleanClone(src) {
  const c = src.cloneNode(true);
  [c, ...c.querySelectorAll('*')].forEach(n => {
    [...n.attributes].forEach(a => { if (a.name.startsWith('data-') || a.name === 'id' || a.name === 'href' || a.name === 'onclick') n.removeAttribute(a.name); });
  });
  c.style.display = '';
  return c;
}
function setLabel(c, text) {
  c.setAttribute('aria-label', text);
  const lab = c.querySelector('.sqm-label');
  if (lab) lab.textContent = text; else c.textContent = text;
}
function makeCatalog(src) {
  const c = cleanClone(src);
  c.classList.add('qm-catalog');
  setLabel(c, 'Каталог продуктов');
  swapIcon(c, ICON);
  return c;
}
function makeChat(catalogEl) {
  const c = cleanClone(catalogEl);
  c.classList.remove('qm-catalog');
  c.classList.add('qm-chat');
  setLabel(c, 'Чат');
  const old = c.querySelector('svg');
  if (old) { const w = document.createElement('span'); w.innerHTML = CHAT_ICON; const s = w.firstChild; s.setAttribute('class', old.getAttribute('class') || 'sqm-ico'); old.replaceWith(s); }
  return c;
}

const MEAL_RE = /^\s*(завтрак|обед|ужин)/i;
const MEAL_IDX = t => { t = t.toLowerCase(); return t.indexOf('зав') === 0 ? 0 : t.indexOf('обе') === 0 ? 1 : 2; };
function mealTiles(grid) {
  return [...grid.querySelectorAll('.sqm-tile, button, [role="button"]')].filter(el => {
    if (el.closest('.qm-chat, .qm-catalog')) return false;
    if (el.querySelector('.sqm-tile, button, [role="button"]')) return false;
    const t = ((el.textContent || '').trim()) || (el.getAttribute('aria-label') || '');
    return MEAL_RE.test(t);
  });
}
function groupMeals(grid) {
  const tiles = mealTiles(grid);
  if (tiles.length < 2) return;
  let row = grid.querySelector(':scope > .qm-meals');
  if (!row) { row = document.createElement('div'); row.className = 'qm-meals'; grid.appendChild(row); }
  tiles.sort((a, b) => MEAL_IDX(((a.textContent || '').trim()) || a.getAttribute('aria-label') || '') - MEAL_IDX(((b.textContent || '').trim()) || b.getAttribute('aria-label') || ''));
  tiles.forEach((t, i) => {
    if (t.parentElement !== row || row.children[i] !== t) row.insertBefore(t, row.children[i] || null);
  });
}

function arrange() {
  document.querySelectorAll('.sqm .sqm-grid').forEach(grid => {
    groupMeals(grid);
    const kids = [...grid.children];
    let dataEl = null, waterEl = null;
    kids.forEach((el, i) => {
      const k = kindOf(el);
      if (k === 'data') dataEl = el;
      if (k === 'water') waterEl = el;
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
    if (waterEl) {
      waterEl.style.display = 'none';
      const cat = grid.querySelector('.qm-catalog');
      if (cat && !grid.querySelector('.qm-chat')) {
        const chat = makeChat(cat);
        chat.style.order = String(ORDER.chat);
        grid.appendChild(chat);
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
  const c = e.target.closest && e.target.closest('.qm-chat');
  if (!c) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  document.querySelector('.setup-menu-trigger.sqm-open')?.click();
  const t = document.querySelector('#nav .setup-chat-trigger');
  if (t) { window.__openChatNow = true; try { t.click(); } finally { window.__openChatNow = false; } }
}, true);
window.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.qm-catalog');
  if (!b) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  document.querySelector('.setup-menu-trigger.sqm-open')?.click();
  if (typeof window.foodOpenMealWindow === 'function') window.foodOpenMealWindow(mealNow());
}, true);
})();
