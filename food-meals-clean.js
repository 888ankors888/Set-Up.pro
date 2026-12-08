/* Приёмы пищи (#meal-picker .meal-group — рамка, .meal-pick — кнопка внутри):
   • скрывает заголовок «Скушали сегодня» (.meal-eaten-heading, его создаёт design/neutral-food-diary.js) с линией;
   • высота поля на 20% меньше (телефон 125 px, широкий экран 160 px), текст прижат к левому верхнему углу,
     кнопка «Добавить еду» ниже (bottom 4 px), тарелка (.meal-pick::after) выходит за рамку: overflow рамки и кнопки — visible. */
(() => {
'use strict';
if (document.getElementById('food-meals-clean')) return;
const P = 'html:root:root:root:root body #app #meal-picker ';
const s = document.createElement('style');
s.id = 'food-meals-clean';
s.textContent = [
  P + '.meal-eaten-heading{display:none!important}',
  P + '.meal-eaten{padding-top:12px!important}',
  P + '.meal-group{overflow:visible!important}',
  P + '.meal-pick{overflow:visible!important;min-height:160px!important}',
  P + '.meal-pick-copy{padding:14px 0 0 18px!important;text-align:left!important}',
  P + '.meal-pick-title{justify-content:flex-start!important;text-align:left!important;margin:0!important}',
  P + '.meal-pick-copy::after{margin-top:10px!important}',
  P + '.meal-pick-action{bottom:4px!important;left:18px!important}',
  P + '.meal-pick::after{top:-18px!important;bottom:auto!important;right:-6px!important;width:clamp(150px,34%,200px)!important}',
  '@media(max-width:650px){' + P + '.meal-pick{min-height:125px!important}' + P + '.meal-pick-copy{padding:12px 0 0 16px!important}' + P + '.meal-pick-action{left:16px!important;bottom:2px!important}' + P + '.meal-pick::after{width:42%!important;top:-16px!important;right:-4px!important}}'
].join('');
document.head.appendChild(s);
})();
