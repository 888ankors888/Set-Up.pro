/* Долгое нажатие на кнопку приёма пищи (Завтрак/Обед/Ужин/Перекус): открывает окно добавления и включает диктовку в строку поиска блюда. */
(() => {
'use strict';
if (window.__foodVoice) return;
window.__foodVoice = true;
if (!document.getElementById('food-fuzzy-js')) { const s = document.createElement('script'); s.id = 'food-fuzzy-js'; s.src = 'food-fuzzy.js?v=1'; document.head.appendChild(s); }
if (!document.getElementById('food-mic-js')) { const s = document.createElement('script'); s.id = 'food-mic-js'; s.src = 'food-mic.js?v=1'; document.head.appendChild(s); }
const MEALS = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];
const HOLD_MS = 550, MOVE_PX = 12;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const say = m => { try { if (typeof toast === 'function') toast(m); } catch (e) {} };

const st = document.createElement('style');
st.id = 'food-voice-style';
st.textContent = '#meal-picker .meal-pick{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}\n#food-add-dialog .fam-search.fam-listening{border-color:#ff6b7a;box-shadow:0 0 0 3px rgba(255,107,122,.18);animation:famVoice 1.1s ease-in-out infinite}\n@keyframes famVoice{50%{box-shadow:0 0 0 6px rgba(255,107,122,.06)}}';
document.head.appendChild(st);

let rec = null, timer = 0, sx = 0, sy = 0, fired = false, firedAt = 0, basePlaceholder = '';

const field = () => document.getElementById('fam-input');
function setListening(on) {
  const input = field();
  if (!input) return;
  const box = input.closest('.fam-search');
  if (box) box.classList.toggle('fam-listening', on);
  if (on) { basePlaceholder = input.placeholder; input.placeholder = 'Слушаю… скажите блюдо'; }
  else if (basePlaceholder) { input.placeholder = basePlaceholder; basePlaceholder = ''; }
}
function putText(text, final) {
  const input = field();
  if (!input || !text) return;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  if (final) { try { input.focus({ preventScroll: true }); } catch (e) {} }
}
function stopVoice() {
  if (rec) { try { rec.stop(); } catch (e) {} }
}
function startVoice() {
  if (!SR) { say('Диктовка не поддерживается в этом браузере'); return; }
  stopVoice();
  let text = '';
  const r = new SR();
  rec = r;
  r.lang = 'ru-RU';
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
  r.onstart = () => { let n = 0; (function wait() { if (field()) setListening(true); else if (n++ < 30) setTimeout(wait, 60); })(); };
  r.onresult = e => {
    let t = '';
    for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
    text = t.trim();
    putText(text, false);
  };
  r.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') say('Нет доступа к микрофону. Разрешите его в настройках браузера');
    else if (e.error === 'no-speech') say('Речь не распознана');
  };
  r.onend = () => {
    setListening(false);
    if (text) putText(text, true);
    if (rec === r) rec = null;
  };
  try { r.start(); } catch (e) { rec = null; }
}

function mealOf(btn) {
  const i = Number(btn.dataset.mealIndex);
  return MEALS[i] || null;
}
function cancel() { if (timer) { clearTimeout(timer); timer = 0; } }

document.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const btn = e.target.closest && e.target.closest('#meal-picker .meal-pick');
  if (!btn || btn.disabled) return;
  const meal = mealOf(btn);
  if (!meal) return;
  cancel();
  sx = e.clientX; sy = e.clientY; fired = false;
  timer = setTimeout(() => {
    timer = 0;
    fired = true;
    firedAt = Date.now();
    try { if (navigator.vibrate) navigator.vibrate(25); } catch (er) {}
    startVoice();
    if (typeof window.foodOpenMealWindow === 'function') window.foodOpenMealWindow(meal);
  }, HOLD_MS);
}, true);

document.addEventListener('pointermove', e => {
  if (timer && Math.hypot(e.clientX - sx, e.clientY - sy) > MOVE_PX) cancel();
}, true);
['pointerup', 'pointercancel', 'pointerleave'].forEach(t => document.addEventListener(t, cancel, true));

document.addEventListener('contextmenu', e => {
  if (e.target.closest && e.target.closest('#meal-picker .meal-pick')) e.preventDefault();
}, true);

window.addEventListener('click', e => {
  const btn = e.target.closest && e.target.closest('#meal-picker .meal-pick');
  if (!btn) return;
  if (fired && Date.now() - firedAt < 1500) {
    e.preventDefault();
    e.stopImmediatePropagation();
    fired = false;
  }
}, true);

document.addEventListener('close', e => { if (e.target && e.target.id === 'food-add-dialog') stopVoice(); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopVoice(); });
})();
