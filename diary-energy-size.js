/* «Энергия дня»: размер диаграммы (до 230 px, на узком экране ужимается ради кнопки «Добавить приём пищи») и ряд из трёх блоков Б/Ж/У
   под диаграммой без рамок, как итоги тренировки в «Упражнениях»: цветная точка + название (серым), съедено крупно в цвете,
   ниже «из N г» (дневная цель) бледным. */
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
  '#diary-daily-energy .ed-legend{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:22px 0 4px;padding:0;border:0;background:none}',
  '#diary-daily-energy .ed-lg{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;padding:0;border:0;background:none;text-align:center;font-variant-numeric:tabular-nums}',
  '#diary-daily-energy .ed-lg .nm{display:flex;align-items:center;justify-content:center;gap:7px;max-width:100%;font-size:14px;font-weight:500;line-height:1.2;color:#9aa6a1;white-space:nowrap}',
  '#diary-daily-energy .ed-lg .nm u{flex:none;width:10px;height:10px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor;text-decoration:none}',
  '#diary-daily-energy .ed-lg .nm span{overflow:hidden;text-overflow:ellipsis;color:#9aa6a1}',
  '#diary-daily-energy .ed-lg .vl{font-size:clamp(20px,6vw,26px);font-weight:800;line-height:1.15;letter-spacing:-.01em}',
  '#diary-daily-energy .ed-lg .gl{font-size:13px;font-weight:400;line-height:1.2;color:#8b9692}'
].join('\n');
document.head.appendChild(s);

const fmt = n => Number(n).toLocaleString('ru-RU', { maximumFractionDigits: 1 });
const r1 = n => Math.round((Math.max(0, Number(n) || 0)) * 10) / 10;
function goals() {
  const p = S.profile, b = p.bodyGoal || p.goal, t = { ...targets({ ...p, goal: ({ cut: 'lose', recomp: 'maintain', reverse: 'maintain' })[b] || b }) }, f = p.nutritionGoalSettings?.proteinFactor;
  if (p.nutritionGoals?.includes('protein') && Number.isFinite(f) && f >= .5 && f <= 3 && p.w > 0) t.p = Math.round(p.w * f);
  return t;
}
let raf = 0;
function paint() {
  raf = 0;
  try {
    if (typeof tab === 'undefined' || tab !== 'diary' || !S.profile) return;
    const card = document.getElementById('diary-daily-energy');
    const hero = card && card.querySelector('.ed-hero');
    if (!hero) return;
    const v = tot(day) || {}, t = goals();
    const rows = [['Белки', 'p'], ['Жиры', 'f'], ['Углеводы', 'c']].map(([L, k]) => [L, k, r1(v[k]), Number(t[k]) > 0 ? r1(t[k]) : 0]);
    const sig = rows.map(r => r[2] + '/' + r[3]).join('|');
    let lg = card.querySelector('.ed-legend');
    if (lg && lg.dataset.sig === sig && lg.previousElementSibling === hero) return;
    if (!lg) { lg = document.createElement('div'); lg.className = 'ed-legend'; }
    lg.dataset.sig = sig;
    lg.innerHTML = rows.map(([L, k, val, goal]) => '<div class="ed-lg"><div class="nm" style="color:' + COL[k] + '"><u></u><span>' + L + '</span></div><div class="vl" style="color:' + COL[k] + '">' + fmt(val) + ' г</div><div class="gl">' + (goal ? 'из ' + fmt(goal) + ' г' : 'цель не задана') + '</div></div>').join('');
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
