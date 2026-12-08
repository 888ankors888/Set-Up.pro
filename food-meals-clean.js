/* Приёмы пищи (#meal-picker): скрывает заголовок «Скушали сегодня» (.meal-eaten-heading, его создаёт design/neutral-food-diary.js) с линией.
   Текст «Ориентир: …» (.meal-pick-hint) показан, высота поля 190 px. Правила из food-meal-info.js, которые скрывали текст и задавали высоту,
   перекрыты здесь более высокой специфичностью. Расположение текста, кнопки и тарелки — как в meal-picker.css. */
(() => {
'use strict';
if (document.getElementById('food-meals-clean')) return;
const P = 'html:root:root:root:root:root body #app #meal-picker ';
const s = document.createElement('style');
s.id = 'food-meals-clean';
s.textContent = [
  P + '.meal-eaten-heading{display:none!important}',
  P + '.meal-eaten{padding-top:12px!important}',
  P + '.meal-pick-hint{display:block!important}',
  P + '.meal-pick{min-height:190px!important}',
  '@media(max-width:650px){' + P + '.meal-pick{min-height:190px!important}}'
].join('');
document.head.appendChild(s);
})();
