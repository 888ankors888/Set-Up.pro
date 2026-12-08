/* После «+» или кнопки добавления в окне каталога: окно закрывается само (как и раньше), внизу показывается «записано»,
   а экран прокручивается к месту, куда блюдо записалось (съеденная запись .ent[data-ec] или плановая .plan-ent), строка коротко подсвечивается.
   Новая запись определяется сравнением id до и после нажатия. */
(() => {
'use strict';
if (window.__foodScrollNew) return;
window.__foodScrollNew = true;
const css = document.createElement('style');
css.id = 'food-scroll-new-style';
css.textContent = '@keyframes fnFlash{0%{box-shadow:0 0 0 0 rgba(198,248,92,.85),inset 0 0 0 2px rgba(198,248,92,.9)}100%{box-shadow:0 0 0 16px rgba(198,248,92,0),inset 0 0 0 2px rgba(198,248,92,0)}}.fn-flash{animation:fnFlash 1.4s ease-out 1}';
document.head.appendChild(css);
const planIds = () => { try { return (JSON.parse(localStorage.getItem('setup_meal_plan') || '[]') || []).map(x => String(x && x.id)); } catch (e) { return []; } };
const entIds = () => { try { return (S.entries || []).map(x => String(x.id)); } catch (e) { return []; } };
const snap = () => ({ e: new Set(entIds()), p: new Set(planIds()) });
const wait = ms => new Promise(r => setTimeout(r, ms));
let running = false;
async function follow(before) {
  if (running) return;
  running = true;
  try {
    let ne = null, np = null;
    for (let i = 0; i < 10 && !ne && !np; i++) {
      await wait(i ? 200 : 300);
      ne = entIds().find(id => !before.e.has(id)) || null;
      np = planIds().find(id => !before.p.has(id)) || null;
    }
    if (!ne && !np) return;
    const dlg = document.getElementById('food-add-dialog');
    for (let i = 0; i < 12 && dlg && dlg.open; i++) await wait(150);
    let row = null;
    for (let i = 0; i < 14 && !row; i++) {
      row = ne ? document.querySelector('.meal-record-list .ent[data-ec="' + ne + '"]') : document.querySelector('.plan-ent[data-plan-id="' + np + '"]');
      if (!row) await wait(150);
    }
    if (!row) return;
    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
    row.classList.remove('fn-flash');
    void row.offsetWidth;
    row.classList.add('fn-flash');
    setTimeout(() => row.classList.remove('fn-flash'), 1600);
  } finally { running = false; }
}
window.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('#food-add-dialog [data-act="quick"], #food-add-dialog [data-act="add"], #food-add-dialog .fam-primary');
  if (!b) return;
  follow(snap());
}, true);
})();
