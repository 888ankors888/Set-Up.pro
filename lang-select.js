/* Мои данные, блок «О вас»: выбор языка приложения под полем «Город». */
(() => {
'use strict';
if (window.__setupLangSelect) return;
window.__setupLangSelect = true;
if (!window.SetUpI18n && !document.querySelector('script[data-setup-i18n]')) {
  const sc = document.createElement('script');
  sc.src = 'i18n.js?v=3';
  sc.dataset.setupI18n = '1';
  sc.onload = () => window.dispatchEvent(new CustomEvent('setup-lang'));
  document.head.append(sc);
}
const KEY = 'setup_lang';
const LANGS = [
  ['ru', 'Русский'], ['en', 'Английский (English)']
];
const get = () => { try { const v = localStorage.getItem(KEY); return LANGS.some(l => l[0] === v) ? v : 'ru'; } catch (e) { return 'ru'; } };
const css = document.createElement('style');
css.id = 'setup-lang-select-css';
css.textContent = '.up-lang{margin:12px 0}.up-lang label{display:block;margin:0 0 6px}.up-lang select{width:100%;box-sizing:border-box}';
document.head.append(css);
const findCity = about => {
  const sel = 'input[id*=city i],input[name*=city i],input[id*=town i],input[placeholder*=Город i],input[aria-label*=Город i]';
  let el = about.querySelector(sel);
  if (el) return el;
  for (const l of about.querySelectorAll('label')) {
    if (!/^\s*Город/i.test(l.textContent)) continue;
    el = (l.htmlFor && document.getElementById(l.htmlFor)) || l.querySelector('input,select') || (l.nextElementSibling && l.nextElementSibling.matches('input,select') ? l.nextElementSibling : null);
    if (el) return el;
  }
  return null;
};
let q = false;
const sync = () => {
  q = false;
  const about = document.getElementById('goals-questionnaire-about');
  if (!about) return;
  const city = findCity(about);
  if (!city) return;
  let box = about.querySelector('.up-lang');
  const anchor = city.closest('.row') || city.closest('label') || city.parentElement;
  if (box) { if (box.previousElementSibling !== anchor) anchor.after(box); return; }
  box = document.createElement('div');
  box.className = 'up-lang';
  const lab = document.createElement('label');
  lab.htmlFor = 'up-lang-sel';
  lab.textContent = 'Язык приложения';
  const sel = document.createElement('select');
  sel.id = 'up-lang-sel';
  sel.setAttribute('aria-label', 'Язык приложения');
  for (const [code, name] of LANGS) { const o = document.createElement('option'); o.value = code; o.textContent = name; sel.append(o); }
  sel.value = get();
  sel.addEventListener('change', () => {
    try { localStorage.setItem(KEY, sel.value); } catch (e) {}
    document.documentElement.lang = sel.value;
    window.dispatchEvent(new CustomEvent('setup-lang', { detail: sel.value }));
    try { toast('Язык сохранён'); } catch (e) {}
  });
  box.append(lab, sel);
  anchor.after(box);
};
const sched = () => { if (!q) { q = true; requestAnimationFrame(sync); } };
new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true });
document.documentElement.lang = get();
sync();
})();
