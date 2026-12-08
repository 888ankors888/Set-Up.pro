/* «Энергия дня» (подгонка под «Тренировки дня» в спорте + перерисовка колец):
   • кольца: названия (Калории/Белки/Жиры/Углеводы) чёрным обычным шрифтом по дуге по часовой стрелке, начиная от 12 часов (как рисуется кольцо);
     если дуга короче надписи, под текстом рисуется подложка цвета кольца (полупрозрачная), чтобы чёрный текст читался;
   • переполнение (>100%): тот же цвет, но насыщеннее, кольцо пульсирует (класс .ed-over);
   • центр: съедено ккал + «в плане N» (не отмеченные плановые блюда выбранного дня);
   • размер диаграммы, отступы, рамка и ряд Б/Ж/У под ней — как раньше. */
(() => {
'use strict';
if (document.getElementById('diary-energy-size')) return;
const COL = { p: '#56ccf2', f: '#f2c94c', c: '#bb6bd9' };
const RINGS = [['Калории', 68, '#c8f560', '#9dff00'], ['Белки', 57, '#56ccf2', '#00b4ff'], ['Жиры', 46, '#f2c94c', '#ffc400'], ['Углеводы', 35, '#bb6bd9', '#a63cff']];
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
  B + ' .ed-center{gap:1px;text-align:center}',
  B + ' .ed-center b{font-size:clamp(18px,5.8vw,27px);line-height:1.05}',
  B + ' .ed-center small{font-size:clamp(9px,2.6vw,11.5px);line-height:1.15}',
  B + ' .ed-center i{font-style:normal;font-size:clamp(9px,2.6vw,11.5px);line-height:1.15;color:#8fb3a3;margin-top:3px}',
  B + ' .ed-center i em{font-style:normal;font-weight:700;color:#dcff80}',
  B + ' .ed-t{font:500 6.6px system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;fill:#000;stroke:none;letter-spacing:.03em}',
  B + ' .add-meal-btn{margin:0 0 0 auto}',
  B + ' .add-meal-label{font-size:12.5px;font-weight:600;line-height:1.25;white-space:nowrap}',
  '@media(max-width:600px){',
  B + ' .ed-rings{width:62%!important;margin-left:2%}',
  B + ' .add-meal-btn{width:20.5%!important;margin:0 1.5% 0 auto!important;flex:none}',
  B + ' .add-meal-icon{width:133%!important;height:auto!important;max-width:none!important;aspect-ratio:1/1}',
  B + ' .add-meal-label{margin-top:-1%!important;font-size:12.5px!important}',
  '}',
  '@keyframes edPulse{0%,100%{stroke-width:8;opacity:1;filter:drop-shadow(0 0 1px currentColor)}50%{stroke-width:9.8;opacity:.8;filter:drop-shadow(0 0 5px currentColor)}}',
  '#diary-daily-energy .ed-rings circle.ed-over{animation:edPulse 1.3s ease-in-out infinite}',
  '@media(prefers-reduced-motion:reduce){#diary-daily-energy .ed-rings circle.ed-over{animation:none;filter:drop-shadow(0 0 4px currentColor)}}',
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
const num = n => Math.max(0, Number(n) || 0);
function goals() {
  const p = S.profile, b = p.bodyGoal || p.goal, t = { ...targets({ ...p, goal: ({ cut: 'lose', recomp: 'maintain', reverse: 'maintain' })[b] || b }) }, f = p.nutritionGoalSettings?.proteinFactor;
  if (p.nutritionGoals?.includes('protein') && Number.isFinite(f) && f >= .5 && f <= 3 && p.w > 0) t.p = Math.round(p.w * f);
  return t;
}
function planned() {
  try {
    return (JSON.parse(localStorage.getItem('setup_meal_plan') || '[]') || []).filter(x => x && x.date === day && !x.done).reduce((a, x) => a + num(x.k), 0);
  } catch (e) { return 0; }
}
function ringsHtml(k, g, v, t, plan) {
  const vals = [];
  vals.push(g > 0 ? k / g * 100 : 0);
  ['p', 'f', 'c'].forEach(key => { const goal = Number(t[key]); vals.push(goal > 0 ? num(v[key]) / goal * 100 : 0); });
  let svg = '<svg viewBox="0 0 150 150" aria-hidden="true">';
  RINGS.forEach(([name, r, col, sat], i) => {
    const pct = vals[i], over = pct > 100, c = over ? sat : col, C = 2 * Math.PI * r, pr = r - 2.6;
    const textLen = name.length * 3.9 + 5;
    const arcLen = C * Math.min(100, pct) / 100;
    svg += '<circle cx="75" cy="75" r="' + r + '" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="8"/>';
    if (arcLen < textLen + 3) svg += '<circle cx="75" cy="75" r="' + r + '" fill="none" stroke="' + c + '" stroke-opacity=".6" stroke-width="8" stroke-dasharray="' + (textLen + 3).toFixed(2) + ' ' + C.toFixed(2) + '" transform="rotate(-90 75 75)"/>';
    if (pct > 0) svg += '<circle' + (over ? ' class="ed-over"' : '') + ' cx="75" cy="75" r="' + r + '" fill="none" stroke="' + c + '" style="color:' + c + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + (C * (1 - Math.min(100, pct) / 100)).toFixed(2) + '" transform="rotate(-90 75 75)"/>';
    svg += '<path id="edp' + i + '" d="M 75 ' + (75 - pr).toFixed(2) + ' A ' + pr + ' ' + pr + ' 0 1 1 75 ' + (75 + pr).toFixed(2) + ' A ' + pr + ' ' + pr + ' 0 1 1 75 ' + (75 - pr).toFixed(2) + '" fill="none"/>';
    svg += '<text class="ed-t"><textPath href="#edp' + i + '" startOffset="4" text-anchor="start">' + name + '</textPath></text>';
  });
  svg += '</svg>';
  return svg + '<div class="ed-center"><b>' + fmt(Math.round(k)) + '</b><small>ккал съедено</small><i>в плане <em>' + fmt(Math.round(plan)) + '</em></i></div>';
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
    const k = num(v.kcal ?? v.k), g = Number(t.kcal ?? t.k) || 0, plan = planned();
    const rings = hero.querySelector('.ed-rings');
    if (rings) {
      const sg = JSON.stringify(['v2', day, k, g, v.p, v.f, v.c, t.p, t.f, t.c, plan]);
      if (rings.dataset.fsig !== sg) { rings.innerHTML = ringsHtml(k, g, v, t, plan); rings.dataset.fsig = sg; }
    }
    const rows = [['Белки', 'p'], ['Жиры', 'f'], ['Углеводы', 'c']].map(([L, key]) => [L, key, r1(v[key]), Number(t[key]) > 0 ? r1(t[key]) : 0]);
    const sig = rows.map(r => r[2] + '/' + r[3]).join('|');
    let lg = card.querySelector('.ed-legend');
    if (lg && lg.dataset.sig === sig && lg.previousElementSibling === hero) return;
    if (!lg) { lg = document.createElement('div'); lg.className = 'ed-legend'; }
    lg.dataset.sig = sig;
    lg.innerHTML = rows.map(([L, key, val, goal]) => '<div class="ed-lg"><div class="nm" style="color:' + COL[key] + '"><u></u><span>' + L + '</span></div><div class="vl" style="color:' + COL[key] + '">' + fmt(val) + ' г</div><div class="gl">' + (goal ? 'из ' + fmt(goal) + ' г' : 'цель не задана') + '</div></div>').join('');
    hero.after(lg);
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
window.addEventListener('pageshow', sched);
})();
