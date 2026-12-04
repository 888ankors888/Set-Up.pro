/* Set-Up.pro: слой данных спортивной анкеты v2 (без DOM). Используется анкетой «Мои цели → Спорт» и разделом «Спорт». */
(() => {
'use strict';
if (window.SetUpSportProfile) return;
const VERSION = 2;
const DIRS = [
  {id:'strength', icon:'🏋️', label:'Силовые'},
  {id:'cardio', icon:'🏃', label:'Кардио'},
  {id:'mobility', icon:'🧘', label:'Мобильность и йога'},
  {id:'martial', icon:'🥊', label:'Единоборства'},
  {id:'swimming', icon:'🏊', label:'Плавание'},
  {id:'games', icon:'⚽', label:'Игровые виды'},
  {id:'winter', icon:'❄️', label:'Зимние виды'},
  {id:'dance', icon:'💃', label:'Танцы и групповые занятия'},
  {id:'functional', icon:'🤸', label:'Функциональный тренинг'}
];
const DIR_IDS = DIRS.map(d => d.id);
const arr = v => Array.isArray(v) ? v : [];
const str = v => typeof v === 'string' ? v : '';
const todayStr = () => { try { return today(); } catch (e) { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); } };

/* ---------- производные условия ---------- */
const sel = a => arr(a.directions).filter(id => DIR_IDS.includes(id));
const levelOf = (a, d) => str(a[d + '_level']);
const allNovice = a => { const s = sel(a); return s.length > 0 && s.every(d => levelOf(a, d) === 'novice'); };
const anyAdvanced = a => sel(a).some(d => levelOf(a, d) === 'advanced');
const anyNonNovice = a => sel(a).some(d => ['middle', 'advanced'].includes(levelOf(a, d)));
const noGear = a => arr(a.places).length > 0 && !arr(a.places).some(p => ['gym', 'home_gear', 'section', 'other'].includes(p));

/* ---------- описание вопросов по направлениям (п.6) ---------- */
const SPEC = {
  strength: {levelOpts: [['novice', 'Новичок — не делал базовые упражнения'], ['middle', 'Средний — делаю уверенно без веса'], ['advanced', 'Продвинутый — работаю с весом']], fields: [
    {k:'style', title:'Стиль', type:'check', primary:true, opts:[['fullbody','Фулбоди (всё тело за тренировку)'],['split','Сплит (разные группы по дням)'],['powerlifting','Пауэрлифтинг (жим/присед/тяга на силу)'],['bodybuilding','Бодибилдинг (объём и форма)'],['crossfit','Кроссфит (интенсив + функционал)'],['unknown','Не знаю — подберите за меня']], hide:(v, a) => levelOf(a, 'strength') === 'novice' && ['powerlifting', 'crossfit'].includes(v)},
    {k:'equipment', title:'Оборудование', type:'check', opts:[['body','Своё тело'],['dumbbell','Гантели / резинки'],['machines','Тренажёры'],['barbell','Штанга / стойка'],['cable','Блочные']], hide:(v, a) => noGear(a) && ['machines', 'barbell', 'cable'].includes(v)}
  ]},
  cardio: {fields: [
    {k:'kind', title:'Вид', type:'check', primary:true, opts:[['run','Бег'],['walk','Ходьба'],['bike','Велосипед'],['rope','Скакалка'],['elliptical','Эллипс'],['rowing','Гребля'],['unknown','Не знаю — подберите за меня']], hide:(v, a) => arr(a.cardio_kind).includes('run') && ['bike', 'rope', 'rowing'].includes(v)},
    {k:'intensity', title:'Интенсивность', type:'check', opts:[['calm','Спокойное'],['interval','Интервальное'],['mixed','Смешанное']]}
  ]},
  mobility: {fields: [
    {k:'style', title:'Стиль', type:'check', primary:true, opts:[['stretch','Растяжка'],['yoga','Йога'],['pilates','Пилатес'],['joint','Суставная гимнастика'],['recovery','Восстановительная'],['unknown','Не знаю — подберите за меня']]},
    {k:'goal', title:'Цель', type:'check', opts:[['flex','Гибкость'],['posture','Осанка'],['relax','Расслабление'],['recovery','Восстановление']]}
  ]},
  martial: {fields: [
    {k:'style', title:'Стиль', type:'check', primary:true, opts:[['boxing','Бокс'],['kickboxing','Кикбоксинг'],['mma','ММА'],['wrestling','Борьба'],['sambo','Самбо / дзюдо'],['muaythai','Тайский бокс'],['selfdef','Самооборона'],['unknown','Не знаю — подберите за меня']]},
    {k:'format', title:'Формат', type:'check', opts:[['technique','Техника'],['ofp','ОФП бойца (общая физподготовка)'],['bag','Мешок'],['sparring','Спарринги (учебные бои)']], hide:(v, a) => v === 'sparring' && levelOf(a, 'martial') === 'novice'}
  ]},
  swimming: {fields: [
    {k:'style', title:'Стиль', type:'check', primary:true, opts:[['crawl','Кроль'],['breast','Брасс'],['back','Спина'],['butterfly','Баттерфляй'],['medley','Комплекс'],['unknown','Не знаю — подберите за меня']]},
    {k:'goal', title:'Цель', type:'check', opts:[['technique','Техника'],['endurance','Выносливость'],['weightloss','Похудение'],['competition','Соревнование']]}
  ]},
  games: {fields: [
    {k:'kind', title:'Вид', type:'check', primary:true, opts:[['football','Футбол'],['basketball','Баскетбол'],['tennis','Теннис'],['volleyball','Волейбол'],['hockey','Хоккей'],['other','Другое'],['unknown','Не знаю — подберите за меня']]},
    {k:'other', title:'Другой вид спорта', type:'text', showIf:a => arr(a.games_kind).includes('other')},
    {k:'format', title:'Формат', type:'check', opts:[['ofp','ОФП'],['technique','Техника'],['game','Игровые упражнения'],['season','Подготовка к сезону']]}
  ]},
  winter: {fields: [
    {k:'kind', title:'Вид', type:'check', primary:true, opts:[['ski','Лыжи'],['snowboard','Сноуборд'],['skates','Коньки'],['hockey','Хоккей'],['biathlon','Биатлон'],['other','Другое'],['unknown','Не знаю — подберите за меня']]},
    {k:'other', title:'Другой зимний вид', type:'text', showIf:a => arr(a.winter_kind).includes('other')},
    {k:'format', title:'Формат', type:'check', opts:[['ofp','ОФП'],['technique','Техника'],['season','Сезонная подготовка']]}
  ]},
  dance: {fields: [
    {k:'style', title:'Стиль', type:'check', primary:true, opts:[['hiphop','Хип-хоп'],['latin','Латина'],['zumba','Зумба'],['stretching','Стретчинг'],['aerobics','Аэробика'],['ballroom','Бальные'],['modern','Современные'],['unknown','Не знаю — подберите за меня']]},
    {k:'format', title:'Формат', type:'check', opts:[['combos','Связки'],['cardio','Кардио-танцы'],['stretch','Растяжка'],['show','Подготовка к выступлению']]}
  ]},
  functional: {fields: [
    {k:'focus', title:'Фокус', type:'check', primary:true, opts:[['strength_endurance','Сила + выносливость'],['explosive','Взрывная сила'],['crossfit','Кроссфит'],['mobility','Мобильность'],['gymnastics','Гимнастика / вольные'],['unknown','Не знаю — подберите за меня']]}
  ]}
};
const LEVELS = [['novice', 'Новичок'], ['middle', 'Средний'], ['advanced', 'Продвинутый']];
const primaryKey = d => { const f = SPEC[d].fields.find(x => x.primary); return f ? d + '_' + f.k : ''; };
const unknownPicked = (a, d) => arr(a[primaryKey(d)]).includes('unknown');

/* ---------- список всех полей анкеты ---------- */
function buildFields() {
  const F = [];
  const dirShown = d => a => sel(a).includes(d);
  F.push({key:'directions', block:'main', n:1, title:'1. Какие направления тебе интересны? (выбери 1–4)', type:'check', max:4, opts:() => DIRS.map(d => [d.id, d.icon + ' ' + d.label]).concat([['other', 'Другое']])});
  F.push({key:'directions_other', block:'main', title:'Какое именно направление?', type:'text', show:a => arr(a.directions).includes('other')});
  F.push({key:'goal', block:'main', n:2, title:'2. Главная цель на 3–6 месяцев', type:'radio', opts:[['lose','Похудеть / сжечь жир'],['muscle','Набрать мышечную массу'],['tone','Подтянуть тонус'],['endurance','Повысить выносливость'],['flex','Гибкость и осанка'],['skill','Освоить новый навык'],['maintain','Поддерживать форму'],['event','Подготовиться к событию']]});
  F.push({key:'places', block:'main', n:3, title:'3. Где будешь тренироваться? (можно несколько)', type:'check', opts:[['home_none','Дом без инвентаря'],['home_gear','Дом с инвентарём (гантели, резинки)'],['gym','Зал / фитнес-клуб'],['outdoor','Улица / парк'],['pool','Бассейн'],['section','Секция'],['other','Другое']]});
  F.push({key:'places_other', block:'main', title:'Где ещё?', type:'text', show:a => arr(a.places).includes('other')});
  F.push({key:'minutes', block:'main', n:4, title:'4. Сколько времени на одну тренировку?', type:'radio', opts:[['t15','15–20 мин'],['t30','30–40 мин'],['t45','45–60 мин'],['t60','60+ мин']]});
  F.push({key:'limits', block:'main', n:5, title:'5. Есть ограничения по здоровью? (можно несколько; если нет — отметь «Нет»)', type:'check', exclusive:['none'], opts:[['none','Нет ограничений'],['back','Спина / осанка'],['joints','Колени / суставы'],['heart','Сердечно-сосудистые'],['pregnancy','Беременность / восстановление после родов'],['other','Другое']]});
  F.push({key:'limits_other', block:'main', title:'Какие ещё ограничения учитывать?', type:'text', show:a => arr(a.limits).includes('other')});
  for (const d of DIRS) {
    const spec = SPEC[d.id];
    F.push({key:d.id + '_level', block:'main', group:d.id, title:'Уровень', type:'radio', opts:spec.levelOpts || LEVELS, show:dirShown(d.id)});
    for (const f of spec.fields) {
      F.push({key:d.id + '_' + f.k, block:'main', group:d.id, title:f.title, type:f.type, exclusive:f.type === 'check' && f.primary ? ['unknown'] : [], opts:f.opts || [], hide:f.hide,
        show:a => dirShown(d.id)(a) && (f.primary || !unknownPicked(a, d.id)) && (!f.showIf || f.showIf(a))});
    }
  }
  F.push({key:'freq', block:'extra', n:7, title:'7. Сколько тренировок в неделю и общий объём?', type:'radio', opts:[['f12','1–2 (1–2 ч/нед)'],['f34','3–4 (3–4 ч/нед)'],['f56','5–6 (5–6 ч/нед)'],['f79','7–9 (7–9 ч/нед)'],['f1014','10–14 (10–14 ч/нед)'],['f15','15+ (профессиональный объём)']], hide:(v, a) => allNovice(a) && ['f1014', 'f15'].includes(v)});
  F.push({key:'time', block:'extra', n:8, title:'8. В какое время суток удобнее тренироваться?', type:'radio', opts:[['morning','Утро'],['day','День'],['evening','Вечер'],['flex','Гибко']]});
  F.push({key:'tryNew', block:'extra', n:9, title:'9. Готов(а) пробовать новое направление, которого нет в списке интересов?', type:'radio', opts:[['yes','Да, интересно'],['ai','Только если рекомендует ИИ'],['no','Нет, только мои выбранные виды']]});
  F.push({key:'event', block:'extra', n:10, title:'10. Есть ли конкретная дата или цель, к которой готовишься?', type:'radio', show:a => a.goal === 'event' || anyAdvanced(a),
    opts:a => { const s = sel(a), none = ['none', 'Нет, просто тренируюсь для себя'];
      if (s.length === 1 && s[0] === 'cardio') return [none, ['competition', 'Да, к забегу (поле: дата, дистанция)']];
      if (s.length === 1 && s[0] === 'martial') return [none, ['competition', 'Да, к турниру (поле: дата, вес/формат)']];
      return [none, ['competition', 'Да, к забегу / заплыву / турниру (поле: дата, дистанция/вес/формат)'], ['season', 'Да, к сезону (поле: вид, дата начала)'], ['show', 'Да, к выступлению / показу']]; }});
  F.push({key:'event_date', block:'extra', title:'Дата события / начала сезона', type:'date', show:a => (a.goal === 'event' || anyAdvanced(a)) && ['competition', 'season', 'show'].includes(a.event)});
  F.push({key:'event_detail', block:'extra', title:'Дистанция / вес / формат / вид', type:'text', show:a => (a.goal === 'event' || anyAdvanced(a)) && ['competition', 'season', 'show'].includes(a.event)});
  F.push({key:'recovery', block:'extra', n:11, title:'11. Как восстанавливаешься? (можно несколько)', type:'check', show:a => anyNonNovice(a) && a.freq !== 'f12', opts:[['sleep_ok','Сон 7–8 ч'],['sleep_low','Сон менее 7 ч'],['stretch','Растяжка / массаж'],['sauna','Баня / сауна'],['hrv','Контроль пульса / HRV (умные часы, приложения)'],['nothing','Ничего специального']], hide:(v, a) => allNovice(a) && ['sauna', 'hrv'].includes(v)});
  F.push({key:'motivation', block:'extra', n:12, title:'12. Что тебя мотивирует? (можно несколько)', type:'check', opts:[['numbers','Прогресс в цифрах (вес, повторения, время)'],['visual','Визуальный результат (фото, отражение)'],['community','Сообщество и поддержка'],['gamification','Геймификация (стрики, челленджи, баллы)'],['ai_feedback','Обратная связь ИИ-тренера']]});
  F.push({key:'tone', block:'extra', n:13, title:'13. Как ИИ должен с тобой общаться?', type:'radio', hint:'Влияет только на тон текстов, которые генерирует ИИ (подсказки, обратная связь, уведомления). Интерфейс одинаковый для всех.', opts:[['soft','Мягкий и поддерживающий'],['clear','Чёткий и по делу'],['humor','С юмором'],['mentor','Как тренер-наставник (строже, с акцентом на дисциплину)']]});
  F.push({key:'barriers', block:'extra', n:14, title:'14. Что чаще всего мешает тренироваться? (можно несколько)', type:'check', exclusive:['none'], opts:[['time','Нехватка времени'],['motivation','Нет мотивации'],['start','Не знаю, с чего начать'],['fear','Страх травмы'],['none','Ничего не мешает']]});
  return F;
}
const FIELDS = buildFields();
const FIELD = Object.fromEntries(FIELDS.map(f => [f.key, f]));
const visibleOpts = (f, a) => (typeof f.opts === 'function' ? f.opts(a) : f.opts || []).filter(o => !(f.hide && f.hide(o[0], a)));
const isShown = (f, a) => !f.show || f.show(a);

/* ---------- нормализация: скрытые ответы удаляются ---------- */
function normalize(raw) {
  let a = raw && typeof raw === 'object' ? {...raw} : {};
  for (let pass = 0; pass < 3; pass++) {
    const next = {};
    for (const f of FIELDS) {
      if (!isShown(f, a)) continue;
      const v = a[f.key];
      if (f.type === 'radio') { const s = str(v); next[f.key] = visibleOpts(f, a).some(o => o[0] === s) ? s : ''; }
      else if (f.type === 'check') {
        const allowed = visibleOpts(f, a).map(o => o[0]);
        let list = [...new Set(arr(v))].filter(x => allowed.includes(x));
        const ex = list.filter(x => arr(f.exclusive).includes(x));
        if (ex.length && list.length > 1) list = [ex[ex.length - 1]];
        next[f.key] = f.max ? list.slice(0, f.max) : list;
      }
      else if (f.type === 'date') next[f.key] = /^\d{4}-\d{2}-\d{2}$/.test(str(v)) ? str(v) : '';
      else next[f.key] = str(v).trim().slice(0, 300);
    }
    a = next;
  }
  return a;
}

/* ---------- проверка заполненности и блокировки ---------- */
function validate(a) {
  const missing = [], errors = [], s = sel(a);
  if (!s.length && !arr(a.directions).includes('other')) missing.push('направления');
  if (arr(a.directions).includes('other') && !str(a.directions_other)) missing.push('своё направление');
  if (!a.goal) missing.push('цель');
  if (!arr(a.places).length) missing.push('место');
  if (arr(a.places).includes('other') && !str(a.places_other)) missing.push('своё место');
  if (!a.minutes) missing.push('время тренировки');
  if (!arr(a.limits).length) missing.push('ограничения (или «Нет»)');
  if (arr(a.limits).includes('other') && !str(a.limits_other)) missing.push('какие ограничения');
  for (const d of s) {
    const label = SPEC[d] && DIRS.find(x => x.id === d).label;
    if (!levelOf(a, d)) missing.push('уровень: ' + label);
    const pk = primaryKey(d);
    if (pk && !arr(a[pk]).length) missing.push('уточнение: ' + label);
  }
  if (a.event && a.event !== 'none' && a.event_date && a.event_date < todayStr()) errors.push('Дата события не может быть в прошлом');
  return {complete:missing.length === 0, missing, errors};
}
function blockers(a) {
  const l = arr(a.limits), out = [];
  if (l.includes('heart')) out.push('При сердечно-сосудистых ограничениях автоматический план недоступен: согласуйте нагрузку с врачом.');
  if (l.includes('pregnancy')) out.push('При беременности и восстановлении после родов автоматический план недоступен: согласуйте нагрузку с врачом.');
  return out;
}
const gentle = a => arr(a.limits).some(x => ['back', 'joints', 'other'].includes(x));

/* ---------- перевод в старый формат S.sports.profile ---------- */
const MINUTES = {t15:20, t30:35, t45:50, t60:60};
const DAYS = {f12:[0, 3], f34:[0, 2, 4], f56:[0, 1, 3, 4, 5], f79:[0, 1, 2, 3, 4], f1014:[0, 1, 2, 3, 4], f15:[0, 1, 2, 3, 4]};
const EQUIP_LABEL = {body:'Без инвентаря', dumbbell:'Гантели / резинки', machines:'Тренажёры', barbell:'Штанга', cable:'Блочные'};
const PLACE_LABEL = {home_none:'Дом', home_gear:'Дом с инвентарём', gym:'Зал', outdoor:'Улица', pool:'Бассейн', section:'Секция', other:'Другое'};
function toLegacy(a) {
  const out = {}, s = sel(a), L = s.map(d => levelOf(a, d)).filter(Boolean);
  if (L.length) out.level = L.every(x => x === 'novice') ? 'beginner' : (L.includes('advanced') && !L.includes('novice') ? 'experienced' : 'regular');
  if (a.goal) out.goal = ({lose:'activity', muscle:'muscle', tone:'strength', endurance:'endurance', flex:'mobility', skill:'activity', maintain:'activity', event:s.includes('cardio') ? 'endurance' : 'strength'})[a.goal];
  const pl = arr(a.places);
  if (pl.length) out.place = pl.some(p => ['gym', 'pool', 'section', 'other'].includes(p)) ? 'gym' : pl.some(p => p.startsWith('home')) ? 'home' : 'outdoor';
  if (pl.length || arr(a.strength_equipment).length) out.equipment = [...pl.map(p => PLACE_LABEL[p]), ...arr(a.strength_equipment).map(e => EQUIP_LABEL[e])].filter(Boolean).join(', ').slice(0, 200) || 'Без инвентаря';
  if (a.minutes) out.minutes = MINUTES[a.minutes];
  out.days = DAYS[a.freq] || undefined;
  if (arr(a.limits).length) out.restrictions = arr(a.limits).includes('none') ? 'none' : 'yes';
  Object.keys(out).forEach(k => out[k] === undefined && delete out[k]);
  return out;
}

/* ---------- чтение сохранённой анкеты ---------- */
function stored() {
  let p = null;
  try { p = (typeof S !== 'undefined' && S && S.profile) ? S.profile : null; } catch (e) {}
  if (!p) { try { p = (JSON.parse(localStorage.getItem('nt1') || 'null') || {}).profile; } catch (e) {} }
  const q = p && p.sportQuestionnaire;
  return q && q.version === VERSION && q.answers && typeof q.answers === 'object' ? q.answers : {};
}
function persist(answers) {
  const st = JSON.parse(localStorage.getItem('nt1') || 'null');
  if (!st || !st.profile) throw Error('Сначала заполните профиль');
  st.profile.sportQuestionnaire = {version:VERSION, answers:normalize(answers)};
  localStorage.setItem('nt1', JSON.stringify(st));
  try { if (typeof S !== 'undefined' && S && S.profile) S.profile.sportQuestionnaire = st.profile.sportQuestionnaire; } catch (e) {}
  try { window.dispatchEvent(new CustomEvent('sportprofile:changed')); } catch (e) {}
}

/* ---------- разделы «Спорт»: только выбранные направления ---------- */
function getSections(a) {
  a = normalize(a || stored());
  const out = [];
  for (const d of sel(a)) {
    const meta = DIRS.find(x => x.id === d), base = {dir:d, icon:meta.icon, level:levelOf(a, d)};
    if (d === 'games' || d === 'winter') {
      const kinds = arr(a[d + '_kind']).filter(k => k !== 'unknown' && k !== 'other');
      const labels = Object.fromEntries(SPEC[d].fields[0].opts);
      kinds.forEach(k => out.push({...base, id:d + ':' + k, sub:k, label:labels[k]}));
      if (arr(a[d + '_kind']).includes('other') && str(a[d + '_other'])) out.push({...base, id:d + ':other', sub:'other', label:str(a[d + '_other'])});
      if (!kinds.length && !arr(a[d + '_kind']).includes('other')) out.push({...base, id:d, sub:null, label:meta.label});
    } else out.push({...base, id:d, sub:null, label:meta.label});
  }
  if (arr(a.directions).includes('other') && str(a.directions_other)) out.push({id:'other', dir:'other', icon:'➕', level:'', sub:null, label:str(a.directions_other)});
  return out;
}
const addable = a => { const have = sel(normalize(a || stored())); return DIRS.filter(d => !have.includes(d.id)); };
function addDirection(id, level) {
  if (!DIR_IDS.includes(id)) throw Error('Неизвестное направление');
  if (!LEVELS.some(l => l[0] === level)) throw Error('Выберите уровень');
  const a = {...stored()};
  a.directions = [...new Set([...arr(a.directions), id])];
  a[id + '_level'] = level;
  persist(a);
}

/* ---------- фильтры при добавлении тренировок и упражнений ---------- */
const CAT_LEVEL = {novice:'beginner', middle:'intermediate', advanced:'advanced'};
const CAT_EQUIP = {body:['bodyweight'], dumbbell:['dumbbell', 'band', 'kettlebell'], machines:['machine'], barbell:['barbell', 'bench', 'pullup_bar'], cable:['cable']};
const CAT_FORMAT = {fullbody:['basic'], split:['basic', 'isolation'], powerlifting:['basic'], bodybuilding:['basic', 'isolation'], crossfit:['basic', 'explosive']};
function getFilters(sectionId, answers) {
  const a = normalize(answers || stored()), sec = getSections(a).find(s => s.id === sectionId);
  if (!sec || !SPEC[sec.dir]) return null;
  const groups = [], pick = k => arr(a[k]);
  const lv = levelOf(a, sec.dir);
  groups.push({key:'level', label:'Уровень', multi:true, options:(SPEC[sec.dir].levelOpts || LEVELS).map(o => ({id:o[0], label:o[1].split(' — ')[0]})), selected:lv ? [lv] : []});
  for (const f of SPEC[sec.dir].fields) {
    if (f.type !== 'check' || f.primary && sec.sub) continue;
    if (!isShown(FIELD[sec.dir + '_' + f.k], a) && !(f.primary && unknownPicked(a, sec.dir))) continue;
    const options = f.opts.filter(o => o[0] !== 'unknown' && o[0] !== 'other').map(o => ({id:o[0], label:o[1].replace(/\s*\(.*\)$/, '')}));
    groups.push({key:f.k, label:f.title, multi:true, options, selected:pick(sec.dir + '_' + f.k).filter(x => x !== 'unknown')});
  }
  groups.push({key:'place', label:'Место', multi:true, options:[{id:'home', label:'Дом'}, {id:'gym', label:'Зал'}, {id:'outdoor', label:'Улица'}], selected:[...new Set(arr(a.places).map(p => p.startsWith('home') ? 'home' : p === 'outdoor' ? 'outdoor' : 'gym'))]});
  const catalog = {};
  if (sec.dir === 'strength') {
    catalog.level = lv ? [CAT_LEVEL[lv]] : [];
    catalog.equipment = noGear(a) ? ['bodyweight'] : [...new Set(pick('strength_equipment').flatMap(e => CAT_EQUIP[e] || []).concat('bodyweight'))];
    catalog.place = [...new Set(arr(a.places).map(p => p.startsWith('home') ? 'home' : p === 'outdoor' ? 'outdoor' : 'gym'))];
    catalog.format = [...new Set(pick('strength_style').flatMap(s => CAT_FORMAT[s] || []))];
  }
  const maxMinutes = arr(a.barriers).includes('time') ? 20 : (MINUTES[a.minutes] || null);
  return {section:sec, groups, catalog, hints:{maxMinutes, lowImpact:arr(a.limits).some(x => ['back', 'joints'].includes(x)), gentle:gentle(a), learnTechnique:arr(a.barriers).includes('fear') || arr(a.barriers).includes('start'), avoidSparring:sec.dir === 'martial' && lv === 'novice', tone:str(a.tone), timeOfDay:str(a.time), event:a.event && a.event !== 'none' ? {kind:a.event, date:str(a.event_date), detail:str(a.event_detail)} : null, tryNew:str(a.tryNew)}};
}

/* ---------- сводка для ИИ и сервера ---------- */
function get(answers) {
  const a = normalize(answers || stored()), v = validate(a);
  return {version:VERSION, answers:a, complete:v.complete, missing:v.missing, errors:v.errors, blockers:blockers(a), gentle:gentle(a), sections:getSections(a), legacy:toLegacy(a),
    ai:{directions:sel(a).map(d => ({id:d, level:levelOf(a, d), details:Object.fromEntries(SPEC[d].fields.map(f => [f.k, a[d + '_' + f.k]]).filter(x => x[1] && (!Array.isArray(x[1]) || x[1].length)))})), goal:a.goal || '', places:arr(a.places), minutes:MINUTES[a.minutes] || null, limits:arr(a.limits), freq:a.freq || '', time:a.time || '', event:a.event && a.event !== 'none' ? {kind:a.event, date:a.event_date || '', detail:a.event_detail || ''} : null, recovery:arr(a.recovery), motivation:arr(a.motivation), tone:a.tone || '', barriers:arr(a.barriers), tryNew:a.tryNew || ''}};
}

window.SetUpSportProfile = {version:VERSION, DIRS, FIELDS, FIELD, SPEC, normalize, validate, blockers, toLegacy, visibleOpts, isShown, get, stored, persist, getSections, addable, addDirection, getFilters, sel, levelOf};
})();
