/* Set-Up.pro: раздел «Спорт» — тренировочный хаб (связан с питанием и привычками). */
(() => {
'use strict';
if (window.__sportHub) return; window.__sportHub = true;
const SKEY = 'sportHubSession', HABIT = '3:4';
const GROUPS = {chest:'Грудь',shoulders:'Плечи',abs:'Пресс',arms:'Руки',legs:'Ноги',back:'Спина',glutes:'Ягодицы'};
const LIB = [
 {n:'Жим штанги лежа',m:'chest',w:60,r:8,rest:120,tempo:'3-1-1',e:'bar'},
 {n:'Жим гантелей на наклонной',m:'chest',w:24,r:10,rest:90,tempo:'3-0-1',e:'db'},
 {n:'Отжимания',m:'chest',w:0,r:12,rest:60,tempo:'2-0-1',e:'bw'},
 {n:'Подтягивания',m:'back',w:0,r:8,rest:90,tempo:'2-0-1',e:'bw'},
 {n:'Тяга штанги в наклоне',m:'back',w:60,r:10,rest:90,tempo:'2-1-1',e:'bar'},
 {n:'Тяга верхнего блока',m:'back',w:50,r:10,rest:75,tempo:'2-1-1',e:'cable'},
 {n:'Тяга гантели в наклоне',m:'back',w:24,r:10,rest:75,tempo:'2-1-1',e:'db'},
 {n:'Армейский жим стоя',m:'shoulders',w:40,r:8,rest:90,tempo:'2-0-1',e:'bar'},
 {n:'Жим гантелей сидя',m:'shoulders',w:18,r:10,rest:75,tempo:'2-0-1',e:'db'},
 {n:'Махи гантелей в стороны',m:'shoulders',w:8,r:15,rest:60,tempo:'2-0-2',e:'db'},
 {n:'Приседания со штангой',m:'legs',w:80,r:8,rest:150,tempo:'3-1-1',e:'bar'},
 {n:'Гоблет-присед',m:'legs',w:20,r:12,rest:90,tempo:'3-0-1',e:'db'},
 {n:'Выпады с гантелями',m:'legs',w:16,r:10,rest:75,tempo:'2-0-1',e:'db'},
 {n:'Жим ногами',m:'legs',w:120,r:12,rest:90,tempo:'3-0-1',e:'cable'},
 {n:'Румынская тяга',m:'glutes',w:70,r:10,rest:120,tempo:'3-1-1',e:'bar'},
 {n:'Ягодичный мост',m:'glutes',w:60,r:10,rest:90,tempo:'2-1-1',e:'bar'},
 {n:'Сгибания на бицепс',m:'arms',w:14,r:10,rest:60,tempo:'2-0-2',e:'db'},
 {n:'Французский жим',m:'arms',w:25,r:10,rest:60,tempo:'3-0-1',e:'bar'},
 {n:'Скручивания на пресс',m:'abs',w:0,r:15,rest:45,tempo:'2-0-2',e:'bw'}
];
LIB.push(
 {n:'Разводка гантелей',m:'chest',w:14,r:12,rest:60,tempo:'3-1-1',e:'db'},
 {n:'Разгибания на блоке',m:'arms',w:30,r:12,rest:60,tempo:'2-0-2',e:'cable'},
 {n:'Молотки',m:'arms',w:14,r:10,rest:60,tempo:'2-0-2',e:'db'},
 {n:'Тяга каната к лицу',m:'shoulders',w:25,r:15,rest:60,tempo:'2-1-2',e:'cable'},
 {n:'Болгарские выпады',m:'legs',w:14,r:10,rest:90,tempo:'3-0-1',e:'db'},
 {n:'Подъём ног в висе',m:'abs',w:0,r:12,rest:45,tempo:'2-0-2',e:'bw'},
 {n:'Скручивания в блоке',m:'abs',w:30,r:15,rest:45,tempo:'2-0-2',e:'cable'},
 {n:'Велосипед',m:'abs',w:0,r:20,rest:45,tempo:'1-0-1',e:'bw'}
);
LIB.push(
 {n:'Отжимания с упором ног на возвышении',m:'chest',w:0,r:10,rest:60,tempo:'2-0-1',e:'bw'},
 {n:'Алмазные отжимания',m:'arms',w:0,r:10,rest:60,tempo:'2-0-1',e:'bw'},
 {n:'Обратные отжимания от скамьи',m:'arms',w:0,r:12,rest:60,tempo:'2-0-1',e:'bw'},
 {n:'Пике-отжимания',m:'shoulders',w:0,r:10,rest:60,tempo:'2-0-1',e:'bw'},
 {n:'Австралийские подтягивания',m:'back',w:0,r:12,rest:60,tempo:'2-1-1',e:'bw'},
 {n:'Супермен',m:'back',w:0,r:15,rest:45,tempo:'2-1-1',e:'bw'},
 {n:'Приседания с собственным весом',m:'legs',w:0,r:20,rest:60,tempo:'2-0-1',e:'bw'},
 {n:'Выпады на месте',m:'legs',w:0,r:12,rest:60,tempo:'2-0-1',e:'bw'},
 {n:'Прыжки из приседа',m:'legs',w:0,r:15,rest:60,tempo:'1-0-1',e:'bw'},
 {n:'Ягодичный мостик без веса',m:'glutes',w:0,r:20,rest:45,tempo:'2-1-1',e:'bw'},
 {n:'Мостик на одной ноге',m:'glutes',w:0,r:12,rest:45,tempo:'2-1-1',e:'bw'},
 {n:'Скалолаз',m:'abs',w:0,r:30,rest:45,tempo:'1-0-1',e:'bw'},
 {n:'Подъём ног лёжа',m:'abs',w:0,r:15,rest:45,tempo:'2-0-2',e:'bw'}
);
LIB.push(
 {n:'Жим штанги на наклонной скамье',m:'chest',w:50,r:8,rest:120,tempo:'3-1-1',e:'bar'},
 {n:'Жим гантелей лежа',m:'chest',w:26,r:10,rest:90,tempo:'3-0-1',e:'db'},
 {n:'Жим в тренажёре от груди',m:'chest',w:50,r:12,rest:75,tempo:'2-0-1',e:'cable'},
 {n:'Сведение рук в кроссовере',m:'chest',w:15,r:12,rest:60,tempo:'2-1-2',e:'cable'},
 {n:'Сведение рук в тренажёре «бабочка»',m:'chest',w:45,r:12,rest:60,tempo:'2-1-2',e:'cable'},
 {n:'Отжимания на брусьях',m:'chest',w:0,r:10,rest:90,tempo:'3-0-1',e:'bar'},
 {n:'Отжимания широким хватом',m:'chest',w:0,r:12,rest:60,tempo:'2-0-1',e:'bw'},
 {n:'Отжимания с хлопком',m:'chest',w:0,r:8,rest:75,tempo:'1-0-1',e:'bw'},
 {n:'Отжимания с упором рук на возвышении',m:'chest',w:0,r:15,rest:45,tempo:'2-0-1',e:'bw'},
 {n:'Пуловер с гантелью',m:'chest',w:20,r:12,rest:75,tempo:'3-1-1',e:'db'},
 {n:'Жим гантелей нейтральным хватом',m:'chest',w:24,r:10,rest:90,tempo:'3-0-1',e:'db'},
 {n:'Жим в машине Смита',m:'chest',w:50,r:10,rest:90,tempo:'3-0-1',e:'bar'},
 {n:'Кроссовер снизу вверх',m:'chest',w:10,r:12,rest:60,tempo:'2-1-2',e:'cable'},
 {n:'Разводка гантелей на наклонной',m:'chest',w:12,r:12,rest:60,tempo:'3-1-1',e:'db'},
 {n:'Отжимания «Архер»',m:'chest',w:0,r:8,rest:75,tempo:'2-0-1',e:'bw'},
 {n:'Тяга нижнего блока сидя',m:'back',w:50,r:10,rest:75,tempo:'2-1-1',e:'cable'},
 {n:'Тяга Т-грифа',m:'back',w:40,r:10,rest:90,tempo:'2-1-1',e:'bar'},
 {n:'Становая тяга',m:'back',w:80,r:5,rest:150,tempo:'2-1-1',e:'bar'},
 {n:'Тяга гантелей двумя руками в наклоне',m:'back',w:18,r:10,rest:75,tempo:'2-1-1',e:'db'},
 {n:'Подтягивания обратным хватом',m:'back',w:0,r:8,rest:90,tempo:'2-0-1',e:'bw'},
 {n:'Подтягивания широким хватом',m:'back',w:0,r:8,rest:90,tempo:'2-0-1',e:'bw'},
 {n:'Тяга в тренажёре сидя',m:'back',w:45,r:12,rest:75,tempo:'2-1-1',e:'cable'},
 {n:'Пуловер на блоке стоя',m:'back',w:25,r:12,rest:60,tempo:'2-1-2',e:'cable'},
 {n:'Шраги со штангой',m:'back',w:60,r:12,rest:60,tempo:'1-1-1',e:'bar'},
 {n:'Шраги с гантелями',m:'back',w:24,r:12,rest:60,tempo:'1-1-1',e:'db'},
 {n:'Гиперэкстензия на полу',m:'back',w:0,r:15,rest:60,tempo:'2-1-1',e:'bw'},
 {n:'Тяга гантелей лёжа на наклонной скамье',m:'back',w:16,r:12,rest:60,tempo:'2-1-1',e:'db'},
 {n:'Тяга одной рукой в блоке',m:'back',w:20,r:12,rest:60,tempo:'2-1-1',e:'cable'},
 {n:'Тяга лёжа на полу с полотенцем',m:'back',w:0,r:12,rest:45,tempo:'2-1-1',e:'bw'},
 {n:'Лодочка',m:'back',w:0,r:15,rest:45,tempo:'2-1-1',e:'bw'},
 {n:'Плавание лёжа',m:'back',w:0,r:20,rest:45,tempo:'1-0-1',e:'bw'},
 {n:'Жим Арнольда',m:'shoulders',w:16,r:10,rest:75,tempo:'2-0-1',e:'db'},
 {n:'Жим штанги сидя',m:'shoulders',w:40,r:8,rest:90,tempo:'2-0-1',e:'bar'},
 {n:'Махи гантелей перед собой',m:'shoulders',w:8,r:12,rest:60,tempo:'2-0-2',e:'db'},
 {n:'Махи гантелей в наклоне',m:'shoulders',w:8,r:15,rest:60,tempo:'2-0-2',e:'db'},
 {n:'Махи в кроссовере одной рукой',m:'shoulders',w:8,r:15,rest:45,tempo:'2-0-2',e:'cable'},
 {n:'Тяга штанги к подбородку',m:'shoulders',w:30,r:10,rest:75,tempo:'2-0-1',e:'bar'},
 {n:'Жим в тренажёре на плечи',m:'shoulders',w:40,r:12,rest:75,tempo:'2-0-1',e:'cable'},
 {n:'Обратная бабочка',m:'shoulders',w:30,r:15,rest:60,tempo:'2-1-2',e:'cable'},
 {n:'Жим гантелей стоя',m:'shoulders',w:16,r:10,rest:75,tempo:'2-0-1',e:'db'},
 {n:'Пике-отжимания с ногами на возвышении',m:'shoulders',w:0,r:8,rest:75,tempo:'2-0-1',e:'bw'},
 {n:'Отжимания в стойке у стены',m:'shoulders',w:0,r:6,rest:90,tempo:'2-0-1',e:'bw'},
 {n:'Планка с касанием плеч',m:'shoulders',w:0,r:20,rest:45,tempo:'1-0-1',e:'bw'},
 {n:'Круги руками',m:'shoulders',w:0,r:30,rest:30,tempo:'1-0-1',e:'bw'},
 {n:'Y-подъёмы лёжа',m:'shoulders',w:0,r:15,rest:45,tempo:'2-1-2',e:'bw'},
 {n:'Махи гантелей в стороны сидя',m:'shoulders',w:8,r:15,rest:60,tempo:'2-0-2',e:'db'},
 {n:'Жим гантелей одной рукой',m:'shoulders',w:14,r:10,rest:75,tempo:'2-0-1',e:'db'},
 {n:'Фронтальные приседания',m:'legs',w:50,r:8,rest:120,tempo:'3-1-1',e:'bar'},
 {n:'Разгибание ног в тренажёре',m:'legs',w:40,r:12,rest:60,tempo:'2-1-2',e:'cable'},
 {n:'Сгибание ног лёжа',m:'legs',w:35,r:12,rest:60,tempo:'2-1-2',e:'cable'},
 {n:'Гакк-присед',m:'legs',w:60,r:10,rest:120,tempo:'3-0-1',e:'bar'},
 {n:'Выпады со штангой',m:'legs',w:40,r:10,rest:90,tempo:'2-0-1',e:'bar'},
 {n:'Шагающие выпады',m:'legs',w:14,r:12,rest:75,tempo:'2-0-1',e:'db'},
 {n:'Подъём на носки стоя',m:'legs',w:60,r:15,rest:45,tempo:'1-1-1',e:'bar'},
 {n:'Подъём на носки сидя',m:'legs',w:40,r:15,rest:45,tempo:'1-1-1',e:'cable'},
 {n:'Приседания в машине Смита',m:'legs',w:60,r:10,rest:90,tempo:'3-0-1',e:'bar'},
 {n:'Пистолетик с опорой',m:'legs',w:0,r:6,rest:75,tempo:'3-0-1',e:'bw'},
 {n:'Приседания с паузой',m:'legs',w:0,r:12,rest:60,tempo:'2-2-1',e:'bw'},
 {n:'Боковые выпады',m:'legs',w:0,r:12,rest:60,tempo:'2-0-1',e:'bw'},
 {n:'Подъём на носки без веса',m:'legs',w:0,r:20,rest:45,tempo:'1-1-1',e:'bw'},
 {n:'Приседания сумо с гантелью',m:'legs',w:24,r:12,rest:75,tempo:'3-0-1',e:'db'},
 {n:'Зашагивания на платформу',m:'legs',w:12,r:10,rest:60,tempo:'2-0-1',e:'db'},
 {n:'Румынская тяга с гантелями',m:'glutes',w:20,r:10,rest:90,tempo:'3-1-1',e:'db'},
 {n:'Хип-траст в тренажёре',m:'glutes',w:60,r:10,rest:90,tempo:'2-1-1',e:'cable'},
 {n:'Отведение ноги в кроссовере',m:'glutes',w:15,r:15,rest:45,tempo:'2-1-2',e:'cable'},
 {n:'Разведение ног в тренажёре',m:'glutes',w:40,r:15,rest:45,tempo:'2-1-2',e:'cable'},
 {n:'Обратная гиперэкстензия',m:'glutes',w:0,r:15,rest:60,tempo:'2-1-1',e:'bw'},
 {n:'Приседания сумо со штангой',m:'glutes',w:60,r:10,rest:90,tempo:'3-0-1',e:'bar'},
 {n:'Выпады назад с гантелями',m:'glutes',w:14,r:10,rest:75,tempo:'2-0-1',e:'db'},
 {n:'Ягодичный мост с гантелью',m:'glutes',w:20,r:12,rest:60,tempo:'2-1-1',e:'db'},
 {n:'Махи ногой назад на четвереньках',m:'glutes',w:0,r:20,rest:30,tempo:'1-1-1',e:'bw'},
 {n:'Пожарный гидрант',m:'glutes',w:0,r:20,rest:30,tempo:'1-1-1',e:'bw'},
 {n:'Боковые подъёмы ноги лёжа',m:'glutes',w:0,r:20,rest:30,tempo:'1-1-1',e:'bw'},
 {n:'Ракушка',m:'glutes',w:0,r:20,rest:30,tempo:'1-1-1',e:'bw'},
 {n:'Выпады назад без веса',m:'glutes',w:0,r:12,rest:60,tempo:'2-0-1',e:'bw'},
 {n:'Румынская тяга на одной ноге',m:'glutes',w:12,r:10,rest:75,tempo:'3-1-1',e:'db'},
 {n:'Приседания с широкой постановкой',m:'glutes',w:0,r:20,rest:45,tempo:'2-0-1',e:'bw'},
 {n:'Прыжки сумо',m:'glutes',w:0,r:15,rest:45,tempo:'1-0-1',e:'bw'},
 {n:'Сгибания штанги стоя',m:'arms',w:30,r:10,rest:60,tempo:'2-0-2',e:'bar'},
 {n:'Сгибания на скамье Скотта',m:'arms',w:25,r:10,rest:60,tempo:'2-1-2',e:'bar'},
 {n:'Концентрированные сгибания',m:'arms',w:12,r:12,rest:45,tempo:'2-1-2',e:'db'},
 {n:'Сгибания на нижнем блоке',m:'arms',w:25,r:12,rest:60,tempo:'2-0-2',e:'cable'},
 {n:'Сгибания с супинацией сидя',m:'arms',w:12,r:10,rest:60,tempo:'2-0-2',e:'db'},
 {n:'Сгибания обратным хватом',m:'arms',w:20,r:12,rest:60,tempo:'2-0-2',e:'bar'},
 {n:'Жим лёжа узким хватом',m:'arms',w:50,r:8,rest:90,tempo:'3-0-1',e:'bar'},
 {n:'Разгибание гантели из-за головы',m:'arms',w:16,r:12,rest:60,tempo:'3-1-1',e:'db'},
 {n:'Разгибание гантели в наклоне',m:'arms',w:8,r:12,rest:60,tempo:'2-1-2',e:'db'},
 {n:'Брусья на трицепс',m:'arms',w:0,r:10,rest:75,tempo:'3-0-1',e:'bar'},
 {n:'Отжимания узким хватом',m:'arms',w:0,r:12,rest:60,tempo:'2-0-1',e:'bw'},
 {n:'Разгибания с канатом на блоке',m:'arms',w:25,r:12,rest:60,tempo:'2-0-2',e:'cable'},
 {n:'Подтягивания узким обратным хватом',m:'arms',w:0,r:8,rest:90,tempo:'2-0-1',e:'bw'},
 {n:'Сгибания Зоттмана',m:'arms',w:10,r:10,rest:60,tempo:'2-0-2',e:'db'},
 {n:'Отжимания узким хватом с колен',m:'arms',w:0,r:15,rest:45,tempo:'2-0-1',e:'bw'},
 {n:'Изометрическое сгибание полотенцем',m:'arms',w:0,r:12,rest:45,tempo:'3-3-1',e:'bw'},
 {n:'Обратные скручивания',m:'abs',w:0,r:15,rest:45,tempo:'2-1-2',e:'bw'},
 {n:'Русские скручивания',m:'abs',w:0,r:20,rest:45,tempo:'1-0-1',e:'bw'},
 {n:'Русские скручивания с гантелью',m:'abs',w:8,r:20,rest:45,tempo:'1-0-1',e:'db'},
 {n:'Подъём корпуса',m:'abs',w:0,r:15,rest:45,tempo:'2-0-2',e:'bw'},
 {n:'Складной нож',m:'abs',w:0,r:12,rest:45,tempo:'2-0-2',e:'bw'},
 {n:'Боковые скручивания',m:'abs',w:0,r:15,rest:45,tempo:'2-0-2',e:'bw'},
 {n:'Подъём коленей в висе',m:'abs',w:0,r:12,rest:45,tempo:'2-0-2',e:'bw'},
 {n:'Мёртвый жук',m:'abs',w:0,r:20,rest:45,tempo:'2-0-2',e:'bw'},
 {n:'Касание пяток',m:'abs',w:0,r:20,rest:45,tempo:'1-0-1',e:'bw'},
 {n:'Скручивания на наклонной скамье',m:'abs',w:0,r:15,rest:45,tempo:'2-0-2',e:'bw'},
 {n:'Дровосек на блоке',m:'abs',w:20,r:12,rest:45,tempo:'2-0-2',e:'cable'},
 {n:'Ролик для пресса',m:'abs',w:0,r:10,rest:60,tempo:'3-1-1',e:'db'},
 {n:'Боковая планка с подъёмом таза',m:'abs',w:0,r:15,rest:45,tempo:'2-0-2',e:'bw'},
 {n:'Ножницы',m:'abs',w:0,r:30,rest:30,tempo:'1-0-1',e:'bw'}
);
const find = n => LIB.find(x => x.n === n);
const mergeCatalog = () => {
  try {
    const have = new Set(LIB.map(x => x.n));
    window.SportCatalog.toLegacyLib().forEach(x => { if (!have.has(x.n)) LIB.push(x); });
  } catch (e) {}
};
if (window.SportCatalog && window.SportCatalog.items('strength').length) mergeCatalog();
else window.addEventListener('sportcatalog:ready', mergeCatalog);
const GCOL = {chest:'#ff7a6b',back:'#7c7cff',legs:'#ffb35c',shoulders:'#38bdf8',arms:'#4fd1c5',abs:'#f6d860',glutes:'#e879f9'};
const gc = g => GCOL[g] || '#b8ff2c';
const gdot = g => `<i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${gc(g)};margin-right:7px;flex:none"></i>`;
const gtxt = g => `<span style="color:${gc(g)};font-weight:700">${GROUPS[g]}</span>`;
const gtint = g => `border-color:${gc(g)}77;background:${gc(g)}22;color:${gc(g)}`;
const PRESETS = [
 {id:'preset-chest',title:'Грудь и трицепс',names:['Жим штанги лежа','Жим гантелей на наклонной','Разводка гантелей','Отжимания','Французский жим','Разгибания на блоке']},
 {id:'preset-back',title:'Спина и бицепс',names:['Подтягивания','Тяга штанги в наклоне','Тяга верхнего блока','Тяга гантели в наклоне','Сгибания на бицепс','Молотки']},
 {id:'preset-shoulders',title:'Плечи и руки',names:['Армейский жим стоя','Жим гантелей сидя','Махи гантелей в стороны','Тяга каната к лицу','Сгибания на бицепс','Французский жим']},
 {id:'preset-legs',title:'Ноги и ягодицы',names:['Приседания со штангой','Жим ногами','Болгарские выпады','Румынская тяга','Ягодичный мост']},
 {id:'preset-abs',title:'Пресс и кор',names:['Скручивания на пресс','Подъём ног в висе','Скручивания в блоке','Велосипед']}
];
PRESETS.push(
 {id:'preset-chest-2',title:'Грудь: без инвентаря',names:['Отжимания','Отжимания широким хватом','Отжимания с упором ног на возвышении','Отжимания с упором рук на возвышении','Отжимания «Архер»','Отжимания с хлопком']},
 {id:'preset-chest-3',title:'Грудь: гантели',names:['Жим гантелей лежа','Жим гантелей на наклонной','Разводка гантелей на наклонной','Пуловер с гантелью','Жим гантелей нейтральным хватом','Разводка гантелей']},
 {id:'preset-chest-4',title:'Грудь: тренажёры и блоки',names:['Жим в тренажёре от груди','Сведение рук в тренажёре «бабочка»','Сведение рук в кроссовере','Кроссовер снизу вверх','Жим в машине Смита']},
 {id:'preset-chest-5',title:'Грудь: штанга и брусья',names:['Жим штанги лежа','Жим штанги на наклонной скамье','Жим в машине Смита','Отжимания на брусьях','Разводка гантелей']},
 {id:'preset-back-2',title:'Спина: без инвентаря',names:['Австралийские подтягивания','Супермен','Лодочка','Плавание лёжа','Тяга лёжа на полу с полотенцем','Гиперэкстензия на полу']},
 {id:'preset-back-3',title:'Спина: штанга',names:['Становая тяга','Тяга штанги в наклоне','Тяга Т-грифа','Подтягивания обратным хватом','Шраги со штангой']},
 {id:'preset-back-4',title:'Спина: блоки и тренажёры',names:['Тяга верхнего блока','Тяга нижнего блока сидя','Тяга в тренажёре сидя','Пуловер на блоке стоя','Тяга одной рукой в блоке']},
 {id:'preset-back-5',title:'Спина: гантели и подтягивания',names:['Подтягивания','Подтягивания широким хватом','Тяга гантели в наклоне','Тяга гантелей двумя руками в наклоне','Тяга гантелей лёжа на наклонной скамье','Шраги с гантелями']},
 {id:'preset-shoulders-2',title:'Плечи: без инвентаря',names:['Пике-отжимания','Пике-отжимания с ногами на возвышении','Отжимания в стойке у стены','Планка с касанием плеч','Круги руками','Y-подъёмы лёжа']},
 {id:'preset-shoulders-3',title:'Плечи: гантели',names:['Жим Арнольда','Жим гантелей стоя','Махи гантелей в стороны','Махи гантелей перед собой','Махи гантелей в наклоне','Жим гантелей одной рукой']},
 {id:'preset-shoulders-4',title:'Плечи: штанга',names:['Армейский жим стоя','Жим штанги сидя','Тяга штанги к подбородку','Махи гантелей в стороны сидя','Махи гантелей в наклоне']},
 {id:'preset-shoulders-5',title:'Плечи: блоки и тренажёры',names:['Жим в тренажёре на плечи','Махи в кроссовере одной рукой','Обратная бабочка','Тяга каната к лицу','Махи гантелей в наклоне']},
 {id:'preset-legs-2',title:'Ноги: сила',names:['Приседания со штангой','Фронтальные приседания','Жим ногами','Выпады со штангой','Подъём на носки стоя']},
 {id:'preset-legs-3',title:'Ноги: без инвентаря',names:['Приседания с собственным весом','Выпады на месте','Боковые выпады','Приседания с паузой','Прыжки из приседа','Подъём на носки без веса','Пистолетик с опорой']},
 {id:'preset-legs-4',title:'Ноги: гантели',names:['Гоблет-присед','Выпады с гантелями','Шагающие выпады','Приседания сумо с гантелью','Зашагивания на платформу','Болгарские выпады']},
 {id:'preset-legs-5',title:'Ноги: тренажёры',names:['Жим ногами','Разгибание ног в тренажёре','Сгибание ног лёжа','Приседания в машине Смита','Подъём на носки сидя','Гакк-присед']},
 {id:'preset-glutes',title:'Ягодицы: база',names:['Румынская тяга','Ягодичный мост','Выпады назад с гантелями','Отведение ноги в кроссовере','Ягодичный мост с гантелью']},
 {id:'preset-glutes-2',title:'Ягодицы: без инвентаря',names:['Ягодичный мостик без веса','Мостик на одной ноге','Махи ногой назад на четвереньках','Пожарный гидрант','Ракушка','Выпады назад без веса']},
 {id:'preset-glutes-3',title:'Ягодицы: гантели',names:['Румынская тяга с гантелями','Румынская тяга на одной ноге','Ягодичный мост с гантелью','Выпады назад с гантелями','Зашагивания на платформу']},
 {id:'preset-glutes-4',title:'Ягодицы: штанга и тренажёры',names:['Хип-траст в тренажёре','Румынская тяга','Приседания сумо со штангой','Разведение ног в тренажёре','Отведение ноги в кроссовере','Обратная гиперэкстензия']},
 {id:'preset-glutes-5',title:'Ягодицы: активация и тонус',names:['Боковые подъёмы ноги лёжа','Ракушка','Приседания с широкой постановкой','Прыжки сумо','Пожарный гидрант','Махи ногой назад на четвереньках']},
 {id:'preset-arms-1',title:'Руки: бицепс',names:['Сгибания штанги стоя','Сгибания на скамье Скотта','Молотки','Концентрированные сгибания','Сгибания на нижнем блоке']},
 {id:'preset-arms-2',title:'Руки: трицепс',names:['Французский жим','Жим лёжа узким хватом','Разгибания на блоке','Разгибание гантели из-за головы','Разгибание гантели в наклоне','Разгибания с канатом на блоке']},
 {id:'preset-arms-3',title:'Руки: гантели',names:['Сгибания на бицепс','Молотки','Сгибания с супинацией сидя','Сгибания Зоттмана','Разгибание гантели из-за головы','Разгибание гантели в наклоне']},
 {id:'preset-arms-4',title:'Руки: без инвентаря',names:['Алмазные отжимания','Обратные отжимания от скамьи','Отжимания узким хватом','Отжимания узким хватом с колен','Изометрическое сгибание полотенцем']},
 {id:'preset-arms-5',title:'Руки: бицепс + трицепс',names:['Сгибания штанги стоя','Жим лёжа узким хватом','Молотки','Разгибания на блоке','Сгибания обратным хватом','Брусья на трицепс']},
 {id:'preset-abs-2',title:'Пресс: без инвентаря',names:['Скручивания на пресс','Обратные скручивания','Русские скручивания','Складной нож','Мёртвый жук','Скалолаз']},
 {id:'preset-abs-3',title:'Пресс: нижний',names:['Обратные скручивания','Подъём ног лёжа','Ножницы','Подъём ног в висе','Подъём коленей в висе']},
 {id:'preset-abs-4',title:'Пресс: косые мышцы',names:['Боковые скручивания','Русские скручивания с гантелью','Дровосек на блоке','Боковая планка с подъёмом таза','Касание пяток','Велосипед']},
 {id:'preset-abs-5',title:'Пресс: силовой',names:['Скручивания в блоке','Ролик для пресса','Скручивания на наклонной скамье','Подъём ног в висе','Русские скручивания с гантелью']}
);
const presetTags = p => [...new Set(p.names.map(n => find(n).m))];
const $s = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const r05 = v => Math.round(v * 2) / 2;
const todayS = () => { try { return today(); } catch (e) { return new Date().toISOString().slice(0, 10); } };
const toast2 = (t, ms) => { try { toast(t, ms); } catch (e) {} };
const fmtT = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const fmtN = n => Math.round(n).toLocaleString('ru-RU');

/* ---------- данные ---------- */
function mkEx(l, mult) {
  const w = l.w ? r05(l.w * (mult || 1)) : 0, sets = [];
  if (l.w >= 40) sets.push({id:uid('s'),type:'w',weight:r05(w * .5),reps:l.r + 2,rir:3,done:false});
  for (let i = 0; i < 3; i++) sets.push({id:uid('s'),type:'n',weight:w,reps:l.r,rir:2,done:false});
  return {id:uid('e'),name:l.n,muscles:[l.m],tempo:l.tempo,restSec:l.rest,sets};
}
const mkW = (title, names, src, extra) => { const ex = names.map(n => mkEx(find(n))); return Object.assign({id:uid('w'),title,src:src||'manual',tags:[...new Set(ex.flatMap(e => e.muscles))],exercises:ex}, extra || {}); };
function seed() { return [
  mkW('Верх тела: сила и гипертрофия',['Жим штанги лежа','Тяга штанги в наклоне','Жим гантелей на наклонной','Армейский жим стоя'],'plan',{meso:'Мезоцикл 1 · Неделя 1',id:'seed-1'}),
  mkW('Ноги и кор',['Приседания со штангой','Румынская тяга','Выпады с гантелями','Скручивания на пресс'],'plan',{meso:'Мезоцикл 1 · Неделя 1',id:'seed-2'})
]; }
function rawState() { try { return JSON.parse(localStorage.getItem('nt1') || 'null'); } catch (e) { return null; } }
function hub() { const h = (rawState() || {}).sportHub; const o = h && typeof h === 'object' ? h : {}; return {version:1,mode:'pro',repeats:Array.isArray(o.repeats) ? o.repeats : [],dated:(o.dated && typeof o.dated === 'object' && !Array.isArray(o.dated)) ? o.dated : {},plan:(o.plan && typeof o.plan === 'object' && !Array.isArray(o.plan)) ? o.plan : {},workouts:Array.isArray(o.workouts) ? o.workouts : seed(),sessions:Array.isArray(o.sessions) ? o.sessions : [],extra:(o.extra && typeof o.extra === 'object' && !Array.isArray(o.extra)) ? o.extra : {}}; }
function commit(fn) {
  const st = rawState(); if (!st) throw Error('Сначала заполните профиль');
  fn(st); localStorage.setItem('nt1', JSON.stringify(st));
  try { for (const k of ['sportHub','workouts','habitTracker','water','profile']) if (k in st) S[k] = st[k]; } catch (e) {}
}
function setHub(fn) { const h = hub(); fn(h); h.sessions = h.sessions.slice(-200); try { commit(s => { s.sportHub = h; }); } catch (e) { toast2(e.message || 'Не удалось сохранить'); } return h; }
const loadSess = () => { try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { return null; } };
const saveSess = () => { try { if (sess) localStorage.setItem(SKEY, JSON.stringify(sess)); else localStorage.removeItem(SKEY); } catch (e) {} };

/* ---------- расчёты ---------- */
const doneSets = ex => ex.sets.filter(s => s.done);
const ton = s => s.type === 'w' ? 0 : num(s.weight) * num(s.reps);
const exTon = ex => doneSets(ex).reduce((a, s) => a + ton(s), 0);
const sessTon = ss => ss.exercises.reduce((a, e) => a + exTon(e), 0);
const sessSets = ss => ss.exercises.reduce((a, e) => a + doneSets(e).length, 0);
const wTon = w => w.exercises.reduce((a, e) => a + e.sets.reduce((b, s) => b + ton(s), 0), 0);
const e1rm = (w, r) => w > 0 && r > 0 && r <= 12 ? w * (1 + r / 30) : 0;
const dayKey = ms => { const d = new Date(ms), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
function recovery(h) {
  const last = {}, now = Date.now();
  for (const ss of h.sessions) for (const ex of ss.exercises) { const n = ex.sets.length; if (!n) continue; for (const m of ex.muscles) { const o = last[m] || (last[m] = {t:0,sets:0}); if (ss.endedAt > o.t) { o.t = ss.endedAt; o.sets = 0; } if (ss.endedAt === o.t) o.sets += n; } }
  const res = {};
  for (const g in GROUPS) { const o = last[g]; res[g] = o ? Math.min(100, Math.round((now - o.t) / 36e5 / (48 + Math.min(36, o.sets * 3)) * 100)) : 100; res[g] = 100 - res[g]; }
  return res;
}
function prevSets(h, name) { for (let i = h.sessions.length - 1; i >= 0; i--) { const ex = h.sessions[i].exercises.find(e => e.name === name); if (ex && ex.sets.length) return ex.sets.filter(s => s.type !== 'w'); } return null; }
function prs(h) { const m = {}; for (const ss of h.sessions) for (const ex of ss.exercises) for (const s of ex.sets) { const v = e1rm(num(s.weight), num(s.reps)); if (v > (m[ex.name] || 0)) m[ex.name] = v; } return m; }
const weekStart = () => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
function weekTon(h) { const ws = weekStart().getTime(), a = [0,0,0,0,0,0,0]; for (const ss of h.sessions) { const i = Math.floor((ss.endedAt - ws) / 864e5); if (i >= 0 && i < 7) a[i] += sessTon(ss); } return a; }
function weekSets(h) { const ws = weekStart().getTime(), o = {}; for (const ss of h.sessions) if (ss.endedAt >= ws) for (const ex of ss.exercises) for (const m of ex.muscles) o[m] = (o[m] || 0) + ex.sets.length; return o; }
const kcalOf = (min) => { let kg = 75; try { kg = num(S.profile.w) || 75; } catch (e) {} return Math.round(5 * kg * min / 60); };
function nutri() { try { const t = targets(S.profile), e = tot(todayS()); return {t, e}; } catch (e) { return null; } }
function habitState() {
  try { const c = S.profile.habitsV2.items[HABIT]; const d = (window.foodHabitDefinitions?.() || []).find(x => x.id === HABIT);
    return {enabled: !!(c && c.enabled), title: d ? d.title : 'Выполнить запланированное занятие', done: S.habitTracker?.records?.[todayS()]?.[HABIT]?.done === true}; } catch (e) { return {enabled:false,title:'Выполнить запланированное занятие',done:false}; }
}

/* ---------- состояние UI ---------- */
let lastDay = '', root = null, sess = (() => { const x = loadSess(); if (x && (Date.now() - (x.startedAt || 0) > 12 * 36e5 || (x.dash && x.date !== todayS()))) { try { localStorage.removeItem(SKEY); } catch (e) {} return null; } return x; })(), ticker = null, wasVisible = false;
const ui = {screen: sess && !sess.dash ? 'workout' : 'dash', swk: null, sel: null, body: 'front', muscle: null, day: (new Date().getDay() + 6) % 7, modal: null, draft: null, q: '', aq: '', ap: null, libm: 'all', ptab: 'ready', np: {name:'', sel:[], cfg:{}, edit:null}, pg: 'all', cfg: null, pv: null, back: null, result: null, ai: {goal:'hyper',eq:'gym',min:45,focus:[]}};
const userTier = () => { let au = null; try { au = JSON.parse(localStorage.getItem('setup_auth')); } catch (e) {} if (!au || !au.token) return 'guest'; try { const o = JSON.parse(sessionStorage.getItem('setup_plan_cache') || 'null'); return (o && o.d && o.d.tier) || 'unknown'; } catch (e) { return 'unknown'; } };
const mode = () => hub().mode;

/* ---------- отрисовка: дашборд ---------- */
/* киберпанк-силуэт: левая половина, правая зеркалится; abs — по центру */
const BODY_L = 'M50 22 L44 22 L44 28 Q34 30 27 34 Q19 37 17 46 L13 70 L11 90 Q10 98 12 104 L18 104 Q21 98 22 90 L26 68 L28 54 Q30 62 32 72 Q34 86 35 96 Q33 106 33 122 Q33 140 35 156 L36 176 Q35 182 34 186 L46 186 Q47 176 47 164 Q48 140 49 120 L50 106 Z';
const mpath = {
 front: [['shoulders','M27 34 Q19 37 17 46 L21 57 Q27 54 29 45 L30 37Z',1],['chest','M31 39 Q40 37 49 40 L49 58 Q40 63 32 57 Q29 48 31 39Z',1],['abs','M41 62 H59 V94 Q50 101 41 94Z',0],['arms','M16 57 L12 72 L10 92 L17 94 L22 74 L23 58Z',1],['legs','M35 106 Q34 130 36 156 L37 180 L46 180 Q47 160 48 136 L49 108Z',1]],
 back: [['shoulders','M27 34 Q19 37 17 46 L21 57 Q27 54 29 45 L30 37Z',1],['back','M31 38 Q40 36 49 38 L49 80 Q40 82 34 74 Q29 56 31 38Z',1],['arms','M16 57 L12 72 L10 92 L17 94 L22 74 L23 58Z',1],['glutes','M35 86 Q42 84 49 88 L49 107 Q40 111 34 104 Q32 94 35 86Z',1],['legs','M35 110 Q34 132 36 156 L37 180 L46 180 Q47 160 48 138 L49 110Z',1]]
};
const recCol = p => p > 60 ? '#ff5a5f' : p > 25 ? '#ffb020' : '#b8ff2c'; /* p — забитость, % */
const FIG = {
  m: {body:'M92 44 L92 56 Q76 58 60 68 Q60 80 62 100 L66 140 Q70 160 70 172 Q64 190 66 208 L66 250 Q62 270 70 292 L70 340 Q72 360 74 382 Q68 394 58 400 L88 400 Q92 392 90 380 L92 340 Q96 300 94 290 L96 232 L100 216 L100 44 Z', arm:'M60 66 Q46 70 42 90 L36 140 L24 190 L14 204 L16 212 L24 208 L30 214 L38 208 L42 196 L50 150 L56 108 L62 98 Q64 80 60 66Z'},
  f: {body:'M 93.2 44 L 93.2 56 Q 79.6 58 66 68 Q 66 80 67.7 100 L 73.2 140 Q 77.2 160 77.8 172 Q 65 190 60.1 208 L 63 250 Q 59.1 270 68.1 292 L 68.9 340 Q 71.3 360 73.7 382 Q 67.9 394 58 400 L 88 400 Q 92 392 89.9 380 L 91.7 340 Q 95.8 300 93.6 290 L 95.6 232 L 100 216 L 100 44 Z', arm:'M 64.8 66 Q 52.5 70 49 90 L 43.7 140 L 33.1 190 L 24.3 204 L 26.1 212 L 33.1 208 L 38.4 214 L 45.4 208 L 49 196 L 56 150 L 61.3 108 L 66.6 98 Q 68.3 80 64.8 66 Z', hair:'M86 26 Q84 6 100 6 Q116 6 114 26 Q116 40 112 48 Q108 40 108 34 L92 34 Q92 40 88 48 Q84 40 86 26Z'}
};
const FSX = {shoulders:.88, chest:.86, arms:.88, back:.86, abs:.76, glutes:1.16, legs:1.08};
const MUS = {"front": [["shoulders", "M56 70 Q44 72 42 90 Q43 100 50 100 Q58 92 60 78Z"], ["shoulders", "M96 58 Q82 62 68 70 Q76 74 86 72 Q93 68 96 58Z"], ["chest", "M62 78 Q80 70 99 76 L99 108 Q82 118 66 106 Q58 94 62 78Z"], ["abs", "M81 118 Q90 116 99 118 L99 134 Q90 136 81 134Z"], ["abs", "M81 138 Q90 136 99 138 L99 154 Q90 156 81 154Z"], ["abs", "M81 158 Q90 156 99 158 L99 174 Q90 176 81 174Z"], ["abs", "M82 178 Q90 176 99 178 L99 196 Q91 198 83 194Z"], ["abs", "M72 112 Q78 120 80 140 Q80 168 76 188 Q72 168 71 140Z"], ["arms", "M44 106 Q39 120 42 138 Q48 144 52 136 Q54 120 52 106Z"], ["arms", "M38 150 Q32 170 27 188 Q33 192 38 184 Q44 168 46 152Z"], ["legs", "M71 226 Q66 255 72 286 Q79 288 81 272 Q81 246 79 226Z"], ["legs", "M83 224 Q91 226 94 252 Q93 276 88 286 Q83 280 83 260Z"], ["legs", "M74 306 Q71 335 76 372 Q82 345 82 308Z"]], "back": [["shoulders", "M56 70 Q44 72 42 90 Q43 100 50 100 Q58 92 60 78Z"], ["back", "M99 58 Q82 62 64 72 Q74 88 99 98Z"], ["back", "M66 102 Q82 108 99 104 L99 158 Q84 168 74 156 Q66 132 66 102Z"], ["arms", "M44 106 Q39 120 42 138 Q48 144 52 136 Q54 120 52 106Z"], ["arms", "M38 150 Q32 170 27 188 Q33 192 38 184 Q44 168 46 152Z"], ["glutes", "M72 198 Q86 192 99 200 L99 232 Q84 240 72 228 Q68 212 72 198Z"], ["legs", "M71 240 Q66 265 72 292 Q80 294 83 272 Q82 252 80 240Z"], ["legs", "M85 240 Q94 252 94 278 Q91 292 86 292 Q84 270 85 240Z"], ["legs", "M71 306 Q66 330 73 356 Q82 348 83 322 Q83 308 71 306Z"], ["legs", "M85 306 Q92 326 90 350 Q86 356 84 350 Q84 326 85 306Z"]]};
const GREY = [142, 149, 155];
const hex2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (c, t) => { const g = hex2(c); return 'rgb(' + g.map((v, i) => Math.round(GREY[i] + (v - GREY[i]) * t)).join(',') + ')'; };
function bodySvg(rec) {
  let fem = false; try { fem = S.profile && S.profile.sex === 'f'; } catch (e) {}
  const fig = fem ? FIG.f : FIG.m, front = ui.body === 'front', CY = '#38e8ff', NEON = '#b8ff2c';
  const sil = `<g class="sh-sil2">${fem ? `<path d="${fig.hair}"/>` : ''}<ellipse cx="100" cy="27" rx="${fem ? 12 : 13.5}" ry="${fem ? 16 : 17}"/>` +
    `<path d="${fig.body}"/><g transform="translate(200 0) scale(-1 1)"><path d="${fig.body}"/></g><path d="${fig.arm}"/><g transform="translate(200 0) scale(-1 1)"><path d="${fig.arm}"/></g><rect class="sh-seam" x="98" y="56" width="4" height="160"/></g>`;
  const mus = ([g, d]) => { const r = Math.max(0, Math.min(100, rec[g] == null ? 0 : rec[g])), t = r / 100, col = gc(g), sel = ui.muscle === g;
    const k = fem ? FSX[g] || 1 : 1, tr = k !== 1 ? ` transform="translate(100 0) scale(${k} 1) translate(-100 0)"` : '';
    const el = `<path class="sh-mp${sel ? ' sel' : ''}" data-act="muscle" data-id="${g}" d="${d}"${tr} style="fill:${mix(col, Math.min(1, t * 1.05))};filter:${t > .05 ? `drop-shadow(0 0 ${(1 + t * 4).toFixed(1)}px ${col})` : 'none'}"/>`;
    return el + `<g transform="translate(200 0) scale(-1 1)">${el}</g>`; };
  return `<svg viewBox="0 0 200 420" class="sh-cy sh-fig" role="img" aria-label="Нагрузка по мышцам">
  <defs><linearGradient id="shs" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${CY}" stop-opacity="0"/><stop offset=".5" stop-color="${CY}" stop-opacity=".35"/><stop offset="1" stop-color="${CY}" stop-opacity="0"/></linearGradient><clipPath id="shc"><rect width="200" height="420"/></clipPath></defs>
  ${sil}
  ${MUS[ui.body].map(mus).join('')}
  <g clip-path="url(#shc)"><rect class="sh-scan" x="0" y="0" width="200" height="22" fill="url(#shs)"/></g>
  <text x="8" y="412" font-size="8" fill="${NEON}" fill-opacity=".7" font-family="monospace">${front ? 'FRONT' : 'REAR'}</text>
  </svg>`;
}

function pvList(x, wk) {
  if (!ui.pve || ui.pve.id !== x.id) {
    const list = x.names.map((n, i) => { const l = find(n); const src = wk && wk.exercises[i]; const ex = src ? JSON.parse(JSON.stringify(src)) : (l ? mkEx(l) : newEx(n, [x.tags[0]], null)); ex.sets.forEach(z => { z.done = false; }); return ex; });
    ui.pve = {id: x.id, list}; ui.pved = null;
  }
  return ui.pve.list;
}
function pvRows(x, wk) {
  const list = pvList(x, wk);
  if (!list.length) return '<p class="sh-mu" style="margin:10px 0">Упражнений не осталось. Закройте окно и откройте программу заново.</p>';
  return exCards(list, {ed:'pved', del:'pvdel', st:'pvs'}, ui.pved);
}
function suggest(h, rec) {
  let best = null, bs = 101;
  for (const w of h.workouts.filter(z => !z.forDate)) { const t = w.tags.length ? w.tags : ['legs']; const v = t.reduce((a, g) => a + (rec[g] ?? 0), 0) / t.length; if (v < bs) { bs = v; best = w; } }
  return best;
}
const wdOf = d => { const [y, m, dd] = d.split('-').map(Number); return String((new Date(y, m - 1, dd).getDay() + 6) % 7); };
const dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dateLabel = d => { const [y, m, dd] = d.split('-').map(Number); return dd + ' ' + RU_M[m - 1]; };
const dtl = d => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd); };
const daysBetween = (a, b) => Math.round((dtl(b) - dtl(a)) / 864e5);
const repMatch = (r, d) => d >= r.start && (!r.until || d <= r.until) && (r.wd ? r.wd.includes(+wdOf(d)) : daysBetween(r.start, d) % r.every === 0);
const planOf = (h, d) => { if (h.dated[d]) return h.dated[d]; const r = h.repeats.find(x => repMatch(x, d) && h.workouts.some(w => w.id === x.wid)); return r ? r.wid : h.plan[wdOf(d)]; };
const plural = (n, a, b, c) => { const m = n % 100, k = n % 10; return m > 10 && m < 15 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c; };
const addToDay = (h, d, wid) => { const cur = planOf(h, d); const cw = h.workouts.find(x => x.id === cur), nw = h.workouts.find(x => x.id === wid); if (cw && nw && cur !== wid && wSig(cw) === wSig(nw)) return; if (cur && cur !== 'rest' && cur !== wid && h.workouts.some(x => x.id === cur)) { const L = h.extra[d] || (h.extra[d] = []); if (!L.includes(wid)) L.push(wid); } else h.dated[d] = wid; };
const replaceOnDay = (h, d, oldId, newId) => { const L = h.extra[d], i = L && oldId ? L.indexOf(oldId) : -1; if (i >= 0) L[i] = newId; else h.dated[d] = newId; };
const futNote = n => `<p class="sh-mu" style="margin:10px 0 0">Запланировано через ${n} ${plural(n, 'день', 'дня', 'дней')}</p>`;
const wSig = w => w.title + '|' + w.exercises.map(e => e.name + ':' + e.sets.map(z => z.weight + 'x' + z.reps).join(',')).join(';');
const dayList = (h, d) => { const p = planOf(h, d), L = [], sg = []; const add = i => { const w = h.workouts.find(x => x.id === i); if (!w || L.includes(i) || sg.includes(wSig(w))) return; L.push(i); sg.push(wSig(w)); }; if (p && p !== 'rest') add(p); (h.extra[d] || []).forEach(add); return L; };
const sameIds = (h, wid) => { const w = h.workouts.find(z => z.id === wid); return w ? h.workouts.filter(z => wSig(z) === wSig(w)).map(z => z.id) : (wid ? [wid] : []); };
function dropDaySessions(ids, d) {
  if (!ids || !ids.length) return;
  if (sess && ids.includes(sess.workoutId) && (sess.date === d || !sess.dash)) { sess = null; saveSess(); ui.screen = 'dash'; ui.dopen = null; if (ui.modal === 'finish' || ui.modal === 'result') ui.modal = null; }
  const gone = hub().sessions.filter(z => z.date === d && ids.includes(z.workoutId));
  if (!gone.length) return;
  setHub(x => { x.sessions = x.sessions.filter(z => !gone.some(g => g.id === z.id)); });
  gone.forEach(g => syncEntries({...g, exercises: []}));
  if (!hub().sessions.some(z => z.date === d)) { try { commit(st => { const r = st.habitTracker && st.habitTracker.records && st.habitTracker.records[d] && st.habitTracker.records[d][HABIT]; if (r) r.done = false; }); } catch (e) {} }
}
function cleanGhostSess() {
  try {
    if (!sess) return;
    const h = hub(), d = sess.date || todayS(), w = h.workouts.find(z => z.id === sess.workoutId);
    const inDay = dayList(h, d).includes(sess.workoutId);
    const ghost = !w || (sess.dash && !sess.saved && !inDay && (planOf(h, d) === 'rest' || sess.date !== todayS()));
    if (ghost) { sess = null; saveSess(); ui.screen = 'dash'; ui.dopen = null; ui.swOpen = false; }
  } catch (e) {}
}
const exRatio = e => { const ws = e.sets.filter(z => z.type !== 'w'), arr = ws.length ? ws : e.sets; return arr.length ? arr.filter(z => z.done).length / arr.length : 0; };
const exOk = e => exRatio(e) >= 0.55;
const SWI_PLUS = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
const SWI_DEL = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>';
const swAct = k => ui.swk === k ? `<div class="sh-swact" style="position:absolute;right:8px;top:8px;z-index:5;display:flex;gap:8px;padding:6px;border-radius:16px;background:rgba(6,19,15,.96);border:1px solid rgba(184,255,44,.4);box-shadow:0 6px 18px rgba(0,0,0,.5)"><button class="sh-sq" data-act="exaset" data-k="${k}" title="Добавить подход" aria-label="Добавить подход" style="width:44px;height:44px;line-height:0;display:inline-flex;align-items:center;justify-content:center;color:var(--lime,#b8ff2c)">${SWI_PLUS}</button><button class="sh-sq" data-act="exdel" data-k="${k}" title="Удалить упражнение" aria-label="Удалить упражнение" style="width:44px;height:44px;line-height:0;display:inline-flex;align-items:center;justify-content:center;color:#ff6b6b">${SWI_DEL}</button></div>` : '';
const SWSTY = 'touch-action:pan-y;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none';
let swG = null, swSupp = 0;
function swOpenK(k) { ui.swk = k; swSupp = Date.now(); try { navigator.vibrate && navigator.vibrate(15); } catch (e) {} paint(true); }
function swStart(ev) {
  const xe = ev.target.closest && ev.target.closest('[data-swx]');
  if (xe && root.contains(xe)) { const p0 = ev.touches[0]; swG = {xk:xe.dataset.id + '|' + xe.dataset.e, x:p0.clientX, y:p0.clientY, fired:false}; return; }
  const el = ev.target.closest && ev.target.closest('[data-swk]'); if (!el || !root.contains(el) || ev.target.closest('button,a,input,textarea,select')) { swG = null; return; }
  const p = ev.touches[0]; swG = {k:el.dataset.swk, x:p.clientX, y:p.clientY, fired:false, row:el.closest('.sh-dxw')};
  swG.t = setTimeout(() => { if (swG && !swG.fired) { swG.fired = true; if (String(swG.k).indexOf('d|') === 0 && swG.row) dragBegin(); else swOpenK(swG.k); } }, 520);
}
function swMove(ev) {
  if (!swG) return; const p = ev.touches[0], dx = p.clientX - swG.x, dy = p.clientY - swG.y;
  if (swG.xk) { if (!swG.fired && dx < -45 && Math.abs(dy) < 30) { swG.fired = true; swSupp = Date.now(); const pr = swG.xk.split('|'); xTog(pr[0], +pr[1]); } return; }
  if (swG.mode === 'drag') { dragMove(p.clientY); return; }
  if (Math.abs(dx) > 12 || Math.abs(dy) > 12) clearTimeout(swG.t);
  if (!swG.fired && dx < -45 && Math.abs(dy) < 30) { swG.fired = true; clearTimeout(swG.t); swOpenK(swG.k); }
}
function swEnd() { if (swG) { clearTimeout(swG.t); const g = swG; if (g.mode === 'drag') dragEnd(); swG = null; } }
const dropPrimary = (x, d) => { const ex = x.extra[d]; if (ex && ex.length) { x.dated[d] = ex.shift(); if (!ex.length) delete x.extra[d]; } else x.dated[d] = 'rest'; };
const assignDate = (id) => { const d = selDay(); setHub(h => { addToDay(h, d, id); }); };
const isFuture = () => selDay() > todayS();
const setSel = id => { ui.sel = id; ui.selDay = selDay(); };
const WD = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'], WDL = ['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
const selDay = () => { try { return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : todayS(); } catch (e) { return todayS(); } };
const RU_M = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function dayCard(h, d) {
  const ss = h.sessions.filter(x => x.date === d), en = ((rawState() || {}).workouts?.entries || []).filter(e => e.date === d && !String(e.id).startsWith('hub-'));
  const [y, m, dd] = d.split('-').map(Number), future = d > todayS();
  let o = `<div class="sh-card"><div class="sh-row sh-sb"><span class="sh-chip on">${dd} ${RU_M[m - 1]} ${y}</span><span class="sh-chip">${future ? 'Будущая дата' : 'Выполнено'}</span></div>`;
  const pw = future ? (planOf(h, d) && planOf(h, d) !== 'rest' ? h.workouts.find(x => x.id === planOf(h, d)) : null) : null;
  if (future && h.dated[d]) o += `<button class="sh-chip" style="margin-top:10px" data-act="undate">Убрать из плана на эту дату</button>`;
  if (future && pw) o += `<div class="sh-row sh-sb" style="margin:12px 0 6px"><h3 class="sh-h">По плану: ${esc(pw.title)}</h3><button class="sh-chip" data-act="editw" data-id="${pw.id}">Изменить</button></div>` + pw.exercises.map(e => `<div class="sh-item" style="border-left:3px solid ${gc(e.muscles[0])}"><span>${esc(e.name)}</span><span class="sh-mu">${e.sets.length} подх.</span></div>`).join('');
  else if (future && planOf(h, d) === 'rest') o += '<p class="sh-mu" style="margin-top:12px">По плану день отдыха.</p>';
  else if (!ss.length && !en.length) o += `<p class="sh-mu" style="margin-top:12px">${future ? 'Эта дата ещё не наступила.' : 'В этот день тренировок не записано.'}</p>`;
  ss.forEach(x => { const t = x.exercises.reduce((a, e) => a + e.sets.reduce((b, s) => b + (s.type === 'w' ? 0 : s.weight * s.reps), 0), 0), n = x.exercises.reduce((a, e) => a + e.sets.length, 0);
    o += `<h3 class="sh-h" style="margin:12px 0 6px">${esc(x.title)}</h3><div class="sh-row sh-wrap sh-mu"><span>${x.minutes} мин</span><span>·</span><span>${n} подх.</span><span>·</span><span>${fmtN(t)} кг</span></div>` + x.exercises.map(e => `<div class="sh-item" style="border-left:3px solid ${gc(e.muscles[0])}"><span>${esc(e.name)}</span><span class="sh-mu">${e.sets.filter(s => s.type !== 'w').map(s => s.weight + '×' + s.reps).join(', ')}</span></div>`).join('') + `<div class="sh-row" style="margin-top:12px"><button class="sh-btn" style="flex:1" data-act="repeat" data-id="${x.id}">Повторить</button><button class="sh-btn ghost" style="flex:1" data-act="sedit" data-id="${x.id}">Изменить</button></div>`; });
  en.forEach(e => { o += `<div class="sh-item"><span>${esc(e.name)}</span><span class="sh-mu">${e.minutes ? e.minutes + ' мин' : ''}</span></div>`; });
  return o + '</div>';
}
function dayPlanList(h, d, w) {
  const list = dayList(h, d).map(id => h.workouts.find(x => x.id === id)).filter(Boolean);
  if (d === todayS() && w && !list.some(x => x.id === w.id)) list.push(w);
  return list;
}
function dayItems(h, d, w) {
  const items = [], today = todayS();
  h.sessions.filter(x => x.date === d && !(sess && sess.dash && !sess.saved && sess.id === x.id)).forEach(x => { x.exercises.forEach(e => items.push({g:e.muscles[0],done:!e.total || ((e.sets.filter(z => z.type !== 'w').length || e.sets.length) / e.total >= 0.55)})); (x.missG || []).forEach(g => items.push({g,done:false})); });
  if (d >= today) {
    const list = dayPlanList(h, d, w), live = sess && sess.date === d;
    list.forEach(wk => {
      if (d === today) {
        if (live && !sess.saved && sess.workoutId === wk.id) { sess.exercises.forEach(e => items.push({g:e.muscles[0],done:exOk(e)})); return; }
        if (h.sessions.some(x => x.date === d && x.workoutId === wk.id)) return;
      }
      wk.exercises.forEach(e => items.push({g:e.muscles[0],done:false}));
    });
    if (d === today && live && !sess.dash && !list.some(x => x.id === sess.workoutId)) sess.exercises.forEach(e => items.push({g:e.muscles[0],done:exOk(e)}));
  }
  return items;
}
const RC = {ex:'#b8ff2c', tm:'#38e8ff', kc:'#ff9f43'};
function dayTime(h, d, w) {
  let done = h.sessions.filter(x => x.date === d && !(sess && sess.dash && !sess.saved && sess.id === x.id)).reduce((a, x) => a + (x.minutes || 0), 0);
  if (sess && sess.date === d && !(sess.dash && sess.saved) && (!sess.dash || dayList(h, d).includes(sess.workoutId))) done += sess.dash ? ((swMs() >= 30000 || sessSets(sess) > 0) ? dashMin() : 0) : Math.max(0, Math.round((Date.now() - sess.startedAt) / 6e4));
  const plan = dayPlanList(h, d, w).reduce((a, wk) => a + Math.round(wk.exercises.reduce((b, e) => b + e.sets.length * ((e.restSec || 60) + 40), 0) / 60), 0);
  return {done, plan};
}
function ringSvg(items, tm, pct) {
  const S0 = 240, cx = 120, SW = 15, n = items.length, dn = items.filter(x => x.done).length;
  const rad = [104, 82, 60], C = r => 2 * Math.PI * r;
  const track = r => `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="#1f2a26" stroke-width="${SW}"/>`;
  const arc = (r, p, col) => p > 0 ? `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${col}" stroke-width="${SW}" stroke-linecap="round" stroke-dasharray="${Math.max(1, C(r) * Math.min(1, p) - (p < 1 ? 0 : 0))} ${C(r)}" transform="rotate(-90 ${cx} ${cx})" style="filter:drop-shadow(0 0 5px ${col}99)"/>` : '';
  let o = `<svg viewBox="0 0 ${S0} ${S0}" style="width:100%;max-width:250px;height:auto;flex:1 1 auto;display:block">` + track(rad[0]) + track(rad[1]) + track(rad[2]);
  o += arc(rad[0], n ? dn / n : 0, RC.ex);
  const tp = tm.plan ? Math.min(1, tm.done / tm.plan) : (tm.done > 0 ? 1 : 0);
  o += arc(rad[1], tp, RC.tm) + arc(rad[2], tp, RC.kc);
  return o + `<text x="${cx}" y="${cx + 8}" text-anchor="middle" fill="#fff" font-size="32" font-weight="800">${pct}%</text><text x="${cx}" y="${cx + 26}" text-anchor="middle" fill="#8b959c" font-size="11">от плана дня</text></svg>`;
}
function hero(h, w, d) {
  const items = dayItems(h, d, w), n = items.length, dn = items.filter(x => x.done).length, left = n - dn;
  const tm = dayTime(h, d, w), kDone = kcalOf(tm.done), kPlan = tm.plan ? kcalOf(tm.plan) : 0;
  const exP = n ? dn / n : 0, tP = tm.plan ? Math.min(1, tm.done / tm.plan) : (tm.done > 0 ? 1 : 0), kP = kPlan ? Math.min(1, kDone / kPlan) : (kDone > 0 ? 1 : 0), pct = n || tm.done ? Math.round((exP + tP + kP) / 3 * 100) : 0;
  const chip = !n ? (planOf(h, d) === 'rest' ? 'День отдыха' : 'Нет упражнений') : left ? 'Осталось: ' + left : 'Всё выполнено';
  const stat = (col, lab, val, sub) => `<div style="flex:1;min-width:0;text-align:center"><div class="sh-row" style="justify-content:center;gap:6px"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${col};box-shadow:0 0 8px ${col}"></i><span class="sh-mu" style="font-size:12px">${lab}</span></div><div style="font-size:18px;font-weight:800;line-height:1.25;color:${col}">${val}</div><div class="sh-mu" style="font-size:12px">${sub}</div></div>`;
  return `<div class="sh-card sh-hero"><div class="sh-row sh-sb sh-wrap" style="margin-bottom:10px"><h2 class="sh-h" style="font-size:22px">Тренировки дня</h2><span class="sh-chip" style="padding:8px 14px">${chip}</span></div>
  <div class="sh-row sh-sb" style="gap:10px;align-items:center">${ringSvg(items, tm, pct)}
  <button data-act="addmenu" style="display:flex;flex-direction:column;align-items:center;gap:8px;flex:none;width:92px;color:var(--lime);font-weight:800;text-align:center;line-height:1.2;font-size:13px"><span style="width:76px;height:76px;border-radius:50%;border:3px solid var(--lime);box-shadow:0 0 18px rgba(184,255,44,.45),inset 0 0 14px rgba(184,255,44,.2);display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#b8ff2c" stroke-width="2.6" stroke-linecap="round"><path d="M12 4v16M4 12h16"/></svg></span>Добавить тренировку</button></div>
  <div class="sh-row" style="gap:8px;margin-top:12px">${stat(RC.ex, 'Упражнения', dn + ' / ' + n, left ? 'осталось ' + left : 'готово')}${stat(RC.tm, 'Время', tm.done + ' мин', tm.plan ? 'из ' + tm.plan + ' мин' : 'по факту')}${stat(RC.kc, 'Калории', kDone + ' ккал', kPlan ? 'из ' + kPlan + ' ккал' : 'сожжено')}</div></div>`;
}


const chkI = n => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const ctlI = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';
const swIco = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 2.5h5M12 2.5v3.5M18.5 6l1.4-1.4"/></svg>';
const REST_MAX = 30 * 60000;
const exMs = e => (e.tsec || 0) + (e.tsince ? Date.now() - e.tsince : 0);
const restLive = r => r && r.since ? Math.min(Date.now() - r.since, REST_MAX) : 0;
const restMsOf = r => r ? r.acc + restLive(r) : 0;
const restHold = r => !!(r && !r.since && r.stopAt && Date.now() - r.stopAt < 3000);
const restShow = r => !r ? 0 : r.since ? restLive(r) : (restHold(r) ? (r.last || 0) : r.acc);
const restBadge = r => !r || !r.n ? '' : (r.since || restHold(r) ? String(r.n) : 'Σ');
const dashMs = ss => ss.exercises.reduce((a, e) => a + exMs(e), 0) + (ss.tm ? ss.tm.acc + (ss.tm.since ? Date.now() - ss.tm.since : 0) : 0);
const swMs = () => sess && sess.dash ? dashMs(sess) : (sess && sess.tm ? sess.tm.acc + (sess.tm.since ? Date.now() - sess.tm.since : 0) : 0);
const XI_PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z"/></svg>';
const XI_PAUSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>';
const XI_REST = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h13v5a5 5 0 01-5 5H9a5 5 0 01-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 010 5H17"/><path d="M8 3v2M12 3v2"/></svg>';
const XI_PEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4Z"/></svg>';
const XI_TRASH = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
const XI_CHK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
const XI_INFO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.6h.01"/></svg>';
const EXIN_STY = 'height:30px;padding:0 2px;text-align:center;font-size:14px;font-weight:800;border-radius:8px;min-width:0';
const exinTarget = el => {
  const c = el.dataset.exin, i = +el.dataset.i;
  if (c === 'd') { const w = hub().workouts.find(x => x.id === el.dataset.id), ss = dSess(w); return ss ? {ss, ex:ss.exercises[+el.dataset.e]} : null; }
  if (c === 'xs') return ui.xsel && ui.xsel[i] ? {ex:ui.xsel[i]} : null;
  if (c === 'pvs') return ui.pve && ui.pve.list[i] ? {ex:ui.pve.list[i]} : null;
  return null;
};
function exinApply(el) {
  const k = el.dataset.k; let s = String(el.value).replace(k === 'w' ? /[^0-9.,]/g : /\D/g, '').replace(',', '.');
  if (k === 'w') { const m = s.match(/^\d{0,3}(\.\d?)?/); s = m ? m[0] : ''; } else s = s.slice(0, k === 'sets' ? 2 : 3);
  if (el.value !== s) el.value = s;
  if (s === '' || s === '.') return;
  const v = parseFloat(s), tg = exinTarget(el); if (!tg || !tg.ex || isNaN(v)) return;
  const ex = tg.ex;
  if (el.dataset.exin === 'd') {
    const z = ex.sets[+el.dataset.s]; if (!z) return;
    if (k === 'w') z.weight = Math.min(999, Math.max(0, v)); else z.reps = Math.min(999, Math.max(1, Math.round(v)));
    tg.ss.saved = false; saveSess(); return;
  }
  if (k === 'sets') { const n = Math.min(99, Math.max(1, Math.round(v))); while (ex.sets.length < n) { const l = ex.sets[ex.sets.length - 1]; ex.sets.push(Object.assign({}, l, {id:uid('s'), done:false})); } ex.sets.length = n; }
  else if (k === 'reps') ex.sets.forEach(z => { z.reps = Math.min(999, Math.max(1, Math.round(v))); });
  else ex.sets.forEach(z => { z.weight = Math.min(999, Math.max(0, v)); });
}
function exinFocusOut(ev) {
  const el = ev.target; if (!el || !el.matches || !el.matches('[data-exin]')) return;
  setTimeout(() => { const a = document.activeElement; if (!(a && a.matches && a.matches('[data-exin]'))) paint(true); }, 350);
}
function exinKey(ev) { const el = ev.target; if (ev.key === 'Enter' && el && el.matches && el.matches('[data-exin]')) el.blur(); }
const swActD = k => ui.swk === k ? `<div class="sh-swact" style="flex:none;display:flex;align-items:center;gap:6px;padding-top:2px"><button class="sh-sq" data-act="exedit" data-k="${k}" title="Редактировать упражнение" aria-label="Редактировать упражнение" style="width:40px;height:40px;line-height:0;display:inline-flex;align-items:center;justify-content:center;color:var(--lime,#b8ff2c)">${XI_PEN}</button><button class="sh-sq" data-act="exdel" data-k="${k}" title="Удалить упражнение" aria-label="Удалить упражнение" style="width:40px;height:40px;line-height:0;display:inline-flex;align-items:center;justify-content:center;color:#ff6b6b">${XI_TRASH}</button></div>` : '';
function dragBegin() {
  const r = swG.row; swG.mode = 'drag'; swG.wid = r.dataset.dxw; ui.swk = null;
  r.style.outline = '2px solid #b8ff2c'; r.style.borderRadius = '14px'; r.style.boxShadow = '0 8px 24px rgba(0,0,0,.55)'; r.style.transform = 'scale(1.02)'; r.style.zIndex = '8'; r.style.transition = 'none';
  try { navigator.vibrate && navigator.vibrate(20); } catch (e) {}
}
function dragMove(y) {
  const r = swG.row, rows = Array.from(root.querySelectorAll('.sh-dxw[data-dxw="' + swG.wid + '"]')), i = rows.indexOf(r); if (i < 0) return;
  const pv = rows[i - 1], nx = rows[i + 1];
  if (pv) { const b = pv.getBoundingClientRect(); if (y < b.top + b.height * 0.6) { r.after(pv); return; } }
  if (nx) { const b = nx.getBoundingClientRect(); if (y > b.top + b.height * 0.4) r.before(nx); }
}
function dragEnd() {
  const wid = swG.wid, rows = Array.from(root.querySelectorAll('.sh-dxw[data-dxw="' + wid + '"]')), perm = rows.map(x => +x.dataset.dxi);
  swSupp = Date.now();
  if (perm.some((v, i) => v !== i)) reorderEx(wid, perm); else paint(true);
}
function reorderEx(wid, perm) {
  const w = hub().workouts.find(x => x.id === wid); if (!w) { paint(true); return; }
  let ss = dSess(w); if (!ss && snapSess(w)) ss = dashSess(w);
  if (ss) { if (ss.exercises.length !== perm.length) { paint(true); return; } ss.exercises = perm.map(i => ss.exercises[i]); saveSess(); }
  if (w.exercises.length === perm.length) setHub(h => { const w2 = h.workouts.find(x => x.id === wid); if (w2 && w2.exercises.length === perm.length) w2.exercises = perm.map(i => w2.exercises[i]); });
  ui.dopen = null; ui.swk = null; ui.infoO = {};
  paint(true); toast2('Порядок упражнений изменён', 2500);
}
const infoBtn = k => `<button class="sh-chip${ui.infoO && ui.infoO[k] ? ' on' : ''}" data-act="xinfo" data-k="${esc(k)}" title="Информация об упражнении" aria-label="Информация об упражнении" aria-expanded="${ui.infoO && ui.infoO[k] ? 'true' : 'false'}" style="line-height:0;padding:7px 9px">${XI_INFO}</button>`;
function infoPanel(name, m, k) {
  if (!(ui.infoO && ui.infoO[k])) return '';
  const l = find(name) || {n:name, m:m || '', e:'', tempo:'—', w:0, r:0};
  return `<div style="margin-top:6px">${exInfo(l, null, false)}<button class="sh-btn ghost" style="margin:0 0 4px;width:100%" data-act="xinfo" data-k="${esc(k)}">Скрыть информацию</button></div>`;
}
const SHMARK = '⟦SUWK1⟧', SH_API = 'https://food-pro-api.onrender.com';
const SH_ICON = '<svg viewBox="140 140 232 232" width="24" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M 150 196 Q 150 150 196 150 L 316 150 Q 362 150 362 196 L 362 268 Q 362 314 316 314 L 232 314 L 182 362 L 182 314 Q 150 310 150 268 Z" stroke-width="20"/><path d="M 204 212 L 308 212" stroke-width="18"/><path d="M 204 256 L 270 256" stroke-width="18"/></svg>';
const shAuth = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
async function shReq(path, body) {
  const a = shAuth();
  const r = await fetch(SH_API + path, {method: body !== undefined ? 'POST' : 'GET', headers: Object.assign({Authorization: 'Bearer ' + (a ? a.token : '')}, body !== undefined ? {'Content-Type': 'application/json'} : {}), body: body !== undefined ? JSON.stringify(body) : undefined});
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера');
  return j;
}
function shareBody(w) {
  const ss = dSess(w) || snapSess(w), exs = ss ? ss.exercises : w.exercises, title = String(w.title || 'Тренировка').slice(0, 60);
  const list = exs.map(e => { const ns = e.sets.filter(z => z.type !== 'w'), z = ns[0] || e.sets[0] || {}; return [String(e.name).slice(0, 60), ns.length || e.sets.length, Math.round(num(z.reps)), Math.round(num(z.weight))]; });
  const head = '🏋️ Тренировка: «' + title + '»\n';
  let n = list.length, body = '';
  do { const p = {t:title, e:list.slice(0, n)}; if (n < list.length) p.x = list.length; body = head + SHMARK + JSON.stringify(p); } while (body.length > 980 && --n > 0);
  return body;
}
function shareParse(text) {
  const i = String(text).indexOf(SHMARK); if (i < 0) return null;
  try { const p = JSON.parse(String(text).slice(i + SHMARK.length).trim()); return p && Array.isArray(p.e) ? p : null; } catch (e) { return null; }
}
const shOpen = new Set();
function shCard(p, key) {
  const mk = (tag, cls, txt) => { const x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; };
  const list = p.e.filter(r => Array.isArray(r)).slice(0, 40), total = Math.max(list.length, Math.round(num(p.x)) || 0), sets = list.reduce((a, r) => a + Math.round(num(r[1])), 0);
  const box = mk('span', 'sh-wkc'); box.dataset.k = key;
  const head = mk('button', 'sh-wkc-h'); head.type = 'button';
  const ic = mk('span', 'sh-wkc-i'); ic.innerHTML = SH_ICON;
  const tx = mk('span', 'sh-wkc-t'); tx.append(mk('b', '', String(p.t || 'Тренировка').slice(0, 80)), mk('small', '', total + ' упр. · ' + sets + ' подх.'));
  const ch = mk('span', 'sh-wkc-c', '▾');
  head.append(ic, tx, ch);
  const body = mk('span', 'sh-wkc-b'); body.hidden = true;
  list.forEach((r, i) => { const row = mk('span', 'sh-wkc-r'); row.append(mk('span', 'sh-wkc-n', (i + 1) + '. ' + String(r[0] == null ? '' : r[0]).slice(0, 80)), mk('span', 'sh-wkc-v', Math.round(num(r[1])) + ' × ' + Math.round(num(r[2])) + (num(r[3]) ? ' · ' + Math.round(num(r[3])) + ' кг' : ''))); body.append(row); });
  if (total > list.length) body.append(mk('span', 'sh-wkc-more', '…и ещё ' + (total - list.length) + ' упр.'));
  box.append(head, body);
  if (shOpen.has(key)) { box.classList.add('open'); body.hidden = false; ch.textContent = '▴'; }
  return box;
}
let shQ = false;
function shScan() {
  shQ = false;
  const roots = document.querySelectorAll('#setup-chat-page, #ff-sheet'); if (!roots.length) return;
  roots.forEach(r => {
    const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, null), hits = []; let n;
    while ((n = w.nextNode())) { if (n.nodeValue.indexOf(SHMARK) >= 0) hits.push(n); }
    hits.forEach(n => {
      if (!n.parentNode) return;
      const par = n.parentElement, inMsgs = par && par.closest && par.closest('#sc-msgs, #fd-msgs'), p = inMsgs ? shareParse(n.nodeValue) : null;
      if (p) n.parentNode.replaceChild(shCard(p, n.nodeValue), n);
      else n.nodeValue = n.nodeValue.slice(0, n.nodeValue.indexOf(SHMARK)).replace(/\s+$/, '');
    });
  });
}
function chatShareInit() {
  if (window.__shChat) return; window.__shChat = true;
  const st = document.createElement('style'); st.id = 'sh-chat-css';
  st.textContent = '.sh-wkc{display:block;white-space:normal;min-width:200px;text-align:left}.sh-wkc-h{display:flex;align-items:center;gap:10px;width:100%;margin:0;padding:2px 0;background:none;border:0;color:inherit;font:inherit;text-align:left;cursor:pointer}.sh-wkc-i{flex:none;width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.18);display:inline-flex;align-items:center;justify-content:center}.sh-wkc-t{flex:1;min-width:0;display:block}.sh-wkc-t b{display:block;font-weight:800;font-size:15px;overflow-wrap:anywhere}.sh-wkc-t small{display:block;margin-top:1px;font-size:11.5px;opacity:.75}.sh-wkc-c{flex:none;opacity:.8;font-size:14px}.sh-wkc-b{display:block;margin-top:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,.25)}.sh-wkc-b[hidden]{display:none}.sh-wkc-r{display:flex;justify-content:space-between;gap:10px;padding:3px 0;font-size:13.5px;line-height:1.3}.sh-wkc-n{min-width:0;overflow-wrap:anywhere}.sh-wkc-v{flex:none;opacity:.85;white-space:nowrap}.sh-wkc-more{display:block;padding-top:3px;font-size:12px;opacity:.7}';
  document.head.append(st);
  document.addEventListener('click', e => {
    const h = e.target && e.target.closest && e.target.closest('.sh-wkc-h'); if (!h) return;
    e.preventDefault(); e.stopPropagation();
    const box = h.closest('.sh-wkc'), on = !box.classList.contains('open'); box.classList.toggle('open', on);
    const b = box.querySelector('.sh-wkc-b'); if (b) b.hidden = !on;
    const c = h.querySelector('.sh-wkc-c'); if (c) c.textContent = on ? '▴' : '▾';
    if (on) shOpen.add(box.dataset.k); else shOpen.delete(box.dataset.k);
  }, true);
  const sched = () => { if (!shQ) { shQ = true; requestAnimationFrame(shScan); } };
  new MutationObserver(sched).observe(document.documentElement, {childList: true, subtree: true, characterData: true});
  sched();
}
const TX = [{"r": "жим штанги лежа|жим в машине смита", "p": "chest", "s": "fdelt triceps", "a": "Лягте на скамью, сведите и прижмите лопатки, стопы поставьте на пол. Хват чуть шире плеч, снаряд над серединой груди.", "b": "На вдохе плавно опустите снаряд к нижней части груди, на выдохе мощно выжмите вверх до почти прямых рук.", "c": "Лопатки держите прижатыми, локти под углом около 45–60° к корпусу, таз от скамьи не отрывайте."}, {"r": "жим штанги на наклонной", "p": "chest", "s": "fdelt triceps", "a": "Установите скамью под углом 30–45°, лягте, сведите лопатки. Хват чуть шире плеч, штанга над верхней частью груди.", "b": "Опустите штангу к верху груди под контролем, затем выжмите вверх по лёгкой дуге до прямых рук.", "c": "Угол скамьи не делайте круче 45°, иначе нагрузка уйдёт на плечи. Не отбивайте штангу от груди."}, {"r": "жим гантелей на наклонной|жим гантелей лежа|жим гантелей нейтральным", "p": "chest", "s": "fdelt triceps", "a": "Сядьте на скамью с гантелями на бёдрах, лягте и выведите их на вытянутые руки над грудью. Лопатки сведены и прижаты.", "b": "На вдохе разведите локти и опустите гантели до растяжения груди, на выдохе выжмите их вверх, слегка сближая в верхней точке.", "c": "Не опускайте гантели ниже линии плеч, запястья держите ровно, движение медленное и подконтрольное."}, {"r": "жим в тренажёре от груди", "p": "chest", "s": "fdelt triceps", "a": "Отрегулируйте сиденье так, чтобы рукоятки были на уровне середины груди. Спина прижата к спинке, лопатки сведены.", "b": "Выжимайте рукоятки вперёд до почти прямых рук, затем медленно вернитесь, не давая плитам ударяться.", "c": "Плечи не поднимайте к ушам, запястья держите над предплечьями."}, {"r": "разводка гантелей", "p": "chest", "s": "fdelt", "a": "Лягте на скамью, гантели над грудью на слегка согнутых руках, ладони смотрят друг на друга.", "b": "На вдохе разведите руки в стороны по дуге до растяжения груди, на выдохе сведите гантели над грудью обратно.", "c": "Угол в локтях не меняйте, вес берите умеренный: это изолирующее движение, а не жим."}, {"r": "сведение рук в кроссовере|кроссовер снизу|сведение рук в тренажёре", "p": "chest", "s": "fdelt", "a": "Встаньте в центре кроссовера или сядьте в тренажёр, возьмите рукоятки, руки слегка согнуты, грудь раскрыта.", "b": "Сводите руки перед грудью по дуге, на пике на секунду напрягите грудные, затем медленно разведите.", "c": "Не раскачивайте корпус, локти слегка согнуты. В кроссовере снизу вверх работает верх груди."}, {"r": "отжимания на брусьях", "p": "chest", "s": "triceps fdelt", "a": "Обопритесь на брусья на прямых руках, корпус слегка наклоните вперёд, ноги скрестите.", "b": "Опускайтесь до угла в локтях около 90°, затем выжмите себя вверх, не разгибая локти до жёсткого замка.", "c": "Наклон корпуса вперёд смещает нагрузку на грудь, плечи вниз и назад, не «проваливайтесь» в нижней точке."}, {"r": "отжимания «архер»", "p": "chest", "s": "triceps fdelt abs", "a": "Примите упор лёжа с очень широкой постановкой рук, корпус прямой.", "b": "Опускайтесь в одну сторону, сгибая одну руку, вторая остаётся прямой, затем вернитесь и повторите на другую сторону.", "c": "Корпус не скручивайте, таз не прогибайте. Если сложно, делайте с упором рук на возвышении."}, {"r": "отжимания с хлопком", "p": "chest", "s": "triceps fdelt", "a": "Упор лёжа, руки на ширине плеч, корпус прямой, пресс напряжён.", "b": "Опуститесь вниз, затем взрывным движением оттолкнитесь вверх так, чтобы ладони оторвались от пола, и хлопните.", "c": "Приземляйтесь на слегка согнутые руки, не прогибайте поясницу. Начинайте с обычных отжиманий, пока не освоите силу."}, {"r": "алмазные отжимания|отжимания узким хватом", "p": "triceps", "s": "chest fdelt", "a": "Упор лёжа, ладони близко друг к другу под грудью (пальцы образуют «ромб»), корпус прямой.", "b": "Опускайте грудь к ладоням, локти прижимайте к корпусу, затем выжмите себя вверх.", "c": "Таз не провисает, голова на одной линии с позвоночником. При сложности делайте с колен."}, {"r": "обратные отжимания от скамьи", "p": "triceps", "s": "chest fdelt", "a": "Обопритесь ладонями на край скамьи позади себя, ноги вытянуты вперёд (или согнуты для облегчения), таз у скамьи.", "b": "Согните руки до 90° в локтях, опуская таз вниз вдоль скамьи, и выжмите себя вверх за счёт трицепса.", "c": "Локти смотрят назад, а не в стороны. Не опускайтесь ниже комфортной амплитуды плеч."}, {"r": "пике-отжимания", "p": "fdelt sdelt", "s": "triceps traps", "a": "Примите позу «домика»: таз высоко, руки и ноги прямые, голова между рук. Для сложного варианта поставьте ноги на возвышение.", "b": "Сгибайте руки, опуская голову к полу между ладоней, затем выжмите себя вверх.", "c": "Локти движутся слегка назад, шея расслаблена, поясницу не прогибайте."}, {"r": "отжимания в стойке у стены", "p": "fdelt sdelt", "s": "triceps traps abs", "a": "Встаньте в стойку на руках лицом к стене, ладони у пола, тело вытянуто вдоль стены.", "b": "Медленно согните руки, опуская голову к полу, затем выжмите себя вверх.", "c": "Новичкам лучше начинать с пике-отжиманий. Работайте только на страховке, без резких движений."}, {"r": "отжимания с упором ног на возвышении", "p": "chest", "s": "fdelt triceps", "a": "Упор лёжа, ноги на скамье или ступеньке, руки на ширине чуть шире плеч.", "b": "Опустите грудь к полу, затем выжмите вверх. Чем выше ноги, тем больше нагрузка на верх груди.", "c": "Корпус держите прямым, пресс и ягодицы напряжены."}, {"r": "отжимания с упором рук на возвышении", "p": "chest", "s": "fdelt triceps", "a": "Обопритесь руками о скамью или устойчивую опору, тело прямая линия до пяток.", "b": "Опустите грудь к опоре, затем отожмитесь обратно до прямых рук.", "c": "Облегчённый вариант: чем выше опора, тем легче. Когда станет просто, переходите к полу."}, {"r": "отжимания", "p": "chest", "s": "fdelt triceps abs", "a": "Упор лёжа, ладони чуть шире плеч, пальцы вперёд, тело прямая линия от головы до пяток.", "b": "Согните руки, опуская грудь почти до пола, затем выжмите себя вверх, не разгибая локти резко.", "c": "Локти под углом около 45° к корпусу, таз не прогибать и не задирать, смотреть чуть вперёд."}, {"r": "подтягивания обратным хватом|подтягивания узким обратным", "p": "lats biceps", "s": "mid forearm", "a": "Возьмитесь за перекладину обратным хватом (ладони к себе) на ширине плеч, повисните на прямых руках.", "b": "Подтяните грудь к перекладине, сводя лопатки, на пике задержитесь, медленно опуститесь до прямых рук.", "c": "Не раскачивайтесь и не помогайте ногами. Тянитесь грудью, а не подбородком."}, {"r": "австралийские подтягивания|тяга лёжа на полу с полотенцем", "p": "lats mid", "s": "biceps rdelt", "a": "Лягте под низкой перекладиной (или с полотенцем на двери/опоре), возьмитесь за неё, тело прямое, пятки на полу.", "b": "Подтяните грудь к перекладине, сводя лопатки, затем плавно вернитесь на прямые руки.", "c": "Чем ниже тело, тем тяжелее упражнение. Корпус не провисает, шея нейтральна."}, {"r": "подтягивания", "p": "lats", "s": "biceps mid forearm", "a": "Возьмитесь за перекладину хватом чуть шире плеч, повисните на прямых руках, лопатки слегка опущены.", "b": "Подтягивайтесь, ведя локти вниз к бокам, пока подбородок не поднимется над перекладиной, затем медленно опуститесь.", "c": "Без рывков и раскачивания, опускайтесь полностью. Если трудно, используйте резину или тренажёр-гравитрон."}, {"r": "тяга верхнего блока", "p": "lats", "s": "biceps mid", "a": "Сядьте в тренажёр, зафиксируйте бёдра под валиками, возьмитесь за рукоятку хватом шире плеч.", "b": "Слегка отклонитесь назад и тяните рукоятку к верху груди, сводя лопатки, затем медленно вернитесь, растягивая широчайшие.", "c": "Тяните локтями, а не кистями; корпусом не раскачивайтесь, за голову не тяните."}, {"r": "тяга нижнего блока сидя|тяга в тренажёре сидя|тяга одной рукой в блоке", "p": "mid lats", "s": "biceps rdelt", "a": "Сядьте перед блоком, упритесь стопами, спина прямая, возьмитесь за рукоятку на вытянутых руках.", "b": "Тяните рукоятку к животу, сводя лопатки и прижимая локти к корпусу, затем плавно вернитесь, не округляя спину.", "c": "Не заваливайтесь назад, плечи не поднимайте. В конце движения задержитесь на секунду."}, {"r": "тяга штанги в наклоне", "p": "lats mid", "s": "biceps rdelt lback", "a": "Возьмите штангу хватом чуть шире плеч, наклоните корпус почти параллельно полу, спина прямая, колени слегка согнуты.", "b": "Тяните штангу к низу живота, сводя лопатки, затем плавно опустите.", "c": "Спину не округляйте, корпус зафиксирован, без рывков. Вес выбирайте так, чтобы техника не ломалась."}, {"r": "тяга т-грифа", "p": "mid lats", "s": "biceps rdelt lback", "a": "Встаньте над грифом, наклоните корпус, спина прямая, возьмитесь за рукоятку или упор.", "b": "Тяните вес к груди или верху живота, сводя лопатки, медленно опускайте.", "c": "Корпус не качайте, шею держите нейтрально, тяните локтями вдоль корпуса."}, {"r": "тяга гантели в наклоне|тяга гантелей двумя|тяга гантелей лёжа", "p": "lats mid", "s": "biceps rdelt", "a": "Обопритесь свободной рукой и коленом о скамью (или наклонитесь с двумя гантелями), спина ровная, гантель свисает под плечом.", "b": "Тяните гантель к поясу, ведя локоть вдоль корпуса и сводя лопатку, затем плавно опустите.", "c": "Корпус не поворачивайте, плечо не поднимайте к уху, движение чёткое и подконтрольное."}, {"r": "становая тяга", "p": "lback glutes hams", "s": "traps lats quads forearm", "a": "Встаньте стопами на ширине таза, гриф над серединой стопы. Наклонитесь, возьмитесь за гриф, спина прямая, грудь вперёд.", "b": "Отталкиваясь ногами и разгибая таз, поднимите штангу вдоль ног до выпрямления, затем опустите по той же траектории.", "c": "Спину не округляйте, штанга скользит по ногам, в верхней точке не прогибайтесь. Работайте только с контролем техники."}, {"r": "румынская тяга на одной ноге", "p": "hams glutes", "s": "lback forearm", "a": "Встаньте на одну ногу с гантелью в противоположной руке, колено опорной ноги слегка согнуто.", "b": "Наклоняйтесь вперёд, отводя свободную ногу назад, спина прямая, затем вернитесь, сжимая ягодицу.", "c": "Таз ровный, не разворачивайте корпус. Держитесь рукой за опору при потере равновесия."}, {"r": "румынская тяга", "p": "hams glutes", "s": "lback forearm", "a": "Встаньте прямо со штангой или гантелями в руках, ноги на ширине таза, колени слегка согнуты.", "b": "Отводите таз назад, наклоняя корпус и скользя снарядом по ногам до растяжения задней поверхности бедра, затем вернитесь, сжимая ягодицы.", "c": "Спина прямая, колени почти не меняют угол, снаряд близко к ногам, не опускайте ниже комфортной амплитуды."}, {"r": "шраги", "p": "traps", "s": "forearm mid", "a": "Встаньте прямо со штангой или гантелями в опущенных руках, плечи расслаблены.", "b": "Поднимите плечи к ушам, задержитесь на секунду, медленно опустите.", "c": "Не вращайте плечами и не сгибайте руки в локтях. Шею держите ровно."}, {"r": "гиперэкстензия на полу|супермен|лодочка", "p": "lback", "s": "glutes hams rdelt", "a": "Лягте на живот, руки вытянуты вперёд (или за головой), ноги прямые.", "b": "Одновременно поднимите руки, грудь и ноги от пола, задержитесь на 1–2 секунды и плавно опуститесь.", "c": "Шею не запрокидывайте, смотрите в пол, не перегибайтесь в пояснице."}, {"r": "плавание лёжа", "p": "lback", "s": "glutes rdelt hams", "a": "Лягте на живот, руки вытянуты вперёд, ноги прямые.", "b": "Поочерёдно поднимайте противоположные руку и ногу, как при плавании, сохраняя ровный ритм.", "c": "Корпус не раскачивайте, дышите ровно, амплитуда небольшая и подконтрольная."}, {"r": "пуловер на блоке стоя", "p": "lats", "s": "triceps mid", "a": "Встаньте лицом к верхнему блоку, возьмите рукоятку или канат прямыми руками, корпус слегка наклоните вперёд.", "b": "Не сгибая локти, тяните руки по дуге вниз к бёдрам, чувствуя сжатие широчайших, затем медленно вернитесь.", "c": "Локти почти прямые, корпус не раскачивайте, нагрузка на спину, а не на трицепс."}, {"r": "пуловер с гантелью", "p": "chest lats", "s": "triceps", "a": "Лягте поперёк скамьи (или вдоль), обхватите ладонями гантель, руки прямые над грудью.", "b": "На вдохе опускайте гантель за голову по дуге до растяжения груди и спины, на выдохе верните над грудью.", "c": "Локти слегка согнуты и не расходятся, таз низко, поясницу не прогибайте."}, {"r": "жим арнольда", "p": "fdelt sdelt", "s": "triceps chest traps", "a": "Сядьте на скамью со спинкой, гантели у груди, ладони смотрят на вас.", "b": "Выжимайте гантели вверх, разворачивая ладони от себя, и в верхней точке выпрямите руки; обратно опустите с разворотом к себе.", "c": "Поясницу не прогибайте, движение плавное, вес умеренный."}, {"r": "жим (штанги сидя|гантелей сидя|гантелей стоя|гантелей одной рукой)|армейский жим|жим в тренажёре на плечи", "p": "fdelt sdelt", "s": "triceps traps", "a": "Сядьте или встаньте, снаряд на уровне плеч, предплечья вертикально, пресс напряжён.", "b": "Выжмите снаряд вверх до почти прямых рук над головой, затем плавно опустите к плечам.", "c": "Поясницу не прогибайте, голову слегка уводите назад при проходе снаряда, локти слегка перед корпусом."}, {"r": "махи гантелей в стороны|махи в кроссовере", "p": "sdelt", "s": "fdelt traps", "a": "Встаньте (или сядьте) с гантелями вдоль корпуса, локти слегка согнуты, корпус чуть наклонён вперёд.", "b": "Поднимите руки в стороны до уровня плеч, как будто выливая воду из кувшина, затем медленно опустите.", "c": "Без раскачки корпусом, кисти не выше локтей, вес небольшой."}, {"r": "махи гантелей перед собой", "p": "fdelt", "s": "sdelt chest", "a": "Встаньте с гантелями перед бёдрами, ладони к бёдрам, корпус неподвижен.", "b": "Поднимите руки вперёд до уровня плеч, затем медленно опустите.", "c": "Без раскачки и читинга, локти слегка согнуты."}, {"r": "махи гантелей в наклоне", "p": "rdelt", "s": "mid traps", "a": "Наклоните корпус почти параллельно полу (или сядьте, наклонившись), спина прямая, гантели под грудью.", "b": "Разведите руки в стороны до линии плеч, сводя лопатки, затем плавно опустите.", "c": "Локти слегка согнуты, шею расслабьте, вес небольшой."}, {"r": "обратная бабочка", "p": "rdelt", "s": "mid traps", "a": "Сядьте лицом к упору тренажёра, рукоятки на уровне плеч, руки слегка согнуты.", "b": "Разведите руки назад по дуге, сводя лопатки, затем плавно вернитесь.", "c": "Плечи не поднимайте, грудь прижата к упору."}, {"r": "тяга каната к лицу", "p": "rdelt", "s": "mid traps biceps", "a": "Встаньте перед верхним блоком, возьмите канат, отступите, руки вытянуты.", "b": "Тяните канат к лицу, разводя концы в стороны на уровне глаз, затем плавно вернитесь.", "c": "Локти выше кистей, корпус неподвижен, вес лёгкий."}, {"r": "тяга штанги к подбородку", "p": "sdelt traps", "s": "biceps fdelt", "a": "Встаньте со штангой хватом на ширине плеч, руки опущены.", "b": "Тяните штангу вдоль корпуса к подбородку, локти выше кистей, затем медленно опустите.", "c": "Хват не уже плеч, плечи не жмите к ушам до боли в суставе, без рывков."}, {"r": "y-подъёмы", "p": "rdelt traps", "s": "mid lback", "a": "Лягте на живот, руки вытянуты вперёд в форме буквы Y.", "b": "Поднимите руки от пола, сводя лопатки, задержитесь и плавно опуститесь.", "c": "Шею не запрокидывайте, амплитуда небольшая, без рывков."}, {"r": "планка с касанием плеч", "p": "abs fdelt", "s": "obl sdelt", "a": "Примите упор лёжа на прямых руках, ноги шире плеч, корпус прямой.", "b": "Поочерёдно касайтесь ладонью противоположного плеча, не раскачивая таз.", "c": "Чем шире ноги, тем легче держать равновесие. Таз неподвижен."}, {"r": "круги руками", "p": "sdelt fdelt", "s": "rdelt", "a": "Встаньте прямо, руки в стороны на уровне плеч.", "b": "Делайте небольшие круги руками вперёд, затем назад, постепенно увеличивая амплитуду.", "c": "Плечи расслаблены, дыхание ровное. Это разминочное движение."}, {"r": "приседания со штангой", "p": "quads glutes", "s": "hams lback abs", "a": "Снимите штангу со стоек, положите на верх трапеций (не на шею), ноги на ширине плеч, носки чуть развёрнуты.", "b": "Отводя таз назад и сгибая колени, опуститесь до параллели бёдер с полом (или ниже, если позволяет мобильность), затем встаньте.", "c": "Спина прямая, колени идут по линии носков, пятки не отрываются. Работайте на страховке при больших весах."}, {"r": "фронтальные приседания", "p": "quads", "s": "glutes abs", "a": "Штанга лежит на передних дельтах, локти высоко подняты вперёд, ноги на ширине плеч.", "b": "Присядьте вниз, сохраняя корпус вертикальным, затем встаньте.", "c": "Локти не опускайте, колени идут по носкам, корпус прямой."}, {"r": "гакк-присед|приседания в машине смита", "p": "quads glutes", "s": "hams", "a": "Встаньте в тренажёр, спина прижата, ноги на ширине плеч (или чуть вперёд).", "b": "Опуститесь до угла 90° в коленях и более, затем встаньте, не разгибая колени до жёсткого замка.", "c": "Пятки прижаты, колени по линии носков, поясницу не отрывайте."}, {"r": "гоблет-присед", "p": "quads glutes", "s": "abs", "a": "Возьмите гантель двумя руками у груди, ноги на ширине плеч.", "b": "Присядьте вниз, отводя таз назад и держа корпус прямым, локти внутри коленей, затем встаньте.", "c": "Спина прямая, пятки на полу, колени по линии носков."}, {"r": "приседания сумо|прыжки сумо|приседания с широкой постановкой", "p": "glutes quads", "s": "hams", "a": "Широкая постановка ног, носки развёрнуты, корпус прямой, гантель или штанга удерживается между ног (или без веса).", "b": "Присядьте, разводя колени по линии носков, затем встаньте, сжимая ягодицы. В прыжках после приседа выпрыгните вверх и мягко приземлитесь.", "c": "Колени не заваливайте внутрь, спина прямая."}, {"r": "прыжки из приседа", "p": "quads glutes", "s": "calves", "a": "Встаньте на ширине плеч, присядьте, руки вперёд.", "b": "Взрывом оттолкнитесь вверх, мягко приземлитесь на носки с переходом в присед.", "c": "Приземляйтесь мягко, колени не заваливайте внутрь. Это пульсовая нагрузка, делайте на здоровых коленях."}, {"r": "приседания с паузой|приседания с собственным весом", "p": "quads glutes", "s": "hams abs", "a": "Встаньте на ширине плеч, носки чуть развёрнуты, руки перед собой.", "b": "Присядьте до параллели бёдер с полом (в паузе задержитесь на 1–2 секунды), затем встаньте.", "c": "Спина прямая, пятки на полу, колени по линии носков."}, {"r": "жим ногами", "p": "quads glutes", "s": "hams", "a": "Сядьте в тренажёр, спина и таз прижаты, стопы на платформе на ширине плеч.", "b": "Опустите платформу до угла 90° в коленях, затем выжмите её, не разгибая колени до замка.", "c": "Поясницу и таз не отрывайте от сиденья, колени по линии носков."}, {"r": "болгарские выпады", "p": "quads glutes", "s": "hams abs", "a": "Поставьте заднюю ногу носком на скамью, передняя нога впереди, гантели в руках.", "b": "Опуститесь вниз, сгибая переднюю ногу, затем встаньте.", "c": "Корпус прямой, переднее колено над стопой, работает в основном передняя нога."}, {"r": "выпады назад", "p": "glutes quads", "s": "hams", "a": "Встаньте прямо, гантели в руках (или без веса).", "b": "Отшагните назад и опуститесь, переднее колено над стопой, затем вернитесь, толкаясь передней ногой.", "c": "Корпус прямой, шаг достаточно широкий, в основном работают ягодицы."}, {"r": "шагающие выпады|выпады с гантелями|выпады со штангой|выпады на месте|боковые выпады", "p": "quads glutes", "s": "hams abs", "a": "Встаньте прямо, гантели или штанга (или без веса).", "b": "Шагните вперёд (или в сторону) и опуститесь, пока оба колена не согнутся до 90°, затем вернитесь в исходное положение.", "c": "Корпус прямой, переднее колено не выходит сильно за носок, шаг достаточно широкий."}, {"r": "зашагивания", "p": "quads glutes", "s": "hams calves", "a": "Встаньте перед платформой, гантели в руках.", "b": "Поставьте ногу на платформу и выпрямитесь за счёт этой ноги, затем медленно сойдите вниз.", "c": "Работайте опорной ногой, не отталкивайтесь нижней ногой, корпус прямой."}, {"r": "пистолетик", "p": "quads glutes", "s": "hams abs calves", "a": "Встаньте на одну ногу у опоры, вторая вытянута вперёд.", "b": "Медленно присядьте на опорной ноге, держась за опору при необходимости, затем встаньте.", "c": "Колено по линии носка, пятка на полу. Используйте опору для баланса."}, {"r": "разгибание ног в тренажёре", "p": "quads", "s": "", "a": "Сядьте в тренажёр, валик на голенях, колени на оси вращения.", "b": "Разгибайте ноги до верхней точки, напрягите квадрицепс на секунду, затем плавно опустите.", "c": "Рывков нет, не разгибайте колени до жёсткого замка, таз прижат к сиденью."}, {"r": "сгибание ног лёжа", "p": "hams", "s": "calves", "a": "Лягте на тренажёр, валик над пятками, колени на краю скамьи.", "b": "Сгибайте ноги, подтягивая пятки к ягодицам, затем плавно опустите.", "c": "Таз прижат к скамье, без рывков, вес умеренный."}, {"r": "подъём на носки", "p": "calves", "s": "", "a": "Встаньте на платформу (или сядьте в тренажёр), пятки свисают.", "b": "Поднимитесь на носки максимально высоко, задержитесь, медленно опуститесь до растяжения икр.", "c": "Амплитуда полная, колени слегка согнуты, без рывков."}, {"r": "ягодичный мост|ягодичный мостик|хип-траст|мостик на одной ноге", "p": "glutes", "s": "hams lback quads", "a": "Лягте на спину, стопы на полу близко к ягодицам, при необходимости положите снаряд на таз.", "b": "Поднимите таз вверх до прямой линии плечи–таз–колени, сожмите ягодицы, затем плавно опуститесь.", "c": "Не прогибайте поясницу, колени не расходятся, толкайтесь пятками."}, {"r": "отведение ноги в кроссовере|махи ногой назад", "p": "glutes", "s": "hams lback", "a": "Встаньте лицом к блоку (или на четвереньки), манжета на щиколотке.", "b": "Отведите ногу назад до сжатия ягодицы, затем медленно верните.", "c": "Корпус неподвижен, поясницу не прогибайте."}, {"r": "пожарный гидрант|ракушка|боковые подъёмы ноги|разведение ног в тренажёре", "p": "glutes", "s": "", "a": "Встаньте на четвереньки (или лягте на бок, или сядьте в тренажёр), корпус стабилен.", "b": "Отведите колено или ногу в сторону, напрягая ягодицу, затем плавно вернитесь.", "c": "Таз не разворачивайте, без рывков, амплитуда небольшая."}, {"r": "обратная гиперэкстензия", "p": "glutes hams", "s": "lback", "a": "Лягте животом на скамью, ноги свисают.", "b": "Поднимите ноги до линии корпуса, сжимая ягодицы, затем плавно опустите.", "c": "Движение без рывков, поясницу не перегибайте."}, {"r": "сгибания штанги стоя|сгибания обратным хватом", "p": "biceps", "s": "forearm fdelt", "a": "Встаньте прямо, возьмите штангу хватом на ширине плеч, локти у корпуса.", "b": "Согните руки, поднимая штангу к плечам, затем плавно опустите.", "c": "Локти неподвижны, без раскачки корпусом. Обратный хват (ладони вниз) нагружает предплечья."}, {"r": "сгибания на скамье скотта", "p": "biceps", "s": "forearm", "a": "Сядьте за скамью Скотта, предплечья на подушке, возьмите штангу.", "b": "Согните руки, поднимая штангу к плечам, затем плавно опустите почти до прямых рук.", "c": "Локти прижаты к подушке, без рывков."}, {"r": "концентрированные сгибания", "p": "biceps", "s": "forearm", "a": "Сядьте на скамью, локоть упирается во внутреннюю часть бедра, гантель в руке.", "b": "Согните руку, поднимая гантель к плечу, затем медленно опустите.", "c": "Корпус неподвижен, локоть зафиксирован."}, {"r": "сгибания на нижнем блоке", "p": "biceps", "s": "forearm", "a": "Встаньте лицом к нижнему блоку, возьмитесь за рукоятку, локти у корпуса.", "b": "Согните руки, подтягивая рукоятку к плечам, затем плавно опустите.", "c": "Локти неподвижны, без раскачки."}, {"r": "сгибания на бицепс|сгибания с супинацией|сгибания зоттмана|молотки", "p": "biceps", "s": "forearm", "a": "Сядьте или встаньте с гантелями в опущенных руках, локти прижаты к корпусу.", "b": "Согните руки, поднимая гантели к плечам (с разворотом ладони вверх, или нейтральным хватом в «молотках»), затем плавно опустите.", "c": "Локти неподвижны, корпус не качайте, вес умеренный."}, {"r": "изометрическое сгибание полотенцем", "p": "biceps", "s": "forearm", "a": "Возьмитесь за полотенце обеими руками, наступите на него ногой (или прижмите к опоре).", "b": "Тяните полотенце вверх, сопротивляясь второй ногой или рукой, удерживая напряжение 5–10 секунд.", "c": "Дыхание не задерживайте, локти прижаты к корпусу."}, {"r": "французский жим", "p": "triceps", "s": "chest fdelt", "a": "Лягте на скамью со штангой или гантелями на вытянутых руках над грудью.", "b": "Сгибайте руки, опуская снаряд к голове или лбу, затем разгибайте обратно, не двигая плечи.", "c": "Локти направлены вверх и не расходятся, без рывков."}, {"r": "разгибание гантели из-за головы", "p": "triceps", "s": "", "a": "Сядьте или встаньте, гантель двумя руками над головой.", "b": "Опускайте гантель за голову, сгибая руки, затем разгибайте до прямых рук.", "c": "Локти направлены вверх и не расходятся, корпус неподвижен."}, {"r": "разгибание гантели в наклоне", "p": "triceps", "s": "rdelt", "a": "Наклонитесь, упираясь свободной рукой в скамью, локоть рабочей руки прижат к корпусу.", "b": "Разгибайте руку назад до прямой линии, затем плавно сгибайте.", "c": "Плечо неподвижно, движение только в локте."}, {"r": "разгибания на блоке|разгибания с канатом", "p": "triceps", "s": "", "a": "Встаньте лицом к верхнему блоку, локти прижаты к корпусу.", "b": "Разгибайте руки вниз до прямых, в конце разводя канат в стороны, затем плавно вернитесь.", "c": "Локти неподвижны, корпус слегка наклонён вперёд."}, {"r": "брусья на трицепс", "p": "triceps", "s": "chest fdelt", "a": "Обопритесь на брусья на прямых руках, корпус вертикален.", "b": "Опускайтесь до угла 90° в локтях, затем выжмите себя вверх.", "c": "Корпус держите прямо (так нагрузка уходит на трицепс), локти прижаты к бокам."}, {"r": "жим лёжа узким хватом", "p": "triceps", "s": "chest fdelt", "a": "Лягте на скамью, возьмите штангу хватом на ширине плеч или чуть уже.", "b": "Опустите штангу к низу груди, затем выжмите вверх, не разводя локти.", "c": "Локти прижаты к корпусу, лопатки сведены, запястья ровные."}, {"r": "ролик для пресса", "p": "abs", "s": "lats lback fdelt", "a": "Встаньте на колени, возьмитесь за ролик, руки под плечами.", "b": "Катите ролик вперёд, растягивая корпус, затем втяните живот и вернитесь.", "c": "Не прогибайте поясницу, амплитуда по силе. Новичкам сначала короткий ход."}, {"r": "подъём ног в висе|подъём коленей в висе", "p": "abs", "s": "quads forearm", "a": "Повисните на перекладине, корпус неподвижен.", "b": "Поднимите прямые ноги (или колени) вперёд до уровня таза, затем медленно опустите.", "c": "Без раскачки, поясницу не прогибайте, опускайте под контролем."}, {"r": "подъём ног лёжа|ножницы", "p": "abs", "s": "quads", "a": "Лягте на спину, руки вдоль корпуса или под тазом, поясница прижата.", "b": "Поднимите прямые ноги (или скрещивайте их «ножницами»), затем плавно опустите, не касаясь пола.", "c": "Поясница прижата к полу, движения медленные."}, {"r": "обратные скручивания|складной нож", "p": "abs", "s": "quads", "a": "Лягте на спину, ноги подняты и согнуты.", "b": "Подтяните колени к груди, отрывая таз от пола, затем плавно вернитесь.", "c": "Не раскачивайтесь, нагрузка идёт на низ пресса."}, {"r": "русские скручивания", "p": "abs obl", "s": "", "a": "Сядьте, отклонитесь назад и приподнимите ноги, руки перед грудью (или с гантелью).", "b": "Поворачивайте корпус из стороны в сторону, касаясь пола или гантелью сбоку от бедра.", "c": "Спина прямая, поворачивайте корпус, а не руки."}, {"r": "боковые скручивания|касание пяток|боковая планка", "p": "obl abs", "s": "", "a": "Лягте на спину (или встаньте в боковую планку), корпус зафиксирован.", "b": "Тянитесь рукой к пятке (или поднимайте таз вверх), напрягая косые мышцы, затем вернитесь.", "c": "Без рывков, амплитуда небольшая, шею не тяните руками."}, {"r": "дровосек|скручивания в блоке", "p": "abs", "s": "obl", "a": "Встаньте (или встаньте на колени) лицом к блоку, канат у головы (или груди).", "b": "Скручивайте корпус вниз, сгибая позвоночник, напрягая пресс, затем плавно вернитесь.", "c": "Тяните прессом, а не руками, таз неподвижен."}, {"r": "скалолаз", "p": "abs quads", "s": "fdelt", "a": "Примите упор лёжа на прямых руках, корпус прямой.", "b": "Поочерёдно подтягивайте колени к груди в быстром темпе.", "c": "Таз не задирайте, плечи над кистями, дыхание ровное."}, {"r": "мёртвый жук", "p": "abs", "s": "", "a": "Лягте на спину, руки вверх, ноги согнуты в коленях под 90°.", "b": "Опускайте противоположные руку и ногу к полу, затем возвращайте, поясница прижата.", "c": "Поясница прижата к полу, движения медленные."}, {"r": "велосипед", "p": "abs obl", "s": "quads", "a": "Лягте на спину, руки за головой, ноги подняты.", "b": "Поочерёдно тяните колено к противоположному локтю, как при езде на велосипеде.", "c": "Поворачивайте корпус, а не шею, поясница прижата."}, {"r": "скручивания на пресс|скручивания на наклонной|подъём корпуса", "p": "abs", "s": "obl", "a": "Лягте на спину, колени согнуты, руки у висков или на груди.", "b": "Оторвите лопатки от пола, скручивая корпус к коленям, на пике сожмите пресс, затем плавно опуститесь.", "c": "Шею не тяните руками, поясница прижата, движение медленное."}].map(x => ({...x, re:new RegExp(x.r)}));
const RG = {chest:'Грудь', fdelt:'Передние дельты', sdelt:'Средние дельты', rdelt:'Задние дельты', biceps:'Бицепс', triceps:'Трицепс', forearm:'Предплечья', abs:'Пресс', obl:'Косые мышцы', quads:'Квадрицепс', hams:'Бицепс бедра', glutes:'Ягодицы', calves:'Икры', lats:'Широчайшие', traps:'Трапеции', mid:'Середина спины', lback:'Поясница'};
const TXF = {chest:['chest', 'fdelt triceps'], back:['lats mid', 'biceps rdelt'], shoulders:['fdelt sdelt rdelt', 'traps triceps'], arms:['biceps triceps', 'forearm'], legs:['quads glutes', 'hams calves'], glutes:['glutes', 'hams lback'], abs:['abs', 'obl']};
function techOf(l) { const n = l.n.toLowerCase(), x = TX.find(z => z.re.test(n)); if (x) return x; const f = TXF[l.m] || ['', '']; return {p:f[0], s:f[1], a:'Займите устойчивое исходное положение, корпус прямой, снаряд под контролем.', b:'Выполняйте движение плавно, без рывков, на выдохе в усилии, возвращайтесь медленно.', c:'Следите за техникой и берите вес, при котором она не нарушается.'}; }
const DOSE_KEY = 'sh_dose_v1';
function doseMap() { try { return JSON.parse(localStorage.getItem(DOSE_KEY) || '{}') || {}; } catch (e) { return {}; } }
function doseGet(n) { const x = doseMap()[n]; if (!x) return null; const s = Math.round(num(x.sets)), r = Math.round(num(x.reps)), w = Math.round(num(x.w)); return s >= 1 && r >= 1 ? {sets:Math.min(99, s), reps:Math.min(999, r), w:Math.min(999, Math.max(0, w)), src:'last'} : null; }
function doseSave(n, sets, reps, w) { try { const m = doseMap(); m[n] = {sets:Math.round(num(sets)), reps:Math.round(num(reps)), w:Math.round(num(w))}; localStorage.setItem(DOSE_KEY, JSON.stringify(m)); } catch (e) {} }
function doseSaveEx(ex) { try { const z = ex.sets.find(q => q.type !== 'w') || ex.sets[0]; if (z) doseSave(ex.name, ex.sets.filter(q => q.type !== 'w').length || ex.sets.length, z.reps, z.weight); } catch (e) {} }
function autoDose(l) {
  const sv = doseGet(l.n); if (sv) return sv;
  let pf = {}, sp = {}; try { pf = S.profile || {}; sp = (S.sports && S.sports.profile) || {}; } catch (e) {}
  const age = num(pf.age), kg = num(pf.w), fem = pf.sex === 'f', lvl = sp.level, strength = sp.goal === 'strength', lose = pf.goal === 'lose', lim = sp.restrictions === 'yes', mins = num(sp.minutes);
  const lf = lvl === 'beginner' ? 0.65 : lvl === 'experienced' ? 1.2 : 1;
  const af = age >= 40 ? Math.max(0.6, 1 - (age - 40) * 0.008) : 1;
  const bf = kg >= 40 && kg <= 250 ? Math.pow(kg / 75, 0.75) : 1;
  const sf = fem ? 0.65 : 1;
  const nm = l.n.toLowerCase(), comp = l.e === 'bar' || /присед|жим ногами|тяга|жим/.test(nm);
  let sets = lvl === 'experienced' ? (comp ? 4 : 3) : lvl === 'beginner' ? (comp ? 3 : 2) : 3;
  if (mins > 0 && mins <= 30) sets--; if (lim) sets--; if (age >= 60) sets--;
  sets = Math.min(5, Math.max(2, sets));
  let reps = l.r;
  if (l.e === 'bw') reps = Math.round(l.r * lf * af * (fem ? 0.85 : 1));
  else if (strength && comp) reps = l.e === 'bar' ? 5 : 8;
  else if (lose && !comp && l.m !== 'abs') reps = l.r + 2;
  reps = Math.min(999, Math.max(l.e === 'bw' ? 3 : 1, reps));
  let w = 0;
  if (l.w > 0) { w = l.w * bf * sf * lf * af * (lim ? 0.85 : 1) * (strength && comp && l.e === 'bar' ? 1.15 : 1); w = Math.min(999, Math.max(1, Math.round(w))); }
  return {sets, reps, w, src:'profile'};
}
function doseRow(c) {
  let hint = '';
  if (c.src === 'last') hint = 'Подставлены ваши последние значения';
  else { try { if (S.profile && (num(S.profile.age) || num(S.profile.w))) hint = 'Стартовые значения подобраны по вашей анкете'; } catch (e) {} }
  const bt = (k, d, s) => `<button class="sh-sq sm" data-act="cfgs" data-k="${k}" data-d="${d}" aria-label="${d > 0 ? 'Больше' : 'Меньше'}" style="width:22px;height:28px;min-height:0;border-radius:8px;font-size:15px;line-height:1;flex:none;margin:0;padding:0">${s}</button>`;
  const g = (k, lab) => `<div style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px"><span class="sh-lbl" style="font-size:9px;letter-spacing:.02em;white-space:nowrap;line-height:1.1">${lab}</span><span style="display:flex;align-items:center;gap:3px;width:100%">${bt(k, -1, '−')}<input data-cfgin data-k="${k}" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" value="${c[k]}" aria-label="${lab}" style="flex:1;min-width:0;width:100%;height:28px;padding:0;text-align:center;font-size:14px;font-weight:800;border-radius:8px">${bt(k, 1, '+')}</span></div>`;
  return `<div style="margin:0 0 12px"><div style="display:flex;gap:14px">${g('sets', 'Подходы')}${g('reps', 'Повторения')}${g('w', 'Вес, кг')}</div>${hint ? `<div class="sh-mu" style="font-size:10px;text-align:center;margin-top:4px">${hint}</div>` : ''}</div>`;
}
function exBodySvg(p, s) {
  const P = (p || '').split(' ').filter(Boolean), S = (s || '').split(' ').filter(Boolean);
  const fl = k => P.includes(k) ? '#b8ff2c' : S.includes(k) ? '#38e8ff' : 'rgba(255,255,255,.09)', op = k => P.includes(k) || S.includes(k) ? ' opacity=".92"' : '';
  const e = (k, cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fl(k)}"${op(k)}/>`, rc = (k, x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fl(k)}"${op(k)}/>`;
  const base = '<g fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.22)" stroke-width="1"><circle cx="55" cy="15" r="11"/><rect x="50" y="25" width="10" height="8" rx="3"/><path d="M30 38Q55 31 80 38L76 112Q55 118 34 112Z"/><rect x="15" y="40" width="13" height="44" rx="6"/><rect x="13" y="86" width="12" height="40" rx="6"/><rect x="82" y="40" width="13" height="44" rx="6"/><rect x="85" y="86" width="12" height="40" rx="6"/><rect x="33" y="114" width="20" height="58" rx="9"/><rect x="57" y="114" width="20" height="58" rx="9"/><rect x="34" y="172" width="17" height="44" rx="8"/><rect x="59" y="172" width="17" height="44" rx="8"/></g>';
  const front = base + e('chest', 43, 56, 12, 9) + e('chest', 67, 56, 12, 9) + e('fdelt', 29, 46, 6, 8) + e('fdelt', 81, 46, 6, 8) + e('sdelt', 21, 46, 4.5, 8) + e('sdelt', 89, 46, 4.5, 8) + e('biceps', 21.5, 64, 5, 12) + e('biceps', 88.5, 64, 5, 12) + e('forearm', 19, 104, 4.5, 15) + e('forearm', 91, 104, 4.5, 15) + rc('abs', 46, 68, 18, 38, 6) + e('obl', 39, 88, 5, 14) + e('obl', 71, 88, 5, 14) + e('quads', 43, 143, 10, 27) + e('quads', 67, 143, 10, 27) + e('calves', 42.5, 194, 6.5, 17) + e('calves', 67.5, 194, 6.5, 17);
  const back = base + `<polygon points="38,39 55,31 72,39 64,58 46,58" fill="${fl('traps')}"${op('traps')}/>` + e('rdelt', 28, 46, 6, 8) + e('rdelt', 82, 46, 6, 8) + e('lats', 42, 80, 9, 16) + e('lats', 68, 80, 9, 16) + rc('mid', 48, 58, 14, 26, 4) + e('triceps', 21.5, 64, 5, 12) + e('triceps', 88.5, 64, 5, 12) + e('forearm', 19, 104, 4.5, 15) + e('forearm', 91, 104, 4.5, 15) + rc('lback', 45, 90, 20, 20, 5) + e('glutes', 43, 124, 10, 10) + e('glutes', 67, 124, 10, 10) + e('hams', 43, 152, 9, 21) + e('hams', 67, 152, 9, 21) + e('calves', 42.5, 194, 6.5, 17) + e('calves', 67.5, 194, 6.5, 17);
  return `<svg viewBox="0 0 230 232" style="width:100%;max-height:240px;display:block" role="img" aria-label="Схема мышц"><g>${front}</g><g transform="translate(120 0)">${back}</g><text x="55" y="229" text-anchor="middle" font-size="9" fill="#8b959c">спереди</text><text x="175" y="229" text-anchor="middle" font-size="9" fill="#8b959c">сзади</text></svg>`;
}
function exInfo(l, c, on) {
  const x = techOf(l), P = (x.p || '').split(' ').filter(Boolean), S = (x.s || '').split(' ').filter(Boolean), eq = ({bar:'Штанга', db:'Гантели', cable:'Блок / тренажёр', bw:'Свой вес'})[l.e] || '';
  const chips = (arr, col) => arr.map(k => `<span class="sh-chip" style="border-color:${col};color:${col};padding:3px 8px;font-size:12px">${RG[k]}</span>`).join('');
  const tech = `<div class="sh-row sh-sb" style="margin:12px 0 6px"><span class="sh-lbl">Техника выполнения</span>${ytBtn(l.n)}</div><div class="sh-dset" style="margin-bottom:12px"><b>Исходное положение</b><p style="margin:2px 0 10px;font-size:14px;line-height:1.45">${x.a}</p><b>Выполнение</b><p style="margin:2px 0 10px;font-size:14px;line-height:1.45">${x.b}</p><b>Важно</b><p style="margin:2px 0 0;font-size:14px;line-height:1.45">${x.c}</p></div>`;
  const fig = `<div class="sh-card" style="margin:0 0 12px;padding:10px"><div class="sh-row sh-sb" style="margin-bottom:4px"><span class="sh-chip" style="padding:3px 9px;font-size:12px">${eq}</span><span class="sh-mu" style="font-size:12px">темп ${l.tempo}</span></div>${exBodySvg(x.p, x.s)}<div class="sh-row sh-wrap" style="gap:6px;margin-top:8px">${chips(P, '#b8ff2c')}${chips(S, '#38e8ff')}</div><div class="sh-mu" style="font-size:11px;margin-top:6px"><span style="color:#b8ff2c">●</span> основная нагрузка &nbsp; <span style="color:#38e8ff">●</span> помогают</div></div>`;
  return tech + fig;
}
function repDesc(x) { return (x.every === 'wd' ? 'по ' + x.wd.slice().sort().map(i => WD[i]).join(', ') : ({1:'каждый день', 2:'через день', 7:'раз в неделю', 14:'раз в 2 недели'}[x.every] || 'каждые ' + x.every + ' дня')) + (x.len ? ', ' + x.len + ' нед.' : ', без конца'); }
function exCards(list, a, openI) {
  const st = (i, k, lab, val, ph) => `<div class="sh-row sh-sb" style="margin-top:10px"><span class="sh-lbl">${lab}</span><span class="sh-row" style="gap:8px"><button class="sh-sq sm" data-act="${a.st}" data-i="${i}" data-k="${k}" data-d="-1">−</button><input data-exin="${a.st}" data-i="${i}" data-k="${k}" type="text" inputmode="${k === 'w' ? 'decimal' : 'numeric'}" maxlength="${k === 'sets' ? 2 : 5}" autocomplete="off" value="${val}" placeholder="${ph || ''}" aria-label="${lab}" style="${EXIN_STY};width:70px"><button class="sh-sq sm" data-act="${a.st}" data-i="${i}" data-k="${k}" data-d="1">+</button></span></div>`;
  return list.map((e, i) => {
    const m = e.muscles[0], n = e.sets.length, r = e.sets[0] ? e.sets[0].reps : 0, w = e.sets[0] ? num(e.sets[0].weight) : 0, open = openI === i, ik = a.ed + '|' + i + '|' + e.name;
    return `<div class="sh-dx" style="border-left:4px solid ${gc(m)};position:relative"><div class="sh-row sh-sb" style="gap:8px"><div style="min-width:0;flex:1"><div class="sh-h" style="font-size:16px">${esc(e.name)}</div><div class="sh-mu">${gtxt(m)} · ${n} × ${r}${w ? ' · ' + w + ' кг' : ''}</div></div><span class="sh-row" style="gap:6px;flex:none">${infoBtn(ik)}<button class="sh-chip${open ? ' on' : ''}" data-act="${a.ed}" data-i="${i}" title="Изменить" aria-label="Изменить" style="line-height:0;padding:7px 9px">${XI_PEN}</button><button class="sh-chip" data-act="${a.del}" data-i="${i}" title="Удалить" aria-label="Удалить" style="line-height:0;padding:7px 9px;color:var(--red);border-color:rgba(255,90,95,.4)">${XI_TRASH}</button></span></div>${infoPanel(e.name, m, ik)}${open ? `<div style="margin-top:4px">${st(i, 'sets', 'Подходы', n)}${st(i, 'reps', 'Повторения', r)}${st(i, 'w', 'Вес, кг', w || '', 'свой вес')}</div>` : ''}</div>`;
  }).join('');
}
function exAdjust(ex, k, dl) {
  if (k === 'sets') { if (dl > 0) { const l = ex.sets[ex.sets.length - 1]; ex.sets.push(Object.assign({}, l, {id:uid('s'), done:false})); } else if (ex.sets.length > 1) ex.sets.pop(); }
  else if (k === 'reps') ex.sets.forEach(z => { z.reps = Math.min(999, Math.max(1, num(z.reps) + dl)); });
  else ex.sets.forEach(z => { z.weight = Math.min(999, Math.max(0, Math.round(num(z.weight)) + dl)); });
}
function xSelEx(l, sets, reps, w) { const d = autoDose(l); sets = sets || d.sets; reps = reps || d.reps; if (w === undefined) w = d.w; const ex = newEx(l.n, [l.m], l); ex.sets = Array.from({length:sets}, () => ({id:uid('s'), type:'n', weight:w, reps:reps, rir:2, done:false})); return ex; }
const setEst = z => z.type === 'w' ? 85000 : (Math.round(num(z.reps) * 3.5) + 5) * 1000;
function markSet(ex, z) { z.done = true; if (!z.sec) { z.sec = setEst(z); ex.tsec = (ex.tsec || 0) + z.sec; } }
function unmarkSet(ex, z) { z.done = false; if (z.sec) { ex.tsec = Math.max(0, (ex.tsec || 0) - z.sec); z.sec = 0; } }
function extraSet(ex) { const src = [...ex.sets].reverse().find(q => q.type !== 'w') || ex.sets[ex.sets.length - 1] || {weight:0, reps:10, rir:2}; const z = {id:uid('s'), type:src.type === 'w' ? 'n' : (src.type || 'n'), weight:src.weight, reps:src.reps, rir:src.rir, done:false}; ex.sets.push(z); return z; }
function stopEx(ss, ex) {
  const lap = Math.max(0, Date.now() - ex.tsince); ex.tsince = null; ex.tsec = (ex.tsec || 0) + lap;
  let z = ex.sets.find(q => !q.done);
  if (!z) z = extraSet(ex);
  z.done = true; z.sec = lap; return ex.sets.indexOf(z);
}
function restStop(ss) { const r = ss.rest; if (r && r.since) { const lap = Math.min(Date.now() - r.since, REST_MAX); r.acc += lap; r.last = lap; r.stopAt = Date.now(); r.since = null; (r.laps = r.laps || []).push({e:r.ctx ? r.ctx.e : -1, s:r.ctx ? r.ctx.s : -1, ms:lap}); r.ctx = null; } }
function restGo(ss, e, s) { const r = ss.rest = ss.rest || {acc:0, since:null, n:0, laps:[]}; if (!r.since) { r.since = Date.now(); r.n = (r.n || 0) + 1; r.stopAt = null; r.ctx = e === undefined ? null : {e, s}; } }
function anaHtml(ss) {
  const r = ss.rest || {acc:0, n:0, laps:[]}, laps = r.laps || [], sum = (e, s) => laps.filter(l => l.e === e && l.s === s).reduce((a, l) => a + l.ms, 0);
  const line = (a, b, c) => `<div class="sh-row sh-sb" style="font-size:13px;padding:2px 0;${c || ''}"><span>${a}</span><b style="font-variant-numeric:tabular-nums">${b}</b></div>`;
  let h = `<div class="sh-dsw" style="margin-bottom:10px">` + line('Время тренировки', fmtT(dashMs(ss)), 'color:#b8ff2c;font-size:14px') + line('Отдых всего · перерывов: ' + (r.n || 0), fmtT(r.acc), 'color:#ff9f43;font-size:14px');
  ss.exercises.forEach((e, i) => {
    const ds = e.sets.map((z, j) => ({z, j})).filter(x => x.z.done); if (!ds.length && !exMs(e)) return;
    h += `<div style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,.08)">` + line('<b>' + esc(e.name) + '</b>', fmtT(exMs(e)));
    let k = 0;
    e.sets.forEach((z, j) => { if (z.type !== 'w') k++; if (!z.done) return; h += line((z.type === 'w' ? 'Разминка' : 'Подход ' + k), z.sec ? fmtT(z.sec) : '—', 'color:#cfd6da;padding-left:8px'); const rr = sum(i, j); if (rr) h += line('отдых после', fmtT(rr), 'color:#ff9f43;padding-left:20px;font-size:12px'); });
    h += `</div>`;
  });
  const other = laps.filter(l => l.e < 0).reduce((a, l) => a + l.ms, 0); if (other) h += line('Прочие перерывы', fmtT(other), 'color:#ff9f43;margin-top:8px');
  return h + `</div>`;
}
function xTog(wid, ei) {
  const w = hub().workouts.find(x => x.id === wid); if (!w) return;
  if (selDay() > todayS()) { ui.modal = 'futnote'; paint(true); return; }
  const base = dSess(w) || snapSess(w), eb = base && base.exercises[ei];
  if (eb && !eb.tsince && base.saved && !ui.addOk) { ui.confirmAdd = {a:'xtog', id:wid, e:ei, s:0}; ui.modal = 'addmore'; paint(true); return; }
  const ss = dashSess(w); if (!ss) return; const ex = ss.exercises[ei]; if (!ex) return;
  if (ex.tsince) { const si = stopEx(ss, ex); restGo(ss, ei, si); }
  else { ss.exercises.forEach(o => { if (o !== ex && o.tsince) stopEx(ss, o); }); restStop(ss); ex.tsince = Date.now(); }
  ss.saved = false; saveSess(); paint(true);
  try { navigator.vibrate && navigator.vibrate(ex.tsince ? 12 : [12, 40, 12]); } catch (e) {}
}
function pvScroll(ev) {
  if (!root) return; const top = root.querySelector('[data-pvtop]'), bot = root.querySelector('[data-pvbot]'); if (!top || !bot) return;
  const sc = ev && ev.target && ev.target.nodeType === 1 && ev.target !== document.documentElement ? ev.target : null, edge = sc ? sc.getBoundingClientRect().top : 0;
  const hide = top.getBoundingClientRect().bottom < edge + 4; ui.pvStick = hide; bot.style.display = hide ? 'block' : 'none';
}
function cfgFocusIn(ev) { const el = ev.target; if (el && el.matches && (el.matches('[data-cfgin]') || el.matches('[data-exin]'))) setTimeout(() => { try { el.select(); } catch (e) {} }, 0); }
function cfgFocusOut(ev) { const el = ev.target; if (!el || !el.matches || !el.matches('[data-cfgin]') || !ui.cfg) return; const k = el.dataset.k; if (el.value === '') ui.cfg[k] = k === 'w' ? 0 : 1; el.value = String(ui.cfg[k]); }
function cfgKey(ev) { const el = ev.target; if (ev.key === 'Enter' && el && el.matches && el.matches('[data-cfgin]')) el.blur(); }
const dSess = w => sess && sess.dash && w && sess.workoutId === w.id && sess.date === todayS() ? sess : null;
function snapRec(w) { return w ? (hub().sessions.find(x => x.date === todayS() && x.workoutId === w.id && x.snap) || null) : null; }
function snapSess(w) { const r = snapRec(w); return r ? {id:r.id, workoutId:r.workoutId, title:r.title, date:r.date, startedAt:r.startedAt, exercises:r.snap, dash:true, saved:true, asked:true, review:r.review || null, tm:{acc:r.snap.some(e => e.tsec) ? 0 : (r.minutes || 0) * 6e4, since:null}, rest:r.rest ? {acc:r.rest.ms || 0, since:null, n:r.rest.n || 0, laps:r.rest.laps || []} : null} : null; }
function dashSess(w) {
  if (!w) return null; const cur = dSess(w); if (cur) return cur;
  if (sess && !sess.dash && sessSets(sess) > 0 && !confirm('Начатая ранее тренировка будет заменена. Продолжить?')) return null;
  if (sess && sess.dash && !sess.saved && sessSets(sess) > 0 && !confirm('Отметки по другой тренировке не сохранены и будут сброшены. Продолжить?')) return null;
  const sn = snapSess(w);
  if (sn) { sess = Object.assign({}, sn, {restEnd:null, restTotal:0, ai:null, exercises:JSON.parse(JSON.stringify(sn.exercises)), estMin:Math.round(w.exercises.reduce((a, e) => a + e.sets.length * (e.restSec + 40), 0) / 60)}); saveSess(); return sess; }
  const h = hub(), ex = JSON.parse(JSON.stringify(w.exercises)).map(e => { const pv = prevSets(h, e.name); e.sets.forEach(z => { z.done = false; z.id = uid('s'); }); e.oneRm = prs(h)[e.name] || 0; if (pv && pv.length) { e.sets.filter(z => z.type !== 'w').forEach((z, i) => { const p = pv[Math.min(i, pv.length - 1)]; if (num(p.weight) > 0) z.weight = p.weight; }); } return e; });
  const est = Math.round(w.exercises.reduce((a, e) => a + e.sets.length * (e.restSec + 40), 0) / 60);
  sess = {id:uid('ss'), workoutId:w.id, title:w.title, date:todayS(), startedAt:Date.now(), restEnd:null, restTotal:0, ai:null, exercises:ex, dash:true, tm:{acc:0, since:null}, estMin:est};
  saveSess(); return sess;
}
function dashList(w) {
  const ss = dSess(w), ss0 = ss || snapSess(w), exs = ss0 ? ss0.exercises : w.exercises, tm = ss0 && ss0.tm, used = tm && (tm.acc > 0 || tm.since), tmMs = tm ? tm.acc + (tm.since ? Date.now() - tm.since : 0) : 0;
  const rs = ss0 && ss0.rest, restOn = !!(rs && rs.since), exRun = !!(ss0 && ss0.exercises.some(x => x.tsince)), totMs = ss0 ? dashMs(ss0) : 0, rbd = restBadge(rs), tmShow = !!(ui.exTm && ui.exTm[w.id]);
  const chipBase = 'display:inline-flex;align-items:center;gap:6px;padding:6px 10px;transition:all .2s;font-variant-numeric:tabular-nums;';
  const actR = 'border-color:#ff9f43;color:#ff9f43;background:rgba(255,159,67,.12);box-shadow:0 0 12px rgba(255,159,67,.35);', actT = 'border-color:#b8ff2c;color:#b8ff2c;background:rgba(184,255,44,.12);box-shadow:0 0 12px rgba(184,255,44,.35);';
  let sw = `<div class="sh-row sh-sb" style="margin:12px 0 8px;gap:8px"><span class="sh-lbl">Упражнения</span><span class="sh-row" style="gap:8px;flex:none"><button class="sh-chip" data-act="rtog" data-id="${w.id}" title="Таймер перерывов (максимум 30 минут)" aria-label="Таймер перерывов" style="${chipBase}${restOn ? actR : ''}">${XI_REST}<span data-xw="${w.id}" data-rt="1">${fmtT(restShow(rs))}</span>${rbd ? `<b data-xw="${w.id}" data-rb="1" style="min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:${restOn ? '#ff9f43' : 'rgba(255,255,255,.18)'};color:${restOn ? '#06130f' : 'inherit'};font-size:11px;display:inline-flex;align-items:center;justify-content:center">${rbd}</b>` : ''}</button><button class="sh-chip${tmShow ? ' on' : ''}" data-act="ttog" data-id="${w.id}" title="${tmShow ? 'Скрыть таймеры упражнений' : 'Показать таймеры упражнений'}" aria-pressed="${tmShow ? 'true' : 'false'}" style="${chipBase}${exRun || tmShow ? actT : ''}">${swIco}<span data-xw="${w.id}" data-tt="1">${fmtT(totMs)}</span></button></span></div>`;
  if (ui.ana === w.id && ss0 && ss0.saved) sw += anaHtml(ss0);
  const rows = exs.map((e, i) => {
    const ns = e.sets.filter(z => z.type !== 'w'), r = ns[0] ? ns[0].reps : 0, wt = ns[0] ? num(ns[0].weight) : 0, done = e.sets.length > 0 && e.sets.every(z => z.done), open = ui.dopen === i && !!ss;
    const run = !!e.tsince, lap = run ? Date.now() - e.tsince : 0, doneN = e.sets.filter(z => z.done).length, nextN = Math.min(e.sets.length, doneN + 1), allSets = e.sets.length > 0 && doneN === e.sets.length;
    const xt0 = `<div data-act="xtog" data-id="${w.id}" data-e="${i}" data-swx="1" style="display:flex;align-items:center;gap:8px;margin:6px 0 0;padding:4px 10px 4px 5px;border-radius:12px;border:1px solid ${run ? '#b8ff2c' : 'rgba(56,232,255,.35)'};background:${run ? 'linear-gradient(100deg,rgba(184,255,44,.2),rgba(184,255,44,.05))' : 'linear-gradient(100deg,rgba(56,232,255,.12),rgba(56,232,255,.03))'};box-shadow:${run ? '0 0 12px rgba(184,255,44,.3)' : 'none'};cursor:pointer;touch-action:pan-y;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none"><span style="flex:none;width:28px;height:28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:${run ? '#b8ff2c' : 'rgba(56,232,255,.18)'};color:${run ? '#06130f' : '#38e8ff'}">${run ? XI_PAUSE : XI_PLAY}</span><div style="flex:1;min-width:0;display:flex;align-items:baseline;justify-content:center;gap:8px;white-space:nowrap"><b data-xw="${w.id}" data-xl="${i}" style="font-size:18px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.2;${run ? 'color:#b8ff2c' : ''}">${fmtT(lap)}</b><span class="sh-mu" style="font-size:11px">${allSets ? 'доп. подход ' + (e.sets.length + 1) : 'подход ' + nextN + '/' + e.sets.length}</span></div><div style="flex:none;display:flex;align-items:baseline;gap:4px"><span class="sh-mu" style="font-size:11px">Σ</span><b data-xw="${w.id}" data-xe="${i}" style="font-size:14px;font-variant-numeric:tabular-nums">${fmtT(exMs(e))}</b></div></div>`;
    const xt = (tmShow || run) ? xt0 : '';
    let menu = '';
    if (open) {
      let k = 0;
      const st = (j, key, val) => `<span class="sh-row" style="gap:4px"><button class="sh-sq sm" data-act="dset" data-id="${w.id}" data-e="${i}" data-s="${j}" data-k="${key}" data-d="-1">−</button><span style="display:inline-flex;align-items:center;gap:2px"><input data-exin="d" data-id="${w.id}" data-e="${i}" data-s="${j}" data-k="${key}" type="text" inputmode="${key === 'w' ? 'decimal' : 'numeric'}" maxlength="5" autocomplete="off" value="${String(val).replace(/[^0-9.]/g, '')}" placeholder="${key === 'w' ? 'вес' : '0'}" aria-label="${key === 'w' ? 'Вес, кг' : 'Повторения'}" style="${EXIN_STY};width:48px"><i style="font-size:11px;opacity:.7;font-style:normal">${key === 'w' ? 'кг' : 'пов.'}</i></span><button class="sh-sq sm" data-act="dset" data-id="${w.id}" data-e="${i}" data-s="${j}" data-k="${key}" data-d="1">+</button></span>`;
      menu = `<div class="sh-dmenu">` + e.sets.map((z, j) => { if (z.type !== 'w') k++; return `<div class="sh-dset"><div class="sh-row sh-sb"><span class="sh-lbl" style="margin:0">${(z.type === 'w' ? 'Разминка' : 'Подход ' + k) + (z.sec ? ' · ' + fmtT(z.sec) : '')}</span><button class="sh-dchk sm${z.done ? ' on' : ''}" data-act="dtog" data-id="${w.id}" data-e="${i}" data-s="${j}" aria-label="Подход выполнен">${z.done ? chkI(16) : ''}</button></div><div class="sh-row sh-sb" style="margin-top:6px">${st(j, 'w', num(z.weight) ? num(z.weight) + ' кг' : 'вес')}${st(j, 'r', Math.round(num(z.reps)) + ' пов.')}</div></div>`; }).join('') + `<div style="display:flex;justify-content:center;margin:8px 0 2px"><button data-act="dsadd" data-id="${w.id}" data-e="${i}" title="Добавить подход" aria-label="Добавить подход" style="width:34px;height:34px;border-radius:50%;border:1.5px dashed rgba(184,255,44,.55);color:var(--lime);background:rgba(184,255,44,.08);display:inline-flex;align-items:center;justify-content:center;padding:0"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button></div></div>`;
    }
    return `<div class="sh-dxw" data-dxw="${w.id}" data-dxi="${i}" style="display:flex;align-items:flex-start;gap:8px"><div class="sh-dx${done ? ' ok' : ''}" style="flex:1;min-width:0;border-left:4px solid ${gc(e.muscles[0])};position:relative"><div class="sh-row sh-sb sh-dhead" data-act="dopen" data-swk="d|${w.id}|${i}" data-id="${w.id}" data-e="${i}" style="gap:8px;cursor:pointer;${SWSTY}"><div style="min-width:0;flex:1"><div class="sh-h" style="font-size:16px">${esc(e.name)}</div><div class="sh-mu">${gtxt(e.muscles[0])} · ${ns.length} × ${r}${wt ? ' · ' + wt + ' кг' : ''}</div></div><span class="sh-row" style="gap:6px;flex:none">${infoBtn('d|' + w.id + '|' + i)}<button class="sh-dchk${done ? ' on' : ''}" data-act="dchk" data-id="${w.id}" data-e="${i}" aria-label="Упражнение выполнено" style="display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;${doneN && !done ? 'color:#cfd6da' : ''}">${doneN || ''}</button></span></div>${xt}${infoPanel(e.name, e.muscles[0], 'd|' + w.id + '|' + i)}${menu}</div>${swActD('d|' + w.id + '|' + i)}</div>`;
  }).join('');
  return sw + rows;
}
const allDone = ss => ss.exercises.length > 0 && ss.exercises.every(e => e.sets.length && e.sets.every(z => z.done));
function dashBtn(w) {
  const ss = dSess(w) || snapSess(w), n = ss ? ss.exercises.filter(exOk).length : 0, dn = ss ? sessSets(ss) : 0, all = !!ss && allDone(ss), on = !!ss && (ss.saved || dn > 0), lab = ss && ss.saved ? 'Тренировка завершена ✓' : 'Завершить тренировку';
  const ai = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.8L18.6 9.6l-4.8 1.8L12 16.2l-1.8-4.8-4.8-1.8 4.8-1.8L12 3Z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/></svg>';
  return `<p class="sh-mu" style="margin:10px 0 8px">Выполнено упражнений: ${n} из ${w.exercises.length}${ss && ss.saved ? ' · сохранено' : ''}</p><div class="sh-row" style="gap:8px"><button class="sh-btn big${on ? '' : ' ghost'}" style="flex:1;margin:0" data-act="dfin" data-id="${w.id}">${lab}</button><button class="sh-sq sh-aibtn${ss && ss.review ? ' on' : ''}" data-act="rai" data-id="${w.id}" title="Разбор тренировки от ИИ" aria-label="Разбор тренировки от ИИ" style="width:56px;height:56px;flex:none;border-radius:16px;color:var(--lime)">${ai}</button><button class="sh-sq" data-act="wshare" data-id="${w.id}" title="Поделиться тренировкой с другом" aria-label="Поделиться тренировкой с другом" style="width:56px;height:56px;flex:none;border-radius:16px;color:#7db8ff;display:inline-flex;align-items:center;justify-content:center;padding:0">${SH_ICON}</button></div>`;
}
function maybeAsk() {
  return;
  if (!sess || !sess.dash) return;
  if (!allDone(sess)) { sess.asked = false; saveSess(); return; }
  if (sess.asked) return; sess.asked = true; saveSess();
  setTimeout(() => { if (sess && sess.dash && allDone(sess)) openResult(); }, 60);
}
function estDone(ss) { const sec = ss.exercises.reduce((a, e) => { const ws = e.sets.filter(z => z.done && z.type !== 'w'), wm = e.sets.filter(z => z.done && z.type === 'w').length; if (!ws.length && !wm) return a; const n = ws.length || 1, r = ws[0] ? num(ws[0].reps) : 10; return a + 50 + wm * 85 + n * (Math.round(r * 3.5) + 5) + Math.max(0, n - 1) * (e.restSec || 60); }, 0); return Math.max(1, Math.round(sec / 60)); }
function dashMin() { const ms = swMs(); return ms >= 30000 ? Math.max(1, Math.round(ms / 6e4)) : estDone(sess); }

