/* Up: тап по другу открывает чат, поле ввода внизу, меню плюс в чате. */
(() => {
'use strict';
if (window.__setupUpChatUi) return;
window.__setupUpChatUi = true;
const css = document.createElement('style');
css.id = 'setup-up-chat-css';
css.textContent = ['#ff-sheet{top:calc(var(--ff-top,0px) + 20px)!important;left:12px!important;right:12px!important;bottom:calc(var(--ff-bottom,0px) + 12px)!important;width:auto!important;border-radius:22px!important}',
  '#ff-sheet .fd-sw .fd-go{display:none!important}',
  '#ff-sheet .fd-sw .fd-cb{position:static;width:auto;height:auto;min-width:0;padding:0;border:0;background:none;pointer-events:none}',
  '#ff-sheet .fd-sw .fd-cb svg{display:none}',
  '#ff-sheet .fd-sw .fd-cb .fd-u{position:static;margin:0}',
  '#ff-sheet .fd-sw .fd-fc{cursor:pointer}',
  '#ff-sheet:has(#fd-msgs) .fp-bar{display:none!important}',
  '#ff-sheet:has(#fd-msgs) .fp-body{display:flex;flex-direction:column;overflow:hidden;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 34px)}',
  '#ff-sheet:has(#fd-msgs) .fd-msgs{flex:1 1 auto;height:auto;min-height:0;margin-bottom:8px}',
  '#ff-sheet .fd-comp{flex:none}',
  '#ff-sheet .up-plus{flex:none;width:44px;height:44px;border-radius:50%;border:1.5px solid rgba(198,248,92,.6);background:rgba(198,248,92,.1);color:#c6f85c;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}',
  '#ff-sheet .up-plus svg{width:22px;height:22px}',
  '#up-plus-pop{position:absolute;right:16px;z-index:5;width:min(280px,calc(100% - 32px));box-sizing:border-box;padding:12px;border-radius:20px;background:#0d2620;border:1px solid rgba(178,232,207,.25);box-shadow:0 18px 40px rgba(0,0,0,.6);color:#eef7f2;font:14px system-ui,sans-serif}',
  '#up-plus-pop .up-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
  '#up-plus-pop button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:64px;border-radius:14px;border:1px solid rgba(178,232,207,.25);background:rgba(255,255,255,.05);color:#eef7f2;font:700 12.5px system-ui,sans-serif;cursor:pointer;flex-direction:column}',
  '#up-plus-pop button svg{width:24px;height:24px;color:#c6f85c}',
  '#up-plus-pop .up-acc{width:100%;flex-direction:row;min-height:46px;margin-top:8px;background:#c6f85c;color:#0a1914;border:0}',
  '#up-plus-pop .up-acc[disabled]{opacity:.45}'
].join('');
document.head.append(css);
const svg = p => "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'>" + p + '</svg>';
const PLUS = svg("<path d='M12 5v14M5 12h14'/>");
const PHOTO = svg("<rect x='3' y='5' width='18' height='14' rx='3'/><circle cx='9' cy='10' r='1.6'/><path d='M4 17l5-5 4 4 3-3 4 4'/>");
const VIDEO = svg("<rect x='3' y='6' width='13' height='12' rx='3'/><path d='M16 10l5-3v10l-5-3z'/>");
const say = m => { try { toast(m); } catch (e) {} };
const enterIds = {};
let tStart = 0, tx = 0, ty = 0, moved = false, lastEnd = 0, lastTap = true, pop = null;
document.addEventListener('touchstart', e => { const t = e.touches[0]; tStart = Date.now(); tx = t.clientX; ty = t.clientY; moved = false; }, {passive: true, capture: true});
document.addEventListener('touchmove', e => { const t = e.touches[0]; if (Math.abs(t.clientX - tx) > 10 || Math.abs(t.clientY - ty) > 10) moved = true; }, {passive: true, capture: true});
document.addEventListener('touchend', () => { lastEnd = Date.now(); lastTap = !moved && Date.now() - tStart < 400; }, {passive: true, capture: true});
const closePop = () => { if (pop) { pop.remove(); pop = null; } };
const openPop = () => {
  const d = document.getElementById('ff-sheet');
  const comp = d && d.querySelector('.fd-comp');
  if (!d || !comp) return;
  closePop();
  const h = d.querySelector('.fp-head h3');
  const name = h ? h.textContent.trim().replace(/^@/, '').replace(/[<>&]/g, '') : '';
  pop = document.createElement('div');
  pop.id = 'up-plus-pop';
  pop.innerHTML = "<div class='up-row'><button type='button' data-upp='photo'>" + PHOTO + 'Фото</button>' + "<button type='button' data-upp='video'>" + VIDEO + 'Видео</button></div>' +
    "<button type='button' class='up-acc' data-upp='acc'" + (enterIds[name.toLowerCase()] ? '' : ' disabled') + '>Посмотреть аккаунт @' + name + '</button>';
  d.append(pop);
  const dr = d.getBoundingClientRect(), cr = comp.getBoundingClientRect();
  pop.style.bottom = Math.max(8, dr.bottom - cr.top + 8) + 'px';
  pop.dataset.name = name.toLowerCase();
};
const pickFile = kind => {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = kind === 'photo' ? 'image/*' : 'video/*';
  inp.onchange = () => { if (inp.files && inp.files.length) say('Отправка фото и видео в чате пока не поддерживается сервером'); };
  inp.click();
};
document.addEventListener('click', e => {
  const t = e.target;
  if (!t || !t.closest) return;
  if (t.closest('.fd-cb')) return;
  if (t.closest('#ff-sheet .up-plus')) { e.preventDefault(); e.stopPropagation(); if (pop) closePop(); else openPop(); return; }
  const pa = t.closest('#up-plus-pop [data-upp]');
  if (pa) {
    e.preventDefault(); e.stopPropagation();
    const a = pa.dataset.upp;
    if (a === 'photo' || a === 'video') { closePop(); pickFile(a); }
    else if (a === 'acc') {
      const id = enterIds[pop ? pop.dataset.name : ''];
      closePop();
      const d = document.getElementById('ff-sheet');
      if (id && d) { const b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.setAttribute('data-fd', id); d.append(b); b.click(); setTimeout(() => b.remove(), 0); }
    }
    return;
  }
  if (pop && !t.closest('#up-plus-pop')) closePop();
  const fc = t.closest('#ff-sheet .fd-sw .fd-fc');
  if (!fc || t.closest('.fd-swb')) return;
  if (Date.now() - lastEnd < 700 && !lastTap) return;
  const sw = fc.closest('.fd-sw');
  if (sw.classList.contains('sw-open')) return;
  const cb = fc.querySelector('.fd-cb[data-fd]');
  if (!cb) return;
  const go = fc.querySelector('.fd-go[data-fd]');
  const login = decodeURIComponent((cb.getAttribute('data-fd') || '').slice(5)).toLowerCase();
  const gd = go ? go.getAttribute('data-fd') : '';
  if (gd.indexOf('enter:') === 0 && !go.disabled) enterIds[login] = gd; else delete enterIds[login];
  e.preventDefault(); e.stopPropagation();
  cb.click();
}, true);
let qc = false;
const enhance = () => {
  qc = false;
  const d = document.getElementById('ff-sheet');
  const cin = d && document.getElementById('fd-cin');
  if (!cin) { closePop(); return; }
  const x = d.querySelector('.fp-x');
  if (x && x.getAttribute('data-fd') !== 'cback') x.setAttribute('data-fd', 'cback');
  const comp = d.querySelector('.fd-comp');
  if (comp && !comp.querySelector('.up-plus')) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'up-plus';
    b.setAttribute('aria-label', 'Вложения');
    b.innerHTML = PLUS;
    comp.append(b);
  }
};
const schedChat = () => { if (!qc) { qc = true; requestAnimationFrame(enhance); } };
new MutationObserver(schedChat).observe(document.documentElement, {childList: true, subtree: true});
})();

/* Up: вход гостя прямо в окне Up. Форма входа из «Мои данные» (#ac-top form) нужна обработчику входа в account.js,
   но существует только на странице «Мои данные». Если её нет, добавляем скрытую форму-заглушку перед отправкой. */
(() => {
'use strict';
if (window.__setupUpGuestLogin) return;
window.__setupUpGuestLogin = true;
const ensure = () => {
  if (document.querySelector('#ac-top form')) return;
  const s = document.createElement('section');
  s.id = 'ac-top';
  s.hidden = true;
  s.innerHTML = '<form data-mode="login"><input name="l"><input name="p" type="password"><p class="ac-err"></p><button type="button" data-go></button></form>';
  document.body.append(s);
  setTimeout(() => { if (s.isConnected && !document.querySelector('#app #ac-top')) s.remove(); }, 60000);
};
const pre = e => {
  const t = e.target;
  if (!t || !t.closest) return;
  if (e.type === 'click' ? t.closest('#ff-sheet [data-up="submit"]') : (e.key === 'Enter' && (t.id === 'up-l' || t.id === 'up-p'))) ensure();
};
document.addEventListener('click', pre, true);
document.addEventListener('keydown', pre, true);
})();
