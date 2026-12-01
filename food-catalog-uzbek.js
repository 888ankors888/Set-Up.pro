/* Блюда узбекской кухни. КБЖУ на 100 г рассчитано из состава рецептов. */
(function () {
'use strict';
if (window.__foodCatalogUzbek) return;
window.__foodCatalogUzbek = true;
const ING = {};
`lamb 250 25 16 0
beef 220 28 12 0
chb 165 31 3.6 0
cht 210 26 11 0
ml 280 24 20 0
mb 250 26 17 0
liver 167 24 6.5 1
egg 157 12.7 11.5 0.7
rice 130 2.7 0.3 28
chick 164 9 2.6 27
mung 105 7 0.4 19
noodle 140 5 1 27
boilp 87 2 0.1 20
fryp 190 2.5 9 25
flour 334 10 1 70
dough 230 7 1 48
puff 550 7 38 45
bread 250 8 3 49
onion 40 1.1 0.1 9
carr 41 0.9 0.2 10
pump 26 1 0.1 6.5
tom 18 0.9 0.2 3.9
cuc 15 0.8 0.1 3.6
pep 27 1 0.3 6
eggp 35 1 0.2 8
cab 28 1.8 0.1 6
rad 34 1.9 0.2 7
herb 30 3 0.5 5
garl 149 6.4 0.5 33
oil 884 0 100 0
fat 900 0 99 0
butter 717 0.9 81 0.1
sour 206 2.8 20 3.2
kat 60 3 3.2 4.5
milk 52 2.8 2.5 4.7
chee 350 25 27 0
sugar 400 0 0 100
honey 330 0.8 0 82
wal 654 15 65 7
rais 299 3 0.5 79
apr 241 3.4 0.5 63
quince 57 0.4 0.1 15
lem 22 0.4 0.2 7
mayo 200 1 20 4
broth 15 1.5 0.5 0.5
water 0 0 0 0
tea 1 0 0 0.2
ses 573 18 50 23`.split('\n').forEach(l => { const a = l.trim().split(' '); if (a.length === 5) ING[a[0]] = { k: +a[1], p: +a[2], f: +a[3], c: +a[4] }; });
const norm = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const OUT = [], SEEN = new Set();
function calc(tok) {
  let K = 0, P = 0, F = 0, C = 0, W = 0;
  for (const t of tok.trim().split(/\s+/)) {
    const m = /^([a-z_]+)(\d+(?:\.\d+)?)$/.exec(t);
    if (!m || !ING[m[1]]) return null;
    const i = ING[m[1]], q = +m[2], g = q / 100;
    K += i.k * g; P += i.p * g; F += i.f * g; C += i.c * g; W += q;
  }
  const w = W / 100;
  return { k: K / w, p: P / w, f: F / w, c: C / w, w: W };
}
const R1 = x => Math.round(x * 10) / 10;
const DATA = `Плов самаркандский с бараниной, нутом и изюмом|Узбекская|rice180 lamb80 carr60 onion30 chick30 rais10 fat12 garl5
Плов ташкентский (чайханный) с говядиной|Узбекская|rice180 beef80 carr60 onion30 oil15 garl5
Плов ферганский с бараниной|Узбекская|rice180 lamb80 carr70 onion30 fat12
Плов праздничный (той-ош) с курицей|Узбекская|rice180 cht80 carr60 onion30 oil12 rais10
Плов с говядиной и айвой|Узбекская|rice180 beef80 carr50 onion30 quince40 oil12
Плов бухарский с курагой|Узбекская|rice180 lamb70 carr50 onion30 apr25 oil12
Лагман суповой с говядиной|Узбекская|noodle150 beef60 pep30 tom40 onion20 carr20 rad20 oil10 broth200
Лагман с бараниной|Узбекская|noodle150 lamb60 pep30 tom40 onion20 carr20 oil10 broth200
Лагман жареный (кавурма-лагман)|Узбекская|noodle180 beef80 pep40 tom40 onion25 oil15 garl3
Угра-ош (домашняя лапша с мясом)|Узбекская|noodle200 mb40 carr30 onion20 tom30 broth150
Мастава (рисовый суп с мясом)|Узбекская|rice40 lamb50 boilp50 carr25 tom40 onion20 broth250 sour15 herb5
Шурпа из баранины|Узбекская|lamb90 boilp80 carr30 onion25 tom40 pep30 herb8 broth250
Шурпа из говядины|Узбекская|beef90 boilp80 carr30 onion25 tom40 pep30 herb8 broth250
Нахат-шурак (суп с нутом)|Узбекская|chick70 lamb40 boilp60 tom40 onion20 broth250
Мошхурда (суп с машем)|Узбекская|mung60 lamb40 boilp50 carr20 onion20 broth250 kat30
Мош-кичири (маш с рисом)|Узбекская|mung100 rice100 carr30 onion20 oil10
Гурч-курпа (суп с рисом и мясом)|Узбекская|rice40 lamb50 boilp60 carr30 onion25 tom40 broth250
Чучвара (пельмени в бульоне)|Узбекская|flour50 ml60 onion15 broth250 herb5
Тухум-барак (пельмени с яйцом)|Узбекская|flour50 egg40 herb10 broth250
Манты с бараниной|Узбекская|flour70 ml100 onion30 fat10
Манты с говядиной|Узбекская|flour70 mb100 onion30 fat10
Манты с тыквой|Узбекская|flour70 pump130 onion20 fat10
Хоним (паровой рулет с картофелем и мясом)|Узбекская|flour60 boilp80 ml40 onion15 oil5
Самса с бараниной (тандырная)|Узбекская|puff80 ml70 onion30 fat8
Самса с говядиной|Узбекская|puff80 mb70 onion30 fat8
Самса с курицей|Узбекская|puff80 chb60 onion30 fat8
Самса с тыквой|Узбекская|puff80 pump100 onion20 fat8 sugar3
Самса с зеленью и сыром|Узбекская|puff80 herb60 chee30 butter8
Самса с картофелем|Узбекская|puff80 boilp70 onion20 oil8
Нарын|Узбекская|noodle150 lamb80 onion20 broth60 herb5
Дымляма (мясо с овощами в казане)|Узбекская|lamb100 boilp100 carr40 cab60 tom50 pep30 onion30 fat10
Казан-кебаб (жареное мясо с картофелем)|Узбекская|lamb100 fryp150 onion30 oil10
Шашлык из баранины по-узбекски|Узбекская|lamb200 onion30 fat10
Шашлык из говядины по-узбекски|Узбекская|beef200 onion30 fat10
Шашлык из курицы по-узбекски|Узбекская|cht200 onion30
Люля-кебаб узбекский|Узбекская|ml150 onion30 fat10 herb8
Жигар-кебаб (печёночный шашлык)|Узбекская|liver150 fat20 onion25
Тандыр-кебаб из баранины|Узбекская|lamb200 onion20
Шавля (густая рисовая каша с мясом)|Узбекская|rice100 beef60 onion25 carr30 tom40 oil10 broth150
Хасип (колбаса с рисом)|Узбекская|rice60 lamb80 fat20 onion10
Курутоб|Узбекская|bread60 chee40 onion30 oil10 herb10 tom40
Чалоп (холодный суп с катыком)|Узбекская|kat250 cuc60 rad30 herb15 garl2
Ачичук (салат из помидоров и лука)|Узбекская|tom150 onion40 herb10 pep20
Салат Ташкент (редька, говядина, лук)|Узбекская|rad80 beef60 onion30 mayo30
Салат из редьки с морковью|Узбекская|rad100 carr40 onion15 oil8
Салат из баклажанов и помидоров по-узбекски|Узбекская|eggp120 tom80 pep30 onion20 oil10 herb8
Баклажаны с мясом по-узбекски|Узбекская|eggp150 lamb60 tom50 onion30 oil10
Перцы фаршированные по-узбекски|Узбекская|pep120 ml60 rice30 onion20 tom30
Жареная печень с луком|Узбекская|liver150 onion40 oil8
Мясо с айвой|Узбекская|lamb120 quince80 onion25 oil10
Капуста тушёная с мясом по-узбекски|Узбекская|cab200 lamb60 carr25 onion20 tom20
Лепёшка узбекская (обинон)|Узбекская|dough100
Патыр (слоёная лепёшка)|Узбекская|dough100 butter12
Пишме (жареные лепёшки)|Узбекская|flour80 milk30 oil25 sugar5
Халваитар (сладкая лепёшка)|Узбекская|flour50 butter20 sugar20 milk50
Чак-чак узбекский|Узбекская|flour60 egg30 honey40 sugar20 oil15
Халва кунжутная|Узбекская|ses50 sugar40 honey10
Пахлава узбекская|Узбекская|flour60 butter30 wal30 sugar30 egg10
Навват (кристаллический сахар)|Узбекская|sugar100
Чай зелёный по-узбекски|Напитки|tea250
Чай с лимоном и сахаром|Напитки|tea250 lem5 sugar8
Катык|Напитки|kat250
Компот из кураги|Напитки|apr25 water250 sugar10`;
DATA.split('\n').forEach(l => {
  const [n, c, t] = l.split('|');
  if (!n || !t) return;
  const r = calc(t);
  if (!r) return;
  const key = norm(n);
  if (SEEN.has(key)) return;
  SEEN.add(key);
  const drink = c === 'Напитки';
  const e = { n, k: Math.round(r.k), p: R1(r.p), f: R1(r.f), u: R1(r.c), cat: c, kd: drink ? 'drink' : 'dish' };
  if (!drink) e.pc = { n: 'порция', g: Math.round(r.w / 10) * 10 };
  OUT.push(e);
});
window.FOOD_CATALOG_UZBEK = OUT;
function inject() {
  let arr = null;
  try { arr = typeof FD !== 'undefined' && Array.isArray(FD) ? FD : null; } catch (e) { arr = null; }
  if (!arr) return false;
  const have = new Set(arr.map(f => norm(f.n)));
  let added = 0;
  for (const e of OUT) { if (have.has(norm(e.n))) continue; arr.push(e); have.add(norm(e.n)); added++; }
  window.FOOD_CATALOG_UZBEK_ADDED = added;
  return true;
}
if (!inject()) { let t = 0; const iv = setInterval(() => { if (inject() || ++t > 40) clearInterval(iv); }, 250); }
})();
