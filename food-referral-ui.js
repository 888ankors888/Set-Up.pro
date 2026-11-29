/* Реферальная программа: рядом со значком настроек в «Мои данные» добавлен значок «поделиться»
   (открывает реферальную программу через food-referral.js, по атрибуту data-fr="open"). В меню настроек пункт скрыт.
   Также подгружает food-friends.js (раздел «Совместный доступ»). */
(() => {
'use strict';
if (window.__foodRefUi) return;
window.__foodRefUi = true;
if (!document.getElementById('food-friends-js')) { const s = document.createElement('script'); s.id = 'food-friends-js'; s.src = 'food-friends.js?v=7'; document.head.appendChild(s); }
const TITLE = 'Реферальная программа';
const SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
const css = document.createElement('style');
css.id = 'food-referral-ui-style';
css.textContent = '.fa-acts{display:flex;gap:8px;flex:none}.fa-gear.fr-share svg{width:19px;height:19px}#fa-sheet [data-fr="open"]{display:none!important}';
document.head.appendChild(css);
function patch() {
  const top = document.querySelector('#fa-box .fa-top');
  if (top && !top.querySelector('.fr-share')) {
    const gear = top.querySelector('.fa-gear');
    if (gear) {
      let w = top.querySelector('.fa-acts');
      if (!w) { w = document.createElement('div'); w.className = 'fa-acts'; gear.before(w); w.appendChild(gear); }
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fa-gear fr-share'; b.dataset.fr = 'open';
      b.setAttribute('aria-label', TITLE); b.title = TITLE; b.innerHTML = SVG;
      w.insertBefore(b, gear);
    }
  }
  const h = document.querySelector('#fr-sheet .fp-head h3');
  if (h && h.textContent !== 'Приглашайте друзей') h.textContent = 'Приглашайте друзей';
}
let raf = 0;
const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { patch(); } catch (e) {} }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
setInterval(sched, 1500);
sched();
})();
