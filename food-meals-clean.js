/* Приёмы пищи (#meal-picker): скрывает заголовок «Скушали сегодня» (.meal-eaten-heading, его создаёт design/neutral-food-diary.js) с линией.
   Текст «Ориентир: …» (.meal-pick-hint) показан, высота поля 120 px. Правила из food-meal-info.js, которые скрывали текст и задавали высоту,
   перекрыты здесь более высокой специфичностью. Для этой высоты сжаты отступы и шрифт ориентира. */
(() => {
'use strict';
if (document.getElementById('food-meals-clean')) return;
const P = 'html:root:root:root:root:root body #app #meal-picker ';
const s = document.createElement('style');
s.id = 'food-meals-clean';
s.textContent = [
  P + '.meal-eaten-heading{display:none!important}',
  P + '.meal-eaten{padding-top:12px!important}',
  P + '.meal-pick-hint{display:block!important;margin:2px 0 0!important;font-size:11px!important;line-height:1.2!important}',
  P + '.meal-pick{min-height:120px!important;height:120px!important}',
  P + '.meal-pick-copy{padding-top:10px!important}',
  P + '.meal-pick-copy::after{margin-top:6px!important}',
  P + '.meal-pick-action{bottom:6px!important}'
].join('');
document.head.appendChild(s);
})();
