/* Ряд с логином в «Мои данные»: кнопка «Совместный доступ» и кнопка «поделиться» (реферальная программа,
   открывается через food-referral.js по атрибуту data-fr="open"). Кнопка настроек (шестерёнка) удалена.
   Также подгружает food-friends.js (раздел «Совместный доступ», группы контактов и мини-чат).
   Здесь же: неяркий карандаш справа от @логина и кнопка «Добавить приложение на экран телефона» (меню логина и окно реферальной программы).
   Также: окно «Совместный доступ» (#ff-sheet) сразу при открытии на всю страницу: верх под шапкой (#fd-bar) или, если шапки нет, под верхней безопасной областью экрана (вырез/статус-бар), бока впритык к краям экрана,
   низ по верху нижнего меню с зазором 3 px (если открыта клавиатура — низ над клавиатурой). Крестик закрытия в правом верхнем углу скрыт: окно закрывается нажатием на пункт меню. Окно открывается как немодальное (show вместо showModal),
   поэтому меню лежит поверх окна и нажимается; страница под окном не прокручивается. При открытии окна поле поиска не получает фокус и клавиатура не открывается до первого нажатия пользователя в окне. */
(() => {
'use strict';
if (window.__foodRefUi) return;
window.__foodRefUi = true;
(() => {
  const sm = HTMLDialogElement.prototype.showModal;
  let t0 = 0, touched = false;
  const isField = a => !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName);
  HTMLDialogElement.prototype.showModal = function () {
    if (this.id === 'ff-sheet') {
      if (!this.open) {
        t0 = Date.now(); touched = false;
        this.show();
        const a = document.activeElement;
        if (isField(a) && this.contains(a)) a.blur();
      }
      return;
    }
    return sm.apply(this, arguments);
  };
  document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('#ff-sheet')) touched = true; }, true);
  document.addEventListener('focusin', e => {
    const a = e.target;
    if (!touched && Date.now() - t0 < 2000 && isField(a) && a.closest && a.closest('#ff-sheet')) a.blur();
  }, true);
})();
if (!document.getElementById('food-friends-js')) { const go = t => { if (document.getElementById('food-friends-js')) return; const s = document.createElement('script'); s.id = 'food-friends-js'; if (t) s.textContent = t; else s.src = 'food-friends.js?v=12'; document.head.appendChild(s); }; fetch('food-friends.js?v=12').then(r => r.ok ? r.text() : null).then(t => go(t ? t.replace(/(\}\})\s*\n\s*document\.head\.appendChild\(css\);/, '$1`;\ndocument.head.appendChild(css);') : null)).catch(() => go(null)); }
const TITLE = 'Реферальная программа';
const ACC_TITLE = 'Совместный доступ';
const SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
const ACC_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20v-1a6 6 0 0 1 12 0v1"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.2a5 5 0 0 1 4 4.8V20"/></svg>';
const PEN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
const HOME_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>';
const css = document.createElement('style');
css.id = 'food-referral-ui-style';
css.textContent = '.fa-acts{display:flex;gap:8px;flex:none}.fa-gear.fr-share svg,.fa-gear.fd-access svg{width:19px;height:19px}#fa-sheet [data-fr="open"]{display:none!important}.fa-pen{display:inline-block;width:15px;height:15px;margin-left:8px;vertical-align:middle;color:#98b5aa;opacity:.5;cursor:pointer;-webkit-tap-highlight-color:transparent}.fa-pen svg{display:block;width:100%;height:100%}#fa-sheet .fa-item svg.fh-ic,#fr-sheet .fr-b svg.fh-ic{width:20px;height:20px;flex:none}#fr-sheet .fr-b[data-fh]{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:8px}#fh-sheet .fh-steps{margin:0 0 8px;padding-left:20px;line-height:1.5;font-size:14.5px}#fh-sheet .fh-steps li{margin:0 0 6px}' +
  '#ff-sheet[open]{position:fixed!important;z-index:50!important;left:0!important;right:0!important;width:100%!important;max-width:100%!important;margin:0!important;height:auto!important;max-height:none!important;transform:none!important;animation:none!important;display:flex!important;flex-direction:column;box-sizing:border-box!important;border-left:0!important;border-right:0!important;border-radius:0!important}html:has(#ff-sheet[open]),html:has(#ff-sheet[open]) body{overflow:hidden!important;overscroll-behavior:none}' +
  '#ff-sheet .fp-x,#ff-sheet [data-fd="close"]{display:none!important}#ff-sheet .fp-head{padding-top:14px!important}';
