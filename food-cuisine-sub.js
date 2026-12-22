/* Подкухни в каталоге: под строкой кухонь (Азия, Европейская) появляется вторая строка чипов (японская, итальянская и т.д.). Данные: поле cx2 у блюд и справочник FoodCatalogMeta.cuisinesSub / cuisineParents (файл cuisine-detail.json). Модуль только дополняет окно каталога и не меняет food-add-modal.js. */
(() => {
'use strict';
if (window.__foodCuisineSub) return;
window.__foodCuisineSub = true;
const IC = { japanese: '🍣', chinese: '🥡', korean: '🍲', thai: '🍜', vietnamese: '🍜', pan_asian: '🥢', italian: '🍝', french: '🥐', spanish: '🥘', german: '🥨', central_eastern: '🥟', british: '🫖', nordic: '🐟', european: '🍕' };
const sel = { key: '', v: '' };
function foodsArr() { try { return typeof FD !== 'undefined' && Array.isArray(FD) ? FD : []; } catch (e) { return []; } }
const css = document.createElement('style');
css.id = 'food-cuisine-sub-style';
css.textContent = `
#food-add-dialog .fam-cats.cx2-row{margin-top:-4px}
#food-add-dialog .fam-cats.cx2-row .fam-chip.cx2-chip{background:linear-gradient(160deg,#17507f,#0d2f4d)!important;border-color:rgba(96,176,255,.45)!important;color:#d7ecff}
#food-add-dialog .fam-cats.cx2-row .fam-chip.cx2-chip.on{background:linear-gradient(160deg,#6cbcff,#2f8ae6)!important;border-color:#8fceff!important;color:#06182a}
#food-add-dialog .fam-cats.cx2-row .fam-chip.cx2-chip[data-ic]::before{content:attr(data-ic);font-size:15px;line-height:1;margin-right:6px}
#food-add-dialog .fam-cats.cx2-row .fam-chip.cx2-chip[data-n]::after{content:attr(data-n);margin-left:6px;min-width:20px;height:18px;padding:0 6px;border-radius:999px;background:rgba(120,190,255,.18);color:#9fd2ff;font-size:10.5px;font-weight:800;line-height:18px;text-align:center}
#food-add-dialog .fam-cats.cx2-row .fam-chip.cx2-chip.on[data-n]::after{background:rgba(6,24,42,.2);color:#06182a}
`;
document.head.appendChild(css);

function decorate() {
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg || !dlg.open) return;
  const old = dlg.querySelector('.cx2-row');
  const cxOn = dlg.querySelector('.fam-chip.on[data-act="cx"]');
  const meta = window.FoodCatalogMeta;
  const catOn = dlg.querySelector('.fam-chip.on[data-act="cat"]');
  const cat = catOn ? catOn.dataset.cat : 'Все';
  if (!cxOn || !cxOn.dataset.v || !meta || !meta.cuisineParents || cat === 'Избранное') {
    if (old) old.remove();
    sel.key = ''; sel.v = '';
    return;
  }
  const cx = cxOn.dataset.v;
  const key = cx + '|' + cat;
  if (sel.key !== key) { sel.key = key; sel.v = ''; }
  const par = meta.cuisineParents, names = meta.cuisinesSub || {};
  const all = foodsArr(), cnt = {}, byName = new Map();
  all.forEach(f => {
    if (!f || !f.n) return;
    byName.set(f.n, f);
    if (f.cx !== cx || !f.cx2 || par[f.cx2] !== cx) return;
    if (cat !== 'Все' && f.cat !== cat) return;
    cnt[f.cx2] = (cnt[f.cx2] || 0) + 1;
  });
  const keys = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
  if (keys.length < 2) { if (old) old.remove(); sel.v = ''; return; }
  if (sel.v && !cnt[sel.v]) sel.v = '';
  const want = [['', 'Все', 0]].concat(keys.map(k => [k, k === cx ? 'Общая' : (names[k] || k), cnt[k]]));
  const sig = key + '|' + sel.v + '|' + JSON.stringify(want);
  const cxRow = cxOn.closest('.fam-cats');
  if (!cxRow) return;
  let row = old;
  if (!row || row.__sig !== sig || row.previousElementSibling !== cxRow) {
    if (row) row.remove();
    row = document.createElement('div');
    row.className = 'fam-cats cx2-row';
    want.forEach(w => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fam-chip cx2-chip' + (w[0] === sel.v ? ' on' : '');
      b.textContent = w[1];
      b.dataset.v = w[0];
      if (w[0] && IC[w[0]]) b.setAttribute('data-ic', IC[w[0]]);
      if (w[2] > 0) b.setAttribute('data-n', String(w[2]));
      row.appendChild(b);
    });
    row.__sig = sig;
    cxRow.insertAdjacentElement('afterend', row);
  }
  const lab = dlg.querySelector('.fam-label');
  const rows = dlg.querySelectorAll('.fam-list .fam-row[data-key]');
  let shown = 0;
  rows.forEach(r => {
    const f = byName.get(r.dataset.key);
    const hide = !!sel.v && (!f || f.cx2 !== sel.v);
    r.style.display = hide ? 'none' : '';
    if (!hide) shown++;
  });
  if (lab && (sel.v || lab.__cx2)) {
    const txt = shown + ' позиций';
    if (lab.textContent !== txt) lab.textContent = txt;
    lab.__cx2 = !!sel.v;
  }
}
let raf = 0;
const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { decorate(); } catch (e) {} }); };
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
document.addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('.cx2-chip') : null;
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  const v = b.dataset.v || '';
  sel.v = v === sel.v ? '' : v;
  schedule();
}, true);
document.addEventListener('food-catalog-ready', schedule);
schedule();
})();
