/* «Энергия дня» подгоняется под «Тренировки дня» в спорте (замерено по скриншотам на ширине около 430 px):
   внутренний отступ 16, рамка 1.5 px и скругление 30, диаграмма ≈ 62% ширины блока (центр примерно на 1/3), кнопка «Добавить» ≈ 20% ширины у правого края,
   итоги Б/Ж/У: точка 8 px, подпись 13, значение ≈ 22, «из N» 12. На широких экранах (>600 px) диаграмма 230 px. */
(() => {
'use strict';
if (document.getElementById('diary-energy-size')) return;
const COL = { p: '#56ccf2', f: '#f2c94c', c: '#bb6bd9' };
const B = 'html:root:root:root:root body #app #diary-daily-energy';
const s = document.createElement('style');
s.id = 'diary-energy-size';
s.textContent = [
  B + '{padding:16px!important;border-width:1.5px!important;border-radius:30px!important}',
  B + ' .ed-head{gap:8px}',
  B + ' .ed-head h2{font-size:21px;line-height:1.2}',
  B + ' .ed-head .ed-badge{font-size:13px;line-height:1.3;padding:10px 15px;border-radius:999px;color:#cfe0d8}',
  B + ' .ed-hero{display:flex;align-items:center;justify-content:space-between;gap:0;margin:20px 0 0}',
  B + ' .ed-rings{width:230px;height:auto!important;aspect-ratio:1/1;flex:none}',
  B + ' .ed-center b{font-size:clamp(20px,7vw,30px)}',
  B + ' .ed-center small{font-size:clamp(11px,3.2vw,13px)}',
  B + ' .add-meal-btn{margin:0 0 0 auto}',
  B + ' .add-meal-label{font-size:12.5px;font-weight:600;line-height:1.25;white-space:nowrap}',
  '@media(max-width:600px){',
  B + ' .ed-rings{width:62%!important;margin-left:2%}',
  B + ' .add-meal-btn{width:20.5%!important;margin:0 1.5% 0 auto!important;flex:none}',
  B + ' .add-meal-icon{width:133%!important;height:auto!important;max-width:none!important;aspect-ratio:1/1}',
  B + ' .add-meal-label{margin-top:-1%!important;font-size:12.5px!important}',
  '}',
  '#diary-daily-energy .ed-legend{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:18px 0 2px;padding:0;border:0;background:none}',
  '#diary-daily-energy .ed-lg{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;padding:0;border:0;background:none;text-align:center;font-variant-numeric:tabular-nums}',
  '#diary-daily-energy .ed-lg .nm{display:flex;align-items:center;justify-content:center;gap:6px;max-width:100%;font-size:13px;font-weight:500;line-height:1.2;color:#9aa6a1;white-space:nowrap}',
  '#diary-daily-energy .ed-lg .nm u{flex:none;width:8px;height:8px;border-radius:50%;background:currentColor;box-shadow:0 0 6px currentColor;text-decoration:none}',
  '#diary-daily-energy .ed-lg .nm span{overflow:hidden;text-overflow:ellipsis;color:#9aa6a1}',
  '#diary-daily-energy .ed-lg .vl{font-size:clamp(18px,5.1vw,22px);font-weight:800;line-height:1.2;letter-spacing:-.01em}',
  '#diary-daily-energy .ed-lg .gl{font-size:12px;font-weight:400;line-height:1.2;color:#8b9692}'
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
