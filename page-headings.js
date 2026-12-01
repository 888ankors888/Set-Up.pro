/* Compact neon page headers for Sport, Eat and Habits: no big slogan, with a section icon. */
(() => {
'use strict';
if (window.setupPageHeadings) return;
window.setupPageHeadings = true;
const ic = d => "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23071108' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'>" + d + "</svg>\")";
const ICONS = {
  sport: ic("<path d='M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11'/>"),
  eat: ic("<path d='M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10'/>"),
  habit: ic("<circle cx='12' cy='12' r='9'/><path d='m8 12.5 2.8 2.8L16 9.5'/>")
};
const css = `
html:root:root:root:root body :is(.setup-page-heading,[data-setup-section-header],[data-setup-sport-header]) h1{display:none!important}
html:root:root:root:root:root:root body :is(.setup-page-heading,[data-setup-section-header],[data-setup-sport-header]):has(.eyebrow[data-ph]){position:absolute!important;height:0!important;width:0!important;margin:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}
html:root:root:root:root:root:root:root:root body:has(#nav) time.setup-header-date,html:root:root:root:root:root:root:root:root body time.setup-header-date{display:none!important;width:0!important;margin:0!important}
html:root:root:root:root:root:root body .setup-header-cap{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:8px;margin:0 6px}
html:root:root:root:root:root:root body .setup-header-cap:empty{display:none}
html:root:root:root:root:root:root body .setup-header-cap::before,html:root:root:root:root:root:root body .setup-header-cap::after{content:none}
html:root:root:root:root:root:root body .setup-header-cap::before{background:linear-gradient(270deg,rgba(184,255,44,.55),rgba(56,232,255,.18) 60%,transparent)}
html:root:root:root:root:root:root body .setup-header-cap::after{background:linear-gradient(90deg,rgba(184,255,44,.55),rgba(56,232,255,.18) 60%,transparent)}
html:root:root:root:root:root:root body .setup-header-cap .eyebrow[data-ph]{flex:1 1 auto;min-width:0;justify-content:center;font-style:normal!important;font-size:10px!important;letter-spacing:.08em;gap:6px;padding:4px 10px 4px 4px;overflow:hidden;text-overflow:ellipsis}
html:root:root:root:root:root:root body .setup-header-cap .eyebrow[data-ph=sport]{border-color:rgba(56,232,255,.45);background:linear-gradient(100deg,rgba(56,232,255,.18),rgba(56,232,255,.04));box-shadow:0 0 18px rgba(56,232,255,.22),inset 0 0 14px rgba(56,232,255,.07);color:#7df0ff!important;text-shadow:0 0 12px rgba(56,232,255,.55)}
html:root:root:root:root:root:root body .setup-header-cap .eyebrow[data-ph=sport]::before{background-color:#38e8ff;box-shadow:0 0 14px rgba(56,232,255,.7)}
html:root:root:root:root:root:root body .setup-header-cap .eyebrow[data-ph=habit]{border-color:rgba(187,107,217,.5);background:linear-gradient(100deg,rgba(187,107,217,.2),rgba(187,107,217,.05));box-shadow:0 0 18px rgba(187,107,217,.25),inset 0 0 14px rgba(187,107,217,.08);color:#dca0f0!important;text-shadow:0 0 12px rgba(187,107,217,.6)}
html:root:root:root:root:root:root body .setup-header-cap .eyebrow[data-ph=habit]::before{background-color:#bb6bd9;box-shadow:0 0 14px rgba(187,107,217,.7)}
html:root:root:root:root:root:root body .setup-header-cap .eyebrow[data-ph=up]{border-color:rgba(255,138,42,.5);background:linear-gradient(100deg,rgba(255,138,42,.2),rgba(255,138,42,.05));box-shadow:0 0 18px rgba(255,138,42,.3),inset 0 0 14px rgba(255,138,42,.08);color:#ffb27a!important;text-shadow:0 0 12px rgba(255,138,42,.65);font-size:9px!important;letter-spacing:.03em}
html:root:root:root:root:root:root body .setup-header-cap .eyebrow[data-ph]::before{width:20px;height:20px;background-size:12px}
html:root:root:root:root body :is(.setup-page-heading,[data-setup-section-header],[data-setup-sport-header]){display:flex!important;align-items:center;gap:12px;margin:-16px 0 14px!important;padding:0!important}
html:root:root:root:root body :is(.setup-page-heading,[data-setup-section-header],[data-setup-sport-header])>div:not(.eyebrow){display:contents}
html:root:root:root:root body .eyebrow[data-ph]{position:relative;display:inline-flex!important;align-items:center;gap:10px;flex:none;margin:0!important;padding:6px 16px 6px 7px;border-radius:999px;border:1px solid rgba(184,255,44,.38);background:linear-gradient(100deg,rgba(184,255,44,.16),rgba(56,232,255,.05) 70%,rgba(184,255,44,.02));box-shadow:0 0 20px rgba(184,255,44,.2),inset 0 0 14px rgba(184,255,44,.07);color:#d6ff6e!important;font-size:12px!important;font-weight:800;letter-spacing:.16em;text-transform:uppercase;text-shadow:0 0 12px rgba(184,255,44,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);white-space:nowrap}
.eyebrow[data-ph]::before{content:"";flex:none;width:26px;height:26px;border-radius:50%;background-color:#c8f560;background-repeat:no-repeat;background-position:center;background-size:15px;box-shadow:0 0 14px rgba(184,255,44,.7)}
.eyebrow[data-ph=sport]::before{background-image:${ICONS.sport}}
.eyebrow[data-ph=eat]::before{background-image:${ICONS.eat}}
.eyebrow[data-ph=habit]::before{background-image:${ICONS.habit}}
.eyebrow[data-ph]::after{content:"";position:absolute;right:-6px;top:50%;width:7px;height:7px;margin-top:-3.5px;border-radius:50%;background:#b8ff2c;box-shadow:0 0 10px #b8ff2c;animation:phpulse 2.6s ease-in-out infinite;display:none}
:is(.setup-page-heading,[data-setup-section-header],[data-setup-sport-header]):has(>.eyebrow[data-ph])::before{content:"";flex:1;min-width:20px;height:1px;background:linear-gradient(270deg,rgba(184,255,44,.55),rgba(56,232,255,.18) 60%,transparent)}
:is(.setup-page-heading,[data-setup-section-header],[data-setup-sport-header]):has(>.eyebrow[data-ph])::after{content:"";flex:1;min-width:20px;height:1px;background:linear-gradient(90deg,rgba(184,255,44,.55),rgba(56,232,255,.18) 60%,transparent)}
:is(.setup-page-heading):has(>div>.eyebrow[data-ph])>div::before{content:"";flex:1;min-width:20px;height:1px;background:linear-gradient(270deg,rgba(184,255,44,.55),rgba(56,232,255,.18) 60%,transparent)}
:is(.setup-page-heading):has(>div>.eyebrow[data-ph])>div::after{content:"";flex:1;min-width:20px;height:1px;background:linear-gradient(90deg,rgba(184,255,44,.55),rgba(56,232,255,.18) 60%,transparent)}
html:root:root:root:root body .setup-page-heading>.tag{margin-left:auto;flex:none}
html:root:root:root:root:root:root:root:root body .setup-header-cap .eyebrow[data-ph]::before{content:none!important;display:none!important;width:0!important;height:0!important}
html:root:root:root:root:root:root:root:root body .setup-header-cap .eyebrow[data-ph]{padding:4px 12px!important}
@keyframes phpulse{0%,100%{opacity:.4}50%{opacity:1}}
@media(max-width:380px){html:root:root:root:root body .eyebrow[data-ph]{letter-spacing:.1em;font-size:11px!important}}
`;
const st = document.createElement('style'); st.id = 'setup-page-headings-css'; st.textContent = css; document.head.append(st);
const UP_TEXT = 'Комьюнити • Связи • Результат';
const upOpen = () => { const d = document.getElementById('ff-sheet'); return !!(d && d.open); };
let q = false;
function run() {
  q = false;
  document.querySelectorAll('.setup-page-heading .eyebrow,[data-setup-section-header] .eyebrow,[data-setup-sport-header] .eyebrow,#app>header>.eyebrow').forEach(e => {
    const t = (e.textContent || '').toLowerCase();
    const k = /спорт|трениров/.test(t) ? 'sport' : /питани|еда|еды/.test(t) ? 'eat' : /привыч/.test(t) ? 'habit' : '';
    if (k && e.dataset.ph !== k) e.dataset.ph = k;
  });
  document.querySelectorAll('#ff-sheet .fp-head').forEach(h => {
    const eye = h.querySelector('.fp-eye');
    if (eye) eye.style.display = 'none';
    const t = h.querySelector('h3');
    if (t && t.textContent.trim() === 'Совместный доступ') {
      t.style.display = 'none';
      if (!h.querySelector('.fp-x') && !h.querySelector('.fp-sub')) h.style.display = 'none';
    }
  });
  let src = null;
  document.querySelectorAll('.setup-page-heading .eyebrow[data-ph],[data-setup-section-header] .eyebrow[data-ph],[data-setup-sport-header] .eyebrow[data-ph],#app>header>.eyebrow[data-ph]').forEach(e => { if (!src && e.offsetParent !== null) src = e; });
  const upOn = upOpen();
  document.querySelectorAll('.brand:not(.big),main>.setup-home').forEach(b => {
    let cap = b.querySelector('.setup-header-cap');
    if (!cap) { cap = document.createElement('div'); cap.className = 'setup-header-cap'; b.append(cap); }
    const k = upOn ? 'up' : (src ? src.dataset.ph : ''), t = upOn ? UP_TEXT : (src ? src.textContent.trim() : '');
    let pill = cap.firstElementChild;
    if (!k) { if (pill) pill.remove(); return; }
    if (!pill) { pill = document.createElement('span'); pill.className = 'eyebrow'; cap.append(pill); }
    if (pill.dataset.ph !== k) pill.dataset.ph = k;
    if (pill.textContent !== t) pill.textContent = t;
  });
}
const sched = () => { if (!q) { q = true; requestAnimationFrame(run); } };
new MutationObserver(sched).observe(document.documentElement, {childList: true, subtree: true, characterData: true});
new MutationObserver(sched).observe(document.documentElement, {attributes: true, attributeFilter: ['open'], subtree: true});
document.addEventListener('close', sched, true);
run();
})();

