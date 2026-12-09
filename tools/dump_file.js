// Только чтение: пишет в tools/out/no_cx.txt блюда из catalog.json, у которых не указана кухня (cx).
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'catalog.json'), 'utf8'));
const list = data.items.filter(x => x.kd === 'dish' && !x.cx);
const lines = list.map(x => x.id + ' | ' + x.n + ' | ' + x.cat + ' | ' + x.k + ' ' + x.p + ' ' + x.f + ' ' + x.u);
fs.mkdirSync(path.join(root, 'tools', 'out'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools/out/no_cx.txt'), 'Блюд без кухни: ' + list.length + '\n' + lines.join('\n') + '\n');
console.log('OK. Блюд без кухни: ' + list.length + ' из ' + data.items.filter(x => x.kd === 'dish').length);
