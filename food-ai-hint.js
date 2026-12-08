/* Окно «Добавить»: если по запросу ничего не найдено, под сообщением сразу (без «Назад») показывается кнопка «Рассчитать «запрос» через ИИ».
   Кнопка имеет data-act="aifrom", поэтому её обрабатывает тот же код окна, что и обычную кнопку «Искать через ИИ». Существующие кнопки переименовываются в такой же текст. */
(() => {
'use strict';
if (window.__foodAiHint) return;
window.__foodAiHint = true;
const SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.8L18.6 9.6l-4.8 1.8L12 16.2l-1.8-4.8-4.8-1.8 4.8-1.8L12 3Z"/></svg>';
const label = q => 'Рассчитать «' + q + '» через ИИ';
let raf = 0, busy = false;
function tick() {
  raf = 0;
  if (busy) return;
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg || !dlg.open) return;
  const work = dlg.querySelector('#fam-work'), input = dlg.querySelector('#fam-input');
  if (!work || !input) return;
  busy = true;
  try {
    const q = input.value.trim();
    const txt = (work.textContent || '').toLowerCase().replace(/ё/g, 'е');
    const empty = /ничего не найдено|не найдено/.test(txt);
    work.querySelectorAll('.fam-aifb:not(.fs-aihint) span').forEach(sp => { if (q && sp.textContent !== label(q)) sp.textContent = label(q); });
    work.querySelectorAll('.fam-alt-ai').forEach(b => { const sp = b.querySelector('span'), t = label(b.dataset.q || q); if (sp && sp.textContent !== t) sp.textContent = t; });
    let mine = work.querySelector('.fs-aihint');
    const aiMode = dlg.querySelector('.fam-ib.ai.on');
    const visible = Array.from(work.querySelectorAll('.fam-aifb:not(.fs-aihint), .fam-alt-ai')).some(b => b.offsetParent !== null);
    if (!empty || !q || aiMode || visible) { if (mine) mine.remove(); return; }
    if (!mine) {
      mine = document.createElement('button');
      mine.type = 'button';
      mine.className = 'fam-aifb fs-aihint';
      mine.dataset.act = 'aifrom';
      mine.innerHTML = SVG + '<span></span>';
    }
    const sp = mine.querySelector('span');
    if (sp.textContent !== label(q)) sp.textContent = label(q);
    if (mine.parentElement !== work || work.lastElementChild !== mine) work.appendChild(mine);
  } finally { busy = false; }
}
const sched = () => { if (!raf) raf = requestAnimationFrame(tick); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, characterData: true });
document.addEventListener('input', e => { if (e.target && e.target.id === 'fam-input') sched(); }, true);
})();
