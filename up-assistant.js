/* Помощник. Кнопка «Чат» в нижнем меню перерисована как шар с микрофоном: тап открывает чат с помощником,
   долгое нажатие или двойной тап включают голосовую команду (облачко у кнопки). Сам чат с друзьями открывается из меню «+»
   (food-quickmenu.js). В списке диалогов страницы «Чат» (#setup-chat-page) по-прежнему стоит строка «Помощник Set-Up», в окне Up (#ff-sheet) — кнопка.
   Помощник знает, где что лежит, открывает нужный раздел, понимает команды (текстом или голосом), например «записать завтрак овсянка»,
   и запускает пошаговое обучение (движок из first-run.js по ключу localStorage setup_onboard). Работает без сервера. */
(() => {
'use strict';
if (window.__upAssistant) return;
window.__upAssistant = true;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const norm = t => String(t || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const say = m => { try { if (typeof window.toast === 'function') window.toast(m); } catch (e) {} };
const KEY = 'setup_assistant_chat';
let log = [];
try { log = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) { log = []; }
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(log.slice(-40))); } catch (e) {} };
const sheet = () => document.getElementById('ff-sheet');
const chatPage = () => document.getElementById('setup-chat-page');
const closeUp = () => { const d = sheet(); if (d && d.open) { try { d.close(); } catch (e) {} } };
const nowMeal = () => { const h = new Date().getHours(); return h < 11 ? 'Завтрак' : h < 16 ? 'Обед' : h < 21 ? 'Ужин' : 'Перекус'; };
let acted = false;

