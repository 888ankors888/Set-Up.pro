/* Иконки для чипов кухонь стран (японская, итальянская и т.д.) в окне каталога. Только добавляет атрибут data-ic к кнопкам кухонь; остальной интерфейс не меняет. Также подключает food-filter.js (строки категорий, кнопка «Блюда»). */
(() => {
'use strict';
if (window.__foodCuisineIcons) return;
window.__foodCuisineIcons = true;
const IC = { japanese: '🍣', chinese: '🥡', korean: '🍲', thai: '🍜', vietnamese: '🍜', pan_asian: '🥢', italian: '🍝', french: '🥐', spanish: '🥘', german: '🥨', central_eastern: '🥟', british: '🫖', nordic: '🐟', belgian: '🧇', swiss: '🧀', portuguese: '🐟' };
function decorate() {
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg) return;
  dlg.querySelectorAll('.fam-chip[data-act="cx"]').forEach(b => {
    const ic = IC[b.dataset.v];
    if (ic && b.getAttribute('data-ic') !== ic) b.setAttribute('data-ic', ic);
  });
}
let raf = 0;
const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { decorate(); } catch (e) {} }); };
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
schedule();
if (!document.getElementById('food-filter-js')) {
  try { const s = document.createElement('script'); s.id = 'food-filter-js'; s.src = 'food-filter.js?v=11'; document.head.appendChild(s); } catch (e) {}
}
})();
