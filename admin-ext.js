/* Админ-панель: вкладка «Заявки» на продление подписки (подтвердить / отклонить). */
(() => {
'use strict';
const API = 'https://food-pro-api.onrender.com';
const auth = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function api(path, body) {
  const a = auth();
  const r = await fetch(API + path, { method: body ? 'POST' : 'GET', headers: Object.assign({ 'Content-Type': 'application/json' }, a ? { Authorization: 'Bearer ' + a.token } : {}), body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера');
  return j;
}
const dt = ts => ts ? new Date(ts * 1000).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
let btn = null;
function mark() {
  const tabs = document.getElementById('tabs');
  if (!tabs) return;
  btn = tabs.querySelector('[data-x="req"]');
  if (btn) return;
  btn = document.createElement('button');
  btn.dataset.x = 'req';
  btn.textContent = 'Заявки';
  btn.onclick = show;
  tabs.appendChild(btn);
  api('/api/admin/requests').then(r => { const n = r.items.filter(x => x.status === 'new').length; if (n && btn) btn.textContent = 'Заявки · ' + n; }).catch(() => {});
}
new MutationObserver(mark).observe(document.body, { childList: true, subtree: true });
mark();
async function show() {
  const tabs = document.getElementById('tabs'), v = document.getElementById('view');
  tabs.querySelectorAll('button').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
  v.innerHTML = '<div class="empty">Загрузка…</div>';
  try {
    const r = await api('/api/admin/requests');
    const L = { new: 'Новая', done: 'Подтверждена', rejected: 'Отклонена' };
    v.innerHTML = '<p class="note" style="margin-top:14px">Пользователи нажимают «Продлить» в приложении — заявка попадает сюда. При подтверждении подписка продлевается на указанное число месяцев (по 30 дней) от текущего срока, сумму оплаты можно указать для учёта дохода.</p>' +
      (r.items.length ? r.items.map(x => '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(x.login) + '</b><span class="badge ' + (x.status === 'new' ? 's-trial' : x.status === 'done' ? 's-paid' : 's-blocked') + '">' + L[x.status] + '</span></div><p class="note">Pro · ' + x.months + ' мес. · ' + dt(x.ts) + '</p>' + (x.status === 'new' ? '<div class="r2"><button class="btn pri" data-ok="' + x.id + '">Подтвердить</button><button class="btn bad" data-no="' + x.id + '">Отклонить</button></div>' : '') + '</div>').join('') : '<div class="empty">Заявок пока нет</div>');
    v.onclick = async e => {
      const ok = e.target.closest('[data-ok]'), no = e.target.closest('[data-no]');
      if (!ok && !no) return;
      const id = +(ok || no).dataset[ok ? 'ok' : 'no'];
      let amount = null;
      if (ok) { const a = prompt('Сумма оплаты в рублях (необязательно, для учёта дохода)', ''); if (a === null) return; amount = parseFloat(String(a).replace(',', '.')) || null; }
      try { await api('/api/admin/request/resolve', { id, approve: !!ok, amount, currency: 'RUB' }); show(); } catch (x) { alert(x.message); }
    };
  } catch (e) { v.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; }
}
})();
