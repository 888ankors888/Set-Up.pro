/* Эффект записи на кнопке «Голос» (шар с микрофоном в меню). Пока в облачке помощника есть метка «Слушаю» (#as-bubble.listen):
   микрофон краснеет и пульсирует (+25%), вокруг него горит красное свечение и расходятся кольца. После остановки всё убирается.
   Кольца — отдельный элемент position:fixed, поэтому работает независимо от стилей меню. */
(() => {
'use strict';
if (window.__micFx) return;
window.__micFx = true;
const st = document.createElement('style');
st.id = 'mic-rec-fx-style';
st.textContent = [
  'html.as-rec #nav .setup-chat-trigger .setup-brand-icon *{stroke:#ff6b7a!important}',
  'html.as-rec #nav .setup-chat-trigger .setup-brand-label{color:#ff6b7a!important}',
  '#as-ring{position:fixed;z-index:2147483001;width:0;height:0;pointer-events:none}',
  '#as-ring i{position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;box-sizing:border-box}',
  '#as-ring i:nth-child(1){background:radial-gradient(circle,rgba(255,107,122,.6),rgba(255,107,122,0) 70%);animation:asGlow 1s ease-in-out infinite}',
  '#as-ring i:nth-child(2),#as-ring i:nth-child(3){border:2px solid rgba(255,107,122,.9);animation:asRing 1.4s ease-out infinite}',
  '#as-ring i:nth-child(3){animation-delay:.7s}',
  '@keyframes asGlow{0%,100%{transform:scale(.8);opacity:.6}50%{transform:scale(1.4);opacity:1}}',
  '@keyframes asRing{0%{transform:scale(.5);opacity:.9}100%{transform:scale(1.9);opacity:0}}',
  '@media (prefers-reduced-motion:reduce){#as-ring i{animation:none}}'
].join('');
document.head.appendChild(st);

let ring = null, iconAnim = null, raf = 0;
const btn = () => document.querySelector('#nav .setup-chat-trigger');
function target() {
  const b = btn();
  if (!b) return null;
  const i = b.querySelector('.setup-brand-icon');
  const r = i ? i.getBoundingClientRect() : null;
  return r && r.width ? r : b.getBoundingClientRect();
}
function place() {
  if (!ring) return;
  const r = target();
  if (!r || !r.width) { ring.style.display = 'none'; return; }
  ring.style.display = '';
  ring.style.left = (r.left + r.width / 2) + 'px';
  ring.style.top = (r.top + r.height / 2) + 'px';
}
function on() {
  if (!ring || !ring.isConnected) {
    ring = document.createElement('div');
    ring.id = 'as-ring';
    ring.innerHTML = '<i></i><i></i><i></i>';
    document.body.appendChild(ring);
    document.documentElement.classList.add('as-rec');
    const b = btn(), i = b && b.querySelector('.setup-brand-icon');
    if (i && i.animate) {
      try { iconAnim = i.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 1000, iterations: Infinity, easing: 'ease-in-out' }); } catch (e) { iconAnim = null; }
    }
  }
  place();
}
function off() {
  if (iconAnim) { try { iconAnim.cancel(); } catch (e) {} iconAnim = null; }
  if (ring) { ring.remove(); ring = null; }
  document.documentElement.classList.remove('as-rec');
}
function check() {
  raf = 0;
  if (document.querySelector('#as-bubble.listen')) on(); else off();
}
new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(check); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
window.addEventListener('resize', place);
})();