const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>';
const MICNAV = '<g fill="none" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round"><rect x="216" y="130" width="80" height="150" rx="40" stroke-width="17"/><path d="M 168 250 Q 168 340 256 340 Q 344 340 344 250" stroke-width="17"/><path d="M 256 340 L 256 388" stroke-width="15"/><path d="M 208 388 L 304 388" stroke-width="15"/></g>';
const BOT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="11" rx="4"/><path d="M12 4v4"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="13" r="1"/><path d="M9.5 16.5h5"/></svg>';
const SEND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
const css = document.createElement('style');
css.id = 'up-assistant-css';
css.textContent = [
  '.fr-help{display:none!important}',
  '#nav .setup-chat-trigger{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}',
  '#nav .setup-chat-badge{display:none!important}',
  '.as-open:not(.as-row){flex:none;height:40px;padding:0 14px 0 10px;border-radius:999px;border:1.5px solid rgba(198,248,92,.6);background:rgba(198,248,92,.1);color:#c6f85c;display:flex;align-items:center;gap:6px;font:700 13px system-ui,sans-serif;cursor:pointer}',
  '.as-open:not(.as-row) svg{width:20px;height:20px}',
  '#ff-sheet .as-open{position:absolute;top:12px;right:16px;z-index:6}',
  '#setup-chat-page .as-row{border-color:rgba(198,248,92,.45)}',
  '#setup-chat-page .as-row .sc-av{background:rgba(198,248,92,.12);border-color:rgba(198,248,92,.5);color:#c6f85c}',
  '#setup-chat-page .as-row .sc-av svg{width:24px;height:24px}',
  '#as-panel{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;background:#081713;border-radius:inherit;color:#eef7f2;font:14px/1.45 system-ui,sans-serif}',
  '#as-panel.as-fixed{position:fixed;left:0;right:0;top:0;bottom:var(--as-bottom,0px);inset:0 0 var(--as-bottom,0px) 0;z-index:9990;border-radius:0}',
  '#as-panel .as-h{flex:none;display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid rgba(178,232,207,.16)}',
  '#as-panel .as-h svg{width:24px;height:24px;color:#c6f85c}',
  '#as-panel .as-h b{flex:1;font-size:16px}',
  '#as-panel .as-x{width:36px;height:36px;border-radius:50%;border:1px solid rgba(178,232,207,.2);background:#112d25;color:#98b5aa;font-size:20px;line-height:1;cursor:pointer;padding:0}',
  '#as-panel .as-m{flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}',
  '#as-panel .as-b{max-width:86%;padding:9px 13px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere}',
  '#as-panel .as-b.bot{align-self:flex-start;background:#112d25;border:1px solid rgba(178,232,207,.16)}',
  '#as-panel .as-b.usr{align-self:flex-end;background:#c6f85c;color:#0a1914;font-weight:600}',
  '#as-panel .as-c{flex:none;display:flex;gap:6px;overflow-x:auto;padding:0 16px 8px}',
  '#as-panel .as-c button{flex:none;padding:7px 12px;border-radius:999px;border:1px solid rgba(198,248,92,.35);background:#112d25;color:#c6f85c;font:600 12.5px system-ui,sans-serif;cursor:pointer}',
  '#as-panel .as-f{flex:none;display:flex;align-items:center;gap:8px;padding:8px 16px calc(env(safe-area-inset-bottom,0px) + 16px)}',
  '#setup-chat-page #as-panel .as-f,#as-panel.as-fixed .as-f{padding-bottom:40px}',
  '#as-panel .as-f input{flex:1;min-width:0;height:44px;padding:0 14px;border-radius:22px;border:1px solid rgba(178,232,207,.2);background:#0f2821;color:#eef7f2;font-size:16px;outline:0}',
  '#as-panel .as-f input:focus{border-color:#c6f85c}',
  '#as-panel .as-f button{flex:none;width:44px;height:44px;border-radius:50%;border:0;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;background:#c6f85c;color:#0a1914}',
  '#as-panel .as-f button svg{width:20px;height:20px}',
  '#as-panel .as-f .as-mic{background:rgba(198,248,92,.14);color:#c6f85c}',
  '#as-panel .as-f .as-mic.on{background:#ff6b7a;color:#fff}',
  '#as-bubble{position:fixed;z-index:2147483000;box-sizing:border-box;padding:12px 14px;border-radius:18px;background:#0d2620;border:1px solid rgba(198,248,92,.5);box-shadow:0 14px 36px rgba(0,0,0,.6);color:#eef7f2;font:14px/1.4 system-ui,sans-serif}',
  '#as-bubble::after{content:"";position:absolute;bottom:-7px;left:var(--ax,50%);width:14px;height:14px;background:#0d2620;border-right:1px solid rgba(198,248,92,.5);border-bottom:1px solid rgba(198,248,92,.5);transform:translateX(-50%) rotate(45deg)}',
  '#as-bubble .ab-x{position:absolute;top:4px;right:6px;border:0;background:none;color:#98b5aa;font-size:20px;line-height:1;cursor:pointer;padding:2px 6px}',
  '#as-bubble .ab-u{color:#98b5aa;font-size:12.5px;margin:0 18px 4px 0;overflow-wrap:anywhere}',
  '#as-bubble .ab-t{padding-right:18px;white-space:pre-wrap;max-height:40vh;overflow-y:auto;overflow-wrap:anywhere}',
  '#as-bubble.listen .ab-t::before{content:"\u25cf ";color:#ff6b7a}',
  '#as-bubble .ab-c{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
  '#as-bubble .ab-c button{padding:6px 11px;border-radius:999px;border:1px solid rgba(198,248,92,.35);background:#112d25;color:#c6f85c;font:600 12.5px system-ui,sans-serif;cursor:pointer}'
].join('');
document.head.appendChild(css);