function wProg(ss) {
  const h = hub(), out = [];
  for (const e of ss.exercises) {
    const ws = e.sets.filter(z => z.done && z.type !== 'w'); if (!ws.length) continue;
    const m = (arr) => ({top:Math.max(0, ...arr.map(z => num(z.weight))), reps:arr.reduce((a, z) => a + num(z.reps), 0), maxReps:Math.max(0, ...arr.map(z => num(z.reps))), ton:arr.reduce((a, z) => a + num(z.weight) * num(z.reps), 0), e1:Math.max(0, ...arr.map(z => e1rm(num(z.weight), num(z.reps))))});
    const t = m(ws); let prev = null, hist = {top:0, maxReps:0, e1:0}, seen = false;
    for (let i = h.sessions.length - 1; i >= 0; i--) { const sx = h.sessions[i]; if (sx.id === ss.id) continue; const ex = sx.exercises.find(z => z.name === e.name); if (!ex) continue; const sets = ex.sets.filter(z => z.type !== 'w'); if (!sets.length) continue; const pm = m(sets); seen = true; if (!prev) prev = Object.assign({date:sx.date}, pm); hist.top = Math.max(hist.top, pm.top); hist.maxReps = Math.max(hist.maxReps, pm.maxReps); hist.e1 = Math.max(hist.e1, pm.e1); }
    const bw = t.top <= 0, metric = x => bw ? x.reps : x.ton, pr = seen && (bw ? t.maxReps > hist.maxReps : (t.e1 > hist.e1 + 0.01 || t.top > hist.top));
    out.push({name:e.name, group:e.muscles[0], sets:ws.length, t, prev, bw, pr, first:!seen, val:metric(t), pval:prev ? metric(prev) : 0, delta:prev && metric(prev) > 0 ? Math.round((metric(t) / metric(prev) - 1) * 100) : null});
  }
  return out;
}
function progHtml(list) {
  if (!list.length) return '';
  return '<div class="sh-lbl" style="margin:14px 0 6px">Прогресс и рекорды</div>' + list.map(p => {
    const mx = Math.max(p.val, p.pval, 1), unit = p.bw ? 'повт.' : 'кг', f = v => fmtN(v) + ' ' + unit, c = gc(p.group);
    return `<div class="sh-dset" style="margin-bottom:6px"><div class="sh-row sh-sb"><b style="font-size:14px">${esc(p.name)}</b>${p.pr ? '<span class="sh-chip on" style="padding:2px 8px;font-size:12px">PR</span>' : p.first ? '<span class="sh-mu" style="font-size:12px">первая запись</span>' : ''}</div>`
      + (p.prev ? `<div class="sh-row" style="gap:8px;margin-top:6px"><span class="sh-mu" style="width:54px;font-size:12px">Прошлая</span><i class="sh-pbar"><u style="width:${p.pval / mx * 100}%;background:${c}55"></u></i><span class="sh-mu" style="font-size:12px;min-width:70px;text-align:right">${f(p.pval)}</span></div>` : '')
      + `<div class="sh-row" style="gap:8px;margin-top:4px"><span class="sh-mu" style="width:54px;font-size:12px">Сегодня</span><i class="sh-pbar"><u style="width:${p.val / mx * 100}%;background:${c}"></u></i><span style="font-size:12px;min-width:70px;text-align:right">${f(p.val)}</span></div>`
      + `<div class="sh-mu" style="font-size:12px;margin-top:4px">${p.sets} подх. · лучший ${p.bw ? p.t.maxReps + ' повт.' : p.t.top + ' кг'}${p.delta !== null ? ' · ' + (p.delta >= 0 ? '+' : '') + p.delta + '% к прошлой' : ''}</div></div>`;
  }).join('');
}
function openResult() { if (!sess || !sess.dash) return; ui.dopen = null; ui.swOpen = false; ui.rev = ui.rev && ui.rev.sid === sess.id ? ui.rev : null; ui.modal = 'result'; paint(true); }
function resultPreview() {
  if (!sess) return {min:0, ton:0, kcal:0, src:'plan'};
  const used = swMs() >= 30000, min = dashMin(); return {min, ton:sessTon(sess), kcal:kcalOf(min), src:used ? 'timer' : 'plan'};
}
function revHtml() {
  const r = sess && sess.review ? {data:sess.review} : ui.rev; if (!r) return '';
  if (r.busy) return '<div class="sh-dset" style="margin-top:10px"><p class="sh-mu">ИИ анализирует тренировку, это может занять до минуты…</p></div>';
  if (r.err) return `<div class="sh-dset" style="margin-top:10px"><p style="color:var(--red);font-size:13px">${esc(r.err)}</p></div>`;
  const d = r.data, li = a => (a || []).map(x => `<li style="margin:3px 0">${esc(x)}</li>`).join('');
  return `<div class="sh-dset" style="margin-top:10px"><div class="sh-lbl" style="margin-bottom:4px">Сводка</div><p style="font-size:14px;line-height:1.4">${esc(d.summary)}</p>${d.vs_previous ? `<div class="sh-lbl" style="margin:10px 0 4px">В сравнении с прошлыми</div><p style="font-size:14px;line-height:1.4">${esc(d.vs_previous)}</p>` : ''}<div class="sh-lbl" style="margin:10px 0 4px">Тренировки на эту неделю</div><ul style="padding-left:18px;font-size:14px;line-height:1.4">${li(d.week)}</ul><div class="sh-lbl" style="margin:10px 0 4px">Питание и вода</div><ul style="padding-left:18px;font-size:14px;line-height:1.4">${li(d.nutrition)}</ul>${(d.warnings || []).length ? `<ul style="padding-left:18px;font-size:13px;color:var(--amb);margin-top:8px">${li(d.warnings)}</ul>` : ''}<p class="sh-mu" style="font-size:12px;margin-top:8px">Это ориентиры, а не медицинская рекомендация.</p></div>`;
}
async function reviewRun() {
  if (!sess || !sess.dash || (ui.rev && ui.rev.busy)) { paint(true); return; }
  if (sess.review) { paint(true); return; }
  if (!confirm('Отправить на сервер ИИ данные анкеты (возраст, пол, вес, рост, цель), итоги этой и последних тренировок и данные питания за сегодня? Имя и контакты не передаются.')) return;
  const h = hub(), pf = (S && S.profile) || {}, sp = (S && S.sports && S.sports.profile) || {}, pv = resultPreview(), nu = nutri(), prog = wProg(sess);
  const nn = (v, lo, hi) => { v = num(v); return v >= lo && v <= hi ? v : null; };
  const wd = (new Date().getDay() + 6) % 7, cl = (v, mx) => Math.min(mx, Math.max(0, num(v)));
  const body = {date:todayS(), weekday:wd,
    profile:{age:nn(pf.age, 10, 100) === null ? null : Math.round(nn(pf.age, 10, 100)), sex:String(pf.sex || '').slice(0, 10), weight:nn(pf.w, 20, 400), height:nn(pf.h, 80, 250), body_goal:String(pf.goal || '').slice(0, 20), sport_goal:String(sp.goal || '').slice(0, 20), level:String(sp.level || '').slice(0, 20), minutes:null},
    title:String(sess.title || '').slice(0, 120), minutes:Math.min(600, pv.min), time_source:pv.src, tonnage:cl(pv.ton, 1e6),
    exercises:prog.slice(0, 20).map(p => ({name:p.name.slice(0, 120), group:String(p.group || '').slice(0, 20), sets:p.sets, top_weight:cl(p.t.top, 1000), reps:Math.min(1000, Math.round(p.t.reps)), tonnage:cl(p.t.ton, 1e5), prev_tonnage:p.prev ? cl(p.prev.ton, 1e5) : null, pr:!!p.pr})),
    history:h.sessions.filter(x => x.id !== sess.id).slice(-8).map(x => ({date:String(x.date).slice(0, 10), title:String(x.title || '').slice(0, 120), minutes:Math.min(600, Math.round(num(x.minutes))), tonnage:cl(x.exercises.reduce((a, e) => a + e.sets.reduce((b, z) => b + num(z.weight) * num(z.reps), 0), 0), 1e6), sets:Math.min(500, x.exercises.reduce((a, e) => a + e.sets.length, 0)), groups:[...new Set(x.exercises.flatMap(e => e.muscles || []))].slice(0, 9).map(String)})),
    week_dates:[...new Set(h.sessions.filter(x => x.date >= dkey(weekStart()) && x.id !== sess.id).map(x => x.date))].slice(0, 7).concat([todayS()]).slice(0, 7)};
  if (nu && nu.t) body.nutrition = {kcal_eaten:cl(nu.e && (nu.e.k || nu.e.kcal), 2e4), kcal_target:cl(nu.t.kcal || nu.t.k, 2e4), protein_eaten:cl(nu.e && nu.e.p, 1000), protein_target:cl(nu.t.p, 1000), water_ml:cl(S.water && S.water[todayS()], 2e4)};
  ui.rev = {sid:sess.id, busy:true}; paint(true);
  try {
    let res; const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 120000);
    try { res = await fetch(AI_API.replace('/day-plan', '/workout-review'), {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body), signal:ctl.signal, credentials:'omit'}); } finally { clearTimeout(tm); }
    let j = null; try { j = await res.json(); } catch (e) {}
    if (res.status === 429) throw new Error('Слишком много запросов. Подождите минуту и повторите.');
    if (res.status === 404) throw new Error('Сервер ИИ ещё обновляется. Повторите через несколько минут.');
    if (!res.ok) throw new Error(typeof (j && j.detail) === 'string' ? j.detail : 'ИИ не смог подготовить разбор, повторите попытку.');
    ui.rev = {sid:sess ? sess.id : ''}; if (sess) { sess.review = j; sess.reviewAt = Date.now(); saveSess(); if (sess.saved) setHub(hh => { const x = hh.sessions.find(z => z.id === sess.id); if (x) x.review = j; }); }
  } catch (e) { ui.rev = {sid:sess ? sess.id : '', err:e.name === 'AbortError' ? 'Сервер долго не отвечает. Повторите попытку.' : (e.message && !/fetch|network|load failed/i.test(e.message) ? e.message : 'Нет связи с сервером ИИ. Проверьте интернет и повторите.')}; }
  paint(true);
}
function dash() {
  const h = hub(), rec = recovery(h), pro = h.mode === 'pro';
  const sg = suggest(h, rec); const dsel = selDay(), pv = planOf(h, dsel), planned = pv && pv !== 'rest' ? h.workouts.find(x => x.id === pv) : null, rest = pv === 'rest';
  let w = (ui.selDay === dsel && h.workouts.find(x => x.id === ui.sel)) || planned || (rest ? null : sg);
  const nu = nutri(), hb = habitState(), wt = weekTon(h);
  let setsN, dur; const calc = () => {
  setsN = w ? w.exercises.reduce((a, e) => a + e.sets.length, 0) : 0; dur = w ? Math.round(w.exercises.reduce((a, e) => a + e.sets.length * (e.restSec + 40), 0) / 60) : 0; }; calc(); let pfx = '';
  let o = '';
  if (sess && !sess.dash) o += `<div class="sh-card sh-syn"><div class="sh-lbl">Тренировка идёт</div><p class="sh-h" style="margin:4px 0 10px">${esc(sess.title)}</p><button class="sh-btn big" data-act="resume">Продолжить · ${fmtT(Date.now() - sess.startedAt)}</button></div>`;
  const isToday = selDay() === todayS(), isFut = dsel > todayS(); let card = '';
  const wc = (label, btn, on, list) => `<div class="sh-card"><div class="sh-row" style="align-items:flex-start;justify-content:space-between;gap:8px"><div style="min-width:0;flex:1">${w.meso && w.meso !== 'Изменённая программа' ? `<p class="sh-mu" style="margin:0 0 4px">${esc(w.meso)}</p>` : ''}<h3 class="sh-h" style="margin:0 0 6px">${pfx}${esc(w.title)}</h3><div class="sh-row sh-wrap sh-mu"><span>~${dur} мин</span><span>·</span><span>${w.exercises.length} упр.</span><span>·</span><span>${setsN} подх.</span></div></div><span class="sh-row" style="gap:6px;flex:none"><button class="sh-chip" data-act="rep" data-id="${w.id}" title="Повторение" aria-label="Повторение" style="width:36px;height:36px;padding:0;line-height:0;display:inline-flex;align-items:center;justify-content:center"><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M17 2l4 4-4 4\"/><path d=\"M3 11V9a3 3 0 013-3h15\"/><path d=\"M7 22l-4-4 4-4\"/><path d=\"M21 13v2a3 3 0 01-3 3H3\"/></svg></button><button class="sh-chip" data-act="delplan" data-id="${w.id}" title="Удалить из плана" aria-label="Удалить" style="width:36px;height:36px;padding:0;line-height:0;color:#ff6b6b;display:inline-flex;align-items:center;justify-content:center"><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 6h18\"/><path d=\"M8 6V4h8v2\"/><path d=\"M19 6l-1 14H6L5 6\"/></svg></button></span></div>
  ${list !== undefined ? list : `<div class="sh-chips" style="margin:10px 0">${w.exercises.map(e => `<span class="sh-chip" style="${gtint(e.muscles[0])}">${esc(e.name)}</span>`).join('')}</div>`}
  ${btn}</div>`;
  const L0 = dayList(h, dsel);
  if (L0.length > 1 && w && L0.includes(w.id) && (isFut || isToday)) { const w0 = w; card = L0.map((id, i) => { w = h.workouts.find(x => x.id === id); calc(); pfx = (i + 1) + '. '; if (isFut) { const n = daysBetween(todayS(), dsel); return wc('Запланировано', futNote(n) + dashBtn(w), false, dashList(w)); } return wc('Сегодня', dashBtn(w), true, dashList(w)); }).join(''); w = w0; calc(); pfx = ''; }
  else if (isFut && w && !rest && (planned || ui.selDay === dsel)) { const n = daysBetween(todayS(), dsel); card = wc('Запланировано', futNote(n) + dashBtn(w) + (h.dated[dsel] ? '<button class="sh-chip" style="margin-top:10px" data-act="undate">Убрать из плана на эту дату</button>' : ''), false, dashList(w)); }
  else if (!isToday) card = dayCard(h, dsel);
  else if (!w && rest) card = '';
  else if (w) card = wc(planned && w === planned ? 'По плану' : 'Сегодня', dashBtn(w), true, dashList(w));
  o += hero(h, w, selDay()) + card;
  const sm = ui.muscle;
  let mb = `<div class="sh-card"><div class="sh-row sh-sb" style="margin-bottom:10px"><h3 class="sh-h" style="font-size:16px">Нагрузка по мышцам</h3><div class="sh-seg"><button data-act="body" data-v="front" class="${ui.body === 'front' ? 'on' : ''}">Спереди</button><button data-act="body" data-v="back" class="${ui.body === 'back' ? 'on' : ''}">Сзади</button></div></div>
  <div class="sh-body">${bodySvg(rec)}<div style="flex:1">${sm ? `<div class="sh-lbl" style="color:${gc(sm)}">${GROUPS[sm]}</div><p class="sh-h" style="color:${gc(sm)}">${rec[sm]}%</p><p class="sh-mu" style="margin:4px 0 8px">${rec[sm] <= 0 ? 'Не забита' : rec[sm] <= 25 ? 'Слегка забита' : 'Сильно забита, дай отдых'}</p>${h.workouts.filter(x => x.tags.includes(sm)).slice(0, 2).map(x => `<button class="sh-chip" data-act="sel" data-id="${x.id}">${esc(x.title)}</button>`).join(' ')}` : `<p class="sh-mu">Нажмите на группу мышц, чтобы увидеть забитость. Красный — сильно забита, лимонный — свежая.</p>`}</div></div>
  <div class="sh-row sh-wrap" style="margin-top:10px">${Object.keys(GROUPS).map(g => `<button class="sh-chip" data-act="muscle" data-id="${g}" style="${gtint(g)}">${GROUPS[g]} ${rec[g]}%</button>`).join('')}</div></div>`;
  const hasLoad = Object.keys(GROUPS).some(g => num(rec[g]) > 0);
  if (hasLoad) {
    const tr = userTier(), locked = tr === 'guest' || tr === 'free';
    if (!locked) o += mb;
    else o += `<div class="sh-card" style="padding:0;overflow:hidden"><div aria-hidden="true" style="filter:blur(7px);opacity:.6;pointer-events:none;user-select:none;padding:16px">${mb.replace(/^<div class="sh-card">/, '').replace(/<\/div>$/, '')}</div><div style="padding:14px 16px 16px;border-top:1px solid rgba(178,232,207,.16)"><div class="sh-row sh-sb" style="margin-bottom:6px"><b>Нагрузка по мышцам</b><span class="sh-chip on" style="padding:3px 10px;font-size:12px">Pro</span></div><p class="sh-mu" style="margin:0 0 12px;font-size:13.5px;line-height:1.4">Карта тела показывает, какие мышцы уже нагружены, а какие отдохнули, и подсказывает, что тренировать дальше. ${tr === 'guest' ? 'Войдите в аккаунт и повысьте уровень до Pro, чтобы открыть блок.' : 'Повысьте уровень до Pro, чтобы открыть блок.'}</p><button class="sh-btn big" data-act="upgrade" style="margin:0">Повысить до Pro</button></div></div>`;
  }
  /* синергия */
  const addKcal = w ? kcalOf(dur) : 0;
  let nline = '<p class="sh-mu">Данные питания недоступны</p>';
  if (nu && nu.t) { const k = Math.round(nu.e.k || nu.e.kcal || 0), tk = Math.round(nu.t.kcal || nu.t.k || 0), p = Math.round(nu.e.p || 0), tp = Math.round(nu.t.p || 0); nline = `<div class="sh-row sh-sb"><span>Калории сегодня</span><b>${fmtN(k)} / ${fmtN(tk)}</b></div><div class="sh-bar" style="margin:6px 0 10px"><i style="width:${tk ? Math.min(100, k / tk * 100) : 0}%"></i></div><div class="sh-row sh-sb"><span>Белок</span><b>${p} / ${tp} г</b></div><p class="sh-mu" style="margin-top:8px">В тренировочный день добавьте около ${addKcal} ккал и 20–30 г белка после занятия.</p>`; }
  return o;
}

