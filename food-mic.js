/* Кнопка микрофона в строках поиска: блюда (#fam-input) и упражнения (input[data-aq]). Нажатие включает диктовку, повторное — останавливает. */
(() => {
'use strict';
if (window.__foodMic) return;
window.__foodMic = true;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SR) return;
const SEL = 'input#fam-input, input[data-aq]';
const say = m => { try { if (typeof toast === 'function') toast(m); } catch (e) {} };
const ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>';
const st = document.createElement('style');
st.id = 'food-mic-style';
st.textContent = '.vmic{width:34px;height:34px;flex:none;border-radius:50%;border:0;padding:0;background:rgba(198,248,92,.14);color:#c6f85c;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .18s,color .18s}.vmic.on{background:#ff6b7a;color:#fff;animation:vmicPulse 1s ease-in-out infinite}.vmic.abs{position:absolute;right:8px;top:50%;transform:translateY(-50%);z-index:2}@keyframes vmicPulse{50%{box-shadow:0 0 0 7px rgba(255,107,122,.2)}}';
document.head.appendChild(st);

let cur = null, curBtn = null;
function stop() { if (cur) { try { cur.stop(); } catch (e) {} } }
function toggle(input, btn) {
  if (cur && curBtn === btn) { stop(); return; }
  stop();
  const base = input.value.trim() ? input.value.trim() + ' ' : '';
  const r = new SR();
  cur = r; curBtn = btn;
  r.lang = 'ru-RU';
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
  r.onstart = () => btn.classList.add('on');
  r.onresult = e => {
    let t = '';
    for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
    input.value = base + t.trim();
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  r.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') say('Нет доступа к микрофону. Разрешите его в настройках браузера');
    else if (e.error === 'no-speech') say('Речь не распознана');
  };
  r.onend = () => {
    btn.classList.remove('on');
    if (cur === r) { cur = null; curBtn = null; }
    try { input.focus({ preventScroll: true }); } catch (e) {}
  };
  try { r.start(); } catch (e) { btn.classList.remove('on'); cur = null; curBtn = null; }
}
function attach(input) {
  if (input._vmic && input._vmic.isConnected) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'vmic';
  btn.setAttribute('aria-label', 'Голосовой ввод');
  btn.title = 'Голосовой ввод';
  btn.innerHTML = ICON;
  btn.addEventListener('mousedown', e => e.preventDefault());
  btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); toggle(input, btn); });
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
  }
}
let raf = 0;
function scan() { raf = 0; document.querySelectorAll(SEL).forEach(i => { try { attach(i); } catch (e) {} }); }
new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(scan); }).observe(document.body, { childList: true, subtree: true });
scan();
document.addEventListener('close', e => { if (e.target && e.target.id === 'food-add-dialog') stop(); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
})();
