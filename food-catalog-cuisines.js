/* Блюда русской, европейской, азербайджанской и грузинской кухни. КБЖУ на 100 г рассчитано из состава рецептов. */
(function () {
'use strict';
if (window.__foodCatalogCuisines) return;
window.__foodCatalogCuisines = true;
const ING = {};
`chb 165 31 3.6 0
cht 210 26 11 0
beef 220 28 12 0
pork 200 27 10 0
lamb 250 25 16 0
veal 170 28 6 0
duck 300 24 22 0
sal 208 22 13 0
cod 105 23 1 0
tun 116 26 1 0
shr 100 21 1.5 0.5
mb 250 26 17 0
ml 280 24 20 0
mc 170 20 10 0
mp 290 24 22 0
bacon 420 13 40 1
ham 145 18 7 1
saus 300 14 27 2
liver 167 24 6.5 1
egg 157 12.7 11.5 0.7
crab 95 5 1 15
squid 110 18 2 3
mus 86 12 2.2 3.7
herr 217 18 16 0
sprat 363 17 32 0
smsal 200 22 12 0
fish 110 21 2.5 0
carp 150 19 8 0
prosc 250 26 16 0
jamon 240 30 13 0
chor 455 24 38 2
salami 430 22 38 1
rice 130 2.7 0.3 28
buck 110 4 1.1 21
mash 110 2 4 16
bulg 83 3 0.2 19
pasta 158 5.8 0.9 31
gnoc 130 3 0.5 28
boilp 87 2 0.1 20
fryp 190 2.5 9 25
bean 127 8.7 0.5 23
peas 118 8 0.4 21
corn 96 3.4 1.5 21
polenta 70 1.7 0.4 15
semol 100 3 3 15
millet 119 3.5 1 23
bread 250 8 3 49
rye 210 6.6 1.2 40
pita 275 9 1.2 56
bag 270 9 1 56
pret 330 9 3 66
flour 334 10 1 70
dough 230 7 1 48
yeast 270 8 5 50
puff 550 7 38 45
cornf 360 7 3.9 76
sugar 400 0 0 100
honey 330 0.8 0 82
jam 250 0.4 0 62
cond 320 7 8.5 56
zeph 300 1 0 78
chocd 540 6 35 50
cocoa 230 20 14 58
cab 28 1.8 0.1 6
kraut 19 0.9 0.1 4.3
carr 41 0.9 0.2 10
onion 40 1.1 0.1 9
beet 43 1.6 0.2 10
tom 18 0.9 0.2 3.9
cuc 15 0.8 0.1 3.6
pep 27 1 0.3 6
eggp 35 1 0.2 8
zuc 17 1.2 0.3 3
spin 23 2.9 0.4 3.6
herb 30 3 0.5 5
garl 149 6.4 0.5 33
mush 27 3 0.3 3.3
pump 26 1 0.1 6.5
pick 11 0.3 0.1 2.3
oliv 115 0.8 11 6
lem 22 0.4 0.2 7
rad 16 0.7 0.1 3.4
arug 25 2.6 0.7 3.7
app 52 0.3 0.2 14
cherry 52 0.8 0.2 11
plum 46 0.7 0.3 11
quince 57 0.4 0.1 15
fig 74 0.8 0.3 19
grape 69 0.7 0.2 18
pom 83 1.7 1.2 19
leaf 90 5 0.5 12
wal 654 15 65 7
alm 575 21 50 22
chest 213 2.4 2.3 46
apr 241 3.4 0.5 63
prune 240 2.2 0.4 64
rais 299 3 0.5 79
cran 46 0.4 0.1 12
ber 45 0.8 0.3 10
oil 884 0 100 0
butter 717 0.9 81 0.1
sour 206 2.8 20 3.2
cream 205 2.8 20 3.7
milk 52 2.8 2.5 4.7
kef 53 2.9 2.5 4
curd 121 17 5 1.8
matsoni 60 3.2 3.5 4
yog 73 10 2 4
chee 350 25 27 0
sulug 290 20 23 0.5
imer 240 17 18 1
moz 250 18 19 2
feta 264 14 21 4
parm 392 36 26 3.2
masc 430 5 45 4
tkem 60 0.5 0.2 14
tsauce 30 1.4 0.3 6
tpaste 80 4 0.5 15
mayo 200 1 20 4
mus_ 66 4 4 6
broth 15 1.5 0.5 0.5
water 0 0 0 0
wine 85 0.1 0 2.6
aspic 140 13 9 0.5
pelm 275 12 12 29
vin 21 0 0 0.9
tea 1 0 0 0.2`.split('\n').forEach(l => { const a = l.trim().split(' '); if (a.length === 5) ING[a[0]] = { k: +a[1], p: +a[2], f: +a[3], c: +a[4] }; });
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
const DATA = `Борщ красный с говядиной и сметаной|Русская|beef50 beet50 cab50 boilp50 carr20 onion20 tpaste10 broth200 sour15
Борщ с фасолью и грудинкой|Русская|bean40 pork30 beet50 cab40 boilp40 carr20 tpaste10 broth200 sour15
Борщ зелёный со щавелем и яйцом|Русская|herb50 egg40 boilp60 beef40 broth250 sour15
Щи кислые с квашеной капустой|Русская|kraut100 beef40 carr20 onion20 boilp40 broth200
Щи из свежей капусты с мясом|Русская|cab100 beef40 carr20 onion20 boilp40 broth200 sour15
Солянка сборная мясная|Русская|saus40 ham30 beef30 pick40 oliv10 tpaste10 broth250 sour15 lem5
Рассольник ленинградский|Русская|bulg50 pick50 boilp60 carr20 onion20 broth250
Уха из судака|Русская|fish100 boilp70 carr25 onion20 broth250 herb5
Уха из сёмги|Русская|sal80 boilp70 carr25 onion20 broth250 herb5
Окрошка на квасе с колбасой|Русская|water200 sugar8 cuc60 rad30 boilp60 egg50 ham50 herb10
Окрошка на кефире с курицей|Русская|kef200 cuc60 rad30 boilp60 egg50 chb50 herb10
Свекольник холодный|Русская|beet100 kef200 cuc40 egg40 herb10 boilp40
Суп гороховый с копчёностями|Русская|peas80 saus30 carr25 onion20 boilp50 broth200
Куриный суп с лапшой домашней|Русская|chb60 pasta50 carr25 onion20 boilp40 broth250
Суп с фрикадельками|Русская|mc70 boilp60 carr25 onion20 broth250 herb5
Суп грибной с перловкой|Русская|mush100 bulg40 boilp50 carr20 onion20 broth200 sour15
Пельмени сибирские со сметаной|Русская|pelm200 sour30
Пельмени в бульоне|Русская|pelm160 broth200
Вареники с картофелем и жареным луком|Русская|boilp100 flour60 onion15 oil6
Вареники с творогом и сметаной|Русская|curd90 flour50 egg10 sugar8 sour30
Вареники с вишней|Русская|flour60 cherry80 sugar12
Блины с мясом|Русская|flour40 egg30 milk100 mc80 oil8
Блины со сметаной и мёдом|Русская|flour40 egg30 milk100 sour30 honey15 oil6
Оладьи на кефире со сметаной|Русская|flour60 kef80 egg20 sugar8 oil10 sour30
Сырники со сметаной|Русская|curd140 egg20 flour25 sugar10 oil10 sour30
Драники с мясной подливкой|Русская|boilp140 egg25 flour15 oil15 beef40
Котлеты пожарские|Русская|chb120 bread20 butter15 milk15
Котлеты по-киевски|Русская|chb120 butter25 bread20 egg15 oil10
Котлеты домашние говяжьи|Русская|mb130 mp40 onion20 bread20 egg10
Тефтели в сметанном соусе|Русская|mb100 rice20 sour60 onion20
Бефстроганов с картофельным пюре|Русская|beef120 mush50 onion25 sour40 mash150
Гуляш говяжий с гречкой|Русская|beef120 onion30 pep30 tpaste15 broth60 buck150
Голубцы с мясом в томатном соусе|Русская|cab120 mb70 rice40 tsauce40 sour20
Ленивые голубцы|Русская|cab100 mb70 rice40 tsauce40
Фаршированные перцы с мясом и рисом|Русская|pep130 mb70 rice40 tsauce40 sour15
Жаркое по-домашнему со свининой|Русская|pork100 boilp120 carr30 onion25 sour20
Картофель жареный с грибами|Русская|fryp150 mush80 onion20
Картошка отварная с селёдкой и луком|Русская|boilp150 herr70 onion15 oil8
Макароны по-флотски|Русская|pasta180 mb80 onion25 oil8
Гречка по-купечески с мясом|Русская|buck150 mp70 onion30 carr25 oil6
Плов по-русски со свининой|Русская|pork70 rice180 carr50 onion30 oil12
Курица в сметане с картофелем|Русская|cht120 sour50 boilp150
Куриные котлеты с гречкой|Русская|mc120 egg15 bread15 onion15 buck150
Печень по-строгановски с пюре|Русская|liver120 onion30 sour40 mash150
Говядина тушёная с овощами|Русская|beef120 carr30 onion25 pep30 tpaste10
Мясо по-французски с картофелем|Русская|pork120 boilp100 chee40 onion25 mayo20
Холодец говяжий с горчицей|Русская|aspic180 mus_8
Селёдка под шубой|Русская|herr50 boilp50 beet60 carr30 egg25 mayo40
Оливье с колбасой|Русская|boilp60 carr30 egg50 saus40 pick40 peas30 mayo40
Оливье с курицей|Русская|boilp60 carr30 egg50 chb50 pick40 peas30 mayo40
Винегрет с квашеной капустой|Русская|beet80 boilp60 carr30 kraut30 pick30 oil10
Салат Мимоза|Русская|tun60 boilp50 carr30 egg50 chee20 mayo35
Салат Столичный|Русская|chb60 boilp50 carr20 egg40 pick30 peas30 mayo35
Крабовый салат с кукурузой|Русская|crab80 corn50 egg50 cuc40 mayo25
Салат из свежей капусты и моркови|Русская|cab130 carr50 oil8 vin5
Салат из редиса со сметаной|Русская|rad70 cuc100 sour30 herb8
Бутерброд со шпротами и огурцом|Русская|rye50 sprat30 cuc20 butter5
Бутерброд с красной рыбой и маслом|Русская|rye50 smsal30 butter10
Кулебяка с рыбой и рисом|Русская|yeast130 sal50 rice30 egg25
Пирожки с капустой печёные|Русская|yeast70 cab50 egg15 oil5
Пирожки с картошкой жареные|Русская|yeast70 boilp60 oil12
Пирожки с яйцом и зелёным луком|Русская|yeast70 egg50 herb10
Пирожки с мясом|Русская|yeast70 mb50 onion10
Пирожки с яблоками|Русская|yeast70 app70 sugar10
Расстегаи с рыбой|Русская|yeast90 cod50 egg20 butter8
Беляши с мясом|Русская|yeast90 mb70 onion15 oil15
Ватрушка с творогом|Русская|yeast80 curd70 sugar15 egg10
Пирог с капустой|Русская|yeast120 cab100 egg30 oil8
Пирог рыбный|Русская|yeast120 cod80 onion20 butter10
Шарлотка с яблоками|Русская|app200 flour60 egg60 sugar50
Каша манная на молоке с маслом|Русская|semol200 butter8 sugar8
Каша пшённая с тыквой|Русская|millet200 pump100 butter8 honey8
Каша гречневая с молоком|Русская|buck150 milk100 butter5
Каша рисовая молочная|Русская|rice150 milk100 butter5 sugar8
Каша гречневая с грибами и луком|Русская|buck180 mush70 onion30 oil8
Творожная запеканка со сметаной|Русская|curd160 egg30 flour15 sugar12 sour30
Судак запечённый со сметаной|Русская|fish150 sour40 onion20
Карп жареный|Русская|carp150 flour15 oil15
Рыбные котлеты из трески|Русская|cod130 bread15 egg15 onion15 oil8
Треска в кляре|Русская|cod140 flour30 egg25 oil18
Рыба под маринадом|Русская|cod140 carr40 onion30 tpaste15 oil10
Грибы жареные со сметаной|Русская|mush200 sour40 onion20 oil8
Капуста тушёная с мясом|Русская|cab200 pork60 carr25 onion20 tpaste10
Медовик|Русская|flour60 honey30 sour80 sugar30 egg20
Наполеон|Русская|puff80 cream80 sugar25 butter20
Зефир|Русская|zeph50
Пасха творожная|Русская|curd120 sour30 sugar20 rais15 butter10
Кулич пасхальный|Русская|yeast80 sugar20 butter15 egg20 rais15
Пряники медовые|Русская|flour60 honey30 sugar10
Пирожное Картошка|Русская|flour40 butter30 cond40 cocoa8
Квас хлебный|Напитки|water250 sugar15 rye10
Морс клюквенный|Напитки|cran30 water200 sugar15
Компот из сухофруктов|Напитки|apr15 prune10 rais10 water250 sugar8
Кисель ягодный|Напитки|ber40 water200 sugar15
Сбитень|Напитки|water250 honey20 sugar5
Чай с вареньем|Напитки|tea250 jam25
Паста карбонара|Европейская|pasta200 bacon40 egg50 parm20 cream30
Паста болоньезе|Европейская|pasta200 mb80 tsauce80 onion20 oil5
Паста арабьята|Европейская|pasta200 tsauce90 garl4 oil8 parm8
Паста с морепродуктами|Европейская|pasta200 shr50 mus50 squid40 tsauce50 oil8 garl3
Паста алио э олио|Европейская|pasta200 oil15 garl5 herb5
Паста с базиликом и пармезаном|Европейская|pasta200 oil12 herb10 parm15 wal10 garl3
Лазанья болоньезе|Европейская|pasta120 mb80 tsauce80 cream60 chee30
Каннеллони с мясом и шпинатом|Европейская|pasta100 mb70 spin40 tsauce70 cream40 chee20
Равиоли с творогом и шпинатом|Европейская|pasta150 curd50 spin40 parm10 butter10
Ньокки со сливочным сыром|Европейская|gnoc200 cream50 chee25
Ньокки с томатным соусом|Европейская|gnoc200 tsauce80 parm10 oil5
Ризотто с грибами|Европейская|rice180 mush70 parm15 butter10 broth60
Ризотто с морепродуктами|Европейская|rice180 shr50 mus40 squid40 oil8 broth60
Пицца Маргарита|Европейская|yeast110 tsauce40 moz60 herb3
Пицца Пепперони|Европейская|yeast110 tsauce40 moz50 salami30
Пицца Четыре сыра|Европейская|yeast110 moz40 feta30 chee30 parm15
Пицца с ветчиной и грибами|Европейская|yeast110 tsauce40 moz50 ham40 mush30
Пицца Капричоза|Европейская|yeast110 tsauce40 moz50 ham30 mush30 oliv15
Фокачча с розмарином|Европейская|yeast120 oil12
Брускетта с томатами и базиликом|Европейская|bag50 tom80 garl3 oil8 herb3
Капрезе|Европейская|moz90 tom120 oil8 herb3
Карпаччо из говядины с пармезаном|Европейская|beef80 arug20 parm15 oil8 lem5
Витело тоннато|Европейская|veal100 tun30 mayo20 lem5
Оссобуко по-милански|Европейская|veal150 tsauce60 carr20 onion20 wine30 butter8
Сальтимбокка|Европейская|veal100 prosc30 butter10 wine20 herb3
Баклажаны пармиджана|Европейская|eggp150 tsauce70 moz50 parm15 oil10
Аранчини с сыром|Европейская|rice100 moz30 egg15 bread15 oil15
Минестроне|Европейская|bean50 pasta40 zuc50 carr30 tom60 broth200 oil5 parm8
Панцанелла|Европейская|bread60 tom100 cuc50 onion15 oil12 herb5
Тирамису|Европейская|masc60 egg30 sugar15 cocoa4 bread40
Панна котта с ягодами|Европейская|cream100 milk50 sugar15 ber50
Ратату́й|Европейская|zuc90 eggp90 pep60 tom90 onion25 oil10 herb5
Кок-о-вен|Европейская|cht150 wine60 mush40 bacon20 onion20 carr20 butter8
Говядина по-бургундски|Европейская|beef150 wine50 carr40 onion30 mush40 tpaste10 bacon15
Луковый суп с гренками и сыром|Европейская|onion120 broth250 chee30 bread25 butter8
Киш Лорен|Европейская|puff70 bacon30 egg60 cream40 chee30
Крок-месье|Европейская|bread80 ham40 chee40 butter8
Крок-мадам|Европейская|bread80 ham40 chee40 butter8 egg50
Салат Нисуаз с тунцом|Европейская|tun60 egg50 tom60 peas40 oliv15 boilp40 oil10
Буйабес|Европейская|cod80 shr50 mus40 tom60 boilp70 oil8 broth200
Кассуле с колбасками|Европейская|bean100 saus50 pork50 tsauce30 broth80
Крепы с сыром и ветчиной|Европейская|flour40 egg30 milk100 chee30 ham40 butter8
Крепы с лимоном и сахаром|Европейская|flour40 egg30 milk100 sugar15 lem8 butter8
Тарт татен|Европейская|app150 puff60 sugar25 butter15
Крем-брюле|Европейская|cream100 egg40 sugar25
Эклер заварной|Европейская|flour30 egg40 butter20 cream60 sugar20
Круассан с шоколадом|Европейская|puff80 chocd20
Омлет с травами|Европейская|egg120 milk40 butter8 herb10
Паштет из печени с багетом|Европейская|liver80 butter40 bag40
Картофельный гратен|Европейская|boilp180 cream60 chee30 garl3
Утиная ножка с картофелем|Европейская|duck130 boilp150 oil5
Паэлья с морепродуктами|Европейская|rice180 shr60 mus50 squid40 pep30 oil10
Паэлья с курицей и овощами|Европейская|rice180 cht80 pep30 peas30 oil10
Гаспачо|Европейская|tom200 cuc60 pep40 oil10 garl3 bread15
Испанская тортилья с картофелем|Европейская|egg120 boilp120 onion30 oil15
Пататас бравас|Европейская|fryp180 tsauce50 mayo15
Альбондигас в томатном соусе|Европейская|mb100 bread15 egg15 tsauce100 onion20
Хамон с хлебом и томатом|Европейская|jamon40 bag60 tom50 oil8
Чуррос с шоколадом|Европейская|flour40 sugar15 oil18 chocd30 milk50
Писто с яйцом|Европейская|zuc90 pep60 tom90 onion25 oil10 egg50
Чоризо с картофелем|Европейская|chor50 boilp150 onion20 oil5
Венский шницель|Европейская|veal120 bread25 egg20 butter15 flour10
Колбаски жареные с кислой капустой|Европейская|saus120 kraut150 mus_10
Картофельный салат по-немецки|Европейская|boilp180 bacon25 onion20 vin5 oil8 pick30
Свиная рулька с тушёной капустой|Европейская|pork200 kraut150
Шпецле с сыром|Европейская|pasta150 chee40 onion20 butter10
Рулады говяжьи с картофелем|Европейская|beef130 bacon20 pick30 mus_10 onion20 boilp150
Брецель|Европейская|pret100
Яблочный штрудель|Европейская|app150 puff50 sugar15 wal10
Зауэрбратен|Европейская|beef150 wine40 carr20 onion20 vin10 boilp100
Захер торт|Европейская|flour40 chocd40 egg40 sugar40 butter30 jam20
Мусака|Европейская|eggp120 mb80 tsauce70 cream40 chee20 boilp60
Греческий салат|Европейская|tom100 cuc70 pep40 onion15 oliv30 feta50 oil12
Сувлаки куриные в пите|Европейская|chb140 pita60 yog30 tom30 onion15
Гирос со свининой|Европейская|pork110 pita70 yog30 tom30 onion15 fryp20
Спанакопита|Европейская|spin100 feta60 puff60 egg20
Долмадес|Европейская|leaf50 rice60 oil10 mb30 herb5
Цацики с хлебом|Европейская|yog100 cuc40 garl3 oil8 bread40
Фиш-энд-чипс|Европейская|cod140 flour30 egg20 fryp150 oil15
Пастуший пирог|Европейская|ml100 mash150 carr20 peas20
Английский завтрак|Европейская|egg100 bacon30 saus60 bean60 tom50 mush40 bread30
Бигос|Европейская|kraut150 saus40 pork50 mush20 onion20 prune10
Пероги с картофелем и творогом|Европейская|boilp60 curd40 flour60 onion15 butter10
Журек с яйцом и колбасой|Европейская|broth250 boilp60 saus40 egg50 sour20
Свичкова с кнедликами|Европейская|beef120 carr30 cream50 bread80
Венгерский гуляш|Европейская|beef120 boilp80 pep40 onion30 tpaste10 broth100
Лангош с сыром и сметаной|Европейская|yeast100 sour30 chee30 garl3 oil15
Шведские фрикадельки с брусникой|Европейская|mb100 mp30 cream40 bread15 onion15 cran25
Гравлакс с горчичным соусом|Европейская|smsal80 mus_10 oil10 herb5 rye40
Смёрребрёд с сельдью|Европейская|rye60 herr50 onion10 butter8
Бельгийские вафли с ягодами|Европейская|flour50 egg30 milk50 sugar15 butter15 ber40
Мидии с картофелем фри|Европейская|mus200 fryp150 wine20 butter10 herb5
Фондю сырное с хлебом|Европейская|chee80 wine40 bag80 garl3
Бакальяу с картофелем|Европейская|cod150 boilp150 onion25 oil12 oliv15
Паштел-де-ната|Европейская|puff40 cream40 egg20 sugar15
Шах-плов с бараниной и курагой|Азербайджанская|rice180 lamb80 apr25 prune10 butter20
Плов с курицей и каштанами|Азербайджанская|rice180 chb80 chest25 butter20
Плов с каштанами и сухофруктами|Азербайджанская|rice180 chest30 apr25 rais15 butter20
Довга (кефирный суп с зеленью)|Азербайджанская|matsoni200 rice30 herb40 egg25 broth150
Дюшбара (пельмени в бульоне)|Азербайджанская|flour50 ml50 onion10 broth250
Кюфта-бозбаш|Азербайджанская|ml100 boilp70 peas40 plum20 onion20 broth200
Бозартма из баранины|Азербайджанская|lamb120 boilp80 tom50 onion30 plum20 oil8
Пити с бараниной|Азербайджанская|lamb100 bean40 boilp60 onion20 apr10 plum10 broth150
Хаш|Азербайджанская|beef120 broth250 garl6 pita50
Кутабы с мясом|Азербайджанская|flour60 ml70 onion20 butter8
Кутабы с зеленью|Азербайджанская|flour60 herb80 butter10
Кутабы с тыквой|Азербайджанская|flour60 pump100 sugar5 butter10
Кутабы с сыром|Азербайджанская|flour60 chee60 herb15 butter8
Люля-кебаб из баранины|Азербайджанская|ml150 onion30 pita60 herb10 tom30
Тике-кебаб из баранины|Азербайджанская|lamb200 onion30 tom50
Шашлык из курицы по-азербайджански|Азербайджанская|cht200 onion30 pep40
Севзе-кебаб с зеленью|Азербайджанская|ml120 herb40 onion20
Балыг-кебаб (шашлык из сёмги)|Азербайджанская|sal200 onion30 tom40 lem5
Долма из виноградных листьев|Азербайджанская|leaf50 ml70 rice40 onion20 herb10 matsoni30
Бадымджан долмасы (долма из баклажанов)|Азербайджанская|eggp100 ml70 onion20 tom50 pep30
Долма из перцев и помидоров|Азербайджанская|pep80 tom80 ml70 rice30 onion20
Ярпаг долмасы с мацони|Азербайджанская|leaf50 ml70 rice40 matsoni40
Кюкю зелёное|Азербайджанская|egg120 herb100 wal10 butter8 onion10
Кюкю с баклажанами|Азербайджанская|egg100 eggp100 herb30 oil8
Чыхыртма из курицы|Азербайджанская|chb120 egg50 onion30 butter10 sour20
Лобия по-азербайджански|Азербайджанская|bean150 onion25 tom40 oil8
Овдух (холодный суп на мацони)|Азербайджанская|matsoni250 cuc50 herb30 egg40
Азербайджанская лапша с мясом|Азербайджанская|pasta150 lamb60 onion20 tom30 oil8
Пахлава бакинская|Азербайджанская|flour60 butter30 wal30 sugar30 egg10
Шекербура|Азербайджанская|flour50 butter20 alm25 sugar25 egg10
Гурабье|Азербайджанская|flour60 butter30 sugar20 egg10
Мурабба из айвы|Азербайджанская|quince100 sugar50 water30
Варенье из инжира|Азербайджанская|fig100 sugar50
Чай с вареньем и лимоном по-азербайджански|Напитки|tea250 jam25 lem5
Дуг (кисломолочный напиток с мятой)|Напитки|matsoni200 water100 herb5
Азербайджанский салат из овощей и зелени|Азербайджанская|tom120 cuc100 onion20 herb15 oil10
Салат из баклажанов с помидорами|Азербайджанская|eggp120 tom80 pep30 onion20 oil10 garl3
Яичница с помидорами по-азербайджански|Азербайджанская|egg120 tom120 onion20 butter8 pep20
Джыз-быз|Азербайджанская|liver100 ml30 onion30 tom50 pep30 oil10
Говорма из баранины|Азербайджанская|lamb150 onion40 butter10
Хангяль с мясом|Азербайджанская|pasta150 ml60 onion20 butter8 sour20
Чорек (хлеб из тандыра)|Азербайджанская|dough100
Сыр с зеленью и лавашем|Азербайджанская|chee50 herb30 pita60
Хачапури по-имеретински|Грузинская|yeast120 imer90
Хачапури по-аджарски|Грузинская|yeast120 imer60 egg50 butter10
Хачапури по-мегрельски|Грузинская|yeast120 imer100 sulug30
Хачапури пеновани|Грузинская|puff80 imer80 egg15
Лобиани с фасолью|Грузинская|yeast120 bean100 onion20 oil8 bacon15
Хинкали с говядиной и свининой|Грузинская|flour70 mb50 mp40 onion15 broth40
Хинкали с бараниной|Грузинская|flour70 ml90 onion15 broth40 herb5
Хинкали с сыром|Грузинская|flour70 imer100 egg10
Хинкали с грибами|Грузинская|flour70 mush100 onion20 butter8
Харчо с говядиной|Грузинская|beef60 rice30 tkem30 tpaste10 onion25 garl3 herb10 wal10 broth250
Чахохбили из курицы|Грузинская|cht150 tom100 onion40 butter10 herb8 garl3
Сациви из курицы|Грузинская|chb120 wal40 onion20 garl3 broth40 herb8
Лобио из красной фасоли|Грузинская|bean150 onion30 wal15 garl3 oil8 herb5
Лобио в горшочке с сыром|Грузинская|bean150 onion25 sulug30 oil8
Лобио с мчади|Грузинская|bean150 cornf50 oil5
Пхали шпинатный|Грузинская|spin120 wal30 garl3 herb10 vin3
Пхали из свёклы|Грузинская|beet120 wal30 garl3 herb10
Пхали из капусты|Грузинская|cab120 wal30 garl3 herb10
Баклажаны с ореховой пастой|Грузинская|eggp120 wal30 garl3 herb10 pom15
Аджапсандали|Грузинская|eggp100 pep50 tom80 boilp60 onion25 oil12 herb8
Чанахи в горшочке|Грузинская|lamb90 eggp60 tom60 boilp70 onion25 herb8 oil5
Чакапули из баранины|Грузинская|lamb130 tkem40 herb40 onion20 wine30 garl3
Оджахури со свининой|Грузинская|pork120 fryp150 onion30 herb8
Шашлык мцвади из свинины|Грузинская|pork200 onion30 tkem20
Мцвади из баранины|Грузинская|lamb200 onion30 tkem20
Купаты жареные|Грузинская|saus100 onion20 tkem20
Чашушули из говядины|Грузинская|beef130 tom80 onion30 herb10 tkem10 oil8
Кучмачи из потрохов|Грузинская|liver100 chb40 wal15 pom20 onion25 oil8
Чкмерули (цыплёнок в чесночном соусе)|Грузинская|chb150 milk60 garl10 butter10
Цыплёнок табака|Грузинская|cht180 butter10 garl5
Цыплёнок в ткемали|Грузинская|cht150 tkem40 herb8 garl3
Сатацури (курица в ореховом соусе)|Грузинская|chb130 wal30 garl3 broth40
Сулугуни жареный|Грузинская|sulug100 flour10 oil10
Сулугуни с помидорами и зеленью|Грузинская|sulug80 tom100 herb8 oil6
Сулугуни с хлебом|Грузинская|sulug60 bread50
Мамалыга с сыром (гоми)|Грузинская|polenta200 sulug50 butter8
Мчади (кукурузные лепёшки)|Грузинская|cornf70 water40 oil5
Мчади с сыром|Грузинская|cornf70 sulug40 oil5
Гозинаки|Грузинская|wal60 honey40
Чурчхела|Грузинская|grape60 flour10 sugar10 wal40
Тклапи (пастила из ткемали)|Грузинская|plum100 sugar10
Кубдари (лепёшка с мясом)|Грузинская|dough120 mb60 mp30 onion20 butter8
Хашлама из говядины|Грузинская|beef200 onion20 herb5
Грузинский салат с орехами и кинзой|Грузинская|tom120 cuc90 onion20 herb15 wal15 oil8
Салат с красной фасолью|Грузинская|bean100 onion20 herb10 wal10 tkem10
Мацони с грецким орехом и мёдом|Грузинская|matsoni200 wal15 honey10
Лимонад Тархун|Напитки|water250 sugar25 herb2`;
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
window.FOOD_CATALOG_CUISINES = OUT;
function inject() {
  let arr = null;
  try { arr = typeof FD !== 'undefined' && Array.isArray(FD) ? FD : null; } catch (e) { arr = null; }
  if (!arr) return false;
  const have = new Set(arr.map(f => norm(f.n)));
  let added = 0;
  for (const e of OUT) { if (have.has(norm(e.n))) continue; arr.push(e); have.add(norm(e.n)); added++; }
  window.FOOD_CATALOG_CUISINES_ADDED = added;
  return true;
}
if (!inject()) { let t = 0; const iv = setInterval(() => { if (inject() || ++t > 40) clearInterval(iv); }, 250); }
})();
