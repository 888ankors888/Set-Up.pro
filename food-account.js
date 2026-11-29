/* Блок аккаунта внутри блока «О вас» (#goals-questionnaire-about), самым первым элементом, ниже — анкета:
   • без входа: поля Логин (всегда с автоматическим «@» в начале) и Пароль, кнопка «Войти» и текст-ссылка «Создать новый аккаунт» (логин, пароль, выбор тарифа);
   • после входа: аватар и @логин; при нажатии на логин — меню «Изменить аккаунт» (сменить тариф, двойная защита) и «Выйти из аккаунта».
   Кнопки «Поделиться» и «Совместный доступ» добавляются справа из food-referral-ui.js. Значок статуса тарифа вынесен в строку заголовка «Мои данные», справа.
   Имя не используется: повсюду только логин. Реальный вход и регистрация делаются штатным кодом account.js (синхронизация, 2FA): наш блок заполняет его скрытую форму. */
(() => {
'use strict';
if (window.__foodAccountUi) return;
window.__foodAccountUi = true;
const API = 'https://food-pro-api.onrender.com';
const LS = localStorage, SS = sessionStorage;
const auth = () => { try { return JSON.parse(LS.getItem('setup_auth')); } catch (e) { return null; } };
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plan = () => { try { const o = JSON.parse(SS.getItem('setup_plan_cache') || 'null'); return o && o.d ? o.d : null; } catch (e) { return null; } };
const dword = n => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? 'дней' : b === 1 ? 'день' : b > 1 && b < 5 ? 'дня' : 'дней'; };
const st = { mode: 'login', login: '', pass: '', err: '', busy: false };
let twofaAvail = false;
fetch(API + '/api/auth/status').then(r => r.json()).then(s => { twofaAvail = !!s.twofa; }).catch(() => {});

const css = document.createElement('style');
css.id = 'food-account-style';
css.textContent = `
#ac-top,#ac-card{display:none!important}
.fa-box{position:relative}
.fa-in{margin:0 0 18px;padding:0 0 18px;border-bottom:1px solid rgba(178,232,207,.2)}
.fa-h{margin:0 0 4px;font-size:20px}
.fa-p{margin:0 0 12px;font-size:13.5px}
.fa-box input[data-fa-in]{display:block;width:100%;margin:0 0 10px}
.fa-err{min-height:18px;margin:2px 0 8px;font-size:13px;line-height:1.35;color:#ff8a7a}
.fa-alt{margin:12px 0 0;text-align:center;font-size:14px}
.fa-alt a{color:var(--ac,#c6f85c);font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.fa-box .subtle{text-align:center;margin:10px 0 0}
.fa-top{display:flex;align-items:center;gap:16px}
.fa-who{flex:1;min-width:0}
.fa-name{display:inline-block;max-width:100%;cursor:pointer;-webkit-tap-highlight-color:transparent;font:800 28px/1.15 system-ui,-apple-system,sans-serif;letter-spacing:-.01em;overflow-wrap:anywhere;background:linear-gradient(100deg,#b8ff2c,#38e8ff);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 14px rgba(184,255,44,.3))}
.fa-sub{display:block;margin-top:2px;font-size:12px;color:#98b5aa}
.fa-titlerow{display:flex;align-items:center;justify-content:space-between;gap:12px}
.fa-titlerow>h1{flex:1 1 auto;min-width:0;margin:0!important}
.fa-titlerow>.fp-badge{flex:none;margin:0!important}
.fa-gear{flex:none;width:42px;height:42px;border-radius:50%;border:1.5px solid rgba(184,255,44,.5);background:rgba(184,255,44,.08);color:#b8ff2c;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.fa-gear svg{width:20px;height:20px}
#fa-sheet .fa-item{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 8px;padding:14px;border-radius:16px;border:1px solid rgba(178,232,207,.16);background:linear-gradient(160deg,#16403a,#0e2822);color:#eef7f2;font:700 15px system-ui,sans-serif;text-align:left;cursor:pointer}
#fa-sheet .fa-item.bad{color:#ff8a7a}
#fa-sheet input{display:block;width:100%;margin:8px 0;padding:12px;border-radius:12px;border:1px solid rgba(178,232,207,.25);background:#08140f;color:#fff;font-size:16px}
`;
document.head.appendChild(css);

const pickHTML = () => {
  const cur = LS.getItem('setup_pref_plan') || 'pro';
  const O = [['pro', 'Pro', '1 месяц в подарок', 'ИИ-функции без лимита, ИИ-разбор дня, сводные отчёты, ранний доступ к новинкам.'], ['free', 'Free', 'бесплатно', 'Дневник, вода, привычки, спорт, рецепты и заказ; ИИ-функции — 3 в день.']];
  return '<div class="fp-pick"><div class="fp-pick-t">Выберите тариф</div>' + O.map(([k, n, tag, d]) => '<button type="button" class="fp-opt' + (cur === k ? ' on' : '') + '" data-fp-pick="' + k + '"><b>' + n + '<em>' + tag + '</em></b><span>' + d + '</span></button>').join('') +
    '<p class="fp-pick-n">Первый месяц Pro начисляется в подарок при любом выборе. После него тариф перейдёт на Free, если не продлить Pro. Выбор можно изменить позже.</p></div>';
};
const ICON = {
  free: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></svg>',
  admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/></svg>',
  pro: '<svg viewBox="0 0 24 24"></svg>'
};
function badge() {
  const P = plan();
  const t = P && P.tier ? P.tier : 'unknown';
  const k = t === 'unknown' ? 'free' : t;
  const small = t === 'pro' && P.days_left != null ? '<small>' + P.days_left + ' ' + dword(P.days_left) + '</small>' : '';
  return '<button type="button" class="fp-badge ' + t + '" data-fp-open="1" aria-label="Мой тариф">' + ICON[k] + (k === 'free' ? 'Free' : k === 'pro' ? 'Pro' : 'Admin') + small + '</button>';
}

function guestHTML() {
  const reg = st.mode === 'register';
  const left = Math.max(0, 30 - (parseInt(LS.getItem('setup_guest_adds') || '0', 10) || 0));
  return '<section class="card fa-box" id="fa-box"><h2 class="fa-h">' + (reg ? 'Создать аккаунт' : 'Вход в аккаунт') + '</h2><p class="mu fa-p">' + (reg ? 'Придумайте логин и пароль и выберите тариф.' : 'Войдите, чтобы данные сохранялись и были доступны на любом устройстве.') + '</p>' +
    '<input data-fa-in="login" placeholder="@Логин" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="41" value="' + (st.login ? '@' + E(st.login) : '') + '">' +
    '<input data-fa-in="pass" type="password" placeholder="Пароль (от 6 символов)" autocomplete="' + (reg ? 'new-password' : 'current-password') + '" maxlength="128" value="' + E(st.pass) + '">' +
    (reg ? pickHTML() : '') +
    '<p class="fa-err" role="alert">' + E(st.err) + '</p>' +
    '<button type="button" class="btn" data-fa="submit"' + (st.busy ? ' disabled' : '') + '>' + (st.busy ? 'Подождите…' : reg ? 'Создать аккаунт' : 'Войти') + '</button>' +
    '<p class="fa-alt">' + (reg ? '<a role="button" tabindex="0" data-fa="login">У меня уже есть аккаунт</a>' : '<a role="button" tabindex="0" data-fa="register">Создать новый аккаунт</a>') + '</p>' +
    '<p class="subtle">Без регистрации доступно добавлений: ' + left + ' из 30.</p></section>';
}
function userHTML(a) {
  const slot = window.setupAvatar && window.setupAvatar.slot ? window.setupAvatar.slot() : '';
  return '<section class="card fa-box" id="fa-box"><div class="fa-top">' + slot + '<div class="fa-who"><span class="fa-name" role="button" tabindex="0" data-fa="menu" aria-label="Меню аккаунта">@' + E(a.login) + '</span></div></div></section>';
}

let lastKey = '';
function ensure() {
  const top = document.getElementById('ac-top');
  const about = document.getElementById('goals-questionnaire-about');
  let box = document.getElementById('fa-box');
  if (!top) { if (box) box.remove(); lastKey = ''; return; }
  const a = auth(), P = plan();
  const inside = !!about;
  const key = [inside, a ? a.login : '', st.mode, st.err, st.busy, a ? '' : LS.getItem('setup_guest_adds'), LS.getItem('setup_pref_plan'), window.setupAvatar ? 1 : 0].join('|');
  const placed = box && (inside ? (box.parentElement === about && about.firstElementChild === box) : box.nextElementSibling === top);
  if (placed && key === lastKey) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = a ? userHTML(a) : guestHTML();
  let nb = tmp.firstElementChild;
  if (inside) {
    const d = document.createElement('div');
    d.id = 'fa-box';
    d.className = 'fa-box fa-in';
    while (nb.firstChild) d.appendChild(nb.firstChild);
    nb = d;
  }
  if (box) box.remove();
  if (inside) about.prepend(nb); else top.before(nb);
  lastKey = key;
}
/* Значок статуса тарифа: в строке заголовка «Мои данные», справа (только для вошедшего пользователя) */
function placeBadge() {
  const a = auth();
  const h = Array.from(document.querySelectorAll('#app h1')).find(x => /^(Мои данные|Мои цели)$/.test(x.textContent.trim()));
  if (!h) return;
  let row = h.parentElement && h.parentElement.classList.contains('fa-titlerow') ? h.parentElement : null;
  if (!a) { if (row) { const b0 = row.querySelector('.fp-badge'); if (b0) b0.remove(); delete row.dataset.b; } return; }
  if (!row) {
    row = document.createElement('div');
    row.className = 'fa-titlerow';
    const cs = getComputedStyle(h);
    row.style.margin = cs.marginTop + ' 0 ' + cs.marginBottom;
    h.before(row);
    row.appendChild(h);
  }
  const html = badge();
  if (row.dataset.b !== html || !row.querySelector('.fp-badge')) {
    const old = row.querySelector('.fp-badge');
    if (old) old.remove();
    row.insertAdjacentHTML('beforeend', html);
    row.dataset.b = html;
  }
}
let raf = 0;
const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { ensure(); placeBadge(); } catch (e) {} }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
setInterval(sched, 1000);
sched();

