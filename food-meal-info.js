/* Иконка i справа от названия приёма пищи (#meal-picker .meal-pick-title; разметку строит meal-picker.js; высота и расположение полей — food-meals-clean.js).
   По нажатию открывается окно на весь экран (отступы 5 px со всех сторон): ориентир на приём (доля 25/35/30/10% от дневных целей из анкеты, как в meal-picker.js).
   Если за этот приём уже что-то съедено (window.__mealEaten из food-meals-clean.js), в плитках показывается остаток (перебор — со знаком + красным), строкой ниже — норма и съеденное,
   а три блюда подбираются под ОСТАТОК (при остатке < 40 ккал блюда не предлагаются). Средняя порция: FD[].pc.g, иначе 250 г.
   Кнопки блюд (.mi-d) оформлены как строка запланированной еды (.plan-ent из food-meal-plan.js). Нажатие на блюдо открывает его в каталоге:
   сначала переключается базовая единица (г или мл), затем в поле количества проставляются граммы. */
(() => {
'use strict';
if (window.__foodMealInfo) return;
window.__foodMealInfo = true;
const MEALS = [['Завтрак', .25], ['Обед', .35], ['Ужин', .30], ['Перекус', .10]];
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const r0 = v => Math.round(Number(v) || 0);
const r1 = v => Math.round((Number(v) || 0) * 10) / 10;
const css = document.createElement('style');
css.id = 'food-meal-info-style';
css.textContent = [
  '#meal-picker .meal-pick-title{display:flex;align-items:center;gap:10px}',
  '#meal-picker .mp-i{flex:none;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;border:1.5px solid #d5f65a;background:rgba(213,246,90,.1);color:#d5f65a;font:italic 700 15px/1 Georgia,"Times New Roman",serif;letter-spacing:0;cursor:pointer;-webkit-tap-highlight-color:transparent}',
  '#meal-picker .mp-i:active{transform:scale(.92)}',
  'html:root:root body #mp-info[open]{position:fixed!important;left:5px!important;right:5px!important;top:max(5px,env(safe-area-inset-top,0px))!important;bottom:max(5px,env(safe-area-inset-bottom,0px))!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important;display:flex!important;flex-direction:column;border:1px solid rgba(178,232,207,.22)!important;border-radius:28px!important}',
  '#mp-info{padding:0;background:radial-gradient(120% 40% at 50% -6%,rgba(198,248,92,.14),transparent 62%),linear-gradient(180deg,#0d2620,#081713);color:#eef7f2;font:14px/1.4 system-ui,-apple-system,sans-serif;overflow:hidden;box-shadow:0 0 70px -14px rgba(0,0,0,.9)}',
  '#mp-info::backdrop{background:rgba(2,9,7,.72);backdrop-filter:blur(7px)}',
  '#mp-info *{box-sizing:border-box}',
  '#mp-info .mi-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:20px 18px 6px 22px;flex:none}',
  '#mp-info .mi-hd h3{margin:0;font-size:20px;font-weight:600}',
  '#mp-info .mi-x{width:40px;height:40px;flex:none;border-radius:50%;border:1px solid rgba(178,232,207,.2);background:rgba(255,255,255,.06);color:#bcd3c9;font-size:16px;cursor:pointer}',
  '#mp-info .mi-bd{flex:1 1 auto;overflow-y:auto;padding:4px 18px calc(env(safe-area-inset-bottom,0px) + 20px);-webkit-overflow-scrolling:touch}',
  '#mp-info .mi-tg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0 4px}',
  '#mp-info .mi-tg div{padding:10px 4px;border-radius:14px;background:rgba(255,255,255,.05);text-align:center}',
  '#mp-info .mi-tg b{display:block;font-size:19px;font-weight:700;line-height:1.2}',
  '#mp-info .mi-tg small{display:block;color:#98b5aa;font-size:11.5px}',
  '#mp-info .mi-tg .over b{color:#ff6b7a!important}',
  '#mp-info .mi-sub{margin:8px 2px 0;color:#98b5aa;font-size:12.5px}',
  '#mp-info .mi-lab{margin:16px 2px 8px;font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#7f9d92}',
  '#mp-info .mi-d{display:grid;grid-template-columns:minmax(0,1fr) auto 38px;gap:10px;align-items:center;width:100%;min-width:0;margin:0 0 8px;padding:12px;border-radius:16px;border:1px dashed rgba(127,208,255,.55);background:rgba(127,208,255,.07);color:inherit;font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}',
  '#mp-info .mi-m{min-width:0}',
  '#mp-info .mi-m b{display:block;font-size:15px;line-height:1.3;font-weight:700;overflow-wrap:anywhere}',
  '#mp-info .mi-m small{display:block;margin-top:2px;font-size:11px;color:#98b5aa}',
  '#mp-info .mi-st{font-weight:800;color:#7fd0ff}',
  '#mp-info .mi-k{min-width:0;text-align:right}',
  '#mp-info .mi-k>b{display:inline;font-size:20px;line-height:1.1;font-weight:700}',
  '#mp-info .mi-k>small{display:inline;margin-left:4px;font-size:11px;color:#98b5aa}',
  '#mp-info .mi-k .ec-mac{display:inline-flex;margin:0 0 0 10px;vertical-align:baseline;justify-content:flex-end}',
  '#mp-info .mi-go{width:38px;height:38px;border-radius:50%;border:2px solid rgba(127,208,255,.75);color:#7fd0ff;font-size:22px;font-weight:600;line-height:1;display:flex;align-items:center;justify-content:center}',
  '@media(max-width:480px){#mp-info .mi-d{grid-template-columns:minmax(0,1fr) 38px;gap:6px 10px;padding:10px}#mp-info .mi-k{grid-column:1;grid-row:2;text-align:left}#mp-info .mi-k>b{font-size:18px}#mp-info .mi-k .ec-mac{justify-content:flex-start}#mp-info .mi-go{grid-column:2;grid-row:1 / span 2}}',
  '#mp-info .mi-note{margin:10px 2px 0;color:#7f9d92;font-size:11.5px;line-height:1.4}'
].join('\n');
document.head.appendChild(css);

function inject() {
  document.querySelectorAll('#meal-picker .meal-pick-title').forEach(t => {
    if (t.querySelector('.mp-i')) return;
    const i = document.createElement('span');
    i.className = 'mp-i';
    i.setAttribute('role', 'button');
    i.tabIndex = 0;
    i.setAttribute('aria-label', 'Ориентир на приём пищи');
    i.textContent = 'i';
    t.appendChild(i);
  });
}
let raf = 0;
const sched = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; try { inject(); } catch (e) {} }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
sched();

function foods() {
  let a = [];
  try { if (typeof FD !== 'undefined' && Array.isArray(FD)) a = a.concat(FD); } catch (e) {}
  ['setup_fav_foods', 'setup_ai_foods'].forEach(k => { try { a = a.concat(JSON.parse(localStorage.getItem(k) || '[]')); } catch (e) {} });
  return a.filter(f => f && f.n && Number(f.k) > 0);
}
const isDish = f => f.dish || f.kd === 'dish' || f.kind === 'dish' || f.type === 'dish' || f.kind === 'Блюдо';
function score(f, tg, meal) {
  const g = Number(f.pc && f.pc.g) || 250, m = g / 100;
  const k = f.k * m, p = (f.p || 0) * m, fa = (f.f || 0) * m, c = (f.u || 0) * m;
  let err = 2 * Math.abs(k / tg.k - 1) + (tg.p > 0 ? 1.5 * Math.abs(p / tg.p - 1) : 0) + (tg.f > 0 ? .8 * Math.abs(fa / tg.f - 1) : 0) + (tg.c > 0 ? .8 * Math.abs(c / tg.c - 1) : 0);
  const cat = String(f.cat || f.category || '').toLowerCase();
  if (/завтрак/.test(cat)) err += meal === 'Завтрак' ? -.4 : .6;
  if (meal === 'Обед' && /суп|горяч/.test(cat)) err -= .15;
  if (meal === 'Перекус' && /десерт|перекус|закуск/.test(cat)) err -= .2;
  return { f, g, k, p, fa, c, err };
}
function pick(tg, meal) {
  const seen = new Set(), all = [];
  foods().forEach(f => { if (seen.has(f.n)) return; seen.add(f.n); all.push(f); });
  const tiers = [[true, .55, 1.35], [true, .3, 1.8], [false, .3, 1.8]];
  for (const [dishOnly, lo, hi] of tiers) {
    const res = all.filter(f => !dishOnly || isDish(f)).map(f => score(f, tg, meal)).filter(x => x.k >= tg.k * lo && x.k <= tg.k * hi).sort((a, b) => a.err - b.err).slice(0, 3);
    if (res.length >= 3) return res;
    if (tiers[tiers.length - 1][0] === dishOnly && res.length) return res;
  }
  return [];
}

const BASE_UNIT = /^(г|гр|грамм\w*|мл|миллил\w*)\.?$/i;
function baseUnitBtn(dlg) {
  const cands = Array.from(dlg.querySelectorAll('.fam-chips button, .fam-chips .fam-chip, [data-act="unit"], [data-u="g"], [data-unit="g"]'));
  return cands.find(c => BASE_UNIT.test((c.textContent || '').trim()) || c.dataset.u === 'g' || c.dataset.unit === 'g' || c.dataset.u === 'ml' || c.dataset.unit === 'ml') || null;
}
async function openDish(name, meal, g) {
  if (typeof window.foodOpenMealWindow !== 'function') return;
  window.foodOpenMealWindow(meal);
  await wait(260);
  const inp = document.getElementById('fam-input');
  if (!inp) return;
  inp.value = name;
  inp.dispatchEvent(new Event('input', { bubbles: true }));
  await wait(420);
  const r = Array.from(document.querySelectorAll('#food-add-dialog .fam-row[data-act="pick"]')).find(el => el.dataset.key === name);
  if (!r) return;
  r.click();
  await wait(300);
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg) return;
  const ub = baseUnitBtn(dlg);
  if (ub && !ub.classList.contains('on')) { ub.click(); await wait(220); }
  const gi = dlg.querySelector('input.fam-g');
  if (gi && g > 0) { gi.value = String(g); gi.dispatchEvent(new Event('input', { bubbles: true })); gi.dispatchEvent(new Event('change', { bubbles: true })); }
}

