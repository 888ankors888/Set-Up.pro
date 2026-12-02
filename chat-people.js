/* «Чат»: поиск аккаунтов по мере ввода, добавление в друзья с выбором доступов и группы, ответ на запрос,
   свайп влево / долгое нажатие на друге и на неподтвердившем (входящий или отправленный запрос): карандаш (доступы)
   и корзина (удалить — у меня / у обоих). В заголовке после «Чат» — аватар и логин текущего пользователя.
   Логины везде показываются без «@» (в том числе в списке и переписке из chat-nav.js — знак убирается синхронным наблюдателем).
   Живёт поверх страницы чата (chat-nav.js): добавляет блоки в #setup-chat-page и свою панель #sc-pp.
   Пока люди не друзья, между ними доступен только чат; разделы по умолчанию закрыты, пока не выданы доступы.
   API: /api/users/search, /api/friends/list, /invite, /accept, /respond, /update, /remove, /api/friends/groups*. */
(() => {
'use strict';
if (window.__setupChatPeople) return;
window.__setupChatPeople = true;
const API = 'https://food-pro-api.onrender.com';
const authNow = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const $ = id => document.getElementById(id);
const SEC = [['food', 'Питание'], ['sport', 'Спорт'], ['habits', 'Привычки'], ['profile', 'Мои данные']];
const LVL = ['Скрыть', 'Чтение', 'Полный доступ'];
const DAYS = [[0, 'Бессрочно'], [7, '7 дней'], [30, '30 дней'], [90, '90 дней']];
const REL = {friend: 'Друг', out: 'Запрос отправлен', in: 'Хочет добавить вас', none: 'Не в друзьях'};
const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const PENCIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
const TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
const normQ = q => String(q || '').trim().replace(/^@+/, '').toLowerCase();
const newForm = () => ({perms: {food: 0, sport: 0, habits: 0, profile: 0}, days: 0, group: 0, ng: ''});

const css = document.createElement('style');
css.id = 'setup-chat-people-css';
css.textContent = [
  '#setup-chat-page .sc-sec{margin:14px 2px 6px;font:800 11px/1.2 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#7f9b90}',
  '#setup-chat-page .pp-mut{padding:10px 4px;font-size:13px;color:#98b5aa}',
  '#setup-chat-page .sc-head .sc-title{flex:none}',
  '#setup-chat-page .pp-me{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:8px;margin-left:2px;font:700 15px/1.2 system-ui,sans-serif;color:#bfe0ff}',
  '#setup-chat-page .pp-me b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}',
  '#setup-chat-page .pp-me .av{width:30px!important;height:30px!important;box-shadow:none!important}',
  '#setup-chat-page .pp-meav{flex:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#123229;border:1px solid rgba(147,197,255,.4);color:#bfe0ff;font:800 14px system-ui,sans-serif}',
  '#setup-chat-page .pp-ff{flex:none;margin-left:auto;height:36px;padding:0 12px;border-radius:12px;border:1px solid rgba(147,197,255,.4);background:rgba(59,140,255,.12);color:#bfe0ff;font:700 12.5px system-ui,sans-serif;cursor:pointer}',
  '#setup-chat-page .pp-hint{flex:none;margin:0 14px 6px;padding:9px 12px;border-radius:12px;background:rgba(59,140,255,.12);border:1px solid rgba(147,197,255,.25);font-size:13px;line-height:1.4;color:#d4e6ff}',
  '#setup-chat-page .pp-hint[hidden]{display:none}',
  '#setup-chat-page .pp-hint button{display:inline-block;margin:6px 8px 0 0;min-height:34px;padding:0 14px;border-radius:10px;border:0;background:#3b8cff;color:#fff;font:800 12.5px system-ui,sans-serif;cursor:pointer}',
  '#setup-chat-page .pp-sw{position:relative;overflow:hidden;border-radius:16px;margin:6px 0;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}',
  '#setup-chat-page .pp-sw .sc-row{position:relative;z-index:1;margin:0;touch-action:pan-y;transition:transform .2s}',
  '#setup-chat-page .pp-sw.open .sc-row{transform:translateX(-108px)}',
  '#setup-chat-page .pp-acts{position:absolute;right:6px;top:50%;margin-top:-22px;display:flex;gap:8px;opacity:0;pointer-events:none;transition:opacity .2s}',
  '#setup-chat-page .pp-sw.open .pp-acts{opacity:1;pointer-events:auto}',
  '#setup-chat-page .pp-acts button{width:44px;height:44px;border-radius:50%;border:0;background:#3b8cff;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}',
  '#setup-chat-page .pp-acts button.del{background:#ff5a5a}',
  '#setup-chat-page .pp-acts svg{width:20px;height:20px}',
  '#sc-pp{position:fixed;left:0;right:0;top:var(--sc-top,0px);bottom:var(--sc-bottom,0px);z-index:56;display:flex;flex-direction:column;box-sizing:border-box;background:radial-gradient(120% 40% at 50% -6%,rgba(59,140,255,.18),transparent 62%),linear-gradient(180deg,#0d2620,#081713);color:#eef7f2;font:15px/1.4 system-ui,-apple-system,sans-serif;overflow:hidden}',
  '#sc-pp *{box-sizing:border-box}',
  '#sc-pp .pp-head{flex:none;display:flex;align-items:center;gap:10px;padding:14px 16px 8px}',
  '#sc-pp .pp-back{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid rgba(147,197,255,.4);background:rgba(59,140,255,.12);color:#bfe0ff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}',
  '#sc-pp .pp-back svg{width:20px;height:20px}',
  '#sc-pp .pp-title{flex:1;min-width:0;font:800 20px/1.2 system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '#sc-pp .pp-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:6px 16px 30px}',
  '#sc-pp .pp-card{display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 0 6px}',
  '#sc-pp .pp-av{width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#123229;border:1px solid rgba(147,197,255,.4);color:#bfe0ff;font:800 30px system-ui,sans-serif}',
  '#sc-pp .pp-card b{font-size:19px}',
  '#sc-pp .pp-card small{color:#98b5aa;font-size:13px}',
  '#sc-pp .pp-t{margin:10px 0;font-size:14px;line-height:1.45;color:#c6dccf}',
  '#sc-pp .pp-s{margin:4px 2px 0;font-size:12px;line-height:1.35;color:#98b5aa}',
  '#sc-pp .pp-ok{margin:10px 0;padding:10px 12px;border-radius:12px;background:rgba(59,140,255,.14);border:1px solid rgba(147,197,255,.3);font-size:13.5px}',
  '#sc-pp .pp-err{min-height:18px;margin:8px 0 0;font-size:13px;line-height:1.35;color:#ff8a7a}',
  '#sc-pp .pp-btn{display:block;width:100%;min-height:48px;margin:10px 0 0;border-radius:14px;border:1px solid rgba(147,197,255,.3);background:rgba(255,255,255,.05);color:#eef7f2;font:800 15px system-ui,sans-serif;cursor:pointer}',
  '#sc-pp .pp-btn.pri{border:0;background:linear-gradient(135deg,#bfe0ff,#3b8cff);color:#04152e}',
  '#sc-pp .pp-btn.bad{color:#ff8a7a;border-color:rgba(255,138,122,.45);background:rgba(255,90,90,.08)}',
  '#sc-pp .pp-btn:disabled{opacity:.5}',
  '#sc-pp .pp-prow{margin:12px 0}',
  '#sc-pp .pp-prow>b{display:block;margin:0 0 6px;font-size:13px}',
  '#sc-pp .pp-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}',
  '#sc-pp .pp-seg.two{grid-template-columns:repeat(2,1fr)}',
  '#sc-pp .pp-seg button,#sc-pp .pp-chips button{padding:9px 6px;border-radius:12px;border:1px solid rgba(147,197,255,.28);background:rgba(255,255,255,.04);color:inherit;font:700 12px/1.15 system-ui,sans-serif;cursor:pointer}',
  '#sc-pp .pp-seg button.on,#sc-pp .pp-chips button.on{background:#3b8cff;color:#fff;border-color:#3b8cff}',
  '#sc-pp .pp-chips{display:flex;flex-wrap:wrap;gap:6px}',
  '#sc-pp .pp-chips button{padding:9px 14px;border-radius:99px}',
  '#sc-pp input[type=text]{display:block;width:100%;margin:8px 0 0;padding:12px 14px;border-radius:12px;border:1px solid rgba(147,197,255,.28);background:#08140f;color:#fff;font-size:16px}'
].join('');
document.head.append(css);

async function req(path, body) {
  const a = authNow();
  const r = await fetch(API + path, {method: body !== undefined ? 'POST' : 'GET', headers: Object.assign({Authorization: 'Bearer ' + (a ? a.token : '')}, body !== undefined ? {'Content-Type': 'application/json'} : {}), body: body !== undefined ? JSON.stringify(body) : undefined});
  let j = null;
  try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера'); e.status = r.status; throw e; }
  return j;
}

let FL = null, GR = null, lastFL = 0, srv = {}, sres = [], sSeq = 0, sTimer = 0, sLoading = false, sQuery = '', st = null, busy = false, obsPage = null, openSw = '', supp = 0, g = null;

function setHTML(el, html) { if (el && el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; } }
function relOf(login) {
  const lg = String(login).toLowerCase();
  if (FL) {
    const inv = (FL.invites_in || []).find(i => i.login.toLowerCase() === lg);
    if (inv) return {k: 'in', id: inv.id, perms: inv.perms};
    if ((FL.shared || []).some(s => s.login.toLowerCase() === lg)) return {k: 'friend'};
    const out = (FL.sharing || []).find(s => s.login.toLowerCase() === lg);
    if (out) return {k: out.status === 'accepted' ? 'friend' : 'out'};
    return {k: 'none'};
  }
  const u = srv[lg];
  if (u && u.relation) return {k: u.relation, id: u.invite_id};
  return {k: 'none'};
}
const openList = p => SEC.filter(([k]) => p && p[k] > 0).map(([k, n]) => n + (p[k] === 2 ? ' (полный доступ)' : ' (чтение)')).join(', ');
const hasFF = () => !!(window.FoodFriends && typeof window.FoodFriends.open === 'function');

/* Текущий пользователь: аватар и логин без @ в заголовке после «Чат» */
function meHTML() {
  const a = authNow();
  const lg = a && (a.login || (a.user && a.user.login) || a.username) || '';
  if (!lg) return '';
  let av = '';
  try {
    const v = localStorage.getItem('setup_avatar') || '';
    if (v && v !== 'none' && window.setupAvatar && typeof window.setupAvatar.html === 'function') av = window.setupAvatar.html(30, v);
  } catch (e) {}
  if (!av) av = '<span class="pp-meav">' + esc(String(lg).slice(0, 1).toUpperCase()) + '</span>';
  return av + '<b>' + esc(lg) + '</b>';
}
/* Убираем «@» в текстах из chat-nav.js (синхронно, до отрисовки) */
function stripAt() {
  const page = $('setup-chat-page');
  if (!page) return;
  page.querySelectorAll('.sc-tx b, .sc-peer b').forEach(b => { const t = b.textContent; if (t.charAt(0) === '@') b.textContent = t.slice(1); });
  page.querySelectorAll('.sc-empty').forEach(e => { const t = e.textContent; if (t.indexOf('@') >= 0) e.textContent = t.replace(/@/g, ''); });
}

async function refreshFL(force) {
  if (!authNow()) return;
  if (!force && Date.now() - lastFL < 3000) return;
  lastFL = Date.now();
  try {
    FL = await req('/api/friends/list');
  } catch (e) { return; }
  paintInvites(); paintFound(); paintHint(); wrapRows();
  if (st && st.view === 'user') renderPP();
}
async function loadGroups() {
  try { const j = await req('/api/friends/groups'); GR = (j.groups || []).filter(x => x.kind === 'share'); } catch (e) { GR = GR || []; }
  if (st && st.view !== 'user') refreshForm();
}

/* ---------- Блоки на странице чата ---------- */
function rowHTML(login, sub, act, extra) {
  return '<button type="button" class="sc-row" data-pp="' + act + '" data-login="' + esc(login) + '"><span class="sc-av">' + esc(String(login).slice(0, 1).toUpperCase()) + '</span><span class="sc-tx"><b>' + esc(login) + '</b><small>' + esc(sub) + '</small></span>' + (extra ? '<span class="sc-meta">' + extra + '</span>' : '') + '</button>';
}
function paintInvites() {
  const el = $('sc-people');
  if (!el) return;
  const inv = FL ? (FL.invites_in || []) : [];
  const inSet = new Set(inv.map(i => i.login.toLowerCase()));
  const outP = FL ? (FL.sharing || []).filter(s => s.status === 'pending' && !inSet.has(s.login.toLowerCase()) && !(FL.shared || []).some(x => x.login.toLowerCase() === s.login.toLowerCase())) : [];
  if (sQuery || (!inv.length && !outP.length)) { setHTML(el, ''); return; }
  let h = '';
  if (inv.length) h += '<div class="sc-sec">Запросы в друзья · ' + inv.length + '</div>' + inv.map(i => rowHTML(i.login, 'Хочет добавить вас в друзья', 'req', '<span class="sc-u">Новый</span>')).join('');
  if (outP.length) h += '<div class="sc-sec">Отправленные запросы · ' + outP.length + '</div>' + outP.map(s => rowHTML(s.login, 'Ожидает ответа', 'user', '')).join('');
  setHTML(el, h);
}
function paintFound() {
  const el = $('sc-found');
  if (!el) return;
  if (sQuery.length < 2) { setHTML(el, ''); return; }
  let h = '<div class="sc-sec">Аккаунты</div>';
  if (sLoading && !sres.length) h += '<div class="pp-mut">Поиск…</div>';
  else if (!sres.length) h += '<div class="pp-mut">Аккаунтов с таким логином не найдено</div>';
  else h += sres.map(u => rowHTML(u.login, REL[relOf(u.login).k], 'user')).join('');
  setHTML(el, h);
}
function paintHint() {
  const page = $('setup-chat-page'), h = $('pp-hint'), b = page && page.querySelector('.sc-peer b');
  if (!h || !b) return;
  const lg = b.textContent.replace(/^@/, '');
  const r = relOf(lg);
  if (!FL || r.k === 'friend') { h.hidden = true; return; }
  h.hidden = false;
  const btn = r.k === 'none' ? '<button type="button" data-pp="hadd" data-login="' + esc(lg) + '">Добавить в друзья</button>' : r.k === 'in' ? '<button type="button" data-pp="hreq" data-login="' + esc(lg) + '">Рассмотреть запрос</button>' : '';
  setHTML(h, (r.k === 'out' ? 'Запрос отправлен. ' : r.k === 'in' ? 'Хочет добавить вас в друзья. ' : '') + 'Пока вы не друзья, доступен только чат.' + (btn ? '<br>' + btn : ''));
}

/* Карточки в списке чатов и в запросах (друзья и неподтвердившие): обёртка с кнопками карандаш / корзина */
function wrapRows() {
  if (!FL) return;
  document.querySelectorAll('#sc-list > .sc-row[data-sc="open"], #sc-people > .sc-row[data-pp]').forEach(row => {
    const lg = row.dataset.login;
    if (!lg || relOf(lg).k === 'none') return;
    const w = document.createElement('div');
    w.className = 'pp-sw' + (openSw && openSw === lg.toLowerCase() ? ' open' : '');
    w.dataset.login = lg;
    w.innerHTML = '<div class="pp-acts"><button type="button" data-pp="fedit" data-login="' + esc(lg) + '" aria-label="Доступы" title="Доступы">' + PENCIL + '</button><button type="button" class="del" data-pp="fdel" data-login="' + esc(lg) + '" aria-label="Удалить" title="Удалить">' + TRASH + '</button></div>';
    row.before(w);
    w.append(row);
  });
}
function setOpen(w, on) {
  document.querySelectorAll('#setup-chat-page .pp-sw.open').forEach(x => { if (x !== w) x.classList.remove('open'); });
  w.classList.toggle('open', !!on);
  openSw = on ? String(w.dataset.login).toLowerCase() : '';
}
function closeSw() {
  openSw = '';
  document.querySelectorAll('#setup-chat-page .pp-sw.open').forEach(x => x.classList.remove('open'));
}

function sync() {
  const page = $('setup-chat-page');
  if (!page || page.hidden || !authNow()) return;
  stripAt();
  const q = $('sc-q'), list = $('sc-list');
  if (q && list) {
    if (!$('sc-people')) { const d = document.createElement('div'); d.id = 'sc-people'; list.before(d); paintInvites(); }
    if (!$('sc-found')) { const d = document.createElement('div'); d.id = 'sc-found'; list.after(d); paintFound(); }
    if (q.placeholder !== 'Найти аккаунт по логину') q.placeholder = 'Найти аккаунт по логину';
    const head = page.querySelector('.sc-head');
    const title = head && head.querySelector('.sc-title');
    if (title) {
      let me = head.querySelector('.pp-me');
      if (!me) { me = document.createElement('div'); me.className = 'pp-me'; title.after(me); }
      setHTML(me, meHTML());
    }
    if (head && hasFF() && !head.querySelector('.pp-ff')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pp-ff'; b.dataset.pp = 'ff'; b.textContent = 'Доступы';
      head.append(b);
    }
    wrapRows();
  }
  if ($('sc-scroll') && page.querySelector('.sc-peer b') && !$('pp-hint')) {
    const head = page.querySelector('.sc-head');
    if (head) { const d = document.createElement('div'); d.id = 'pp-hint'; d.className = 'pp-hint'; d.hidden = true; head.after(d); paintHint(); }
  }
  if (!FL || Date.now() - lastFL > 8000) refreshFL();
}

/* ---------- Поиск по мере ввода ---------- */
async function doSearch() {
  const my = ++sSeq, q = sQuery;
  try {
    const j = await req('/api/users/search?q=' + encodeURIComponent(q));
    if (my !== sSeq) return;
    sres = j.users || [];
    sres.forEach(u => { srv[u.login.toLowerCase()] = u; });
  } catch (e) { if (my !== sSeq) return; sres = []; }
  sLoading = false;
  paintFound();
}
function onQuery(v) {
  sQuery = normQ(v);
  clearTimeout(sTimer);
  paintInvites();
  if (sQuery.length < 2) { sSeq++; sres = []; sLoading = false; paintFound(); return; }
  sLoading = true;
  paintFound();
  sTimer = setTimeout(doSearch, 250);
}

/* ---------- Панель человека ---------- */
function pp() {
  let p = $('sc-pp');
  if (!p) { p = document.createElement('section'); p.id = 'sc-pp'; document.body.append(p); }
  return p;
}
function closePP() { const p = $('sc-pp'); if (p) p.remove(); st = null; }
function formHTML() {
  const f = st.form;
  let h = '';
  SEC.forEach(([k, n]) => {
    h += '<div class="pp-prow"><b>' + n + '</b><div class="pp-seg">' + LVL.map((t, i) => '<button type="button" class="' + (f.perms[k] === i ? 'on' : '') + '" data-pp="perm" data-k="' + k + '" data-v="' + i + '">' + t + '</button>').join('') + '</div></div>';
  });
  if (SEC.some(([k]) => f.perms[k] > 0)) {
    const opts = DAYS.slice();
    if (f.days && !opts.some(o => o[0] === f.days)) opts.push([f.days, f.days + ' дн.']);
    h += '<div class="pp-prow"><b>Срок доступа</b><div class="pp-chips">' + opts.map(([d, t]) => '<button type="button" class="' + (f.days === d ? 'on' : '') + '" data-pp="days" data-d="' + d + '">' + t + '</button>').join('') + '</div></div>';
  }
  if (typeof f.chat === 'boolean') h += '<div class="pp-prow"><b>Чат</b><div class="pp-seg two"><button type="button" class="' + (f.chat ? 'on' : '') + '" data-pp="chat" data-v="1">Включён</button><button type="button" class="' + (!f.chat ? 'on' : '') + '" data-pp="chat" data-v="0">Выключен</button></div></div>';
  h += '<div class="pp-prow"><b>Группа</b><div class="pp-chips"><button type="button" class="' + (f.group === 0 ? 'on' : '') + '" data-pp="grp" data-g="0">Без группы</button>' + (GR || []).map(x => '<button type="button" class="' + (f.group === x.id ? 'on' : '') + '" data-pp="grp" data-g="' + x.id + '">' + esc(x.name) + '</button>').join('') + '<button type="button" class="' + (f.group === 'new' ? 'on' : '') + '" data-pp="grp" data-g="new">＋ Новая</button></div>' + (f.group === 'new' ? '<input type="text" id="pp-ng" maxlength="30" placeholder="Название группы" autocomplete="off" value="' + esc(f.ng) + '">' : '') + '</div>';
  return h;
}
function refreshForm() { const f = $('pp-form'); if (f && st && st.form) f.innerHTML = formHTML(); }
function userBody(r) {
  const lg = st.login;
  let h = '<div class="pp-card"><span class="pp-av">' + esc(lg.slice(0, 1).toUpperCase()) + '</span><b>' + esc(lg) + '</b><small>' + REL[r.k] + '</small></div>';
  if (st.flash) h += '<div class="pp-ok">' + esc(st.flash) + '</div>';
  const txt = {
    none: 'Вы пока не друзья: доступен только чат, остальные разделы закрыты. Добавьте в друзья и выберите, что ему открыть.',
    out: 'Запрос отправлен. Пока ' + lg + ' его не принял, доступен только чат.',
    in: lg + ' хочет добавить вас в друзья. Рассмотрите запрос и выберите, что открыть ему: по умолчанию всё закрыто.',
    friend: 'Вы друзья. Чат доступен всегда, доступы к разделам настраиваются отдельно.'
  }[r.k];
  h += '<p class="pp-t">' + esc(txt) + '</p>';
  if (st.err) h += '<p class="pp-err">' + esc(st.err) + '</p>';
  h += '<button type="button" class="pp-btn pri" data-pp="write">Написать</button>';
  if (r.k === 'none') h += '<button type="button" class="pp-btn" data-pp="add">Добавить в друзья</button>';
  if (r.k === 'in') h += '<button type="button" class="pp-btn" data-pp="review">Рассмотреть запрос</button><button type="button" class="pp-btn bad" data-pp="fdel" data-login="' + esc(lg) + '">Отклонить и удалить</button>';
  if (r.k === 'out') h += '<button type="button" class="pp-btn" data-pp="access">Изменить доступы в запросе</button><button type="button" class="pp-btn bad" data-pp="fdel" data-login="' + esc(lg) + '">Отозвать запрос</button>';
  if (r.k === 'friend') h += '<button type="button" class="pp-btn" data-pp="access">Доступы и группа</button><button type="button" class="pp-btn bad" data-pp="fdel" data-login="' + esc(lg) + '">Удалить из друзей</button>';
  return h;
}
function renderPP() {
  if (!st) return;
  const p = pp(), lg = st.login, r = relOf(lg);
  const dis = busy ? ' disabled' : '';
  const errP = '<p class="pp-err">' + esc(st.err || '') + '</p>';
  let title = lg, body = '';
  if (st.view === 'user') body = userBody(r);
  else if (st.view === 'add') {
    title = 'Добавить ' + lg;
    body = '<p class="pp-t">Выберите, что откроете пользователю ' + esc(lg) + ', и группу. По умолчанию всё закрыто. Пока запрос не принят, доступен только чат.</p><div id="pp-form">' + formHTML() + '</div>' + errP + '<button type="button" class="pp-btn pri" data-pp="send"' + dis + '>Отправить запрос</button>';
  } else if (st.view === 'req') {
    title = 'Запрос от ' + lg;
    const mine = openList(st.perms);
    body = '<p class="pp-t">' + esc(lg) + ' хочет добавить вас в друзья' + (mine ? ' и открывает вам: ' + esc(mine) : ' (разделы вам не открывает)') + '.</p><p class="pp-t">Настройте, что откроете ему вы. По умолчанию всё закрыто: можно принять только в друзья.</p><div id="pp-form">' + formHTML() + '</div>' + errP + '<button type="button" class="pp-btn pri" data-pp="accept"' + dis + '>Принять</button><button type="button" class="pp-btn bad" data-pp="decline"' + dis + '>Отклонить</button>';
  } else if (st.view === 'edit') {
    title = 'Доступы ' + lg;
    if (!st.form) body = '<p class="pp-t">Загрузка…</p>' + errP;
    else {
      const sh = FL && (FL.shared || []).find(x => x.login.toLowerCase() === lg.toLowerCase());
      const theirs = sh ? openList(sh.perms) : '';
      const lead = r.k === 'out' ? esc(lg) + ' ещё не принял запрос: доступы вступят в силу после принятия, а пока доступен только чат.' : (theirs ? esc(lg) + ' открывает вам: ' + esc(theirs) + '.' : esc(lg) + ' не открывает вам разделы.');
      body = '<p class="pp-t">' + lead + '</p><p class="pp-t">Что открыто у вас для ' + esc(lg) + ':</p><div id="pp-form">' + formHTML() + '</div>' + errP + '<button type="button" class="pp-btn pri" data-pp="save"' + dis + '>Сохранить</button><button type="button" class="pp-btn bad" data-pp="fdel" data-login="' + esc(lg) + '">' + (r.k === 'out' ? 'Отозвать запрос' : 'Удалить из друзей') + '</button>';
    }
  } else {
    const intro = {
      friend: ['Удалить ' + lg, 'Удалить ' + lg + ' из друзей? Доступы между вами закроются у обоих, группа удалится, переписка очистится.'],
      out: ['Отозвать запрос', 'Отозвать запрос в друзья пользователю ' + lg + '? Он исчезнет, доступы не откроются, переписка очистится.'],
      in: ['Отклонить запрос', 'Отклонить запрос пользователя ' + lg + '? Доступы не откроются, переписка очистится.'],
      none: ['Удалить чат ' + lg, 'Удалить переписку с пользователем ' + lg + '?']
    }[r.k];
    title = intro[0];
    body = '<p class="pp-t">' + esc(intro[1]) + ' Выберите, у кого удалить чат:</p>' + errP +
      '<button type="button" class="pp-btn bad" data-pp="delme"' + dis + '>Удалить только у меня</button><p class="pp-s">Переписка исчезнет только у вас, у ' + esc(lg) + ' останется история.</p>' +
      '<button type="button" class="pp-btn bad" data-pp="delboth"' + dis + '>Удалить у обоих</button><p class="pp-s">Переписка удалится у вас и у ' + esc(lg) + '.</p>' +
      '<button type="button" class="pp-btn" data-pp="cancel">Отмена</button>';
  }
  p.innerHTML = '<div class="pp-head"><button type="button" class="pp-back" data-pp="back" aria-label="Назад">' + BACK + '</button><div class="pp-title">' + esc(title) + '</div></div><div class="pp-body">' + body + '</div>';
}
function openUser(login) { st = {view: 'user', login, form: null, flash: '', err: '', perms: null, reqId: 0}; renderPP(); refreshFL(true); }
function openAdd(login) { st = {view: 'add', login, form: newForm(), flash: '', err: '', perms: null, reqId: 0}; renderPP(); loadGroups(); }
function openReq(login) {
  closeSw();
  const r = relOf(login);
  const id = r.id || (srv[login.toLowerCase()] || {}).invite_id;
  if (!id) { openUser(login); return; }
  st = {view: 'req', login, form: newForm(), flash: '', err: '', perms: r.perms || null, reqId: id};
  renderPP(); loadGroups();
}
async function openEdit(login) {
  closeSw();
  st = {view: 'edit', login, form: null, flash: '', err: '', perms: null, reqId: 0, sid: 0};
  renderPP();
  await refreshFL(true);
  await loadGroups();
  if (!st || st.view !== 'edit' || st.login !== login) return;
  const s = FL && (FL.sharing || []).find(x => x.login.toLowerCase() === login.toLowerCase());
  if (!s) { st.err = 'Доступ не найден'; renderPP(); return; }
  const grp = (GR || []).find(x => x.members.indexOf(s.id) >= 0);
  st.sid = s.id;
  st.form = {perms: Object.assign({}, s.perms), days: s.days || 0, group: grp ? grp.id : 0, ng: '', chat: s.chat !== false};
  renderPP();
}
function openDel(login) { closeSw(); st = {view: 'del', login, form: null, flash: '', err: '', perms: null, reqId: 0}; renderPP(); }
function writeTo(login) {
  const page = $('setup-chat-page');
  closePP();
  if (!page) return;
  const b = document.createElement('button');
  b.type = 'button'; b.hidden = true; b.dataset.sc = 'open'; b.dataset.login = login;
  page.append(b); b.click(); b.remove();
}
async function resolveGroup() {
  const f = st.form;
  if (f.group === 'new') {
    const name = f.ng.trim();
    if (!name) throw new Error('Введите название группы');
    const j = await req('/api/friends/groups/create', {kind: 'share', name});
    return j.id;
  }
  return f.group || 0;
}
const anyPerm = f => SEC.some(([k]) => f.perms[k] > 0);
async function submit(kind) {
  if (busy || !st) return;
  busy = true; st.err = ''; renderPP();
  const lg = st.login, f = st.form;
  try {
    if (kind === 'delme' || kind === 'delboth') {
      await req('/api/friends/remove', {login: lg, scope: kind === 'delboth' ? 'both' : 'me'});
      document.querySelectorAll('#setup-chat-page .pp-sw').forEach(w => { if (String(w.dataset.login).toLowerCase() === lg.toLowerCase()) w.remove(); });
      openSw = '';
      busy = false;
      closePP();
      await refreshFL(true);
      return;
    }
    const gid = await resolveGroup();
    const days = anyPerm(f) && f.days ? f.days : null;
    if (kind === 'send') {
      await req('/api/friends/invite', {login: lg, perms: f.perms, days, chat: true});
      if (gid) {
        const l = await req('/api/friends/list');
        const s = (l.sharing || []).find(x => x.login.toLowerCase() === lg.toLowerCase());
        if (s) await req('/api/friends/groups/assign', {access_id: s.id, group_id: gid});
      }
      st.flash = 'Запрос отправлен пользователю ' + lg + '. Пока он не принят, доступен только чат.';
    } else if (kind === 'accept') {
      await req('/api/friends/accept', {id: st.reqId, perms: f.perms, days, chat: true, group_id: gid || null});
      st.flash = 'Вы теперь друзья с ' + lg + '.';
    } else if (kind === 'save') {
      await req('/api/friends/update', {id: st.sid, perms: f.perms, days, chat: f.chat});
      await req('/api/friends/groups/assign', {access_id: st.sid, group_id: gid || null});
      st.flash = 'Доступы сохранены.';
    } else {
      await req('/api/friends/respond', {id: st.reqId, accept: false});
      st.flash = 'Запрос отклонён.';
    }
    st.view = 'user'; st.form = null;
    busy = false;
    await refreshFL(true);
    renderPP();
  } catch (e) {
    busy = false;
    if (st) { st.err = (e && e.message) || 'Не удалось выполнить'; renderPP(); }
  }
}

document.addEventListener('click', e => {
  const t = e.target;
  if (!t || !t.closest) return;
  const b = t.closest('[data-pp]');
  if (!b) return;
  e.preventDefault();
  const a = b.dataset.pp, lg = b.dataset.login;
  if (a === 'user') openUser(lg);
  else if (a === 'req' || a === 'hreq') openReq(lg);
  else if (a === 'hadd') openAdd(lg);
  else if (a === 'fedit') { if (relOf(lg).k === 'in') openReq(lg); else openEdit(lg); }
  else if (a === 'fdel') openDel(lg);
  else if (a === 'ff') { if (hasFF()) window.FoodFriends.open(); }
  else if (!st) return;
  else if (a === 'back') { if (st.view === 'add' || st.view === 'req') { st.view = 'user'; st.form = null; st.err = ''; renderPP(); } else closePP(); }
  else if (a === 'cancel') closePP();
  else if (a === 'write') writeTo(st.login);
  else if (a === 'add') openAdd(st.login);
  else if (a === 'review') openReq(st.login);
  else if (a === 'access') openEdit(st.login);
  else if (a === 'perm') { st.form.perms[b.dataset.k] = Number(b.dataset.v); renderPP(); }
  else if (a === 'days') { st.form.days = Number(b.dataset.d); renderPP(); }
  else if (a === 'chat') { st.form.chat = b.dataset.v === '1'; renderPP(); }
  else if (a === 'grp') { st.form.group = b.dataset.g === 'new' ? 'new' : Number(b.dataset.g); renderPP(); }
  else if (a === 'send' || a === 'accept' || a === 'decline' || a === 'save' || a === 'delme' || a === 'delboth') submit(a);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (!t) return;
  if (t.id === 'sc-q') onQuery(t.value);
  else if (t.id === 'pp-ng' && st && st.form) st.form.ng = t.value;
});

/* Свайп влево или долгое нажатие на карточке */
document.addEventListener('pointerdown', e => {
  const t = e.target;
  if (!t || !t.closest) return;
  const w = t.closest('#setup-chat-page .pp-sw');
  if (!w || t.closest('.pp-acts')) return;
  if (g && g.timer) clearTimeout(g.timer);
  g = {w, x: e.clientX, y: e.clientY, fired: false, moved: false, timer: 0};
  g.timer = setTimeout(() => { if (g && !g.moved && !g.fired) { g.fired = true; setOpen(g.w, true); } }, 450);
}, true);
document.addEventListener('pointermove', e => {
  if (!g) return;
  const dx = e.clientX - g.x, dy = e.clientY - g.y;
  if (Math.abs(dx) > 8 || Math.abs(dy) > 8) { g.moved = true; clearTimeout(g.timer); }
  if (g.fired) return;
  if (dx < -36 && Math.abs(dx) > Math.abs(dy) * 1.3) { g.fired = true; setOpen(g.w, true); }
  else if (dx > 36 && Math.abs(dx) > Math.abs(dy) * 1.3 && g.w.classList.contains('open')) { g.fired = true; setOpen(g.w, false); }
}, true);
const endG = () => { if (!g) return; clearTimeout(g.timer); if (g.fired) supp = Date.now(); g = null; };
document.addEventListener('pointerup', endG, true);
document.addEventListener('pointercancel', endG, true);
document.addEventListener('contextmenu', e => { if (e.target && e.target.closest && e.target.closest('#setup-chat-page .pp-sw')) e.preventDefault(); }, true);
window.addEventListener('click', e => {
  const t = e.target;
  if (!t || !t.closest) return;
  const w = t.closest('#setup-chat-page .pp-sw');
  if (!w) { if (openSw) closeSw(); return; }
  if (t.closest('.pp-acts')) return;
  if (Date.now() - supp < 600) { e.stopPropagation(); e.preventDefault(); return; }
  if (w.classList.contains('open')) { e.stopPropagation(); e.preventDefault(); setOpen(w, false); }
}, true);

function watch() {
  const page = $('setup-chat-page');
  if (st && (!page || page.hidden)) closePP();
  if (!page) return;
  if (obsPage !== page) {
    obsPage = page;
    new MutationObserver(stripAt).observe(page, {childList: true, subtree: true});
    let q = 0;
    new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; sync(); }); }).observe(page, {childList: true, subtree: true});
  }
  sync();
}
setInterval(watch, 700);
setInterval(() => { const page = $('setup-chat-page'); if (page && !page.hidden && authNow() && !document.hidden) refreshFL(true); }, 6000);
})();
