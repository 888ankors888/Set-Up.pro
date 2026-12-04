/* Set-Up.pro: экран каталога «Кардио» и «Мобильность и йога» внутри окна «Добавить тренировку».
   Не меняет sport-hub.js: после отрисовки хабом заменяет абзац-заглушку на кнопку настроек, виды и карточки.
   Карточка: нажатие на тело → экран техники, полезной информации и формы данных (время, дистанция, пульс, заметка);
   «＋» → только быстрое добавление (без формы, время по умолчанию). Подбор списка — по ответам анкеты.
   Также ставит «Программы» перед «Упражнениями». Запись — в журнал тренировок (nt1.workouts.entries). */
(() => {
'use strict';
if (window.__sportNsUi) return;
window.__sportNsUi = true;
const CATS = {cardio: true, mobility: true};
const KIND_OF = {run: 'run', walk: 'walk', bike: 'bike'};
const KIND_LBL = {run: 'Бег', walk: 'Ходьба', bike: 'Велосипед', other: 'Другое', mobility: 'Мобильность'};
const INT = {low: 'лёгкая', mid: 'средняя', high: 'высокая'};
const LVL = {beginner: 'начинающий', intermediate: 'средний', advanced: 'продвинутый'};
const PLC = {home: 'дом', gym: 'зал', outdoor: 'улица'};
const COL = {cardio: '#ff9f43', mobility: '#4fd1c5'};
const LV_CUM = {novice: ['beginner'], middle: ['beginner', 'intermediate'], advanced: []};
const STYLE_G = {stretch: 'stretch', yoga: 'yoga', pilates: 'pilates', joint: 'joints', recovery: 'recovery'};
const INT_FMT = {calm: 'basic', interval: 'explosive'};
const GEAR_ICON = "<svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' aria-hidden='true'><path d='M4 7h10M18 7h2M4 17h2M10 17h10'/><circle cx='16' cy='7' r='2'/><circle cx='8' cy='17' r='2'/></svg>";
const PLUS_ICON = "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' aria-hidden='true'><path d='M12 5v14M5 12h14'/></svg>";
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const arr = v => Array.isArray(v) ? v : [];
const pad = n => String(n).padStart(2, '0');
const grp = {cardio: 'all', mobility: 'all'};
const detail = {cardio: null, mobility: null};
const toast2 = t => { try { toast(t); } catch (e) {} };

/* техника / что нужно знать / частые ошибки — по виду нагрузки */
const INFO = {
  run: {
    tech: ['Корпус слегка наклонён вперёд от лодыжек, взгляд — вперёд на 10–20 м.', 'Плечи расслаблены, локти согнуты примерно под 90°, руки работают вдоль корпуса.', 'Стопа приземляется под центром тяжести, а не далеко перед собой; шаги частые и лёгкие.', 'Дыхание ритмичное; в спокойном темпе можно говорить фразами.'],
    know: ['Начните с разминки на 5 минут и закончите заминкой.', 'Увеличивайте объём постепенно: ориентир — не более 10 % в неделю.', 'Нужна беговая обувь с амортизацией; пора менять, когда она изношена.', 'Острая боль в колене, голени или стопе — повод остановиться.'],
    mistakes: ['Слишком быстрый старт и одышка в первые минуты.', 'Длинный шаг с ударом пяткой далеко перед корпусом.', 'Зажатые плечи и кулаки.']
  },
  walk: {
    tech: ['Спина ровная, взгляд вперёд, а не под ноги.', 'Шаг от пятки к носку, стопа катится плавно.', 'Руки согнуты в локтях и свободно работают в такт шагам.', 'В быстрой ходьбе шаг чаще, а не длиннее.'],
    know: ['Ходьба подходит почти всем и небольшой нагрузкой на суставы.', 'Ориентир темпа: дыхание учащённое, но говорить можно.', 'При прогулке дольше часа берите воду.'],
    mistakes: ['Сутулость и взгляд в землю.', 'Слишком длинный шаг с жёстким ударом пяткой.', 'Тяжёлые сумки в руках.']
  },
  bike: {
    tech: ['Высота седла: в нижнем положении педали нога почти прямая, слегка согнута в колене.', 'Вращайте педали по кругу, а не только давите вниз; ориентир — 70–90 об/мин.', 'Спина ровная, локти слегка согнуты, плечи расслаблены.', 'На подъёме снижайте передачу заранее.'],
    know: ['Для уличной езды нужны шлем и огни.', 'На велотренажёре настройте седло и руль до начала.', 'Колени движутся в одной линии с носками.', 'В поездках дольше 45–60 минут пейте воду.'],
    mistakes: ['Слишком низкое седло перегружает колени.', 'Слишком тяжёлая передача и малые обороты.', 'Сутулая спина и зажатые руки на руле.']
  },
  rope: {
    tech: ['Длина: если стать на середину скакалки, рукоятки доходят примерно до подмышек.', 'Локти прижаты к корпусу, вращайте кистями, а не всей рукой.', 'Прыжок низкий (2–3 см), приземление на переднюю часть стопы с мягкими коленями.', 'Корпус прямой, взгляд вперёд.'],
    know: ['Прыжки — ударная нагрузка: начинайте с коротких подходов и отдыха.', 'Нужна ровная упругая поверхность, лучше не бетон; подойдут кроссовки с амортизацией.', 'При проблемах с коленями, голеностопом или беременности сначала проконсультируйтесь с врачом.'],
    mistakes: ['Высокие прыжки и вращение всей рукой.', 'Приземление на пятки на жёстких ногах.', 'Скакалка не по росту.']
  },
  elliptical: {
    tech: ['Встаньте на педали всей стопой, спина прямая, взгляд вперёд.', 'Подвижные рукояти — для работы рук, неподвижные — для устойчивости.', 'Движение плавное, без рывков, колени не заваливаются внутрь.', 'Не наклоняйтесь корпусом на рукоять.'],
    know: ['Нагрузка на суставы ниже, чем при беге, удобно при возвращении к тренировкам.', 'Сопротивление и наклон меняйте постепенно.', 'Для разнообразия попробуйте обратное движение.'],
    mistakes: ['Опора всем весом на рукояти.', 'Слишком быстрый темп без контроля.', 'Отрыв пяток от педалей.']
  },
  rowing: {
    tech: ['Гребок: сначала отталкиваемся ногами, затем откидываем корпус, потом тянем рукоять к низу груди.', 'Возврат — в обратном порядке: руки вперёд, корпус наклоняется, колени сгибаются.', 'Спина прямая, без округления; плечи опущены.', 'Ровный темп — около 18–24 гребков в минуту.'],
    know: ['Большую часть работы делают ноги, поэтому не тяните только руками.', 'Отрегулируйте упоры для стоп до начала.', 'При болях в пояснице снизьте сопротивление и амплитуду.'],
    mistakes: ['Тяга руками раньше толчка ногами.', 'Круглая спина в начале и в конце гребка.', 'Слишком сильный откат назад.']
  },
  stretch: {
    tech: ['Растягивайтесь после небольшой разминки: мышцы должны быть тёплыми.', 'Доходите до лёгкого натяжения, без острой боли.', 'Удерживайте положение 20–40 секунд, дышите ровно, выдох дольше вдоха.', 'Работайте плавно, без пружинящих рывков.'],
    know: ['Не задерживайте дыхание.', 'Боль, покалывание или онемение — сигнал уменьшить амплитуду.', 'Регулярность важнее силы: лучше часто и по несколько минут.', 'При травмах мышц и суставов согласуйте нагрузку с врачом.'],
    mistakes: ['Пружинить в конце амплитуды.', 'Растяжка холодных мышц.', 'Гонка за глубиной в ущерб технике.']
  },
  yoga: {
    tech: ['Начинайте с устойчивой опоры: стопы и ладони ровно упираются в коврик.', 'Вытягивайте позвоночник на вдохе, углубляйте позу на выдохе.', 'Дыхание ровное через нос; если оно сбивается, выйдите из позы немного.', 'Выходите из позы так же медленно, как входили.'],
    know: ['Глубина позы приходит со временем, не нужно дотягиваться любой ценой.', 'Если не хватает гибкости, используйте блоки, ремень или подушку.', 'При беременности, травмах позвоночника и высоком давлении выбирайте программу вместе с врачом или инструктором.', 'Заканчивайте расслаблением (шавасана) 2–5 минут.'],
    mistakes: ['Перегиб в пояснице вместо вытяжения позвоночника.', 'Задержка дыхания.', 'Сравнение себя с другими.']
  },
  pilates: {
    tech: ['Нейтральное положение таза и позвоночника: естественный изгиб поясницы сохраняется.', 'Подтяните низ живота к позвоночнику, не задерживая дыхание.', 'Дыхание боковое: вдох расширяет рёбра, выдох — на усилии.', 'Движения медленные, подконтрольные, малой амплитуды.'],
    know: ['Качество важнее количества: обычно достаточно 8–12 повторений.', 'Шея и плечи расслаблены; при напряжении в шее подложите ладони под затылок.', 'При беременности и грыжах позвоночника проконсультируйтесь с врачом.'],
    mistakes: ['Рывки и инерция вместо контроля.', 'Подъём плеч к ушам.', 'Прогиб в пояснице при подъёме ног.']
  },
  joints: {
    tech: ['Двигайте сустав плавно по кругу, 8–12 повторений в каждую сторону.', 'Амплитуда комфортная, без боли.', 'Корпус стабилен: работает только нужный сустав.', 'Дышите спокойно, не напрягая лицо и плечи.'],
    know: ['Подходит как разминка перед тренировкой и как перерыв в течение дня.', 'Не нагружайте сустав весом и не делайте резких движений.', 'При острой боли, отёке или недавней травме пропустите занятие и обратитесь к врачу.'],
    mistakes: ['Слишком быстрые вращения.', 'Раскачка корпусом вместо работы сустава.', 'Игнорирование боли.']
  },
  recovery: {
    tech: ['Темп очень спокойный, нагрузка примерно 3–4 из 10.', 'Ролл катайте по мышце, а не по суставу и позвонкам; 1–2 минуты на область.', 'На уплотнениях задержитесь на 20–30 секунд.', 'Дышите глубоко животом, расслабляя мышцы.'],
    know: ['Восстановительные занятия подходят в дни отдыха и после тяжёлых тренировок.', 'Не катайте роллом поясницу и шею.', 'Дискомфорт — норма, острая боль — нет.', 'Сон и питание влияют на восстановление не меньше растяжки.'],
    mistakes: ['Слишком сильное давление и быстрые прокатывания.', 'Прокатка по суставам и позвоночнику.', 'Растяжка до боли.']
  },
  'cardio:free': {
    tech: ['Разогрейтесь 5 минут и выберите комфортный темп.', 'Следите за дыханием: в спокойном режиме можно говорить фразами.', 'Заканчивайте 3–5 минутами лёгкой заминки.'],
    know: ['Укажите вид нагрузки, время и по желанию дистанцию и пульс — так видно прогресс.', 'При головокружении или боли в груди остановитесь и обратитесь к врачу.'],
    mistakes: []
  },
  'mobility:free': {
    tech: ['Начните с мягких движений и ровного дыхания.', 'Не форсируйте амплитуду, работайте без боли.'],
    know: ['Укажите время и короткую заметку — например, что именно вы делали.'],
    mistakes: []
  }
};

function curDate() {
  let d = '';
  try { d = day; } catch (e) {}
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d))) { const t = new Date(); d = t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); }
  return d;
}