/* ---------- навигация ---------- */
const navText = b => ((b.textContent || '').replace(/\s+/g, ' ') + ' ' + (b.dataset.setupDestination || '') + ' ' + (b.dataset.setupNavKind || '') + ' ' + (b.getAttribute('aria-label') || '')).trim();
const findNav = re => Array.from(document.querySelectorAll('#nav button')).find(b => re.test(navText(b)));
const navLabels = () => Array.from(document.querySelectorAll('#nav button')).map(b => (b.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
const curTab = () => { try { return tab; } catch (e) { return null; } };
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = fn(); if (v) return v; await sleep(80); } return null; }
async function toDiary() {
  if (curTab() === 'diary' && document.getElementById('meal-picker') && !(chatPage() && !chatPage().hidden)) return true;
  const b = findNav(/дневник|питани|еда|food|diary/i);
  if (b) b.click(); else { try { tab = 'diary'; render(); } catch (e) {} }
  return !!(await waitFor(() => document.getElementById('meal-picker'), 3500));
}
async function quickMenu(re) {
  const trg = document.querySelector('.setup-menu-trigger');
  if (!trg) return false;
  if (!document.querySelector('.sqm')) trg.click();
  const btn = await waitFor(() => Array.from(document.querySelectorAll('.sqm button, .sqm [role="button"]')).find(b => re.test((b.textContent || '') + ' ' + (b.getAttribute('aria-label') || ''))), 1500);
  if (!btn) return false;
  btn.click();
  return true;
}
const NAV = [
  { id: 'reports', name: 'Отчёты', re: /отч[е]?т|статист|аналит|график/, nav: /отч[её]т/i },
  { id: 'data', name: 'Мои данные (цели и анкета)', re: /данны|цел[иь]|анкет|профил|настройк|аккаунт/, nav: /данн|цел|анкет|questionnaire/i },
  { id: 'sport', name: 'Спорт', re: /спорт|тренир|упражн|зал\b|бег|программ/, nav: /спорт|тренир|sport/i, then: /добавить тренировк/i, thenWhen: /добав|записа|внес/ },
  { id: 'habits', name: 'Привычки', re: /привыч|трекер|календар/, nav: /привыч|habit|календар/i },
  { id: 'diary', name: 'Дневник питания', re: /дневник|питани|калори|при[её]м пищи/, nav: /дневник|питани|еда|food|diary/i, diary: true },
  { id: 'catalog', name: 'Каталог продуктов', re: /каталог|продукты|избранн/, special: 'catalog' },
  { id: 'water', name: 'Вода', re: /вод[ауые]|водный/, qm: /вод/i },
  { id: 'scan', name: 'Сканер штрихкода', re: /сканер|штрих/, qm: /сканер/i },
  { id: 'up', name: 'Чат с друзьями', re: /друз|чат|\bup\b|ап\b|перепис/, chat: true }
];
const matchNav = t => NAV.find(n => n.re.test(t));
async function goNav(n, t) {
  acted = true;
  if (n.chat) {
    closeUp();
    await sleep(150);
    const c = document.querySelector('#nav .setup-chat-trigger');
    if (!c) return 'Чат открывается из меню «+»: нажмите «+» и выберите «Чат».';
    window.__openChatNow = true;
    try { c.click(); } finally { window.__openChatNow = false; }
    return 'Открываю чат с друзьями.';
  }
  closeUp();
  await sleep(150);
  if (n.special === 'catalog') {
    if (!(await toDiary()) || typeof window.foodOpenMealWindow !== 'function') return 'Не удалось открыть каталог. Откройте питание и нажмите кнопку приёма пищи.';
    window.foodOpenMealWindow(nowMeal());
    return 'Открыл каталог продуктов.';
  }
  if (n.qm) {
    const ok = await quickMenu(n.qm);
    return ok ? 'Открываю: ' + n.name + '.' : 'Это в меню «+» внизу экрана: нажмите «+» и выберите «' + n.name + '».';
  }
  if (n.diary) { const ok = await toDiary(); return ok ? 'Открыл дневник питания.' : 'Не нашёл раздел питания в меню.'; }
  const b = findNav(n.nav);
  if (!b) return 'Не нашёл раздел «' + n.name + '». Сейчас в нижнем меню: ' + (navLabels().join(', ') || 'пусто') + '.';
  b.click();
  if (n.then && n.thenWhen && n.thenWhen.test(t)) {
    const add = await waitFor(() => Array.from(document.querySelectorAll('button')).find(x => n.then.test(x.textContent || '')), 2500);
    if (add) { add.click(); return 'Открыл «Добавить тренировку».'; }
  }
  return 'Открываю: ' + n.name + '.';
}

