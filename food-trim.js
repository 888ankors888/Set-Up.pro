/* Убирает лишние пояснительные тексты в интерфейсе (скрывает элементы, текст которых начинается с указанных фраз). Для нового текста добавьте фразу в массив PHRASES. */
(() => {
'use strict';
if (window.__foodTrim) return;
window.__foodTrim = true;
const PHRASES = ['Анкета нужна, чтобы рассчитать вашу суточную норму КБЖУ'];
const norm = s => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
const keys = PHRASES.map(norm);
function run() {
  const root = document.getElementById('app') || document.body;
  root.querySelectorAll('p,div,span,small,li,h3,h4').forEach(el => {
    if (el.dataset.trimmed || el.children.length > 2) return;
    const t = norm(el.textContent);
    if (t.length > 300) return;
    if (keys.some(k => t.startsWith(k))) { el.dataset.trimmed = '1'; el.style.display = 'none'; }
  });
}
let raf = 0;
const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { run(); } catch (e) {} }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
sched();
})();