/* «Программы» должны стоять перед «Упражнениями» */
function swapTabs() {
  const root = document.querySelector('.sh-adds');
  if (!root) return;
  const bs = [...root.querySelectorAll('button')];
  const prog = bs.find(b => b.dataset.act === 'apanel' && b.dataset.v === 'prog') || bs.find(b => b.textContent.trim() === 'Программы');
  const lib = bs.find(b => b.dataset.act === 'apanel' && b.dataset.v === 'lib') || bs.find(b => b.textContent.trim() === 'Упражнения');
  if (!prog || !lib || prog.parentElement !== lib.parentElement) return;
  if (lib.compareDocumentPosition(prog) & Node.DOCUMENT_POSITION_FOLLOWING) lib.parentElement.insertBefore(prog, lib);
}

/* ответы анкеты → какие тренировки показывать */
function visible(cat) {
  const C = window.SportCatalog, p = window.SetUpSportProfile, items = C.items(cat);
  if (!p) return items;
  const a = p.normalize(p.stored());
  const lv = LV_CUM[p.levelOf(a, cat)] || [];
  const pl = [...new Set(arr(a.places).map(x => x.startsWith('home') ? 'home' : x === 'outdoor' ? 'outdoor' : 'gym'))];
  const kinds = cat === 'cardio' ? arr(a.cardio_kind).filter(k => k !== 'unknown') : [];
  const styles = cat === 'mobility' ? arr(a.mobility_style).filter(k => k !== 'unknown').map(s => STYLE_G[s] || s) : [];
  const inten = cat === 'cardio' ? arr(a.cardio_intensity) : [];
  const fm = inten.length && !inten.includes('mixed') ? inten.map(i => INT_FMT[i]).filter(Boolean) : [];
  return items.filter(x => x.free || (
    (!lv.length || lv.includes(x.level)) &&
    (!pl.length || (x.place || []).some(q => pl.includes(q))) &&
    (!kinds.length || kinds.includes(x.group)) &&
    (!styles.length || styles.includes(x.group)) &&
    (!fm.length || fm.includes(x.format))));
}

