/* Set-Up · i18n. Приложение только на русском: переводов и переключения языка нет.
   Заглушка сохраняет прежний интерфейс window.SetUpI18n, чтобы остальной код не ломался.
   Старый словарь (en, es, zh, hi, ar, pt, fr, de, ja) лежит в истории, коммит 835e5f2. */
(() => {
'use strict';
if (window.__setupI18nV2) return;
window.__setupI18nV2 = true;
try { localStorage.removeItem('setup_lang'); } catch (e) {}
document.documentElement.lang = 'ru';
document.documentElement.dir = 'ltr';
window.SetUpI18n = {
  apply() {},
  setLanguage(lang) { return lang === 'ru'; },
  t(key, vars) {
    let value = String(key == null ? '' : key);
    if (vars) for (const [name, replacement] of Object.entries(vars)) value = value.replaceAll(name, String(replacement));
    return value;
  },
  languages: ['ru'],
  dictionary: {}
};
})();