function mapErr(t) {
  if (st.mode === 'login' && /Неверный логин или пароль/i.test(t)) return 'Такого аккаунта нет или пароль неверный. Введите пароль корректно или создайте новый аккаунт ниже.';
  if (/занят/i.test(t)) return 'Такой логин уже занят: выберите другой или войдите в этот аккаунт.';
  return t;
}
function submit() {
  if (st.busy) return;
  const l = st.login.trim(), p = st.pass;
  if (l.length < 3) { st.err = 'Логин: минимум 3 символа'; sched(); return; }
  if (p.length < 6) { st.err = 'Пароль: минимум 6 символов'; sched(); return; }
  const f = document.querySelector('#ac-top form');
  if (!f) { st.err = 'Форма входа недоступна, обновите страницу'; sched(); return; }
  if (st.mode === 'register') LS.setItem('setup_pick_pending', '1');
  const er = f.querySelector('.ac-err');
  if (er) er.textContent = '';
  f.dataset.mode = st.mode;
  f.l.value = l; f.p.value = p;
  st.busy = true; st.err = ''; sched();
  f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  const t0 = Date.now();
  const iv = setInterval(() => {
    if (auth()) { clearInterval(iv); st.busy = false; st.pass = ''; sched(); return; }
    const e2 = document.querySelector('#ac-top .ac-err');
    const txt = e2 && e2.textContent.trim();
    if (txt) { clearInterval(iv); st.busy = false; st.err = mapErr(txt); sched(); }
    else if (Date.now() - t0 > 25000) { clearInterval(iv); st.busy = false; st.err = 'Нет ответа от сервера, попробуйте ещё раз'; sched(); }
  }, 200);
}