/* ---------- обучение ---------- */
const ONB = 'setup_onboard';
const SECTIONS = [
  { k: 'goals', name: 'Мои данные', re: /данны|анкет|цел[иь]|профил/ },
  { k: 'sport', name: 'Спорт', re: /спорт|тренир|упражн/ },
  { k: 'eat', name: 'Питание', re: /питани|ед[ауы]|дневник|калори|пищ|завтрак|обед|ужин/ },
  { k: 'habits', name: 'Привычки', re: /привыч|трекер/ },
  { k: 'report', name: 'Отчёты', re: /отч/ },
  { k: 'profile', name: 'Настройки', re: /настрой|напомин|резерв/ }
];
const TOUR_TAB = { goals: 'goals', sport: 'sport', eat: 'diary', habits: 'habits', report: 'report', profile: 'profile' };
const TOUR_NAV = { sport: 'sport', eat: 'eat', habits: 'tracker' };
const secOf = t => SECTIONS.find(s => s.re.test(t));
let awaiting = null;
async function launchTour(state, key) {
  acted = true;
  awaiting = null;
  paintChips(CHIPS);
  try { localStorage.setItem(ONB, state); } catch (e) {}
  closeUp();
  closePanel();
  await sleep(150);
  const d = TOUR_NAV[key];
  const b = d && document.querySelector('[data-setup-destination="' + d + '"]');
  if (b) b.click();
  else {
    const any = document.querySelector('#nav [data-setup-destination="eat"]');
    if (chatPage() && !chatPage().hidden && any) { any.click(); await sleep(250); }
    try { tab = TOUR_TAB[key]; if (typeof render === 'function') render(); window.scrollTo(0, 0); } catch (e) {}
  }
}
async function startTour(sec) {
  await launchTour('step:' + sec.k + ':0:h', sec.k);
  say('Обучение: ' + sec.name + '. Следуйте подсказкам на экране');
  return 'Запускаю обучение по разделу «' + sec.name + '».';
}
async function startFullTour() {
  await launchTour('step:goals:0:m', 'goals');
  say('Обучение по всем разделам: начинаем с «Мои данные»');
  return 'Запускаю обучение по всем разделам: начнём с «Мои данные».';
}
function askTour() {
  awaiting = 'tour';
  paintChips(SECTIONS.map(s => s.name).concat('Все разделы'));
  return 'В каком разделе вы хотите пройти обучение?\n• Мои данные (анкета)\n• Спорт\n• Питание\n• Привычки\n• Отчёты\n• Настройки\nИли скажите «все разделы»: пройдём по порядку.';
}

/* ---------- запись приёма пищи ---------- */
const mealOf = t => /завтрак/.test(t) ? 'Завтрак' : /обед/.test(t) ? 'Обед' : /ужин/.test(t) ? 'Ужин' : /перекус|полдник|перекуш|снэк/.test(t) ? 'Перекус' : null;
const STOP_STEM = ['завтрак', 'обед', 'ужин', 'перекус', 'полдник', 'перекуш', 'снэк', 'запис', 'добав', 'внес', 'занес', 'съел', 'поел', 'кушал', 'кушала', 'выпил', 'открой', 'открыт', 'режим', 'прием', 'приём', 'пищи', 'пожалуйста', 'мне'];
const STOP_WORD = new Set(['на', 'в', 'за', 'я', 'ел', 'ела', 'как', 'еду', 'еда', 'блюдо', 'там', 'сейчас', 'сегодня', 'мой', 'свой']);
function dishOf(t) {
  return t.split(' ').filter(w => w && !STOP_WORD.has(w) && !STOP_STEM.some(s => w.startsWith(s))).join(' ').replace(/[.,!?]+$/g, '').trim();
}
async function recordMeal(meal, t) {
  acted = true;
  const dish = dishOf(t);
  closeUp();
  await sleep(150);
  if (!(await toDiary()) || typeof window.foodOpenMealWindow !== 'function') return 'Не удалось открыть запись питания. Откройте раздел питания и нажмите «' + meal + '».';
  window.foodOpenMealWindow(meal);
  const input = await waitFor(() => document.getElementById('fam-input'), 2500);
  if (!input) return 'Открыл «' + meal + '», но не нашёл строку поиска.';
  if (!dish) { say('Открыл «' + meal + '». Введите или надиктуйте блюдо'); return 'Открыл запись «' + meal + '». Введите или надиктуйте блюдо в строке поиска.'; }
  input.value = dish;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await sleep(500);
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  say('«' + meal + '»: ищу «' + dish + '». Выберите порцию и подтвердите');
  return 'Открыл «' + meal + '» и ввел «' + dish + '». Проверьте порцию и нажмите «Добавить».';
}

