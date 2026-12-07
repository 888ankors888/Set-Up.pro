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
