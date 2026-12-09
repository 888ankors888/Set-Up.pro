/* Загрузчик единого каталога: читает catalog.json и добавляет записи в FD (название, КБЖУ на 100 г, тип cat, кухня cx, группа grp, порция pc). catalog.json — единственный источник каталога: у уже существующих в FD записей тип, категория, кухня, группа и порция перезаписываются данными из catalog.json. */
(() => {
'use strict';
if (window.__foodCatalogLoader) return;
window.__foodCatalogLoader = true;
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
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
      if (it.kd) have.kd = it.kd;
      if (cats[it.cat]) have.cat = cats[it.cat];
      if (it.grp) have.grp = it.grp; else if (it.kd === 'dish') delete have.grp;
      if (it.cx) have.cx = it.cx; else delete have.cx;
      if (it.pc) have.pc = it.pc;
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
fetch('catalog.json?v=2', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
  .then(data => {
    if (!data || !Array.isArray(data.items) || !data.items.length) throw new Error('format');
    const run = () => {
      const arr = getFD();
      if (arr) { apply(data, arr); return; }
      if (++tries > 40) { try { console.warn('catalog: FD не найден'); } catch (e) {} return; }
      setTimeout(run, 250);
    };
    run();
  })
  .catch(e => { try { console.warn('catalog.json не загружен', e); } catch (x) {} });
})();
