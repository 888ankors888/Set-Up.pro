(() => {
'use strict';
const API = 'https://food-pro-api.onrender.com';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const auth = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
const LB = { free: 'Free', pro: 'Pro', admin: 'Admin', blocked: 'Заблокирован' };
const OLD = { paid: 'pro', trial: 'pro', vip: 'pro', expired: 'free' };
const tm = ts => new Date(ts * 1000).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const say = m => { const t = $('#toast'); if (!t) return; t.textContent = m; t.style.display = 'block'; clearTimeout(say.t); say.t = setTimeout(() => { t.style.display = 'none'; }, 2200); };
const S = { uid: 0, login: '', last: 0, fs: '' };

async function api(path, body) {
  const a = auth();
  const r = await fetch(API + path, { method: body ? 'POST' : 'GET', headers: Object.assign({ 'Content-Type': 'application/json' }, a ? { Authorization: 'Bearer ' + a.token } : {}), body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера'); e.status = r.status; throw e; }
  return j;
}

const css = document.createElement('style');
css.textContent = '.s-pro{background:rgba(94,230,160,.15);color:var(--ok)}.s-admin{background:rgba(198,248,92,.18);color:var(--lime)}.sp-n{display:inline-block;min-width:18px;margin-left:6px;padding:0 6px;border-radius:99px;background:#ff5a5a;color:#fff;font-size:11px;font-weight:800;line-height:18px;text-align:center}.sp-n[hidden]{display:none}.sp-th{display:flex;flex-direction:column;gap:6px;margin:10px 0;max-height:55vh;overflow-y:auto}.sp-m{max-width:82%;padding:8px 11px;border-radius:14px;font-size:14px;overflow-wrap:anywhere}.sp-m.me{align-self:flex-end;background:var(--lime);color:#0a1914}.sp-m.th{align-self:flex-start;background:var(--s2);border:1px solid var(--ln)}.sp-m i{display:block;font-style:normal;font-size:10.5px;opacity:.65;margin-top:2px}.sp-comp{display:flex;gap:8px}.sp-comp input{flex:1}';
document.head.append(css);

function fixBadges() {
  document.querySelectorAll('.badge').forEach(b => {
    const m = /\bs-(\w+)/.exec(b.className);
    if (!m) return;
    const k = OLD[m[1]] || m[1];
    if (!LB[k]) return;
    if (k !== m[1]) b.className = 'badge s-' + k;
    if (b.textContent !== LB[k]) b.textContent = LB[k];
  });
}

function fixSelects() {
  const f = $('#fs');
  if (f && !f.dataset.fx) {
    f.dataset.fx = '1';
    f.innerHTML = '<option value="">Все статусы</option>' + Object.keys(LB).map(k => '<option value="' + k + '">' + LB[k] + '</option>').join('');
    f.value = LB[S.fs] ? S.fs : '';
  }
  const m = $('#ms');
  if (m && !m.dataset.fx) {
    m.dataset.fx = '1';
    const save = $('#msave');
    if (save) save.disabled = true;
    m.innerHTML = Object.keys(LB).map(k => '<option value="' + k + '">' + LB[k] + '</option>').join('');
    const kv = document.querySelector('#dlg .kv b');
    api('/api/admin/user/' + (kv ? kv.textContent.trim() : '')).then(r => {
      const s = OLD[r.user.status_raw] || r.user.status_raw;
      m.value = LB[s] ? s : 'free';
      if (save) save.disabled = false;
    }).catch(() => say('Не удалось загрузить статус, закройте окно и откройте снова'));
  }
}

async function fixOverview() {
  const card = [...document.querySelectorAll('#view .card')].find(c => { const h = c.querySelector('h3'); return h && h.textContent.trim() === 'Подписки'; });
  if (!card || card.dataset.fx) return;
  card.dataset.fx = '1';
  try {
    const o = await api('/api/admin/overview'), total = Math.max(1, o.total);
    card.innerHTML = '<h3>Подписки</h3>' + ['pro', 'free', 'admin', 'blocked'].map(k => '<div class="frow"><span><span class="badge s-' + k + '">' + LB[k] + '</span><b>' + (o.statuses[k] || 0) + '</b></span><em><i style="width:' + Math.round((o.statuses[k] || 0) / total * 100) + '%"></i></em></div>').join('');
  } catch (e) {}
}

function setUnread(n) { const e = $('#sp-n'); if (e) { e.textContent = n; e.hidden = !n; } }
async function unread() { if (!auth()) return; try { const r = await api('/api/admin/support'); setUnread(r.unread); } catch (e) {} }

function addTab() {
  const t = $('#tabs');
  if (!t || t.querySelector('[data-sp]')) return;
  const b = document.createElement('button');
  b.dataset.sp = '1';
  b.innerHTML = 'Поддержка<span class="sp-n" id="sp-n" hidden></span>';
  if ($('#sp-root')) b.classList.add('on');
  t.append(b);
  unread();
}

const toBytes = s => { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
async function enablePush() {
  try {
    if (await Notification.requestPermission() !== 'granted') { say('Уведомления не разрешены'); return; }
    await navigator.serviceWorker.register('sw.js');
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) { const k = await api('/api/push/key'); sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(k.key) }); }
    await api('/api/push/subscribe', sub.toJSON());
    say('Уведомления включены');
    const b = $('#sp-push'); if (b) b.remove();
  } catch (e) { say(e.message || 'Не удалось включить уведомления'); }
}
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && Notification.permission !== 'granted';

async function renderList() {
  const v = $('#view');
  v.onclick = null;
  S.uid = 0;
  v.innerHTML = '<div id="sp-root"><div class="empty">Загрузка…</div></div>';
  try {
    const r = await api('/api/admin/support');
    const root = $('#sp-root');
    if (!root) return;
    setUnread(r.unread);
    root.innerHTML = (canPush() ? '<button class="btn" id="sp-push" style="width:100%;margin:10px 0">Включить уведомления об обращениях</button>' : '') +
      (r.items.length ? r.items.map(x => '<div class="user" data-uid="' + x.user_id + '" data-lg="' + esc(x.login) + '"><div><b>@' + esc(x.login) + '</b><br><small>' + (x.mine ? 'Вы: ' : '') + esc(x.last) + '</small></div><div style="text-align:right">' + (x.blocked ? '<span class="badge s-blocked">Заблокирован</span>' : '') + (x.unread ? '<span class="sp-n">' + x.unread + '</span>' : '') + '<br><small>' + tm(x.ts) + '</small></div></div>').join('') : '<div class="empty">Обращений пока нет. Они появятся, когда заблокированный пользователь напишет в поддержку.</div>');
    root.onclick = e => {
      if (e.target.closest('#sp-push')) { enablePush(); return; }
      const u = e.target.closest('[data-uid]');
      if (u) openThread(+u.dataset.uid, u.dataset.lg);
    };
  } catch (e) { const root = $('#sp-root'); if (root) root.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; }
}

function paintThread(r, force) {
  const th = $('#sp-th');
  if (!th) return;
  const last = r.messages.length ? r.messages[r.messages.length - 1].id : 0;
  if (!force && last === S.last) return;
  S.last = last;
  th.innerHTML = r.messages.length ? r.messages.map(m => '<div class="sp-m ' + (m.mine ? 'me' : 'th') + '">' + esc(m.body) + '<i>' + tm(m.ts) + '</i></div>').join('') : '<div class="empty">Сообщений нет</div>';
  th.scrollTop = th.scrollHeight;
}

async function openThread(uid, login) {
  S.uid = uid; S.login = login; S.last = -1;
  const root = $('#sp-root');
  if (!root) return;
  root.innerHTML = '<div class="bar" style="margin:10px 0"><button class="btn" id="sp-back">←</button><b>@' + esc(login) + '</b><span id="sp-st"></span></div><div class="sp-th" id="sp-th"><div class="empty">Загрузка…</div></div><div class="sp-comp"><input id="sp-in" maxlength="2000" placeholder="Ответ пользователю" autocomplete="off"><button class="btn pri" id="sp-send">Отправить</button></div><button class="btn pri" id="sp-unb" hidden style="width:100%;margin-top:10px">Снять блокировку и восстановить статус</button><p class="note">Статус пользователя меняется в разделе «Пользователи»: чтобы вернуть доступ, смените «Заблокирован» на Free или Pro.</p>';
  root.onclick = e => { if (e.target.closest('#sp-back')) { renderList(); } else if (e.target.closest('#sp-send')) { send(); } else if (e.target.closest('#sp-unb')) { unblock(); } };
  $('#sp-in').onkeydown = e => { if (e.key === 'Enter') send(); };
  await refreshThread(true);
}

async function refreshThread(force) {
  if (!S.uid) return;
  try {
    const r = await api('/api/admin/support/thread?user_id=' + S.uid);
    const st = $('#sp-st'), ub = $('#sp-unb');
    if (st) st.innerHTML = r.blocked ? '<span class="badge s-blocked">Заблокирован</span>' : '<span class="badge s-free">Free</span>';
    if (ub) ub.hidden = !r.blocked;
    paintThread(r, force);
  } catch (e) { say(e.message); }
}

async function unblock() {
  if (!S.uid || !confirm('Снять блокировку с @' + S.login + ' и вернуть прежний статус?')) return;
  try {
    const r = await api('/api/admin/support/unblock', { user_id: S.uid });
    say('Блокировка снята, статус: ' + (LB[r.status] || r.status));
    await refreshThread(true);
  } catch (e) { say(e.message); }
}

async function send() {
  const i = $('#sp-in'), t = i ? i.value.trim() : '';
  if (!t || !S.uid) return;
  i.value = '';
  try { await api('/api/admin/support/reply', { user_id: S.uid, body: t }); await refreshThread(true); } catch (e) { say(e.message); i.value = t; }
}

document.addEventListener('click', e => {
  if (e.target.closest('[data-sp]')) {
    document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x.dataset.sp === '1'));
    renderList();
  } else if (e.target.closest('[data-seg]')) S.fs = '';
});
document.addEventListener('change', e => { if (e.target.id === 'fs') S.fs = e.target.value; });

let raf = 0;
new MutationObserver(() => {
  if (raf) return;
  raf = requestAnimationFrame(() => { raf = 0; fixBadges(); fixSelects(); fixOverview(); addTab(); });
}).observe(document.body, { childList: true, subtree: true });
setInterval(() => { if (document.hidden) return; if ($('#sp-th')) refreshThread(false); else unread(); }, 6000);
})();
