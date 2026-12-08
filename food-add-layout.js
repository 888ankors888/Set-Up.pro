/* Окно «Добавить» (#food-add-dialog) раскрывается почти на весь экран: 10 px от шапки, 5 px по бокам, 20 px над нижним меню.
   Границы считаются по фактическому положению шапки и меню; при экранной клавиатуре окно уменьшается до видимой области. */
(() => {
'use strict';
if (window.__foodAddLayout) return;
window.__foodAddLayout = true;
const TOP_GAP = 10, SIDE = 5, BOTTOM_GAP = 20;
const st = document.createElement('style');
st.id = 'food-add-layout-style';
st.textContent = '#food-add-dialog[open]{position:fixed!important;left:' + SIDE + 'px!important;right:' + SIDE + 'px!important;top:var(--fa-top,70px)!important;bottom:var(--fa-bottom,100px)!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important;inset-inline:' + SIDE + 'px!important}';
document.head.appendChild(st);
const root = document.documentElement;
function measure() {
  const d = document.getElementById('food-add-dialog');
  if (!d || !d.open) return;
  const vv = window.visualViewport;
  const H = window.innerHeight;
  let top, bottom;
  if (vv && H - vv.height > 120) {
    top = vv.offsetTop + TOP_GAP;
    bottom = Math.max(0, H - (vv.offsetTop + vv.height)) + SIDE;
  } else {
    const brand = document.querySelector('.brand:not(.big), main>.setup-home');
    let hb = 0;
    if (brand) { const r = brand.getBoundingClientRect(); if (r.bottom > 0 && r.top < 90) hb = r.bottom; }
    top = hb + TOP_GAP;
    const dock = document.querySelector('#nav .setup-wordnav') || document.getElementById('nav');
    let db = 0;
    if (dock) { const r = dock.getBoundingClientRect(); if (r.height && r.top < H) db = Math.max(0, H - r.top); }
    bottom = db + BOTTOM_GAP;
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
