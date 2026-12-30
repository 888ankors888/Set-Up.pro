/* Оформление кнопок карточки блюда и экрана рецепта: один ряд («Добавить» с текстом + иконки рецепта, избранного, заказа), SVG-иконки, стекло. */
(() => {
'use strict';
if (document.getElementById('food-ui-polish-style')) return;
const svg = (body, fill) => `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='${fill ? 'black' : 'none'}' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${body}</svg>")`;
const I = {
  heart: svg("<path d='M12 20.5s-7-4.4-9.2-8.6C1.1 8.6 3.2 5 6.8 5c2.1 0 3.8 1.1 5.2 2.8C13.4 6.1 15.1 5 17.2 5c3.6 0 5.7 3.6 4 6.9-2.2 4.2-9.2 8.6-9.2 8.6Z'/>"),
  heartOn: svg("<path d='M12 20.5s-7-4.4-9.2-8.6C1.1 8.6 3.2 5 6.8 5c2.1 0 3.8 1.1 5.2 2.8C13.4 6.1 15.1 5 17.2 5c3.6 0 5.7 3.6 4 6.9-2.2 4.2-9.2 8.6-9.2 8.6Z'/>", true),
  book: svg("<path d='M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z'/><path d='M8 7h7M8 11h7'/>"),
  cart: svg("<path d='M3 4h2l2.4 11h10.2l2-8H6.2'/><circle cx='9' cy='20' r='1.3'/><circle cx='17' cy='20' r='1.3'/>"),
  play: svg("<path d='M8 5v14l11-7z'/>", true),
  bag: svg("<path d='M5 8h14l-1 12H6L5 8Z'/><path d='M9 8V6a3 3 0 0 1 6 0v2'/>"),
  clock: svg("<circle cx='12' cy='12' r='9'/><path d='M12 7v5l3 2'/>"),
  plus: svg("<path d='M12 5v14M5 12h14'/>")
};
const css = document.createElement('style');
css.id = 'food-ui-polish-style';
css.textContent = `
body .fr-btn{position:relative;display:flex!important;align-items:center;justify-content:center;gap:9px;width:100%;min-width:0;min-height:52px;padding:0 12px!important;margin:0;border-radius:17px;border:1px solid rgba(178,232,207,.18)!important;background:linear-gradient(160deg,#16403a 0%,#0e2822 100%)!important;color:#d8ece3!important;font-size:0!important;line-height:0;font-weight:700;letter-spacing:.01em;overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 10px 22px -12px rgba(0,0,0,.75);-webkit-tap-highlight-color:transparent;transition:transform .16s cubic-bezier(.22,1.15,.36,1),border-color .18s,box-shadow .18s,background .18s,color .18s}
body .fr-btn::before{content:'';flex:none;width:20px;height:20px;background:currentColor;color:#c6f85c;-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}
body .fr-btn::after{content:var(--t);font-size:13.5px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
body .fr-btn:hover{border-color:rgba(198,248,92,.5)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 12px 26px -12px rgba(198,248,92,.35)}
body .fr-btn:active{transform:scale(.96)}
body .fr-btn[data-fr=fav],body .fr-btn[data-fr=fav2]{--i:${I.heart};--t:'В избранное'}
body .fr-btn[data-fr=fav].on,body .fr-btn[data-fr=fav2].on{--i:${I.heartOn};--t:'В избранном';background:linear-gradient(160deg,rgba(198,248,92,.26),rgba(198,248,92,.08))!important;border-color:rgba(198,248,92,.7)!important;color:#eaffb3!important}
body .fr-btn[data-fr=recipe]{--i:${I.book};--t:'Рецепт';background:linear-gradient(160deg,rgba(198,248,92,.2),rgba(198,248,92,.05))!important;border-color:rgba(198,248,92,.45)!important;color:#f1ffd0!important}
body .fr-btn[data-fr=eda],body .fr-btn[data-fr=eda2]{--i:${I.bag};--t:'Заказать'}
body .fr-btn[data-fr=eda2]{--t:'Заказать блюдо'}
body .fr-btn[data-fr=buy]{--i:${I.cart};--t:'Продукты в Лавке'}
body .fr-btn[data-fr=yt]{--i:${I.play};--t:'Видео рецепта'}
body .fr-btn[data-fr=yt]::before{color:#ff6b6b}
body .fr-btn.pri{font-size:15px!important;line-height:1.2;min-height:56px;border-radius:19px;border:0!important;background:linear-gradient(135deg,#dcff85 0%,#b5ec3f 100%)!important;color:#0a1914!important;font-weight:800;box-shadow:0 14px 30px -10px rgba(198,248,92,.65),inset 0 1px 0 rgba(255,255,255,.55)}
body .fr-btn.pri::before{color:#0a1914;--i:${I.plus}}
body .fr-btn.pri::after{content:none}
body .fr-btn.pri:hover{box-shadow:0 16px 34px -10px rgba(198,248,92,.8),inset 0 1px 0 rgba(255,255,255,.6)}
/* один ряд в карточке */
#food-add-dialog .fr-actions{display:none!important}
#food-add-dialog .fr-row{display:flex;align-items:stretch;gap:10px;width:100%;margin:12px 0 0;box-sizing:border-box}
#food-add-dialog .fr-row>.fam-primary{flex:1 1 auto;width:auto;min-width:0;min-height:56px;margin:0;font-size:15px;font-weight:800}
body #food-add-dialog .fr-row .fr-btn.ic{flex:none;width:56px;min-width:56px;height:56px;min-height:56px;padding:0!important;border-radius:18px;gap:0}
body #food-add-dialog .fr-row .fr-btn.ic::after{content:none}
body #food-add-dialog .fr-row .fr-btn.ic::before{width:23px;height:23px}
#food-add-dialog .fr-sched{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-width:0;margin:12px 0 0;padding:9px 14px;border-radius:999px;background:rgba(198,248,92,.08);border:1px solid rgba(198,248,92,.22);color:#b9d1c6;font-size:12px;line-height:1.3;text-align:center;box-sizing:border-box}
#food-add-dialog .fr-sched::before{content:'';width:15px;height:15px;flex:none;background:#c6f85c;-webkit-mask:${I.clock} center/contain no-repeat;mask:${I.clock} center/contain no-repeat}
#food-add-dialog .fr-sched b{color:#c6f85c}
#fr-recipe{border-radius:30px;border:1px solid rgba(178,232,207,.22);background:radial-gradient(120% 50% at 50% -8%,rgba(198,248,92,.14),transparent 62%),linear-gradient(180deg,#0d2620 0%,#081713 100%);box-shadow:0 34px 80px -14px rgba(0,0,0,.92),0 0 44px -16px rgba(198,248,92,.3)}
#fr-recipe .fr-head{padding:20px 18px 10px 22px}
#fr-recipe .fr-head h2{font-size:22px;font-weight:800}
#fr-recipe .fr-x{width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.06)!important;color:#bcd3c9;font-size:15px}
#fr-recipe .fr-meta span{padding:6px 12px;border-radius:999px;background:linear-gradient(160deg,#16403a,#0e2822);border:1px solid rgba(178,232,207,.18);font-weight:600}
#fr-recipe .fr-h{display:flex;align-items:center;gap:8px;margin:18px 0 10px;font-size:11.5px}
#fr-recipe .fr-h::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(198,248,92,.35),transparent)}
#fr-recipe .fr-ing{border-radius:20px;background:linear-gradient(180deg,#0f2b24,#0b211b);border-color:rgba(178,232,207,.16)}
#fr-recipe .fr-ing li{padding:10px 12px 10px 14px}
#fr-recipe .fr-ing li>span::before{content:'';display:inline-block;width:7px;height:7px;margin-right:10px;border-radius:50%;background:#c6f85c;box-shadow:0 0 8px rgba(198,248,92,.7)}
#fr-recipe .fr-ing em{font-weight:700;color:#d8ece3}
#fr-recipe .fr-ing a{display:grid;place-items:center;width:34px;height:34px;padding:0;font-size:0;border-radius:11px;background:rgba(198,248,92,.1);border:1px solid rgba(198,248,92,.3)}
#fr-recipe .fr-ing a::before{content:'';width:17px;height:17px;background:#c6f85c;-webkit-mask:${I.cart} center/contain no-repeat;mask:${I.cart} center/contain no-repeat}
#fr-recipe .fr-steps li{padding:12px 14px 12px 52px;border-radius:16px;background:linear-gradient(180deg,#0f2b24,#0b211b);border-color:rgba(178,232,207,.14);line-height:1.5}
#fr-recipe .fr-steps li::before{left:13px;top:11px;width:27px;height:27px;background:linear-gradient(135deg,#dcff85,#b5ec3f);font-size:13px;box-shadow:0 6px 14px -6px rgba(198,248,92,.7)}
#fr-recipe .fr-note{border-radius:14px;background:rgba(198,248,92,.06);border-color:rgba(198,248,92,.18)}
#fr-recipe .fr-foot{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;padding:14px 16px 18px;background:linear-gradient(180deg,rgba(8,23,19,.2),#081713 40%);border-top:1px solid rgba(178,232,207,.12)}
#fr-recipe .fr-foot .wide{grid-column:1/-1}
@media(prefers-reduced-motion:reduce){body .fr-btn{transition:none}}
`;
document.head.appendChild(css);

/* Строки списка: иконка рецепта слева от избранного (только у блюд); метка «Блюдо» заменена названием кухни, «Продукт» — подкатегорией; нажатие на метку открывает эту категорию в каталоге. */
const rrCss = document.createElement('style');
rrCss.id = 'food-row-recipe-style';
rrCss.textContent = `
#food-add-dialog .fam-rr{width:34px;height:34px;flex:none;padding:0;border-radius:11px;display:flex;align-items:center;justify-content:center;background:rgba(198,248,92,.1)!important;border:1px solid rgba(198,248,92,.32)!important;color:#c6f85c;transition:all .18s;-webkit-tap-highlight-color:transparent}
#food-add-dialog .fam-rr::before{content:'';width:18px;height:18px;background:currentColor;-webkit-mask:${I.book} center/contain no-repeat;mask:${I.book} center/contain no-repeat}
#food-add-dialog .fam-rr:hover{background:rgba(198,248,92,.2)!important;border-color:rgba(198,248,92,.6)!important}
#food-add-dialog .fam-rr:active{transform:scale(.93)}
#food-add-dialog .fam-rr[aria-busy=true]{opacity:.5;pointer-events:none}
#food-add-dialog .fam-row .fam-tag[data-nav]{cursor:pointer;flex:0 1 auto;min-width:0;max-width:52%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 8px;transition:transform .15s,border-color .15s,background .15s;-webkit-tap-highlight-color:transparent}
#food-add-dialog .fam-row .fam-tag[data-nav]:active{transform:scale(.94)}
#food-add-dialog .fam-row .fam-tag[data-nav][aria-busy=true]{opacity:.5;pointer-events:none}
@media(hover:hover){#food-add-dialog .fam-row .fam-tag[data-nav]:hover{border-color:currentColor}}
`;
document.head.appendChild(rrCss);
const rrNorm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const CX_FALLBACK = { asian: 'Азиатская', european: 'Европейская', american: 'Американская', greek: 'Греческая' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const dq = s => { const d = document.getElementById('food-add-dialog'); return d ? d.querySelector(s) : null; };
const dqa = s => { const d = document.getElementById('food-add-dialog'); return d ? Array.from(d.querySelectorAll(s)) : []; };
async function waitFor(fn, ms) {
  const t0 = Date.now();
  for (;;) {
    let v = null;
    try { v = fn(); } catch (e) { v = null; }
    if (v) return v;
    if (Date.now() - t0 > (ms || 1800)) return null;
    await sleep(40);
  }
}
let fdMap = null, fdLen = -1;
function fdFind(name) {
  let arr = null;
  try { arr = typeof FD !== 'undefined' && Array.isArray(FD) ? FD : null; } catch (e) { arr = null; }
  if (!arr) return null;
  if (!fdMap || fdLen !== arr.length) { fdMap = new Map(); arr.forEach(f => { if (f && f.n && !fdMap.has(f.n)) fdMap.set(f.n, f); }); fdLen = arr.length; }
  return fdMap.get(name) || null;
}
/* Классификатор подгрупп продуктов берём из food-categories-ui.js (те же правила, что у кнопок групп), без дублирования кода. */
let clsFn = null, clsGroups = null, clsTried = false;
function loadCls() {
  if (clsTried) return;
  clsTried = true;
  fetch('food-categories-ui.js', { cache: 'force-cache' }).then(r => (r.ok ? r.text() : '')).then(t => {
    const a = t.indexOf('const norm = s =>'), b = t.indexOf('const fs = { g: -1');
    if (a < 0 || b < 0 || b < a) return;
    const o = new Function(t.slice(a, b) + '\nreturn { cls: cls, GROUPS: GROUPS };')();
    clsFn = o.cls; clsGroups = o.GROUPS;
    schedule();
  }).catch(() => {});
}
function navInfo(f, isDish) {
  const M = window.FoodCatalogMeta || {};
  if (isDish) {
    if (f && f.cx) {
      const raw = (M.cuisines && M.cuisines[f.cx]) || CX_FALLBACK[f.cx] || '';
      const t = String(raw).replace(/\s*\(.*\)\s*$/, '').trim();
      if (t) return { t, k: 'cx', cx: f.cx };
    }
    return { t: 'Блюдо', k: 'cx', cx: '' };
  }
  if (f && f.cat && f.cat !== 'Продукты') return { t: String(f.cat), k: 'cat', cat: String(f.cat) };
  if (f && clsFn) {
    try {
      const c = clsFn(f), gr = clsGroups && clsGroups[c[0]];
      if (c[0] >= 0 && gr) {
        if (c[1] && c[1] !== 'Прочее') return { t: String(c[1]), k: 'sub', g: c[0], s: String(c[1]) };
        return { t: String(gr[0]), k: 'sub', g: c[0], s: '' };
      }
    } catch (e) {}
  }
  if (f && Array.isArray(f.sg) && f.sg[1]) return { t: String(f.sg[1]), k: 'sub', g: f.sg[0], s: String(f.sg[1]) };
  return { t: 'Продукт', k: 'sub', g: -1, s: '' };
}
function decorateRows() {
  const d = document.getElementById('food-add-dialog');
  if (!d) return;
  if (!clsTried) loadCls();
  d.querySelectorAll('.fam-row').forEach(r => {
    const isDish = !!r.querySelector('.fam-tag.dish');
    const has = r.querySelector('.fam-rr');
    if (!isDish) { if (has) has.remove(); }
    else if (!has) {
      const heart = r.querySelector('.fam-heart');
      if (heart) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'fam-rr';
        b.dataset.rr = r.dataset.key || '';
        b.setAttribute('aria-label', 'Рецепт');
        b.title = 'Рецепт';
        heart.before(b);
      }
    }
    const old = r.querySelector('.fam-rx');
    if (old) old.remove();
    const tag = r.querySelector('.fam-row-top .fam-tag');
    if (!tag) return;
    const nv = navInfo(fdFind(r.dataset.key || ''), isDish);
    if (tag.textContent !== nv.t) tag.textContent = nv.t;
    tag.title = nv.t;
    tag.setAttribute('role', 'button');
    tag.dataset.nav = nv.k;
    tag.dataset.cx = nv.cx || '';
    tag.dataset.cat = nv.cat || '';
    tag.dataset.g = nv.g == null ? '' : String(nv.g);
    tag.dataset.s = nv.s || '';
  });
}
async function toCatalog() {
  const inp = dq('#fam-input');
  if (inp && inp.value) { inp.value = ''; inp.dispatchEvent(new Event('input', { bubbles: true })); }
  const ib = dq('.fam-ib[data-mode="catalog"]');
  if (!ib) return false;
  if (!ib.classList.contains('on')) ib.click();
  return !!(await waitFor(() => dq('.fam-in>.fam-cats.ff-bar') || dq('.fam-in .fam-cats')));
}
async function clickCat(name) {
  const chip = await waitFor(() => dqa('.fam-chip[data-act="cat"]').find(c => c.dataset.cat === name));
  if (!chip) return false;
  if (!chip.classList.contains('on')) chip.click();
  return true;
}
async function goTag(ds) {
  if (!(await toCatalog())) return;
  if (ds.nav === 'cx') {
    const dc = await waitFor(() => dq('.fam-in>.fam-cats.ff-bar .fam-chip[data-ff-dish]'));
    if (!dc) return;
    if (!dc.classList.contains('on')) dc.click();
    if (!ds.cx) return;
    const ch = await waitFor(() => dqa('.fam-in .fam-chip[data-act="cx"]').find(c => c.dataset.v === ds.cx));
    if (ch && !ch.classList.contains('on')) ch.click();
    return;
  }
  if (ds.nav === 'cat') { await clickCat(ds.cat); return; }
  if (!(await clickCat('Продукты'))) return;
  const g = ds.g === '' ? -1 : Number(ds.g);
  if (!(g >= 0)) return;
  await waitFor(() => dq('.fs-row .fs-chip'));
  const all = dq('.fs-row .fs-chip.fs-all');
  if (all && !all.classList.contains('on')) {
    all.click();
    await waitFor(() => { const a = dq('.fs-row .fs-chip.fs-all'); return a && a.classList.contains('on'); });
  }
  const gc = await waitFor(() => dqa('.fs-row .fs-chip.fs-grp').find(c => c.dataset.fsG === String(g)));
  if (!gc) return;
  gc.click();
  if (!ds.s) return;
  const sc = await waitFor(() => dqa('.fs-row .fs-chip.fs-sub').find(c => c.dataset.fsS === ds.s));
  if (sc && !sc.classList.contains('on')) sc.click();
}
document.addEventListener('click', e => {
  const t = e.target;
  const tg = t && t.closest ? t.closest('#food-add-dialog .fam-row .fam-tag[data-nav]') : null;
  if (tg) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (tg.getAttribute('aria-busy') === 'true') return;
    tg.setAttribute('aria-busy', 'true');
    const ds = { nav: tg.dataset.nav, cx: tg.dataset.cx, cat: tg.dataset.cat, g: tg.dataset.g, s: tg.dataset.s };
    goTag(ds).catch(() => {}).then(() => { try { tg.removeAttribute('aria-busy'); } catch (er) {} });
    return;
  }
  const b = t && t.closest ? t.closest('.fam-rr') : null;
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  e.stopImmediatePropagation();
  const row = b.closest('.fam-row');
  const name = b.dataset.rr;
  if (!row || !name) return;
  b.setAttribute('aria-busy', 'true');
  (row.querySelector('.fam-row-main') || row).click();
  let tries = 0;
  const iv = setInterval(() => {
    tries++;
    const d = document.getElementById('food-add-dialog');
    const nm = d && d.querySelector('.fam-pname');
    const rb = d && d.querySelector('[data-fr="recipe"]');
    if (nm && rb && rrNorm(nm.textContent) === rrNorm(name)) { clearInterval(iv); b.removeAttribute('aria-busy'); rb.click(); }
    else if (tries > 30) { clearInterval(iv); b.removeAttribute('aria-busy'); }
  }, 80);
}, true);

const TITLES = { fav: 'В избранное', recipe: 'Рецепт', eda: 'Заказать' };
const ORDER = { recipe: 0, fav: 1, eda: 2 };
function restructure() {
  const d = document.getElementById('food-add-dialog');
  if (!d) return;
  const primary = Array.from(d.querySelectorAll('.fam-primary')).find(b => /^Добавить в/.test(b.textContent.trim()));
  const acts = Array.from(d.querySelectorAll('.fr-actions'));
  let row = d.querySelector('.fr-row');
  if (!primary) { if (row && !row.querySelector('.fam-primary')) row.remove(); return; }
  if (row && !row.contains(primary)) { row.remove(); row = null; }
  const btns = [], scheds = [];
  acts.forEach(a => { a.querySelectorAll('.fr-btn').forEach(b => btns.push(b)); a.querySelectorAll('.fr-sched').forEach(s => scheds.push(s)); });
  if (!row) {
    row = document.createElement('div');
    row.className = 'fr-row';
    const anchor = primary.closest('.fam-dual') || primary;
    anchor.before(row);
    row.appendChild(primary);
    if (anchor !== primary && !anchor.querySelector('.fam-primary')) anchor.style.display = 'none';
  }
  if (btns.length) {
    row.querySelectorAll('.fr-btn.ic').forEach(b => b.remove());
    btns.sort((a, b) => (ORDER[a.dataset.fr] ?? 9) - (ORDER[b.dataset.fr] ?? 9));
    btns.forEach(b => { b.classList.add('ic'); b.setAttribute('aria-label', TITLES[b.dataset.fr] || ''); b.title = TITLES[b.dataset.fr] || ''; row.appendChild(b); });
  }
  d.querySelectorAll('.fr-sched.fr-live').forEach(s => s.remove());
  const sched = scheds[0];
  if (sched) {
    sched.remove();
    if (!/Выбрано/.test(sched.textContent)) { sched.classList.add('fr-live'); row.before(sched); }
  }
}
let raf = 0;
const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { restructure(); } catch (e) {} try { decorateRows(); } catch (e) {} }); };
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
schedule();
})();
