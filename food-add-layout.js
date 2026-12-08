/* Окно «Добавить» (#food-add-dialog) раскрывается почти на весь экран: отступы 5 px со всех сторон от краёв экрана (шапка и меню не учитываются, окно их перекрывает).
   На устройствах с вырезом/жестовой полосой отступ не меньше системной безопасной зоны. При экранной клавиатуре окно уменьшается до видимой области (5 px от клавиатуры). */
(() => {
'use strict';
if (window.__foodAddLayout) return;
window.__foodAddLayout = true;
const GAP = 5;
const st = document.createElement('style');
st.id = 'food-add-layout-style';
st.textContent = '#food-add-dialog[open]{position:fixed!important;left:' + GAP + 'px!important;right:' + GAP + 'px!important;top:max(var(--fa-top,' + GAP + 'px),env(safe-area-inset-top,0px))!important;bottom:max(var(--fa-bottom,' + GAP + 'px),env(safe-area-inset-bottom,0px))!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important;inset-inline:' + GAP + 'px!important}';
document.head.appendChild(st);
const root = document.documentElement;
function measure() {
  const d = document.getElementById('food-add-dialog');
  if (!d || !d.open) return;
  const vv = window.visualViewport;
  const H = window.innerHeight;
  let top = GAP, bottom = GAP;
  if (vv && H - vv.height > 120) {
    top = vv.offsetTop + GAP;
    bottom = Math.max(0, H - (vv.offsetTop + vv.height)) + GAP;
  }
  root.style.setProperty('--fa-top', Math.round(top) + 'px');
  root.style.setProperty('--fa-bottom', Math.round(bottom) + 'px');
}
let raf = 0;
const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { measure(); } catch (e) {} }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
window.addEventListener('resize', sched);
if (window.visualViewport) { window.visualViewport.addEventListener('resize', sched); window.visualViewport.addEventListener('scroll', sched); }
document.addEventListener('focusin', e => { if (e.target && e.target.id === 'fam-input') { setTimeout(sched, 60); setTimeout(sched, 350); } });
sched();
})();
