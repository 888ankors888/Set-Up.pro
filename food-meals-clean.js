/* Приёмы пищи (#meal-picker): скрывает «Скушали сегодня», высота поля 130 px, название прижато к верху.
   Ориентир (.meal-pick-hint) переписывается в столбик: Калории / Белки / Жиры / Углеводы с долей от дневной нормы (те же цели, что у колец энергии)
   и располагается посередине поля между названием/кнопкой и тарелкой. Правила перекрывают food-meal-info.js специфичностью. */
(() => {
'use strict';
if (document.getElementById('food-meals-clean')) return;
const P = 'html:root:root:root:root:root body #app #meal-picker ';
const s = document.createElement('style');
s.id = 'food-meals-clean';
s.textContent = [
  P + '.meal-eaten-heading{display:none!important}',
  P + '.meal-eaten{padding-top:12px!important}',
  P + '.meal-pick{min-height:130px!important;height:130px!important}',
  P + '.meal-pick-copy{position:static!important;padding:8px 0 0 16px!important;align-self:flex-start}',
  P + '.meal-pick-title{margin:0!important;line-height:1.2!important;vertical-align:top}',
  P + '.meal-pick-copy::after{width:34%!important;margin-top:6px!important}',
  P + '.meal-pick-hint{display:flex!important;flex-direction:column;justify-content:center;position:absolute!important;z-index:2;left:46%;top:8px;bottom:8px;margin:0!important;max-width:30%;font-size:12px!important;line-height:1.3!important;color:#e3eee7!important;text-shadow:0 1px 3px #000a}',
  P + '.meal-pick-hint .mh{display:block;white-space:nowrap}',
  P + '.meal-pick-hint .mh b{font-weight:700;color:#fff}',
  P + '.meal-pick-action{bottom:4px!important;left:16px!important}'
].join('');
document.head.appendChild(s);

const SHARES = [.25, .35, .30, .10];
const ROWS = [['Калории', 'k', 'ккал'], ['Белки', 'p', 'г'], ['Жиры', 'f', 'г'], ['Углеводы', 'c', 'г']];
function goals() {
  const p = S.profile, b = p.bodyGoal || p.goal, t = { ...targets({ ...p, goal: ({ cut: 'lose', recomp: 'maintain', reverse: 'maintain' })[b] || b }) }, f = p.nutritionGoalSettings?.proteinFactor;
  if (p.nutritionGoals?.includes('protein') && Number.isFinite(f) && f >= .5 && f <= 3 && p.w > 0) t.p = Math.round(p.w * f);
  return t;
}
let raf = 0;
function paint() {
  raf = 0;
  try {
    const picker = document.getElementById('meal-picker');
    if (!picker || typeof S === 'undefined' || !S.profile) return;
    const t = goals();
    if (!(Number(t.k) > 0)) return;
    picker.querySelectorAll('.meal-pick').forEach(btn => {
      const sh = SHARES[Number(btn.dataset.mealIndex)];
      const hint = btn.querySelector('.meal-pick-hint');
      if (!hint || !sh) return;
      const sig = ROWS.map(([, k]) => Math.round((Number(t[k]) || 0) * sh)).join('/');
      if (hint.dataset.cols === sig) return;
      hint.dataset.cols = sig;
      hint.innerHTML = ROWS.map(([n, k, u]) => '<span class="mh"><b>' + n + '</b> ≈ ' + Math.round((Number(t[k]) || 0) * sh) + ' ' + u + '</span>').join('');
    });
  } catch (e) {}
}
const sched = () => { if (!raf) raf = requestAnimationFrame(paint); };
const start = () => {
  const app = document.getElementById('app');
  if (app) new MutationObserver(sched).observe(app, { childList: true, subtree: true });
  sched();
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
