/* Карточка блюда: подсказка по расписанию, «В избранное», «Рецепт». Экран рецепта: состав, шаги, добавить в приём пищи, избранное, продукты (Яндекс Лавка), видео (YouTube), заказ блюда (Яндекс Еда). */
(() => {
'use strict';
if (window.__foodRecipeUi) return;
window.__foodRecipeUi = true;
const NAMES = Object.fromEntries(`chb=куриная грудка;cht=куриные бёдра;tur=филе индейки;beef=говядина;pork=свинина;lamb=баранина;sal=лосось;cod=треска;tun=тунец консервированный;shr=креветки;pol=минтай;tro=форель;tofu=тофу;mb=говяжий фарш;ml=бараний фарш;mc=куриный фарш;mp=свиной фарш;bacon=бекон;ham=ветчина;saus=колбаски;liver=печень;egg=яйцо;crab=крабовые палочки;squid=кальмар;mus=мидии;herr=сельдь;sprat=шпроты;smsal=слабосолёная сёмга;fish=филе белой рыбы;carp=карп;prosc=прошутто;jamon=хамон;chor=чоризо;salami=салями;veal=телятина;duck=утка;rabbit=крольчатина;mack=скумбрия;hake=хек;sard=сардины;rice=рис;rrice=бурый рис;buck=гречка;mash=картофельное пюре;bulg=булгур;quin=киноа;pasta=макароны;wpasta=цельнозерновая паста;gnoc=ньокки;lent=чечевица;cous=кускус;boilp=картофель;bakp=картофель;fryp=картофель;sweetp=батат;rnood=рисовая лапша;udon=лапша удон;soba=лапша соба;noodle=лапша;bean=фасоль;chick=нут;peas=зелёный горошек;mung=маш;corn=кукуруза;oat=овсяные хлопья;flakes=овсяные хлопья;millet=пшено;polenta=кукурузная крупа;semol=манная крупа;bread=хлеб;rye=ржаной хлеб;tort=тортилья;pita=лаваш;bag=багет;pret=брецель;sushir=рис для суши;flour=мука;dough=тесто;yeast=дрожжевое тесто;puff=слоёное тесто;cornf=кукурузная мука;gran=гранола;pelm=пельмени;veg=овощная смесь;broc=брокколи;gbean=стручковая фасоль;zuc=кабачок;caul=цветная капуста;spin=шпинат;tom=помидоры;cuc=огурцы;pep=болгарский перец;carr=морковь;onion=лук;cab=капуста;mush=шампиньоны;eggp=баклажаны;pump=тыква;beet=свёкла;avo=авокадо;let=салат листовой;arug=руккола;cel=сельдерей;rad=редис;garl=чеснок;herb=зелень;oliv=маслины;pick=солёные огурцы;kraut=квашеная капуста;kim=кимчи;asp=спаржа;leek=лук-порей;oil=растительное масло;fat=курдючный жир;butter=сливочное масло;sour=сметана;cream=сливки;milk=молоко;kef=кефир;curd=творог;matsoni=мацони;kat=катык;yog=йогурт;chee=сыр;sulug=сулугуни;imer=имеретинский сыр;moz=моцарелла;feta=фета;parm=пармезан;cch=творожный сыр;masc=маскарпоне;rico=рикотта;coco=кокосовое молоко;mayo=майонез;tsauce=томатный соус;tpaste=томатная паста;soy=соевый соус;pesto=песто;hum=хумус;tahini=тахини;mus_=горчица;ketch=кетчуп;broth=бульон;water=вода;wine=вино;aspic=холодец;tkem=ткемали;sugar=сахар;honey=мёд;jam=варенье;cond=сгущёнка;zeph=зефир;chocd=шоколад;cocoa=какао;maple=кленовый сироп;wal=грецкие орехи;alm=миндаль;pb=арахисовая паста;pean=арахис;cash=кешью;seed=тыквенные семечки;chia=семена чиа;ses=кунжут;ban=банан;app=яблоко;ber=ягоды;org=апельсин;pear=груша;mang=манго;pine=ананас;peach=персик;kiwi=киви;grape=виноград;date=финики;rais=изюм;apr=курага;prune=чернослив;lem=лимонный сок;straw=клубника;blue=черника;rasp=малина;cran=клюква;cherry=вишня;plum=слива;fig=инжир;pom=гранат;quince=айва;leaf=виноградные листья;chest=каштаны;nori=нори;prot=протеин;tea=чай;coffee=кофе;oj=апельсиновый сок;appj=яблочный сок;coc=кокосовая вода;vin=уксус;teriy=соус терияки;sriracha=соус шрирача;cflake=кокосовая стружка;kama=кама`.split(';').map(s => s.split('=')));
/* Подбор состава по названию (для блюд, у которых нет точного рецепта) */
const KW = [[/куриная грудка/, 'куриная грудка', 150], [/куриные бёдра/, 'куриные бёдра', 150], [/индейк/, 'филе индейки', 150], [/говядин/, 'говядина', 150], [/свинин/, 'свинина', 150], [/баранин/, 'баранина', 150], [/лосос|сёмг/, 'лосось', 150], [/треск/, 'треска', 150], [/форел/, 'форель', 150], [/креветк/, 'креветки', 120], [/минтай/, 'минтай', 150], [/тофу/, 'тофу', 120], [/телятин/, 'телятина', 150], [/кролик/, 'крольчатина', 150], [/скумбри/, 'скумбрия', 150], [/\bхек/, 'хек', 150], [/тунц/, 'тунец', 80], [/куриц|курин/, 'курица', 100], [/ветчин/, 'ветчина', 50], [/бекон/, 'бекон', 30], [/\bрис(ом|овая|овый)?\b|бурым рисом/, 'рис', 150], [/гречк|гречнев/, 'гречка', 150], [/картофельным пюре/, 'картофельное пюре', 150], [/булгур/, 'булгур', 150], [/киноа/, 'киноа', 150], [/макарона|спагетти|пенне|фузилли|феттучине|ригатони|фарфалле/, 'паста', 200], [/чечевиц/, 'чечевица', 150], [/кускус/, 'кускус', 150], [/печёным картофелем|картофел/, 'картофель', 150], [/батат/, 'батат', 150], [/брокколи/, 'брокколи', 120], [/фасол/, 'фасоль', 120], [/цветной капуст/, 'цветная капуста', 120], [/шпинат/, 'шпинат', 80], [/нут/, 'нут', 100], [/пшённ/, 'пшено', 60], [/овсян/, 'овсяные хлопья', 50], [/кукурузн|полент/, 'кукурузная крупа', 60], [/перлов/, 'перловая крупа', 60], [/тушёными овощами/, 'овощи', 150], [/овощ/, 'овощи', 150], [/лист(ьев)? салата/, 'салат листовой', 80], [/руккол/, 'руккола', 60], [/капуст/, 'капуста', 120], [/яйц|омлет|яичниц|скрэмбл/, 'яйцо', 120], [/авокадо/, 'авокадо', 60], [/сыром|сыр\b/, 'сыр', 30], [/фет/, 'фета', 40], [/моцарелл/, 'моцарелла', 50], [/творожным сыром/, 'творожный сыр', 30], [/творог/, 'творог', 100], [/йогурт/, 'йогурт', 50], [/молок/, 'молоко', 100], [/грибами|шампиньон/, 'шампиньоны', 80], [/болгарским перцем/, 'болгарский перец', 70], [/помидор|томат/, 'помидоры', 80], [/зелен/, 'зелень', 15], [/кабачк|цукини/, 'кабачок', 90], [/хумус/, 'хумус', 50], [/кимчи/, 'кимчи', 50], [/горош/, 'зелёный горошек', 60], [/крабов/, 'крабовые палочки', 70], [/банан/, 'банан', 80], [/яблок/, 'яблоко', 80], [/ягод/, 'ягоды', 70], [/мёд/, 'мёд', 10], [/орех/, 'грецкие орехи', 15], [/курагой/, 'курага', 30], [/тыкв/, 'тыква', 80], [/изюм/, 'изюм', 20], [/миндал/, 'миндаль', 15], [/черник/, 'черника', 60], [/клубник/, 'клубника', 80], [/манго/, 'манго', 70], [/чиа/, 'семена чиа', 10], [/арахисов/, 'арахисовая паста', 15], [/оливков/, 'оливковое масло', 10], [/лимонн/, 'лимонный сок', 10], [/соевым соусом/, 'соевый соус', 10], [/карбонар/, 'бекон, сливки, пармезан', 90], [/болоньезе/, 'фарш, томатный соус', 160], [/песто/, 'песто', 30], [/арабьят|томатн(ым)? соус/, 'томатный соус', 90], [/сливочн|сливк/, 'сливки', 50], [/бульон/, 'бульон', 250], [/чесноком|чеснок/, 'чеснок', 5]];

let DB = null, loading = null;
const parseDsl = (src, re) => { const m = re.exec(src); const out = {}; if (!m) return out; m[1].split('\n').forEach(l => { const a = l.split('|'); if (a.length >= 3) out[norm(a[0])] = a[2]; }); return out; };
const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
function loadDb() {
  if (DB) return Promise.resolve(DB);
  if (loading) return loading;
  const files = [['food-catalog-extra.js?v=1', /const D = `([\s\S]*?)`;/], ['food-catalog-cuisines.js?v=1', /const DATA = `([\s\S]*?)`;/], ['food-catalog-uzbek.js?v=1', /const DATA = `([\s\S]*?)`;/]];
  loading = Promise.all(files.map(([u, re]) => fetch(u).then(r => r.text()).then(t => parseDsl(t, re)).catch(() => ({})))).then(arr => { DB = Object.assign({}, ...arr); return DB; });
  return loading;
}
function ingredients(name, tokens) {
  const list = [];
  if (tokens) {
    const sum = {};
    tokens.trim().split(/\s+/).forEach(t => { const m = /^([a-z_]+)(\d+(?:\.\d+)?)$/.exec(t); if (!m || m[1] === 'water') return; const n = NAMES[m[1]] || m[1]; sum[n] = (sum[n] || 0) + (+m[2]); });
    for (const n in sum) list.push([n, Math.round(sum[n])]);
    return { list, exact: true };
  }
  const nm = norm(name), seen = new Set();
  KW.forEach(([re, label, g]) => { if (re.test(nm) && !seen.has(label)) { seen.add(label); list.push([label, g]); } });
  return { list, exact: false };
}
function steps(name, cat) {
  const n = norm(name);
  const S = (time, arr) => ({ time, arr });
  if (/крем-суп/.test(n)) return S(35, ['Нарежьте овощи кубиками, обжарьте с луком 5 минут.', 'Залейте бульоном и варите 15–20 минут до мягкости.', 'Пробейте блендером до однородной массы, добавьте сливки.', 'Прогрейте 2–3 минуты, посолите, поперчите, подавайте с зеленью.']);
  if (/суп|борщ|щи|уха|шурпа|харчо|солянка|рассольник|мастава|окрошка|свекольник|гаспачо|лагман суповой|минестроне|довга|овдух|чалоп|мошхурда/.test(n) || cat === 'Супы') return S(50, ['Подготовьте бульон: сварите мясо или кости 40–60 минут, снимая пену.', 'Нарежьте овощи, обжарьте лук и морковь 5–7 минут.', 'Добавьте картофель, крупу или лапшу, варите 15 минут.', 'Положите зажарку и специи, проварите ещё 5 минут.', 'Дайте настояться 10 минут, подавайте с зеленью и сметаной.']);
  if (/плов/.test(n)) return S(90, ['Обжарьте мясо в казане на сильном огне до корочки.', 'Добавьте лук, затем морковь соломкой, готовьте зирвак 15 минут.', 'Залейте горячей водой, посолите, томите 30 минут.', 'Промытый рис выложите ровным слоем, залейте водой на 1–2 см выше риса.', 'Доведите до выпаривания, соберите горкой, накройте крышкой на слабом огне 20 минут.', 'Перемешайте и подавайте горячим.']);
  if (/манты|хинкали|пельмени|вареники|чучвара|тухум-барак|дюшбара/.test(n)) return S(60, ['Замесите тесто, дайте ему отдохнуть 30 минут.', 'Приготовьте начинку, добавьте лук и немного воды или бульона.', 'Раскатайте тесто, вырежьте кружки, заверните начинку.', 'Варите в подсоленной воде 8–10 минут или готовьте на пару 40 минут.', 'Подавайте горячими со сметаной или зеленью.']);
  if (/кебаб|шашлык|мцвади|люля|купаты|табака/.test(n)) return S(45, ['Нарежьте мясо кусками, замаринуйте с луком и специями на 2 часа.', 'Нанижите на шпажки или сформируйте колбаски.', 'Жарьте на углях, гриле или в духовке при 220 °C по 4–5 минут с каждой стороны.', 'Дайте отдохнуть 5 минут, подавайте с луком и зеленью.']);
  if (/пицц|пирог|пирожки|самса|хачапури|кулебяка|расстегаи|беляши|ватрушка|штрудель|киш|лобиани|кутабы|чебуреки|лепёшка|патыр|фокачча/.test(n) || cat === 'Выпечка') return S(80, ['Замесите тесто и оставьте подходить 40–60 минут.', 'Приготовьте начинку и остудите.', 'Раскатайте тесто, выложите начинку, защипните края.', 'Выпекайте при 200 °C 20–25 минут до золотистой корочки.', 'Остудите 5 минут и подавайте.']);
  if (/паста|спагетти|пенне|фузилли|феттучине|ригатони|фарфалле|лазанья|равиоли|ньокки|шпецле|лапша/.test(n) || cat === 'Паста') return S(25, ['Отварите пасту в подсоленной воде до состояния аль денте.', 'Приготовьте соус: обжарьте чеснок или лук, добавьте основные ингредиенты.', 'Смешайте пасту с соусом, добавьте немного воды от варки.', 'Подавайте сразу, посыпьте сыром и зеленью.']);
  if (/боул/.test(n) || cat === 'Боулы') return S(25, ['Отварите основу (рис, киноа, булгур) и остудите.', 'Приготовьте белок: запеките, обжарьте или отварите.', 'Нарежьте овощи и добавки.', 'Соберите боул секторами, заправьте маслом или соусом.']);
  if (/каша/.test(n)) return S(25, ['Промойте крупу, залейте водой или молоком в пропорции 1:2–1:2,5.', 'Доведите до кипения, варите на слабом огне 15–20 минут, помешивая.', 'Добавьте масло и подсластитель по вкусу, накройте на 5 минут.', 'Подавайте с фруктами, ягодами или орехами.']);
  if (/омлет|яичниц|скрэмбл|шакшука|кюкю/.test(n)) return S(12, ['Подготовьте добавки: нарежьте овощи или ветчину и слегка обжарьте.', 'Взбейте яйца с молоком или сливками, посолите.', 'Влейте на разогретую сковороду, готовьте на среднем огне 4–6 минут под крышкой.', 'Подавайте сразу, посыпьте зеленью.']);
  if (/салат|винегрет|оливье|ачичук|пхали|капрезе/.test(n) || cat === 'Салаты') return S(20, ['Отварите, если нужно, овощи и яйца, остудите.', 'Нарежьте все ингредиенты кубиками или соломкой.', 'Смешайте, заправьте маслом, соусом или сметаной, посолите.', 'Дайте настояться 10 минут и подавайте охлаждённым.']);
  if (/бутерброд|тост|сэндвич|ролл|шаурма|бургер|тортилья|тако|буррито|кесадилья/.test(n) || cat === 'Бутерброды') return S(10, ['Подготовьте начинку: нарежьте овощи и основной ингредиент.', 'Слегка подсушите хлеб, лаваш или тортилью.', 'Смажьте основу соусом, выложите начинку.', 'Сверните или соберите, при желании прогрейте на сковороде 1–2 минуты.']);
  if (cat === 'Десерты' || /торт|пирожное|чизкейк|мусс|пахлава|халва|чак-чак|тирамису|панна/.test(n)) return S(60, ['Подготовьте продукты комнатной температуры.', 'Смешайте основу и взбейте до однородности.', 'Выпекайте или охладите по рецепту до готовности.', 'Охладите минимум 2 часа и украсьте перед подачей.']);
  if (cat === 'Напитки' || /смузи|коктейль|чай|кофе|морс|компот|кисель|квас|лимонад|латте|капучино|какао|катык|дуг/.test(n)) return S(8, ['Подготовьте ингредиенты.', 'Смешайте, заварите или взбейте блендером до однородности.', 'Подавайте охлаждённым или горячим, по желанию добавьте лёд или мёд.']);
  if (/запечённ/.test(n)) return S(40, ['Разогрейте духовку до 200 °C.', 'Посолите, поперчите, смажьте маслом и специями.', 'Выложите на противень рядом с гарниром.', 'Запекайте 25–30 минут до румяной корочки, перевернув на середине.', 'Дайте отдохнуть 5 минут и подавайте.']);
  if (/тушён|тушёная/.test(n)) return S(60, ['Нарежьте мясо или рыбу порционно, обжарьте до корочки.', 'Добавьте лук, морковь и специи, обжарьте 5 минут.', 'Залейте водой или бульоном до половины, накройте крышкой.', 'Томите на слабом огне 30–45 минут до мягкости.', 'Подавайте с гарниром.']);
  if (/на гриле/.test(n)) return S(25, ['Замаринуйте основной продукт на 20–30 минут.', 'Разогрейте гриль или сковороду-гриль.', 'Жарьте по 4–6 минут с каждой стороны до готовности.', 'Подавайте с гарниром и зеленью.']);
  if (/на пару/.test(n)) return S(30, ['Нарежьте продукты порционно, посолите.', 'Выложите в пароварку или дуршлаг над кипящей водой.', 'Готовьте 15–25 минут под крышкой.', 'Подавайте с гарниром и лимоном.']);
  if (/жарен/.test(n)) return S(30, ['Посолите и поперчите основной продукт, обваляйте в муке при желании.', 'Разогрейте сковороду с маслом.', 'Жарьте 4–6 минут с каждой стороны до золотистой корочки.', 'Подавайте с гарниром.']);
  if (/отварн/.test(n)) return S(35, ['Доведите подсоленную воду до кипения.', 'Опустите продукт и варите 20–30 минут на слабом огне.', 'Приготовьте гарнир по инструкции.', 'Подавайте горячим с зеленью.']);
  return S(40, ['Подготовьте и нарежьте ингредиенты.', 'Обработайте основной продукт: обжарьте, запеките или отварите до готовности.', 'Приготовьте гарнир или соус.', 'Соберите блюдо, посолите и подавайте горячим.']);
}

const css = document.createElement('style');
css.id = 'food-recipe-ui-style';
css.textContent = `
#food-add-dialog .fr-actions{margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:8px}
#food-add-dialog .fr-sched{grid-column:1/-1;text-align:center;font-size:12px;color:#98b5aa;padding:2px 0 0}
#food-add-dialog .fr-sched b{color:#c6f85c;font-weight:700}
.fr-btn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 12px;border-radius:14px;border:1px solid rgba(178,232,207,.2)!important;background:#112d25!important;color:#eef7f2;font:600 13.5px system-ui,-apple-system,sans-serif;cursor:pointer;text-align:center;transition:transform .15s,border-color .15s,background .15s}
.fr-btn:active{transform:scale(.96)}
.fr-btn.on{background:rgba(198,248,92,.16)!important;border-color:#c6f85c!important;color:#c6f85c}
.fr-btn.pri{background:#c6f85c!important;color:#0a1914;border-color:#c6f85c!important;font-weight:800}
#fr-recipe{width:min(440px,calc(100vw - 16px));max-height:min(760px,92dvh);margin:auto;padding:0;overflow:hidden;color:#eef7f2;border:1px solid rgba(178,232,207,.2);border-radius:26px;background:linear-gradient(180deg,#0b1f1a,#081713);box-shadow:0 28px 70px -12px rgba(0,0,0,.9);font:14px/1.45 system-ui,-apple-system,sans-serif}
#fr-recipe[open]{display:flex;flex-direction:column}
#fr-recipe::backdrop{background:rgba(2,9,7,.78);backdrop-filter:blur(8px)}
#fr-recipe *{box-sizing:border-box}
.fr-head{display:flex;justify-content:space-between;gap:10px;padding:16px 16px 8px 20px;flex:none}
.fr-head h2{margin:0;font-size:20px;line-height:1.25;letter-spacing:-.02em}
.fr-eye{font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#c6f85c}
.fr-x{width:36px;height:36px;flex:none;border-radius:50%;border:1px solid rgba(178,232,207,.2)!important;background:#112d25!important;color:#98b5aa;font-size:18px;cursor:pointer}
.fr-body{flex:1 1 auto;overflow-y:auto;padding:4px 20px 16px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.fr-meta{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
.fr-meta span{padding:4px 10px;border-radius:999px;background:#112d25;border:1px solid rgba(178,232,207,.16);font-size:12px;color:#bcd3c9}
.fr-h{margin:14px 0 8px;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#c6f85c}
.fr-ing{list-style:none;margin:0;padding:0;border:1px solid rgba(178,232,207,.14);border-radius:16px;background:#0f2821;overflow:hidden}
.fr-ing li{display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid rgba(255,255,255,.06)}
.fr-ing li:last-child{border-bottom:0}
.fr-ing span{flex:1}
.fr-ing em{font-style:normal;color:#98b5aa;font-variant-numeric:tabular-nums}
.fr-ing a{text-decoration:none;font-size:16px;padding:2px 4px}
.fr-steps{counter-reset:s;list-style:none;margin:0;padding:0}
.fr-steps li{counter-increment:s;position:relative;padding:10px 12px 10px 46px;margin-bottom:8px;border-radius:14px;background:#0f2821;border:1px solid rgba(178,232,207,.12)}
.fr-steps li::before{content:counter(s);position:absolute;left:12px;top:10px;width:24px;height:24px;border-radius:50%;background:#c6f85c;color:#0a1914;font-weight:800;font-size:12px;display:flex;align-items:center;justify-content:center}
.fr-note{margin-top:8px;padding:9px 12px;border-radius:12px;background:#112d25;border:1px solid rgba(178,232,207,.14);color:#98b5aa;font-size:12px}
.fr-foot{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 16px 16px;border-top:1px solid rgba(178,232,207,.12);background:#0b1f1a}
.fr-foot .wide{grid-column:1/-1}
`;
document.head.appendChild(css);

const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MEALS = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];
const nowMeal = () => { const h = new Date().getHours(); return h < 11 ? MEALS[0] : h < 16 ? MEALS[1] : h < 21 ? MEALS[2] : MEALS[3]; };
const say = m => { try { toast(m); } catch (e) {} };
const favs = () => { try { return JSON.parse(localStorage.getItem('setup_fav_foods') || '[]'); } catch (e) { return []; } };
const isFav = n => favs().some(f => f && f.n === n);
const dlgEl = () => document.getElementById('food-add-dialog');
const cardInfo = () => {
  const d = dlgEl();
  if (!d) return null;
  const p = Array.from(d.querySelectorAll('.fam-primary')).find(b => /^Добавить в/.test(b.textContent.trim()));
  const nm = d.querySelector('.fam-pname');
  if (!p || !nm) return null;
  const t = d.querySelector('#fam-title');
  const meal = t ? (t.textContent.split('·')[1] || '').trim() : '';
  return { d, p, name: nm.textContent.trim(), dish: !!d.querySelector('.fam-tag.dish'), meal };
};

function decorate() {
  const c = cardInfo();
  const d = dlgEl();
  if (!d) return;
  const old = d.querySelector('.fr-actions');
  if (!c) { if (old) old.remove(); return; }
  if (old && old.dataset.name === c.name && old.dataset.meal === c.meal) return;
  if (old) old.remove();
  const now = nowMeal();
  const box = document.createElement('div');
  box.className = 'fr-actions';
  box.dataset.name = c.name;
  box.dataset.meal = c.meal;
  const sched = c.meal === now ? 'Сейчас по расписанию: <b>' + E(now) + '</b>' : 'Выбрано: <b>' + E(c.meal) + '</b> · по расписанию сейчас: ' + E(now);
  const fav = isFav(c.name);
  box.innerHTML = '<div class="fr-sched">' + sched + '</div>' +
    '<button type="button" class="fr-btn' + (fav ? ' on' : '') + '" data-act="fav" data-key="' + E(c.name) + '" data-fr="fav">' + (fav ? '♥ В избранном' : '♡ В избранное') + '</button>' +
    (c.dish ? '<button type="button" class="fr-btn" data-fr="recipe">📖 Рецепт</button>' : '<button type="button" class="fr-btn" data-fr="eda">🛵 Заказать</button>');
  const anchor = c.p.closest('.fam-dual') || c.p;
  anchor.after(box);
}

function toggleLabel(btn, name) { setTimeout(() => { const on = isFav(name); btn.classList.toggle('on', on); btn.textContent = on ? '♥ В избранном' : '♡ В избранное'; }, 80); }

const lavka = q => 'https://lavka.yandex.ru/search?text=' + encodeURIComponent(q);
const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent('рецепт ' + q);
const eda = q => 'https://eda.yandex.ru/search?text=' + encodeURIComponent(q);

let rd = null;
async function openRecipe(name, meal) {
  const db = await loadDb();
  const tokens = db[norm(name)];
  const ing = ingredients(name, tokens);
  const catGuess = '';
  const st = steps(name, catGuess);
  const info = cardInfo();
  if (!rd || !rd.isConnected) {
    document.querySelectorAll('#fr-recipe').forEach(x => x.remove());
    rd = document.createElement('dialog');
    rd.id = 'fr-recipe';
    document.body.appendChild(rd);
    rd.addEventListener('click', e => { if (e.target === rd) rd.close(); });
  }
  const macros = (() => { const d = dlgEl(); const t = d ? d.querySelector('.fam-per') : null; return t ? t.textContent.trim() : ''; })();
  const kcal = (() => { const d = dlgEl(); const t = d ? d.querySelector('.fam-kcal b') : null; return t ? t.textContent.trim() + ' ккал в порции' : ''; })();
  const fav = isFav(name);
  rd.innerHTML =
    '<div class="fr-head"><div><div class="fr-eye">Рецепт</div><h2>' + E(name) + '</h2></div><button type="button" class="fr-x" data-fr="close" aria-label="Закрыть">✕</button></div>' +
    '<div class="fr-body"><div class="fr-meta"><span>⏱ ~' + st.time + ' мин</span>' + (kcal ? '<span>🔥 ' + E(kcal) + '</span>' : '') + (macros ? '<span>' + E(macros) + '</span>' : '') + '</div>' +
    '<div class="fr-h">Ингредиенты' + (ing.exact ? ' (на 1 порцию)' : '') + '</div>' +
    (ing.list.length ? '<ul class="fr-ing">' + ing.list.map(([n, g]) => '<li><span>' + E(n) + '</span><em>' + g + ' г</em><a href="' + lavka(n) + '" target="_blank" rel="noopener" title="Найти в Яндекс Лавке">🛒</a></li>').join('') + '</ul>' : '<div class="fr-note">Точный состав для этого блюда не задан.</div>') +
    (ing.exact ? '' : '<div class="fr-note">Состав подобран по названию блюда и приблизителен.</div>') +
    '<div class="fr-h">Приготовление</div><ol class="fr-steps">' + st.arr.map(s => '<li>' + E(s) + '</li>').join('') + '</ol>' +
    '<div class="fr-note">Количество продуктов и время указаны ориентировочно. Подстраивайте под свою плиту и вкус.</div></div>' +
    '<div class="fr-foot">' +
    '<button type="button" class="fr-btn pri wide" data-fr="add">Добавить в ' + E(meal || nowMeal()) + '</button>' +
    '<button type="button" class="fr-btn' + (fav ? ' on' : '') + '" data-fr="fav2">' + (fav ? '♥ В избранном' : '♡ В избранное') + '</button>' +
    '<button type="button" class="fr-btn" data-fr="buy">🛒 Продукты в Лавке</button>' +
    '<button type="button" class="fr-btn" data-fr="yt">▶ Видео на YouTube</button>' +
    '<button type="button" class="fr-btn" data-fr="eda2">🛵 Заказать блюдо</button></div>';
  rd.__name = name;
  rd.__ing = ing.list;
  if (!rd.open) { try { rd.showModal(); } catch (er) { rd.show(); } }
}

document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-fr]');
  if (!b) return;
  const act = b.dataset.fr;
  if (act === 'fav') { const nm = b.dataset.key; toggleLabel(b, nm); return; }
  if (act === 'recipe') { e.preventDefault(); e.stopPropagation(); const c = cardInfo(); if (c) openRecipe(c.name, c.meal).catch(er => { say('Не удалось открыть рецепт'); try { console.error(er); } catch (x) {} }); else say('Не удалось открыть рецепт'); return; }
  if (act === 'eda') { e.preventDefault(); const c = cardInfo(); if (c) window.open(eda(c.name), '_blank', 'noopener'); return; }
  if (!rd || !rd.contains(b)) return;
  e.preventDefault();
  e.stopPropagation();
  const name = rd.__name;
  if (act === 'close') rd.close();
  else if (act === 'add') { rd.close(); const c = cardInfo(); if (c) c.p.click(); }
  else if (act === 'fav2') { const fb = dlgEl() && dlgEl().querySelector('.fr-actions [data-fr="fav"]'); if (fb) fb.click(); toggleLabel(b, name); }
  else if (act === 'buy') {
    const text = 'Продукты для «' + name + '»:\n' + rd.__ing.map(([n, g]) => '• ' + n + ' — ' + g + ' г').join('\n');
    try { if (navigator.clipboard) navigator.clipboard.writeText(text); } catch (er) {}
    say('Список скопирован. Открываю Яндекс Лавку');
    const main = rd.__ing.slice().sort((a, c) => c[1] - a[1])[0];
    window.open(lavka(main ? main[0] : name), '_blank', 'noopener');
  }
  else if (act === 'yt') window.open(yt(name), '_blank', 'noopener');
  else if (act === 'eda2') window.open(eda(name), '_blank', 'noopener');
}, true);

let raf = 0;
const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { decorate(); } catch (e) {} }); };
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
schedule();
})();