document.head.appendChild(css);

/* Окно «Совместный доступ» сразу на всю страницу: верх под шапкой (или под верхней безопасной областью экрана), низ по верху меню (зазор 3 px) или над клавиатурой */
function fitFf() {
  const d = document.getElementById('ff-sheet');
  if (!d || !d.open) return;
  const vv = window.visualViewport;
  const ih = window.innerHeight;
  let top = 'env(safe-area-inset-top, 0px)';
  const hd = document.querySelector('#fd-bar,#fd-strip');
  if (hd) { const r = hd.getBoundingClientRect(); if (r.height > 0 && r.height < 200 && r.top <= 1) top = Math.round(r.bottom) + 'px'; }
  else {
    /* Закреплённая шапка с логотипом (.brand): верх окна строго под ней */
    const br = document.querySelector('.brand:not(.big), main > .setup-home');
    if (br) { const r = br.getBoundingClientRect(); if (r.height > 0 && r.height < 200 && r.top <= 1) top = Math.ceil(r.bottom) + 'px'; }
  }
  const kb = vv ? Math.max(0, ih - vv.height - vv.offsetTop) : 0;
  let bot = 0;
  if (kb > 100) bot = Math.round(kb);
  else {
    const dock = document.querySelector('#nav .setup-wordnav');
    if (dock) { const r = dock.getBoundingClientRect(); if (r.height > 0 && r.top > ih / 2) bot = Math.max(0, Math.round(ih - r.top) + 3); }
  }
  d.style.setProperty('top', top, 'important');
  d.style.setProperty('bottom', bot + 'px', 'important');
}
if (window.visualViewport) { window.visualViewport.addEventListener('resize', fitFf); window.visualViewport.addEventListener('scroll', fitFf); }
window.addEventListener('resize', fitFf);
document.addEventListener('focusin', () => { fitFf(); setTimeout(fitFf, 300); });
document.addEventListener('focusout', () => setTimeout(fitFf, 300));
/* Нажатие на любой пункт меню, кроме Up, закрывает окно «Совместный доступ» (оно немодальное, меню поверх него) */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#nav .setup-wordnav button');
  if (!b) return;
  const d = document.getElementById('ff-sheet');
  if (d && d.open && b.dataset.setupDestination !== 'up') d.close();
}, true);