/* карточка как у силовых: пунктирная рамка, цветная точка, название, маленькая подпись, круг справа */
const CARD_STYLE = 'border:1px dashed rgba(255,255,255,.18);border-left:1px dashed rgba(255,255,255,.18);border-radius:14px;background:transparent;align-items:center;gap:10px;padding:6px 10px';
function subLine(x, col, grLabel) {
  return (grLabel ? `<span style='color:${col};font-weight:700'>${esc(grLabel)}</span> · ` : '') + esc((x.free ? 'любое время' : x.min + ' мин') + (INT[x.intensity] ? ' · ' + INT[x.intensity] : ''));
}
function card(x, col, grLabel) {
  return `<div class='sh-item' style='${CARD_STYLE}'>` +
    `<button type='button' data-ns-open='${esc(x.id)}' style='flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-align:left;padding:2px 0'>` +
    `<span style='flex:none;width:10px;height:10px;border-radius:50%;background:${col}'></span>` +
    `<span style='flex:1;min-width:0'>${esc(x.name)}<br><span class='sh-mu' style='font-size:12px'>${subLine(x, col, grLabel)}</span></span></button>` +
    `<button type='button' data-ns-quick='${esc(x.id)}' aria-label='Добавить' title='Добавить' style='flex:none;width:28px;height:28px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:transparent;color:rgba(255,255,255,.75);display:inline-flex;align-items:center;justify-content:center;padding:0'>${PLUS_ICON}</button></div>`;
}