/* ---------- отрисовка: тренировка ---------- */
function workoutScreen() {
  const h = hub(), pro = h.mode === 'pro', all = sess.exercises.reduce((a, e) => a + e.sets.length, 0), dn = sessSets(sess);
  let o = `<div class="sh-top"><div class="sh-row sh-sb"><button class="sh-x" data-act="back">←</button><div style="flex:1;min-width:0;text-align:center"><div class="sh-h" style="font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(sess.title)}</div><div class="sh-mu"><span data-t="elapsed">${fmtT(Date.now() - sess.startedAt)}</span> · <span data-t="ton">${fmtN(sessTon(sess))}</span> кг</div></div><button class="sh-btn" style="padding:8px 12px" data-act="finish">Завершить</button></div><div class="sh-bar" style="margin-top:8px"><i data-t="bar" style="width:${all ? dn / all * 100 : 0}%"></i></div></div>`;
  o += `<div data-t="rest">${restHtml()}</div>`;
  if (sess.ai) o += `<div class="sh-ai"><b>Автокоррекция</b><p style="margin:4px 0 10px">Подход выполнен до отказа. Снизить вес следующего подхода до ${sess.ai.w} кг?</p><div class="sh-row"><button class="sh-btn" data-act="aiy">Снизить</button><button class="sh-btn ghost" data-act="ain">Оставить</button></div></div>`;
  sess.exercises.forEach((ex, ei) => {
    const prev = prevSets(h, ex.name), nov = pro ? '' : ' novice';
    o += `<div class="sh-ex" style="border-left:4px solid ${gc(ex.muscles[0])};position:relative">${swAct('s||' + ei)}<div class="sh-row sh-sb" data-swk="s||${ei}" style="${SWSTY}"><div style="min-width:0"><div class="sh-h" style="font-size:16px">${esc(ex.name)}</div><div class="sh-mu">${ex.muscles.map(gtxt).join(', ')}${pro ? ` · темп ${esc(ex.tempo)}` : ''}${pro && ex.oneRm ? ` · 1ПМ ${Math.round(ex.oneRm)} кг` : ''}</div></div><span class="sh-row" style="gap:6px;flex:none">${ytBtn(ex.name)}<button class="sh-chip" data-act="swap" data-e="${ei}">Занято / Болит</button></span></div>
    <div class="sh-hd${nov}"><span>${pro ? 'Тип' : '№'}</span><span>Пред.</span><span>Вес</span><span>Повт.</span>${pro ? '<span>RIR</span>' : ''}<span></span></div>`;
    ex.sets.forEach((s, si) => {
      const pv = prev && prev[Math.min(si, prev.length - 1)]; const wi = ex.sets.slice(0, si + 1).filter(x => x.type !== 'w').length;
      o += `<div class="sh-set${nov}${s.done ? ' done' : ''}"><button class="t" data-act="stype" data-e="${ei}" data-s="${si}">${pro ? ({w:'разм',n:'раб',d:'дроп'})[s.type] : si + 1}</button><span class="pv">${pv ? `${pv.weight}×${pv.reps}` : '—'}</span><input inputmode="decimal" data-f="weight" data-e="${ei}" data-s="${si}" value="${esc(s.weight)}"><input inputmode="numeric" data-f="reps" data-e="${ei}" data-s="${si}" value="${esc(s.reps)}">${pro ? `<input inputmode="numeric" data-f="rir" data-e="${ei}" data-s="${si}" value="${esc(s.rir)}">` : ''}<button class="sh-ck${s.done ? ' on' : ''}" data-act="check" data-e="${ei}" data-s="${si}">✓</button></div>`;
    });
    o += `<div class="sh-row" style="margin-top:10px"><button class="sh-chip" data-act="addset" data-e="${ei}">+ Подход</button><button class="sh-chip" data-act="delset" data-e="${ei}">− Подход</button></div></div>`;
  });
  o += `<button class="sh-btn ghost big" data-act="addex">+ Добавить упражнение</button><button class="sh-btn red big" data-act="cancel" style="margin-top:10px">Отменить тренировку</button>`;
  o += `<div class="sh-bot"><form data-form="quick"><input name="q" placeholder="Например: Жим 85 на 6, в запасе 1" autocomplete="off"><button type="button" class="sh-btn ghost" data-act="mic" style="padding:0 12px">🎤</button><button class="sh-btn" style="padding:0 16px">OK</button></form></div>`;
  return o;
}
function restHtml() {
  if (!sess || !sess.restEnd || sess.restEnd <= Date.now()) return '';
  const left = sess.restEnd - Date.now(), tot = sess.restTotal || left;
  return `<div class="sh-rest"><div class="sh-row sh-sb"><span class="sh-lbl">Отдых</span><b style="font-size:22px">${fmtT(left)}</b></div><div class="sh-bar" style="margin:8px 0"><i style="width:${Math.min(100, left / tot * 100)}%"></i></div><div class="sh-row"><button class="sh-btn ghost" data-act="rest" data-v="-15">−15 с</button><button class="sh-btn ghost" data-act="rest" data-v="15">+15 с</button><button class="sh-btn ghost" data-act="rest" data-v="0">Пропустить</button></div></div>`;
}

