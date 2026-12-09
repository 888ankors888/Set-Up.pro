// Очистка каталога: убирает генераторы из food-catalog-extra.js и 30 дублей,
// правит КБЖУ какао, проверяет результат по tools/out/old_fd.json, пишет отчёт.
// Файлы перезаписываются только если проверка прошла.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const wr = (f, s) => fs.writeFileSync(path.join(root, f), s);
const fail = m => { console.log('FAIL: ' + m); process.exit(1); };
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const EXTRA_DROP = ['Борщ с говядиной', 'Щи из свежей капусты', 'Уха из лосося', 'Голубцы с мясом и рисом', 'Фаршированные перцы', 'Бефстроганов с говядиной', 'Цезарь с курицей', 'Винегрет', 'Салат Нисуаз', 'Сувлаки куриные', 'Луковый суп с сыром', 'Сырники из творога', 'Творожная запеканка', 'Гречка с грибами и луком', 'Брускетта с томатами', 'Котлеты куриные паровые'];
const CUIS_DROP = ['Греческий салат', 'Куриный суп с лапшой домашней', 'Котлеты домашние говяжьи'];
const HIDE_ING = ['chb', 'beef', 'liver', 'saus', 'cod', 'pol', 'broc', 'beet', 'pep', 'oil', 'oj'];
const HIDE_NAMES = ['Куриная грудка отварная', 'Говядина тушёная', 'Куриная печень тушёная', 'Сосиски варёные', 'Треска запечённая', 'Минтай запечённый', 'Брокколи отварная', 'Свёкла отварная', 'Болгарский перец', 'Масло оливковое', 'Апельсиновый сок'];
// Ручные блюда, похожие по имени на генерируемые: остаются в каталоге
const KEEP_HAND = new Set(['Тост с авокадо и яйцом пашот']);

// 0. Где в проекте используется FD (для перехода на id); пишется всегда, даже если проверка ниже не пройдёт
const hits = [];
for (const dir of ['.', 'design']) {
  const dirPath = path.join(root, dir);
  if (!fs.existsSync(dirPath)) continue;
  for (const f of fs.readdirSync(dirPath)) {
    if (!/\.(js|html)$/.test(f)) continue;
    const rel = dir === '.' ? f : dir + '/' + f;
    fs.readFileSync(path.join(root, rel), 'utf8').split('\n').forEach((line, i) => {
      const m = /\bFD\b/.exec(line);
      if (m && !/^\s*(\/\/|\/\*)/.test(line)) hits.push(rel + ':' + (i + 1) + ': ' + line.slice(Math.max(0, m.index - 80), m.index + 200));
    });
  }
}
fs.mkdirSync(path.join(root, 'tools', 'out'), { recursive: true });
wr('tools/out/fd_usage.txt', 'Строк с FD: ' + hits.length + '\n' + hits.slice(0, 300).join('\n') + '\n');
console.log('fd_usage.txt: ' + hits.length + ' строк');

// 1. food-catalog-extra.js
let ex = rd('food-catalog-extra.js');
const a = ex.indexOf('\nconst PR = '), b = ex.indexOf('\nconst D = `');
if (!(a > 0 && b > a)) fail('не нашёл границы генераторов в extra');
ex = ex.slice(0, a) + ex.slice(b);
for (const n of EXTRA_DROP) {
  const re = new RegExp('(^|`)' + esc(n) + '\\|[^\\n]*\\n', 'gm');
  const m = ex.match(re);
  if (!m || m.length !== 1) fail('extra: строка не найдена ровно один раз: ' + n);
  ex = ex.replace(re, '$1');
}
const loopOld = 'for (const id in ING) add(';
if (ex.split(loopOld).length !== 2) fail('extra: цикл по ING не найден');
ex = ex.replace(loopOld, 'const HIDE = new Set(' + JSON.stringify(HIDE_ING) + ');\nfor (const id in ING) if (!HIDE.has(id)) add(');
const cocoaEx = 'cocoa|Какао-порошок|230,20,14,58';
if (ex.split(cocoaEx).length !== 2) fail('extra: строка какао не найдена');
ex = ex.replace(cocoaEx, 'cocoa|Какао-порошок|289,24.3,15,10.2');