/* экран упражнения: карточка, техника, важное, ошибки, форма, кнопка */
function list(title, items, ordered) {
  if (!items || !items.length) return '';
  const tag = ordered ? 'ol' : 'ul';
  return `<div class='sh-lbl' style='margin:14px 0 6px'>${esc(title)}</div><${tag} style='margin:0;padding-left:20px;font-size:13.5px;line-height:1.5'>${items.map(t => `<li style='margin-bottom:4px'>${esc(t)}</li>`).join('')}</${tag}>`;
}
function detailHtml(cat, it) {
  const C = window.SportCatalog, col = COL[cat], free = !!it.free, cardio = cat === 'cardio';
  const gl = Object.fromEntries(((C.meta(cat) || {}).groupLabels || []).map(x => [x.id, x]));
  const info = INFO[free ? cat + ':free' : it.group] || {};
  const box = 'border:1px solid rgba(255,255,255,.12);border-radius:14px;background:rgba(255,255,255,.04);padding:12px;margin-top:10px';
  const inp = 'width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:inherit;font:inherit';
  const lab = 'display:block;margin-top:10px;font-size:13px;opacity:.85';
  const meta = [LVL[it.level], (it.place || []).map(p => PLC[p]).join(' / ')].filter(Boolean).join(' · ');
  return `<div class='sh-row sh-sb' style='margin:10px 0 8px'><button type='button' class='sh-chip' data-ns-back>‹ Назад</button></div>` +
    `<div class='sh-item' style='${CARD_STYLE}'><span style='flex:none;width:10px;height:10px;border-radius:50%;background:${col}'></span><span style='flex:1;min-width:0'>${esc(it.name)}<br><span class='sh-mu' style='font-size:12px'>${subLine(it, col, gl[it.group] && !free ? gl[it.group].label : '')}${meta ? ' · ' + esc(meta) : ''}</span></span></div>` +
    `<div style='${box}'>` +
    (!free && it.desc ? `<div class='sh-lbl' style='margin:0 0 6px'>Как выполнять эту тренировку</div><p style='margin:0;font-size:13.5px;line-height:1.5'>${esc(it.desc)}</p>` : '') +
    list('Техника выполнения', info.tech, true) + list('Что нужно знать', info.know, false) + list('Частые ошибки', info.mistakes, false) + `</div>` +
    `<div style='${box}'><div class='sh-lbl' style='margin:0 0 2px'>Данные тренировки</div>` +
    (free && cardio ? `<label style='${lab}'>Вид<select id='nd-kind' style='${inp}'><option value='run'>Бег</option><option value='walk'>Ходьба</option><option value='bike'>Велосипед</option><option value='other'>Другое (скакалка, эллипс, гребля)</option></select></label>` : '') +
    (free ? `<label style='${lab}'>Название<input id='nd-name' maxlength='120' placeholder='Например, кросс в парке' style='${inp}'></label>` : '') +
    `<label style='${lab}'>Время, минут<input id='nd-min' type='number' inputmode='numeric' min='1' max='1440' value='${it.min || 30}' style='${inp}'></label>` +
    (cardio ? `<label style='${lab}'>Дистанция, км (по желанию)<input id='nd-dist' type='number' inputmode='decimal' min='0' max='10000' step='0.1' style='${inp}'></label><label style='${lab}'>Средний пульс (по желанию)<input id='nd-pulse' type='number' inputmode='numeric' min='30' max='240' style='${inp}'></label>` : '') +
    `<label style='${lab}'>Заметка<textarea id='nd-note' rows='2' maxlength='500' style='${inp}'></textarea></label>` +
    `<p id='nd-err' role='alert' style='color:#ff6b6b;font-size:13px;margin:8px 0 0'></p></div>` +
    `<button type='button' class='sh-btn big' data-ns-submit='${esc(it.id)}' style='margin-top:14px;width:100%'>Добавить упражнение в тренировку</button>`;
}