/* ---------- модальные окна ---------- */
const sheet = (t, b) => `<div class="sh-modal" data-act="mclose"><div class="sh-sheet" data-stop><div class="sh-row sh-sb" style="margin-bottom:12px"><h3 class="sh-h">${t}</h3><button class="sh-x" data-act="mclose">×</button></div>${b}</div></div>`;
function exList() {
  const q = ui.q.trim().toLowerCase(), l = LIB.filter(x => !q || x.n.toLowerCase().includes(q));
  return l.map(x => `<button class="sh-item" data-act="pick" data-n="${esc(x.n)}" style="border-left:3px solid ${gc(x.m)}"><span>${esc(x.n)}<br><span class="sh-mu">${gtxt(x.m)} · ${x.w ? x.w + ' кг × ' : ''}${x.r}</span></span><b style="color:var(--lime)">+</b></button>`).join('') + (q ? `<button class="sh-item" data-act="pickc"><span>Добавить свое: «${esc(ui.q.trim())}»</span><b style="color:var(--lime)">+</b></button>` : '');
}
function confirmHtml() {
  return `<div class="sh-modal" style="z-index:110;align-items:center;padding:16px"><div class="sh-sheet" style="border-radius:22px;max-width:380px;padding:20px"><h3 class="sh-h" style="margin-bottom:6px">Сохранить изменения?</h3><p class="sh-mu" style="margin-bottom:16px">Вы внесли правки, которые ещё не сохранены.</p><button class="sh-btn big" data-act="csave">Сохранить</button><button class="sh-btn red big" style="margin-top:8px" data-act="cdiscard">Не сохранять</button><button class="sh-btn ghost big" style="margin-top:8px" data-act="ccancel">Продолжить редактирование</button></div></div>`;
}
/* ---------- быстрое добавление ---------- */
const favGet = () => { try { const f = JSON.parse(localStorage.getItem('sportHubFavs')); return {ex:Array.isArray(f && f.ex) ? f.ex : [], pr:Array.isArray(f && f.pr) ? f.pr : []}; } catch (e) { return {ex:[], pr:[]}; } };
const favToggle = (k, v) => { const f = favGet(), i = f[k].indexOf(v); if (i < 0) f[k].push(v); else f[k].splice(i, 1); try { localStorage.setItem('sportHubFavs', JSON.stringify(f)); } catch (e) {} return i < 0; };
const ytBtn = n => `<a class="sh-chip sh-yt" href="https://www.youtube.com/results?search_query=${encodeURIComponent(n + ' техника выполнения')}" target="_blank" rel="noopener" title="Техника выполнения на YouTube" aria-label="Видео: техника выполнения" style="line-height:0;padding:7px 9px;display:inline-flex;align-items:center;color:#ff4d4d;border-color:rgba(255,77,77,.45)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/></svg></a>`;
const heartI = on => `<svg width="18" height="18" viewBox="0 0 24 24" fill="${on ? '#ff6b7a' : 'none'}" stroke="${on ? '#ff6b7a' : 'currentColor'}" stroke-width="2" stroke-linejoin="round"><path d="M12 20.5s-7-4.4-9.2-8.6C1.1 8.6 3.2 5 6.8 5c2.1 0 3.8 1.1 5.2 2.8C13.4 6.1 15.1 5 17.2 5c3.6 0 5.7 3.6 4 6.9-2.2 4.2-9.2 8.6-9.2 8.6Z"/></svg>`;
function progList() {
  const h = hub();
  return PRESETS.map(x => ({id:x.id, title:x.title, names:x.names, tags:presetTags(x), mine:false}))
    .concat(h.workouts.filter(x => !x.forDate && !x.id.startsWith('preset-')).map(x => ({id:x.id, title:x.title, names:x.exercises.map(e => e.name), tags:x.tags || [], mine:true})));
}
const progRow = x => `<button class="sh-item" data-act="apv" data-id="${esc(x.id)}" style="border-left:4px solid ${gc(x.tags[0])};background:rgba(255,255,255,.05);align-items:center;gap:10px;padding:12px"><span style="flex:none;width:38px;height:38px;border-radius:11px;background:rgba(255,255,255,.08);color:${gc(x.tags[0])};display:inline-flex;align-items:center;justify-content:center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/></svg></span><span style="flex:1;min-width:0;text-align:left"><span style="font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--lime);font-weight:700">Программа · ${x.names.length} упр.</span><br><b>${esc(x.title)}</b><br><span class="sh-mu">${x.tags.map(gtxt).join(', ')}</span></span><b style="color:var(--mu);font-size:18px">›</b></button>`;

