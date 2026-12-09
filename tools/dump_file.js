// Только чтение: копирует часть food-add-modal.js (от «function catalogHtml()» до конца) в tools/out/add_modal_tail2.txt.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'food-add-modal.js'), 'utf8');
const i = src.indexOf('function catalogHtml()');
if (i < 0) { console.log('FAIL: function catalogHtml() не найдена'); process.exit(1); }
const tail = src.slice(i);
fs.mkdirSync(path.join(root, 'tools', 'out'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools/out/add_modal_tail2.txt'), tail);
console.log('OK. Размер файла: ' + src.length + ', хвост с позиции ' + i + ': ' + tail.length + ' символов');
