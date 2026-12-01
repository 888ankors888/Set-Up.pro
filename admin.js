(() => {
'use strict';
const API = 'https://food-pro-api.onrender.com';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const auth = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
const nf = n => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(n || 0);
const LBL = { free: 'Без подписки', trial: 'Пробный', paid: 'Оплачено', vip: 'VIP', expired: 'Истекла', blocked: 'Заблокирован' };
const SEG = { '': 'Все', expiring: 'Истекает в 7 дней', expired: 'Истекла', inactive: 'Не активны 14+ дней', nodata: 'Без активности', new7: 'Новые за 7 дней', paying: 'Платящие', trial: 'Пробный период' };
const badge = s => '<span class="badge s-' + s + '">' + (LBL[s] || s) + '</span>';
const dt = ts => ts ? new Date(ts * 1000).toLocaleDateString('ru-RU') : '—';
const ago = ts => { if (!ts) return 'никогда'; const d = Math.floor((Date.now() / 1000 - ts) / 86400); return d <= 0 ? 'сегодня' : d === 1 ? 'вчера' : d + ' дн. назад'; };
const toast = m => { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => { t.style.display = 'none'; }, 2200); };
const money = o => Object.keys(o || {}).length ? Object.entries(o).map(([c, v]) => nf(v) + ' ' + c).join(' · ') : '0';

async function api(path, body) {
  const a = auth();
  const r = await fetch(API + path, { method: body ? 'POST' : 'GET', headers: Object.assign({ 'Content-Type': 'application/json' }, a ? { Authorization: 'Bearer ' + a.token } : {}), body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера'); e.status = r.status; throw e; }
  return j;
}

const st = { tab: 'overview', ov: null, users: null, q: '', status: '', seg: '', sort: 'created', page: 1, pays: null, busy: false };
const root = $('#root');

function gate(msg, withForm) {
  root.innerHTML = '<div class="wrap gate"><div class="card"><h3>Администратор Set-Up</h3><p class="note">' + esc(msg) + '</p>' +
    (withForm ? '<form id="lf"><label>Логин</label><input name="l" autocomplete="username" autocapitalize="none" required><label>Пароль</label><input name="p" type="password" autocomplete="current-password" required><p class="err" id="le"></p><button class="btn pri" style="width:100%">Войти</button></form>' : '<button class="btn" id="lo" style="width:100%">Выйти и войти другим аккаунтом</button>') +
    '<p class="note"><a href="index.html?app=1" style="color:var(--lime)">← В приложение</a></p></div></div>';
  const f = $('#lf');
  if (f) f.onsubmit = async e => {
    e.preventDefault(); $('#le').textContent = '';
    try {
      let r = await api('/api/auth/login', { login: f.l.value.trim(), password: f.p.value });
      if (r.need_2fa) { const code = prompt('Код из письма (' + r.email + ')'); if (!code) return; r = await api('/api/auth/login/2fa', { challenge: r.challenge, code: code.trim() }); }
      localStorage.setItem('setup_auth', JSON.stringify({ token: r.token, login: r.login }));
      init();
    } catch (x) { $('#le').textContent = x.message; }
  };
  const lo = $('#lo');
  if (lo) lo.onclick = () => { localStorage.removeItem('setup_auth'); init(); };
}

async function init() {
  if (!auth()) { gate('Войдите в аккаунт администратора.', true); return; }
  try {
    const me = await api('/api/admin/me');
    if (!me.admin) { gate('Этот аккаунт не является администратором.', false); return; }
  } catch (e) {
    if (e.status === 401) { localStorage.removeItem('setup_auth'); gate('Сессия закончилась, войдите снова.', true); return; }
    gate('Нет связи с сервером: ' + e.message, false); return;
  }
  shell();
  load();
}

function shell() {
  root.innerHTML = '<header class="top"><div class="wrap"><div class="bar"><div class="logo">Set-Up <b>Admin</b></div><span class="who">' + esc(auth().login) + '</span><button class="btn" id="toapp">В приложение</button></div><nav class="tabs" id="tabs"></nav></div></header><main class="wrap" id="view"></main>';
  $('#toapp').onclick = () => { localStorage.setItem('setup_admin_mode', 'app'); location.href = 'index.html?app=1'; };
  tabsRender();
}
function tabsRender() {
  const T = [['overview', 'Обзор'], ['users', 'Пользователи'], ['pay', 'Платежи'], ['tools', 'Инструменты']];
  $('#tabs').innerHTML = T.map(([k, n]) => '<button data-t="' + k + '" class="' + (st.tab === k ? 'on' : '') + '">' + n + '</button>').join('');
  $('#tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; st.tab = b.dataset.t; tabsRender(); load(); };
}
async function load() {
  const v = $('#view');
  v.innerHTML = '<div class="empty">Загрузка…</div>';
  try {
    if (st.tab === 'overview') { st.ov = await api('/api/admin/overview'); renderOv(); }
    else if (st.tab === 'users') { await loadUsers(); }
    else if (st.tab === 'pay') { st.pays = await api('/api/admin/payments?limit=150'); if (!st.ov) st.ov = await api('/api/admin/overview'); renderPay(); }
    else renderTools();
  } catch (e) { if (e.status === 401 || e.status === 403) init(); else v.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; }
}

function kpi(t, v, s) { return '<div class="kpi"><small>' + t + '</small><b>' + v + '</b>' + (s ? '<i>' + s + '</i>' : '') + '</div>'; }
function renderOv() {
  const o = st.ov, max = Math.max(1, ...o.signups.map(x => x.n)), f0 = Math.max(1, o.funnel[0].n);
  const att = o.attention;
  const rev30 = Object.fromEntries(Object.entries(o.revenue).map(([c, v]) => [c, v.last30]));
  const revAll = Object.fromEntries(Object.entries(o.revenue).map(([c, v]) => [c, v.total]));
  $('#view').innerHTML =
    '<div class="grid">' + kpi('Пользователи', nf(o.total), '+' + o.new_7d + ' за 7 дн.') + kpi('Активны сегодня', nf(o.dau), 'DAU') + kpi('За неделю', nf(o.wau), 'WAU') + kpi('За месяц', nf(o.mau), 'MAU') +
    kpi('Удержание 7 дн.', o.retention7 == null ? '—' : o.retention7 + '%', 'кто старше 7 дн. и активен') + kpi('Платящие', nf(o.payers), 'конверсия ' + o.conversion + '%') +
    kpi('Доход 30 дн.', esc(money(rev30)), 'всего ' + esc(money(revAll))) + kpi('Двойная защита', nf(o.twofa), 'почт указано: ' + o.emails) + '</div>' +
    '<div class="card"><h3>Требуют внимания</h3><div class="chips">' +
    [['expiring', 'Истекает подписка в 7 дней'], ['expired', 'Подписка истекла'], ['trial', 'На пробном периоде'], ['inactive', 'Перестали заходить 14+ дн.'], ['nodata', 'Зарегистрировались, но не начали']].map(([k, n]) => '<button class="chip" data-seg="' + k + '">' + n + '<b>' + (att[k] || 0) + '</b></button>').join('') + '</div></div>' +
    '<div class="two"><div class="card"><h3>Регистрации за 30 дней (всего ' + o.new_30d + ')</h3><div class="chart">' + o.signups.map(x => '<div title="' + x.d + ': ' + x.n + '" style="height:' + Math.round(x.n / max * 100) + '%"></div>').join('') + '</div><div class="chart-l"><span>' + o.signups[0].d.slice(5) + '</span><span>' + o.signups[29].d.slice(5) + '</span></div></div>' +
    '<div class="card"><h3>Подписки</h3>' + ['paid', 'vip', 'trial', 'free', 'expired', 'blocked'].map(k => '<div class="frow"><span>' + badge(k) + '<b>' + (o.statuses[k] || 0) + '</b></span><em><i style="width:' + Math.round((o.statuses[k] || 0) / Math.max(1, o.total) * 100) + '%"></i></em></div>').join('') + '</div></div>' +
    '<div class="card"><h3>Воронка активации</h3>' + o.funnel.map(x => '<div class="frow"><span>' + esc(x.k) + '<b>' + x.n + ' · ' + Math.round(x.n / f0 * 100) + '%</b></span><em><i style="width:' + Math.round(x.n / f0 * 100) + '%"></i></em></div>').join('') + '<p class="note">Показатели активности считаются по дате последней синхронизации данных аккаунта, это приблизительный сигнал. Средний объём данных: ' + o.avg_size_kb + ' КБ.</p></div>';
  $('#view').onclick = e => { const b = e.target.closest('[data-seg]'); if (!b) return; st.seg = b.dataset.seg; st.status = ''; st.q = ''; st.page = 1; st.tab = 'users'; tabsRender(); load(); };
}

async function loadUsers() {
  const qs = new URLSearchParams({ q: st.q, status: st.status, seg: st.seg, sort: st.sort, page: st.page, per: 40 });
  st.users = await api('/api/admin/users?' + qs);
  renderUsers();
}
function renderUsers() {
  const u = st.users, pages = Math.max(1, Math.ceil(u.total / u.per));
  $('#view').innerHTML = '<div class="filters"><input id="fq" placeholder="Поиск: логин, почта, заметка, тег" value="' + esc(st.q) + '">' +
    '<select id="fs"><option value="">Все статусы</option>' + Object.keys(LBL).map(k => '<option value="' + k + '"' + (st.status === k ? ' selected' : '') + '>' + LBL[k] + '</option>').join('') + '</select>' +
    '<select id="fg">' + Object.entries(SEG).map(([k, n]) => '<option value="' + k + '"' + (st.seg === k ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
    '<select id="fo" style="grid-column:1/-1">' + [['created', 'По дате регистрации'], ['last', 'По последней активности'], ['entries', 'По числу записей питания'], ['size', 'По объёму данных']].map(([k, n]) => '<option value="' + k + '"' + (st.sort === k ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>' +
    '<p class="note">Найдено: ' + u.total + '</p>' +
    (u.items.length ? u.items.map(r => '<div class="user" data-id="' + r.id + '"><div><b>' + esc(r.login) + '</b><br><small>' + (r.tags.map(t => '<span class="tag">' + esc(t) + '</span>').join('')) + (r.note ? esc(r.note.slice(0, 60)) : '') + '</small></div><div style="text-align:right">' + badge(r.status) + '<br><small>' + (r.paid_until ? 'до ' + dt(r.paid_until) : '') + '</small></div><div class="m"><span>Визит: ' + ago(r.last_sync) + '</span><span>Рег.: ' + dt(r.created) + '</span><span>Записей: ' + r.entries + '</span><span>Привычек дн.: ' + r.habit_days + '</span><span>' + (r.sport ? 'Спорт ✓' : 'Спорт —') + '</span></div></div>').join('') : '<div class="empty">Никого не найдено</div>') +
    '<div class="bar" style="justify-content:center;margin-top:12px"><button class="btn" id="pp"' + (st.page <= 1 ? ' disabled' : '') + '>←</button><span class="note">' + st.page + ' / ' + pages + '</span><button class="btn" id="pn"' + (st.page >= pages ? ' disabled' : '') + '>→</button></div>';
  let tm = 0;
  $('#fq').oninput = e => { st.q = e.target.value; st.page = 1; clearTimeout(tm); tm = setTimeout(() => loadUsers().then(() => { const i = $('#fq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }), 350); };
  $('#fs').onchange = e => { st.status = e.target.value; st.page = 1; loadUsers(); };
  $('#fg').onchange = e => { st.seg = e.target.value; st.page = 1; loadUsers(); };
  $('#fo').onchange = e => { st.sort = e.target.value; st.page = 1; loadUsers(); };
  $('#pp').onclick = () => { st.page--; loadUsers(); };
  $('#pn').onclick = () => { st.page++; loadUsers(); };
  $('#view').onclick = e => { const b = e.target.closest('[data-id]'); if (b) openUser(+b.dataset.id); };
}

async function openUser(id) {
  const d = $('#dlg');
  d.innerHTML = '<div class="empty">Загрузка…</div>';
  if (!d.open) d.showModal();
  try {
    const r = await api('/api/admin/user/' + id), u = r.user;
    const until = u.paid_until ? new Date(u.paid_until * 1000).toISOString().slice(0, 10) : '';
    d.innerHTML = '<div class="dh"><div><h2>' + esc(u.login) + '</h2>' + badge(u.status) + '</div><button class="btn" data-x>✕</button></div>' +
      '<div class="kv"><span>ID</span><b>' + u.id + '</b><span>Регистрация</span><b>' + dt(u.created) + '</b><span>Последняя активность</span><b>' + ago(u.last_sync) + '</b><span>Почта</span><b>' + esc(u.email || '—') + '</b><span>2FA</span><b>' + (u.twofa ? 'да' : 'нет') + '</b><span>Активных сессий</span><b>' + r.sessions + '</b><span>Записей питания</span><b>' + u.entries + '</b><span>Дней с привычками</span><b>' + u.habit_days + '</b><span>План спорта</span><b>' + (u.sport ? 'есть' : 'нет') + '</b><span>Анкета</span><b>' + (u.profile ? 'заполнена' : 'нет') + '</b><span>Объём данных</span><b>' + Math.round(u.size / 1024) + ' КБ</b></div>' +
      '<label>Статус</label><select id="ms">' + Object.keys(LBL).filter(k => k !== 'expired').map(k => '<option value="' + k + '"' + (u.status_raw === k ? ' selected' : '') + '>' + LBL[k] + '</option>').join('') + '</select>' +
      '<div class="r2"><div><label>Тариф</label><input id="mp" value="' + esc(u.plan) + '" maxlength="40" placeholder="месяц / год"></div><div><label>Оплачено до</label><input id="mu" type="date" value="' + until + '"></div></div>' +
      '<label>Теги (через запятую)</label><input id="mt" value="' + esc(u.tags.join(', ')) + '" placeholder="партнёр, тестер, важный"><label>Заметка (видите только вы)</label><textarea id="mn" rows="3" maxlength="2000">' + esc(u.note) + '</textarea><p class="err" id="me"></p>' +
      '<button class="btn pri" id="msave" style="width:100%">Сохранить</button>' +
      '<div class="card" style="margin-top:14px"><h3>Добавить оплату</h3><div class="r2"><input id="pa" type="number" min="1" step="any" placeholder="Сумма"><input id="pc" value="RUB" maxlength="8"></div><div class="r2" style="margin-top:8px"><input id="pl" placeholder="Тариф" maxlength="40"><select id="pd"><option value="30">+30 дней</option><option value="90">+90 дней</option><option value="180">+180 дней</option><option value="365">+365 дней</option><option value="0">без продления</option></select></div><button class="btn" id="pay" style="width:100%;margin-top:8px">Записать оплату и продлить подписку</button>' +
      (r.payments.length ? r.payments.map(p => '<div class="pay"><span>' + dt(p.ts) + ' · ' + esc(p.plan || '—') + '</span><b>' + nf(p.amount) + ' ' + esc(p.currency) + '</b></div>').join('') : '<p class="note">Оплат пока нет</p>') + '</div>' +
      '<button class="btn bad" id="rev" style="width:100%">Завершить все сеансы пользователя</button>';
    d.querySelector('[data-x]').onclick = () => d.close();
    $('#msave').onclick = async () => {
      try {
        const pu = $('#mu').value ? Math.floor(new Date($('#mu').value + 'T23:59:59').getTime() / 1000) : null;
        await api('/api/admin/user/meta', { user_id: u.id, status: $('#ms').value, plan: $('#mp').value, paid_until: pu, note: $('#mn').value, tags: $('#mt').value.split(',').map(s => s.trim()).filter(Boolean) });
        toast('Сохранено'); d.close(); load();
      } catch (e) { $('#me').textContent = e.message; }
    };
    $('#pay').onclick = async () => {
      const a = parseFloat($('#pa').value);
      if (!(a > 0)) { $('#me').textContent = 'Укажите сумму'; return; }
      try { await api('/api/admin/payment', { user_id: u.id, amount: a, currency: $('#pc').value, plan: $('#pl').value, extend_days: +$('#pd').value }); toast('Оплата записана'); openUser(u.id); } catch (e) { $('#me').textContent = e.message; }
    };
    $('#rev').onclick = async () => { if (!confirm('Выйти со всех устройств этого пользователя?')) return; try { await api('/api/admin/user/revoke', { user_id: u.id }); toast('Сеансы завершены'); openUser(u.id); } catch (e) { $('#me').textContent = e.message; } };
  } catch (e) { d.innerHTML = '<div class="empty">' + esc(e.message) + '</div><button class="btn" data-x style="width:100%">Закрыть</button>'; d.querySelector('[data-x]').onclick = () => d.close(); }
}

function renderPay() {
  const o = st.ov, p = st.pays.items;
  $('#view').innerHTML = '<div class="grid">' + kpi('Доход 30 дн.', esc(money(Object.fromEntries(Object.entries(o.revenue).map(([c, v]) => [c, v.last30])))), '') + kpi('Доход всего', esc(money(Object.fromEntries(Object.entries(o.revenue).map(([c, v]) => [c, v.total])))), '') + kpi('Платящих', o.payers, 'конверсия ' + o.conversion + '%') + '</div>' +
    '<div class="card"><h3>По месяцам</h3>' + (o.revenue_months.length ? o.revenue_months.map(m => '<div class="pay"><span>' + m.m + '</span><b>' + nf(m.sum) + ' ' + esc(m.cur) + '</b></div>').join('') : '<p class="note">Платежей пока нет. Откройте пользователя → «Добавить оплату».</p>') + '</div>' +
    '<div class="card"><h3>Последние платежи</h3>' + (p.length ? p.map(x => '<div class="pay"><span>' + dt(x.ts) + ' · ' + esc(x.login) + ' · ' + esc(x.plan || '—') + '</span><b>' + nf(x.amount) + ' ' + esc(x.currency) + '</b></div>').join('') : '<p class="note">Пусто</p>') + '</div>';
}

function renderTools() {
  $('#view').innerHTML = '<div class="card"><h3>Экспорт</h3><p class="note">Список всех пользователей со статусами и метриками в CSV (открывается в Excel).</p><button class="btn pri" id="csv" style="width:100%">Скачать CSV</button></div>' +
    '<div class="card"><h3>Как пользоваться</h3><p class="note">Статусы (без подписки, пробный, оплачено, VIP, заблокирован), заметки и теги видите только вы: пользователи их не видят. Статус «Истекла» выставляется автоматически, когда дата «оплачено до» прошла. При записи оплаты с продлением статус становится «Оплачено», а срок суммируется с остатком.</p></div>';
  $('#csv').onclick = async () => {
    try {
      const r = await api('/api/admin/export');
      const cols = ['id', 'login', 'email', 'status', 'plan', 'paid_until', 'created', 'last_sync', 'entries', 'habit_days', 'sport', 'profile', 'twofa', 'tags', 'note'];
      const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const iso = t => t ? new Date(t * 1000).toISOString().slice(0, 10) : '';
      const lines = [cols.join(';')].concat(r.rows.map(x => cols.map(c => q(c === 'paid_until' || c === 'created' || c === 'last_sync' ? iso(x[c]) : c === 'tags' ? x.tags.join(',') : x[c])).join(';')));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
      a.download = 'setup-users-' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
    } catch (e) { toast(e.message); }
  };
}
init();
})();
