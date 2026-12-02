/* Выбор языка отключён (откат). Приложение только на русском. Вернуть: восстановить версию из истории (коммит 1bbb182). */
(() => {
'use strict';
const clean = () => { document.querySelectorAll('.up-lang').forEach(n => n.remove()); const s = document.getElementById('setup-lang-select-css'); if (s) s.remove(); };
try { localStorage.removeItem('setup_lang'); } catch (e) {}
document.documentElement.lang = 'ru';
clean();
})();

/* Раздел «Чат»: подгрузка chat-nav.js и chat-people.js (index.html править не пришлось). */
(() => {
'use strict';
if (window.__setupChatNavLoader) return;
window.__setupChatNavLoader = true;
['chat-nav.js?v=5', 'chat-people.js?v=4'].forEach(src => {
  const s = document.createElement('script');
  s.src = src;
  s.defer = true;
  document.head.appendChild(s);
});
/* В шапке «Чата» вместо кнопки «Доступы» — аватар и логин текущего пользователя справа; нажатие открывает «Мои данные» */
const hs = document.createElement('style');
hs.id = 'setup-chat-head-css';
hs.textContent = 'html body #setup-chat-page .sc-head .pp-ff{display:none!important}html body #setup-chat-page .sc-head .pp-me{flex:1 1 auto;justify-content:flex-end;margin-left:auto;max-width:60%;cursor:pointer;-webkit-tap-highlight-color:transparent}';
document.head.appendChild(hs);
/* Путь тот же, что у плавающего меню «+»: плитка data-q="data" — chat-nav.js закрывает чат, design/setup-ui.js открывает раздел */
document.addEventListener('click', e => {
  const t = e.target;
  if (!t || !t.closest || !t.closest('#setup-chat-page .sc-head .pp-me')) return;
  e.preventDefault();
  const tile = document.querySelector('#setup-quick-menu [data-q="data"]');
  if (tile) { tile.click(); return; }
  const dest = document.querySelector('[data-setup-destination="questionnaire"]');
  if (dest) dest.click();
});
})();

/* Шапка сайта на странице «Чат» (html[data-chat-on] ставит chat-nav.js):
   — шар в логотипе заменяется на синий шар из нижнего меню. design/setup-ui.js всё время возвращает data-setup-sphere на шар активной вкладки, поэтому
     мы не меняем data-setup-sphere, а подменяем содержимое шара и помечаем его тем же ключом, что и design/header-logo.js — он не перерисует;
   — аватар справа скрыт;
   — между логотипом и правым краем шапки по центру синяя табличка «Комьюнити • Связи • Решения». */
