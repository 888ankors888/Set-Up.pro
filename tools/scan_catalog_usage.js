// Только чтение: ищет, где сайт использует старые файлы каталога и поля записей (kd, cat, pc, grp, cx).
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const SKIP = new Set(['node_modules', '.git', 'tools', 'out']);
function walk(dir, acc) {
  for (const n of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(n.name)) continue;
    const p = path.join(dir, n.name);
    if (n.isDirectory()) walk(p, acc);
    else if (/\.(js|html)$/.test(n.name)) acc.push(p);
  }
  return acc;
}
const files = walk(root, []).sort();
const A = /food-catalog|FOOD_CATALOG|__foodCatalog|catalog\.json|<script[^>]*src="[^"]*(food|catalog|ai-input)[^"]*"/;
const B = /\.kd\b|\bkd\s*[:=!]|\.pc\b|\bpc\s*:|\.cat\b|\bcat\s*:|\.grp\b|\.cx\b|__extra/;
const cut = s => { s = s.trim(); return s.length > 240 ? s.slice(0, 240) + '…' : s; };
const outA = [], outB = [];
for (const f of files) {
  const rel = path.relative(root, f);
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (A.test(line)) outA.push(rel + ':' + (i + 1) + ': ' + cut(line));
    if (B.test(line) && !/food-catalog-(extra|cuisines|uzbek)\.js$/.test(rel)) outB.push(rel + ':' + (i + 1) + ': ' + cut(line));
  });
}
fs.mkdirSync(path.join(root, 'tools', 'out'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools/out/catalog_usage_files.txt'), 'Строк: ' + outA.length + '\n' + outA.join('\n') + '\n');
fs.writeFileSync(path.join(root, 'tools/out/catalog_usage_fields.txt'), 'Строк: ' + outB.length + '\n' + outB.join('\n') + '\n');
console.log('OK. Файлов: ' + files.length + ', строк про файлы каталога: ' + outA.length + ', строк про поля: ' + outB.length);
