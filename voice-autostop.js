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
    r.addEventListener('start', () => { clear(); first = setTimeout(stop, NO_SPEECH); cap = setTimeout(stop, MAX); });
    r.addEventListener('result', () => { clearTimeout(first); clearTimeout(silence); silence = setTimeout(stop, SILENCE); });
    r.addEventListener('end', clear);
    r.addEventListener('error', clear);
  }
  return origStart.apply(this, arguments);
};
P.__autostop = true;
})();