let sh = null;
function sheet() {
  if (sh) return sh;
  const base = document.getElementById('food-plan-style');
  if (base && !document.getElementById('fa-sheet-style')) {
    const s = document.createElement('style');
    s.id = 'fa-sheet-style';
    s.textContent = base.textContent.replace(/#fp-sheet/g, '#fa-sheet');
    document.head.appendChild(s);
  }
  sh = document.createElement('dialog');
  sh.id = 'fa-sheet';
  document.body.appendChild(sh);
  sh.addEventListener('click', e => { if (e.target === sh) sh.close(); });
  return sh;
}
const head = (eye, title, sub) => '<div class="fp-grab"></div><div class="fp-head"><div><div class="fp-eye">' + eye + '</div><h3>' + E(title) + '</h3>' + (sub ? '<div class="fp-sub">' + E(sub) + '</div>' : '') + '</div><button type="button" class="fp-x" data-fa="close" aria-label="Закрыть">✕</button></div>';
/* два экрана: меню логина («Изменить аккаунт» / «Выйти») и настройки аккаунта */
function screen(name) {
  const a = auth();
  if (!a) return;
  sheet();
  if (name === 'menu') {
    sh.innerHTML = head('Аккаунт', '@' + a.login, '') + '<div class="fp-body">' +
      '<button class="fa-item" data-fa="settings">Изменить аккаунт</button>' +
      '<button class="fa-item bad" data-fa="signout">Выйти из аккаунта</button></div><div class="fp-bar"></div>';
  } else if (name === 'settings') {
    sh.innerHTML = head('Изменить аккаунт', '@' + a.login, '') + '<div class="fp-body">' +
      '<button class="fa-item" data-fa="plan">Сменить тариф</button>' +
      (twofaAvail && window.setupAccount && window.setupAccount.twofa ? '<button class="fa-item" data-fa="twofa">Двойная защита входа</button>' : '') +
      '<p class="fp-sub">Логин менять нельзя. Смена пароля доступна через «Забыли пароль» при привязанной почте.</p></div><div class="fp-bar"><button class="fp-btn" data-fa="menu">Назад</button></div>';
  }
  if (!sh.open) sh.showModal();
}

function fixLogin(t) {
  let v = t.value.replace(/\s/g, '');
  if (v.charAt(0) === '@') v = v.slice(1);
  st.login = v;
  const out = '@' + v;
  if (t.value !== out) {
    const pos = Math.min(Math.max(1, t.selectionStart || out.length), out.length);
    t.value = out;
    try { t.setSelectionRange(pos, pos); } catch (e) {}
  }
}
document.addEventListener('focusin', e => {
  const t = e.target;
  if (t && t.dataset && t.dataset.faIn === 'login' && !t.value) { t.value = '@'; try { t.setSelectionRange(1, 1); } catch (x) {} }
});
document.addEventListener('focusout', e => {
  const t = e.target;
  if (t && t.dataset && t.dataset.faIn === 'login' && t.value === '@') t.value = '';
});
document.addEventListener('input', e => {
  const t = e.target;
  if (!t || !t.dataset || !t.dataset.faIn) return;
  if (t.dataset.faIn === 'login') fixLogin(t); else st[t.dataset.faIn] = t.value;
  if (st.err) { st.err = ''; const p = document.querySelector('#fa-box .fa-err'); if (p) p.textContent = ''; }
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.key === 'Enter' && t && t.dataset && t.dataset.faIn) { e.preventDefault(); submit(); }
  if ((e.key === 'Enter' || e.key === ' ') && t && t.dataset && (t.dataset.fa === 'register' || t.dataset.fa === 'login' || t.dataset.fa === 'menu') && (t.tagName === 'A' || t.getAttribute('role') === 'button')) { e.preventDefault(); t.click(); }
});
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-fa]');
  if (!b) return;
  const a = b.dataset.fa;
  if (a === 'submit') submit();
  else if (a === 'register' || a === 'login') { st.mode = a; st.err = ''; sched(); }
  else if (a === 'menu') screen('menu');
  else if (a === 'settings') screen('settings');
  else if (a === 'close') sh && sh.close();
  else if (a === 'plan') { sh.close(); if (window.FoodPlan && window.FoodPlan.open) window.FoodPlan.open(); }
  else if (a === 'twofa') { sh.close(); window.setupAccount.twofa(); }
  else if (a === 'signout') { sh.close(); if (window.setupAccount) window.setupAccount.logout(); }
});
})();
