// Шаг 1 миграции каталога: выгрузка всех записей в tools/out/old_fd.json
// Запуск: node tools/export_catalog.js   (из корня репозитория)
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const norm = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

// Достаём литерал массива FD из index.html: ищем "FD = [" и считаем скобки с учётом строк
function extractArray(src, re) {
  const m = re.exec(src);
  if (!m) return null;
  let i = src.indexOf('[', m.index), depth = 0, q = null, esc = false, start = i;
  for (; i < src.length; i++) {
    const c = src[i];
    if (q) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '[') depth++;
    if (c === ']' && --depth === 0) return src.slice(start, i + 1);
  }
  return null;
}

// Диагностика: где в проекте встречается FD
function diagnose() {
  const out = [];
  const re = /(^|[^A-Za-z0-9_$.])FD\s*(=[^=]|\.push|\.length|\[)|\b(?:const|let|var)\s+FD\b/;
  const files = fs.readdirSync(root).filter(f => /\.(html|js)$/.test(f));
  for (const f of files) {
    read(f).split('\n').forEach((line, i) => {
      const m = re.exec(line);
      if (m) out.push(f + ':' + (i + 1) + ': ' + line.slice(Math.max(0, m.index - 60), m.index + 220));
    });
  }
  console.log('Диагностика: строк с FD — ' + out.length);
  out.slice(0, 80).forEach(l => console.log(l));
}

const html = read('index.html');
const lit = extractArray(html, /(?:const|let|var)\s+FD\s*=\s*\[/);
if (!lit) {
  console.error('Не нашёл массив FD в index.html (ожидаю "const FD = [" / "let FD = [" / "var FD = [").');
  diagnose();
  process.exit(1);
}
const base = vm.runInNewContext('(' + lit + ')', {});
base.forEach(e => { e.src = 'base'; });

// Каталоги подключаются так же, как на сайте: через глобальный FD
const files = [
  ['food-catalog-extra.js', 'extra'],
  ['food-catalog-cuisines.js', 'cuisines'],
  ['food-catalog-uzbek.js', 'uzbek'],
];
const FD = base.slice();
const ctx = { window: {}, FD, setInterval: () => 0, clearInterval: () => {}, console };
ctx.window = ctx;
vm.createContext(ctx);
const sizes = { base: base.length };
for (const [file, tag] of files) {
  const before = FD.length;
  vm.runInContext(read(file), ctx, { filename: file });
  for (let i = before; i < FD.length; i++) FD[i].src = tag;
  sizes[tag] = FD.length - before;
}

fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'out', 'old_fd.json'), JSON.stringify(FD, null, 1));

// Короткая сводка
const byCat = {}, byKd = {};
FD.forEach(e => { byCat[e.cat || '(нет)'] = (byCat[e.cat || '(нет)'] || 0) + 1; byKd[e.kd || '(нет)'] = (byKd[e.kd || '(нет)'] || 0) + 1; });
const seen = new Map(), dup = [];
FD.forEach(e => { const k = norm(e.n); if (seen.has(k)) dup.push(e.n + ' [' + seen.get(k) + ' / ' + e.src + ']'); else seen.set(k, e.src); });
console.log('Всего записей:', FD.length, sizes);
console.log('По kd:', byKd);
console.log('По cat:', byCat);
console.log('Дубли по точному названию:', dup.length);
dup.slice(0, 50).forEach(d => console.log('  ', d));
