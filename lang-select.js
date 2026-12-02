/* Выбор языка отключён (откат). Приложение только на русском. Вернуть: восстановить версию из истории (коммит 1bbb182). */
(() => {
'use strict';
const clean = () => { document.querySelectorAll('.up-lang').forEach(n => n.remove()); const s = document.getElementById('setup-lang-select-css'); if (s) s.remove(); };
try { localStorage.removeItem('setup_lang'); } catch (e) {}
document.documentElement.lang = 'ru';
clean();
})();