(() => {
'use strict';
if (window.__setupUpSection) return;
window.__setupUpSection = true;
const root = document.documentElement;
const authNow = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
const syncBounds = () => {
  const brand = document.querySelector('#app .brand, .brand');
  const header = brand && (brand.closest('header,.topbar,.app-header,.site-header') || brand.parentElement);
  const tr = header ? header.getBoundingClientRect() : null;
  const top = tr && tr.bottom > 0 && tr.top < 80 ? Math.max(0, tr.bottom) : 0;
  const nav = document.getElementById('nav');
  const nr = nav ? nav.getBoundingClientRect() : null;
  const bottom = nr && nr.height && nr.top < window.innerHeight ? Math.max(0, window.innerHeight - nr.top) : 0;
  root.style.setProperty('--ff-top', top + 'px');
  root.style.setProperty('--ff-bottom', bottom + 'px');
};
const sm = HTMLDialogElement.prototype.showModal;
HTMLDialogElement.prototype.showModal = function () {
  if (this.id === 'ff-sheet') { if (!this.open) { syncBounds(); this.show(); } return; }
  return sm.apply(this, arguments);
};
const st = document.createElement('style');
st.id = 'setup-up-section-css';
st.textContent = '#ff-sheet{z-index:59}#ff-sheet::backdrop{display:none}#ff-sheet .fp-head{flex:none;position:relative;z-index:2}#ff-sheet .fp-x{position:relative;z-index:3}#ff-sheet input[type=password]{display:block;width:100%;padding:12px;border-radius:12px;border:1px solid rgba(178,232,207,.25);background:#08140f;color:#fff;font-size:16px;margin:4px 0;box-sizing:border-box}#ff-sheet .up-guest-p{margin:0 0 12px;font-size:14px;line-height:1.45;color:#c6dccf}#ff-sheet .up-alt{margin:12px 0 0;text-align:center;font-size:14px}#ff-sheet .up-alt a{color:#c6f85c;font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer}';
document.head.append(st);
window.addEventListener('setup-sphere', e => {
  const d = e.detail, t = d && typeof d === 'object' ? d.tab : d;
  if (t === 'up') return;
  const s = document.getElementById('ff-sheet');
  if (s && s.open) s.close();
});
let y0 = null;
document.addEventListener('touchstart', e => {
  const b = e.target.closest && e.target.closest('#ff-sheet .fp-body');
  y0 = b && b.scrollTop <= 0 && e.touches.length === 1 && document.getElementById('fd-list') ? e.touches[0].clientY : null;
}, {passive: true});
document.addEventListener('touchend', e => {
  if (y0 === null) return;
  const dy = e.changedTouches[0].clientY - y0;
  y0 = null;
  if (dy > 90 && window.FoodFriends && typeof window.FoodFriends.open === 'function') window.FoodFriends.open();
}, {passive: true});
let busy = false;
const guestSheet = () => {
  let d = document.getElementById('ff-sheet');
  if (d) return d;
  const base = document.getElementById('food-plan-style');
  if (base && !document.getElementById('ff-sheet-style')) {
    const s = document.createElement('style');
    s.id = 'ff-sheet-style';
    s.textContent = base.textContent.replace(/#fp-sheet/g, '#ff-sheet');
    document.head.appendChild(s);
  }
  d = document.createElement('dialog');
  d.id = 'ff-sheet';
  document.body.appendChild(d);
  return d;
};
const setErr = (m) => { const p = document.getElementById('up-err'); if (p) p.textContent = m || ''; };
const setBusy = (b) => { busy = b; const btn = document.getElementById('up-submit'); if (btn) { btn.disabled = b; btn.textContent = b ? 'Подождите…' : 'Войти'; } };
const showGuest = () => {
  const d = guestSheet();
  d.innerHTML = '<div class="fp-grab"></div><div class="fp-head"><div><h3>Вход в аккаунт</h3><div class="fp-sub">Раздел Up</div></div><button type="button" class="fp-x" data-up="close" aria-label="Закрыть">✕</button></div>' +
    '<div class="fp-body"><p class="up-guest-p">Этот раздел предназначен для коммуникации с другими пользователями: друзья, чат и совместный доступ к разделам. Для этого необходимо войти в аккаунт.</p>' +
    '<input type="text" id="up-l" placeholder="@Логин" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="41">' +
    '<input type="password" id="up-p" placeholder="Пароль (от 6 символов)" autocomplete="current-password" maxlength="128">' +
    '<p class="fd-err" id="up-err" role="alert"></p>' +
    '<button type="button" class="fp-btn pri" id="up-submit" data-up="submit">Войти</button>' +
    '<p class="up-alt"><a role="button" tabindex="0" data-up="register">Создать новый аккаунт</a></p></div>';
  if (!d.open) { syncBounds(); d.show(); }
};
const submitLogin = () => {
  if (busy) return;
  const l = (document.getElementById('up-l').value || '').replace(/\s/g, '').replace(/^@+/, '');
  const p = document.getElementById('up-p').value || '';
  if (l.length < 3) { setErr('Логин: минимум 3 символа'); return; }
  if (p.length < 6) { setErr('Пароль: минимум 6 символов'); return; }
  const f = document.querySelector('#ac-top form');
  if (!f) { setErr('Форма входа недоступна. Откройте «Мои данные» и войдите там.'); return; }
  const er = f.querySelector('.ac-err');
  if (er) er.textContent = '';
  f.dataset.mode = 'login';
  f.l.value = l; f.p.value = p;
  setErr(''); setBusy(true);
  f.dispatchEvent(new Event('submit', {bubbles: true, cancelable: true}));
  const t0 = Date.now();
  const iv = setInterval(() => {
    if (authNow()) {
      clearInterval(iv); busy = false;
      const d = document.getElementById('ff-sheet');
      if (d) d.remove();
      if (window.FoodFriends && typeof window.FoodFriends.open === 'function') window.FoodFriends.open();
      return;
    }
    const e2 = document.querySelector('#ac-top .ac-err');
    const txt = e2 && e2.textContent.trim();
    if (txt) {
      clearInterval(iv); setBusy(false);
      setErr(/Неверный логин или пароль/i.test(txt) ? 'Такого аккаунта нет или пароль неверный.' : txt);
    } else if (Date.now() - t0 > 25000) {
      clearInterval(iv); setBusy(false); setErr('Нет ответа от сервера, попробуйте ещё раз');
    }
  }, 200);
};
const goProfile = () => {
  const d = document.getElementById('ff-sheet');
  if (d && d.open) d.close();
  setTimeout(() => {
    const b = Array.from(document.querySelectorAll('nav button')).find(x => /данн|цел/i.test(x.textContent.replace(/\s+/g, ' ')));
    if (b) b.click();
  }, 150);
};
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#ff-sheet [data-up]');
  if (!b) return;
  const a = b.dataset.up;
  if (a === 'close') { const d = document.getElementById('ff-sheet'); if (d) d.close(); }
  else if (a === 'submit') submitLogin();
  else if (a === 'register') goProfile();
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.key === 'Enter' && t && (t.id === 'up-l' || t.id === 'up-p')) { e.preventDefault(); submitLogin(); }
});
const wrapOpen = () => {
  const F = window.FoodFriends;
  if (!F || typeof F.open !== 'function') return false;
  if (F.__upGuest) return true;
  const o = F.open;
  F.open = function () {
    if (authNow()) return o.apply(this, arguments);
    showGuest();
  };
  F.__upGuest = true;
  return true;
};
if (!wrapOpen()) {
  const iv = setInterval(() => { if (wrapOpen()) clearInterval(iv); }, 100);
  setTimeout(() => clearInterval(iv), 20000);
}
})();