/* Добавить приложение на экран телефона */
let dip = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); dip = e; });
window.addEventListener('appinstalled', () => { dip = null; });
const standalone = () => { try { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) { return false; } };
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = () => /android/i.test(navigator.userAgent);
let hs = null;
function helpSheet() {
  if (hs) return hs;
  const base = document.getElementById('food-plan-style');
  if (base && !document.getElementById('fh-sheet-style')) {
    const s = document.createElement('style');
    s.id = 'fh-sheet-style';
    s.textContent = base.textContent.replace(/#fp-sheet/g, '#fh-sheet');
    document.head.appendChild(s);
  }
  hs = document.createElement('dialog');
  hs.id = 'fh-sheet';
  document.body.appendChild(hs);
  hs.addEventListener('click', e => { if (e.target === hs || (e.target.closest && e.target.closest('[data-fh="close"]'))) hs.close(); });
  return hs;
}
function showHelp() {
  const d = helpSheet();
  let steps;
  if (isIOS()) steps = ['Откройте сайт в Safari.', 'Нажмите кнопку «Поделиться» (квадрат со стрелкой вверх) внизу экрана.', 'Выберите «На экран «Домой»».', 'Нажмите «Добавить».'];
  else if (isAndroid()) steps = ['Нажмите значок меню браузера (три точки) справа вверху.', 'Выберите «Добавить на главный экран» или «Установить приложение».', 'Подтвердите добавление.'];
  else steps = ['Нажмите значок установки в адресной строке браузера или откройте меню браузера.', 'Выберите «Установить» или «Добавить на главный экран».'];
  d.innerHTML = '<div class="fp-grab"></div><div class="fp-head"><div><div class="fp-eye">Set-Up</div><h3>Добавить приложение на экран телефона</h3></div><button type="button" class="fp-x" data-fh="close" aria-label="Закрыть">✕</button></div><div class="fp-body"><ol class="fh-steps">' + steps.map(s => '<li>' + s + '</li>').join('') + '</ol></div><div class="fp-bar"><button type="button" class="fp-btn" data-fh="close">Понятно</button></div>';
  if (!d.open) d.showModal();
}
function addHome() {
  ['fa-sheet', 'fr-sheet'].forEach(id => { const d = document.getElementById(id); if (d && d.open) d.close(); });
  if (dip) {
    const p = dip;
    dip = null;
    try { p.prompt(); return; } catch (e) {}
  }
  showHelp();
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-fh="add"]');
  if (!b) return;
  e.preventDefault();
  addHome();
});

function patch() {
  fitFf();
  const top = document.querySelector('#fa-box .fa-top');
  if (top) {
    const who = top.querySelector('.fa-who');
    if (who && !who.querySelector('.fa-pen')) {
      const pen = document.createElement('span');
      pen.className = 'fa-pen'; pen.dataset.fa = 'menu';
      pen.setAttribute('role', 'button'); pen.tabIndex = 0;
      pen.setAttribute('aria-label', 'Изменить аккаунт'); pen.title = 'Изменить аккаунт';
      pen.innerHTML = PEN_SVG;
      who.appendChild(pen);
    }
    let w = top.querySelector('.fa-acts');
    if (!w) { w = document.createElement('div'); w.className = 'fa-acts'; top.appendChild(w); }
    let share = w.querySelector('.fr-share');
    if (!share) {
      share = document.createElement('button');
      share.type = 'button'; share.className = 'fa-gear fr-share'; share.dataset.fr = 'open';
      share.setAttribute('aria-label', TITLE); share.title = TITLE; share.innerHTML = SVG;
      w.appendChild(share);
    } else if (share.innerHTML !== SVG) share.innerHTML = SVG;
    if (!w.querySelector('.fd-access')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fa-gear fd-access'; b.dataset.fd = 'open';
      b.setAttribute('aria-label', ACC_TITLE); b.title = ACC_TITLE; b.innerHTML = ACC_SVG;
      w.insertBefore(b, share);
    }
  }
  const h = document.querySelector('#fr-sheet .fp-head h3');
  if (h && h.textContent !== 'Приглашайте друзей') h.textContent = 'Приглашайте друзей';
  if (!standalone()) {
    const m = document.getElementById('fa-sheet');
    if (m && m.open && m.querySelector('[data-fa="settings"]') && !m.querySelector('[data-fh="add"]')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fa-item'; b.dataset.fh = 'add';
      b.innerHTML = HOME_SVG.replace('<svg ', '<svg class="fh-ic" ') + 'Добавить приложение на экран телефона';
      const out = m.querySelector('[data-fa="signout"]');
      if (out) out.before(b); else { const body = m.querySelector('.fp-body'); if (body) body.appendChild(b); }
    }
    const r = document.getElementById('fr-sheet');
    if (r && r.open) {
      const g = r.querySelector('.fr-grid');
      if (g && !g.querySelector('[data-fh="add"]')) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'fr-b'; b.dataset.fh = 'add';
        b.innerHTML = HOME_SVG.replace('<svg ', '<svg class="fh-ic" ') + 'Добавить приложение на экран телефона';
        g.appendChild(b);
      }
    }
  }
}
let raf = 0;
const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { patch(); } catch (e) {} }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
setInterval(sched, 1500);
sched();
})();
