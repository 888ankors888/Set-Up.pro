/* Приёмы пищи: скрывает заголовок «Скушали сегодня» (.meal-eaten-heading, его создаёт design/neutral-food-diary.js) вместе с разделительной линией. */
(() => {
'use strict';
if (document.getElementById('food-meals-clean')) return;
const s = document.createElement('style');
s.id = 'food-meals-clean';
s.textContent = 'html:root:root:root:root body #app #meal-picker .meal-eaten-heading{display:none!important}html:root:root:root:root body #app #meal-picker .meal-eaten{padding-top:12px!important}';
document.head.appendChild(s);
})();