function parts(cat) {
  const C = window.SportCatalog;
  const m = C.meta(cat) || {}, groups = m.groupLabels || [], col = COL[cat];
  const vis = visible(cat), present = new Set(vis.map(x => x.group));
  const gs = groups.filter(x => present.has(x.id));
  if (grp[cat] !== 'all' && !present.has(grp[cat])) grp[cat] = 'all';
  const g = grp[cat], gl = Object.fromEntries(groups.map(x => [x.id, x]));
  const items = vis.filter(x => g === 'all' || x.group === g);
  const chips = [{id: 'all', label: 'Все', icon: ''}].concat(gs).map(x => `<button type='button' class='sh-chip${x.id === g ? ' on' : ''}' data-ns-g='${esc(x.id)}' style='flex:none'>${esc((x.icon ? x.icon + ' ' : '') + x.label)}</button>`).join('');
  const cards = items.map(x => card(x, col, gl[x.group] && g === 'all' && !x.free ? gl[x.group].label : '')).join('');
  return {chips, list: cards || `<p class='sh-mu' style='margin-top:10px'>По вашим ответам в анкете подходящих тренировок нет. Измените фильтры в настройках.</p>`};
}

function fill(box) {
  const cat = box.dataset.cat, C = window.SportCatalog;
  const top = box.querySelector('#ns-top'), li = box.querySelector('#ns-list');
  const it = detail[cat] && C.items(cat).find(x => x.id === detail[cat]);
  if (!it) detail[cat] = null;
  if (top) top.style.display = it ? 'none' : 'flex';
  if (it) { if (li) li.innerHTML = detailHtml(cat, it); return; }
  const p = parts(cat);
  const ch = box.querySelector('#ns-chips');
  if (ch) ch.innerHTML = p.chips;
  if (li) li.innerHTML = p.list;
}

function mount() {
  swapTabs();
  const on = document.querySelector('button[data-act="catset"].on');
  if (!on) return;
  const cat = on.dataset.v;
  if (!CATS[cat]) return;
  const rest = document.querySelector('[data-arest]');
  if (!rest) return;
  const old = rest.querySelector('#ns-box');
  if (old && old.dataset.cat === cat) return;
  if (old) old.remove();
  const last = rest.lastElementChild;
  if (!last || last.tagName !== 'P') return;
  const box = document.createElement('div');
  box.id = 'ns-box';
  box.dataset.cat = cat;
  box.innerHTML = `<div id='ns-top' style='display:flex;align-items:stretch;gap:6px;margin:10px 0 8px'><button type='button' class='sh-chip' data-ss-gear title='Фильтры' aria-label='Фильтры' style='flex:none;align-self:stretch;display:inline-flex;align-items:center;justify-content:center;padding:0 9px;line-height:0'>${GEAR_ICON}</button><div id='ns-chips' class='sh-chips' style='flex:1;min-width:0;margin:0;flex-wrap:nowrap;overflow-x:auto'></div></div><div id='ns-list'></div>`;
  last.replaceWith(box);
  fill(box);
  try { if (window.__sportSectionsRender) window.__sportSectionsRender(); } catch (e) {}
}

