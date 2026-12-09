// Сборка единого каталога catalog.json из текущего FD (база + food-catalog-*.js).
// Каждой записи даются id, тип (kd), категория (cat), группа продуктов (grp) и кухня (cx).
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const fail = m => { console.log('FAIL: ' + m); process.exit(1); };

const CATS = { raw: 'Продукты', breakfast: 'Завтраки', soup: 'Супы', hot: 'Горячее', side: 'Гарниры', salad: 'Салаты', pasta: 'Паста', bowl: 'Боулы', sandwich: 'Бутерброды', bake: 'Выпечка', snack: 'Закуски и перекусы', dessert: 'Десерты', drink: 'Напитки' };
const GRPS = { meat: 'Мясо и птица', fish: 'Рыба и морепродукты', dairy: 'Яйца и молочное', grains: 'Крупы и гарниры', bakery: 'Хлеб и выпечка', veg: 'Овощи', fruit: 'Фрукты и ягоды', nuts_oils: 'Орехи и масла', sweets: 'Сладкое', sauce: 'Соусы и приправы' };
const CUISINES = { russian: 'Русская', european: 'Европейская', azeri: 'Азербайджанская', georgian: 'Грузинская', uzbek: 'Узбекская', mexican: 'Мексиканская', asian: 'Азиатская', indian: 'Индийская', middleeast: 'Ближний Восток', greek: 'Греческая', estonian: 'Эстонская', american: 'Американская' };
const CX_RU = { 'Русская': 'russian', 'Европейская': 'european', 'Азербайджанская': 'azeri', 'Грузинская': 'georgian', 'Узбекская': 'uzbek', 'Мексиканская': 'mexican', 'Азия': 'asian', 'Индийская': 'indian', 'Ближний Восток': 'middleeast', 'Греческая': 'greek', 'Эстонская': 'estonian' };
const TYPE_CAT = { 'Супы': 'soup', 'Горячее': 'hot', 'Салаты': 'salad', 'Завтраки': 'breakfast', 'Выпечка': 'bake', 'Гарниры': 'side', 'Закуски': 'snack', 'Перекусы': 'snack', 'Десерты': 'dessert', 'Напитки': 'drink', 'Фастфуд': 'hot', 'Паста': 'pasta', 'Бутерброды': 'sandwich', 'Боулы': 'bowl' };
const BASE_GRP = ['meat', 'fish', 'dairy', 'grains', 'bakery', 'veg', 'fruit', 'nuts_oils', 'sweets'];
const BASE_CX = { 'Борщ': 'russian', 'Щи': 'russian', 'Куриный суп с лапшой': 'russian', 'Пельмени варёные': 'russian', 'Оливье': 'russian', 'Сырники жареные': 'russian', 'Овсяная каша на молоке': 'russian', 'Плов с курицей': 'uzbek', 'Паста болоньезе': 'european', 'Пицца Маргарита': 'european', 'Салат греческий': 'greek', 'Салат Цезарь с курицей': 'european', 'Суши-роллы': 'asian', 'Чизбургер': 'american' };
const RULES = [
  ['hot', /пастуший пирог|шавля|^кесадилья|^буррито|^тако |фалафель|испанская тортилья|шаурма|лобио с мчади|бефстроганов|по-строгановски/],
  ['dessert', /шарлотк/],
  ['sandwich', /бутерброд|сэндвич|тортилья-ролл|крок-|смерребред/],
  ['snack', /ржаной хлеб с|с черным хлебом|цацики с|мацони с|хамон с|холодец|гравлакс|сулугуни|сыр с зеленью/],
  ['bowl', /боул|поке|бибимбап/],
  ['soup', /суп|борщ|^щи|(?<![а-я])уха(?![а-я])|солянк|рассольник|окрошк|свекольник|харчо|шурпа|мастава|мошхурда|нахат|курпа|гаспачо|минестроне|довга|овдух|чалоп|том ям|рамен|в бульоне|бульон/],
  ['salad', /салат|винегрет|оливье|мимоза|пхали|табуле|капрезе|ачичук|шуба|нисуаз|цезарь|курутоб/],
  ['pasta', /паста|лазанья|спагетти|ньокки|равиоли|каннеллони|шпецле|лагман|угра-ош|нарын|пад-тай|лапш/],
  ['dessert', /(?<!иль)торт(?![а-я])|торт |пахлава|шекербура|гурабье|тирамису|чизкейк|брауни|зефир|гозинаки|чурчхела|халва|чак-чак|варенье|мурабба|тклапи|панна котта|крем-брюле|медовик|наполеон|пасха|кулич|пряник|пирожное|навват|эклер|пудинг|печеное яблоко|энергетическ|штрудель|тарт |чуррос|паштел|халваитар/],
  ['bake', /пирог|пирожк|пицца|хачапури|кутаб|самса|беляш|расстегаи|кулебяка|ватрушк|лепешк|чурек|чорек|круассан|киш|фокачча|лобиани|кубдари|брецель|патыр|пишме|блин|оладь|панкейк|вафл|крепы|лангош/],
  ['side', /каша гречневая с грибами|^мамалыга|^мчади с|гарнир/],
  ['breakfast', /каша|сырник|омлет|яичниц|скрэмбл|запеканк|гранола|овсянк|^кама|шакшука|смузи-боул|мюсли|творожок|тосты|тост/],
  ['snack', /закуск|хумус с|брускетта|гуакамоле|фруктов|хлебцы|яблоко с|банан с|карпаччо|паштет|канапе/],
];
const FRULES = [
  ['dairy', /яйцо/], ['sauce', /бульон/],
  ['fish', /треска|тунец|минтай|форель|кальмар|мидии|сельдь|краб|сардин|хек|креветк|лосос|скумбри/],
  ['meat', /куриная|куриное|куриный|индейк|говядин|говяж|свинин|баранин|фарш|бекон|ветчин|сосиск|печень|салями|телятин|крольчат|утка|тофу|протеин|колбас/],
  ['dairy', /сметан|сливк|кефир|йогурт|фета|пармезан|сыр|маскарпоне|рикотта|творог|молоко 2|моцарелла|масло сливочное|омлет/],
  ['veg', /стручков|овощи|брокколи|кабачок|капуст|шпинат|перец|лук|баклажан|тыква|свекла|салат листовой|руккола|сельдерей|редис|чеснок|зелень|маслины|огурец|кимчи|спаржа|нори|помидор|морковь|шампиньон/],
  ['fruit', /ягоды|манго|ананас|персик|финики|изюм|курага|чернослив|лимонный|черника|малина|клюква|вишня|слива|инжир|гранат|грейпфрут|мандарин|дыня|яблоко|банан|апельсин$|груша|виноград|клубника|киви|арбуз|авокадо/],
  ['nuts_oils', /масло оливковое|оливковое масло|подсолнечное|кешью|семечки|кунжут|кокосов|тахини|миндаль|грецкие|арахис|чиа|семена/],
  ['sweets', /джем|шоколад|какао|кленовый|мед|сахар|мороженое|печенье/],
  ['sauce', /соус|томатная паста|майонез|песто|хумус|горчица|кетчуп|^вода|уксус|цацики/],
  ['bakery', /хлеб|тортилья|лаваш|багет|мука|тесто|круассан|блины/],
  ['grains', /рис|кускус|картофель|батат|лапша|фасоль|горох|кукуруза|овсяные|гранола|полента|пшено|макарон|кама|гречка|овсянка|булгур|киноа|чечевица|нут/],
];
const norm = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
function fdHash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, '0'); }
function dishCat(name, oldCat) {
  if (TYPE_CAT[oldCat]) return TYPE_CAT[oldCat];
  const n = norm(name);
  for (const [c, rx] of RULES) if (rx.test(n)) return c;
  return 'hot';
}
function foodGrp(name) {
  const n = norm(name);
  for (const [g, rx] of FRULES) if (rx.test(n)) return g;
  return null;
}
const DRINK_FOOD = /^(кофе|апельсиновый сок|яблочный сок|кокосовая вода|овсяное молоко|чай)/;

