/* Приёмы пищи (#meal-picker): скрывает «Скушали сегодня». Внутри поля: название + i, затем одна строка ориентира (ккал + Б/Ж/У),
   оформленная так же, как строка ккал/БЖУ у записей плана и съеденного (классы .ec-mac из food-eaten-style.js), затем кнопка «Добавить еду» (отступ от БЖУ — 20 px, на телефоне 18 px). Высота min 160 px.
   В записях плана (.plan-ent .pe-kcal) и съеденного (.ec-kcal) БЖУ перенесены в одну строку с ккал (только display/отступы, размеры и цвета не менялись). */
(() => {
'use strict';
if (document.getElementById('food-meals-clean')) return;
const P = 'html:root:root:root:root:root body #app #meal-picker ';
const EC = 'html:root:root:root:root:root:root:root body #app #meal-picker .meal-record-list>.ent[data-ec] ';
const PL = 'html:root:root:root:root body .plan-ent .pe-kcal';
const s = document.createElement('style');
s.id = 'food-meals-clean';
s.textContent = [
  P + '.meal-eaten-heading{display:none!important}',
  P + '.meal-eaten{padding-top:12px!important}',
  P + '.meal-pick{min-height:160px!important;height:auto!important;display:block!important}',
  P + '.meal-pick-copy{position:static!important;display:block!important;padding:8px 0 0 16px!important}',
  P + '.meal-pick-copy::after{display:none!important}',
  P + '.meal-pick-title{margin:0!important;line-height:1.2!important}',
  P + '.meal-pick-hint{display:block!important;position:static!important;margin:4px 0 0!important;max-width:none!important;font-size:12px!important;line-height:1.3!important;color:inherit!important;text-shadow:none!important}',
  P + '.meal-pick-hint .mh-k{display:inline;font-size:20px;font-weight:700;line-height:1.1;color:#eef7f2}',
  P + '.meal-pick-hint .mh-s{display:inline;margin-left:4px;font-size:11px;font-weight:400;color:#98b5aa}',
  P + '.meal-pick-hint .ec-mac{display:inline-flex;margin:0 0 0 10px;vertical-align:baseline}',
  P + '.meal-pick-action{position:relative!important;left:16px!important;bottom:auto!important;margin:20px 0 -3px!important}',
  EC + '.ec-kcal b{display:inline!important}',
  EC + '.ec-kcal small{margin-left:4px!important}',
  EC + '.ec-kcal .ec-mac{display:inline-flex!important;margin:0 0 0 10px!important;vertical-align:baseline}',
  PL + ' b{display:inline!important}',
  PL + ' small{margin-left:4px!important}',
  PL + ' .ec-mac{display:inline-flex!important;margin:0 0 0 10px!important;vertical-align:baseline}',
  '@media(max-width:650px){' + P + '.meal-pick-action{margin:18px 0 -6px!important}' + P + '.meal-pick-hint .mh-k{font-size:18px}}'
].join('');
document.head.appendChild(s);

const SHARES = [.25, .35, .30, .10];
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
      const v = ['k', 'p', 'f', 'c'].map(k => Math.round((Number(t[k]) || 0) * sh));
      const sig = 'v2:' + v.join('/');
      if (hint.dataset.cols === sig) return;
      hint.dataset.cols = sig;
      hint.innerHTML = '<b class="mh-k">' + v[0] + '</b><small class="mh-s">ккал</small><div class="ec-mac"><i class="p">Б ' + v[1] + '</i><i class="f">Ж ' + v[2] + '</i><i class="c">У ' + v[3] + '</i></div>';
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
