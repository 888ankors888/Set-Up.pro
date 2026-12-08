/* Стиль записи на кнопке «Голос» (шар с микрофоном в меню): пока в облачке помощника горит метка «Слушаю» (#as-bubble.listen),
   микрофон краснеет, пульсирует и светится; когда запись останавливается, возвращается обычный вид. */
(() => {
  const st = document.createElement('style');
  st.id = 'voice-rec-style';
  st.textContent = [
    'html:has(#as-bubble.listen) #nav .setup-chat-trigger .setup-brand-icon{animation:asMicPulse 1s ease-in-out infinite;transform-origin:50% 50%;transform-box:fill-box}',
    'html:has(#as-bubble.listen) #nav .setup-chat-trigger .setup-brand-icon *{stroke:#ff6b7a!important}',
    'html:has(#as-bubble.listen) #nav .setup-chat-trigger .setup-brand-label{color:#ff6b7a!important}',
    'html:has(#as-bubble.listen) #nav .setup-sphere-layer[data-sphere="chat"] g[data-mic] *{stroke:#ff6b7a!important}',
    '@keyframes asMicPulse{0%,100%{transform:scale(1);filter:drop-shadow(0 0 2px rgba(255,107,122,.5))}50%{transform:scale(1.25);filter:drop-shadow(0 0 12px rgba(255,107,122,1))}}',
    '@media (prefers-reduced-motion:reduce){html:has(#as-bubble.listen) #nav .setup-chat-trigger .setup-brand-icon{animation:none}}'
  ].join('');
  document.head.appendChild(st);
})();

/* Клавиатура при голосовом вводе: пока идёт диктовка (и ещё 6 с после) строки поиска (#fam-input, input[data-aq]) не получают фокус сами:
   программный focus() игнорируется, у полей стоит inputmode=none, фокус снимается. Клавиатура открывается только когда человек касается поля. */
(() => {
  const SEL = '#fam-input, input[data-aq]';
  const KB = { active: false, tm: 0, lastUser: 0 };
  const inputs = () => Array.from(document.querySelectorAll(SEL));
  const userRecent = () => Date.now() - KB.lastUser < 800;
  function apply() {
    inputs().forEach(i => {
      if (i.getAttribute('inputmode') !== 'none') { i.setAttribute('inputmode', 'none'); i.setAttribute('data-kb-off', '1'); }
      if (document.activeElement === i && !userRecent()) { try { i.blur(); } catch (e) {} }
    });
  }
  function release() {
    inputs().forEach(i => { if (i.getAttribute('data-kb-off')) { i.removeAttribute('inputmode'); i.removeAttribute('data-kb-off'); } });
  }
  function begin() { clearTimeout(KB.tm); KB.active = true; apply(); }
  function endSoon() { clearTimeout(KB.tm); KB.tm = setTimeout(() => { KB.active = false; release(); }, 6000); }
  const mark = e => {
    const i = e.target && e.target.closest && e.target.closest(SEL);
    if (!i) return;
    KB.lastUser = Date.now();
    if (i.getAttribute('data-kb-off')) { i.removeAttribute('inputmode'); i.removeAttribute('data-kb-off'); }
  };
  ['pointerdown', 'touchstart', 'mousedown', 'keydown'].forEach(t => document.addEventListener(t, mark, true));
  const origFocus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function () {
    if (KB.active && this.matches && this.matches(SEL) && !userRecent()) return;
    return origFocus.apply(this, arguments);
  };
  new MutationObserver(() => { if (KB.active) apply(); }).observe(document.body || document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
  window.__voiceKb = { begin, endSoon };
})();

/* Автовыключение микрофона для всех диктовок приложения (поиск блюд, упражнения, помощник, кнопки приёма пищи).
   Диктовка завершается сама: через 1,6 с тишины после последнего слова, через 7 с, если речь не началась, и не дольше 25 с. */
(() => {
'use strict';
const C = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!C || !C.prototype || C.prototype.__autostop) return;
const P = C.prototype, origStart = P.start;
const SILENCE = 1600, NO_SPEECH = 7000, MAX = 25000;
P.start = function () {
  const r = this;
  if (!r.__autostop) {
    r.__autostop = true;
    let silence = 0, first = 0, cap = 0;
    const clear = () => { clearTimeout(silence); clearTimeout(first); clearTimeout(cap); };
    const stop = () => { try { r.stop(); } catch (e) {} };
    r.addEventListener('start', () => { clear(); first = setTimeout(stop, NO_SPEECH); cap = setTimeout(stop, MAX); if (window.__voiceKb) window.__voiceKb.begin(); });
    r.addEventListener('result', () => { clearTimeout(first); clearTimeout(silence); silence = setTimeout(stop, SILENCE); });
    r.addEventListener('end', () => { clear(); if (window.__voiceKb) window.__voiceKb.endSoon(); });
    r.addEventListener('error', () => { clear(); if (window.__voiceKb) window.__voiceKb.endSoon(); });
  }
  if (window.__voiceKb) window.__voiceKb.begin();
  return origStart.apply(this, arguments);
};
P.__autostop = true;
})();
