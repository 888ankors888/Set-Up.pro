/* Загрузчик основного каталога, детализации кухонь и этапов 3–4 продуктов (Заморозка: полуфабрикаты, мороженое, тесто; Здоровое питание). Группы «Готовая еда», «Чай, кофе, какао» и «Вода и напитки» из продуктов убраны. */
(() => {
'use strict';
if (window.__foodCatalogLoader) return;
window.__foodCatalogLoader = true;
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
function getFD() { try { return typeof FD !== 'undefined' && Array.isArray(FD) ? FD : null; } catch (e) { return null; } }
const SKIP_FROZEN = new Set(['Пельмени и вареники', 'Овощи и ягоды', 'Мясо и птица', 'Рыба и морепродукты', 'Лёд']);
const REMOVE = new Set(['ягоды лесные микс']);
const HIDE_PARTS = [
  'протеин|гейнер|креатин|bcaa|аминокислот|изолят|предтрен|л-карнитин|спортивн[а-я]* питан|высокобелков|тофу|темпе(?![а-я])|сейтан|без глютен|безглютен|безлактоз|без лактоз|без сахар|безсахар|сахарозамен|стеви|эритрит|ксилит|заменител|чиа|спирулин|хлорелл|годжи|киноа|матча|семена льна|льнян[а-я]* семен|псиллиум|баобаб|ацаи|семена конопл|диетическ|отруб|клетчатк',
  'ролл|суши|сашими|гункан|поке(?![а-я])|сэндвич|сендвич|бургер|шаурм|шаверм|хот-дог|хотдог|бутерброд|сандвич|буррито|кесадил|тако(?![а-я])|пицц|суп|борщ|щи(?![а-я])|солянк|рассольник|харчо|уха(?![а-я])|окрошк|лагман|том ям|ботвинь|похлебк|свекольник|плов|гуляш|рагу|омлет|яичниц|сырник|оладь|оладушк|драник|бефстроганов|шницел|отбивн|жульен|запеканк|пюре картофел|картофельн[а-я]* пюре|картофель (жарен|запечен|отварн|по-)|блины|блинчик|оливье|винегрет|цезарь|мимоз|салат (греческ|крабов|с |из |овощн|фруктов|капуст)|греческ[а-я]* салат|закуск|канапе|форшмак|готов[а-я]* (блюд|еда)|полуготов|ланч',
  'какао|горячий шоколад|цикор|кофе|чай(?![а-я])|чая(?![а-я])|чаи(?![а-я])|чаю(?![а-я])|капсул|3 в 1|3в1',
  'холодн[а-я]* чай|чай холодн|айс-ти|айс ти|энергетик|энергетическ|ред булл|изотоник|спортивн[а-я]* напит|квас|морс|компот|кисель|сок(?![а-я])|сока(?![а-я])|соки(?![а-я])|нектар(?![а-я])|смузи|фреш|газиров|лимонад|кола(?![а-я])|колу(?![а-я])|пепси|спрайт|фанта|тоник|содов|тархун|байкал|вода(?![а-я])|воды(?![а-я])|воду(?![а-я])|минеральн|питьев[а-я]* вод'
].map(p => new RegExp('(?:^|[^а-я])(?:' + p + ')'));
const HIDE_KEEP = /заморож|быстрого приготов|доширак|роллтон|мивин|рамен|лапша|сух(ой|ие) суп|суп (быстр|сух|концентр)|тесто|вино|водк|виски|коньяк|ликер|пиво|шампанск|настойк|ром(?![а-я])|джин|текил|бренди|сидр|абсент/;
function isHidden(f) {
  if (!f || f.sg || f.cat !== 'Продукты' || f.kd === 'dish' || f.dish) return false;
  const nm = norm(f.n);
  if (HIDE_KEEP.test(nm)) return false;
  return HIDE_PARTS.some(r => r.test(nm));
}
function applyStage3(text, arr) {
  const groups = { 'Заморозка': 9, 'Здоровое питание': 14 };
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
    if (s === 'Пицца и тесто' && !/^тесто/i.test(a[0])) return;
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
  let hidden = 0;
  for (let i = arr.length - 1; i >= 0; i--) { if (isHidden(arr[i])) { arr.splice(i, 1); hidden++; } }
  window.FOOD_GROUPS_HIDDEN = hidden;
  const cu = Object.assign({}, data.cuisines || {});
  if (det && det.map) { delete cu.asian; delete cu.european; Object.assign(cu, det.cuisines || {}); }
  window.FoodCatalogMeta = { ver: data.ver, count: data.count, cats: data.cats, grps: data.grps || {}, cuisines: cu };
  window.FOOD_CATALOG_ADDED = added;
  if (det && !document.getElementById('food-cuisine-icons-js')) {
    try { const s = document.createElement('script'); s.id = 'food-cuisine-icons-js'; s.src = 'food-cuisine-icons.js?v=1'; document.head.appendChild(s); } catch (e) {}
  }
  try { document.dispatchEvent(new CustomEvent('food-catalog-ready', { detail: { added, stage3Added, hidden } })); } catch (e) {}
}
let renameQueued = false;
function renameChips() {
  renameQueued = false;
  document.querySelectorAll('.fs-chip').forEach(b => { if (b.dataset.fsS === 'Пицца и тесто' && b.textContent !== 'Тесто') b.textContent = 'Тесто'; });
}
try {
  new MutationObserver(() => { if (!renameQueued) { renameQueued = true; requestAnimationFrame(renameChips); } }).observe(document.documentElement, { childList: true, subtree: true });
} catch (e) {}
let tries = 0;
const loadCatalog = fetch('catalog.json?v=2', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
const loadDetail = fetch('cuisine-detail.json?v=2', { cache: 'no-cache' })
  .then(r => (r.ok ? r.json() : null))
  .catch(() => null);
const loadText = f => fetch(f, { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.text(); })
  .catch(e => { console.warn(f + ' не загружен', e); return ''; });
const loadStage3 = loadText('catalog-stage3.txt?v=3');
const loadStage4 = loadText('catalog-stage4.txt?v=1');
Promise.all([loadCatalog, loadDetail, loadStage3, loadStage4])
  .then(res => {
    const data = res[0], det = res[1], stage3 = res[2] + '\n' + res[3];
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
