/* Убирает лишние пояснительные тексты (PHRASES) и задаёт одинаковое оформление страницы «Мои данные» во всех разделах. */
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

/* «Мои данные»: везде как при переходе из Спорта — тёмное стекло с бирюзовой рамкой (селектор сильнее section-tint.css) */
const P = 'html:root:root:root:root:root:root:root:root body:has(:is(#goals-questionnaire-about,#fa-box,#ac-top))';
const st = document.createElement('style');
st.id = 'food-mydata-tint';
st.textContent =
  P + ' #app :is(.card,.welcome){background:rgba(11,34,28,.68)!important;border:1px solid rgba(56,232,255,.4)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 18px 40px -26px rgba(0,0,0,.8)!important;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}' +
  P + ' #app .card .card{background:rgba(5,38,50,.45)!important}';
document.head.appendChild(st);
})();