// 2. food-catalog-cuisines.js
let cu = rd('food-catalog-cuisines.js');
for (const n of CUIS_DROP) {
  const re = new RegExp('^' + esc(n) + '\\|[^\\n]*\\n', 'gm');
  const m = cu.match(re);
  if (!m || m.length !== 1) fail('cuisines: строка не найдена ровно один раз: ' + n);
  cu = cu.replace(re, '');
}
const cocoaCu = '\ncocoa 230 20 14 58\n';
if (cu.split(cocoaCu).length !== 2) fail('cuisines: строка какао не найдена');
cu = cu.replace(cocoaCu, '\ncocoa 289 24.3 15 10.2\n');

// 3. Проверка: собираем FD так же, как на сайте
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
function buildFD(sources) {
  const base = vm.runInNewContext('(function(){' + stmt + '\nreturn FD;})()', {});
  const FD = base.slice();
  const ctx = { FD, setInterval: () => 0, clearInterval: () => {}, console: { log() {} }, document: { getElementById: () => null, createElement: () => ({}), head: { appendChild() {} }, body: {}, addEventListener() {} }, localStorage: { getItem: () => null }, MutationObserver: function () { this.observe = () => {}; }, requestAnimationFrame: () => 0 };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const [name, src] of sources) vm.runInContext(src, ctx, { filename: name });
  return FD;
}
const FD = buildFD([['food-catalog-extra.js', ex], ['food-catalog-cuisines.js', cu], ['food-catalog-uzbek.js', rd('food-catalog-uzbek.js')], ['food-alt-search.js', rd('food-alt-search.js')]]);

const old = JSON.parse(rd('tools/out/old_fd.json'));
const PRN = 'Куриная грудка|Куриные бёдра|Индейка|Говядина|Свинина|Баранина|Лосось|Треска|Форель|Креветки|Минтай|Тофу|Телятина|Кролик|Скумбрия|Хек';
const genPats = [
  new RegExp('^(' + PRN + ') (запечённ\\S*|тушён\\S*|жарен\\S*|отварн\\S*|на гриле|на пару) с '),
  /^Салат из (свежих овощей|листьев салата|рукколы|капусты) с .+ и .+/,
  /^Боул с .+, .+ и .+/,
  /^(Овсяная|Гречневая|Рисовая|Пшённая|Кукурузная|Перловая|Киноа) каша на (воде|молоке) с /,
  /^(Омлет в духовке|Омлет|Яичница|Скрэмбл) с /,
  /^(Тост|Ролл-лаваш|Сэндвич на чиабатте|Сэндвич на ржаном хлебе|Тортилья-ролл|Бутерброд) с /,
  /^(Спагетти цельнозерновые|Спагетти|Пенне|Фузилли|Феттучине|Ригатони|Фарфалле) (с |со |болоньезе|карбонара|арабьята|«Четыре сыра»)/,
  /^Крем-суп из /,
];
const dropNames = new Set([...EXTRA_DROP, ...CUIS_DROP, ...HIDE_NAMES]);
if (dropNames.size !== 30) fail('список из 30 имён: получилось ' + dropNames.size);
const expected = old.filter(e => !(e.src === 'extra' && e.kd === 'dish' && !KEEP_HAND.has(e.n) && genPats.some(p => p.test(e.n))) && !dropNames.has(e.n)).map(e => e.n);
const got = FD.map(e => e.n);
const expSet = new Set(expected), gotSet = new Set(got);
const missing = expected.filter(n => !gotSet.has(n)), extra = got.filter(n => !expSet.has(n));
console.log('Было: ' + old.length + ', ожидается: ' + expected.length + ', получилось: ' + got.length);
if (missing.length || extra.length || got.length !== expected.length) {
  console.log('Не хватает (' + missing.length + '): ' + missing.slice(0, 20).join(' | '));
  console.log('Лишние (' + extra.length + '): ' + extra.slice(0, 20).join(' | '));
  fail('состав каталога не совпал с ожидаемым, файлы не записаны');
}
const cocoa = FD.find(e => e.n === 'Какао-порошок');
if (!cocoa || cocoa.k !== 289) fail('какао не обновилось');

// 4. Запись файлов
wr('food-catalog-extra.js', ex);
wr('food-catalog-cuisines.js', cu);
const kd = {};
FD.forEach(e => { const k = e.kd || 'base'; kd[k] = (kd[k] || 0) + 1; });
console.log('OK. Записей: ' + FD.length, JSON.stringify(kd));
