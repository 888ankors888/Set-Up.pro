/* «Энергия дня»: размер диаграммы (до 230 px, на узком экране ужимается ради кнопки «Добавить приём пищи») и ряд из трёх плиток Б/Ж/У
   под диаграммой: буква и съеденные граммы в цвете шкал (сетка из 3 колонок, как .sh-stats в «Упражнениях»). */
(() => {
'use strict';
if (document.getElementById('diary-energy-size')) return;
const COL = { p: '#56ccf2', f: '#f2c94c', c: '#bb6bd9' };
const s = document.createElement('style');
s.id = 'diary-energy-size';
s.textContent = [
  'html:root:root:root:root body #app #diary-daily-energy .ed-rings{width:min(230px,calc(100% - 108px))!important;height:auto!important;aspect-ratio:1/1;flex:none}',
  'html:root:root:root:root body #app #diary-daily-energy .ed-center b{font-size:clamp(17px,6.2vw,24px)}',
  'html:root:root:root:root body #app #diary-daily-energy .ed-center small{font-size:clamp(10px,3vw,12px)}',
  '#diary-daily-energy .ed-legend{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0 0}',
  '#diary-daily-energy .ed-lg{background:#0e2520;border:1px solid #a7f3d020;border-radius:12px;padding:8px 4px;text-align:center;font-variant-numeric:tabular-nums}',
  '#diary-daily-energy .ed-lg i{display:block;font-style:normal;font-size:18px;font-weight:800;line-height:1.2}',
  '#diary-daily-energy .ed-lg b{display:block;font-size:17px;font-weight:700;line-height:1.25}',
  '#diary-daily-energy .ed-lg b small{font-size:12px;font-weight:600;color:inherit;margin-left:2px}'
].join('\n');
document.head.appendChild(s);

const fmt = n => Number(n).toLocaleString('ru-RU', { maximumFractionDigits: 1 });
let raf = 0;
function paint() {
  raf = 0;
  try {
    if (typeof tab === 'undefined' || tab !== 'diary' || !S.profile) return;
    const card = document.getElementById('diary-daily-energy');
    const hero = card && card.querySelector('.ed-hero');
    if (!hero) return;
    const v = tot(day) || {};
    const rows = [['Б', 'p'], ['Ж', 'f'], ['У', 'c']].map(([L, k]) => [L, k, Math.round((Math.max(0, Number(v[k]) || 0)) * 10) / 10]);
    const sig = rows.map(r => r[2]).join('|');
    let lg = card.querySelector('.ed-legend');
    if (lg && lg.dataset.sig === sig && lg.previousElementSibling === hero) return;
    if (!lg) { lg = document.createElement('div'); lg.className = 'ed-legend'; }
    lg.dataset.sig = sig;
    lg.innerHTML = rows.map(([L, k, val]) => '<div class="ed-lg" style="color:' + COL[k] + '"><i>' + L + '</i><b>' + fmt(val) + '<small>г</small></b></div>').join('');
    hero.after(lg);
  } catch (e) {}
}
const sched = () => { if (!raf) raf = requestAnimationFrame(paint); };
const start = () => {
  const app = document.getElementById('app');
  if (app) new MutationObserver(sched).observe(app, { childList: true, subtree: true });
  sched();
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
window.addEventListener('pageshow', sched);
})();