/* ---------- справка ---------- */
const FAQ = [
  { k: /голос|диктов|микрофон|говорить/, a: 'Голосовой ввод: долгое нажатие на кнопку «Завтрак», «Обед», «Ужин» или «Перекус» открывает окно и сразу слушает. Долгое нажатие или двойной тап на шаре с микрофоном в меню включает голосовую команду помощнику, обычный тап открывает чат с помощником. В строках поиска блюд и упражнений есть кнопка микрофона.' },
  { k: /опечат|ошиб|не наход|не ищет|поиск/, a: 'Если блюдо не найдено, система покажет «Возможно, вы искали»: она исправляет опечатки, раскладку и подбирает похожие слова, например «картошка» → «картофель».' },
  { k: /что умеешь|помощ|как пользов|с чего начать|начать/, a: 'Я подскажу, где что находится, открою нужный раздел и проведу обучение. Попробуйте: «пройти обучение», «записать завтрак овсянка», «открой отчёты», «добавить тренировку», «где вода», «мои данные». Команду можно надиктовать.' },
  { k: /фото|штрих|избран|способ|как добав|как запис/, a: 'В окне «Добавить» под строкой поиска есть четыре способа: каталог, избранное, распознавание по фото и сканер штрихкода. Чтобы открыть его, нажмите на нужный приём пищи в дневнике или скажите «записать обед».' },
  { k: /чат up|что такое up|друз/, a: 'Up — это друзья и переписка. Чат открывается из меню «+» (плитка «Чат»). Тап по другу открывает переписку. Отправка фото и видео пока не поддерживается сервером.' }
];

async function process(text) {
  const t = norm(text);
  if (!t) return '';
  const tour = /обуч|туториал|урок|инструкц|научи/.test(t);
  if (awaiting === 'tour' || tour) {
    const sec = secOf(t);
    if (/все раздел|всех|весь|целиком|по порядку|с начала/.test(t) || t === 'все') return startFullTour();
    if (sec) return startTour(sec);
    if (tour) return askTour();
    awaiting = null;
    paintChips(CHIPS);
  }
  const meal = mealOf(t);
  const isQ = /^(как|где|что|почему|зачем|какой|какая|какие|можно ли|расскажи|помоги|подскажи)/.test(t) || t.includes('?');
  if (meal && !isQ) return recordMeal(meal, t);
  const nav = matchNav(t);
  if (nav && (!isQ || /^где/.test(t) || /открой|покажи|перейди|перейти/.test(t))) return goNav(nav, t);
  const faq = FAQ.find(f => f.k.test(t));
  if (faq) return faq.a;
  if (meal) return 'Чтобы записать приём пищи, скажите «записать ' + meal.toLowerCase() + ' блюдо» или нажмите кнопку «' + meal + '» в дневнике.';
  if (nav) return goNav(nav, t);
  return 'Не понял запрос. Можно сказать: «пройти обучение», «записать завтрак овсянка», «открой отчёты», «где вода», «добавить тренировку» или «как работает голосовой ввод».';
}

