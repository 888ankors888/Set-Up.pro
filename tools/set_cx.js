// Расставляет кухню (cx) у блюд без кухни в catalog.json. Меняет только поле cx по id.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const file = path.join(root, 'catalog.json');
const fail = m => { console.log('FAIL: ' + m); process.exit(1); };
const MAP = {
  'fd-04b39b90': 'russian', 'fd-b7c3be07': 'russian', 'fd-d9d008eb': 'asian', 'fd-cec27a4e': 'asian', 'fd-a409f31b': 'asian',
  'fd-43c57a5e': 'russian', 'fd-a9a00e8a': 'uzbek', 'fd-afae0886': 'russian', 'fd-43f56c3d': 'russian', 'fd-3c9d2928': 'russian',
  'fd-dd55d375': 'russian', 'fd-6702ce9d': 'middleeast', 'fd-3170881c': 'european', 'fd-f2c61d03': 'russian', 'fd-7e7e6184': 'russian',
  'fd-8278e610': 'american', 'fd-e59423b9': 'european', 'fd-2ff23c7b': 'american', 'fd-8722b220': 'european', 'fd-b7128ef0': 'asian',
  'fd-94ccea46': 'european', 'fd-d438d052': 'european', 'fd-a9533764': 'european', 'fd-d99e9fb6': 'european', 'fd-89605115': 'middleeast',
  'fd-313172f7': 'russian', 'fd-92e9146a': 'american', 'fd-8134cb40': 'american'
};
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const byId = new Map(data.items.map(x => [x.id, x]));
let changed = 0;
for (const [id, cx] of Object.entries(MAP)) {
  const it = byId.get(id);
  if (!it) fail('нет записи ' + id);
  if (it.kd !== 'dish') fail(id + ' не блюдо');
  if (!data.cuisines[cx]) fail('неизвестная кухня ' + cx);
  if (it.cx) fail(id + ' (' + it.n + ') уже имеет кухню ' + it.cx);
  it.cx = cx;
  changed++;
}
const left = data.items.filter(x => x.kd === 'dish' && !x.cx);
if (changed !== Object.keys(MAP).length) fail('число изменений не совпадает');
if (data.items.length !== data.count) fail('count не совпадает с числом записей');
fs.writeFileSync(file, JSON.stringify(data));
console.log('OK. Кухня добавлена: ' + changed + '. Блюд без кухни осталось: ' + left.length);
left.forEach(x => console.log('  ' + x.id + ' ' + x.n));
