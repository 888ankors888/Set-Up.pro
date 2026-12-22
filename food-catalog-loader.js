/* Загрузчик единого каталога: читает catalog.json и добавляет записи в FD (название, КБЖУ на 100 г, тип cat, кухня cx, группа grp, порция pc). catalog.json — единственный источник каталога: у уже существующих в FD записей тип, категория, кухня, группа и порция перезаписываются данными из catalog.json. Дополнительно cuisine-detail.json заменяет общие кухни asian/european на отдельные кухни стран (японская, итальянская и т.д.; в названии указано, к какой группе они относятся) и подключает food-cuisine-icons.js; если файла нет — каталог работает как раньше. */
(() => {
'use strict';
if (window.__foodCatalogLoader) return;
window.__foodCatalogLoader = true;
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
function getFD() { try { return typeof FD !== 'undefined' && Array.isArray(FD) ? FD : null; } catch (e) { return null; } }
function apply(data, arr, det) {
  const cats = Object.assign({}, data.cats, { snack: 'Закуски' });
  const sub = (det && det.map) || {};
  const byName = new Map();
  arr.forEach(f => { if (f && f.n) byName.set(norm(f.n), f); });
  let added = 0;
  data.items.forEach(it => {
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
  const cu = Object.assign({}, data.cuisines || {});
  if (det && det.map) { delete cu.asian; delete cu.european; Object.assign(cu, det.cuisines || {}); }
  window.FoodCatalogMeta = { ver: data.ver, count: data.count, cats: data.cats, grps: data.grps || {}, cuisines: cu };
  window.FOOD_CATALOG_ADDED = added;
  if (det && !document.getElementById('food-cuisine-icons-js')) {
    try { const s = document.createElement('script'); s.id = 'food-cuisine-icons-js'; s.src = 'food-cuisine-icons.js?v=1'; document.head.appendChild(s); } catch (e) {}
  }
  try { document.dispatchEvent(new CustomEvent('food-catalog-ready', { detail: { added } })); } catch (e) {}
}
let tries = 0;
const loadCatalog = fetch('catalog.json?v=2', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
const loadDetail = fetch('cuisine-detail.json?v=2', { cache: 'no-cache' })
  .then(r => (r.ok ? r.json() : null))
  .catch(() => null);
Promise.all([loadCatalog, loadDetail])
  .then(res => {
    const data = res[0], det = res[1];
    if (!data || !Array.isArray(data.items) || !data.items.length) throw new Error('format');
    const run = () => {
      const arr = getFD();
      if (arr) { apply(data, arr, det); return; }
      if (++tries > 40) { try { console.warn('catalog: FD не найден'); } catch (e) {} return; }
      setTimeout(run, 250);
    };
    run();
  })
  .catch(e => { try { console.warn('catalog.json не загружен', e); } catch (x) {} });
})();