function extractStatement(src) {
  const m = /(?:const|let|var)\s+FD\s*=\s*/.exec(src);
  if (!m) return null;
  let i = m.index + m[0].length, depth = 0, q = null, esc2 = false;
  for (; i < src.length; i++) {
    const c = src[i];
    if (q) { if (esc2) esc2 = false; else if (c === '\\') esc2 = true; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '(' || c === '[' || c === '{') depth++;
    else if (c === ')' || c === ']' || c === '}') depth--;
    else if (c === ';' && depth === 0) return src.slice(m.index, i + 1);
  }
  return null;
}
const stmt = extractStatement(rd('index.html'));
if (!stmt) fail('FD не найден в index.html');
const base = vm.runInNewContext('(function(){' + stmt + '\nreturn FD;})()', {});
const FD = base.slice();
const ctx = { FD, setInterval: () => 0, clearInterval: () => {}, console: { log() {} }, document: { getElementById: () => null, createElement: () => ({}), head: { appendChild() {} }, body: {}, addEventListener() {} }, localStorage: { getItem: () => null }, MutationObserver: function () { this.observe = () => {}; }, requestAnimationFrame: () => 0 };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['food-catalog-extra.js', 'food-catalog-cuisines.js', 'food-catalog-uzbek.js', 'food-alt-search.js']) vm.runInContext(rd(f), ctx, { filename: f });

