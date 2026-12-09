/* Кнопка микрофона в строках поиска: блюда (#fam-input) и упражнения (input[data-aq]). Нажатие включает диктовку, повторное — останавливает. Также подключает вспомогательные скрипты (словарь синонимов, автоостановку и клавиатуру, альтернативный поиск, макет окна «Добавить», планирование питания, оформление записей, поделиться блюдом, размер и кольца диаграммы энергии, колонка в полях приёмов пищи с остатком от нормы, окно ориентира по кнопке i, прокрутка к новой записи и сохранение ИИ-блюд в избранное, кнопка «Рассчитать через ИИ» при пустом поиске, эффект записи, помощника).
   Помощник (up-assistant.js) загружается через fetch с подстановкой: перед «const meal = mealOf(t);» в process() вставляется хук window.__upEat
   (up-assistant-eat.js: «что съесть?»), в список подсказок добавляется «Что съесть?». При любой ошибке — обычная загрузка файла. */
(() => {
'use strict';
const LOAD = (id, src) => { if (!document.getElementById(id)) { const s = document.createElement('script'); s.id = id; s.src = src; document.head.appendChild(s); } };
LOAD('food-synonyms-js', 'food-synonyms.js?v=1');
LOAD('voice-autostop-js', 'voice-autostop.js?v=2');
LOAD('food-alt-js', 'food-alt-search.js?v=1');
LOAD('food-add-layout-js', 'food-add-layout.js?v=2');
LOAD('food-meal-plan-js', 'food-meal-plan.js?v=13');
LOAD('food-eaten-style-js', 'food-eaten-style.js?v=5');
LOAD('food-share-js', 'food-share.js?v=1');
LOAD('up-assistant-eat-js', 'up-assistant-eat.js?v=1');
LOAD('diary-energy-size-js', 'diary-energy-size.js?v=6');
LOAD('food-meals-clean-js', 'food-meals-clean.js?v=12');
LOAD('food-meal-info-js', 'food-meal-info.js?v=5');
LOAD('food-scroll-new-js', 'food-scroll-new.js?v=3');
LOAD('food-ai-hint-js', 'food-ai-hint.js?v=1');
LOAD('mic-rec-fx-js', 'mic-rec-fx.js?v=1');
(() => {
  if (document.getElementById('up-assistant-js')) return;
  const put = code => { if (document.getElementById('up-assistant-js')) return; const s = document.createElement('script'); s.id = 'up-assistant-js'; if (code != null) s.textContent = code; else s.src = 'up-assistant.js?v=2'; document.head.appendChild(s); };
  fetch('up-assistant.js?v=2').then(r => { if (!r.ok) throw new Error('http'); return r.text(); }).then(t => {
    const a = 'const meal = mealOf(t);';
    const i = t.indexOf(a);
    if (i < 0) { put(t); return; }
    let out = t.slice(0, i) + '{ const __e = window.__upEat && window.__upEat(t); if (__e) return __e; }\n  ' + t.slice(i);
    out = out.replace("'Где вода?', 'Как работает голосовой ввод?'", "'Где вода?', 'Что съесть?', 'Как работает голосовой ввод?'");
    put(out);
  }).catch(() => put(null));
})();
if (window.__foodMic) return;
window.__foodMic = true;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SR) return;
const SEL = 'input#fam-input, input[data-aq]';
const say = m => { try { if (typeof toast === 'function') toast(m); } catch (e) {} };
const ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>';
const st = document.createElement('style');
st.id = 'food-mic-style';
st.textContent = '.vmic{width:34px;height:34px;flex:none;border-radius:50%;border:0;padding:0;background:rgba(198,248,92,.14);color:#c6f85c;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:background .18s,color .18s}.vmic.on{background:#ff6b7a;color:#fff;animation:vmicPulse 1s ease-in-out infinite}.vmic.abs{position:absolute;z-index:9}@keyframes vmicPulse{50%{box-shadow:0 0 0 7px rgba(255,107,122,.2)}}';
document.head.appendChild(st);

let cur = null, curBtn = null;
function stop() { if (cur) { try { cur.stop(); } catch (e) {} } }
function kill() { if (cur) { try { cur.abort(); } catch (e) {} } if (curBtn) curBtn.classList.remove('on'); cur = null; curBtn = null; }
function toggle(input, btn) {
  if (cur && curBtn === btn && btn.isConnected) { stop(); return; }
  kill();
  const live = input.id === 'fam-input';
  const base = input.value.trim() ? input.value.trim() + ' ' : '';
  const r = new SR();
  let text = '';
  cur = r; curBtn = btn;
  r.lang = 'ru-RU';
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
  r.onstart = () => btn.classList.add('on');
  r.onresult = e => {
    let t = '';
    for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
    text = t.trim();
    input.value = base + text;
    if (live) input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  r.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') say('Нет доступа к микрофону. Разрешите его в настройках браузера');
    else if (e.error === 'no-speech') say('Речь не распознана');
  };
  r.onend = () => {
    btn.classList.remove('on');
    if (cur === r) { cur = null; curBtn = null; }
    if (!live && text) {
      const target = input.isConnected ? input : document.querySelector('input[data-aq]');
      if (target) { target.value = base + text; target.dispatchEvent(new Event('input', { bubbles: true })); }
    }
    setTimeout(scan, 50);
  };
  try { r.start(); } catch (e) { kill(); }
}
function place(input, btn) {
  const wrap = input.parentElement;
  if (!wrap || btn.parentElement !== wrap) return;
  const h = input.offsetHeight || 40;
  btn.style.top = (input.offsetTop + Math.max(0, (h - 34) / 2)) + 'px';
  btn.style.left = (input.offsetLeft + input.offsetWidth - 34 - 8) + 'px';
}
function attach(input) {
  if (input._vmic && input._vmic.isConnected) { if (input._vmic.classList.contains('abs')) place(input, input._vmic); return; }
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'vmic';
  btn.setAttribute('aria-label', 'Голосовой ввод');
  btn.title = 'Голосовой ввод';
  btn.innerHTML = ICON;
  btn.addEventListener('mousedown', e => e.preventDefault());
  btn.addEventListener('pointerdown', e => e.stopPropagation());
  btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); toggle(input, btn); });
  input._vmic = btn;
  if (input.id === 'fam-input') {
    const clear = input.parentElement && input.parentElement.querySelector('#fam-clear');
    if (clear) clear.before(btn); else input.after(btn);
  } else {
    const wrap = input.parentElement;
    if (!wrap) return;
    if (getComputedStyle(wrap).position === 'static') wrap.style.position = 'relative';
    btn.classList.add('abs');
    input.style.paddingRight = '48px';
    wrap.appendChild(btn);
    place(input, btn);
  }
}
let raf = 0;
function scan() { raf = 0; document.querySelectorAll(SEL).forEach(i => { try { attach(i); } catch (e) {} }); }
new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(scan); }).observe(document.body, { childList: true, subtree: true });
window.addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(scan); });
scan();
document.addEventListener('close', e => { if (e.target && e.target.id === 'food-add-dialog') stop(); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
})();
