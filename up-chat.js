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
  '#up-plus-pop .up-acc{width:100%;flex-direction:row;min-height:46px;margin-top:8px;background:#c6f85c;color:#0a1914;border:0;overflow-wrap:anywhere}',
  '#up-toast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);transform:translateX(-50%);z-index:2147483600;max-width:min(92vw,420px);box-sizing:border-box;padding:11px 16px;border-radius:14px;background:#0d2620;border:1px solid rgba(198,248,92,.55);color:#eef7f2;font:600 14px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 12px 32px rgba(0,0,0,.55);pointer-events:none}'
].join('');
document.head.append(css);
const svg = p => "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'>" + p + '</svg>';
const PLUS = svg("<path d='M12 5v14M5 12h14'/>");
const PHOTO = svg("<rect x='3' y='5' width='18' height='14' rx='3'/><circle cx='9' cy='10' r='1.6'/><path d='M4 17l5-5 4 4 3-3 4 4'/>");
const VIDEO = svg("<rect x='3' y='6' width='13' height='12' rx='3'/><path d='M16 10l5-3v10l-5-3z'/>");
let toastEl = null, toastTm = 0;
const banner = (m, ms) => {
  if (!toastEl || !toastEl.isConnected) { toastEl = document.createElement('div'); toastEl.id = 'up-toast'; toastEl.setAttribute('role', 'status'); document.body.append(toastEl); }
  toastEl.textContent = String(m == null ? '' : m);
  toastEl.style.display = 'block';
  clearTimeout(toastTm);
  toastTm = setTimeout(() => { if (toastEl) toastEl.style.display = 'none'; }, typeof ms === 'number' && ms > 0 ? ms : 4000);
};
try { if (typeof window.toast === 'function') window.toast = banner; } catch (e) {}
const say = m => banner(m);
let curName = '';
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
  let name = curName;
  if (!name) {
    const h = d.querySelector('.fp-head h3');
    const t = h ? h.textContent.trim().replace(/^@/, '').replace(/[<>&]/g, '') : '';
    if (t && !/^чат$/i.test(t)) name = t;
  }
  name = name.replace(/[<>&"']/g, '');
  pop = document.createElement('div');
  pop.id = 'up-plus-pop';
  pop.innerHTML = "<div class='up-row'><button type='button' data-upp='photo'>" + PHOTO + 'Фото</button>' + "<button type='button' data-upp='video'>" + VIDEO + 'Видео</button></div>' +
    "<button type='button' class='up-acc' data-upp='acc'>Посмотреть аккаунт" + (name ? ' @' + name : '') + '</button>';
  d.append(pop);
  const dr = d.getBoundingClientRect(), cr = comp.getBoundingClientRect();
  pop.style.bottom = Math.max(8, dr.bottom - cr.top + 8) + 'px';
  pop.dataset.name = name;
};
const pickFile = kind => {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = kind === 'photo' ? 'image/*' : 'video/*';
  inp.onchange = () => { if (inp.files && inp.files.length) say('Отправка фото и видео в чате пока не поддерживается сервером'); };
  inp.click();
};
const openAccount = nm => {
  const d = document.getElementById('ff-sheet');
  if (!nm || !d) { say('Не удалось определить пользователя'); return; }
  say('Открываю аккаунт @' + nm + '…', 6000);
  const back = document.getElementById('fd-cin') ? d.querySelector('.fp-x') : null;
  if (back) back.click();
  const t0 = Date.now();
  const tryEnter = () => {
    const sw = Array.from(d.querySelectorAll('.fd-sw')).find(s => String(s.getAttribute('data-login') || '').toLowerCase() === nm.toLowerCase());
    const go = sw && sw.querySelector('.fd-go[data-fd^="enter:"]');
    if (go) {
      if (go.disabled) { say('Доступ к аккаунту @' + nm + ' сейчас недоступен'); return; }
      go.click();
      setTimeout(() => {
        if (!document.getElementById('fd-bar') && document.getElementById('fd-list')) say('Сессия не открылась: сервер не ответил или доступ ограничен. Попробуйте ещё раз', 6000);
      }, 8000);
      return;
    }
    if (Date.now() - t0 > 6000) { say('@' + nm + ' не открыл вам доступ к аккаунту, либо список ещё не загрузился'); return; }
    setTimeout(tryEnter, 150);
  };
  setTimeout(tryEnter, back ? 250 : 0);
};
document.addEventListener('click', e => {
  const t = e.target;
  if (!t || !t.closest) return;
  if (t.closest('.fd-cb') || t.closest('.fd-go')) return;
  if (t.closest('#ff-sheet .up-plus')) { e.preventDefault(); e.stopPropagation(); if (pop) closePop(); else openPop(); return; }
  const pa = t.closest('#up-plus-pop [data-upp]');
  if (pa) {
    e.preventDefault(); e.stopPropagation();
    const a = pa.dataset.upp;
    if (a === 'photo' || a === 'video') { closePop(); pickFile(a); }
    else if (a === 'acc') {
      const nm = pop ? pop.dataset.name : '';
      closePop();
      openAccount(nm);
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
  const login = decodeURIComponent((cb.getAttribute('data-fd') || '').slice(5));
  curName = login;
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

/* Up: в строке друга только аватар и имя, справа — онлайн/офлайн и время последнего визита.
   Клиент шлёт /api/presence/ping раз в 30 секунд, список присутствия берётся из /api/presence/friends. */
(() => {
'use strict';
if (window.__setupUpPresence) return;
window.__setupUpPresence = true;
const API = 'https://food-pro-api.onrender.com';
const authNow = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
const st = document.createElement('style');
st.id = 'setup-up-presence-css';
st.textContent = '#ff-sheet .fd-sw .fd-fn small{display:none!important}.up-pres{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:2px;font:600 11.5px/1.2 system-ui,sans-serif;color:#98b5aa;white-space:nowrap;text-align:right}.up-pres i{display:inline-block;width:9px;height:9px;margin-right:5px;border-radius:50%;background:#6b7f77}.up-pres.on{color:#c6f85c}.up-pres.on i{background:#c6f85c;box-shadow:0 0 8px rgba(198,248,92,.7)}.up-pres small{display:block;font-weight:500;font-size:10.5px;color:#7f9b90}';
document.head.append(st);
let P = {}, skew = 0, lastLoad = 0, q = false;
const fmt = ts => {
  const d = new Date(ts * 1000), n = new Date();
  const hm = d.toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'});
  const sod = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((sod(n) - sod(d)) / 86400000);
  if (diff <= 0) return 'сегодня в ' + hm;
  if (diff === 1) return 'вчера в ' + hm;
  return d.toLocaleDateString('ru-RU', {day: 'numeric', month: 'short'}) + ' в ' + hm;
};
const paint = () => {
  document.querySelectorAll('#ff-sheet .fd-sw').forEach(sw => {
    const login = sw.getAttribute('data-login');
    const fb = sw.querySelector('.fd-fb');
    if (!login || !fb) return;
    const ts = P[login.toLowerCase()];
    const on = !!ts && Date.now() / 1000 + skew - ts < 75;
    const h = on ? '<span><i></i>онлайн</span>' : '<span><i></i>офлайн</span><small>' + (ts ? 'был(а) ' + fmt(ts) : 'был(а) давно') + '</small>';
    let el = fb.querySelector('.up-pres');
    if (!el) { el = document.createElement('span'); el.className = 'up-pres'; fb.prepend(el); }
    const cls = 'up-pres' + (on ? ' on' : '');
    if (el.className !== cls) el.className = cls;
    if (el.innerHTML !== h) el.innerHTML = h;
  });
};
const load = async () => {
  lastLoad = Date.now();
  const a = authNow();
  if (!a || !document.getElementById('fd-list')) return;
  try {
    const r = await fetch(API + '/api/presence/friends', {headers: {Authorization: 'Bearer ' + a.token}});
    if (!r.ok) return;
    const j = await r.json();
    P = j.users || {};
    skew = (j.now || 0) - Date.now() / 1000;
    paint();
  } catch (e) {}
};
const ping = async () => {
  const a = authNow();
  if (!a || document.hidden) return;
  try { await fetch(API + '/api/presence/ping', {method: 'POST', headers: {Authorization: 'Bearer ' + a.token, 'Content-Type': 'application/json'}, body: '{}'}); } catch (e) {}
};
const run = () => {
  q = false;
  paint();
  if (document.getElementById('fd-list') && Date.now() - lastLoad > 15000) load();
};
const sched = () => { if (!q) { q = true; requestAnimationFrame(run); } };
new MutationObserver(sched).observe(document.documentElement, {childList: true, subtree: true});
setInterval(ping, 30000);
setInterval(() => { if (!document.hidden) load(); }, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { ping(); load(); } });
setTimeout(ping, 1500);
})();

/* Up: вверху окна — мой аватар и логин, нажатие открывает «Мои данные». Шар и выемка меню не двигаются и остаются на Up. */
(() => {
'use strict';
if (window.__setupUpMe) return;
window.__setupUpMe = true;
const authNow = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const st = document.createElement('style');
st.id = 'setup-up-me-css';
st.textContent = '#ff-sheet .up-me{flex:none;display:flex;align-items:center;gap:10px;padding:12px 16px 2px;cursor:pointer;-webkit-tap-highlight-color:transparent}#ff-sheet .up-me-av{flex:none;width:40px;height:40px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#123229;color:#c6f85c;font:800 17px system-ui,sans-serif;border:1px solid rgba(178,232,207,.3);box-sizing:border-box}#ff-sheet .up-me-av img{width:100%;height:100%;object-fit:cover;display:block}#ff-sheet .up-me-av .av{width:40px!important;height:40px!important;border:0!important;box-shadow:none!important}#ff-sheet .up-me b{min-width:0;font:800 17px/1.2 system-ui,sans-serif;color:#eef7f2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
document.head.append(st);
const avatar = login => {
  let v = '';
  try { v = localStorage.getItem('setup_avatar') || ''; } catch (e) {}
  if (/^data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]+$/.test(v)) return '<img src="' + v + '" alt="">';
  if (/^p:\d{1,3}$/.test(v)) { try { if (window.setupAvatar && window.setupAvatar.html) return window.setupAvatar.html(40, v); } catch (e) {} }
  return esc(String(login || '?').slice(0, 1).toUpperCase());
};
let keepUp = false, keepTm = 0, watchIv = 0;
window.addEventListener('close', e => { if (keepUp && e.target && e.target.id === 'ff-sheet') e.stopImmediatePropagation(); }, true);
const nativeProfile = () => document.querySelector('#nav button.setup-native-nav-item[data-setup-nav-kind="questionnaire"]');
const findBtn = () => Array.from(document.querySelectorAll('#nav button')).find(x => x.dataset.setupNavKind === 'questionnaire' || (x.dataset.setupDestination !== 'up' && /данн|цел|анкет/i.test(x.textContent.replace(/\s+/g, ' '))));
const upBtnNow = () => document.querySelector('#nav .setup-wordnav > [data-setup-destination="up"]');
const upOk = () => {
  const bar = document.querySelector('#nav .setup-wordnav');
  if (!bar) return false;
  const b = bar.querySelector(':scope > [data-setup-destination="up"]');
  const layer = bar.querySelector('.setup-sphere-layer.is-on[data-sphere="up"]');
  const p = bar.querySelector('.setup-dock-svg path');
  return !!(b && b.classList.contains('on') && layer && p && p.getAttribute('d'));
};
let reasserting = false;
const reassertUp = () => {
  const btn = upBtnNow();
  if (!btn || reasserting) return;
  reasserting = true;
  const d = document.getElementById('ff-sheet');
  const FF = window.FoodFriends;
  const orig = FF && FF.open;
  let fake = false;
  try { if (FF) FF.open = () => {}; } catch (e) {}
  if (d) { try { Object.defineProperty(d, 'open', {configurable: true, get: () => true}); fake = true; } catch (e) {} }
  btn.click();
  try { if (FF && orig) FF.open = orig; } catch (e) {}
  setTimeout(() => {
    if (fake) { try { delete d.open; } catch (e) {} }
    reasserting = false;
  }, 1800);
};
const nudge = () => { try { window.dispatchEvent(new Event('resize')); } catch (e) {} };
const goProfile = () => {
  const d = document.getElementById('ff-sheet');
  const nb = nativeProfile() || findBtn();
  if (!nb) return;
  keepUp = true;
  clearTimeout(keepTm);
  keepTm = setTimeout(() => { keepUp = false; }, 2500);
  if (d && d.open) { try { d.close(); } catch (e) {} }
  nb.click();
  window.scrollTo(0, 0);
  clearInterval(watchIv);
  let n = 0;
  watchIv = setInterval(() => {
    n++;
    if (n > 12) { clearInterval(watchIv); return; }
    if (n >= 2 && !reasserting && !upOk()) reassertUp();
  }, 350);
};
document.addEventListener('click', e => {
  if (e.target && e.target.closest && e.target.closest('#ff-sheet .up-me')) { e.preventDefault(); e.stopPropagation(); goProfile(); }
}, true);
document.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('#nav .setup-wordnav > [data-setup-destination="up"]');
  if (!b || reasserting) return;
  [60, 250, 700, 1500].forEach(ms => setTimeout(() => {
    if (reasserting) return;
    if (!upOk()) nudge();
  }, ms));
}, true);
setInterval(() => {
  const b = upBtnNow();
  if (b && b.classList.contains('on') && !upOk() && !reasserting) nudge();
}, 600);
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('up-me')) { e.preventDefault(); goProfile(); }
});
let q = false;
const sync = () => {
  q = false;
  const d = document.getElementById('ff-sheet');
  const a = authNow();
  let bar = d ? d.querySelector('.up-me') : null;
  const list = !!(d && d.open && a && document.getElementById('fd-list') && !document.getElementById('fd-cin'));
  if (!list) { if (bar) bar.remove(); return; }
  const head = d.querySelector('.fp-head');
  if (!head || head.parentNode !== d) return;
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'up-me';
    bar.setAttribute('role', 'button');
    bar.tabIndex = 0;
    bar.setAttribute('aria-label', 'Мои данные');
    d.insertBefore(bar, head);
  }
  const h = '<span class="up-me-av">' + avatar(a.login) + '</span><b>@' + esc(a.login) + '</b>';
  if (bar.innerHTML !== h) bar.innerHTML = h;
};
const sched = () => { if (!q) { q = true; requestAnimationFrame(sync); } };
new MutationObserver(sched).observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['open']});
sched();
})();

/* Up: при открытии окна поля ввода не получают фокус сами: клавиатура открывается только после нажатия пользователя на поле. */
(() => {
'use strict';
if (window.__setupUpNoAutoFocus) return;
window.__setupUpNoAutoFocus = true;
let lastPtr = 0;
const mark = e => { const t = e.target; if (t && t.closest && t.closest('#ff-sheet')) lastPtr = Date.now(); };
document.addEventListener('pointerdown', mark, true);
document.addEventListener('touchstart', mark, {passive: true, capture: true});
document.addEventListener('mousedown', mark, true);
document.addEventListener('focusin', e => {
  const a = e.target;
  if (!a || !a.closest || !/^(INPUT|TEXTAREA)$/.test(a.tagName) || !a.closest('#ff-sheet')) return;
  if (Date.now() - lastPtr < 1200) return;
  a.blur();
  setTimeout(() => { try { window.scrollTo(0, 0); } catch (x) {} }, 50);
}, true);
})();
