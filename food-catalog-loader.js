/* Загрузчик основного каталога, детализации кухонь и этапов 3–4 продуктов (Заморозка: полуфабрикаты, мороженое, тесто; Здоровое питание) и алкоголя в напитках. Группы «Готовая еда», «Чай, кофе, какао» и «Вода и напитки» из продуктов убраны. Список REMOVE — удалённые позиции и схожие дубли. Дополнительно: блюда кухонь из catalog/*.json (список файлов и стандартные порции std по категориям — в catalog/index.json) с точными рецептами (window.FOOD_RECIPES). */
(() => {
'use strict';
if (window.__foodCatalogLoader) return;
window.__foodCatalogLoader = true;
window.FOOD_RECIPES = window.FOOD_RECIPES || {};
window.FOOD_RECIPES_PENDING = true;
window.FOOD_RECIPES_READY = false;
function recipesDone(ok) {
  window.FOOD_RECIPES_READY = !!ok;
  window.FOOD_RECIPES_PENDING = false;
  try { document.dispatchEvent(new CustomEvent('food-recipes-ready', { detail: { ok: !!ok } })); } catch (e) {}
}
function loadRecipeUi() {
  if (document.getElementById('food-recipe-extra-js')) return;
  try { const s = document.createElement('script'); s.id = 'food-recipe-extra-js'; s.src = 'food-recipe-extra.js?v=2'; document.head.appendChild(s); } catch (e) {}
}
loadRecipeUi();
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
function getFD() { try { return typeof FD !== 'undefined' && Array.isArray(FD) ? FD : null; } catch (e) { return null; } }
const SKIP_FROZEN = new Set(['Пельмени и вареники', 'Овощи и ягоды', 'Мясо и птица', 'Рыба и морепродукты', 'Лёд']);
const REMOVE = new Set(['ягоды лесные микс', 'яйца вареные', 'помидоры', 'яблоки', 'бананы', 'апельсины', 'груши', 'персики', 'сливы', 'мандарины', 'болгарский перец', 'грецкий орех', 'паста арахисовая', 'масло оливковое', 'мед натуральный', 'котлеты куриные паровые', 'греческий салат', 'каша овсяная с молоком', 'апельсиновый сок', 'капуста квашеная', 'творожный сыр', 'молоко кокосовое', 'соус томатный', 'соус соевый', 'сироп кленовый', 'семечки тыквенные', 'молоко овсяное', 'инжир', 'говядина тушеная с овощами', 'свинина шашлык', 'торт захер', 'паста миндальная', 'чипсы кокосовые', 'пастила фруктовая', 'чипсы яблочные', 'десерт творожный', 'сыр нарезка', 'курица шашлык', 'индейка шашлык', 'индейка фарш', 'индейка печень', 'колбаски гриль', 'колбаса охотничьи колбаски', 'колбаса мюнхенская', 'чебурек', 'сосиска в тесте', 'рыбный паштет', 'нарезка мясное ассорти', 'филе сельди', 'палочки рыбные', 'морской гребешок', 'хлебцы протеиновые', 'хлопья протеиновые', 'печенье протеиновое', 'крекер протеиновый', 'батончик диетический', 'макароны чечевичные', 'пшеничные отруби', 'овсяные отруби', 'ржаные отруби', 'сухари панировочные', 'палочки хлебные', 'хлопья овсяные', 'хлопья овсяные быстрого приготовления', 'мука льняная', 'хлопья гречневые', 'хлопья рисовые', 'хлопья пшенные', 'хлопья пшеничные', 'сахар ванильный', 'мюсли-батончики', 'суп сухой лапша', 'печенье на меду', 'вафли в шоколаде', 'зефир с ванилью', 'зефир шоколадный', 'карамель леденцовая', 'халва шоколадная', 'нуга шоколадная', 'кукурузные чипсы', 'мясные чипсы', 'соломка картофельная', 'сухарики из багета', 'кукурузные палочки', 'попкорн шоколадный', 'батончик мюсли в шоколаде', 'батончик с протеином', 'батончик фруктовый натуральный', 'батончик энергетический натуральный', 'мороженое с карамелью', 'печенье в шоколаде']);
const ALCOHOL = 'Вино красное полусладкое|78|0.1|0|5\nВино белое сухое|66|0.1|0|0.6\nВино белое полусладкое|78|0.2|0|5\nВино розовое|70|0.1|0|2\nШампанское брют|76|0.2|0|1.5\nИгристое вино полусладкое|90|0.2|0|6\nПросекко|70|0.2|0|2.5\nПортвейн|160|0.1|0|12\nХерес|120|0.2|0|2\nВермут сухой|105|0|0|4\nВермут сладкий|150|0|0|16\nГлинтвейн|100|0.1|0|12\nПиво тёмное|45|0.5|0|4.5\nПиво пшеничное|45|0.6|0|3.5\nПиво IPA|55|0.5|0|4\nПиво стаут|45|0.5|0|3.5\nПиво безалкогольное|25|0.3|0|5\nСидр|50|0.1|0|5\nПуаре|50|0.1|0|5\nМедовуха|70|0.1|0|8\nРадлер|40|0.3|0|5\nВодка|235|0|0|0.1\nВиски|235|0|0|0\nБурбон|235|0|0|0\nКоньяк|239|0|0|0.1\nБренди|235|0|0|0\nАрманьяк|240|0|0|0\nКальвадос|230|0|0|0\nГраппа|235|0|0|0\nЧача|235|0|0|0\nДжин|235|0|0|0\nРом светлый|231|0|0|0\nРом тёмный|231|0|0|0\nТекила|231|0|0|0\nМескаль|231|0|0|0\nАбсент|300|0|0|0\nСамбука|300|0|0|22\nСамогон|235|0|0|0\nСоджу|125|0|0|4\nСаке|105|0.5|0|4\nПиско|235|0|0|0\nРакия|235|0|0|0\nУзо|235|0|0|0\nЛикёр сливочный|327|1.7|13|22\nЛикёр кофейный|320|0|0|40\nЛикёр ореховый|330|0|0|30\nЛикёр апельсиновый|310|0|0|25\nЛикёр травяной|280|0|0|22\nНастойка|200|0|0|15\nБальзам|250|0|0|15\nАмаретто|340|0|0|35\nКампари|170|0|0|14\nАпероль|150|0|0|25\nКоктейль джин-тоник|70|0|0|7\nКоктейль ром-кола|85|0|0|10\nКоктейль мохито|90|0|0|9\nКоктейль маргарита|120|0|0|10\nКоктейль пина колада|170|0.5|2|22\nКоктейль апероль шприц|75|0|0|6\nКоктейль виски-кола|80|0|0|9\nКоктейль лонг айленд|120|0|0|10\nКоктейль космополитен|120|0|0|8\nКоктейль мартини|190|0|0|1\nХард сельтцер|40|0|0|1\nСангрия|80|0.1|0|9\nПунш|120|0.1|0|15';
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
function applyAlcohol(arr) {
  const by = new Map();
  arr.forEach(f => { if (f && f.n) by.set(norm(f.n), f); });
  let added = 0;
  ALCOHOL.split('\n').forEach(line => {
    const a = line.split('|');
    if (a.length !== 5) return;
    const nums = a.slice(1).map(Number);
    if (!nums.every(v => Number.isFinite(v) && v >= 0)) return;
    let item = by.get(norm(a[0]));
    if (item && (item.dish || item.kd === 'dish')) return;
    if (!item) { item = { n: a[0] }; arr.push(item); by.set(norm(a[0]), item); added++; }
    Object.assign(item, { k: nums[0], p: nums[1], f: nums[2], u: nums[3], cat: 'Напитки', kd: 'drink' });
    delete item.sg;
  });
  return added;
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
  window.FOOD_ALCOHOL_ADDED = applyAlcohol(arr);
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
  loadRecipeUi();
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
let STD = {};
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
const loadExtra = fetch('catalog/index.json', { cache: 'no-cache' })
  .then(r => (r.ok ? r.json() : null))
  .catch(() => null)
  .then(m => {
    STD = (m && m.std) || {};
    const files = m && Array.isArray(m.files) && m.files.length ? m.files : ['vietnamese.json', 'vietnamese-2.json'];
    const v = (m && m.v) || 1;
    return Promise.all(files.map(f => fetch('catalog/' + f + '?v=' + v)
      .then(r => (r.ok ? r.json() : null))
      .catch(() => null)));
  });
function scaleItem(it) {
  const std = STD[it.cat];
  if (!std || !it.pc || !it.pc.g || it.pc.g === std) return;
  const k = std / it.pc.g;
  if (Array.isArray(it.ing)) it.ing = it.ing.map(a => { const v = a[1] * k; return [a[0], v >= 10 ? Math.round(v) : Math.max(0.5, Math.round(v * 2) / 2)]; });
  it.pc = Object.assign({}, it.pc, { g: std });
}
function registerRecipes(parts) {
  const recipes = window.FOOD_RECIPES = window.FOOD_RECIPES || {};
  (parts || []).forEach(p => {
    if (!p || !Array.isArray(p.items)) return;
    p.items.forEach(it => {
      if (!it || !it.id || !it.n) return;
      scaleItem(it);
      recipes[norm(it.n)] = { ing: it.ing, st: it.st, tm: it.tm, g: it.pc && it.pc.g };
    });
  });
  recipesDone(true);
}
function mergeExtra(data, parts) {
  data.items.forEach(it => {
    const std = STD[it.cat];
    if (std && (it.kd || 'dish') === 'dish') it.pc = Object.assign({ n: 'порция' }, it.pc, { g: std });
  });
  const recipes = window.FOOD_RECIPES = window.FOOD_RECIPES || {};
  const have = new Set(data.items.map(i => i.id));
  let n = 0;
  (parts || []).forEach(p => {
    if (!p || !Array.isArray(p.items)) return;
    p.items.forEach(it => {
      if (!it || !it.id || !it.n || have.has(it.id)) return;
      have.add(it.id);
      scaleItem(it);
      data.items.push({ id: it.id, n: it.n, k: it.k, p: it.p, f: it.f, u: it.u, cat: it.cat, kd: it.kd || 'dish', cx: it.cx, pc: it.pc });
      recipes[norm(it.n)] = { ing: it.ing, st: it.st, tm: it.tm, g: it.pc && it.pc.g };
      n++;
    });
  });
  data.count = (data.count || 0) + n;
}
loadExtra.then(registerRecipes).catch(() => recipesDone(false));
Promise.all([loadCatalog.catch(e => { try { console.warn('catalog.json не загружен', e); } catch (x) {} return null; }), loadDetail, loadStage3, loadStage4, loadExtra])
  .then(res => {
    const data = res[0], det = res[1], stage3 = res[2] + '\n' + res[3];
    if (!data || !Array.isArray(data.items) || !data.items.length) throw new Error('format');
    mergeExtra(data, res[4]);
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