(() => {
'use strict';
if (window.__setupChatHead) return;
window.__setupChatHead = true;
const root = document.documentElement;
const PILL = 'Комьюнити • Связи • Решения';
const BUBBLE = '<g fill="none" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round"><path d="M 150 196 Q 150 150 196 150 L 316 150 Q 362 150 362 196 L 362 268 Q 362 314 316 314 L 232 314 L 182 362 L 182 314 Q 150 310 150 268 Z" stroke-width="17"/><path d="M 204 212 L 308 212" stroke-width="15"/><path d="M 204 256 L 270 256" stroke-width="15"/></g>';
const SHADOW = '0 3px 8px rgba(0,0,0,.5), 0 0 12px rgba(59,140,255,.55)';
const st = document.createElement('style');
st.id = 'setup-chat-head-orb-css';
st.textContent = [
  'html[data-chat-on] body .setup-header-cap{display:none!important}',
  'html[data-chat-on] body #av-head{display:none!important}',
  'html body .setup-chat-cap{flex:0 1 auto;min-width:0;margin:0 auto;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;padding:4px 12px;border-radius:999px;border:1px solid rgba(59,140,255,.5);background:linear-gradient(100deg,rgba(59,140,255,.22),rgba(59,140,255,.05));box-shadow:0 0 18px rgba(59,140,255,.3),inset 0 0 14px rgba(59,140,255,.08);color:#a9d0ff;text-shadow:0 0 12px rgba(59,140,255,.65);font:800 9px/1.25 system-ui,-apple-system,sans-serif;font-style:normal;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}',
  '@media(min-width:700px){html body .setup-chat-cap{font-size:11px;letter-spacing:.1em;padding:5px 16px}}'
].join('');
document.head.appendChild(st);
let on = false, q = 0, serial = 0;
function chatSphere() {
  const src = (window.setupSphereSvgs && window.setupSphereSvgs.eat) || '';
  if (!src) return '';
  let t = src;
  for (const [a, b] of [['#b4ff6b', '#bfe0ff'], ['#76e86c', '#3b8cff'], ['#2ba859', '#1747b8'], ['#4ce66d', '#3b8cff']]) t = t.split(a).join(b);
  t = t.replace(/<!-- Fork and knife[\s\S]*?<\/g>/, '<g transform="translate(256 256) scale(0.68) translate(-256 -256)">' + BUBBLE + '</g>');
  t = t.replace(/(id="|url\(#)(sphereGrad|rimLight|neonGrad|checkWhiteGrad|glossTop|glossSide|neonGlow|checkShadow|mazeCutout|sphereClip)/g, '$1hdr' + (++serial) + '-$2');
  return t.replace('<svg', '<svg data-chat="1"');
}
/* Тот же ключ, который считает design/header-logo.js: пока orb.dataset.sphere равен ключу, он шар не перерисовывает */
function headerKey() {
  const d = document.getElementById('ff-sheet');
  if (d && d.open) return 'up';
  const tab = root.dataset.setupSphere || '', svgs = window.setupSphereSvgs || {};
  return svgs[tab] ? tab : '';
}
function paint() {
  q = 0;
  document.querySelectorAll('i.setup-logo-orb').forEach(o => {
    const has = !!(o.firstElementChild && o.firstElementChild.dataset && o.firstElementChild.dataset.chat === '1');
    if (on) {
      if (!has) {
        const s = chatSphere();
        if (!s) return;
        o.innerHTML = s;
      }
      const k = headerKey();
      if (o.dataset.sphere !== k) o.dataset.sphere = k;
      if (o.style.filter !== 'none') o.style.filter = 'none';
      o.style.borderRadius = '50%';
      o.style.overflow = 'hidden';
      if (o.style.boxShadow !== SHADOW) o.style.boxShadow = SHADOW;
      const sv = o.firstElementChild;
      if (sv) sv.style.setProperty('overflow', 'hidden', 'important');
    } else if (has) {
      o.dataset.sphere = '__chat_off';
    }
  });
  document.querySelectorAll('.brand:not(.big),main>.setup-home').forEach(b => {
    const p = b.querySelector(':scope>.setup-chat-cap');
    if (!on) { if (p) p.remove(); return; }
    if (!p) { const d = document.createElement('div'); d.className = 'setup-chat-cap'; d.textContent = PILL; b.append(d); }
  });
}
const sched = () => { if (!q) { q = 1; requestAnimationFrame(paint); } };
function apply() {
  const now = root.hasAttribute('data-chat-on');
  if (now === on) return;
  on = now;
  paint();
  if (!on) window.dispatchEvent(new CustomEvent('setup-sphere', {detail: root.dataset.setupSphere || ''}));
  sched();
}
new MutationObserver(apply).observe(root, {attributes: true, attributeFilter: ['data-chat-on']});
new MutationObserver(() => { if (on) sched(); }).observe(root, {childList: true, subtree: true});
apply();
})();

/* Кнопка Up удалена из нижнего меню: скрыта стилем, остальные кнопки растягиваются на её место. */
(() => {
'use strict';
if (window.__setupUpHidden) return;
window.__setupUpHidden = true;
const st = document.createElement('style');
st.id = 'setup-up-hidden-css';
st.textContent = 'html body #nav .setup-wordnav>[data-setup-destination="up"]{display:none!important}html body #nav .setup-up-trigger{display:none!important}';
document.head.appendChild(st);
const fix = () => {
  document.querySelectorAll('#setup-chat-page .sc-empty').forEach(e => {
    if (/в разделе Up/.test(e.textContent)) {
      const t = e.lastChild;
      if (t && t.nodeType === 3) t.textContent = 'Переписываться можно с друзьями. Когда появятся друзья, их чаты будут здесь.';
    }
  });
};
setInterval(fix, 700);
})();