/* ---------- интерфейс ---------- */
const GREET = 'Привет! Я помощник Set-Up: подскажу, где что находится, открою нужный раздел и проведу обучение. Скажите «пройти обучение», «записать завтрак овсянка» или «открой отчёты».';
const CHIPS = ['Пройти обучение', 'Записать завтрак', 'Где отчёты?', 'Добавить тренировку', 'Где вода?', 'Как работает голосовой ввод?'];
let chipsNow = CHIPS;
const chipsHtml = () => chipsNow.map(c => '<button type="button" data-c="' + E(c) + '">' + E(c) + '</button>').join('');
function paintChips(list) {
  chipsNow = list;
  const c = document.querySelector('#as-panel .as-c');
  if (c) c.innerHTML = chipsHtml();
}
let rec = null;
const msgsEl = () => document.querySelector('#as-panel .as-m');
function paintMsgs() {
  const m = msgsEl();
  if (!m) return;
  m.innerHTML = log.map(x => '<div class="as-b ' + (x.r === 'u' ? 'usr' : 'bot') + '">' + E(x.t) + '</div>').join('');
  m.scrollTop = m.scrollHeight;
}
function push(r, t) { if (!t) return; log.push({ r, t }); save(); paintMsgs(); }
let busy = false;
async function send(text) {
  const v = String(text || '').trim();
  if (!v || busy) return;
  busy = true;
  acted = false;
  push('u', v);
  try { push('b', (await process(v)) || '…'); } catch (e) { push('b', 'Что-то пошло не так. Попробуйте ещё раз.'); }
  busy = false;
  if (acted) {
    acted = false;
    const p = document.getElementById('as-panel');
    if (p && p.classList.contains('as-fixed')) setTimeout(closePanel, 1300);
  }
}
function stopRec() { if (rec) { try { rec.stop(); } catch (e) {} } }
function toggleRec(btn, input) {
  if (!SR) { say('Диктовка не поддерживается в этом браузере'); return; }
  if (rec) { stopRec(); return; }
  const r = new SR();
  let text = '';
  rec = r;
  r.lang = 'ru-RU';
  r.interimResults = true;
  r.continuous = false;
  r.onstart = () => btn.classList.add('on');
  r.onresult = e => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; text = t.trim(); input.value = text; };
  r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') say('Нет доступа к микрофону. Разрешите его в настройках браузера'); else if (e.error === 'no-speech') say('Речь не распознана'); };
  r.onend = () => { btn.classList.remove('on'); rec = null; if (text) { input.value = ''; send(text); } };
  try { r.start(); } catch (e) { rec = null; }
}
function closePanel() { stopRec(); const p = document.getElementById('as-panel'); if (p) p.remove(); }
function setBottom() {
  const p = document.getElementById('as-panel');
  if (!p || !p.classList.contains('as-fixed')) return;
  const nav = document.getElementById('nav');
  let b = 0;
  if (nav) { const r = nav.getBoundingClientRect(); if (r.height && r.top < window.innerHeight) b = Math.max(0, window.innerHeight - r.top); }
  p.style.setProperty('--as-bottom', b + 'px');
}
window.addEventListener('resize', setBottom);
function openPanel(host) {
  if (!host || document.getElementById('as-panel')) return;
  const p = document.createElement('div');
  p.id = 'as-panel';
  if (host === document.body) p.classList.add('as-fixed');
  p.innerHTML = '<div class="as-h">' + BOT + '<b>Помощник</b><button type="button" class="as-x" aria-label="Закрыть">×</button></div><div class="as-m" aria-live="polite"></div><div class="as-c">' + chipsHtml() + '</div><form class="as-f"><input type="text" autocomplete="off" enterkeyhint="send" placeholder="Напишите или надиктуйте команду"><button type="button" class="as-mic" aria-label="Голосовой ввод">' + MIC + '</button><button type="submit" aria-label="Отправить">' + SEND + '</button></form>';
  host.append(p);
  setBottom();
  const input = p.querySelector('input'), mic = p.querySelector('.as-mic');
  p.querySelector('.as-x').onclick = closePanel;
  p.querySelector('.as-c').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b) send(b.dataset.c); });
  p.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; send(v); });
  mic.addEventListener('mousedown', e => e.preventDefault());
  mic.addEventListener('click', () => toggleRec(mic, input));
  if (!log.length) { log.push({ r: 'b', t: GREET }); save(); }
  paintMsgs();
}
window.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('.as-open');
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  e.stopImmediatePropagation();
  openPanel(b.closest('#setup-chat-page, #ff-sheet'));
}, true);

