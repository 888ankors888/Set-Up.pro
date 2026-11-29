/* Ряд с логином в «Мои данные»: кнопка «Совместный доступ» и кнопка «поделиться» (реферальная программа,
   открывается через food-referral.js по атрибуту data-fr="open"). Кнопка настроек (шестерёнка) удалена.
   Также подгружает food-friends.js (раздел «Совместный доступ», группы контактов и мини-чат). */
(() => {
'use strict';
if (window.__foodRefUi) return;
window.__foodRefUi = true;
if (!document.getElementById('food-friends-js')) { const s = document.createElement('script'); s.id = 'food-friends-js'; s.src = 'food-friends.js?v=11'; document.head.appendChild(s); }
const TITLE = 'Реферальная программа';
const ACC_TITLE = 'Совместный доступ';
const SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
const ACC_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20v-1a6 6 0 0 1 12 0v1"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.2a5 5 0 0 1 4 4.8V20"/></svg>';
const css = document.createElement('style');
css.id = 'food-referral-ui-style';
css.textContent = '.fa-acts{display:flex;gap:8px;flex:none}.fa-gear.fr-share svg,.fa-gear.fd-access svg{width:19px;height:19px}#fa-sheet [data-fr="open"]{display:none!important}';
document.head.appendChild(css);
function patch() {
  const top = document.querySelector('#fa-box .fa-top');
  if (top) {
    let w = top.querySelector('.fa-acts');
    if (!w) { w = document.createElement('div'); w.className = 'fa-acts'; top.appendChild(w); }
    let share = w.querySelector('.fr-share');
    if (!share) {
      share = document.createElement('button');
      share.type = 'button'; share.className = 'fa-gear fr-share'; share.dataset.fr = 'open';
      share.setAttribute('aria-label', TITLE); share.title = TITLE; share.innerHTML = SVG;
      w.appendChild(share);
    }
    if (!w.querySelector('.fd-access')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fa-gear fd-access'; b.dataset.fd = 'open';
      b.setAttribute('aria-label', ACC_TITLE); b.title = ACC_TITLE; b.innerHTML = ACC_SVG;
      w.insertBefore(b, share);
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
