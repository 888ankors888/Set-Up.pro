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
.fr-coach .fr-st{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#b8ff2c;margin-bottom:3px}
.fr-coach b{display:block;font-size:16px;line-height:1.25;margin-bottom:4px}
.fr-coach p{margin:0;font-size:13.5px;line-height:1.4;color:#c3dccf}
.fr-coach .fr-row{display:flex;gap:8px;align-items:center;margin-top:10px}
.fr-coach .fr-btn{margin:0;padding:10px 14px;font-size:14px;border-radius:13px;width:auto;flex:1}
.fr-coach .fr-skip{border:0;background:none;color:#8fb09e;font-size:12.5px;cursor:pointer;padding:6px 4px;white-space:nowrap}
.fr-hl{outline:2px solid #b8ff2c!important;outline-offset:3px;border-radius:18px;box-shadow:0 0 0 6px rgba(184,255,44,.14),0 0 28px rgba(184,255,44,.45)!important;transition:box-shadow .3s}
.fr-fact{font-size:13px;color:#9fd9b4;background:rgba(184,255,44,.08);border:1px solid rgba(184,255,44,.2);border-radius:14px;padding:10px 12px;margin:0 0 10px}
@keyframes frpulse{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
`;
document.head.append(css);
let modal = null, tip = null, timer = 0;
function showModal() {
  if (modal) return;
  modal = document.createElement('div'); modal.className = 'fr-back';
  modal.innerHTML = `<div class="fr-card" role="dialog" aria-modal="true"><h2>Добро пожаловать в Set-Up</h2><p>Приложение работает по спортивным и нутриционным алгоритмам, а также включает много функций на основе ИИ.</p><p>Чтобы расчёты были точнее и персонально под вас, дополните информацию о себе в разделе «Мои данные». Пока используются примерные значения.</p><button class="fr-btn" data-fr="show">Показать, где это</button><button class="fr-btn ghost" data-fr="later">Позже</button></div>`;
  modal.addEventListener('click', e => { const b = e.target.closest('[data-fr]'); if (!b) return; modal.remove(); modal = null; if (b.dataset.fr === 'show') { set('hint'); startHint(); } else set('done'); });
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
  if (e.target.closest('[data-q="data"]')) { set('blk:0'); stopHint(); }
}, true);

/* ---------- Обучение: анкета и первые действия в разделах ---------- */
const BLOCKS = [
  ['#goals-questionnaire-about', 'О вас', 'Укажите пол, возраст, рост, вес и главную цель. По этим данным считаются норма калорий, белков, жиров и углеводов, а также цель по воде.'],
  ['#goals-questionnaire-nutrition', 'Питание', 'Режим дня, рацион, ограничения и привычки в еде. Откройте нужные категории и отметьте то, что про вас. По ним подбираются подсказки «Что съесть?» и ИИ-анализ питания.'],
  ['#goals-questionnaire-sport', 'Спорт', 'Опыт, здоровье, удобные дни и формат занятий. Из этого ИИ собирает программу тренировок и подбирает безопасную нагрузку.'],
  ['#goals-questionnaire-habits', 'Привычки', 'Откройте категории и выберите привычки, которые хотите внедрить. Они появятся в трекере привычек, а личная цель по воде сразу подключится к разделу «Питание».']
];
const SECS = {
  sport: { tab: 'sport', dest: 'sport', name: 'Спорт', ico: '💪', title: 'Спорт: тренировки по плану',
    text: 'Здесь вы планируете тренировки на любой день, повторяете их по циклу или по выбранным датам и отмечаете выполнение подходов. ИИ может собрать программу под вашу анкету и разобрать результат.',
    fact: 'Интересный факт: мышцам обычно нужно 48–72 часа на восстановление, поэтому приложение показывает нагрузку по группам мышц и подсказывает, что уже отдохнуло.',
    act: 'Первое действие: запланируйте тренировку', sel: '[data-act="addmenu"]',
    hint: 'Нажмите «Добавить тренировку» и выберите готовую программу или создайте свою. Она появится в блоке «Тренировки дня».' },
  eat: { tab: 'diary', dest: 'eat', name: 'Питание', ico: '🍽️', title: 'Питание: дневник и КБЖУ',
    text: 'Записывайте приёмы пищи вручную, по каталогу, штрихкоду, фото тарелки или текстом, ИИ оценит калории и БЖУ. Приложение сравнивает съеденное с вашей нормой и подсказывает, что съесть дальше.',
    fact: 'Интересный факт: норма калорий считается по формуле Миффлина — Сан-Жеора, одной из самых проверенных для оценки основного обмена, с поправкой на активность и цель.',
    act: 'Первое действие: запишите приём пищи', sel: '.add-meal-btn',
    hint: 'Нажмите «Добавить приём пищи», выберите завтрак, обед, ужин или перекус и добавьте продукт любым удобным способом.' },
  habits: { tab: 'habits', dest: 'tracker', name: 'Привычки', ico: '✅', title: 'Привычки: маленькие шаги',
    text: 'Выбирайте привычки из 14 групп или создавайте свои. Каждая привычка получает карточку с кольцом прогресса за 7 дней, а отметка ставится только вашим нажатием.',
    fact: 'Интересный факт: по исследованию Университетского колледжа Лондона (Lally и др., 2009), привычка закрепляется в среднем за 66 дней, а один пропуск почти не мешает. Регулярность важнее идеальности.',
    act: 'Первое действие: добавьте привычку', sel: '[data-hb-add]',
    hint: 'Нажмите «Добавить привычку», отметьте галочкой нужные и закройте окно крестиком.' }
};
const ORDER = ['sport', 'eat', 'habits'];
let coach = null, hlEl = null, lastKey = '', fp0 = null;
const nav = d => { const b = document.querySelector('#nav .setup-wordnav > [data-setup-destination="' + d + '"]') || document.querySelector('[data-setup-destination="' + d + '"]'); if (b) b.click(); };
const nt1 = () => { try { return JSON.parse(localStorage.getItem('nt1') || '{}') || {}; } catch (e) { return {}; } };
const fpOf = k => { const d = nt1(); if (k === 'sport') { const h = d.sportHub || {}; return JSON.stringify([h.dated, h.extra, h.repeats]); } if (k === 'eat') return String((d.entries || []).length); return ''; };
const anyModal = () => [...document.querySelectorAll('.fam-back,.sh-modal,dialog[open],.meal-dialog-head,.fr-back')].some(e => e.offsetParent !== null || e.tagName === 'DIALOG' || getComputedStyle(e).position === 'fixed');
function clearCoach() { if (coach) { coach.remove(); coach = null; } if (hlEl) { hlEl.classList.remove('fr-hl'); hlEl = null; } lastKey = ''; }
function highlight(el, scroll) {
  if (hlEl && hlEl !== el) hlEl.classList.remove('fr-hl');
  hlEl = el; if (el) { el.classList.add('fr-hl'); }
}
function scrollTo(el, off) { if (!el) return; const r = el.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, r.top + scrollY - off), behavior: 'smooth' }); }
function coachCard(key, html, onBtn, onSkip) {
  const dlg = document.querySelector('dialog[open]');
  const host = dlg || document.body;
  if (!coach || lastKey !== key || coach.parentNode !== host) {
    clearCoach(); lastKey = key;
    coach = document.createElement('div'); coach.className = 'fr-coach'; coach.innerHTML = html;
    coach.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; if (b.dataset.c === 'skip') onSkip(); else onBtn(b.dataset.c); });
    host.append(coach);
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
function stepBlock(i) {
  if (typeof tab !== 'undefined' && tab !== 'goals') { clearCoach(); return; }
  const [sel, name, text] = BLOCKS[i], el = document.querySelector(sel);
  if (!el) return;
  highlight(el);
  const key = 'blk' + i;
  if (lastKey !== key) scrollTo(el, 190);
  coachCard(key, '<div class="fr-st">Шаг ' + (i + 1) + ' из 4 · Мои данные</div><b>' + name + '</b><p>' + text + ' После заполнения нажмите кнопку сохранения в конце блока.</p><div class="fr-row"><button class="fr-btn" data-c="next">' + (i < 3 ? 'Дальше' : 'К сохранению') + '</button><button class="fr-skip" data-c="skip">Пропустить обучение</button></div>',
    () => set(i < 3 ? 'blk:' + (i + 1) : 'save'), skipAll);
}
function stepSave() {
  if (typeof tab !== 'undefined' && tab !== 'goals') { clearCoach(); return; }
  const el = document.querySelector('.goals-save-all'); if (!el) return;
  highlight(el);
  if (lastKey !== 'save') scrollTo(el, 260);
  coachCard('save', '<div class="fr-st">Последний шаг анкеты</div><b>Сохраните анкету</b><p>Нажмите подсвеченную кнопку «Сохранить анкету». После этого расчёты станут персональными.</p><div class="fr-row"><button class="fr-skip" data-c="skip">Пропустить обучение</button></div>', () => {}, skipAll);
}
document.addEventListener('click', e => {
  if (get() !== 'save') return;
  if (e.target.closest('.goals-save-all')) setTimeout(() => { if (get() === 'save') { set('offer'); clearCoach(); } }, 700);
}, true);
function offer() {
  ask('<h2>Анкета сохранена</h2><p>Теперь расчёты подстроены под вас. Хотите продолжить обучение? Коротко покажу каждый раздел и помогу сделать в нём первое действие.</p><button class="fr-btn" data-fr="go">Продолжить обучение</button><button class="fr-btn ghost" data-fr="no">Позже</button>', c => set(c === 'go' ? 'intro:sport' : 'done'));
}
function intro(k) {
  const x = SECS[k], n = ORDER.indexOf(k) + 1;
  ask('<p style="font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#b8ff2c">Раздел ' + n + ' из 3</p><h2>' + x.ico + ' ' + x.title + '</h2><p>' + x.text + '</p><p class="fr-fact">' + x.fact + '</p><button class="fr-btn" data-fr="go">' + x.act.replace('Первое действие: ', 'Показать: ') + '</button><button class="fr-btn ghost" data-fr="no">Пропустить обучение</button>', c => { if (c === 'go') { fp0 = fpOf(k); set('act:' + k); nav(x.dest); } else set('done'); });
}
function nextAfter(k) { const i = ORDER.indexOf(k); return i < ORDER.length - 1 ? 'intro:' + ORDER[i + 1] : 'fin'; }
function stepAct(k) {
  const x = SECS[k];
  if (fp0 === null) fp0 = fpOf(k);
  const onTab = typeof tab !== 'undefined' && tab === x.tab;
  const hdr = '<div class="fr-st">Раздел ' + (ORDER.indexOf(k) + 1) + ' из 3 · ' + x.name + '</div>';
  if (!onTab) { clearCoach(); coachCard('go' + k, hdr + '<b>' + x.act + '</b><p>Перейдите в раздел «' + x.name + '».</p><div class="fr-row"><button class="fr-btn" data-c="go">Перейти</button><button class="fr-skip" data-c="skip">Пропустить обучение</button></div>', () => nav(x.dest), skipAll); return; }
  if (k === 'habits') {
    if (document.querySelector('.hb-card')) { set('mark'); return; }
  } else if (fpOf(k) !== fp0 && !anyModal()) { fp0 = null; clearCoach(); set(nextAfter(k)); return; }
  const dlg = anyModal();
  if (dlg) { clearCoach(); return; }
  const el = document.querySelector(x.sel); if (!el) return;
  highlight(el);
  if (lastKey !== 'act' + k) scrollTo(el, 300);
  coachCard('act' + k, hdr + '<b>' + x.act + '</b><p>' + x.hint + '</p><div class="fr-row"><button class="fr-skip" data-c="skip">Пропустить обучение</button></div>', () => {}, skipAll);
}
function stepMark() {
  const onTab = typeof tab !== 'undefined' && tab === 'habits';
  if (!onTab) { clearCoach(); coachCard('gomark', '<div class="fr-st">Раздел 3 из 3 · Привычки</div><b>Отметьте выполнение</b><p>Перейдите в раздел «Привычки».</p><div class="fr-row"><button class="fr-btn" data-c="go">Перейти</button><button class="fr-skip" data-c="skip">Пропустить обучение</button></div>', () => nav('tracker'), skipAll); return; }
  if (document.querySelector('.hb-cta.is-done')) { clearCoach(); set('fin'); return; }
  if (anyModal()) { clearCoach(); return; }
  const el = document.querySelector('.hb-cta'); if (!el) return;
  highlight(el);
  if (lastKey !== 'mark') scrollTo(el, 300);
  coachCard('mark', '<div class="fr-st">Раздел 3 из 3 · Привычки</div><b>Как ставится выполнение</b><p>Нажмите «Отметить выполнение» на карточке привычки: так засчитывается выбранный день. Даты в карточке только показывают, какой день выбран, сама отметка ставится кнопкой.</p><div class="fr-row"><button class="fr-skip" data-c="skip">Пропустить обучение</button></div>', () => {}, skipAll);
}
function finish() {
  ask('<h2>Обучение пройдено</h2><p>Вы заполнили анкету, запланировали тренировку, записали приём пищи и добавили привычку. Остальное найдёте в меню «+»: отчёты, сканер тарелки, вода и быстрые добавления.</p><button class="fr-btn" data-fr="ok">Начать пользоваться</button>', () => set('done'));
}
function tick() {
  const st = get();
  if (st === 'done' || st === '') { if (coach) clearCoach(); return; }
  if (typeof S === 'undefined' || !S.profile || (typeof editing !== 'undefined' && editing)) return;
  if (st === 'pending') showModal();
  else if (st === 'hint') startHint();
  else if (st.startsWith('blk:')) stepBlock(+st.slice(4));
  else if (st === 'save') stepSave();
  else if (st === 'offer') offer();
  else if (st.startsWith('intro:')) intro(st.slice(6));
  else if (st.startsWith('act:')) stepAct(st.slice(4));
  else if (st === 'mark') stepMark();
  else if (st === 'fin') finish();
}
setInterval(tick, 700);
window.setupRestartTour = () => { set('pending'); };
})();