const CAT_LM = {traps:'back', lower_back:'back', biceps:'arms', triceps:'arms', forearms:'arms', quads:'legs', hamstrings:'legs', calves:'legs'};
const catCol = g => gc(CAT_LM[g] || g);
const catF = () => ui.cf || (ui.cf = {equipment:[], level:[], place:[], format:[]});
const CAT_ICO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';
function catalogLib() {
  const C = window.SportCatalog;
  if (!C || !C.items('strength').length) return null;
  const cat = ui.cat || 'strength', g = ui.cg || 'all', f = catF();
  const nf = f.equipment.length + f.level.length + f.place.length + f.format.length;
  const chip = (act, v, on, txt, st, extra) => `<button class="sh-chip${on ? ' on' : ''}" data-act="${act}" data-v="${v}"${extra || ''} style="${st || ''}">${esc(txt)}</button>`;
  const tabs = `<div class="sh-chips" style="margin-bottom:6px;flex-wrap:nowrap;overflow-x:auto">${C.categories.map(c => chip('catset', c.id, c.id === cat, c.label)).join('')}</div>`;
  let head = tabs, rest = '';
  if (cat === 'strength') {
    const ico = `<button class="sh-chip${ui.cfo || nf ? ' on' : ''}" data-act="catfo" data-v="1" title="Фильтры" aria-label="Фильтры" aria-expanded="${ui.cfo ? 'true' : 'false'}" style="flex:none;line-height:0;padding:7px 9px;display:inline-flex;align-items:center;gap:5px">${CAT_ICO}${nf ? '<b style="font-size:12px;line-height:1">' + nf + '</b>' : ''}</button>`;
    const groups = C.strengthGroups.map(x => chip('catg', x.id, g === x.id, x.label, g === x.id ? 'background:' + catCol(x.id) + ';color:#000;border-color:' + catCol(x.id) : 'border-color:' + catCol(x.id) + '77;background:' + catCol(x.id) + '22;color:' + catCol(x.id))).join('');
    head += `<div style="display:flex;align-items:center;gap:6px">${ico}<div class="sh-chips" style="flex:1;min-width:0;margin:0;flex-wrap:nowrap;overflow-x:auto">${groups}</div></div>`;
    if (ui.cfo) {
      const names = {equipment:'Инвентарь', level:'Сложность', place:'Место', format:'Формат'};
      rest += `<div class="sh-row sh-sb" style="margin:10px 0 0"><span class="sh-lbl">Фильтры</span>${nf ? chip('catreset', '1', false, 'Сбросить') : ''}</div>`;
      rest += ['equipment', 'level', 'place', 'format'].map(k => `<div class="sh-lbl" style="margin:10px 0 4px">${names[k]}</div><div class="sh-chips" style="margin:0">${C.filters[k].map(o => chip('catf', o.id, f[k].includes(o.id), o.label, '', ' data-k="' + k + '"')).join('')}</div>`).join('');
    }
    const list = C.query('strength', {group: g === 'all' ? null : g, equipment: f.equipment, level: f.level, place: f.place, format: f.format});
    const gl = Object.fromEntries(C.strengthGroups.map(x => [x.id, x.label]));
    rest += `<p class="sh-mu" style="margin:10px 0 4px">Найдено: ${list.length}</p>` + (list.length ? list.map(x => exRow({n: x.name, m: x.legacy.m, w: x.w, r: x.r, gl: gl[x.group]})).join('') : '<p class="sh-mu">Ничего не найдено. Измените фильтры.</p>');
  } else {
    const c = C.categories.find(x => x.id === cat);
    rest = `<p class="sh-mu" style="margin-top:14px">Раздел «${esc(c ? c.label : '')}» готовится: занятия появятся здесь позже.</p>`;
  }
  return {head, rest};
}
const exRow = (x) => { const on = (ui.xsel || []).some(e => e.name === x.n); return `<div class="sh-item" style="border:1px dashed rgba(255,255,255,.18);border-left:1px dashed rgba(255,255,255,.18);border-radius:14px;background:transparent;align-items:center;gap:10px;padding:6px 10px"><button data-act="axpick" data-n="${esc(x.n)}" style="flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-align:left;padding:2px 0"><span style="flex:none;width:10px;height:10px;border-radius:50%;background:${gc(x.m)}"></span><span style="flex:1;min-width:0">${esc(x.n)}<br><span class="sh-mu" style="font-size:12px">${x.gl ? `<span style="color:${gc(x.m)};font-weight:700">${esc(x.gl)}</span>` : gtxt(x.m)} · ${x.w ? x.w + ' кг × ' : 'свой вес × '}${x.r}</span></span></button><button data-act="xsel" data-n="${esc(x.n)}" aria-label="${on ? 'Убрать из тренировки' : 'Выбрать для тренировки'}" style="flex:none;width:28px;height:28px;border-radius:50%;border:2px solid ${on ? 'var(--lime)' : 'rgba(255,255,255,.35)'};background:${on ? 'var(--lime)' : 'transparent'};color:#06130f;display:inline-flex;align-items:center;justify-content:center;padding:0">${on ? XI_CHK : ''}</button></div>`; };
function acHtml() {
  const q = ui.aq.trim().toLowerCase(); if (!q) return '';
  const ex = LIB.filter(x => x.n.toLowerCase().includes(q) || GROUPS[x.m].toLowerCase().includes(q)).slice(0, 7);
  const pr = progList().filter(x => x.title.toLowerCase().includes(q)).slice(0, 4);
  return (pr.length ? '<div class="sh-lbl" style="margin:10px 0 0">Программы</div>' + pr.map(progRow).join('') : '') + (ex.length ? '<div class="sh-lbl" style="margin:10px 0 0">Упражнения</div>' + ex.map(x => exRow(x)).join('') : '') + `<button class="sh-item" data-act="acust"><span>Добавить своё: «${esc(ui.aq.trim())}»</span><b style="color:var(--lime)">+</b></button>`;
}
const addSheet = (d, b) => `<div class="sh-modal sh-addm" data-act="mclose"><div class="sh-sheet sh-adds" data-stop><div class="sh-ahead"><div><div class="sh-aeye">SPORT.PRO</div><h3 class="sh-atitle">Добавить тренировку</h3><div class="sh-adate">${d}</div></div><button class="sh-ax" data-act="mclose" aria-label="Закрыть"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div><div class="sh-abody">${b}</div></div></div>`;
function addHtml() {
  const d = dateLabel(selDay()), ap = ui.ap || 'prog', sc = (a, i) => `<button class="sh-sq${ap === a ? ' on' : ''}" data-act="apanel" data-v="${a}" title="${({auto:'Авто-подбор программы на день',fav:'Избранное',lib:'Библиотека упражнений',prog:'Программы тренировок'})[a]}">${i}</button>`;
  const back = `<div class="sh-row sh-sb" style="margin-bottom:10px"><button class="sh-chip" data-act="aback">← Назад</button>`;
  const back0 = `<div class="sh-row sh-sb" style="margin-bottom:10px">`, nS = (ui.xsel || (ui.xsel = [])).length;
  const SO = '<div style="position:sticky;top:0;z-index:6;margin:0 -20px 6px;padding:6px 20px 4px;background:rgba(5,33,21,.97);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)">';
  const addBtn = !nS ? '' : `<div style="display:flex;justify-content:flex-end;margin:6px 0"><button class="sh-chip${nS ? ' on' : ''}" data-act="xtpl" style="display:inline-flex;align-items:center;gap:6px;padding:3px 9px 3px 4px;font-size:11px;line-height:1.2;min-height:0"><span style="min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:${nS ? 'var(--lime)' : 'rgba(255,255,255,.14)'};color:${nS ? '#06130f' : 'inherit'};display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:11px">${nS}</span>Добавить выбранную тренировку</button></div>`;
  const grpBar = act => { const m = ui.libm; return `<div class="sh-chips" style="margin-bottom:2px"><button class="sh-chip${m === 'all' ? ' on' : ''}" data-act="${act}" data-v="all">Все</button>${Object.keys(GROUPS).map(g => `<button class="sh-chip" style="${m === g ? 'background:' + gc(g) + ';color:#000;border-color:' + gc(g) : gtint(g)}" data-act="${act}" data-v="${g}">${GROUPS[g]}</button>`).join('')}</div>`; };
  let body = '';
  if (ap === 'auto') {
    const a = ui.ai, sel = (k, arr) => `<div class="sh-seg" style="margin-bottom:12px">${arr.map(([v, t]) => `<button data-act="aiset" data-k="${k}" data-v="${v}" class="${String(a[k]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    body = `<div class="sh-lbl">Цель</div>${goalSel(a)}<div class="sh-lbl">Оборудование</div>${sel('eq', [['gym','Инвентарь + тренажёры'],['none','Без инвентаря']])}<div class="sh-lbl">Время, мин</div>${sel('min', [[20,'20'],[30,'30'],[45,'45'],[60,'60'],[75,'75'],[90,'90']])}<div class="sh-lbl" style="margin-bottom:6px">Акцент на мышцы (пусто — по забитости)</div><div class="sh-row sh-wrap" style="margin-bottom:14px">${Object.keys(GROUPS).map(g => `<button class="sh-chip" style="${a.focus.includes(g) ? 'background:' + gc(g) + ';color:#000;border-color:' + gc(g) : gtint(g)}" data-act="aiset" data-k="focus" data-v="${g}">${GROUPS[g]}</button>`).join('')}</div><button class="sh-btn big" data-act="aigen">Собрать программу из готовых</button><button class="sh-btn ghost big" style="margin-top:8px;border-color:rgba(184,255,44,.5);color:var(--lime)" data-act="aireal"${ui.aiBusy ? ' disabled' : ''}>${ui.aiBusy ? 'ИИ подбирает программу…' : 'Собрать через ИИ'}</button>${ui.aiErr ? `<p style="color:var(--red);margin-top:10px;font-size:13px">${esc(ui.aiErr)}</p>` : ''}<p class="sh-mu" style="margin-top:8px">ИИ работает через сервер приложения, ответ может занять до минуты.</p>`;
  } else if (ap === 'fav') {
    const f = favGet(), exs = f.ex.map(find).filter(Boolean), prs = progList().filter(x => f.pr.includes(x.id));
    body = back0 + `<b>Избранное · ${exs.length + prs.length}</b></div>` + (exs.length + prs.length ? (prs.length ? '<div class="sh-lbl">Программы</div>' + prs.map(progRow).join('') : '') + (exs.length ? '<div class="sh-lbl" style="margin-top:12px">Упражнения</div>' + exs.map(x => exRow(x)).join('') : '') : '<p class="sh-mu">Пока пусто. Отмечайте упражнения и программы сердечком, и они появятся здесь.</p>');
  } else if (ap === 'lib') {
    const cl = catalogLib();
    if (cl) body = SO + cl.head + addBtn + '</div>' + cl.rest;
    else {
      const m = ui.libm, l = LIB.filter(x => m === 'all' || x.m === m);
      body = SO + addBtn + grpBar('libm') + '</div>' + l.map(x => exRow(x)).join('');
    }
  } else if (ap === 'prog') {
    const np = ui.np, pg = ui.pg || 'all';
    const chips = `<div class="sh-chips" style="margin:2px 0 8px"><button class="sh-chip${pg === 'all' ? ' on' : ''}" data-act="pgm" data-v="all">Все</button>${Object.keys(GROUPS).map(g => `<button class="sh-chip" style="${pg === g ? 'background:' + gc(g) + ';color:#000;border-color:' + gc(g) : gtint(g)}" data-act="pgm" data-v="${g}">${GROUPS[g]}</button>`).join('')}</div>`;
    const st = (k, v, lab) => `<div class="sh-row sh-sb" style="margin-top:10px"><span class="sh-lbl">${lab}</span><span class="sh-row" style="gap:10px"><button class="sh-sq sm" data-act="nps" data-k="${k}" data-d="-1">−</button><b style="min-width:70px;text-align:center">${v}</b><button class="sh-sq sm" data-act="nps" data-k="${k}" data-d="1">+</button></span></div>`;
    const row = x => {
      const c = np.cfg[x.n], on = np.sel.includes(x.n), ed = np.edit && np.edit.n === x.n, e = np.edit;
      return `<div class="sh-item" style="border-left:3px solid ${gc(x.m)};flex-wrap:wrap"><span style="flex:1;min-width:0">${esc(x.n)}<br><span class="sh-mu">${gtxt(x.m)}${on && c ? ' · ' + c.sets + ' × ' + c.reps + (c.w ? ' · ' + c.w + ' кг' : '') : ''}</span></span>` +
        `<button class="sh-sq sm" data-act="npe" data-n="${esc(x.n)}" style="${on ? 'color:var(--lime);border-color:var(--lime)!important' : ''}">${ed ? '×' : on ? '✓' : '+'}</button>` +
        (ed ? `<div style="width:100%;margin-top:6px">${st('sets', e.sets, 'Подходы')}${st('reps', e.reps, 'Повторения')}<div class="sh-row sh-sb" style="margin-top:10px"><span class="sh-lbl">Вес</span><button class="sh-chip${e.w ? '' : ' on'}" data-act="npbw">Свой вес</button></div>${e.w ? st('w', e.w + ' кг', '').replace('<span class="sh-lbl"></span>', '') : ''}<button class="sh-btn big" style="margin-top:12px" data-act="npok">${on ? 'Сохранить изменения' : '+ Добавить в новую программу'}</button><div class="sh-row" style="gap:8px;margin-top:8px"><button class="sh-btn ghost" style="flex:1" data-act="npcancel">${on ? 'Закрыть' : 'Отменить добавление'}</button>${on ? '<button class="sh-btn red" style="flex:1" data-act="nprm">Убрать</button>' : ''}</div></div>` : '') + `</div>`;
    };
    body = (ui.ptab === 'new' ? '<div class="sh-row sh-sb" style="margin-bottom:8px"><button class="sh-chip" data-act="ptab" data-v="ready">← К программам</button><b>Новая программа</b></div>' : '') + SO + chips + '</div>' + (ui.ptab !== 'new' ? (progList().filter(x => pg === 'all' || x.tags.includes(pg) || x.names.some(n => { const l = find(n); return l && l.m === pg; })).map(progRow).join('') || '<p class="sh-mu" style="margin:10px 0">Нет программ для этой группы</p>') : `<input data-npn placeholder="Название программы (напр. Спина + Дельты)" value="${esc(np.name)}"><div class="sh-lbl" style="margin:12px 0 4px">Выберите упражнения (выбрано: ${np.sel.length})</div>${LIB.filter(x => pg === 'all' || x.m === pg).map(row).join('')}<button class="sh-btn big" style="margin-top:12px" data-act="npsave"${np.name.trim() && np.sel.length ? '' : ' disabled'}>Сохранить и добавить</button><button class="sh-chip" style="margin-top:10px" data-act="manual">Расширенный конструктор</button>`);
  } else if (ap === 'cfg') {
    const c = ui.cfg, l = find(c.n), on = favGet().ex.includes(c.n), st = (k, v, lab) => `<div class="sh-row sh-sb" style="margin-top:12px"><span class="sh-lbl">${lab}</span><span class="sh-row" style="gap:10px"><button class="sh-sq sm" data-act="cfgs" data-k="${k}" data-d="-1">−</button><b style="min-width:70px;text-align:center">${v}</b><button class="sh-sq sm" data-act="cfgs" data-k="${k}" data-d="1">+</button></span></div>`;
    body = SO + addBtn + grpBar('cfgm') + '</div>' + exRow(l).replace('data-act="axpick"', 'data-act="aback"') + exInfo(l, c, on) + doseRow(c) + `<div class="sh-row" style="gap:8px;align-items:stretch"><button class="sh-btn big" data-act="cfgadd" style="flex:1;margin:0">Добавить в новую тренировку</button><button class="sh-chip" data-act="afav" data-k="ex" data-v="${esc(c.n)}" aria-label="${on ? 'Убрать из избранного' : 'В избранное'}" style="flex:none;width:52px;display:inline-flex;align-items:center;justify-content:center;padding:0;line-height:0;border-radius:14px">${heartI(on)}</button></div>`;
  } else if (ap === 'aprev') {
    const w = ui.apw; if (!w) { ui.ap = null; return addHtml(); }
    const L = w.exercises, pg = ui.pg || 'all', ns = L.reduce((a, e) => a + e.sets.filter(z => z.type !== 'w').length, 0);
    const chips = `<div class="sh-chips" style="margin:2px 0 8px"><button class="sh-chip${pg === 'all' ? ' on' : ''}" data-act="pgm" data-v="all">Все</button>${Object.keys(GROUPS).map(g => `<button class="sh-chip" style="${pg === g ? 'background:' + gc(g) + ';color:#000;border-color:' + gc(g) : gtint(g)}" data-act="pgm" data-v="${g}">${GROUPS[g]}</button>`).join('')}</div>`;
    const pick = ui.apAdd ? chips + LIB.filter(x => eqOk(ui.ai, x) && (pg === 'all' || x.m === pg)).map(x => { const on = L.some(e => e.name === x.n); return `<div class="sh-item" style="border-left:3px solid ${gc(x.m)}"><span style="flex:1;min-width:0">${esc(x.n)}<br><span class="sh-mu">${gtxt(x.m)}</span></span><button class="sh-sq sm" data-act="apaddex" data-v="${esc(x.n)}"${on ? ' style="color:var(--lime);border-color:var(--lime)!important"' : ''}>${on ? '✓' : '+'}</button></div>`; }).join('') : '';
    body = back + `<span class="sh-chip">Проверьте программу</span></div><h3 class="sh-h">${esc(w.title)}</h3><div class="sh-mu" style="margin:4px 0 10px">${L.length} упр. · ${ns} подходов · ≈${prevMin(L)} мин</div>` + pvRows({id:'__ai'}) + `<button class="sh-chip${ui.apAdd ? ' on' : ''}" style="margin:12px 0 8px" data-act="apaddt">${ui.apAdd ? 'Скрыть список упражнений' : '+ Добавить упражнение'}</button>${pick}<button class="sh-btn big" style="margin-top:14px" data-act="apok"${L.length ? '' : ' disabled'}>Добавить на ${d}</button>`;
  } else if (ap === 'pv') {
    const x = progList().find(z => z.id === ui.pv); if (!x) { ui.ap = null; return addHtml(); }
    const on = favGet().pr.includes(x.id), h = hub(), wk = h.workouts.find(z => z.id === x.id);
    body = back + `<span class="sh-chip">${x.mine ? 'Моя программа' : 'Готовая программа'}</span></div><div class="sh-row sh-sb"><h3 class="sh-h">${esc(x.title)}</h3><button class="sh-chip" data-act="afav" data-k="pr" data-v="${esc(x.id)}" style="line-height:0;padding:7px 9px">${heartI(on)}</button></div><div style="margin:6px 0 10px">${x.tags.map(gtxt).join(', ')}</div><div data-pvtop><button class="sh-btn big" style="margin:0 0 10px" data-act="pvadd" data-id="${esc(x.id)}">Добавить на ${d}</button></div>` + pvRows(x, wk) + `<div data-pvbot style="position:sticky;bottom:8px;z-index:6;padding-top:8px;display:${ui.pvStick ? 'block' : 'none'}"><button class="sh-btn big" style="margin:0;box-shadow:0 6px 20px rgba(0,0,0,.5)" data-act="pvadd" data-id="${esc(x.id)}">Добавить на ${d}</button></div>`;
  } else if (ap === 'xtpl' && ui.xtpl) {
    const x = ui.xtpl, list = ui.xsel || [], tags = [...new Set(list.flatMap(e => e.muscles))], td = todayS();
    const opt = [[1,'Каждый день'],[2,'Через день'],[3,'Каждые 3 дня'],[7,'Раз в неделю'],[14,'Раз в 2 недели'],['wd','По дням недели']];
    const nameRow = x.editName ? `<div class="sh-row" style="gap:8px"><input data-xname value="${esc(x.title)}" style="flex:1" maxlength="60"><button class="sh-chip on" data-act="xnameok" style="padding:8px 12px">OK</button></div>` : `<div class="sh-row sh-sb" style="gap:8px"><h3 class="sh-h" style="margin:0">${esc(x.title)}</h3><button class="sh-chip" data-act="xname" title="Изменить название" aria-label="Изменить название" style="line-height:0;padding:7px 9px">${XI_PEN}</button></div>`;
    const repBtn = `<button class="sh-chip${x.every ? ' on' : ''}" data-act="xrep" style="display:inline-flex;align-items:center;gap:6px;padding:8px 12px">↻ Повтор: ${x.every ? esc(repDesc(x)) : 'нет'}</button>`;
    const repPanel = x.repOpen ? `<div style="margin-top:10px"><div class="sh-row sh-wrap" style="margin-bottom:10px"><button class="sh-chip${!x.every ? ' on' : ''}" data-act="xrset" data-k="every" data-v="0">Без повтора</button>${opt.map(([v, tt]) => `<button class="sh-chip${String(x.every) === String(v) ? ' on' : ''}" data-act="xrset" data-k="every" data-v="${v}">${tt}</button>`).join('')}</div>${x.every === 'wd' ? `<div class="sh-row" style="gap:5px;margin-bottom:10px">${WD.map((n2, i) => `<button class="sh-chip${x.wd.includes(i) ? ' on' : ''}" data-act="xrset" data-k="wd" data-v="${i}" style="flex:1;text-align:center;padding:7px 0">${n2}</button>`).join('')}</div>` : ''}${x.every ? `<div class="sh-lbl" style="margin-bottom:6px">Как долго</div><div class="sh-row sh-wrap">${[[4,'4 недели'],[8,'8 недель'],[12,'12 недель'],[0,'Без конца']].map(([v, tt]) => `<button class="sh-chip${x.len === v ? ' on' : ''}" data-act="xrset" data-k="len" data-v="${v}">${tt}</button>`).join('')}</div>` : ''}</div>` : '';
    body = back + `<span class="sh-chip">Шаблон тренировки</span></div><div class="sh-card" style="margin-bottom:12px">${nameRow}<div class="sh-mu" style="margin:4px 0 10px">${list.length} упр. · ${tags.map(gtxt).join(', ')}</div>${exCards(list, {ed:'xed', del:'xdel', st:'xs'}, ui.xed)}</div><div class="sh-lbl" style="margin-bottom:6px">На какую дату запланировать?</div><div class="sh-row" style="gap:8px;margin-bottom:12px;flex-wrap:wrap"><input type="date" data-xdate value="${x.date}" min="${td}" style="flex:1;min-width:150px"><button class="sh-chip${x.date === td ? ' on' : ''}" data-act="xday" data-v="0">Сегодня</button><button class="sh-chip" data-act="xday" data-v="1">Завтра</button></div><div style="margin-bottom:14px">${repBtn}${repPanel}</div><button class="sh-btn big" data-act="xtadd"${list.length ? '' : ' disabled'}>Добавить на ${dateLabel(x.date)}${x.every ? ' · повтор' : ''}</button>`;
  } else {
    body = '<p class="sh-mu" style="margin:2px 0 4px">Найдите упражнение или программу, либо выберите инструмент ниже.</p>';
  }
  const f = favGet(), n = f.ex.length + f.pr.length;
  const tbtn = (a, l) => `<button class="sh-chip${ap === a ? ' on' : ''}" data-act="apanel" data-v="${a}" style="flex:1;padding:6px 6px;font-size:13px;font-weight:700;justify-content:center;line-height:1.2">${l}</button>`;
  const sq = (a, i) => `<button class="sh-sq${ap === a ? ' on' : ''}" data-act="apanel" data-v="${a}" title="${a === 'auto' ? 'ИИ программа' : 'Избранное'}" aria-label="${a === 'auto' ? 'ИИ программа' : 'Избранное'}" style="width:36px;height:36px;min-height:0;padding:0;flex:none;display:inline-flex;align-items:center;justify-content:center">${i}</button>`;
  return addSheet(d, `<div style="position:relative"><input data-aq placeholder="Найти упражнение или программу..." value="${esc(ui.aq)}"><div data-alist>${acHtml()}</div></div><div data-arest${ui.aq.trim() ? ' style="display:none"' : ''}><div class="sh-row" style="gap:6px;margin:8px 0 10px;align-items:center">${tbtn('prog', 'Программы')}${tbtn('lib', 'Упражнения')}${sq('auto', '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.8L18.6 9.6l-4.8 1.8L12 16.2l-1.8-4.8-4.8-1.8 4.8-1.8L12 3Z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/></svg>')}<span class="sh-favw" style="position:relative;flex:none;display:flex">${sq('fav', heartI(ap === 'fav'))}${n ? `<b class="sh-fb">${n}</b>` : ''}</span></div>${body}</div>`);
}