const items = [], used = new Set();
FD.forEach(e => {
  let kd, cat, grp = null, cx = null;
  if (e.kd === undefined) {
    if (e.c <= 8) { kd = 'food'; cat = 'raw'; grp = BASE_GRP[e.c]; }
    else if (e.c === 9) { kd = 'dish'; cat = dishCat(e.n, null); cx = BASE_CX[e.n] || null; }
    else { kd = 'drink'; cat = 'drink'; }
  } else if (e.kd === 'food') {
    if (DRINK_FOOD.test(norm(e.n))) { kd = 'drink'; cat = 'drink'; } else { kd = 'food'; cat = 'raw'; grp = foodGrp(e.n); }
  } else if (e.kd === 'drink') { kd = 'drink'; cat = 'drink'; cx = CX_RU[e.cat] || null; }
  else { kd = 'dish'; cat = dishCat(e.n, e.cat); cx = CX_RU[e.cat] || null; }
  const b = 'fd-' + fdHash(norm(e.n));
  let id = b, k = 2;
  while (used.has(id)) id = b + '-' + k++;
  used.add(id);
  const o = { id, n: e.n, kd, cat };
  if (grp) o.grp = grp;
  if (cx) o.cx = cx;
  o.k = e.k; o.p = e.p; o.f = e.f; o.u = e.u;
  if (e.pc && e.pc.g) o.pc = { n: e.pc.n || 'порция', g: e.pc.g };
  items.push(o);
});

if (items.length !== FD.length || items.length < 600) fail('неожиданное число записей: ' + items.length);
const bad = items.filter(x => !CATS[x.cat] || (x.kd === 'food' && !GRPS[x.grp]) || (x.cx && !CUISINES[x.cx]) || ![x.k, x.p, x.f, x.u].every(Number.isFinite));
if (bad.length) fail('есть записи с неизвестными полями: ' + bad.slice(0, 5).map(x => x.n).join(' | '));
const out = { ver: 1, count: items.length, cats: CATS, grps: GRPS, cuisines: CUISINES, items };
fs.writeFileSync(path.join(root, 'catalog.json'), JSON.stringify(out));
const cnt = {};
items.forEach(x => { cnt[x.kd] = (cnt[x.kd] || 0) + 1; });
console.log('OK. catalog.json: ' + items.length + ' записей ' + JSON.stringify(cnt) + ', размер ' + fs.statSync(path.join(root, 'catalog.json')).size + ' байт');
console.log('Блюд без кухни: ' + items.filter(x => x.kd === 'dish' && !x.cx).length);
