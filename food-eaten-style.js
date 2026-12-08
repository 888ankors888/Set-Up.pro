/* Оформление записей дневника питания в списках приёмов пищи.
   • Съеденные записи (.ent.food-fit в .meal-record-list) получают такую же карточку, как план (строка «Съедено»), только зелёную.
   Правая кнопка — прежняя кнопка удаления (delEntry).
   • Рядом с ккал показываются Б/Ж/У цветами шкал дня (CSS-переменные --p, --f, --c) — и у съеденных, и у плановых блюд.
   • Окно рецепта (#fr-recipe): надёжное закрытие по ✕ (запасной обработчик), шапка всегда над прокруткой;
     нижний ряд «Отметить съеденным» (.plb.pri) + корзина (.plb.sq) — высота 45px, без иконки слева, текст обычной толщины (500), подпись капсом в одну строку с заголовком. */
(() => {
'use strict';
if (window.__foodEatenStyle) return;
window.__foodEatenStyle = true;
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n1 = v => { const n = Math.round((Number(v) || 0) * 10) / 10; return String(n); };
const P = 'html:root:root:root:root:root:root body #app #meal-picker .meal-record-list>.ent[data-ec]';
const B = 'html:root:root body #fr-recipe .plb.pri';
const Q = 'html:root:root body #fr-recipe .plr-foot .plb.sq';
const css = document.createElement('style');
css.id = 'food-eaten-style';
css.textContent = [
  '.ec-mac{display:flex;flex-wrap:wrap;gap:2px 10px;margin-top:4px;font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.3}',
  '.ec-mac i{font-style:normal;white-space:nowrap}',
  '.ec-mac .p{color:var(--p,#4ad8eb)}.ec-mac .f{color:var(--f,#ffb347)}.ec-mac .c{color:var(--c,#c6f85c)}',
  '.plan-ent .pe-kcal .ec-mac{justify-content:flex-end}',
  P + '{display:grid!important;grid-template-columns:minmax(0,1fr) auto 38px!important;gap:10px!important;align-items:center!important;width:100%!important;min-width:0!important;box-sizing:border-box!important;padding:12px!important;margin:0!important;border:1px solid rgba(198,248,92,.45)!important;border-inline-start:1px solid rgba(198,248,92,.45)!important;border-radius:16px!important;background:rgba(198,248,92,.07)!important;color:inherit!important}',
  P + '>*:not(.ec-main):not(.ec-kcal):not(button){display:none!important}',
  P + ' .ec-main{grid-column:1!important;grid-row:1!important;min-width:0}',
  P + ' .ec-main b{display:block;font-size:15px;line-height:1.3;overflow-wrap:anywhere;color:#eef7f2}',
  P + ' .ec-main small{display:block;margin-top:2px;font-size:11px;color:#98b5aa}',
  P + ' .ec-st{font-weight:800;color:#c6f85c}',
  P + ' .ec-kcal{grid-column:2!important;grid-row:1!important;text-align:right;min-width:0}',
  P + ' .ec-kcal b{display:block;font-size:20px;line-height:1.1;color:#eef7f2}',
  P + ' .ec-kcal small{font-size:11px;color:#98b5aa}',
  P + ' .ec-kcal .ec-mac{justify-content:flex-end}',
  P + '>button{position:static!important;transform:none!important;grid-column:3!important;grid-row:1!important;display:flex!important;align-items:center!important;justify-content:center!important;width:38px!important;height:38px!important;min-width:38px!important;margin:0!important;padding:0!important;border-radius:50%!important;border:2px solid rgba(198,248,92,.7)!important;background:transparent!important;color:#c6f85c!important;cursor:pointer}',
  P + '>button svg{width:16px!important;height:16px!important}',
  '@media(max-width:650px){' +
    P + '{grid-template-columns:minmax(0,1fr) 38px!important;gap:6px 10px!important;padding:10px!important}' +
    P + ' .ec-kcal{grid-column:1!important;grid-row:2!important;text-align:left}' +
    P + ' .ec-kcal b{display:inline;font-size:18px}' +
    P + ' .ec-kcal small{margin-left:4px}' +
    P + ' .ec-kcal .ec-mac{justify-content:flex-start}' +
    P + '>button{grid-column:2!important;grid-row:1 / span 2!important}' +
    '.plan-ent .pe-kcal .ec-mac{justify-content:flex-start}' +
  '}',
  'html:root:root body #fr-recipe .fr-head{position:relative;z-index:5;flex:none!important}',
  'html:root:root body #fr-recipe .fr-x{position:relative;z-index:6;width:44px!important;height:44px!important;font-size:18px!important;display:flex!important;align-items:center;justify-content:center;touch-action:manipulation;pointer-events:auto!important}',
  /* нижний ряд рецепта: высота 45px, текст не жирный */
  B + '{justify-content:center!important;text-align:center!important;padding:0 14px!important;min-height:45px!important;height:45px!important;border-radius:14px!important;gap:0!important}',
  B + '>svg{display:none!important}',
  B + ' .t{display:flex!important;flex:none!important;align-items:baseline!important;justify-content:center!important;gap:9px!important;max-width:100%!important;white-space:nowrap!important;min-width:0!important}',
  B + ' .t b{display:inline!important;font-size:15px!important;font-weight:500!important;letter-spacing:0!important;line-height:1!important;color:#0a1914!important}',
  B + ' .t small{display:inline!important;margin:0!important;font-size:10px!important;font-weight:500!important;letter-spacing:.1em!important;text-transform:uppercase!important;color:rgba(10,25,20,.62)!important;line-height:1!important;overflow:hidden;text-overflow:ellipsis}',
  Q + '{height:45px!important;min-height:45px!important;width:52px!important;border-radius:14px!important}',
  Q + ' svg{width:20px!important;height:20px!important}'
].join('\n');
document.head.appendChild(css);

window.addEventListener('click', e => {
  const x = e.target && e.target.closest && e.target.closest('#fr-recipe .fr-x, #fr-recipe [data-fr="close"]');
  if (!x) return;
  const rd = document.getElementById('fr-recipe');
  if (!rd) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  try { rd.close(); } catch (er) {}
  if (rd.open) rd.removeAttribute('open');
}, true);

const entryById = id => { try { return S.entries.find(e => String(e.id) === String(id)); } catch (e) { return null; } };
const macHtml = (p, f, c) => '<div class="ec-mac"><i class="p">Б ' + n1(p) + '</i><i class="f">Ж ' + n1(f) + '</i><i class="c">У ' + n1(c) + '</i></div>';
function planItem(id) { try { return (JSON.parse(localStorage.getItem('setup_meal_plan') || '[]') || []).find(x => x && x.id === id); } catch (e) { return null; } }

function enhance() {
  document.querySelectorAll('#meal-picker .meal-record-list > .ent.food-fit').forEach(row => {
    const btn = row.querySelector(':scope > button[onclick^="delEntry("]') || row.querySelector('button[onclick^="delEntry("]');
    const m = btn && (btn.getAttribute('onclick') || '').match(/^delEntry\(['"]([^'"]+)['"]\)/);
    const e = m && entryById(m[1]);
    if (!e) return;
    if (row.dataset.ec === String(e.id) && row.querySelector(':scope > .ec-main') && row.querySelector(':scope > .ec-kcal')) return;
    row.querySelectorAll(':scope > .ec-main, :scope > .ec-kcal').forEach(x => x.remove());
    const main = document.createElement('div');
    main.className = 'ec-main';
    main.innerHTML = '<b>' + E(e.name) + '</b><small><span class="ec-st">Съедено</span>' + (e.time ? ' · ' + E(e.time) : '') + ' · ' + n1(e.g) + ' г</small>';
    const kc = document.createElement('div');
    kc.className = 'ec-kcal';
    kc.innerHTML = '<b>' + n1(e.k) + '</b><small>ккал</small>' + macHtml(e.p, e.f, e.c);
    row.prepend(kc);
    row.prepend(main);
    row.dataset.ec = String(e.id);
  });
  document.querySelectorAll('.plan-ent').forEach(row => {
    const k = row.querySelector('.pe-kcal');
    if (!k || k.querySelector('.ec-mac')) return;
    const it = planItem(row.dataset.planId);
    if (it) k.insertAdjacentHTML('beforeend', macHtml(it.p, it.f, it.c));
  });
}
let raf = 0;
const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { enhance(); } catch (e) {} }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
sched();
})();
