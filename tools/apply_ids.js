// Переход на id: добавляет id записям FD и переводит ai-input.js и журнал в index.html с номеров на id.
// Файлы перезаписываются только если все замены найдены ровно по одному разу и проверка прошла.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const wr = (f, s) => fs.writeFileSync(path.join(root, f), s);
const fail = m => { console.log('FAIL: ' + m); process.exit(1); };
function once(src, from, to, label) {
  const parts = src.split(from);
  if (parts.length !== 2) fail(label + ': ожидалось 1 вхождение, найдено ' + (parts.length - 1));
  return parts.join(to);
}

const HELPER = [
  "const fdKey=s=>String(s).toLowerCase().replace(/ё/g,'е').replace(/\\s+/g,' ').trim();",
  "function fdHash(s){let h=2166136261;for(const ch of s){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return(h>>>0).toString(16).padStart(8,'0')}",
  "function fdEnsureIds(){const used=new Set();for(const x of FD)if(x.id)used.add(x.id);for(const x of FD){if(x.id)continue;const b='fd-'+fdHash(fdKey(x.n));let id=b,k=2;while(used.has(id))id=b+'-'+k++;x.id=id;used.add(id)}return FD}",
  "function fdById(id){return fdEnsureIds().find(x=>x.id===id)||null}",
].join('\n');

// 1. index.html
const htmlOld = rd('index.html');
let html = htmlOld;
html = once(html, "u:+a[5]}});\nlet jq='',", "u:+a[5]}});\n" + HELPER + "\nlet jq='',", 'index: вставка помощников');
html = once(html, 'FD.map((x,i)=>({...x,i}))', 'fdEnsureIds().map(x=>({...x,i:x.id}))', 'index: jRows');
html = once(html, 'oninput="jSet(${x.i},this.value)"', 'oninput="jSet(\'${x.i}\',this.value)"', 'index: jSet в разметке');
html = once(html, 'onclick="jAdd(${x.i})"', 'onclick="jAdd(\'${x.i}\')"', 'index: jAdd в разметке');
html = once(html, 'jNums(FD[i],g)', 'jNums(fdById(i),g)', 'index: jSet');
html = once(html, 'function jAdd(i){const x=FD[i],', 'function jAdd(i){const x=fdById(i),', 'index: jAdd');

// 2. ai-input.js
let ai = rd('ai-input.js');
ai = once(ai, 'return FD.map((food,i)=>({food,i,score:', 'return fdEnsureIds().map(food=>({food,i:food.id,score:', 'ai: кандидаты');
ai = once(ai, ".food=this.value===''?null:Number(this.value)", ".food=this.value===''?null:this.value", 'ai: выбор продукта');
ai = once(ai, 'r.food==null?null:FD[r.food]', 'r.food==null?null:fdById(r.food)', 'ai: aiTotals');
ai = once(ai, 'r.food!=null&&FD[r.food]&&', 'r.food!=null&&fdById(r.food)&&', 'ai: проверка');
ai = once(ai, 'const f=FD[r.food],m=', 'const f=fdById(r.food),m=', 'ai: сохранение');

// 3. Проверки
function inlineScripts(src) {
  const out = [], re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(src))) out.push(m[1]);
  return out;
}
function compileErrors(src) {
  let bad = 0;
  for (const code of inlineScripts(src)) { try { new vm.Script(code); } catch (e) { bad++; } }
  return bad;
}
const badBefore = compileErrors(htmlOld), badAfter = compileErrors(html);
console.log('Ошибки компиляции inline-скриптов index.html: было ' + badBefore + ', стало ' + badAfter);
if (badAfter > badBefore) fail('после правок в index.html появились ошибки синтаксиса');
try { new vm.Script(ai); } catch (e) { fail('ai-input.js: синтаксическая ошибка: ' + e.message); }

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
const stmt = extractStatement(html);
if (!stmt) fail('FD не найден в index.html');
const base = vm.runInNewContext('(function(){' + stmt + '\nreturn FD;})()', {});
const FD = base.slice();
const ctx = { FD, setInterval: () => 0, clearInterval: () => {}, console: { log() {} }, document: { getElementById: () => null, createElement: () => ({}), head: { appendChild() {} }, body: {}, addEventListener() {} }, localStorage: { getItem: () => null }, MutationObserver: function () { this.observe = () => {}; }, requestAnimationFrame: () => 0 };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['food-catalog-extra.js', 'food-catalog-cuisines.js', 'food-catalog-uzbek.js', 'food-alt-search.js']) vm.runInContext(rd(f), ctx, { filename: f });
vm.runInContext(HELPER + '\nfdEnsureIds();', ctx);
const ids = FD.map(x => x.id);
if (FD.length < 600) fail('каталог неожиданно мал: ' + FD.length);
if (ids.some(x => !/^fd-[0-9a-f]{8}(-\d+)?$/.test(x))) fail('есть id неожиданного вида');
if (new Set(ids).size !== ids.length) fail('id не уникальны');
const probe = FD[Math.floor(FD.length / 2)];
if (vm.runInContext('fdById', ctx)(probe.id) !== probe) fail('fdById не находит запись');
if (ids.some(x => /^fd-[0-9a-f]{8}-\d+$/.test(x))) console.log('Внимание: есть коллизии хэшей, использован суффикс');
console.log('OK. Записей: ' + FD.length + ', id уникальны');

// 4. Запись
wr('index.html', html);
wr('ai-input.js', ai);
fs.mkdirSync(path.join(root, 'tools', 'out'), { recursive: true });
wr('tools/out/fd_ids.json', JSON.stringify(FD.map(x => ({ id: x.id, n: x.n })), null, 0));
console.log('Записано: index.html, ai-input.js, tools/out/fd_ids.json');
