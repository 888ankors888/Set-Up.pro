/* После «+» или кнопки добавления в окне каталога:
   0) как только новая запись появилась (съеденная или план), окно #food-add-dialog закрывается само (без крестика);
   1) экран прокручивается к новой записи (съеденная .ent[data-ec] или плановая .plan-ent) и подсвечивает её;
   2) если добавлено блюдо, найденное через ИИ (его имя есть в localStorage setup_ai_foods или у записи признак ИИ) и оно ещё не в избранном,
      показывается предложение «Сохранить в избранное?». Сохраняется тем же путём, что и сердечко в каталоге
      (временная кнопка [data-act="fav"] внутри #food-add-dialog), чтобы не рассинхронизировать список в памяти; запасной вариант — прямая запись в setup_fav_foods. */
(() => {
'use strict';
if (window.__foodScrollNew) return;
window.__foodScrollNew = true;
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const say = m => { try { toast(m); } catch (e) {} };
const r1 = v => Math.round((Number(v) || 0) * 10) / 10;
const css = document.createElement('style');
css.id = 'food-scroll-new-style';
css.textContent = [
  '@keyframes fnFlash{0%{box-shadow:0 0 0 0 rgba(198,248,92,.85),inset 0 0 0 2px rgba(198,248,92,.9)}100%{box-shadow:0 0 0 16px rgba(198,248,92,0),inset 0 0 0 2px rgba(198,248,92,0)}}.fn-flash{animation:fnFlash 1.4s ease-out 1}',
  '#fn-fav{width:min(440px,100vw);margin:auto auto 0;padding:0;border:1px solid rgba(178,232,207,.22);border-bottom:0;border-radius:28px 28px 0 0;background:radial-gradient(120% 40% at 50% -6%,rgba(198,248,92,.14),transparent 62%),linear-gradient(180deg,#0d2620,#081713);color:#eef7f2;font:14px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 -24px 70px -14px rgba(0,0,0,.9)}',
  '#fn-fav::backdrop{background:rgba(2,9,7,.6);backdrop-filter:blur(5px)}',
  '#fn-fav *{box-sizing:border-box}',
  '#fn-fav .fv-in{padding:22px 20px calc(env(safe-area-inset-bottom,0px) + 20px)}',
  '#fn-fav h3{margin:0 0 6px;font-size:20px;font-weight:600}',
  '#fn-fav p{margin:0 0 12px;color:#98b5aa;font-size:13.5px}',
  '#fn-fav .fv-row{padding:10px 12px;margin-bottom:8px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(178,232,207,.14)}',
  '#fn-fav .fv-row b{display:block;font-size:15px;font-weight:500;overflow-wrap:anywhere}',
  '#fn-fav .fv-row small{display:block;margin-top:2px;color:#98b5aa;font-size:12.5px}',
  '#fn-fav .fv-go,#fn-fav .fv-no{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;margin-top:10px;border-radius:15px;font:500 15px system-ui,sans-serif;cursor:pointer}',
  '#fn-fav .fv-go{border:0;background:linear-gradient(135deg,#dcff85,#b5ec3f);color:#0a1914;box-shadow:0 12px 26px -12px rgba(198,248,92,.7)}',
  '#fn-fav .fv-no{border:1px solid rgba(178,232,207,.2);background:transparent;color:#bcd3c9}'
].join('');
document.head.appendChild(css);
const parse = k => { try { const a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
const planAll = () => parse('setup_meal_plan');
const entAll = () => { try { return S.entries || []; } catch (e) { return []; } };
const snap = () => ({ e: new Set(entAll().map(x => String(x.id))), p: new Set(planAll().map(x => String(x && x.id))) });
const wait = ms => new Promise(r => setTimeout(r, ms));
const isFav = n => parse('setup_fav_foods').some(f => f && f.n === n);

function saveFav(c) {
  if (isFav(c.n)) return true;
  const dlg = document.getElementById('food-add-dialog');
  if (dlg) {
    const b = document.createElement('button');
    b.type = 'button'; b.hidden = true; b.dataset.act = 'fav'; b.dataset.key = c.n;
    dlg.appendChild(b);
    try { b.click(); } catch (e) {}
    b.remove();
    if (isFav(c.n)) return true;
  }
  try {
    const a = parse('setup_fav_foods').filter(f => f && f.n);
    const base = c.food || (c.g > 0 ? { n: c.n, k: r1(c.k / c.g * 100), p: r1(c.p / c.g * 100), f: r1(c.f / c.g * 100), u: r1(c.c / c.g * 100), ai: true } : null);
    if (!base) return false;
    a.push({ n: base.n, k: base.k, p: base.p, f: base.f, u: base.u, kd: base.kd, pc: base.pc, ai: base.ai });
    localStorage.setItem('setup_fav_foods', JSON.stringify(a));
    say('Добавлено в избранное');
    return true;
  } catch (e) { return false; }
}

function candidates(newE, newP) {
  const ai = parse('setup_ai_foods'), out = [], seen = new Set();
  const add = (name, o, flagged) => {
    if (!name || seen.has(name) || isFav(name)) return;
    const food = ai.find(f => f && f.n === name);
    if (!food && !flagged) return;
    seen.add(name);
    out.push({ n: name, k: Math.round(o.k || 0), p: r1(o.p), f: r1(o.f), c: r1(o.c), g: Math.round(o.g || 0), food });
  };
  const ents = entAll();
  newE.forEach(id => { const e = ents.find(x => String(x.id) === id); if (e) add(e.name, e, e.ai === true || e.src === 'ai' || e.source === 'ai'); });
  const plan = planAll();
  newP.forEach(id => { const it = plan.find(x => x && String(x.id) === id); if (it) add(it.name, it, false); });
  return out;
}

function offerFav(list) {
  if (!list.length) return;
  let d = document.getElementById('fn-fav');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'fn-fav';
    document.body.appendChild(d);
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
  }
  d.innerHTML = '<div class="fv-in"><h3>Сохранить в избранное?</h3><p>' + (list.length > 1 ? 'Эти блюда найдены через ИИ. Добавим их в ваши блюда, чтобы находить быстро.' : 'Блюдо найдено через ИИ и добавлено. Добавим его в ваши блюда в избранных, чтобы находить быстро.') + '</p>' +
    list.map(c => '<div class="fv-row"><b>' + E(c.n) + '</b><small>' + c.g + ' г · ' + c.k + ' ккал · Б ' + c.p + ' · Ж ' + c.f + ' · У ' + c.c + '</small></div>').join('') +
    '<button type="button" class="fv-go">Сохранить в избранное</button><button type="button" class="fv-no">Не сейчас</button></div>';
  d.querySelector('.fv-no').onclick = () => d.close();
  d.querySelector('.fv-go').onclick = () => {
    const ok = list.map(saveFav).every(Boolean);
    if (!ok) say('Не всё удалось сохранить в избранное');
    d.close();
  };
  if (!d.open) d.showModal();
}

let running = false;
async function follow(before) {
  if (running) return;
  running = true;
  try {
    let newE = [], newP = [];
    for (let i = 0; i < 10 && !newE.length && !newP.length; i++) {
      await wait(i ? 200 : 250);
      newE = entAll().map(x => String(x.id)).filter(id => !before.e.has(id));
      newP = planAll().map(x => String(x && x.id)).filter(id => !before.p.has(id));
    }
    if (!newE.length && !newP.length) return;
    const dlg = document.getElementById('food-add-dialog');
    if (dlg && dlg.open) { try { dlg.close(); } catch (e) {} }
    await wait(120);
    let row = null;
    for (let i = 0; i < 14 && !row; i++) {
      row = newE.length ? document.querySelector('.meal-record-list .ent[data-ec="' + newE[0] + '"]') : document.querySelector('.plan-ent[data-plan-id="' + newP[0] + '"]');
      if (!row) await wait(150);
    }
    if (row) {
      row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      row.classList.remove('fn-flash');
      void row.offsetWidth;
      row.classList.add('fn-flash');
      setTimeout(() => row.classList.remove('fn-flash'), 1600);
    }
    const cand = candidates(newE, newP);
    if (cand.length) { await wait(row ? 900 : 200); offerFav(cand); }
  } finally { running = false; }
}
window.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('#food-add-dialog [data-act="quick"], #food-add-dialog [data-act="add"], #food-add-dialog .fam-primary');
  if (!b) return;
  follow(snap());
}, true);
})();
