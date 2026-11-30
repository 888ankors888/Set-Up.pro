/* Первое открытие: сразу раздел «Питание», окно-пояснение и подсказка, где найти «Мои данные». */
(() => {
'use strict';
if (window.setupFirstRun) return; window.setupFirstRun = true;
const KEY = 'setup_onboard';
const get = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return 'done'; } };
const set = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };
const css = document.createElement('style');
css.textContent = `
.fr-back{position:fixed;inset:0;z-index:9000;background:rgba(2,9,7,.78);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px}
.fr-card{width:100%;max-width:400px;background:#0c1d17;border:1px solid rgba(184,255,44,.35);border-radius:24px;padding:22px;color:#effff6;box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 30px rgba(184,255,44,.15);font-family:system-ui,-apple-system,sans-serif}
.fr-card h2{margin:0 0 10px;font-size:22px;line-height:1.2}
.fr-card p{margin:0 0 10px;font-size:15px;line-height:1.5;color:#c3dccf}
.fr-btn{display:block;width:100%;border:0;border-radius:16px;padding:14px;font-size:16px;font-weight:700;background:#b8ff2c;color:#000;margin-top:14px;cursor:pointer}
.fr-btn.ghost{background:transparent;color:#9fbfae;border:1px solid rgba(255,255,255,.14);margin-top:8px;font-weight:600}
.fr-tip{position:fixed;z-index:9500;max-width:250px;background:#b8ff2c;color:#071108;border-radius:16px;padding:12px 34px 12px 14px;font:600 14px/1.35 system-ui,-apple-system,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.5),0 0 22px rgba(184,255,44,.6);animation:frpulse 1.6s ease-in-out infinite}
.fr-tip::after{content:"";position:absolute;left:var(--ax,50%);bottom:-8px;width:16px;height:16px;background:#b8ff2c;transform:translateX(-50%) rotate(45deg);border-radius:3px}
.fr-tip.below::after{bottom:auto;top:-8px}
.fr-tip button{position:absolute;top:6px;right:8px;border:0;background:none;color:#071108;font-size:20px;line-height:1;cursor:pointer}
.fr-coach{position:fixed;z-index:9400;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 62px);max-width:440px;margin:0 auto;background:#0c1d17;border:1px solid rgba(184,255,44,.45);border-radius:20px;padding:12px 14px;color:#effff6;box-shadow:0 12px 36px rgba(0,0,0,.6),0 0 22px rgba(184,255,44,.18);font-family:system-ui,-apple-system,sans-serif}
.fr-coach.inl{position:static;margin:8px 12px;max-width:none;box-shadow:none}
.fr-coach .fr-st{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#b8ff2c;margin-bottom:3px}
.fr-coach b{display:block;font-size:16px;line-height:1.25;margin-bottom:4px}
.fr-coach p{margin:0;font-size:13.5px;line-height:1.4;color:#c3dccf}
.fr-coach .fr-row{display:flex;gap:8px;align-items:center;margin-top:10px}
.fr-coach .fr-btn{margin:0;padding:10px 14px;font-size:14px;border-radius:13px;width:auto;flex:1}
.fr-coach .fr-skip{border:0;background:none;color:#8fb09e;font-size:12.5px;cursor:pointer;padding:6px 4px;white-space:nowrap}
.fr-hl{outline:2px solid #b8ff2c!important;outline-offset:3px;border-radius:18px;box-shadow:0 0 0 6px rgba(184,255,44,.14),0 0 28px rgba(184,255,44,.45)!important;transition:box-shadow .3s}
.fr-fact{font-size:13px;color:#9fd9b4;background:rgba(184,255,44,.08);border:1px solid rgba(184,255,44,.2);border-radius:14px;padding:10px 12px;margin:0 0 10px}
.fr-help{position:absolute;z-index:800;left:14px;top:calc(env(safe-area-inset-top,0px) + 62px);max-width:150px;min-height:38px;border-radius:14px;border:1.5px solid #b8ff2c;background:rgba(10,28,21,.88);color:#b8ff2c;font:700 12.5px/1.15 system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;text-align:left;cursor:pointer;padding:6px 12px;animation:frglow 2.2s ease-in-out infinite}
.fr-help small{font:600 11px/1.1 system-ui,-apple-system,sans-serif;color:#effff6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:126px}
@keyframes frglow{0%,100%{box-shadow:0 0 8px rgba(184,255,44,.4),0 0 18px rgba(184,255,44,.2)}50%{box-shadow:0 0 14px rgba(184,255,44,.85),0 0 30px rgba(184,255,44,.45)}}
@keyframes frpulse{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
`;
document.head.append(css);
let modal = null, tip = null, timer = 0;
function showModal() {
  if (modal) return;
  modal = document.createElement('div'); modal.className = 'fr-back';
  modal.innerHTML = `<div class="fr-card" role="dialog" aria-modal="true"><h2>Добро пожаловать в Set-Up</h2><p>Приложение работает по спортивным и нутриционным алгоритмам, а также включает много функций на основе ИИ.</p><p>Чтобы расчёты были точнее и персонально под вас, дополните информацию о себе в разделе «Мои данные». Пока используются примерные значения.</p><button class="fr-btn" data-fr="show">Показать, где это</button><button class="fr-btn ghost" data-fr="later">Позже</button></div>`;
  modal.addEventListener('click', e => { const b = e.target.closest('[data-fr]'); if (!b) return; modal.remove(); modal = null; if (b.dataset.fr === 'login') { set('done'); window.setupAccount.open('login'); return; } if (b.dataset.fr === 'show') { set('hint'); startHint(); } else set('done'); });
  document.body.append(modal);
}
function stopHint() { clearInterval(timer); timer = 0; if (tip) { tip.remove(); tip = null; } }
function startHint() {
  if (tip) return;
  tip = document.createElement('div'); tip.className = 'fr-tip';
  tip.innerHTML = '<span></span><button type="button" aria-label="Закрыть">×</button>';
  tip.querySelector('button').addEventListener('click', () => { set('done'); stopHint(); });
  document.body.append(tip);
  const place = () => {
    if (!tip) return;
    const quick = document.getElementById('setup-quick-menu'), open = quick && !quick.classList.contains('is-closed');
    const target = open ? quick.querySelector('[data-q="data"]') : document.querySelector('#nav .setup-menu-trigger');
    if (!target) { tip.style.display = 'none'; return; }
    tip.style.display = '';
    tip.firstElementChild.textContent = open ? 'Здесь «Данные»: нажмите и заполните анкету о себе' : 'Нажмите «+», затем выберите «Данные»';
    const r = target.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight, vw = innerWidth;
    let left = Math.min(vw - tw - 10, Math.max(10, r.left + r.width / 2 - tw / 2));
    const below = open; tip.classList.toggle('below', below);
    tip.style.left = left + 'px'; tip.style.top = (below ? r.bottom + 12 : r.top - th - 12) + 'px';
    tip.style.setProperty('--ax', (r.left + r.width / 2 - left) + 'px');
  };
  place(); timer = setInterval(place, 250);
}
document.addEventListener('click', e => {
  if (get() !== 'hint') return;
  if (e.target.closest('[data-q="data"]')) { set('step:goals:0:m'); stopHint(); }
}, true);
/* ---------- Обучение: единый движок шагов ---------- */
const TAB = { goals: 'goals', sport: 'sport', eat: 'diary', habits: 'habits', report: 'report', profile: 'profile' };
const NAV = { sport: 'sport', eat: 'eat', habits: 'tracker' };
const ORDER = ['goals', 'sport', 'eat', 'habits'];
const NAMES = { goals: 'Мои данные', sport: 'Спорт', eat: 'Питание', habits: 'Привычки', report: 'Отчёты', profile: 'Настройки' };
const nt1 = () => { try { return JSON.parse(localStorage.getItem('nt1') || '{}') || {}; } catch (e) { return {}; } };
const fpSport = () => { const h = nt1().sportHub || {}; return JSON.stringify([h.dated, h.extra, h.repeats]); };
const sessN = () => ((nt1().sportHub || {}).sessions || []).length;
const entN = () => (nt1().entries || []).length;
const $q = q => document.querySelector(q);
const aiBtn = () => [...document.querySelectorAll('#app button')].find(b => /Разбор через ИИ/.test(b.textContent));
const blk = (id, name, text) => ({ sel: id, off: 190, title: name, text: text + ' После заполнения нажмите кнопку сохранения в конце блока.', btn: 'Дальше' });
const TOURS = {
  goals: [
    blk('#goals-questionnaire-about', 'О вас', 'Укажите пол, возраст, рост, вес и главную цель. По этим данным считаются норма калорий, белков, жиров и углеводов, а также цель по воде.'),
    blk('#goals-questionnaire-nutrition', 'Питание', 'Режим дня, рацион, ограничения и привычки в еде. Откройте нужные категории и отметьте то, что про вас. По ним подбираются подсказки «Что съесть?» и ИИ-анализ питания.'),
    blk('#goals-questionnaire-sport', 'Спорт', 'Опыт, здоровье, удобные дни и формат занятий. Из этого ИИ собирает программу тренировок и подбирает безопасную нагрузку.'),
    blk('#goals-questionnaire-habits', 'Привычки', 'Откройте категории и выберите привычки, которые хотите внедрить. Они появятся в трекере привычек, а личная цель по воде сразу подключится к разделу «Питание».'),
    { sel: '.goals-save-all', off: 260, title: 'Сохраните анкету', text: 'Нажмите подсвеченную кнопку «Сохранить анкету». После этого расчёты станут персональными.', wait: () => localStorage.setup_data_saved === '1', init: () => { delete localStorage.setup_data_saved; } }
  ],
  sport: [
    { sel: '[data-act="addmenu"]', title: 'Запланируйте тренировку', text: 'Нажмите «Добавить тренировку» и выберите готовую программу или создайте свою.', init: fpSport, wait: s => fpSport() !== s,
      modal: { match: '.sh-addm', title: 'Способы добавить тренировку', text: 'Строка поиска ищет упражнение или программу. «Программы» это готовые и ваши сохранённые. «Через ИИ» собирает программу под вашу анкету. Сердце открывает избранное. Выберите любой вариант.' } },
    { sel: () => $q('[data-act="rep"]')?.closest('.sh-card'), title: 'Тренировка в плане', text: 'Она появилась в блоке «Тренировки дня»: название, время, число упражнений и общий тоннаж. Кнопки справа: повтор по циклу или датам, редактирование и удаление.', btn: 'Дальше' },
    { sel: '[data-act="dchk"]', title: 'Как ставится выполнение', text: 'Отметьте упражнение галочкой справа: засчитаются все его подходы. Подходы можно отмечать и по одному, открыв упражнение. Отметьте хотя бы одно.', wait: () => !!$q('.sh-dchk.on') },
    { sel: '[data-act="dfin"]', title: 'Завершите тренировку', text: 'Нажмите «Тренировка выполнена»: откроются итоги по времени, тоннажу и калориям.', init: sessN, wait: s => sessN() > s,
      modal: { match: '[data-act="rsave"]', title: 'Сохраните тренировку', text: 'Нажмите «Сохранить тренировку», чтобы запись попала в историю. Кнопка с искрами рядом запускает разбор тренировки от ИИ.' } },
    { sel: '[data-act="rai"]', title: 'Разбор тренировки от ИИ', text: 'Нажмите кнопку с искрами: ИИ оценит тренировку и сравнит её с прошлыми. Все выполненные тренировки и разборы от ИИ записываются в историю тренировок.', btn: 'Понятно' }
  ],
  eat: [
    { sel: '.add-meal-btn', title: 'Запишите приём пищи', text: 'Нажмите «Добавить приём пищи», выберите завтрак, обед, ужин или перекус и добавьте продукт.', init: entN, wait: s => entN() > s,
      modal: { match: '.meal-dialog-head,.fam-back', title: 'Способы добавить еду', text: 'Можно просто написать блюдо в строке. Кнопки под ней: «Поиск через ИИ» оценит КБЖУ по описанию, «Избранное» хранит частые блюда, «Фото» распознаёт еду по снимку, «Штрихкод» читает упаковку, «Каталог» ищет продукт по базе.' } },
    { sel: () => $q('.ent') || $q('.meal-record-list'), title: 'Запись в дневнике', text: 'Приём пищи появился ниже в списке: видны название, время, калории и белки, жиры, углеводы. Метка показывает, насколько блюдо близко к вашим целям. Запись можно удалить кнопкой справа.', btn: 'Дальше' },
    { sel: '#diary-daily-energy', title: 'Диаграмма «Энергия дня»', text: 'Кольцо показывает, сколько калорий съедено и сколько осталось до нормы. Ниже полосы белков, жиров и углеводов относительно цели. Переключатель «Съедено» и «Осталось» меняет вид.', btn: 'Дальше' },
    { sel: aiBtn, title: 'Разбор питания через ИИ', text: 'Кнопка «Разбор через ИИ» оценивает всё, что вы съели сегодня: насколько питание близко к вашим нормам и что стоит поправить. Лучше открывать её после нескольких приёмов пищи.', btn: 'Понятно' }
  ],
  habits: [
    { sel: '[data-hb-add]', title: 'Добавьте привычку', text: 'Нажмите «Добавить привычку», отметьте галочкой нужные и закройте окно крестиком.', wait: () => !!$q('.hb-card') },
    { sel: '.hb-cta', title: 'Как ставится выполнение', text: 'Нажмите «Отметить выполнение» на карточке привычки: так засчитывается выбранный день. Даты в карточке только показывают выбранный день, сама отметка ставится кнопкой.', wait: () => !!$q('.hb-cta.is-done') }
  ],
  report: [
    { sel: () => $q('#app h1'), title: 'Отчёты', text: 'Выберите диапазон дат и нажмите «Применить диапазон». Ниже собраны отчёты за период, например по питанию: сколько записано калорий, в какие дни были записи и средние Б/Ж/У.', btn: 'Понятно' }
  ],
  profile: [
    { sel: () => $q('#app h1'), title: 'Настройки', text: 'Здесь время напоминаний о еде и показ их на экране «Сегодня». Ниже настройки переноса и резервных копий данных.', btn: 'Понятно' }
  ]
};
const parse = st => { const m = /^step:(\w+):(\d+):([mh])$/.exec(st); return m ? [m[1], +m[2], m[3]] : null; };
const setStep = (n, i, m) => set('step:' + n + ':' + i + ':' + m);
let coach = null, hlEl = null, lastKey = '', snapFor = '', snap = null, helpBtn = null;
const nav = d => { const b = document.querySelector('#nav .setup-wordnav > [data-setup-destination="' + d + '"]') || document.querySelector('[data-setup-destination="' + d + '"]'); if (b) b.click(); };
const anyModal = () => [...document.querySelectorAll('.fam-back,.sh-modal,dialog[open],.meal-dialog-head,.fr-back')].some(e => e.getClientRects().length > 0);
function clearCoach() { if (coach) { coach.remove(); coach = null; } if (hlEl) { hlEl.classList.remove('fr-hl'); hlEl = null; } lastKey = ''; }
function highlight(el) { if (hlEl && hlEl !== el) hlEl.classList.remove('fr-hl'); hlEl = el; if (el) el.classList.add('fr-hl'); }
function scrollTo(el, off) { if (!el) return; const r = el.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, r.top + scrollY - off), behavior: 'smooth' }); }
function coachCard(key, html, onBtn, onSkip) {
  const dlg = [...document.querySelectorAll('dialog[open]')].find(e => e.getClientRects().length > 0);
  if (!coach || lastKey !== key || !coach.isConnected) {
    clearCoach(); lastKey = key;
    coach = document.createElement('div'); coach.className = 'fr-coach'; coach.innerHTML = html;
    coach.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; if (b.dataset.c === 'skip') onSkip(); else onBtn(b.dataset.c); });
    if (dlg) { coach.classList.add('inl'); const head = dlg.querySelector('.meal-dialog-head'); if (head) head.after(coach); else dlg.prepend(coach); }
    else document.body.append(coach);
  }
}
function ask(html, onChoice) {
  if (modal) return;
  modal = document.createElement('div'); modal.className = 'fr-back';
  modal.innerHTML = '<div class="fr-card" role="dialog" aria-modal="true">' + html + '</div>';
  modal.addEventListener('click', e => { const b = e.target.closest('[data-fr]'); if (!b) return; modal.remove(); modal = null; onChoice(b.dataset.fr); });
  document.body.append(modal);
}
const skipAll = () => { set('done'); clearCoach(); };
function endTour(n, m) {
  clearCoach(); snapFor = '';
  if (n === 'report' || n === 'profile') { try { localStorage['setup_seen_' + n] = '1'; } catch (e) { } }
  if (m === 'h') { set('done'); if (typeof toast === 'function') toast('Обучение по разделу пройдено'); return; }
  if (n === 'goals') { set('offer'); return; }
  const i = ORDER.indexOf(n); set(i < ORDER.length - 1 ? 'intro:' + ORDER[i + 1] : 'fin');
}
function stepTour(n, i, m) {
  const steps = TOURS[n], st = steps && steps[i];
  if (!st) { endTour(n, m); return; }
  const stateKey = get();
  const hdr = '<div class="fr-st">' + (m === 'm' && ORDER.indexOf(n) > 0 ? 'Раздел ' + ORDER.indexOf(n) + ' из 3 · ' : 'Обучение · ') + NAMES[n] + (steps.length > 1 ? ' · шаг ' + (i + 1) + ' из ' + steps.length : '') + '</div>';
  const skip = '<button class="fr-skip" data-c="skip">Пропустить обучение</button>';
  if (typeof tab !== 'undefined' && tab !== TAB[n]) {
    const d = NAV[n];
    coachCard('go' + n, hdr + '<b>' + st.title + '</b><p>' + (d ? 'Перейдите в раздел «' + NAMES[n] + '».' : 'Вернитесь на страницу «' + NAMES[n] + '».') + '</p><div class="fr-row">' + (d ? '<button class="fr-btn" data-c="go">Перейти</button>' : '') + skip + '</div>', () => nav(d), skipAll);
    return;
  }
  if (snapFor !== stateKey) { snapFor = stateKey; snap = st.init ? st.init() : null; }
  if (anyModal()) {
    const mm = st.modal && document.querySelector(st.modal.match);
    if (mm) coachCard('m' + stateKey, '<div class="fr-st">' + NAMES[n] + '</div><b>' + st.modal.title + '</b><p>' + st.modal.text + '</p>', () => {}, skipAll);
    else clearCoach();
    return;
  }
  if (st.wait && st.wait(snap)) { clearCoach(); snapFor = ''; setStep(n, i + 1, m); return; }
  const el = typeof st.sel === 'function' ? st.sel() : document.querySelector(st.sel);
  if (!el) { clearCoach(); return; }
  highlight(el);
  if (lastKey !== stateKey) scrollTo(el, st.off || 300);
  coachCard(stateKey, hdr + '<b>' + st.title + '</b><p>' + st.text + '</p><div class="fr-row">' + (st.btn ? '<button class="fr-btn" data-c="next">' + st.btn + '</button>' : '') + skip + '</div>', () => { clearCoach(); snapFor = ''; setStep(n, i + 1, m); }, skipAll);
}
document.addEventListener('click', e => {
  if (e.target.closest('.goals-save-all')) { try { localStorage.setup_data_saved = '1'; } catch (x) {} }
}, true);
function offer() {
  ask('<h2>Анкета сохранена</h2><p>Теперь расчёты подстроены под вас. Хотите продолжить обучение? Коротко покажу каждый раздел и помогу сделать в нём первое действие.</p><button class="fr-btn" data-fr="go">Продолжить обучение</button><button class="fr-btn ghost" data-fr="no">Позже</button>' + (window.setupAccount && window.setupAccount.ready() && !window.setupAccount.logged() ? '<button class="fr-btn ghost" data-fr="acc">Создать аккаунт, чтобы не потерять данные</button>' : ''), c => { if (c === 'acc') { set('intro:sport'); window.setupAccount.open('register'); } else set(c === 'go' ? 'intro:sport' : 'done'); });
}
const INTRO = {
  sport: { ico: '💪', title: 'Спорт: тренировки по плану', text: 'Здесь вы планируете тренировки на любой день, повторяете их по циклу или по выбранным датам и отмечаете выполнение подходов. ИИ может собрать программу под вашу анкету и разобрать результат.', fact: 'Интересный факт: мышцам обычно нужно 48–72 часа на восстановление, поэтому приложение показывает нагрузку по группам мышц и подсказывает, что уже отдохнуло.', go: 'Показать: запланируйте тренировку' },
  eat: { ico: '🍽️', title: 'Питание: дневник и КБЖУ', text: 'Записывайте приёмы пищи вручную, по каталогу, штрихкоду, фото тарелки или текстом, ИИ оценит калории и БЖУ. Приложение сравнивает съеденное с вашей нормой и подсказывает, что съесть дальше.', fact: 'Интересный факт: норма калорий считается по формуле Миффлина — Сан-Жеора, одной из самых проверенных для оценки основного обмена, с поправкой на активность и цель.', go: 'Показать: запишите приём пищи' },
  habits: { ico: '✅', title: 'Привычки: маленькие шаги', text: 'Выбирайте привычки из 14 групп или создавайте свои. Каждая привычка получает карточку с кольцом прогресса за 7 дней, а отметка ставится только вашим нажатием.', fact: 'Интересный факт: по исследованию Университетского колледжа Лондона (Lally и др., 2009), привычка закрепляется в среднем за 66 дней, а один пропуск почти не мешает. Регулярность важнее идеальности.', go: 'Показать: добавьте привычку' }
};
function intro(k) {
  const x = INTRO[k], n = ORDER.indexOf(k);
  ask('<p style="font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#b8ff2c">Раздел ' + n + ' из 3</p><h2>' + x.ico + ' ' + x.title + '</h2><p>' + x.text + '</p><p class="fr-fact">' + x.fact + '</p><button class="fr-btn" data-fr="go">' + x.go + '</button><button class="fr-btn ghost" data-fr="no">Пропустить обучение</button>', c => { if (c === 'go') { setStep(k, 0, 'm'); nav(NAV[k]); } else set('done'); });
}
function finish() {
  ask('<h2>Обучение пройдено</h2><p>Вы заполнили анкету, запланировали и выполнили тренировку, записали приём пищи и добавили привычку. Остальное найдёте в меню «+»: отчёты, сканер тарелки, вода и быстрые добавления. Если что-то забудете, нажмите значок вопроса в левом верхнем углу страницы.</p><button class="fr-btn" data-fr="ok">Начать пользоваться</button>', () => set('done'));
}
/* значок «?» — обучение по текущей странице */
function pageTour() { return Object.keys(TAB).find(k => TAB[k] === (typeof tab !== 'undefined' ? tab : '')); }
function pageDone(n) {
  const d = nt1(), h = d.sportHub || {};
  if (n === 'sport') return (h.sessions || []).length > 0 || Object.keys(h.dated || {}).length > 0 || Object.keys(h.extra || {}).length > 0 || (h.repeats || []).length > 0;
  if (n === 'eat') return (d.entries || []).length > 0;
  if (n === 'habits') return !!$q('.hb-card');
  if (n === 'goals') return localStorage.setup_data_saved === '1' || !!(d.profile && d.profile.bodyGoal);
  return localStorage['setup_seen_' + n] === '1';
}
function syncHelp() {
  const st = get(), n = (st === 'done' || st === '') ? pageTour() : null;
  const show = n && !pageDone(n) && !anyModal() && !(typeof editing !== 'undefined' && editing);
  if (!show) { if (helpBtn) { helpBtn.remove(); helpBtn = null; } return; }
  if (helpBtn && helpBtn.dataset.n !== n) { helpBtn.remove(); helpBtn = null; }
  if (!helpBtn) {
    helpBtn = document.createElement('button'); helpBtn.type = 'button'; helpBtn.className = 'fr-help'; helpBtn.dataset.n = n; helpBtn.innerHTML = '<span>Пройти обучение</span><small>' + NAMES[n] + '</small>'; helpBtn.setAttribute('aria-label', 'Пройти обучение по разделу ' + NAMES[n]);
    helpBtn.addEventListener('click', () => { const k = pageTour(); if (k) { snapFor = ''; setStep(k, 0, 'h'); } });
    document.body.append(helpBtn);
  }
}
/* Первое открытие без окна приветствия: без аккаунта сразу «Мои данные», с аккаунтом остаётся «Питание». */
function skipWelcome() {
  set('done');
  try {
    if (!localStorage.getItem('setup_auth') && typeof tab !== 'undefined' && tab !== 'goals') {
      tab = 'goals';
      if (typeof render === 'function') render();
      window.scrollTo(0, 0);
    }
  } catch (e) {}
}
function tick() {
  const st = get();
  syncHelp();
  if (st === 'done' || st === '') { if (coach) clearCoach(); return; }
  if (typeof S === 'undefined' || !S.profile || (typeof editing !== 'undefined' && editing)) return;
  if (st === 'pending') skipWelcome();
  else if (st === 'hint') startHint();
  else if (st === 'offer') offer();
  else if (st === 'fin') finish();
  else if (st.startsWith('intro:')) intro(st.slice(6));
  else { const p = parse(st); if (p) stepTour(p[0], p[1], p[2]); }
}
setInterval(tick, 700);
window.setupRestartTour = () => { set('pending'); };
})();
