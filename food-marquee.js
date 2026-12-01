/* Бегущая строка для длинных названий блюд в списке поиска/каталога. Если текст влезает — не бежит. Текст и разметка строк не меняются. */
(() => {
'use strict';
if (window.__foodMarquee) return;
window.__foodMarquee = true;
const SPEED = 45, PAUSE = 700, TOUCH_MS = 6000;
const css = document.createElement('style');
css.id = 'food-marquee-style';
css.textContent = '#food-add-dialog .fam-name.fm-run{text-overflow:clip!important}';
document.head.appendChild(css);

let cur = null, raf = 0, stopTimer = 0;

function stop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  if (stopTimer) clearTimeout(stopTimer);
  stopTimer = 0;
  if (cur) { cur.scrollLeft = 0; cur.classList.remove('fm-run'); cur = null; }
}

function start(row) {
  const el = row.querySelector('.fam-name');
  if (!el || el === cur) return;
  stop();
  const max = el.scrollWidth - el.clientWidth;
  if (max < 4) return;
  cur = el;
  el.classList.add('fm-run');
  let dir = 1, pos = 0, last = 0, wait = PAUSE;
  const step = t => {
    if (cur !== el) return;
    if (!last) last = t;
    const dt = t - last;
    last = t;
    if (wait > 0) { wait -= dt; }
    else {
      pos += dir * SPEED * dt / 1000;
      if (pos >= max) { pos = max; dir = -1; wait = PAUSE; }
      else if (pos <= 0) { pos = 0; dir = 1; wait = PAUSE; }
      el.scrollLeft = pos;
    }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}

const rowOf = e => { const d = document.getElementById('food-add-dialog'); const r = e.target && e.target.closest ? e.target.closest('.fam-row') : null; return r && d && d.contains(r) ? r : null; };

document.addEventListener('mouseover', e => { const r = rowOf(e); if (r) start(r); });
document.addEventListener('mouseout', e => { const r = rowOf(e); if (r && !(e.relatedTarget && r.contains(e.relatedTarget))) stop(); });
document.addEventListener('touchstart', e => {
  const r = rowOf(e);
  if (!r) return;
  start(r);
  if (stopTimer) clearTimeout(stopTimer);
  stopTimer = setTimeout(stop, TOUCH_MS);
}, { passive: true });
document.addEventListener('focusin', e => { const r = rowOf(e); if (r) start(r); });
document.addEventListener('focusout', stop);
new MutationObserver(() => { if (cur && !cur.isConnected) stop(); }).observe(document.body, { childList: true, subtree: true });
})();