(() => {
'use strict';
if (window.__setupAboutTrim) return;
window.__setupAboutTrim = true;
const authNow = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
const st = document.createElement('style');
st.id = 'setup-about-trim-css';
st.textContent = '#goals-questionnaire-about [hidden]{display:none!important}h1.up-guest{display:flex!important;align-items:center;justify-content:space-between;gap:12px}h1.up-guest::after{content:"Гость";flex:none;padding:6px 14px;border-radius:999px;border:1px solid rgba(178,232,207,.35);background:rgba(255,255,255,.06);color:#c6dccf;font:700 13px/1.2 system-ui,-apple-system,sans-serif;letter-spacing:0;text-transform:none;-webkit-text-fill-color:#c6dccf}';
document.head.append(st);
let qa = false;
const trim = () => {
  qa = false;
  const about = document.getElementById('goals-questionnaire-about');
  if (about) {
    about.querySelectorAll('p').forEach(p => { if (!p.hidden && /Ответы можно изменить позже/.test(p.textContent)) p.hidden = true; });
    const act = about.querySelector('#act');
    if (act) {
      if (!act.hidden) act.hidden = true;
      const l = act.previousElementSibling;
      if (l && l.tagName === 'LABEL' && !l.hidden) l.hidden = true;
    }
    const tw = about.querySelector('#tw');
    if (tw) {
      const box = tw.parentElement;
      if (box && box !== about && !box.hidden) box.hidden = true;
    }
  }
  const guest = !authNow();
  document.querySelectorAll('#app h1').forEach(h => {
    const isProfile = /^(Мои данные|Мои цели)$/.test(h.textContent.trim());
    if (isProfile && guest) { if (!h.classList.contains('up-guest')) h.classList.add('up-guest'); }
    else if (h.classList.contains('up-guest')) h.classList.remove('up-guest');
  });
};
const schedTrim = () => { if (!qa) { qa = true; requestAnimationFrame(trim); } };
new MutationObserver(schedTrim).observe(document.documentElement, {childList: true, subtree: true});
setInterval(schedTrim, 1500);
trim();
})();

(() => {
'use strict';
if (window.__setupPushBoot) return;
window.__setupPushBoot = true;
if (!document.querySelector('link[rel="manifest"]')) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.json?v=2'; document.head.append(l); }
const s = document.createElement('script'); s.src = 'push-client.js?v=5'; s.defer = true; document.head.append(s);
})();
