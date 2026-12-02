/* «Чат»: поиск аккаунтов по мере ввода, добавление в друзья с выбором доступов и группы, ответ на запрос.
   Живёт поверх страницы чата (chat-nav.js): добавляет блоки в #setup-chat-page и свою панель #sc-pp.
   Пока люди не друзья, между ними доступен только чат; разделы по умолчанию закрыты, пока не выданы доступы.
   API: /api/users/search, /api/friends/list, /api/friends/invite, /api/friends/accept, /api/friends/respond, /api/friends/groups*. */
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
const normQ = q => String(q || '').trim().replace(/^@+/, '').toLowerCase();
const newForm = () => ({perms: {food: 0, sport: 0, habits: 0, profile: 0}, days: 0, group: 0, ng: ''});

const css = document.createElement('style');
css.id = 'setup-chat-people-css';
css.textContent = [
  '#setup-chat-page .sc-sec{margin:14px 2px 6px;font:800 11px/1.2 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#7f9b90}',
  '#setup-chat-page .pp-mut{padding:10px 4px;font-size:13px;color:#98b5aa}',
  '#setup-chat-page .pp-ff{flex:none;height:36px;padding:0 12px;border-radius:12px;border:1px solid rgba(147,197,255,.4);background:rgba(59,140,255,.12);color:#bfe0ff;font:700 12.5px system-ui,sans-serif;cursor:pointer}',
  '#setup-chat-page .pp-hint{flex:none;margin:0 14px 6px;padding:9px 12px;border-radius:12px;background:rgba(59,140,255,.12);border:1px solid rgba(147,197,255,.25);font-size:13px;line-height:1.4;color:#d4e6ff}',
  '#setup-chat-page .pp-hint[hidden]{display:none}',
  '#setup-chat-page .pp-hint button{display:inline-block;margin:6px 8px 0 0;min-height:34px;padding:0 14px;border-radius:10px;border:0;background:#3b8cff;color:#fff;font:800 12.5px system-ui,sans-serif;cursor:pointer}',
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
  '#sc-pp .pp-ok{margin:10px 0;padding:10px 12px;border-radius:12px;background:rgba(59,140,255,.14);border:1px solid rgba(147,197,255,.3);font-size:13.5px}',
  '#sc-pp .pp-err{min-height:18px;margin:8px 0 0;font-size:13px;line-height:1.35;color:#ff8a7a}',
  '#sc-pp .pp-btn{display:block;width:100%;min-height:48px;margin:10px 0 0;border-radius:14px;border:1px solid rgba(147,197,255,.3);background:rgba(255,255,255,.05);color:#eef7f2;font:800 15px system-ui,sans-serif;cursor:pointer}',
  '#sc-pp .pp-btn.pri{border:0;background:linear-gradient(135deg,#bfe0ff,#3b8cff);color:#04152e}',
  '#sc-pp .pp-btn.bad{color:#ff8a7a;border-color:rgba(255,138,122,.45)}',
  '#sc-pp .pp-btn:disabled{opacity:.5}',
  '#sc-pp .pp-prow{margin:12px 0}',
  '#sc-pp .pp-prow>b{display:block;margin:0 0 6px;font-size:13px}',
  '#sc-pp .pp-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}',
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

let FL = null, GR = null, lastFL = 0, srv = {}, sres = [], sSeq = 0, sTimer = 0, sLoading = false, sQuery = '', st = null, busy = false, obsPage = null;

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

async function refreshFL(force) {
  if (!authNow()) return;
  if (!force && Date.now() - lastFL < 3000) return;
  lastFL = Date.now();
  try {
    FL = await req('/api/friends/list');
  } catch (e) { return; }
  paintInvites(); paintFound(); paintHint();
  if (st && st.view === 'user') renderPP();
}
async function loadGroups() {
  try { const j = await req('/api/friends/groups'); GR = (j.groups || []).filter(g => g.kind === 'share'); } catch (e) { GR = GR || []; }
  if (st && st.view !== 'user') refreshForm();
}

/* ---------- Блоки на странице чата ---------- */
function rowHTML(login, sub, act, extra) {
  return '<button type="button" class="sc-row" data-pp="' + act + '" data-login="' + esc(login) + '"><span class="sc-av">' + esc(String(login).slice(0, 1).toUpperCase()) + '</span><span class="sc-tx"><b>@' + esc(login) + '</b><small>' + esc(sub) + '</small></span>' + (extra ? '<span class="sc-meta">' + extra + '</span>' : '') + '</button>';
}
function paintInvites() {
  const el = $('sc-people');
  if (!el) return;
  const inv = FL ? (FL.invites_in || []) : [];
  if (sQuery || !inv.length) { setHTML(el, ''); return; }
  setHTML(el, '<div class="sc-sec">Запросы в друзья · ' + inv.length + '</div>' + inv.map(i => rowHTML(i.login, 'Хочет добавить вас в друзья', 'req', '<span class="sc-u">Новый</span>')).join(''));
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
function sync() {
  const page = $('setup-chat-page');
  if (!page || page.hidden || !authNow()) return;
  const q = $('sc-q'), list = $('sc-list');
  if (q && list) {
    if (!$('sc-people')) { const d = document.createElement('div'); d.id = 'sc-people'; list.before(d); paintInvites(); }
    if (!$('sc-found')) { const d = document.createElement('div'); d.id = 'sc-found'; list.after(d); paintFound(); }
    if (q.placeholder !== 'Найти аккаунт по логину') q.placeholder = 'Найти аккаунт по логину';
    const head = page.querySelector('.sc-head');
    if (head && hasFF() && !head.querySelector('.pp-ff')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pp-ff'; b.dataset.pp = 'ff'; b.textContent = 'Доступы';
      head.append(b);
    }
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
  if (SEC.some(([k]) => f.perms[k] > 0)) h += '<div class="pp-prow"><b>Срок доступа</b><div class="pp-chips">' + DAYS.map(([d, t]) => '<button type="button" class="' + (f.days === d ? 'on' : '') + '" data-pp="days" data-d="' + d + '">' + t + '</button>').join('') + '</div></div>';
  h += '<div class="pp-prow"><b>Группа</b><div class="pp-chips"><button type="button" class="' + (f.group === 0 ? 'on' : '') + '" data-pp="grp" data-g="0">Без группы</button>' + (GR || []).map(g => '<button type="button" class="' + (f.group === g.id ? 'on' : '') + '" data-pp="grp" data-g="' + g.id + '">' + esc(g.name) + '</button>').join('') + '<button type="button" class="' + (f.group === 'new' ? 'on' : '') + '" data-pp="grp" data-g="new">＋ Новая</button></div>' + (f.group === 'new' ? '<input type="text" id="pp-ng" maxlength="30" placeholder="Название группы" autocomplete="off" value="' + esc(f.ng) + '">' : '') + '</div>';
  return h;
}
function refreshForm() { const f = $('pp-form'); if (f && st && st.form) f.innerHTML = formHTML(); }
function userBody(r) {
  const lg = st.login;
  let h = '<div class="pp-card"><span class="pp-av">' + esc(lg.slice(0, 1).toUpperCase()) + '</span><b>@' + esc(lg) + '</b><small>' + REL[r.k] + '</small></div>';
  if (st.flash) h += '<div class="pp-ok">' + esc(st.flash) + '</div>';
  const txt = {
    none: 'Вы пока не друзья: доступен только чат, остальные разделы закрыты. Добавьте в друзья и выберите, что ему открыть.',
    out: 'Запрос отправлен. Пока @' + lg + ' его не принял, доступен только чат.',
    in: '@' + lg + ' хочет добавить вас в друзья. Рассмотрите запрос и выберите, что открыть ему: по умолчанию всё закрыто.',
    friend: 'Вы друзья. Чат доступен всегда, доступы к разделам настраиваются отдельно.'
  }[r.k];
  h += '<p class="pp-t">' + esc(txt) + '</p>';
  if (st.err) h += '<p class="pp-err">' + esc(st.err) + '</p>';
  h += '<button type="button" class="pp-btn pri" data-pp="write">Написать</button>';
  if (r.k === 'none') h += '<button type="button" class="pp-btn" data-pp="add">Добавить в друзья</button>';
  if (r.k === 'in') h += '<button type="button" class="pp-btn" data-pp="review">Рассмотреть запрос</button>';
  if (r.k === 'friend' && hasFF()) h += '<button type="button" class="pp-btn" data-pp="access">Доступы и группы</button>';
  return h;
}
function renderPP() {
  if (!st) return;
  const p = pp(), lg = st.login, r = relOf(lg);
  let title = '@' + lg, body = '';
  if (st.view === 'user') body = userBody(r);
  else if (st.view === 'add') {
    title = 'Добавить @' + lg;
    body = '<p class="pp-t">Выберите, что откроете @' + esc(lg) + ', и группу. По умолчанию всё закрыто. Пока запрос не принят, доступен только чат.</p><div id="pp-form">' + formHTML() + '</div><p class="pp-err">' + esc(st.err || '') + '</p><button type="button" class="pp-btn pri" data-pp="send"' + (busy ? ' disabled' : '') + '>Отправить запрос</button>';
  } else {
    title = 'Запрос от @' + lg;
    const mine = openList(st.perms);
    body = '<p class="pp-t">@' + esc(lg) + ' хочет добавить вас в друзья' + (mine ? ' и открывает вам: ' + esc(mine) : ' (разделы вам не открывает)') + '.</p><p class="pp-t">Настройте, что откроете ему вы. По умолчанию всё закрыто: можно принять только в друзья.</p><div id="pp-form">' + formHTML() + '</div><p class="pp-err">' + esc(st.err || '') + '</p><button type="button" class="pp-btn pri" data-pp="accept"' + (busy ? ' disabled' : '') + '>Принять</button><button type="button" class="pp-btn bad" data-pp="decline"' + (busy ? ' disabled' : '') + '>Отклонить</button>';
  }
  p.innerHTML = '<div class="pp-head"><button type="button" class="pp-back" data-pp="back" aria-label="Назад">' + BACK + '</button><div class="pp-title">' + esc(title) + '</div></div><div class="pp-body">' + body + '</div>';
}
function openUser(login) { st = {view: 'user', login, form: null, flash: '', err: '', perms: null, reqId: 0}; renderPP(); refreshFL(true); }
function openAdd(login) { st = {view: 'add', login, form: newForm(), flash: '', err: '', perms: null, reqId: 0}; renderPP(); loadGroups(); }
function openReq(login) {
  const r = relOf(login);
  const id = r.id || (srv[login.toLowerCase()] || {}).invite_id;
  if (!id) { openUser(login); return; }
  st = {view: 'req', login, form: newForm(), flash: '', err: '', perms: r.perms || null, reqId: id};
  renderPP(); loadGroups();
}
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
    const gid = await resolveGroup();
    const days = anyPerm(f) && f.days ? f.days : null;
    if (kind === 'send') {
      await req('/api/friends/invite', {login: lg, perms: f.perms, days, chat: true});
      if (gid) {
        const l = await req('/api/friends/list');
        const s = (l.sharing || []).find(x => x.login.toLowerCase() === lg.toLowerCase());
        if (s) await req('/api/friends/groups/assign', {access_id: s.id, group_id: gid});
      }
      st.flash = 'Запрос отправлен @' + lg + '. Пока он не принят, доступен только чат.';
    } else if (kind === 'accept') {
      await req('/api/friends/accept', {id: st.reqId, perms: f.perms, days, chat: true, group_id: gid || null});
      st.flash = 'Вы теперь друзья с @' + lg + '.';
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
  else if (a === 'ff') { if (hasFF()) window.FoodFriends.open(); }
  else if (!st) return;
  else if (a === 'back') { if (st.view === 'add' || st.view === 'req') { st.view = 'user'; st.form = null; st.err = ''; renderPP(); } else closePP(); }
  else if (a === 'write') writeTo(st.login);
  else if (a === 'add') openAdd(st.login);
  else if (a === 'review') openReq(st.login);
  else if (a === 'access') { closePP(); if (hasFF()) window.FoodFriends.open(); }
  else if (a === 'perm') { st.form.perms[b.dataset.k] = Number(b.dataset.v); renderPP(); }
  else if (a === 'days') { st.form.days = Number(b.dataset.d); renderPP(); }
  else if (a === 'grp') { st.form.group = b.dataset.g === 'new' ? 'new' : Number(b.dataset.g); renderPP(); }
  else if (a === 'send') submit('send');
  else if (a === 'accept') submit('accept');
  else if (a === 'decline') submit('decline');
});
document.addEventListener('input', e => {
  const t = e.target;
  if (!t) return;
  if (t.id === 'sc-q') onQuery(t.value);
  else if (t.id === 'pp-ng' && st && st.form) st.form.ng = t.value;
});

function watch() {
  const page = $('setup-chat-page');
  if (st && (!page || page.hidden)) closePP();
  if (!page) return;
  if (obsPage !== page) {
    obsPage = page;
    let q = 0;
    new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; sync(); }); }).observe(page, {childList: true, subtree: true});
  }
  sync();
}
setInterval(watch, 700);
setInterval(() => { const page = $('setup-chat-page'); if (page && !page.hidden && authNow() && !document.hidden) refreshFL(true); }, 6000);
})();