/* сборка и запись в журнал */
function buildEntry(cat, it, v) {
  const free = !!it.free, cardio = cat === 'cardio';
  const minutes = Math.round(Number(v.min));
  if (!(minutes >= 1 && minutes <= 1440)) throw new Error('Укажите время от 1 до 1440 минут');
  const kind = cardio ? (free ? (v.kind || 'other') : (KIND_OF[it.group] || 'other')) : 'mobility';
  let dist = null;
  if (cardio && v.dist !== '' && v.dist != null) { dist = Number(v.dist); if (!(dist >= 0 && dist <= 10000)) throw new Error('Дистанция указана неверно'); }
  const name = free ? (String(v.name || '').trim() || (cardio ? 'Свободная тренировка: ' + KIND_LBL[kind] : 'Свободная тренировка: мобильность')) : it.name;
  const notes = [v.pulse ? 'Средний пульс: ' + v.pulse : '', String(v.note || '').trim()].filter(Boolean).join('. ').slice(0, 2000);
  return {id: 'ns-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: curDate(), kind, name: name.slice(0, 160), minutes, distance: dist, sets: null, reps: null, weight: null, muscleGroup: null, exerciseId: null, notes};
}
function save(e) {
  const raw = localStorage.getItem('nt1');
  if (!raw) throw new Error('Сначала заполните профиль');
  const st = JSON.parse(raw), W = window.FoodWorkoutsStore;
  if (!st.workouts || typeof st.workouts !== 'object') st.workouts = W && W.empty ? JSON.parse(JSON.stringify(W.empty)) : {version: 1, plansByDate: {}, entries: []};
  if (!Array.isArray(st.workouts.entries)) st.workouts.entries = [];
  st.workouts.entries.push(e);
  if (W && W.validate) W.validate(st.workouts);
  localStorage.setItem('nt1', JSON.stringify(st));
  try { S.workouts = st.workouts; } catch (x) {}
}
function finish(entry) {
  save(entry);
  toast2('Добавлено: ' + entry.name + ' · ' + entry.minutes + ' мин');
  Object.keys(detail).forEach(k => { detail[k] = null; });
  const x = document.querySelector('.sh-modal [data-act="mclose"]');
  if (x) x.click();
  try { window.dispatchEvent(new Event('setupdatechange')); } catch (e) {}
}

document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-ns-g],[data-ns-open],[data-ns-quick],[data-ns-back],[data-ns-submit]');
  if (!t) return;
  const box = t.closest('#ns-box');
  if (!box) return;
  ev.preventDefault();
  ev.stopPropagation();
  const cat = box.dataset.cat, C = window.SportCatalog;
  const scrollTop = () => { const ab = document.querySelector('.sh-abody'); if (ab) ab.scrollTop = 0; };
  if (t.hasAttribute('data-ns-g')) { grp[cat] = t.dataset.nsG; fill(box); return; }
  if (t.hasAttribute('data-ns-back')) { detail[cat] = null; fill(box); return; }
  if (t.hasAttribute('data-ns-open')) { detail[cat] = t.dataset.nsOpen; fill(box); scrollTop(); return; }
  if (t.hasAttribute('data-ns-quick')) {
    const it = C.items(cat).find(x => x.id === t.dataset.nsQuick);
    if (!it) return;
    if (it.free) { detail[cat] = it.id; fill(box); scrollTop(); return; }
    try { finish(buildEntry(cat, it, {min: it.min || 30})); } catch (e) { toast2(e && e.message ? e.message : 'Не удалось добавить'); }
    return;
  }
  const it = C.items(cat).find(x => x.id === t.dataset.nsSubmit);
  if (!it) return;
  const q = s => box.querySelector(s), val = s => { const el = q(s); return el ? el.value : ''; };
  try {
    finish(buildEntry(cat, it, {min: val('#nd-min'), dist: val('#nd-dist'), pulse: val('#nd-pulse'), note: val('#nd-note'), name: val('#nd-name'), kind: val('#nd-kind')}));
  } catch (e) { const er = q('#nd-err'); if (er) er.textContent = e && e.message ? e.message : 'Не удалось сохранить'; }
}, true);

window.addEventListener('sportprofile:changed', () => {
  const box = document.getElementById('ns-box');
  if (box) { try { fill(box); } catch (e) {} }
});

let timer = 0;
const mo = new MutationObserver(() => {
  clearTimeout(timer);
  timer = setTimeout(() => { mo.disconnect(); try { mount(); } catch (e) {} finally { mo.observe(document.body, {childList: true, subtree: true}); } }, 60);
});
mo.observe(document.body, {childList: true, subtree: true});
try { mount(); } catch (e) {}
})();
