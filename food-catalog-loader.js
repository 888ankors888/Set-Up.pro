/* Загрузчик основного каталога, детализации кухонь и этапа 3 продуктов (без группы «Готовая еда» и без ряда подгрупп Заморозки). */
(() => {
'use strict';
if (window.__foodCatalogLoader) return;
window.__foodCatalogLoader = true;
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
function getFD() { try { return typeof FD !== 'undefined' && Array.isArray(FD) ? FD : null; } catch (e) { return null; } }
const SKIP_FROZEN = new Set(['Пельмени и вареники', 'Овощи и ягоды', 'Мясо и птица', 'Рыба и морепродукты', 'Пицца и тесто', 'Лёд']);
const REMOVE = new Set(['ягоды лесные микс']);
function applyStage3(text, arr) {
  const groups = { 'Заморозка': 9, 'Чай, кофе, какао': 11, 'Вода и напитки': 12 };
  const by = new Map();
  arr.forEach(f => { if (f && f.n) by.set(norm(f.n), f); });
  let g = '', s = '', added = 0;
  text.split(/\r?\n/).forEach(line => {
    const l = line.trim();
    if (!l) return;
    const a = l.split('|').map(v => v.trim());
    if (l[0] === '#') { g = a[0].slice(1); s = a[1] || ''; return; }
    if (!(g in groups) || !s || !a[0] || (a.length !== 4 && a.length !== 5) || a.slice(1).some(v => !v)) return;
    if (g === 'Заморозка' && SKIP_FROZEN.has(s)) return;
    if (REMOVE.has(norm(a[0]))) return;
    const nums = a.slice(1).map(Number);
    if (!nums.every(v => Number.isFinite(v) && v >= 0)) return;
    const [p, f, u] = nums.slice(-3);
    const k = nums.length === 4 ? nums[0] : Math.round(4 * p + 9 * f + 4 * u);
    let item = by.get(norm(a[0]));
    if (item && (item.dish || item.kd === 'dish' || item.kind === 'dish' || item.type === 'dish' || item.kind === 'Блюдо')) return;
    if (!item) { item = { n: a[0] }; arr.push(item); by.set(norm(a[0]), item); added++; }
    Object.assign(item, { k, p, f, u, cat: 'Продукты', kd: 'food', sg: [groups[g], s] });
  });
  return added;
}
function apply(data, arr, det, stage3) {
  for (let i = arr.length - 1; i >= 0; i--) { if (arr[i] && REMOVE.has(norm(arr[i].n))) arr.splice(i, 1); }
  const cats = Object.assign({}, data.cats, { snack: 'Закуски' });
  const sub = (det && det.map) || {};
  const byName = new Map();
  arr.forEach(f => { if (f && f.n) byName.set(norm(f.n), f); });
  let added = 0;
  data.items.forEach(it => {
    if (REMOVE.has(norm(it.n))) return;
    const cx = sub[it.id] || it.cx;
    const have = byName.get(norm(it.n));
    if (have) {
      if (!have.id) have.id = it.id;
      if (it.kd) have.kd = it.kd;
      if (cats[it.cat]) have.cat = cats[it.cat];
      if (it.grp) have.grp = it.grp; else if (it.kd === 'dish') delete have.grp;
      if (cx) have.cx = cx; else delete have.cx;
      delete have.cx2;
      if (it.pc) have.pc = it.pc;
      return;
    }
    const e = { id: it.id, n: it.n, k: it.k, p: it.p, f: it.f, u: it.u, cat: cats[it.cat] || it.cat, kd: it.kd };
    if (it.grp) e.grp = it.grp;
    if (cx) e.cx = cx;
    if (it.pc) e.pc = it.pc;
    arr.push(e);
    byName.set(norm(e.n), e);
    added++;
  });
  const stage3Added = applyStage3(stage3, arr);
  window.FOOD_STAGE3_ADDED = stage3Added;
  const cu = Object.assign({}, data.cuisines || {});
  if (det && det.map) { delete cu.asian; delete cu.european; Object.assign(cu, det.cuisines || {}); }
  window.FoodCatalogMeta = { ver: data.ver, count: data.count, cats: data.cats, grps: data.grps || {}, cuisines: cu };
  window.FOOD_CATALOG_ADDED = added;
  if (det && !document.getElementById('food-cuisine-icons-js')) {
    try { const s = document.createElement('script'); s.id = 'food-cuisine-icons-js'; s.src = 'food-cuisine-icons.js?v=1'; document.head.appendChild(s); } catch (e) {}
  }
  try { document.dispatchEvent(new CustomEvent('food-catalog-ready', { detail: { added, stage3Added } })); } catch (e) {}
}
let tries = 0;
const loadCatalog = fetch('catalog.json?v=2', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
const loadDetail = fetch('cuisine-detail.json?v=2', { cache: 'no-cache' })
  .then(r => (r.ok ? r.json() : null))
  .catch(() => null);
const loadStage3 = fetch('catalog-stage3.txt?v=2', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.text(); })
  .catch(e => { console.warn('catalog-stage3.txt не загружен', e); return ''; });
Promise.all([loadCatalog, loadDetail, loadStage3])
  .then(res => {
    const data = res[0], det = res[1], stage3 = res[2];
    if (!data || !Array.isArray(data.items) || !data.items.length) throw new Error('format');
    const run = () => {
      const arr = getFD();
      if (arr) { apply(data, arr, det, stage3); return; }
      if (++tries > 40) { try { console.warn('catalog: FD не найден'); } catch (e) {} return; }
      setTimeout(run, 250);
    };
    run();
  })
  .catch(e => { try { console.warn('catalog.json не загружен', e); } catch (x) {} });
})();