/* ---------- быстрый голос с шара «микрофон» в меню: облачко у кнопки ---------- */
let bubble = null, bubbleTm = 0, qrec = null, anchorBtn = null;
const anchorEl = () => (anchorBtn && anchorBtn.isConnected) ? anchorBtn : document.querySelector('#nav .setup-chat-trigger');
function bubbleHide() {
  clearTimeout(bubbleTm);
  if (bubble) { bubble.remove(); bubble = null; }
}
function bubbleShow(btn, o) {
  if (btn) anchorBtn = btn;
  if (!bubble || !bubble.isConnected) {
    bubble = document.createElement('div');
    bubble.id = 'as-bubble';
    bubble.setAttribute('role', 'status');
    document.body.append(bubble);
    bubble.addEventListener('click', e => {
      if (e.target.closest('.ab-x')) { if (qrec) { try { qrec.abort(); } catch (er) {} } bubbleHide(); return; }
      const c = e.target.closest('button[data-c]');
      if (c) quickSend(c.dataset.c);
    });
  }
  clearTimeout(bubbleTm);
  bubble.classList.toggle('listen', !!o.listen);
  bubble.innerHTML = '<button type="button" class="ab-x" aria-label="Закрыть">×</button>' + (o.user ? '<div class="ab-u">«' + E(o.user) + '»</div>' : '') + '<div class="ab-t">' + E(o.text || '') + '</div>' + ((o.chips && o.chips.length) ? '<div class="ab-c">' + o.chips.map(c => '<button type="button" data-c="' + E(c) + '">' + E(c) + '</button>').join('') + '</div>' : '');
  const vw = window.innerWidth, w = Math.min(300, vw - 20);
  bubble.style.width = w + 'px';
  const a = anchorEl();
  if (a) {
    const r = a.getBoundingClientRect(), cx = r.left + r.width / 2;
    const left = Math.max(10, Math.min(vw - w - 10, cx - w / 2));
    bubble.style.left = left + 'px';
    bubble.style.bottom = (window.innerHeight - r.top + 12) + 'px';
    bubble.style.setProperty('--ax', Math.max(18, Math.min(w - 18, cx - left)) + 'px');
  } else {
    bubble.style.left = Math.max(10, (vw - w) / 2) + 'px';
    bubble.style.bottom = '90px';
  }
  if (o.ttl) bubbleTm = setTimeout(bubbleHide, o.ttl);
}
async function quickSend(text) {
  const v = String(text || '').trim();
  if (!v || busy) return;
  busy = true;
  push('u', v);
  bubbleShow(null, { user: v, text: '…' });
  let res;
  try { res = await process(v); } catch (e) { res = 'Что-то пошло не так. Попробуйте ещё раз.'; }
  push('b', res || '…');
  busy = false;
  const choose = awaiting === 'tour';
  bubbleShow(null, { user: v, text: res || 'Готово', chips: choose ? chipsNow : [], ttl: choose ? 0 : 7000 });
}
function quickVoice(btn) {
  if (!SR) { say('Диктовка не поддерживается в этом браузере'); return; }
  if (qrec) { try { qrec.stop(); } catch (e) {} return; }
  const r = new SR();
  let text = '';
  qrec = r;
  r.lang = 'ru-RU';
  r.interimResults = true;
  r.continuous = false;
  r.onstart = () => {
    try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) {}
    bubbleShow(btn, { text: 'Слушаю… скажите команду', listen: true });
  };
  r.onresult = e => {
    let t = '';
    for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
    text = t.trim();
    bubbleShow(btn, { text: text || 'Слушаю…', listen: true });
  };
  r.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') say('Нет доступа к микрофону. Разрешите его в настройках браузера');
    else if (e.error === 'no-speech') say('Речь не распознана');
  };
  r.onend = () => {
    qrec = null;
    if (text) quickSend(text); else bubbleHide();
  };
  try { r.start(); } catch (e) { qrec = null; }
}
function toggleNavPanel() {
  bubbleHide();
  if (document.getElementById('as-panel')) { closePanel(); return; }
  closeUp();
  openPanel(document.body);
}
let lpT = 0, lpFired = false, lpAt = 0, tapT = 0, sx0 = 0, sy0 = 0;
const chatBtn = e => e.target && e.target.closest && e.target.closest('#nav .setup-chat-trigger');
window.addEventListener('pointerdown', e => {
  const b = chatBtn(e);
  if (!b) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  lpFired = false;
  clearTimeout(lpT);
  sx0 = e.clientX; sy0 = e.clientY;
  lpT = setTimeout(() => { lpT = 0; lpFired = true; lpAt = Date.now(); clearTimeout(tapT); tapT = 0; quickVoice(b); }, 550);
}, true);
window.addEventListener('pointermove', e => { if (lpT && Math.hypot(e.clientX - sx0, e.clientY - sy0) > 12) { clearTimeout(lpT); lpT = 0; } }, true);
['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, () => { if (lpT) { clearTimeout(lpT); lpT = 0; } }, true));
window.addEventListener('contextmenu', e => { if (chatBtn(e)) e.preventDefault(); }, true);
window.addEventListener('click', e => {
  const b = chatBtn(e);
  if (!b) {
    if (bubble && !bubble.contains(e.target) && !qrec) bubbleHide();
    return;
  }
  if (window.__openChatNow) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (lpFired && Date.now() - lpAt < 1500) { lpFired = false; return; }
  if (tapT) { clearTimeout(tapT); tapT = 0; quickVoice(b); return; }
  tapT = setTimeout(() => { tapT = 0; toggleNavPanel(); }, 300);
}, true);

/* внешний вид кнопки в меню: вместо иконки чата — микрофон */
function skinNav() {
  const b = document.querySelector('#nav .setup-chat-trigger');
  if (!b) return;
  const s = b.querySelector('.setup-brand-icon');
  if (s && s.getAttribute('data-mic') !== '1') { s.innerHTML = MICNAV; s.setAttribute('data-mic', '1'); }
  const l = b.querySelector('.setup-brand-label');
  if (l && l.textContent !== 'Голос') l.textContent = 'Голос';
  if (b.getAttribute('aria-label') !== 'Помощник') b.setAttribute('aria-label', 'Помощник');
}

let q = false;
const makeBtn = () => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'as-open';
  btn.setAttribute('aria-label', 'Помощник');
  btn.innerHTML = BOT + 'Помощник';
  return btn;
};
const makeRow = () => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'sc-row as-open as-row';
  btn.setAttribute('aria-label', 'Помощник Set-Up');
  btn.innerHTML = '<span class="sc-av">' + BOT + '</span><span class="sc-tx"><b>Помощник Set-Up</b><small>Подскажу, где что находится, и проведу обучение</small></span>';
  return btn;
};
function sync() {
  q = false;
  skinNav();
  const d = sheet();
  const sheetOn = !!(d && d.open && document.getElementById('fd-list') && !document.getElementById('fd-cin'));
  const sb = d ? d.querySelector('.as-open') : null;
  if (sheetOn && !sb) d.append(makeBtn());
  if (!sheetOn && sb) sb.remove();
  const cp = chatPage();
  const body = cp && !cp.hidden ? cp.querySelector('.sc-body') : null;
  const listOn = !!(body && cp.querySelector('.sc-head .sc-title'));
  const row = cp ? cp.querySelector('.as-row') : null;
  if (listOn) {
    const ref = body.querySelector('#sc-list');
    if (!row) { const r = makeRow(); if (ref) ref.before(r); else body.prepend(r); }
    else if (ref && row.nextElementSibling !== ref) ref.before(row);
  } else if (row) row.remove();
  const pnl = document.getElementById('as-panel');
  if (pnl) {
    const host = pnl.parentElement;
    const alive = host && (host === document.body || (host.id === 'ff-sheet' && host.open) || (host.id === 'setup-chat-page' && !host.hidden));
    if (!alive) closePanel();
    else setBottom();
  }
}
const sched = () => { if (!q) { q = true; requestAnimationFrame(sync); } };
new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'hidden'] });
sched();
})();