/* ---------- ИИ-программа дня (сервер, GigaChat) ---------- */
const AI_API = 'https://food-pro-api.onrender.com/api/sports/day-plan';
const AIG = {chest:['chest'],back:['back'],shoulders:['shoulders'],arms:['biceps','triceps'],legs:['legs'],glutes:['glutes'],abs:['core']};
const AIM = {chest:'chest',back:'back',shoulders:'shoulders',biceps:'arms',triceps:'arms',legs:'legs',glutes:'glutes',core:'abs'};
function aiMatch(name, m) {
  const n = name.toLowerCase(), pool = LIB.filter(x => !m || x.m === m);
  let r = LIB.find(x => n.includes(x.n.toLowerCase()) || x.n.toLowerCase().includes(n)); if (r) return r;
  const stems = n.split(/[^а-яёa-z]+/).filter(z => z.length >= 5).map(z => z.slice(0, 5));
  return pool.find(x => stems.some(z => x.n.toLowerCase().includes(z))) || null;
}
async function aiGenerate() {
  const a = ui.ai, d = selDay(), h = hub(), pf = (S && S.profile) || {}, sp = (S && S.sports && S.sports.profile) || {};
  if (ui.aiBusy) return;
  if (!confirm('Отправить на сервер ИИ цель, возраст, уровень, оборудование и выбранные мышцы для подбора программы? Имя и прочие данные не передаются.')) return;
  const dl = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), since = dl(28);
  const body = {date:d, age:Math.min(85, Math.max(18, Math.round(Number(pf.age)) || 30)), level:['beginner','regular','experienced'].includes(sp.level) ? sp.level : 'regular',
    goal:a.goal === 'strength' ? 'strength' : 'muscle', body_goal:a.goal === 'recomp' ? 'recomp' : a.goal === 'lose' ? 'lose' : (['lose','gain','maintain'].includes(pf.goal) ? pf.goal : 'maintain'),
    restrictions:['none','yes','unsure'].includes(sp.restrictions) ? sp.restrictions : 'none', health_flag:false, injury:'no', cardio:'no', limitations:false,
    minutes:a.min, profile_minutes:Math.min(90, Math.max(10, Number(sp.minutes) || a.min)), place:a.eq === 'none' ? 'home' : 'gym', equipment:a.eq === 'none' ? 'Без инвентаря, только вес тела' : 'Зал: штанги, гантели, тренажёры',
    kinds:['strength'], intensity:'moderate', wellbeing:'ready', existing_minutes:0,
    strength_dates:[...new Set(h.sessions.map(x => x.date).filter(x => x >= since))].slice(-28)};
  const groups = a.focus.flatMap(g => AIG[g] || []); if (groups.length) body.groups = groups;
  ui.aiBusy = true; ui.aiErr = ''; paint(true);
  try {
    let res = null;
    for (let i = 0; i < 3; i++) {
      const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 120000);
      try { res = await fetch(AI_API, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body), signal:ctl.signal, credentials:'omit'}); } finally { clearTimeout(tm); }
      if (res.status !== 502 && res.status !== 503 && !(res.status === 500)) break;
    }
    if (res.status === 429) throw new Error('Слишком много запросов. Подождите минуту и повторите.');
    let j = null; try { j = await res.json(); } catch (e) {}
    if (!res.ok) throw new Error(typeof (j && j.detail) === 'string' ? j.detail : 'ИИ не смог собрать программу, повторите попытку.');
    const acts = (j.activities || []).filter(x => x.kind === 'strength' && x.name);
    if (!acts.length) throw new Error('ИИ не вернул силовых упражнений. Попробуйте другие параметры.');
    const ex = acts.slice(0, 10).map(x => {
      const m = AIM[x.muscleGroup] || null, l = aiMatch(x.name, m), mu = m || (l && l.m) || (a.focus[0]) || 'chest';
      const sets = Math.min(8, Math.max(1, x.sets || 3)), reps = Math.min(50, Math.max(1, x.reps || 10)), wt = x.weight != null ? num(x.weight) : (l ? l.w : 0);
      return {id:uid('e'), name:x.name, muscles:[mu], tempo:(l && l.tempo) || '2-0-1', restSec:(l && l.rest) || 90, note:x.notes || '', sets:Array.from({length:sets}, () => ({id:uid('s'), type:'n', weight:wt, reps, rir:2, done:false}))};
    });
    const w = {id:uid('w'), title:'Программа на ' + dateLabel(d), src:'ai', tags:[...new Set(ex.flatMap(e => e.muscles))], exercises:ex, forDate:d, meso:'ИИ · ' + (j.summary || '')};
    ui.aiBusy = false; showPrev(w); toast2('Программа от ИИ собрана. Проверьте и добавьте');
    if (Array.isArray(j.warnings) && j.warnings.length) setTimeout(() => toast2(j.warnings[0]), 2500);
  } catch (e) { ui.aiBusy = false; ui.aiErr = e.name === 'AbortError' ? 'Сервер долго не отвечает. Повторите попытку.' : (e.message && !/fetch|network/i.test(e.message) ? e.message : 'Нет связи с сервером ИИ. Проверьте интернет и повторите.'); paint(true); }
}
function modalHtml() {
  const m = ui.modal; if (!m) return '';
  const pro = mode() === 'pro';
  if (m === 'addmenu') return addHtml();
  if (m === 'addmore') return sheet('Тренировка уже завершена', `<p style="margin:0 0 8px;font-size:15px;line-height:1.45">Вы уже сохранили результаты этой тренировки. Хотите добавить ещё одно выполненное упражнение?</p><p class="sh-mu" style="margin:0 0 16px;font-size:13px;line-height:1.4">После отметки нажмите «Завершить тренировку» ещё раз, чтобы обновить результат, время и калории.</p><div class="sh-row" style="gap:10px"><button class="sh-btn ghost big" style="flex:1;margin:0" data-act="addno">Отмена</button><button class="sh-btn big" style="flex:1;margin:0" data-act="addyes">Да, добавить</button></div>`);
  if (m === 'share') {
    const w = hub().workouts.find(x => x.id === ui.shareId), L = ui.shareList;
    const row = u => `<button class="sh-item" data-act="wsend" data-l="${esc(u.login)}" style="align-items:center;gap:12px"${ui.shareBusy ? ' disabled' : ''}><span style="flex:none;width:38px;height:38px;border-radius:50%;background:rgba(59,140,255,.16);border:1px solid rgba(147,197,255,.4);color:#bfe0ff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:16px">${esc(u.login.slice(0, 1).toUpperCase())}</span><b style="flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(u.login)}</b><span class="sh-mu" style="font-size:12px">${ui.shareBusy === u.login ? 'Отправка…' : 'Отправить'}</span></button>`;
    let inner;
    if (!shAuth()) inner = '<p class="sh-mu">Войдите в аккаунт, чтобы отправлять тренировки друзьям.</p>';
    else if (L === null) inner = '<p class="sh-mu">Загрузка друзей…</p>';
    else if (!L.length) inner = '<p class="sh-mu">Пока нет друзей, с которыми доступен чат. Добавить друга можно в разделе «Чат».</p>';
    else inner = L.map(row).join('');
    return sheet('Поделиться тренировкой', `<p class="sh-mu" style="margin:0 0 10px;font-size:13px;line-height:1.4">${w ? '«' + esc(w.title) + '». ' : ''}Выберите друга: ему в чат придёт название тренировки, а по нажатию на него откроется состав.</p>${inner}${ui.shareErr ? `<p style="margin:10px 0 0;color:var(--red);font-size:13px">${esc(ui.shareErr)}</p>` : ''}`);
  }
  if (m === 'delmenu') return sheet('Удалить тренировку', `<p class="sh-mu" style="margin-bottom:14px">Эта тренировка повторяется по дням. Удалить только эту или эту и все следующие повторения?</p><button class="sh-btn big" data-act="delone">Только эту</button><button class="sh-btn red big" style="margin-top:8px" data-act="delall">Эту и все следующие</button>`);
  if (m === 'plan') {
    const h = hub(), t = wdOf(todayS());
    return sheet('План недели', `<p class="sh-mu" style="margin-bottom:6px">Назначьте программу на каждый день. По плану она появится в карточке дня, и её можно сразу запустить.</p>${WDL.map((n2, i) => `<div class="sh-item"><b style="min-width:110px;${String(i) === t ? 'color:var(--lime)' : ''}">${n2}</b><select data-plan="${i}"><option value="">Не задано</option><option value="rest"${h.plan[i] === 'rest' ? ' selected' : ''}>День отдыха</option>${h.workouts.filter(z => !z.forDate).map(x => `<option value="${x.id}"${h.plan[i] === x.id ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select></div>`).join('')}<div class="sh-row" style="margin-top:14px"><button class="sh-btn ghost" style="flex:1" data-act="manual">Создать программу</button><button class="sh-btn" style="flex:1" data-act="rclose">Готово</button></div>`);
  }
  if (m === 'sedit') {
    const d = ui.sdraft;
    return sheet('Изменить выполненную', d.exercises.map((e, i) => `<div class="sh-ex" style="border-left:4px solid ${gc(e.muscles[0])}"><div class="sh-row sh-sb"><b>${esc(e.name)}</b><button class="sh-chip" data-act="sxrem" data-e="${i}">Удалить</button></div>${e.sets.map((z, j) => `<div class="sh-set novice" style="grid-template-columns:24px 1fr 1fr 34px"><span class="t">${j + 1}</span><input inputmode="decimal" data-sf="weight" data-e="${i}" data-s="${j}" value="${esc(z.weight)}" placeholder="кг"><input inputmode="numeric" data-sf="reps" data-e="${i}" data-s="${j}" value="${esc(z.reps)}" placeholder="повт."><button class="sh-chip" data-act="ssdel" data-e="${i}" data-s="${j}">×</button></div>`).join('')}</div>`).join('') + `<div class="sh-row" style="margin-top:12px"><button class="sh-btn ghost" style="flex:1" data-act="sdelall">Удалить тренировку</button><button class="sh-btn" style="flex:1" data-act="ssave">Сохранить</button></div>`);
  }
  if (m === 'dayex') return sheet('Упражнения на ' + dateLabel(selDay()), `<input data-q placeholder="Поиск или свое упражнение" value="${esc(ui.q)}"><div data-exlist>${exList()}</div><button class="sh-btn big" style="margin-top:14px" data-act="mclose">Готово</button>`);
  if (m === 'rep') {
    const h = hub(), r = ui.rep, w = h.workouts.find(x => x.id === r.wid), mine = h.repeats.filter(x => x.wid === r.wid);
    const opt = [[1,'Каждый день'],[2,'Через день'],[3,'Каждые 3 дня'],[7,'Раз в неделю'],[14,'Раз в 2 недели'],['wd','По дням недели']];
    const desc = x => (x.wd ? 'по ' + x.wd.map(i => WD[i]).join(', ') : x.every === 1 ? 'каждый день' : x.every === 2 ? 'через день' : x.every === 7 ? 'раз в неделю' : x.every === 14 ? 'раз в 2 недели' : 'каждые ' + x.every + ' дня') + ' с ' + dateLabel(x.start) + (x.until ? ' до ' + dateLabel(x.until) : ', без конца');
    return sheet('Повторение тренировки', `<p class="sh-mu" style="margin-bottom:10px">${w ? esc(w.title) : ''}. ${r.mode === 'dates' ? '' : 'Первое занятие выпадает на ' + dateLabel(selDay()) + '.'}</p><div class="sh-seg" style="margin-bottom:12px"><button class="${r.mode !== 'dates' ? 'on' : ''}" data-act="repmode" data-v="cycle">Цикл</button><button class="${r.mode === 'dates' ? 'on' : ''}" data-act="repmode" data-v="dates">Выбрать даты</button></div>${r.mode === 'dates' ? `${(() => { const cm = dtl(r.cm), y = cm.getFullYear(), mo = cm.getMonth(), first = (new Date(y, mo, 1).getDay() + 6) % 7, dim = new Date(y, mo + 1, 0).getDate(), td = todayS(); let cells = ''; for (let k = 0; k < first; k++) cells += '<span></span>'; for (let d = 1; d <= dim; d++) { const key = dkey(new Date(y, mo, d)), past = key < td, on = r.dates.includes(key), busy = h.dated[key] && h.dated[key] !== r.wid, we = (first + d - 1) % 7 >= 5; cells += `<button class="sh-chip${on ? ' on' : ''}" data-act="repdate" data-v="${key}"${past ? ' disabled' : ''} style="padding:9px 0;text-align:center;${past ? 'opacity:.3;' : ''}${!on && we ? 'color:#ff8a7a;' : ''}${busy && !on ? 'border-color:rgba(255,179,92,.6);' : ''}">${d}</button>`; } return `<div class="sh-row sh-sb" style="margin-bottom:8px"><button class="sh-chip" data-act="repmon" data-d="-1">‹</button><b style="text-transform:capitalize">${new Date(y, mo, 1).toLocaleDateString('ru-RU', {month:'long', year:'numeric'})}</b><button class="sh-chip" data-act="repmon" data-d="1">›</button></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:6px">${WD.map(n2 => `<span class="sh-mu" style="text-align:center;font-size:12px">${n2}</span>`).join('')}${cells}</div><p class="sh-mu" style="font-size:12px;margin-bottom:10px">Нажимайте на даты, чтобы выбрать или снять. Оранжевая рамка: на этот день уже назначена другая тренировка, она будет заменена.</p><button class="sh-btn big" data-act="repsave"${r.dates.length ? '' : ' disabled'}>Добавить на выбранные даты${r.dates.length ? ' (' + r.dates.length + ')' : ''}</button>`; })()}` : `<div class="sh-lbl" style="margin-bottom:6px">Цикл повторения</div><div class="sh-row sh-wrap" style="margin-bottom:12px">${opt.map(([v, t]) => `<button class="sh-chip${String(r.every) === String(v) ? ' on' : ''}" data-act="repset" data-k="every" data-v="${v}">${t}</button>`).join('')}</div>${r.every === 'wd' ? `<div class="sh-row" style="gap:5px;margin-bottom:12px">${WD.map((n2, i) => `<button class="sh-chip${r.wd.includes(i) ? ' on' : ''}" data-act="repset" data-k="wd" data-v="${i}" style="flex:1;text-align:center;padding:7px 0">${n2}</button>`).join('')}</div>` : ''}<div class="sh-lbl" style="margin-bottom:6px">Как долго</div><div class="sh-row sh-wrap" style="margin-bottom:14px">${[[4,'4 недели'],[8,'8 недель'],[12,'12 недель'],[0,'Без конца']].map(([v, t]) => `<button class="sh-chip${r.len === v ? ' on' : ''}" data-act="repset" data-k="len" data-v="${v}">${t}</button>`).join('')}</div><button class="sh-btn big" data-act="repsave">Включить повторение</button>${mine.length ? '<div class="sh-lbl" style="margin:16px 0 2px">Уже настроено</div>' + mine.map(x => `<div class="sh-item"><span class="sh-mu" style="color:var(--tx)">${desc(x)}</span><button class="sh-chip" data-act="repdel" data-id="${x.id}">×</button></div>`).join('') : ''}`}`);
  }
  if (m === 'favs') {
    const h = hub(), mine = h.workouts.filter(x => !x.forDate && !x.id.startsWith('preset-')), tg = t => t.map(gtxt).join(', ');
    return sheet('Программа на ' + dateLabel(selDay()), '<button class="sh-btn ghost big" data-act="manual" style="margin-bottom:6px">+ Создать новую программу</button><div class="sh-lbl" style="margin:14px 0 2px">Готовые программы</div>' + PRESETS.map(x => `<button class="sh-item" data-act="presetpick" data-id="${x.id}" style="border-left:3px solid ${gc(presetTags(x)[0])}"><span><b>${esc(x.title)}</b><br><span class="sh-mu">${x.names.length} упр. · ${tg(presetTags(x))}</span></span><b style="color:var(--lime)">+</b></button>`).join('') + '<div class="sh-lbl" style="margin:16px 0 2px">Мои программы</div>' + (mine.length ? mine.map(x => `<div class="sh-item" style="border-left:3px solid ${gc((x.tags[0]))}"><button data-act="favpick" data-id="${x.id}" style="flex:1;text-align:left"><b>${esc(x.title)}</b><br><span class="sh-mu">${x.exercises.length} упр. · ${tg(x.tags)}</span></button><button class="sh-chip" data-act="favdel" data-id="${x.id}">×</button></div>`).join('') : '<p class="sh-mu" style="margin-top:6px">Своих программ пока нет.</p>') + (h.sessions.length ? '<div class="sh-lbl" style="margin:16px 0 4px">Повторить недавние</div>' + h.sessions.slice(-5).reverse().map(x => `<div class="sh-item"><span><b>${esc(x.title)}</b><br><span class="sh-mu">${x.date}</span></span><button class="sh-chip" data-act="repeat" data-id="${x.id}">Повторить</button></div>`).join('') : ''));
  }

  if (m === 'manual') {
    const d = ui.draft;
    return sheet(d.editId ? 'Изменить тренировку' : 'Новая тренировка', `<input data-d="title" value="${esc(d.title)}" placeholder="Название">${d.editId ? `<div class="sh-seg" style="margin:10px 0">${[['date','Только для этой даты'],['all','Везде']].map(([k, t]) => `<button data-act="dscope" data-v="${k}" class="${d.scope === k ? 'on' : ''}">${t}</button>`).join('')}</div>` : `<div class="sh-seg" style="margin:10px 0">${[['today','На сегодня'],['template','В шаблон'],['free','Свободная']].map(([k, t]) => `<button data-act="dstatus" data-v="${k}" class="${d.status === k ? 'on' : ''}">${t}</button>`).join('')}</div>`}
    ${d.exercises.map((e, i) => `<div class="sh-ex" style="border-left:4px solid ${gc(e.muscles[0])}"><div class="sh-row sh-sb"><b>${esc(e.name)}</b><span class="sh-row">${ytBtn(e.name)}<button class="sh-chip" data-act="dup" data-e="${i}">↑</button><button class="sh-chip" data-act="ddown" data-e="${i}">↓</button><button class="sh-chip" data-act="drem" data-e="${i}">×</button></span></div>${e.sets.map((s, j) => `<div class="sh-set novice" style="grid-template-columns:24px 1fr 1fr 34px"><span class="t">${j + 1}</span><input inputmode="decimal" data-df="weight" data-e="${i}" data-s="${j}" value="${esc(s.weight)}" placeholder="кг"><input inputmode="numeric" data-df="reps" data-e="${i}" data-s="${j}" value="${esc(s.reps)}" placeholder="повт."><button class="sh-chip" data-act="dsdel" data-e="${i}" data-s="${j}">×</button></div>`).join('')}<button class="sh-chip" style="margin-top:8px" data-act="dsadd" data-e="${i}">+ Подход</button></div>`).join('')}
    <div class="sh-lbl" style="margin:12px 0 6px">Библиотека упражнений</div><input data-q placeholder="Поиск или свое упражнение" value="${esc(ui.q)}"><div data-exlist>${exList()}</div>
    <div class="sh-row" style="margin-top:14px"><button class="sh-btn ghost" style="flex:1" data-act="dsave">${!d.editId && d.status === 'free' ? 'Закрыть' : 'Сохранить'}</button>${isFuture() ? '' : '<button class="sh-btn" style="flex:1" data-act="dstart">Сохранить и начать</button>'}</div>`);
  }
  if (m === 'ai') {
    const a = ui.ai, sel = (k, arr) => `<div class="sh-seg" style="margin-bottom:12px">${arr.map(([v, t]) => `<button data-act="aiset" data-k="${k}" data-v="${v}" class="${String(a[k]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    return sheet('Программа на ' + dateLabel(selDay()), `<p class="sh-mu" style="margin-bottom:12px">Программа собирается автоматически по вашим параметрам и забитости мышц. Нейросеть здесь не используется.</p><div class="sh-lbl">Цель</div>${goalSel(a)}<div class="sh-lbl">Оборудование</div>${sel('eq', [['gym','Инвентарь + тренажёры'],['none','Без инвентаря']])}<div class="sh-lbl">Время, мин</div>${sel('min', [[20,'20'],[30,'30'],[45,'45'],[60,'60'],[75,'75'],[90,'90']])}<div class="sh-lbl" style="margin-bottom:6px">Акцент на мышцы (пусто — подберу по забитости)</div><div class="sh-row sh-wrap" style="margin-bottom:14px">${Object.keys(GROUPS).map(g => `<button class="sh-chip${a.focus.includes(g) ? ' on' : ''}" data-act="aiset" data-k="focus" data-v="${g}">${GROUPS[g]}</button>`).join('')}</div><button class="sh-btn big" data-act="aigen">Собрать программу</button>`);
  }
    if (m === 'swap') {
    const ex = sess.exercises[ui.swapE], base = find(ex.name), grp = ex.muscles[0];
    const alts = LIB.filter(x => x.m === grp && x.n !== ex.name && !sess.exercises.some(e => e.name === x.n));
    return sheet('Заменить упражнение', `<p class="sh-mu">${esc(ex.name)} — вес невыполненных подходов пересчитается.</p>${alts.length ? alts.map(x => `<button class="sh-item" data-act="swapto" data-n="${esc(x.n)}"><span>${esc(x.n)}<br><span class="sh-mu">${x.w ? x.w + ' кг × ' : ''}${x.r}</span></span><b style="color:${gc(x.m)}">→</b></button>`).join('') : '<p class="sh-mu" style="margin-top:10px">Альтернатив в библиотеке нет.</p>'}`);
  }
  if (m === 'addex') return sheet('Добавить упражнение', `<input data-q placeholder="Поиск или свое упражнение" value="${esc(ui.q)}"><div data-exlist>${exList()}</div>`);
  if (m === 'finish') {
    const min = Math.max(1, Math.round((Date.now() - sess.startedAt) / 6e4)), n = sessSets(sess);
    return sheet('Завершить тренировку', `<div class="sh-stats"><div class="sh-stat"><b>${min}</b>мин</div><div class="sh-stat"><b>${fmtN(sessTon(sess))}</b>кг</div><div class="sh-stat"><b>${n}</b>подх.</div></div><p class="sh-mu" style="margin-bottom:12px">Примерно ${kcalOf(min)} ккал. Привычка «${esc(habitState().title)}» отметится автоматически.</p>${n ? '' : '<p style="color:var(--amb);margin-bottom:12px">Нет выполненных подходов — сохранять нечего.</p>'}<button class="sh-btn big" data-act="fsave" ${n ? '' : 'disabled'}>Сохранить и завершить</button><button class="sh-btn ghost big" style="margin-top:8px" data-act="mclose">Вернуться к тренировке</button>`);
  }
  if (m === 'futnote') return sheet('Тренировка запланирована', `<p class="sh-mu" style="margin-bottom:14px">Это тренировка из запланированных. Выполнять можно только тренировки на сегодня: перейдите на сегодняшний день.</p><button class="sh-btn big" data-act="gotoday">Перейти на сегодня</button>`);
  if (m === 'review') return sheet('Разбор тренировки', (sess && sess.dash ? revHtml() : '') || '<p class="sh-mu">Нет данных для разбора.</p>');
  if (m === 'result') {
    if (sess && sess.dash) {
      const r = resultPreview(), hb = habitState(), pg = wProg(sess), ai = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.8L18.6 9.6l-4.8 1.8L12 16.2l-1.8-4.8-4.8-1.8 4.8-1.8L12 3Z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/></svg>';
      return sheet(sess.saved ? 'Тренировка сохранена' : 'Итоги тренировки', `<div class="sh-stats"><div class="sh-stat"><b>${r.min}</b>мин</div><div class="sh-stat"><b>${fmtN(r.ton)}</b>кг</div><div class="sh-stat"><b>${r.kcal}</b>ккал</div></div>
    <p class="sh-mu" style="margin-top:6px">${r.src === 'timer' ? 'Время взято с секундомера.' : 'Время рассчитано по подходам, повторениям и отдыху между упражнениями.'}</p>${progHtml(pg) || '<p class="sh-mu" style="margin-top:10px">Отметьте подходы, и здесь появятся прогресс и рекорды.</p>'}
    <div class="sh-row" style="gap:8px;margin-top:12px"><button class="sh-btn ghost big" style="flex:1;margin:0" data-act="water" data-v="250">+250 мл воды</button><button class="sh-btn ghost big" style="flex:1;margin:0" data-act="water" data-v="500">+500 мл воды</button></div>
    <button class="sh-btn ghost big" style="margin-top:8px" data-act="food">Добавить перекус</button>
    <div class="sh-row" style="gap:8px;margin-top:12px"><button class="sh-btn big" style="flex:1;margin:0" data-act="rsave">${sess.saved ? 'Обновить запись' : 'Сохранить тренировку'}</button><button class="sh-sq sh-aibtn${sess.review ? ' on' : ''}" data-act="rai" title="Разбор тренировки от ИИ" aria-label="Разбор тренировки от ИИ" style="width:56px;height:56px;flex:none;border-radius:16px;color:var(--lime)">${ai}</button></div>${revHtml()}`);
    }
  }
  if (m === 'result') {
    const r = ui.result, hb = habitState();
    return sheet('Тренировка сохранена', `<div class="sh-stats"><div class="sh-stat"><b>${r.min}</b>мин</div><div class="sh-stat"><b>${fmtN(r.ton)}</b>кг</div><div class="sh-stat"><b>${r.kcal}</b>ккал</div></div>
    <p class="sh-mu">Запись добавлена в дневник тренировок.</p>
    <div class="sh-item"><span>Привычка: ${esc(hb.title)}</span><b style="color:${hb.done ? 'var(--lime)' : 'var(--mu)'}">${hb.done ? 'отмечена' : 'не включена'}</b></div>
    ${!hb.enabled ? '<button class="sh-btn ghost big" style="margin-top:8px" data-act="henable">Включить привычку и отметить</button>' : ''}
    <button class="sh-btn ghost big" style="margin-top:8px" data-act="water">+500 мл воды</button>
    <button class="sh-btn ghost big" style="margin-top:8px" data-act="food">Добавить приём пищи (+${r.kcal} ккал, +25 г белка)</button>
    <button class="sh-btn big" style="margin-top:12px" data-act="rclose">Готово</button>`);
  }
  return '';
}

/* ---------- сборка / отрисовка ---------- */
function paint(keep) {
  if (!root) return; const y = keep ? window.scrollY : null;
  ui.scr = ui.scr || {}; const ab0 = root.querySelector('.sh-abody'); if (ab0 && ui._pk) ui.scr[ui._pk] = ab0.scrollTop;
  root.innerHTML = (ui.screen === 'workout' && sess ? workoutScreen() : dash()) + modalHtml() + (ui.confirmClose && ui.modal ? confirmHtml() : '');
  const ab1 = root.querySelector('.sh-abody'), pk = ab1 ? (ui.ap || 'prog') : null; ui._pk = pk; if (ab1 && pk) ab1.scrollTop = ui.scr[pk] || 0;
  if (y !== null) window.scrollTo(0, y);
  syncTicker();
}
function syncTicker() {
  const need = sess && (ui.screen === 'workout' || (sess.dash && ((sess.tm && sess.tm.since) || (sess.rest && (sess.rest.since || (sess.rest.stopAt && Date.now() - sess.rest.stopAt < 3500))) || sess.exercises.some(e => e.tsince))));
  if (need && !ticker) ticker = setInterval(tick, 1000); else if (!need && ticker) { clearInterval(ticker); ticker = null; }
}
function tick() {
  if (!root || !root.isConnected || root.offsetParent === null || !sess) return;
  root.querySelectorAll('[data-t=sw]').forEach(x => { x.textContent = fmtT(swMs()); });
  if (sess.dash && sess.rest && sess.rest.since && Date.now() - sess.rest.since >= REST_MAX) { restStop(sess); saveSess(); toast2('Отдых ограничен 30 минутами: таймер остановлен', 4000); paint(true); return; }
  if (sess.dash) {
    const live = x => x.dataset.xw === sess.workoutId;
    root.querySelectorAll('[data-xl]').forEach(x => { if (!live(x)) return; const ex = sess.exercises[+x.dataset.xl]; if (ex) x.textContent = fmtT(ex.tsince ? Date.now() - ex.tsince : 0); });
    root.querySelectorAll('[data-xe]').forEach(x => { if (!live(x)) return; const ex = sess.exercises[+x.dataset.xe]; if (ex) x.textContent = fmtT(exMs(ex)); });
    root.querySelectorAll('[data-tt]').forEach(x => { if (live(x)) x.textContent = fmtT(dashMs(sess)); });
    root.querySelectorAll('[data-rt]').forEach(x => { if (live(x)) x.textContent = fmtT(restShow(sess.rest)); });
    root.querySelectorAll('[data-rb]').forEach(x => { if (live(x)) x.textContent = restBadge(sess.rest); });
  }
  const q = s => root.querySelector(s), el = q('[data-t=elapsed]'); if (el) el.textContent = fmtT(Date.now() - sess.startedAt);
  const r = q('[data-t=rest]'); if (r) { const had = !!r.firstElementChild; if (sess.restEnd && sess.restEnd <= Date.now()) { sess.restEnd = null; saveSess(); toast2('Отдых закончен'); try { navigator.vibrate && navigator.vibrate(200); } catch (e) {} } const html = restHtml(); if (html || had) r.innerHTML = html; }
}
function stats() {
  const q = s => root.querySelector(s); const t = q('[data-t=ton]'); if (t) t.textContent = fmtN(sessTon(sess));
  const all = sess.exercises.reduce((a, e) => a + e.sets.length, 0), b = q('[data-t=bar]'); if (b) b.style.width = (all ? sessSets(sess) / all * 100 : 0) + '%';
}

/* ---------- действия ---------- */
function startSess(w) {
  const h = hub(); const ex = JSON.parse(JSON.stringify(w.exercises)).map(e => {
    const pv = prevSets(h, e.name); e.sets.forEach(s => { s.done = false; s.id = uid('s'); }); e.oneRm = prs(h)[e.name] || 0; if (pv && pv.length) { const nw = e.sets.filter(s => s.type !== 'w'); nw.forEach((s, i) => { const p = pv[Math.min(i, pv.length - 1)]; if (num(p.weight) > 0) s.weight = p.weight; }); } return e; });
  sess = {id:uid('ss'),workoutId:w.id,title:w.title,date:todayS(),startedAt:Date.now(),restEnd:null,restTotal:0,ai:null,exercises:ex};
  saveSess(); ui.screen = 'workout'; ui.modal = null; paint(); scrollTo(0, 0);
}
function startRest(sec) { sess.restTotal = sec * 1000; sess.restEnd = Date.now() + sec * 1000; }
function applyQuick(text) {
  const t = text.toLowerCase(); const nums = (t.match(/\d+(?:[.,]\d+)?/g) || []).map(num); if (!nums.length) return toast2('Не нашёл числа: укажите вес и повторы');
  const word = (t.match(/[а-яa-z]+/) || [''])[0].slice(0, 4);
  const ex = sess.exercises.find(e => e.name.toLowerCase().includes(word)) || sess.exercises.find(e => e.sets.some(s => !s.done));
  if (!ex) return toast2('Упражнение не найдено');
  const s = ex.sets.find(x => !x.done); if (!s) return toast2('Все подходы выполнены');
  const wm = t.match(/(\d+(?:[.,]\d+)?)\s*(?:кг)?/), rm = t.match(/на\s*(\d+)/), im = t.match(/(?:запас\S*|rir)\s*(\d+)/);
  s.weight = num(wm ? wm[1] : nums[0]); s.reps = rm ? +rm[1] : Math.round(nums[1] || s.reps); if (im) s.rir = +im[1]; s.done = true; startRest(ex.restSec);
  saveSess(); paint(true); toast2(`${ex.name}: ${s.weight} × ${s.reps}`);
}
function buildProgram() {
  const a = ui.ai, mult = a.goal === 'strength' ? 1.1 : a.goal === 'recomp' ? .9 : 1, n = a.level === 'new' ? 4 : a.level === 'mid' ? 5 : 6;
  const lib = LIB.filter(x => eqOk(a, x)), by = g => lib.filter(x => x.m === g);
  const splits = {2:[['Всё тело A',['chest','back','legs','shoulders','abs','arms']],['Всё тело B',['legs','back','chest','glutes','shoulders','abs']]],
   3:[['Всё тело A',['chest','back','legs','shoulders','abs','arms']],['Всё тело B',['legs','back','chest','glutes','shoulders','abs']],['Всё тело C',['back','chest','legs','arms','shoulders','abs']]],
   4:[['Верх тела A',['chest','back','shoulders','arms','abs']],['Низ тела A',['legs','glutes','abs']],['Верх тела B',['back','chest','shoulders','arms']],['Низ тела B',['legs','glutes','abs']]],
   5:[['Грудь и руки',['chest','chest','shoulders','arms','arms']],['Спина',['back','back','back','arms']],['Ноги',['legs','legs','glutes','legs','abs']],['Плечи и пресс',['shoulders','shoulders','chest','abs']],['Всё тело',['legs','back','chest','shoulders','abs']]]}[+a.days];
  const out = splits.map(([title, groups], di) => { const used = new Set(), names = []; for (const g of groups.slice(0, n)) { const c = by(g); const x = c.find(z => !used.has(z.n) && (c.indexOf(z) + di) % Math.max(1, c.length) === di % Math.max(1, c.length)) || c.find(z => !used.has(z.n)); if (x) { used.add(x.n); names.push(x.n); } } const w = mkW(title, names, 'ai', {meso:'Конструктор · ' + ({hyper:'гипертрофия',strength:'сила',recomp:'рекомпозиция'})[a.goal]});
    w.exercises.forEach(e => { const l = find(e.name); const reps = a.goal === 'strength' ? 5 : a.goal === 'recomp' ? 12 : l.r; e.sets.forEach(s => { if (s.type === 'n') { s.reps = reps; s.weight = l.w ? r05(l.w * mult) : 0; } }); if (a.goal === 'strength' && l.rest < 150) e.restSec = l.rest + 30; }); return w; });
  return out;
}
function syncEntries(rec) {
  try { commit(st => {
    const W = window.FoodWorkoutsStore; if (!st.workouts && W) st.workouts = W.empty(); if (!st.workouts) return;
    const backup = JSON.stringify(st.workouts), pre = 'hub-' + rec.id + '-', total = rec.exercises.reduce((a, e) => a + e.sets.length, 0);
    st.workouts.entries = st.workouts.entries.filter(e => !String(e.id).startsWith(pre));
    rec.exercises.forEach((e, i) => { const ws = e.sets.filter(x => x.type !== 'w'), use = ws.length ? ws : e.sets; st.workouts.entries.push({id:pre + i,kind:'strength',name:e.name,minutes:Math.min(1440, Math.max(1, Math.round(rec.minutes * e.sets.length / total))),sets:use.length,reps:Math.max(1, Math.round(use.reduce((a, x) => a + x.reps, 0) / use.length)),weight:Math.min(10000, Math.max(...use.map(x => x.weight))),muscleGroup:null,notes:'Тренировка: ' + rec.title,date:rec.date}); });
    try { if (W && W.validate) W.validate(st.workouts); } catch (e) { st.workouts = JSON.parse(backup); }
  }); } catch (e) {}
}
const GOALS = {
  hyper:{t:'Гипертрофия',s:[3,5],reps:null,rest:1,rir:2,meso:'гипертрофия'},
  strength:{t:'Сила',s:[4,6],reps:5,rest:1.25,rir:1,meso:'сила',minRest:150},
  recomp:{t:'Рекомпозиция',s:[3,4],reps:12,rest:.8,rir:2,meso:'рекомпозиция',maxRest:75},
  lose:{t:'Похудение',s:[3,4],reps:15,rest:.6,rir:3,meso:'похудение',maxRest:45},
  endur:{t:'Выносливость',s:[3,5],reps:18,rest:.55,rir:3,meso:'силовая выносливость',maxRest:40},
  tone:{t:'Тонус',s:[3,4],reps:14,rest:.7,rir:3,meso:'тонус и форма',maxRest:60},
  mobility:{t:'Здоровье и осанка',s:[2,3],reps:15,rest:.6,rir:4,meso:'здоровье и осанка',maxRest:45}
};
const eqOk = (a, x) => a.eq === 'none' ? x.e === 'bw' : true;
const goalSel = a => `<div class="sh-row sh-wrap" style="margin-bottom:12px">${Object.keys(GOALS).map(k => `<button class="sh-chip${a.goal === k ? ' on' : ''}" data-act="aiset" data-k="goal" data-v="${k}">${GOALS[k].t}</button>`).join('')}</div>`;
function exParams(l, a) {
  const G = GOALS[a.goal] || GOALS.hyper, reps = G.reps || l.r;
  let rest = Math.round(l.rest * G.rest / 5) * 5;
  if (G.minRest && l.w >= 40) rest = Math.max(rest, G.minRest); else if (G.minRest) rest = Math.max(rest, l.rest);
  if (G.maxRest) rest = Math.min(rest, G.maxRest);
  rest = Math.max(30, rest);
  const sp = Math.round(reps * 3.5) + 5;
  const w = l.w ? r05(l.w * (a.goal === 'strength' ? 1.1 : a.goal === 'hyper' ? 1 : a.goal === 'recomp' ? .9 : .75)) : 0;
  return {reps, rest, sp, w, warm: l.w >= 40 && (a.goal === 'strength' || a.goal === 'hyper')};
}
const exSec = (p, n) => 50 + (p.warm ? 40 + 45 : 0) + n * p.sp + (n - 1) * p.rest;
function buildDay() {
  const a = ui.ai, h = hub(), rec = recovery(h), d = selDay(), G = GOALS[a.goal] || GOALS.hyper;
  const ng = a.min <= 30 ? 2 : a.min <= 60 ? 3 : 4;
  let groups = a.focus.length ? a.focus.slice() : Object.keys(GROUPS).filter(g => g !== 'abs').sort((x, y) => rec[x] - rec[y]).slice(0, ng);
  if (!a.focus.length && a.min >= 45 && ['lose', 'endur', 'tone'].includes(a.goal)) groups.push('abs');
  const lib = LIB.filter(x => eqOk(a, x)), pools = groups.map(g => lib.filter(x => x.m === g).sort((x, y) => (y.w >= 40) - (x.w >= 40))).filter(p => p.length);
  if (!pools.length) return null;
  const budget = Math.max(10, a.min - 5) * 60, chosen = []; let used = 0;
  for (let i = 0; i < 40 && chosen.length < 12; i++) {
    const pool = pools[i % pools.length], x = pool.find(z => !chosen.some(c => c.l === z));
    if (!x) { if (pools.every(p => p.every(z => chosen.some(c => c.l === z)))) break; continue; }
    const p = exParams(x, a), t = exSec(p, G.s[0]);
    if (used + t > budget) { if (chosen.length >= 2 || i > pools.length * 3) break; continue; }
    chosen.push({l:x, p, n:G.s[0]}); used += t;
  }
  if (!chosen.length) { const x = pools[0][0], p = exParams(x, a); chosen.push({l:x, p, n:2}); used = exSec(p, 2); }
  for (let grow = true; grow;) { grow = false; for (const c of chosen) { if (c.n < G.s[1] && used + c.p.sp + c.p.rest <= budget) { c.n++; used += c.p.sp + c.p.rest; grow = true; } } }
  const total = used + 300, w = mkW('Программа на ' + dateLabel(d), chosen.map(c => c.l.n), 'ai', {meso:'Авто-подбор · ' + G.meso + ' · ≈' + Math.round(total / 60) + ' мин', forDate:d});
  w.exercises.forEach((e, i) => { const c = chosen[i], p = c.p, warm = e.sets.filter(z => z.type === 'w'); e.sets = (p.warm ? warm : []).concat(Array.from({length:c.n}, () => ({id:uid('s'), type:'n', weight:p.w, reps:p.reps, rir:G.rir, done:false}))); if (p.warm && e.sets[0] && e.sets[0].type === 'w') e.sets[0].weight = r05(p.w * .5); e.restSec = p.rest; });
  w.estMin = Math.round(total / 60);
  return w;
}
function showPrev(w) {
  ui.apw = w; ui.pve = {id:'__ai', list:w.exercises}; ui.pved = null; ui.apAdd = false; ui.pg = 'all';
  ui.back = 'auto'; ui.modal = 'addmenu'; ui.ap = 'aprev'; ui.aq = ''; paint(true);
}
function prevMin(list) {
  const sec = list.reduce((a, e) => { const ws = e.sets.filter(z => z.type !== 'w'), n = ws.length || 1, r = ws[0] ? ws[0].reps : 10, wm = e.sets.length - ws.length;
    return a + 50 + wm * 85 + n * (Math.round(r * 3.5) + 5) + (n - 1) * (e.restSec || 60); }, 0);
  return Math.round(sec / 60) + 5;
}
function addExDay(name, l, pre) {
  const d = selDay(), h0 = hub(), pv = planOf(h0, d), planned = pv && pv !== 'rest' ? h0.workouts.find(x => x.id === pv) : null;
  const base = (ui.selDay === d && h0.workouts.find(x => x.id === ui.sel)) || planned || (d === todayS() && pv !== 'rest' ? suggest(h0, recovery(h0)) : null);
  const ex = pre || (l ? mkEx(l) : newEx(name)); let target;
  setHub(h => {
    if (base && base.forDate === d) target = h.workouts.find(x => x.id === base.id);
    else { target = base ? JSON.parse(JSON.stringify(base)) : {title:'Тренировка',src:'manual',tags:[],exercises:[]}; target.id = uid('w'); target.forDate = d; h.workouts.push(target); }
    target.exercises.push(ex); target.tags = [...new Set(target.exercises.flatMap(e => e.muscles))]; replaceOnDay(h, d, base && base.id, target.id);
  });
  if (target) setSel(target.id);
  toast2('Добавлено: ' + ex.name);
}
function saveSessEdit() { const d = ui.sdraft; d.exercises.forEach(x => { x.sets = x.sets.map(z => ({...z, weight:Math.min(10000, Math.max(0, num(z.weight))), reps:Math.max(1, Math.round(num(z.reps)) || 1)})); }); const ex = d.exercises.filter(x => x.sets.length); if (!ex.length) return toast2('Оставьте хотя бы один подход или удалите тренировку'); let rec = null; setHub(h => { const x = h.sessions.find(z => z.id === d.id); if (x) { x.exercises = ex; rec = x; } }); if (rec) syncEntries(rec); ui.modal = null; ui.sdraft = null; paint(true); toast2('Изменения сохранены');}
function finish() {
  if (sess.dash) { if (sess.tm && sess.tm.since) { sess.tm.acc += Date.now() - sess.tm.since; sess.tm.since = null; } sess.exercises.forEach(o => { if (o.tsince) stopEx(sess, o); }); restStop(sess); const m0 = dashMin(); sess.startedAt = Date.now() - m0 * 6e4; }
  const min = Math.max(1, Math.round((Date.now() - sess.startedAt) / 6e4)), ton = sessTon(sess), kcal = kcalOf(min), total = sessSets(sess);
  const rec = {id:sess.id,workoutId:sess.workoutId,title:sess.title,date:sess.date,startedAt:sess.startedAt,endedAt:Date.now(),minutes:min,review:sess.review || null, dash:!!sess.dash, pr:sess.dash ? wProg(sess).filter(x => x.pr).map(x => x.name) : [], timeSrc:sess.dash ? (swMs() >= 30000 ? 'timer' : 'plan') : 'clock', exercises:sess.exercises.map(e => ({name:e.name,muscles:e.muscles,total:(e.sets.filter(z => z.type !== 'w').length || e.sets.length),sets:doneSets(e).map(s => ({type:s.type,weight:num(s.weight),reps:Math.round(num(s.reps)),rir:Math.round(num(s.rir))}))})).filter(e => e.sets.length),missG:sess.exercises.filter(e => !doneSets(e).length).map(e => e.muscles[0]),snap:sess.dash ? JSON.parse(JSON.stringify(sess.exercises)) : undefined,rest:sess.dash && sess.rest ? {ms:sess.rest.acc, n:sess.rest.n, laps:sess.rest.laps || []} : undefined};
  setHub(h => { h.sessions = h.sessions.filter(x => x.id !== rec.id); h.sessions.forEach(x => { if (x.snap && x.date !== rec.date) delete x.snap; }); h.sessions.push(rec); });
  syncEntries(rec);
  markHabit(false);
  if (sess.dash) { sess.saved = true; sess.asked = true; } else sess = null;
  saveSess(); ui.screen = 'dash';
  if (rec.dash) { ui.modal = null; ui.rev = null; paint(true); toast2('Данные сохранены', 3000); return; }
  ui.result = {min, ton, kcal}; ui.modal = 'result'; paint(); scrollTo(0, 0);
}
function markHabit(enable) {
  try { commit(st => {
    const p = st.profile; if (!p) return; const items = (p.habitsV2 = p.habitsV2 || {version:1,items:{}}).items = p.habitsV2.items || {};
    if (!items[HABIT] || !items[HABIT].enabled) { if (!enable) return; items[HABIT] = {enabled:true,target:'',schedule:'daily',time:''}; }
    const c = items[HABIT], d = todayS(), t = st.habitTracker = st.habitTracker || {version:1,records:{}}; t.records = t.records || {}; t.records[d] = t.records[d] || {};
    t.records[d][HABIT] = {done:true,updatedAt:new Date().toISOString(),title:habitState().title,schedule:c.schedule || 'daily',time:c.time || '',target:c.target || ''};
  }); } catch (e) { toast2('Не удалось отметить привычку'); }
}
function addWater(ml) { ml = ml || 500; try { commit(st => { st.water = st.water || {}; st.water[todayS()] = (Number(st.water[todayS()]) || 0) + 500; }); toast2('Добавлено ' + ml + ' мл воды'); } catch (e) { toast2('Не удалось добавить воду'); } }
function openDraft(d) { ui.draft = d || {title:'Своя тренировка',status:'today',exercises:[]}; ui.snap = JSON.stringify(ui.draft); ui.confirmClose = false; ui.q = ''; ui.modal = 'manual'; paint(true); }
function saveDraft(start) {
  const d = ui.draft; if (!d.exercises.length) return toast2('Добавьте хотя бы одно упражнение');
  const w = {id:uid('w'),title:(d.title || 'Своя тренировка').trim(),src:'manual',tags:[...new Set(d.exercises.flatMap(e => e.muscles))],exercises:d.exercises.map(e => ({...e,sets:e.sets.map(s => ({...s,weight:num(s.weight),reps:Math.round(num(s.reps)) || 1}))}))};
  if (d.editId) {
    if (d.scope === 'all') { w.id = d.editId; const old = hub().workouts.find(x => x.id === d.editId); if (old) { w.src = old.src; if (old.meso) w.meso = old.meso; } setHub(h => { h.workouts = h.workouts.map(x => x.id === d.editId ? w : x); }); setSel(w.id); }
    else { w.forDate = selDay(); setHub(h => { h.workouts.push(w); replaceOnDay(h, selDay(), d.editId, w.id); }); setSel(w.id); }
  } else if (d.status !== 'free') { setHub(h => { h.workouts.push(w); }); if (d.status === 'today') { assignDate(w.id); setSel(w.id); } }
  ui.modal = null; ui.draft = null;
  if (start && !isFuture()) startSess(w); else { paint(); toast2(d.status === 'free' ? 'Черновик закрыт' : d.editId ? 'Изменения сохранены' : 'Тренировка сохранена'); }
}
function newEx(name, groups, l) { return l ? mkEx(l) : {id:uid('e'),name,muscles:groups || ['chest'],tempo:'2-0-1',restSec:90,sets:[0,1,2].map(() => ({id:uid('s'),type:'n',weight:0,reps:10,rir:2,done:false}))}; }

function onClick(ev) {
  if (ev.target.closest && ev.target.closest('a.sh-yt')) return;
  if (swSupp && Date.now() - swSupp < 700) { swSupp = 0; return; }
  if (ui.swk && !(ev.target.closest && ev.target.closest('.sh-swact'))) { ui.swk = null; paint(true); return; }
  const t = ev.target.closest('[data-act]'); if (!t || !root.contains(t)) return;
  if (t.classList.contains('sh-modal') && ev.target !== t) return;
  const a = t.dataset.act, e = +t.dataset.e, s = +t.dataset.s, v = t.dataset.v, id = t.dataset.id;
  if (['dopen','dset','dtog','dchk','rai','dsw','dswr','dfin','dswo','rtog','dsadd'].includes(a) && selDay() > todayS()) { ui.modal = 'futnote'; paint(true); return; }
  if ((a === 'dtog' || a === 'dchk' || a === 'dexall') && !ui.addOk) {
    const w0 = hub().workouts.find(x => x.id === id), base0 = dSess(w0) || snapSess(w0), ex0 = base0 && base0.saved && base0.exercises[e];
    if (ex0) { const will = a === 'dtog' ? !(ex0.sets[s] && ex0.sets[s].done) : true; if (will) { ui.confirmAdd = {a, id, e, s}; ui.modal = 'addmore'; paint(true); return; } }
  }
  switch (a) {
    case 'mode': setHub(h => { h.mode = v; }); paint(true); break;
    case 'sel': setSel(id); paint(true); break;
    case 'start': { const w = hub().workouts.find(x => x.id === id); if (!w) break; if (sess && !confirm('Текущая тренировка будет заменена. Продолжить?')) break; startSess(w); break; }
    case 'dopen': { const w = hub().workouts.find(x => x.id === id); if (!w || !dashSess(w)) break; ui.dopen = ui.dopen === e ? null : e; paint(true); break; }
    case 'dset': { const w = hub().workouts.find(x => x.id === id), ss = dSess(w), z = ss && ss.exercises[e] && ss.exercises[e].sets[s]; if (!z) break; const dl = +t.dataset.d; ss.saved = false; if (t.dataset.k === 'w') z.weight = Math.max(0, Math.round((num(z.weight) + dl * 2.5) * 10) / 10); else z.reps = Math.max(1, Math.round(num(z.reps)) + dl); saveSess(); paint(true); break; }
    case 'dtog': { const w = hub().workouts.find(x => x.id === id), ss = dSess(w), z = ss && ss.exercises[e] && ss.exercises[e].sets[s]; if (!z) break; if (z.done) unmarkSet(ss.exercises[e], z); else markSet(ss.exercises[e], z); ss.saved = false; saveSess(); paint(true); maybeAsk(); break; }
    case 'dexall': { const w = hub().workouts.find(x => x.id === id), ss = dSess(w), ex = ss && ss.exercises[e]; if (!ex) break; const all = ex.sets.every(z => z.done); ex.sets.forEach(z => { z.done = !all; }); if (!all) ui.dopen = null; saveSess(); paint(true); break; }
    case 'dchk': { const w = hub().workouts.find(x => x.id === id), ss = dashSess(w), ex = ss && ss.exercises[e]; if (!ex) break; const z0 = ex.sets.find(z => !z.done) || extraSet(ex); markSet(ex, z0); ss.saved = false; saveSess(); paint(true); maybeAsk(); break; }
    case 'rsave': if (!sess || !sess.dash) break; if (!sessSets(sess)) { toast2('Отметьте выполненные упражнения'); break; } finish(); break;
    case 'rai': { if (id) { const w = hub().workouts.find(x => x.id === id), ss = dashSess(w); if (!ss) break; if (!ss.review && !sessSets(ss)) { toast2('Отметьте выполненные упражнения'); break; } ui.modal = 'review'; } reviewRun(); break; }
    case 'gotoday': { ui.modal = null; ui.dopen = null; ui.selDay = null; try { day = todayS(); } catch (x) { } if (typeof window.render === 'function') window.render(); else paint(true); break; }
    case 'dswo': ui.swOpen = !ui.swOpen; paint(true); break;
    case 'dsw': { const w = hub().workouts.find(x => x.id === id), ss = dashSess(w); if (!ss) break; if (ss.tm.since) { ss.tm.acc += Date.now() - ss.tm.since; ss.tm.since = null; } else ss.tm.since = Date.now(); saveSess(); paint(true); break; }
    case 'dswr': { const w = hub().workouts.find(x => x.id === id), ss = dSess(w); if (!ss) break; ss.tm = {acc:0, since:null}; saveSess(); paint(true); break; }
    case 'dfin': { const w = hub().workouts.find(x => x.id === id), ss = dSess(w) || (snapSess(w) && dashSess(w)); if (!ss || !sessSets(ss)) { toast2('Отметьте выполненные упражнения'); break; } ui.dopen = null; sess = ss; finish(); break; }
    case 'resume': ui.screen = 'workout'; paint(); break;
    case 'back': ui.screen = 'dash'; paint(); break;
    case 'editw': { const w = hub().workouts.find(x => x.id === id); if (!w) break; openDraft({title:w.title,status:'template',editId:w.id,scope:'date',exercises:JSON.parse(JSON.stringify(w.exercises)).map(e => { e.sets.forEach(z => { z.done = false; }); return e; })}); break; }
    case 'dscope': ui.draft.scope = v; paint(true); break;
    case 'sedit': { const x = hub().sessions.find(z => z.id === id); if (!x) break; ui.sdraft = {id, exercises:JSON.parse(JSON.stringify(x.exercises))}; ui.ssnap = JSON.stringify(ui.sdraft); ui.confirmClose = false; ui.modal = 'sedit'; paint(true); break; }
    case 'sxrem': ui.sdraft.exercises.splice(e, 1); paint(true); break;
    case 'ssdel': ui.sdraft.exercises[e].sets.splice(s, 1); if (!ui.sdraft.exercises[e].sets.length) ui.sdraft.exercises.splice(e, 1); paint(true); break;
    case 'sdelall': if (!confirm('Удалить тренировку из истории и дневника?')) break; { const sid = ui.sdraft.id, x = hub().sessions.find(z => z.id === sid); setHub(h => { h.sessions = h.sessions.filter(z => z.id !== sid); }); if (x) syncEntries({...x, exercises:[]}); } ui.modal = null; ui.sdraft = null; paint(); toast2('Тренировка удалена'); break;
    case 'ssave': saveSessEdit(); break;
    case 'rep': { const t0 = dtl(selDay()); ui.rep = {wid:id, every:7, wd:[], len:8, mode:'cycle', dates:[], cm:dkey(new Date(t0.getFullYear(), t0.getMonth(), 1))}; } ui.modal = 'rep'; paint(true); break;
    case 'repset': { const r = ui.rep, k = t.dataset.k; if (k === 'wd') { const i = +v, j = r.wd.indexOf(i); if (j < 0) r.wd.push(i); else r.wd.splice(j, 1); } else r[k] = k === 'every' && v === 'wd' ? 'wd' : +v; paint(true); break; }
    case 'repmode': ui.rep.mode = v; paint(true); break;
    case 'repmon': { const c = dtl(ui.rep.cm); ui.rep.cm = dkey(new Date(c.getFullYear(), c.getMonth() + (+t.dataset.d), 1)); paint(true); break; }
    case 'repdate': { const L = ui.rep.dates, i = L.indexOf(v); if (i < 0) L.push(v); else L.splice(i, 1); paint(true); break; }
    case 'repsave': { const r = ui.rep;
      if (r.mode === 'dates') { if (!r.dates.length) { toast2('Выберите хотя бы одну дату'); break; } const ds = r.dates.filter(x => x >= todayS()); let rp = 0; setHub(h => { ds.forEach(x => { if (h.dated[x] && h.dated[x] !== r.wid) rp++; h.dated[x] = r.wid; }); }); toast2('Тренировка добавлена на ' + ds.length + ' ' + plural(ds.length, 'дату', 'даты', 'дат') + (rp ? ', заменено: ' + rp : '')); ui.modal = null; paint(true); break; } if (r.every === 'wd' && !r.wd.length) { toast2('Выберите хотя бы один день недели'); break; } const st = selDay(), u = r.len ? (() => { const d = dtl(st); d.setDate(d.getDate() + r.len * 7 - 1); return dkey(d); })() : null; setHub(h => { h.repeats.push({id:uid('r'), wid:r.wid, start:st, every:r.every === 'wd' ? null : r.every, wd:r.every === 'wd' ? r.wd.slice().sort() : null, until:u}); }); toast2('Повторение включено'); ui.modal = null; paint(true); break; }
    case 'repdel': setHub(h => { h.repeats = h.repeats.filter(x => x.id !== id); }); paint(true); break;
    case 'pved': { const i = +t.dataset.i; ui.pved = ui.pved === i ? null : i; paint(true); break; }
    case 'pvdel': { const i = +t.dataset.i; if (ui.pve) { ui.pve.list.splice(i, 1); ui.pved = null; } paint(true); break; }
    case 'pvs': { const ex = ui.pve && ui.pve.list[+t.dataset.i]; if (!ex) break; exAdjust(ex, t.dataset.k, +t.dataset.d); paint(true); break; }
    case 'pvadd': { const x = progList().find(z => z.id === id); if (!x) break; const pe = ui.pve;
      if (pe && pe.id === id) {
        if (!pe.list.length) { toast2('В программе не осталось упражнений'); break; }
        const ex = JSON.parse(JSON.stringify(pe.list)); ex.forEach(q => { q.id = uid('e'); q.sets.forEach(z => { z.id = uid('s'); z.done = false; }); });
        const w = {id:uid('w'), title:x.title, src:'manual', tags:[...new Set(ex.flatMap(q => q.muscles))], exercises:ex, forDate:selDay()};
        setHub(hh => { hh.workouts.push(w); addToDay(hh, selDay(), w.id); }); setSel(w.id);
      } else if (x.mine) { assignDate(id); setSel(id); }
      else { const pr = PRESETS.find(z => z.id === id); if (!pr) break; setHub(hh => { if (!hh.workouts.some(z => z.id === id)) hh.workouts.push(mkW(pr.title, pr.names, 'preset', {id, meso:'Готовая программа'})); addToDay(hh, selDay(), id); }); setSel(id); }
      ui.pve = null; ui.pved = null; ui.modal = null; paint(true); toast2('Программа добавлена на ' + dateLabel(selDay())); break; }
    case 'presetpick': { const pr = PRESETS.find(x => x.id === id); setHub(h => { if (!h.workouts.some(x => x.id === id)) h.workouts.push(mkW(pr.title, pr.names, 'preset', {id, meso:'Готовая программа'})); addToDay(h, selDay(), id); }); setSel(id); ui.modal = null; paint(true); toast2('Программа добавлена на ' + dateLabel(selDay())); break; }
    case 'plan': ui.modal = 'plan'; paint(true); break;
    case 'addmenu': if (selDay() < todayS()) { toast2('На прошедшую дату добавить нельзя'); break; } ui.modal = 'addmenu'; ui.ap = null; ui.xsel = []; ui.xtpl = null; ui.xed = null; ui.scr = {}; ui._pk = null; ui.aq = ''; ui.aiErr = ''; ui.np = {name:'', sel:[], cfg:{}, edit:null}; paint(true); break;
    case 'apanel': if (v === 'auto') { try { const p = S.sports && S.sports.profile; if (p) { ui.ai.goal = p.goal === 'strength' ? 'strength' : 'hyper'; ui.ai.eq = /без/i.test(p.equipment || '') ? 'none' : 'gym'; const mm = Number(p.minutes); if (mm) ui.ai.min = mm <= 30 ? 30 : mm <= 45 ? 45 : mm <= 60 ? 60 : 75; } } catch (x) {} } ui.ap = ui.ap === v ? null : v; ui.back = null; (ui.scr = ui.scr || {})[ui.ap || 'prog'] = 0; paint(true); break;
    case 'aback': ui.ap = ui.back || null; ui.back = null; paint(true); break;
    case 'libm': ui.libm = v; paint(true); break;
    case 'catset': ui.cat = v; ui.cg = 'all'; paint(true); break;
    case 'catg': ui.cg = ui.cg === v ? 'all' : v; paint(true); break;
    case 'catfo': ui.cfo = !ui.cfo; paint(true); break;
    case 'catreset': ui.cf = {equipment:[], level:[], place:[], format:[]}; paint(true); break;
    case 'catf': { const k = t.dataset.k, f = catF(), a2 = f[k] || (f[k] = []), i2 = a2.indexOf(v); if (i2 >= 0) a2.splice(i2, 1); else a2.push(v); paint(true); break; }
    case 'ptab': ui.ptab = v; paint(true); break;
    case 'axpick': { const l = find(t.dataset.n); if (!l) break; ui.cfg = Object.assign({n:l.n}, autoDose(l)); ui.back = ui.aq.trim() ? null : ui.ap; ui.aq = ''; ui.ap = 'cfg'; (ui.scr = ui.scr || {}).cfg = 0; paint(true); break; }
    case 'cfgs': { const k = t.dataset.k, dl = +t.dataset.d, c = ui.cfg; if (k === 'sets') c.sets = Math.min(99, Math.max(1, num(c.sets) + dl)); else if (k === 'reps') c.reps = Math.min(999, Math.max(1, num(c.reps) + dl)); else c.w = Math.min(999, Math.max(0, Math.round(num(c.w)) + dl)); paint(true); break; }
    case 'cfgbw': { const l = find(ui.cfg.n); ui.cfg.w = ui.cfg.w ? 0 : (l.w || 20); paint(true); break; }
    case 'cfgadd': { const c = ui.cfg, l = find(c.n), ex = xSelEx(l, c.sets, c.reps, c.w); doseSave(c.n, c.sets, c.reps, c.w); ui.xsel = ui.xsel || []; const ix = ui.xsel.findIndex(q => q.name === c.n); if (ix >= 0) ui.xsel[ix] = ex; else ui.xsel.push(ex); ui.ap = ui.back || 'lib'; ui.back = null; ui.cfg = null; paint(true); toast2('В тренировке упражнений: ' + ui.xsel.length); break; }
    case 'cfgm': { ui.libm = v; ui.ap = 'lib'; ui.back = null; ui.cfg = null; (ui.scr = ui.scr || {}).lib = 0; paint(true); break; }
    case 'xsel': { const l = find(t.dataset.n); if (!l) break; ui.xsel = ui.xsel || []; const ix = ui.xsel.findIndex(q => q.name === l.n); if (ix >= 0) ui.xsel.splice(ix, 1); else ui.xsel.push(xSelEx(l)); paint(true); break; }
    case 'xtpl': { if (!(ui.xsel || []).length) { toast2('Выберите хотя бы одно упражнение'); break; } const td = todayS(); ui.xtpl = {title:'Своя тренировка', date:selDay() >= td ? selDay() : td, every:0, wd:[], len:4, repOpen:false, editName:false}; ui.xed = null; ui.back = 'lib'; ui.ap = 'xtpl'; paint(true); break; }
    case 'xname': ui.xtpl.editName = true; paint(true); break;
    case 'xnameok': ui.xtpl.editName = false; if (!ui.xtpl.title.trim()) ui.xtpl.title = 'Своя тренировка'; paint(true); break;
    case 'xday': { const dd = dtl(todayS()); dd.setDate(dd.getDate() + (+v)); ui.xtpl.date = dkey(dd); paint(true); break; }
    case 'xrep': ui.xtpl.repOpen = !ui.xtpl.repOpen; paint(true); break;
    case 'xrset': { const x = ui.xtpl, k = t.dataset.k; if (k === 'wd') { const i = +v, j = x.wd.indexOf(i); if (j < 0) x.wd.push(i); else x.wd.splice(j, 1); } else if (k === 'every') x.every = v === 'wd' ? 'wd' : +v; else x.len = +v; paint(true); break; }
    case 'xed': { const i = +t.dataset.i; ui.xed = ui.xed === i ? null : i; paint(true); break; }
    case 'xdel': { const i = +t.dataset.i; ui.xsel.splice(i, 1); ui.xed = null; if (!ui.xsel.length) { ui.ap = 'lib'; ui.xtpl = null; } paint(true); break; }
    case 'xs': { const ex = ui.xsel[+t.dataset.i]; if (!ex) break; exAdjust(ex, t.dataset.k, +t.dataset.d); paint(true); break; }
    case 'xtadd': { const x = ui.xtpl, list = ui.xsel || []; if (!x || !list.length) break;
      if (x.date < todayS()) { toast2('На прошедшую дату добавить нельзя'); break; }
      if (x.every === 'wd' && !x.wd.length) { toast2('Выберите хотя бы один день недели'); break; }
      list.forEach(doseSaveEx);
      const ex = JSON.parse(JSON.stringify(list)); ex.forEach(q => { q.id = uid('e'); q.sets.forEach(z => { z.id = uid('s'); z.done = false; }); });
      const d = x.date, rp = x.every ? {every:x.every, wd:x.wd.slice().sort(), len:x.len} : null;
      const w = {id:uid('w'), title:(x.title || '').trim() || 'Своя тренировка', src:'manual', tags:[...new Set(ex.flatMap(q => q.muscles))], exercises:ex}; if (!rp) w.forDate = d;
      const until = rp && rp.len ? (() => { const dd = dtl(d); dd.setDate(dd.getDate() + rp.len * 7 - 1); return dkey(dd); })() : null;
      setHub(h => { h.workouts.push(w); if (rp) h.repeats.push({id:uid('r'), wid:w.id, start:d, every:rp.every === 'wd' ? null : rp.every, wd:rp.every === 'wd' ? rp.wd : null, until}); addToDay(h, d, w.id); });
      if (d === selDay()) setSel(w.id);
      const msg = 'Тренировка успешно запланирована на ' + dateLabel(d) + (rp ? ', повтор: ' + repDesc({every:rp.every, wd:rp.wd, len:rp.len}) : '');
      ui.xsel = []; ui.xtpl = null; ui.xed = null; ui.modal = null; ui.ap = null; paint(true); toast2(msg, 4000); break; }
    case 'afav': favToggle(t.dataset.k, t.dataset.v); paint(true); break;
    case 'apv': ui.pvStick = false; ui.pve = null; ui.pved = null; ui.pv = id; ui.back = ui.aq.trim() ? null : ui.ap; ui.aq = ''; ui.ap = 'pv'; paint(true); break;
    case 'acust': { const nm = ui.aq.trim(); if (!nm) break; addExDay(nm, null); ui.aq = ''; paint(true); break; }
    case 'pgm': ui.pg = v; paint(true); break;
    case 'npe': { const n2 = t.dataset.n, np = ui.np; if (np.edit && np.edit.n === n2) { np.edit = null; paint(true); break; } const l = find(n2), c = np.cfg[n2]; np.edit = c ? {n:n2, sets:c.sets, reps:c.reps, w:c.w} : {n:n2, sets:3, reps:l ? l.r : 10, w:l ? l.w : 0}; paint(true); break; }
    case 'nps': { const e2 = ui.np.edit; if (!e2) break; const k = t.dataset.k, dl = +t.dataset.d; if (k === 'sets') e2.sets = Math.max(1, Math.min(10, e2.sets + dl)); else if (k === 'reps') e2.reps = Math.max(1, Math.min(60, e2.reps + dl)); else e2.w = Math.max(0, Math.round((e2.w + dl * 2.5) * 10) / 10); paint(true); break; }
    case 'npbw': { const e2 = ui.np.edit; if (!e2) break; const l = find(e2.n); e2.w = e2.w ? 0 : ((l && l.w) || 20); paint(true); break; }
    case 'npok': { const np = ui.np, e2 = np.edit; if (!e2) break; np.cfg[e2.n] = {sets:e2.sets, reps:e2.reps, w:e2.w}; if (!np.sel.includes(e2.n)) np.sel.push(e2.n); np.edit = null; paint(true); toast2('Добавлено: ' + e2.n); break; }
    case 'npcancel': ui.np.edit = null; paint(true); break;
    case 'nprm': { const np = ui.np, e2 = np.edit; if (!e2) break; np.sel = np.sel.filter(z => z !== e2.n); delete np.cfg[e2.n]; np.edit = null; paint(true); break; }
    case 'npt': { const n2 = t.dataset.n, i = ui.np.sel.indexOf(n2); if (i < 0) ui.np.sel.push(n2); else ui.np.sel.splice(i, 1); paint(true); break; }
    case 'npsave': { const np = ui.np; if (!np.name.trim() || !np.sel.length) break; const w = mkW(np.name.trim(), np.sel, 'manual'); w.exercises.forEach(q => { const c = np.cfg[q.name]; if (c) q.sets = Array.from({length:c.sets}, () => ({id:uid('s'),type:'n',weight:c.w,reps:c.reps,rir:2,done:false})); }); setHub(h => { h.workouts.push(w); addToDay(h, selDay(), w.id); }); setSel(w.id); ui.modal = null; ui.np = {name:'', sel:[], cfg:{}, edit:null}; paint(true); toast2('Программа сохранена и добавлена на ' + dateLabel(selDay())); break; }
    case 'dayex': ui.q = ''; ui.modal = 'dayex'; paint(true); break;
    case 'favs': ui.modal = 'favs'; paint(true); break;
    case 'favpick': assignDate(id); setSel(id); toast2('Программа добавлена на ' + dateLabel(selDay())); ui.modal = null; paint(true); break;
    case 'delplan': { const h = hub(), d = selDay(), wid = planOf(h, d), wo = h.workouts.find(z => z.id === id), sg = wo ? wSig(wo) : null;
      const exL = h.extra[d] || [], pw = wid && wid !== 'rest' ? h.workouts.find(z => z.id === wid) : null;
      const exId = exL.includes(id) ? id : (sg ? exL.find(z => { const q = h.workouts.find(y => y.id === z); return q && wSig(q) === sg; }) : null);
      const isPrim = !exId && pw && (id === wid || (sg && wSig(pw) === sg));
      const clr = () => { ui.sel = null; ui.selDay = null; };
      if (exId) { dropDaySessions(sameIds(h, exId), d); setHub(x => { x.extra[d] = (x.extra[d] || []).filter(z => z !== exId); if (!x.extra[d].length) delete x.extra[d]; }); clr(); toast2('Удалено из плана'); paint(true); break; }
      if (!isPrim) { if (id) dropDaySessions(sameIds(h, id), d); if (!wid) setHub(x => { x.dated[d] = 'rest'; }); clr(); toast2('Убрано'); paint(true); break; }
      const ids = sameIds(h, wid);
      const dup = h.repeats.some(r => ids.includes(r.wid)) || Object.keys(h.dated).some(k => k > d && ids.includes(h.dated[k])) || Object.keys(h.plan).some(k => ids.includes(h.plan[k]));
      if (dup) { ui.modal = 'delmenu'; paint(true); break; }
      dropDaySessions(ids, d); setHub(x => { dropPrimary(x, d); }); clr(); toast2('Удалено из плана'); paint(true); break; }
    case 'delone': { const d = selDay(), h0 = hub(); dropDaySessions(sameIds(h0, planOf(h0, d)), d); setHub(x => { dropPrimary(x, d); }); ui.sel = null; ui.selDay = null; ui.modal = null; paint(true); toast2('Удалена тренировка на эту дату'); break; }
    case 'delall': { const d = selDay(), h0 = hub(); dropDaySessions(sameIds(h0, planOf(h0, d)), d); setHub(x => { const wid = planOf(x, d), ids = sameIds(x, wid); x.repeats = x.repeats.filter(r => !ids.includes(r.wid)); Object.keys(x.dated).forEach(k => { if (k >= d && ids.includes(x.dated[k])) delete x.dated[k]; }); Object.keys(x.plan).forEach(k => { if (ids.includes(x.plan[k])) x.plan[k] = 'rest'; }); dropPrimary(x, d); }); ui.sel = null; ui.selDay = null; ui.modal = null; paint(true); toast2('Удалены эта и все следующие тренировки'); break; }
    case 'exaset': case 'exdel': { const [kd, kw, ki] = String(t.dataset.k || '').split('|'), i = +ki, del = a === 'exdel';
      const ss = kd === 's' ? sess : dSess(hub().workouts.find(z => z.id === kw));
      ui.swk = null;
      if (ss && ss.exercises[i]) {
        if (del) { if (ss.exercises.length < 2) { toast2('В тренировке должно остаться упражнение'); paint(true); break; } ss.exercises.splice(i, 1); ui.dopen = null; }
        else { const L = ss.exercises[i].sets[ss.exercises[i].sets.length - 1]; ss.exercises[i].sets.push({id:uid('s'), type:'n', weight:L ? L.weight : 0, reps:L ? L.reps : 10, rir:2, done:false}); }
        ss.saved = false; saveSess(); paint(true); break; }
      if (kd === 'd') { const h0 = hub(), w0 = h0.workouts.find(z => z.id === kw);
        if (!w0 || !w0.exercises[i]) { paint(true); break; }
        if (del && w0.exercises.length < 2) { toast2('В тренировке должно остаться упражнение'); paint(true); break; }
        setHub(h => { const w = h.workouts.find(z => z.id === kw); if (!w) return; if (del) { w.exercises.splice(i, 1); w.tags = [...new Set(w.exercises.flatMap(q => q.muscles))]; } else { const ex = w.exercises[i], L = ex.sets[ex.sets.length - 1]; ex.sets.push({id:uid('s'), type:'n', weight:L ? L.weight : 0, reps:L ? L.reps : 10, rir:2, done:false}); } });
        ui.dopen = null; toast2(del ? 'Упражнение удалено' : 'Подход добавлен'); }
      paint(true); break; }
    case 'upgrade': { try { if (userTier() === 'guest') { toast2('Войдите в аккаунт или создайте новый, затем выберите Pro'); window.scrollTo(0, 0); } else if (window.FoodPlan && window.FoodPlan.open) window.FoodPlan.open(); else toast2('Откройте «Мой тариф» и выберите Pro'); } catch (e) {} break; }
    case 'xtog': xTog(id, e); break;
    case 'ttog': { ui.exTm = ui.exTm || {}; ui.exTm[id] = !ui.exTm[id]; paint(true); break; }
    case 'rtog': { const w = hub().workouts.find(x => x.id === id), lv = dSess(w), sn = lv || snapSess(w);
      if (sn && sn.exercises.some(x => x.tsince)) break;
      if (sn && sn.saved) { ui.ana = ui.ana === id ? null : id; paint(true); break; }
      const ss = dashSess(w); if (!ss) break; if (ss.rest && ss.rest.since) restStop(ss); else restGo(ss); saveSess(); paint(true); break; }
    case 'addno': { ui.confirmAdd = null; ui.modal = null; paint(true); break; }
    case 'addyes': { const p = ui.confirmAdd; ui.confirmAdd = null; ui.modal = null; if (!p) { paint(true); break; }
      const w1 = hub().workouts.find(x => x.id === p.id); if (w1) dashSess(w1);
      ui.addOk = true; const el = document.createElement('button'); el.dataset.act = p.a; el.dataset.id = p.id; el.dataset.e = p.e; el.dataset.s = p.s; root.appendChild(el);
      try { onClick({target: el}); } finally { el.remove(); ui.addOk = false; }
      paint(true); break; }
    case 'exedit': { const pr = String(t.dataset.k || '').split('|'); ui.swk = null; swSupp = 0; const el = document.createElement('button'); el.dataset.act = 'dopen'; el.dataset.id = pr[1]; el.dataset.e = pr[2]; root.appendChild(el);
      try { onClick({target: el}); } finally { el.remove(); } break; }
    case 'dsadd': { const w = hub().workouts.find(x => x.id === id), ss = dSess(w); const ex = ss && ss.exercises[e]; if (!ex) break; const src = [...ex.sets].reverse().find(q => q.type !== 'w') || ex.sets[ex.sets.length - 1] || {weight:0, reps:10, rir:2}; ex.sets.push({id:uid('s'), type:'n', weight:src.weight, reps:src.reps, rir:src.rir, done:false}); ss.saved = false; saveSess(); paint(true); break; }
    case 'xinfo': { ui.infoO = ui.infoO || {}; const k = t.dataset.k; ui.infoO[k] = !ui.infoO[k]; paint(true); break; }
    case 'wshare': { const w = hub().workouts.find(x => x.id === id); if (!w) break; ui.modal = 'share'; ui.shareId = w.id; ui.shareList = null; ui.shareErr = ''; ui.shareBusy = ''; paint(true);
      if (!shAuth()) break;
      shReq('/api/chat/threads').then(j => { ui.shareList = ((j && j.threads) || []).map(x => ({login:String(x.login)})); }).catch(err => { ui.shareList = []; ui.shareErr = (err && err.message) || 'Не удалось загрузить друзей'; }).then(() => { if (ui.modal === 'share') paint(true); });
      break; }
    case 'wsend': { const lg = t.dataset.l; if (!lg || ui.shareBusy) break; const w = hub().workouts.find(x => x.id === ui.shareId); if (!w) break; ui.shareBusy = lg; ui.shareErr = ''; paint(true);
      shReq('/api/chat/send', {login:lg, body:shareBody(w)}).then(() => { ui.shareBusy = ''; ui.modal = null; paint(true); toast2('Тренировка отправлена: ' + lg, 3500); }).catch(err => { ui.shareBusy = ''; ui.shareErr = (err && err.message) || 'Не удалось отправить'; if (ui.modal === 'share') paint(true); });
      break; }
    case 'undate': setHub(h => { delete h.dated[selDay()]; }); paint(true); break;
    case 'repeat': { const h = hub(), x = h.sessions.find(z => z.id === id); if (!x) break; let w = h.workouts.find(z => z.id === x.workoutId); if (!w) { w = {id:uid('w'),title:x.title,src:'manual',tags:[...new Set(x.exercises.flatMap(e => e.muscles))],exercises:x.exercises.map(e => { const l = find(e.name) || {}; return {id:uid('e'),name:e.name,muscles:e.muscles,tempo:l.tempo || '2-0-1',restSec:l.rest || 90,sets:e.sets.map(z => ({id:uid('s'),type:z.type,weight:z.weight,reps:z.reps,rir:z.rir,done:false}))}; })}; setHub(hh => { hh.workouts.push(w); }); } if (isFuture()) { assignDate(w.id); toast2('Тренировка добавлена в план'); paint(true); } else { if (sess && !confirm('Текущая тренировка будет заменена. Продолжить?')) break; startSess(w); } break; }
    case 'favdel': if (confirm('Удалить программу?')) { setHub(h => { h.workouts = h.workouts.filter(x => x.id !== id); h.repeats = h.repeats.filter(x => x.wid !== id); }); if (ui.sel === id) ui.sel = null; paint(true); } break;
    case 'manual': openDraft(); break;
    case 'ai': try { const p = S.sports && S.sports.profile; if (p) { ui.ai.goal = p.goal === 'strength' ? 'strength' : 'hyper'; ui.ai.eq = /без/i.test(p.equipment || '') ? 'none' : 'gym'; const mm = Number(p.minutes); if (mm) ui.ai.min = mm <= 30 ? 30 : mm <= 45 ? 45 : mm <= 60 ? 60 : 75; } } catch (x) {} ui.modal = 'ai'; paint(true); break;
    case 'aiset': if (t.dataset.k === 'focus') { const f = ui.ai.focus, i = f.indexOf(v); if (i < 0) f.push(v); else f.splice(i, 1); } else ui.ai[t.dataset.k] = t.dataset.k === 'min' ? +v : v; paint(true); break;
    case 'aireal': aiGenerate(); break;
    case 'aigen': { const w = buildDay(); if (!w) { toast2('Не удалось подобрать упражнения'); break; } showPrev(w); break; }
    case 'apaddex': { const l = find(v); if (!l || !ui.apw) break; const p = exParams(l, ui.ai), ex = mkEx(l); ex.restSec = p.rest; ex.sets = (p.warm ? ex.sets.filter(z => z.type === 'w') : []).concat(Array.from({length:3}, () => ({id:uid('s'), type:'n', weight:p.w, reps:p.reps, rir:2, done:false}))); ui.apw.exercises.push(ex); paint(true); break; }
    case 'apaddt': ui.apAdd = !ui.apAdd; paint(true); break;
    case 'apok': { const w = ui.apw; if (!w || !w.exercises.length) { toast2('Добавьте хотя бы одно упражнение'); break; }
      const ex = JSON.parse(JSON.stringify(w.exercises)); ex.forEach(q => { q.id = uid('e'); q.sets.forEach(z => { z.id = uid('s'); z.done = false; }); });
      const nw = Object.assign({}, w, {id:uid('w'), exercises:ex, tags:[...new Set(ex.flatMap(q => q.muscles))], forDate:selDay()}); delete nw.estMin;
      setHub(hh => { hh.workouts.push(nw); addToDay(hh, selDay(), nw.id); }); setSel(nw.id);
      ui.apw = null; ui.pve = null; ui.pved = null; ui.apAdd = false; ui.ap = null; ui.modal = null; paint(true); toast2('Программа добавлена на ' + dateLabel(selDay())); break; }
    case 'mclose': if (t.classList.contains('sh-modal') && ev.target !== t) break;
      if ((ui.modal === 'manual' && ui.draft && ui.draft.exercises.length && JSON.stringify(ui.draft) !== ui.snap) || (ui.modal === 'sedit' && ui.sdraft && JSON.stringify(ui.sdraft) !== ui.ssnap)) { ui.confirmClose = true; paint(true); break; }
      ui.modal = null; paint(true); break;
    case 'ccancel': ui.confirmClose = false; paint(true); break;
    case 'cdiscard': ui.confirmClose = false; ui.modal = null; ui.draft = null; ui.sdraft = null; paint(true); break;
    case 'csave': { const was = ui.modal; ui.confirmClose = false; if (was === 'manual') saveDraft(false); else saveSessEdit(); if (ui.modal === was) paint(true); break; }
    case 'rclose': ui.modal = null; paint(true); break;
    case 'body': ui.body = v; paint(true); break;
    case 'muscle': ui.muscle = id; paint(true); break;
    case 'day': ui.day = +v; paint(true); break;
    case 'food': try { window.foodOpenMealWindow('Перекус'); } catch (x) { toast2('Окно питания недоступно'); } break;
    case 'henable': markHabit(true); paint(true); break;
    case 'water': addWater(+v || 500); break;
    case 'dstatus': ui.draft.status = v; paint(true); break;
    case 'dup': { const l = ui.draft.exercises; if (e > 0) [l[e - 1], l[e]] = [l[e], l[e - 1]]; paint(true); break; }
    case 'ddown': { const l = ui.draft.exercises; if (e < l.length - 1) [l[e + 1], l[e]] = [l[e], l[e + 1]]; paint(true); break; }
    case 'drem': ui.draft.exercises.splice(e, 1); paint(true); break;
    case 'dsadd': { const ss = ui.draft.exercises[e].sets, l = ss[ss.length - 1]; ss.push({id:uid('s'),type:'n',weight:l ? l.weight : 0,reps:l ? l.reps : 10,rir:2,done:false}); paint(true); break; }
    case 'dsdel': if (ui.draft.exercises[e].sets.length > 1) ui.draft.exercises[e].sets.splice(s, 1); paint(true); break;
    case 'dsave': saveDraft(false); break;
    case 'dstart': saveDraft(true); break;
    case 'pick': { const l = find(t.dataset.n); if (ui.modal === 'dayex') { addExDay(l.n, l); break; } if (ui.modal === 'manual') ui.draft.exercises.push(mkEx(l)); else { sess.exercises.push(mkEx(l)); saveSess(); ui.modal = null; } ui.q = ''; paint(true); break; }
    case 'pickc': { if (ui.modal === 'dayex') { addExDay(ui.q.trim(), null); break; } const x = newEx(ui.q.trim()); if (ui.modal === 'manual') ui.draft.exercises.push(x); else { sess.exercises.push(x); saveSess(); ui.modal = null; } ui.q = ''; paint(true); break; }
    case 'stype': { if (mode() !== 'pro') break; const x = sess.exercises[e].sets[s]; x.type = x.type === 'n' ? 'w' : x.type === 'w' ? 'd' : 'n'; saveSess(); paint(true); break; }
    case 'check': {
      const ex = sess.exercises[e], x = ex.sets[s]; x.done = !x.done;
      if (x.done) { startRest(x.type === 'w' ? 45 : ex.restSec); const nx = ex.sets.slice(s + 1).find(z => !z.done && z.type !== 'w'); if (mode() === 'pro' && num(x.rir) === 0 && x.type !== 'w' && nx) sess.ai = {e, s: ex.sets.indexOf(nx), w: r05(num(nx.weight) * .94 / 1) }; }
      saveSess(); paint(true); break; }
    case 'addset': { const ss = sess.exercises[e].sets, l = ss[ss.length - 1]; ss.push({id:uid('s'),type:'n',weight:l ? l.weight : 0,reps:l ? l.reps : 10,rir:2,done:false}); saveSess(); paint(true); break; }
    case 'delset': { const ss = sess.exercises[e].sets; if (ss.length > 1 && !ss[ss.length - 1].done) ss.pop(); saveSess(); paint(true); break; }
    case 'rest': if (+v === 0) sess.restEnd = null; else { sess.restEnd = Math.max(Date.now() + 1000, (sess.restEnd || Date.now()) + v * 1000); sess.restTotal = Math.max(sess.restTotal, sess.restEnd - Date.now()); } saveSess(); paint(true); break;
    case 'aiy': { const x = sess.ai; sess.exercises[x.e].sets[x.s].weight = x.w; sess.ai = null; saveSess(); paint(true); break; }
    case 'ain': sess.ai = null; saveSess(); paint(true); break;
    case 'swap': ui.swapE = e; ui.modal = 'swap'; paint(true); break;
    case 'swapto': { const ex = sess.exercises[ui.swapE], b = find(ex.name), l = find(t.dataset.n), f = b && b.w && l.w ? l.w / b.w : 1; ex.sets.forEach(z => { if (!z.done) z.weight = l.w ? r05(num(z.weight) * f) : 0; }); ex.name = l.n; ex.muscles = [l.m]; ex.tempo = l.tempo; saveSess(); ui.modal = null; paint(true); break; }
    case 'addex': ui.q = ''; ui.modal = 'addex'; paint(true); break;
    case 'finish': ui.modal = 'finish'; paint(true); break;
    case 'fsave': finish(); break;
    case 'cancel': if (confirm('Отменить тренировку? Введённые данные не сохранятся.')) { sess = null; saveSess(); ui.screen = 'dash'; paint(); } break;
    case 'mic': { const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return toast2('Голосовой ввод не поддерживается в этом браузере'); const r = new R(); r.lang = 'ru-RU'; r.onresult = x => { const i = root.querySelector('[name=q]'); if (i) i.value = x.results[0][0].transcript; }; r.onerror = () => toast2('Не удалось распознать речь'); r.start(); break; }
  }
}
function onInput(ev) {
  const t = ev.target;
  if (t.matches('[data-aq]')) { ui.aq = t.value; const l = root.querySelector('[data-alist]'), r = root.querySelector('[data-arest]'); if (l) l.innerHTML = acHtml(); if (r) r.style.display = ui.aq.trim() ? 'none' : ''; return; }
  if (t.matches('[data-exin]')) { exinApply(t); return; }
  if (t.matches('[data-cfgin]')) { const k = t.dataset.k; let s = t.value.replace(/\D/g, '').slice(0, 3); if (ui.cfg && s !== '') { const v = Math.min(k === 'sets' ? 99 : 999, Math.max(k === 'w' ? 0 : 1, parseInt(s, 10))); ui.cfg[k] = v; if (String(v) !== s) s = String(v); } if (t.value !== s) t.value = s; return; }
  if (t.matches('[data-xname]')) { if (ui.xtpl) ui.xtpl.title = t.value; return; }
  if (t.matches('[data-xdate]')) { if (ui.xtpl && /^\d{4}-\d{2}-\d{2}$/.test(t.value)) { if (t.value < todayS()) toast2('На прошедшую дату добавить нельзя'); else ui.xtpl.date = t.value; paint(true); } return; }
  if (t.matches('[data-npn]')) { ui.np.name = t.value; const b = root.querySelector('[data-act=npsave]'); if (b) b.disabled = !(ui.np.name.trim() && ui.np.sel.length); return; }
  if (t.matches('[data-q]')) { ui.q = t.value; const l = root.querySelector('[data-exlist]'); if (l) l.innerHTML = exList(); return; }
  if (t.dataset.plan !== undefined) { const k = t.dataset.plan, val = t.value; setHub(h => { if (val) h.plan[k] = val; else delete h.plan[k]; }); return; }
  if (t.dataset.d === 'title') { ui.draft.title = t.value; return; }
  if (t.dataset.sf) { ui.sdraft.exercises[+t.dataset.e].sets[+t.dataset.s][t.dataset.sf] = t.value; return; }
  if (t.dataset.df) { ui.draft.exercises[+t.dataset.e].sets[+t.dataset.s][t.dataset.df] = t.value; return; }
  if (t.dataset.f && sess) { const x = sess.exercises[+t.dataset.e].sets[+t.dataset.s]; x[t.dataset.f] = t.value; saveSess(); stats(); }
}
function onSubmit(ev) { const f = ev.target.closest('[data-form=quick]'); if (!f) return; ev.preventDefault(); const i = f.q; if (i.value.trim()) { applyQuick(i.value); } }

/* ---------- монтирование ---------- */
function mount() {
  const sec = document.getElementById('sport-section'); let vis = false;
  try { vis = !!sec && tab === 'sport' && sec.offsetParent !== null && !!S.profile; } catch (e) {}
  if (!vis) { wasVisible = false; return; }
  if (!root) {
    root = document.createElement('div'); root.id = 'sport-hub';
    root.addEventListener('click', onClick); root.addEventListener('input', onInput); root.addEventListener('submit', onSubmit);
    root.addEventListener('touchstart', swStart, {passive:true}); root.addEventListener('touchmove', swMove, {passive:true}); root.addEventListener('touchend', swEnd, {passive:true}); root.addEventListener('touchcancel', swEnd, {passive:true}); root.addEventListener('touchmove', ev => { if (swG && swG.mode === 'drag' && ev.cancelable) ev.preventDefault(); }, {passive:false}); root.addEventListener('scroll', pvScroll, true); window.addEventListener('scroll', pvScroll, {passive:true}); root.addEventListener('focusin', cfgFocusIn); root.addEventListener('focusout', cfgFocusOut); root.addEventListener('focusout', exinFocusOut); root.addEventListener('keydown', cfgKey); root.addEventListener('keydown', exinKey);
  }
  if (!sec.contains(root)) { sec.append(root); wasVisible = false; }
  const dnow = selDay(); const chg = lastDay && lastDay !== dnow; lastDay = dnow;
  if (chg && wasVisible && ui.screen === 'dash' && !ui.modal) { ui.sel = null; paint(true); }
  if (!wasVisible) { wasVisible = true; if (!ui.modal || ui.modal === 'result') paint(); }
}
function init() {
  try { chatShareInit(); } catch (e) { console.warn(e); }
  cleanGhostSess();
  if (!document.querySelector('link[data-sport-hub]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('sport-hub.css?v=14', document.baseURI).href; l.dataset.sportHub = 'true'; document.head.append(l); }
  try { const o = window.render; if (typeof o === 'function') { window.render = function () { const r = o.apply(this, arguments); try { mount(); } catch (e) { console.warn(e); } return r; }; } } catch (e) {}
  mount();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true}); else init();
})();
