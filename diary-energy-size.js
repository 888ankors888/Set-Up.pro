/* Размер диаграммы «Энергия дня» (4 кольца): до 230 px, на узком экране ужимается, чтобы справа поместилась кнопка «Добавить приём пищи». */
(() => {
'use strict';
if (document.getElementById('diary-energy-size')) return;
const s = document.createElement('style');
s.id = 'diary-energy-size';
s.textContent = [
  'html:root:root:root:root body #app #diary-daily-energy .ed-rings{width:min(230px,calc(100% - 108px))!important;height:auto!important;aspect-ratio:1/1;flex:none}',
  'html:root:root:root:root body #app #diary-daily-energy .ed-center b{font-size:clamp(17px,6.2vw,24px)}',
  'html:root:root:root:root body #app #diary-daily-energy .ed-center small{font-size:clamp(10px,3vw,12px)}'
].join('\n');
document.head.appendChild(s);
})();
