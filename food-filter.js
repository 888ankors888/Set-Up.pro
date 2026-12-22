/* Каталог «Добавить приём пищи»: строки категорий в два ряда без иконок и счётчиков; строки подкатегорий продуктов и кухонь скрыты при выборе «Все» и появляются после выбора категории (отдельный дизайн — полупрозрачные синие кнопки, без иконок, счётчиков и кнопки «Все»); при «Продукты» нижний дублирующий ряд старых групп скрыт; кнопка-категория «Блюда» (под «Продукты») показывает все блюда, снизу раскрывается строка кухонь и стран; третий уровень продуктов (подгруппы) оформлен оранжевыми пунктирными кнопками. Логика фильтрации остаётся в food-categories-ui.js и food-add-modal.js. */
(() => {
'use strict';
if (window.__foodFilter) return;
window.__foodFilter = true;
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/\u0451/g, '\u0435').trim();
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n1 = v => (Math.round(v * 10) / 10).toFixed(1).replace('.0', '');
const ALL = '\u0412\u0441\u0435';
const heartSvg = on => '<svg width="16" height="16" viewBox="0 0 24 24" fill="' + (on ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7-4.4-9.2-8.6C1.1 8.6 3.2 5 6.8 5c2.1 0 3.8 1.1 5.2 2.8C13.4 6.1 15.1 5 17.2 5c3.6 0 5.7 3.6 4 6.9-2.2 4.2-9.2 8.6-9.2 8.6Z"/></svg>';
let dishMode = false, dishClicking = false;

const css = document.createElement('style');
css.id = 'food-filter-style';
css.textContent = `
#food-add-dialog[data-ff-all] .fam-in>.fam-cats~.fam-cats{display:none!important}
#food-add-dialog .fam-in>.fam-cats[data-ff-dup]{display:none!important}
#food-add-dialog .fam-in>.fam-cats .fam-chip::after{content:none!important;display:none!important}
#food-add-dialog .fam-in>.fam-cats{display:grid!important;grid-auto-flow:column;grid-template-rows:repeat(2,auto);grid-auto-columns:max-content;gap:6px!important;align-items:stretch;padding:4px 14px 8px!important}
#food-add-dialog .fam-in>.fam-cats .fam-chip{min-height:30px!important;padding:0 10px!important;font-size:11.5px!important;border-radius:11px!important;gap:0!important}
#food-add-dialog .fam-in>.fam-cats .fam-chip::before{content:none!important;display:none!important}
#food-add-dialog .fam-cats .fam-chip[data-ff-dish]{order:1500!important}
#food-add-dialog .fam-in>.fam-cats:not(.ff-bar){padding-top:2px!important}
#food-add-dialog .fam-in>.fam-cats:not(.ff-bar) .fam-chip{min-height:28px!important;padding:0 11px!important;font-size:11px!important;font-weight:600!important;border-radius:8px!important;background:rgba(96,176,255,.1)!important;border:1px solid rgba(96,176,255,.4)!important;color:#cfe6ff!important;box-shadow:none!important;letter-spacing:0!important}
#food-add-dialog .fam-in>.fam-cats:not(.ff-bar) .fam-chip.on{background:linear-gradient(160deg,#6cbcff,#2f8ae6)!important;border-color:#8fceff!important;color:#06182a!important;font-weight:800!important;box-shadow:0 6px 16px -8px rgba(80,160,255,.8)!important}
#food-add-dialog .fam-in>.fam-cats:not(.ff-bar) .fam-chip.fs-grp.on+.fs-sub{margin-left:10px!important}
#food-add-dialog .fam-in>.fam-cats:not(.ff-bar) .fam-chip.fs-sub{min-height:26px!important;padding:0 11px!important;font-size:10.5px!important;font-weight:600!important;border-radius:999px!important;background:rgba(255,184,77,.1)!important;border:1px dashed rgba(255,184,77,.6)!important;color:#ffdca3!important}
#food-add-dialog .fam-in>.fam-cats:not(.ff-bar) .fam-chip.fs-sub.on{background:linear-gradient(160deg,#ffd37a,#ff9f3a)!important;border:1px solid #ffd9a0!important;color:#3a1d00!important;font-weight:800!important;box-shadow:0 6px 16px -8px rgba(255,160,60,.85)!important}
@media(hover:hover){#food-add-dialog .fam-in>.fam-cats:not(.ff-bar) .fam-chip:hover{background:rgba(96,176,255,.2)!important;border-color:#8fceff!important;color:#fff!important}}
`;
document.head.appendChild(css);

const mainDlg = () => document.getElementById('food-add-dialog');
const foodsArr = () => { try { return typeof FD !== 'undefined' && Array.isArray(FD) ? FD : []; } catch (e) { return []; } };
const isDish = f => !!f && (f.dish === true || f.kd === 'dish' || f.kind === 'dish' || f.type === 'dish');
const favNames = () => { try { return new Set(JSON.parse(localStorage.getItem('setup_fav_foods') || '[]').map(f => f && f.n)); } catch (e) { return new Set(); } };
function dishRow(f, favs) {
  const k = E(f.n), on = favs.has(f.n);
  return '<div class="fam-row" data-fs-r="1" data-act="pick" data-key="' + k + '"><div class="fam-row-main"><div class="fam-row-top"><span class="fam-name">' + k + '</span><span class="fam-tag dish">\u0411\u043b\u044e\u0434\u043e</span></div>' +
    '<div class="fam-macros">' + Math.round(f.k) + ' \u043a\u043a\u0430\u043b \u00b7 \u0411 ' + n1(f.p) + ' \u00b7 \u0416 ' + n1(f.f) + ' \u00b7 \u0423 ' + n1(f.u) + ' <i>/ 100 \u0433</i></div></div>' +
    '<button type="button" class="fam-heart' + (on ? ' on' : '') + '" data-act="fav" data-key="' + k + '" aria-label="\u0418\u0437\u0431\u0440\u0430\u043d\u043d\u043e\u0435" aria-pressed="' + on + '">' + heartSvg(on) + '</button>' +
    '<button type="button" class="fam-plus" data-act="quick" data-key="' + k + '" aria-label="\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c \u0441\u0442\u0430\u043d\u0434\u0430\u0440\u0442\u043d\u0443\u044e \u043f\u043e\u0440\u0446\u0438\u044e" title="\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c \u0441\u0442\u0430\u043d\u0434\u0430\u0440\u0442\u043d\u0443\u044e \u043f\u043e\u0440\u0446\u0438\u044e">+</button></div>';
}
function applyDish(d) {
  const list = d.querySelector('.fam-in .fam-list');
  if (!list) return;
  const inp = d.querySelector('#fam-input');
  const q = norm(inp ? inp.value : '');
  const cxOn = d.querySelector('.fam-in .fam-chip[data-act="cx"].on');
  const cx = cxOn && cxOn.dataset.v ? cxOn.dataset.v : '';
  const items = [];
  for (const f of foodsArr()) {
    if (!isDish(f) || !f.n) continue;
    if (q && norm(f.n).indexOf(q) < 0) continue;
    if (cx && f.cx !== cx) continue;
    items.push(f);
  }
  const sig = q + '|' + cx + '|' + items.length;
  if (list.hasAttribute('data-ff-dishlist') && list.__ffDish === sig) return;
  const favs = favNames();
  list.innerHTML = items.slice(0, 1000).map(f => dishRow(f, favs)).join('');
  list.setAttribute('data-ff-dishlist', '1');
  list.__ffDish = sig;
  const lab = d.querySelector('.fam-in .fam-label');
  if (lab) lab.textContent = items.length + ' \u043f\u043e\u0437\u0438\u0446\u0438\u0439';
}
function mount() {
  const d = mainDlg();
  if (!d) return;
  const bar = d.querySelector('.fam-in > .fam-cats');
  if (!bar) return;
  bar.classList.add('ff-bar');
  bar.querySelectorAll('.fam-chip').forEach(ch => {
    if (ch.hasAttribute('data-ff-dish')) return;
    if (ch.textContent.trim() === ALL && !ch.hasAttribute('data-hide')) ch.setAttribute('data-hide', '1');
  });
  let dc = bar.querySelector('.fam-chip[data-ff-dish]');
  if (!dc) {
    dc = document.createElement('button');
    dc.type = 'button';
    dc.className = 'fam-chip';
    dc.setAttribute('data-ff-dish', '1');
    dc.textContent = '\u0411\u043b\u044e\u0434\u0430';
    bar.appendChild(dc);
  }
  const realOn = Array.from(bar.querySelectorAll('.fam-chip.on')).find(c => !c.hasAttribute('data-ff-dish'));
  if (dishMode) {
    if (!realOn || realOn.textContent.trim() !== ALL) dishMode = false;
  }
  dc.classList.toggle('on', dishMode);
  d.toggleAttribute('data-ff-all', !dishMode && (!realOn || realOn.textContent.trim() === ALL));
  const hasFs = !!d.querySelector('.fam-in>.fam-cats.fs-row');
  d.querySelectorAll('.fam-in>.fam-cats:not(.ff-bar):not(.fs-row)').forEach(r => {
    const dup = hasFs || (dishMode && !!r.querySelector('.fam-chip[data-act="grp"]'));
    if (dup) { if (!r.hasAttribute('data-ff-dup')) r.setAttribute('data-ff-dup', '1'); } else if (r.hasAttribute('data-ff-dup')) r.removeAttribute('data-ff-dup');
  });
  d.querySelectorAll('.fam-in>.fam-cats:not(.ff-bar) .fam-chip').forEach(ch => {
    if (/^\u0412\u0441\u0435(\s|$)/.test(ch.textContent.trim()) && !ch.hasAttribute('data-hide')) ch.setAttribute('data-hide', '1');
  });
  d.querySelectorAll('.fam-in .fam-chip[data-act="cx"]').forEach(ch => {
    const t = ch.textContent, c = t.replace(/\s*\([^)]*(\u0435\u0432\u0440\u043e\u043f|\u0430\u0437\u0438\u0430\u0442\u0441\u043a|\u0430\u0437\u0438\u044f|\u0430\u0437\u0438\u0438)[^)]*\)\s*$/i, '');
    if (c !== t) ch.textContent = c;
  });
  if (dishMode) applyDish(d);
}
let raf = 0;
const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { mount(); } catch (e) {} }); };
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
schedule();

document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('#food-add-dialog .fam-in>.fam-cats.ff-bar .fam-chip') : null;
  if (t) {
    if (t.hasAttribute('data-ff-dish')) {
      e.preventDefault();
      e.stopPropagation();
      dishMode = true;
      const all = Array.from(t.parentElement.querySelectorAll('.fam-chip')).find(c => !c.hasAttribute('data-ff-dish') && c.textContent.trim() === ALL);
      if (all) { dishClicking = true; try { all.click(); } finally { dishClicking = false; } }
      schedule();
      return;
    }
    if (!dishClicking) dishMode = false;
  }
  setTimeout(schedule, 60);
  setTimeout(schedule, 300);
}, true);
document.addEventListener('close', e => { if (e.target && e.target.id === 'food-add-dialog') dishMode = false; }, true);
document.addEventListener('input', () => { if (dishMode) { setTimeout(schedule, 30); setTimeout(schedule, 250); } }, true);
})();
