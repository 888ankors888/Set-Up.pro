/* Приёмы пищи (#meal-picker): скрывает «Скушали сегодня». Внутри поля: название + i, затем одна строка ориентира (ккал + Б/Ж/У),
   оформленная так же, как строка ккал/БЖУ у записей плана и съеденного (классы .ec-mac из food-eaten-style.js), затем кнопка «Добавить еду». Высота min 160 px.
   Цифры ориентира = норма приёма (доля 25/35/30/10% от дневных целей) МИНУС съеденное за этот приём выбранного дня (S.entries с meal === название).
   Если что-то съедено, перед числами стоит «Осталось», перебор показывается со знаком + красным. window.__mealEaten(название) используется окном i (food-meal-info.js).
   В записях плана (.plan-ent .pe-kcal) и съеденного (.ec-kcal) БЖУ перенесены в одну строку с ккал. */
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
  P + '.meal-pick-hint .mh-l{display:inline;margin-right:6px;font-size:11px;font-weight:600;color:#98b5aa}',
  P + '.meal-pick-hint .mh-k{display:inline;font-size:20px;font-weight:700;line-height:1.1;color:#eef7f2}',
  P + '.meal-pick-hint .mh-s{display:inline;margin-left:4px;font-size:11px;font-weight:400;color:#98b5aa}',
  P + '.meal-pick-hint .mh-k.mh-over{color:#ff6b7a}',
  P + '.meal-pick-hint .ec-mac{display:inline-flex;margin:0 0 0 10px;vertical-align:baseline}',
  P + '.meal-pick-hint .ec-mac i.over{color:#ff6b7a}',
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
const NAMES = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];
const KEYS = ['k', 'p', 'f', 'c'];
function eaten(name) {
  const r = { k: 0, p: 0, f: 0, c: 0 };
  try {
    const d = typeof day === 'string' ? day : null;
    (S.entries || []).forEach(e => {
      if (e && e.meal === name && (!d || e.date === d)) { r.k += Number(e.k) || 0; r.p += Number(e.p) || 0; r.f += Number(e.f) || 0; r.c += Number(e.c) || 0; }
    });
  } catch (er) {}
  return r;
}
window.__mealEaten = eaten;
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
    const full = { k: Number(t.kcal ?? t.k) || 0, p: Number(t.p) || 0, f: Number(t.f) || 0, c: Number(t.c) || 0 };
    if (!(full.k > 0)) return;
    picker.querySelectorAll('.meal-pick').forEach(btn => {
      const idx = Number(btn.dataset.mealIndex), sh = SHARES[idx];
      const hint = btn.querySelector('.meal-pick-hint');
      if (!hint || !sh) return;
      const ea = eaten(NAMES[idx]);
      const had = KEYS.some(k => ea[k] > 0);
      const rem = KEYS.map(k => Math.round(full[k] * sh - ea[k]));
      const sig = 'v3:' + (had ? 'e' : 'n') + rem.join('/');
      if (hint.dataset.cols === sig) return;
      hint.dataset.cols = sig;
      const val = v => (v < 0 ? '+' + (-v) : String(v));
      const mac = (cls, L, v) => '<i class="' + cls + (v < 0 ? ' over' : '') + '">' + L + ' ' + val(v) + '</i>';
      hint.innerHTML = (had ? '<small class="mh-l">Осталось</small>' : '') +
        '<b class="mh-k' + (rem[0] < 0 ? ' mh-over' : '') + '">' + val(rem[0]) + '</b><small class="mh-s">ккал</small>' +
        '<div class="ec-mac">' + mac('p', 'Б', rem[1]) + mac('f', 'Ж', rem[2]) + mac('c', 'У', rem[3]) + '</div>';
    });
  } catch (e) {}
}
const sched = () => { if (!raf) raf = requestAnimationFrame(paint); };
const start = () => {
  const app = document.getElementById('app');
  if (app) new MutationObserver(sched).observe(app, { childList: true, subtree: true });
  window.addEventListener('storage', sched);
  sched();
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
