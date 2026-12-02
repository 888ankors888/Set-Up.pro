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
