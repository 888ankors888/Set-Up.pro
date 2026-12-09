/* Загрузчик единого каталога: читает catalog.json и добавляет записи в FD (название, КБЖУ на 100 г, тип cat, кухня cx, группа grp, порция pc). Если файл не загрузился, подключает три прежних файла каталога. */
(() => {
'use strict';
if (window.__foodCatalogLoader) return;
window.__foodCatalogLoader = true;
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const OLD = [['food-catalog-extra-js', 'food-catalog-extra.js?v=1'], ['food-catalog-cuisines-js', 'food-catalog-cuisines.js?v=1'], ['food-catalog-uzbek-js', 'food-catalog-uzbek.js?v=1']];
function legacy() {
  OLD.forEach(([id, src]) => {
    if (document.getElementById(id)) return;
    const s = document.createElement('script');
    s.id = id; s.src = src;
    document.head.appendChild(s);
  });
}
function getFD() { try { return typeof FD !== 'undefined' && Array.isArray(FD) ? FD : null; } catch (e) { return null; } }
function apply(data, arr) {
  const cats = Object.assign({}, data.cats, { snack: 'Закуски' });
  const byName = new Map();
  arr.forEach(f => { if (f && f.n) byName.set(norm(f.n), f); });
  let added = 0;
  data.items.forEach(it => {
    const have = byName.get(norm(it.n));
    if (have) {
      if (!have.id) have.id = it.id;
      if (!have.cat && cats[it.cat]) have.cat = cats[it.cat];
      if (!have.grp && it.grp) have.grp = it.grp;
      if (!have.cx && it.cx) have.cx = it.cx;
      return;
    }
    const e = { id: it.id, n: it.n, k: it.k, p: it.p, f: it.f, u: it.u, cat: cats[it.cat] || it.cat, kd: it.kd };
    if (it.grp) e.grp = it.grp;
    if (it.cx) e.cx = it.cx;
    if (it.pc) e.pc = it.pc;
    arr.push(e);
    byName.set(norm(e.n), e);
    added++;
  });
  window.FoodCatalogMeta = { ver: data.ver, count: data.count, cats: data.cats, grps: data.grps || {}, cuisines: data.cuisines || {} };
  window.FOOD_CATALOG_ADDED = added;
  try { document.dispatchEvent(new CustomEvent('food-catalog-ready', { detail: { added } })); } catch (e) {}
}
let tries = 0;
fetch('catalog.json?v=1', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
  .then(data => {
    if (!data || !Array.isArray(data.items) || !data.items.length) throw new Error('format');
    const run = () => {
      const arr = getFD();
      if (arr) { apply(data, arr); return; }
      if (++tries > 40) { legacy(); return; }
      setTimeout(run, 250);
    };
    run();
  })
  .catch(() => legacy());
})();
