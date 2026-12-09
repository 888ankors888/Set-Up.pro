// Только чтение: копирует часть food-add-modal.js (от «function paint()» до конца) в tools/out/add_modal_tail.txt.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'food-add-modal.js'), 'utf8');
const i = src.indexOf('function paint()');
if (i < 0) { console.log('FAIL: function paint() не найдена'); process.exit(1); }
const tail = src.slice(i);
fs.mkdirSync(path.join(root, 'tools', 'out'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools/out/add_modal_tail.txt'), tail);
console.log('OK. Размер файла: ' + src.length + ', хвост с позиции ' + i + ': ' + tail.length + ' символов');
