/* Set-Up i18n: partial translations loader. Loads i18n-tr-01.js, 02, ... until a file is missing. */
(() => {
'use strict';
if (window.__setupI18nPart) return;
const queue = [];
window.__setupI18nPart = (dict) => {
  const D = window.SetUpI18n && window.SetUpI18n.dictionary;
  if (!D) { queue.push(dict); return; }
  for (const [k, v] of Object.entries(dict)) D[k] = Object.assign(D[k] || {}, v);
  window.SetUpI18n.apply();
};
const flush = () => { if (window.SetUpI18n) queue.splice(0).forEach(window.__setupI18nPart); else setTimeout(flush, 50); };
let n = 1;
const next = () => {
  const s = document.createElement('script');
  s.src = 'i18n-tr-' + String(n).padStart(2, '0') + '.js';
  s.onload = () => { n++; next(); };
  s.onerror = () => { s.remove(); };
  document.head.appendChild(s);
};
flush();
next();
})();
