// Переносит состав блюд (рецептные токены) из трёх старых файлов в catalog.json (поле rc)
// и переключает экран рецептов (food-recipe-ui.js) на чтение состава из catalog.json.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const wr = (f, s) => fs.writeFileSync(path.join(root, f), s);
const fail = m => { console.log('FAIL: ' + m); process.exit(1); };
const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

// 1. Состав из старых файлов (в порядке подключения; при совпадении имён побеждает первый, как у КБЖУ)
const SRC = [['food-catalog-extra.js', /const D = `([\s\S]*?)`;/], ['food-catalog-cuisines.js', /const DATA = `([\s\S]*?)`;/], ['food-catalog-uzbek.js', /const DATA = `([\s\S]*?)`;/]];
const recipes = new Map();
let lines = 0, dups = 0;
for (const [file, re] of SRC) {
  const m = re.exec(rd(file));
  if (!m) fail(file + ': не найден блок с составом');
  m[1].split('\n').forEach(l => {
    const a = l.split('|');
    if (a.length < 3 || !a[0].trim()) return;
    lines++;
    const k = norm(a[0]);
    if (recipes.has(k)) { dups++; return; }
    recipes.set(k, a[2].trim());
  });
}
if (lines < 300) fail('слишком мало строк состава: ' + lines);

// 2. catalog.json: поле rc
const data = JSON.parse(rd('catalog.json'));
const names = new Set();
let withRc = 0;
const noRc = [];
data.items.forEach(it => {
  names.add(norm(it.n));
  if (it.kd !== 'food' && recipes.has(norm(it.n))) {
    if (it.rc && it.rc !== recipes.get(norm(it.n))) fail('rc уже задан и отличается: ' + it.n);
    it.rc = recipes.get(norm(it.n));
    withRc++;
  } else if (it.kd !== 'food' && !it.rc) noRc.push(it.n);
});
const orphan = [...recipes.keys()].filter(k => !names.has(k));
if (withRc < 300) fail('рецепт найден лишь у ' + withRc + ' позиций');
const tokOk = /^([a-z_]+\d+(\.\d+)?)(\s+[a-z_]+\d+(\.\d+)?)*$/;
const badTok = data.items.filter(it => it.rc && !tokOk.test(it.rc));
if (badTok.length) fail('странный состав у: ' + badTok.slice(0, 3).map(x => x.n).join(' | '));

// 3. food-recipe-ui.js: читаем состав из catalog.json
let ui = rd('food-recipe-ui.js');
const a = ui.indexOf("  const files = [['food-catalog-extra.js?v=1'");
const endMark = 'return DB; });';
const b = ui.indexOf(endMark, a);
if (a < 0 || b < 0) fail('recipe-ui: не найден блок loadDb');
const oldBlock = ui.slice(a, b + endMark.length);
if (oldBlock.length > 900 || !oldBlock.includes('food-catalog-uzbek.js')) fail('recipe-ui: loadDb выглядит иначе, чем ожидалось');
const NEW_BLOCK = String.raw`  loading = fetch('catalog.json?v=1', { cache: 'no-cache' }).then(r => r.json()).then(d => { const o = {}; (d.items || []).forEach(it => { if (it.rc) o[norm(it.n)] = it.rc; }); DB = o; return DB; }).catch(() => { DB = {}; return DB; });`;
ui = ui.slice(0, a) + NEW_BLOCK + ui.slice(b + endMark.length);
try { new vm.Script(ui); } catch (e) { fail('food-recipe-ui.js: синтаксис: ' + e.message); }
if (/food-catalog-(extra|cuisines|uzbek)/.test(ui)) fail('в food-recipe-ui.js остались ссылки на старые файлы');

// 4. Проверка нового loadDb на реальном catalog.json
const fnA = ui.indexOf('function loadDb()'), fnB = ui.indexOf('function ingredients(');
if (fnA < 0 || fnB < 0) fail('recipe-ui: не найдены границы loadDb');
const ctx = { DB: null, loading: null, norm, fetch: () => Promise.resolve({ json: () => Promise.resolve(data) }) };
vm.createContext(ctx);
vm.runInContext('let DB = null, loading = null;\n' + ui.slice(fnA, fnB) + '\nthis.loadDb = loadDb;', ctx);
const sample = data.items.find(x => x.rc);

(async () => {
  const db = await ctx.loadDb();
  if (Object.keys(db).length !== withRc) fail('loadDb вернул ' + Object.keys(db).length + ' составов вместо ' + withRc);
  if (db[norm(sample.n)] !== sample.rc) fail('loadDb вернул неверный состав для ' + sample.n);

  // 5. Версия подключения food-recipe-ui.js
  let bumped = 0;
  const edits = [];
  (function walk(dir) {
    for (const n of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', '.git', 'tools'].includes(n.name)) continue;
      const p = path.join(dir, n.name);
      if (n.isDirectory()) { walk(p); continue; }
      if (!/\.(js|html)$/.test(n.name) || n.name === 'food-recipe-ui.js') continue;
      const s0 = fs.readFileSync(p, 'utf8');
      const s1 = s0.replace(/(food-recipe-ui\.js\?v=)(\d+)/g, (m, pre, v) => { bumped++; return pre + (Number(v) + 1); });
      if (s1 !== s0) edits.push([p, s1]);
    }
  })(root);
  edits.forEach(([p, s]) => fs.writeFileSync(p, s));

  wr('catalog.json', JSON.stringify(data));
  wr('food-recipe-ui.js', ui);
  console.log('OK. Строк состава: ' + lines + ' (повторов имён: ' + dups + '), добавлено rc в catalog.json: ' + withRc + ', состав без блюда в каталоге (удалённые): ' + orphan.length);
  console.log('Блюд и напитков без состава: ' + noRc.length);
  noRc.slice(0, 60).forEach(n => console.log('  ' + n));
  console.log('Обновлено ссылок с версией food-recipe-ui.js: ' + bumped);
})().catch(e => fail('исключение: ' + e.message));