function openInfo(idx) {
  const [meal, share] = MEALS[idx] || MEALS[0];
  let d = document.getElementById('mp-info');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'mp-info';
    document.body.appendChild(d);
    d.addEventListener('click', e => {
      if (e.target === d || (e.target.closest && e.target.closest('.mi-x'))) { d.close(); return; }
      const b = e.target.closest && e.target.closest('.mi-d');
      if (b) { const n = b.dataset.n, mm = b.dataset.m, g = Number(b.dataset.g) || 0; d.close(); openDish(n, mm, g); }
    });
  }
  let t = null;
  try { t = targets(S.profile); } catch (e) {}
  const K = t && Number(t.kcal ?? t.k);
  let body;
  if (!K || !(K > 0)) {
    body = '<div class="mi-sub">Заполните анкету в «Мои цели», чтобы увидеть ориентир и подбор блюд.</div>';
  } else {
    const full = { k: K * share, p: (Number(t.p) || 0) * share, f: (Number(t.f) || 0) * share, c: (Number(t.c) || 0) * share };
    const ea = window.__mealEaten ? window.__mealEaten(meal) : { k: 0, p: 0, f: 0, c: 0 };
    const had = ea.k > 0 || ea.p > 0 || ea.f > 0 || ea.c > 0;
    const rem = { k: full.k - ea.k, p: full.p - ea.p, f: full.f - ea.f, c: full.c - ea.c };
    const tile = (v, col, lab) => v >= -0.5 ? '<div><b style="color:' + col + '">' + r0(v) + '</b><small>' + lab + '</small></div>' : '<div class="over"><b>+' + r0(-v) + '</b><small>' + lab + ' · перебор</small></div>';
    const tiles = tile(rem.k, '#eef7f2', 'ккал') + tile(rem.p, '#56ccf2', 'Б, г') + tile(rem.f, '#f2c94c', 'Ж, г') + tile(rem.c, '#bb6bd9', 'У, г');
    const pct = Math.round(share * 100);
    const sub = had
      ? 'Осталось с учётом съеденного. Норма приёма (' + pct + '% дня): ' + r0(full.k) + ' ккал · Б ' + r0(full.p) + ' · Ж ' + r0(full.f) + ' · У ' + r0(full.c) + '. Съедено: ' + r0(ea.k) + ' ккал · Б ' + r1(ea.p) + ' · Ж ' + r1(ea.f) + ' · У ' + r1(ea.c) + '. Знак «+» — перебор.'
      : 'Это ' + pct + '% дневного ориентира из анкеты.';
    const need = had ? { k: Math.max(0, rem.k), p: Math.max(0, rem.p), f: Math.max(0, rem.f), c: Math.max(0, rem.c) } : full;
    const enough = had && need.k < 40;
    const list = enough ? [] : pick(need, meal);
    body = '<div class="mi-tg">' + tiles + '</div><div class="mi-sub">' + sub + '</div>' +
      '<div class="mi-lab">' + (had ? 'Подходящие блюда · чтобы добрать остаток' : 'Подходящие блюда · средняя порция') + '</div>' +
      (enough ? '<div class="mi-sub">' + (rem.k < -0.5 ? 'Норма этого приёма превышена, добавлять блюда не нужно.' : 'Норма этого приёма выполнена.') + '</div>' : '') +
      (list.length ? list.map(x => '<button type="button" class="mi-d" data-n="' + E(x.f.n) + '" data-m="' + meal + '" data-g="' + r0(x.g) + '"><span class="mi-m"><b>' + E(x.f.n) + '</b><small><span class="mi-st">Подходит</span> · ' + r0(x.g) + ' г</small></span><span class="mi-k"><b>' + r0(x.k) + '</b><small>ккал</small><span class="ec-mac"><i class="p">Б ' + r1(x.p) + '</i><i class="f">Ж ' + r1(x.fa) + '</i><i class="c">У ' + r1(x.c) + '</i></span></span><span class="mi-go" aria-hidden="true">+</span></button>').join('') : (enough ? '' : '<div class="mi-sub">Подходящих блюд в каталоге не нашлось.</div>')) +
      '<div class="mi-note">Условное распределение дневного ориентира, не обязательная норма и не медицинская рекомендация. КБЖУ блюд ориентировочные. Учитывайте ограничения из анкеты.</div>';
  }
  d.innerHTML = '<div class="mi-hd"><h3>Ориентир · ' + meal + '</h3><button type="button" class="mi-x" aria-label="Закрыть">✕</button></div><div class="mi-bd">' + body + '</div>';
  if (!d.open) d.showModal();
}

window.addEventListener('click', e => {
  const i = e.target && e.target.closest && e.target.closest('#meal-picker .mp-i');
  if (!i) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const b = i.closest('.meal-pick');
  openInfo(b ? Number(b.dataset.mealIndex) || 0 : 0);
}, true);
})();
