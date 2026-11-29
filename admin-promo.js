/* Админ-панель: вкладка «Промокоды». Код + бонус (дни Pro), лимит использований, срок действия, активность, заметка. */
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
const dword = n => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? 'дней' : b === 1 ? 'день' : b > 1 && b < 5 ? 'дня' : 'дней'; };
const dstr = ts => ts ? new Date(ts * 1000).toLocaleDateString('ru-RU') : '';
const toInput = ts => ts ? new Date(ts * 1000).toISOString().slice(0, 10) : '';
let btn = null, items = [];
function mark() {
  const tabs = document.getElementById('tabs');
  if (!tabs) return;
  btn = tabs.querySelector('[data-x="promo"]');
  if (btn) return;
  btn = document.createElement('button');
  btn.dataset.x = 'promo';
  btn.textContent = 'Промокоды';
  btn.onclick = show;
  tabs.appendChild(btn);
}
new MutationObserver(mark).observe(document.body, { childList: true, subtree: true });
mark();
const form = it => '<div class="card"><h3 id="pm-title">' + (it ? 'Изменить промокод' : 'Новый промокод') + '</h3>' +
  '<label>Промокод (регистр не важен)</label><input id="pm-code" maxlength="32" placeholder="Например: ХАЛЯВА" value="' + esc(it ? it.code : '') + '"' + (it ? ' readonly' : '') + '>' +
  '<div class="r2"><div><label>Бонус: дней Pro</label><input id="pm-days" type="number" min="1" max="3650" value="' + (it ? it.days : 30) + '"></div>' +
  '<div><label>Лимит активаций (0 = без лимита)</label><input id="pm-max" type="number" min="0" value="' + (it ? it.max_uses : 0) + '"></div></div>' +
  '<div class="r2"><div><label>Действует до (необязательно)</label><input id="pm-until" type="date" value="' + toInput(it && it.valid_until) + '"></div>' +
  '<div><label>Статус</label><select id="pm-active"><option value="1"' + (!it || it.active ? ' selected' : '') + '>Активен</option><option value="0"' + (it && !it.active ? ' selected' : '') + '>Отключён</option></select></div></div>' +
  '<label>Заметка (видна только вам)</label><input id="pm-note" maxlength="200" value="' + esc(it ? it.note : '') + '">' +
  '<div class="err" id="pm-err"></div><div class="r2"><button class="btn pri" id="pm-save">Сохранить</button>' + (it ? '<button class="btn" id="pm-cancel">Отмена</button>' : '') + '</div>' +
  '<p class="note">Промокод добавляет указанное число дней Pro поверх текущего срока (30 дней = 1 месяц). Каждый пользователь может использовать код один раз. Вводится при регистрации или в окне тарифа.</p></div>';
function list() {
  if (!items.length) return '<div class="empty">Промокодов пока нет</div>';
  const now = Date.now() / 1000;
  return items.map(p => {
    const exp = p.valid_until && p.valid_until < now, full = p.max_uses && p.used >= p.max_uses;
    const st = !p.active ? ['s-blocked', 'Отключён'] : exp ? ['s-expired', 'Истёк'] : full ? ['s-expired', 'Исчерпан'] : ['s-paid', 'Активен'];
    return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:17px;overflow-wrap:anywhere">' + esc(p.code) + '</b><span class="badge ' + st[0] + '">' + st[1] + '</span></div>' +
      '<p class="note">+' + p.days + ' ' + dword(p.days) + ' Pro · использовано ' + p.used + (p.max_uses ? ' из ' + p.max_uses : ' (без лимита)') + (p.valid_until ? ' · до ' + dstr(p.valid_until) : '') + '</p>' + (p.note ? '<p class="note">' + esc(p.note) + '</p>' : '') +
      '<div class="r2" style="grid-template-columns:repeat(3,1fr)"><button class="btn" data-edit="' + esc(p.code) + '">Изменить</button><button class="btn" data-tog="' + esc(p.code) + '">' + (p.active ? 'Отключить' : 'Включить') + '</button><button class="btn bad" data-del="' + esc(p.code) + '">Удалить</button></div></div>';
  }).join('');
}
function paint(v, editing) {
  v.innerHTML = form(editing) + list();
  const err = v.querySelector('#pm-err');
  v.querySelector('#pm-save').onclick = async () => {
    const until = v.querySelector('#pm-until').value;
    const body = { code: v.querySelector('#pm-code').value, days: parseInt(v.querySelector('#pm-days').value, 10) || 0, max_uses: parseInt(v.querySelector('#pm-max').value, 10) || 0, valid_until: until ? Math.floor(new Date(until + 'T23:59:59').getTime() / 1000) : null, active: v.querySelector('#pm-active').value === '1', note: v.querySelector('#pm-note').value };
    if (!body.code.trim()) { err.textContent = 'Введите промокод'; return; }
    if (body.days < 1) { err.textContent = 'Укажите бонус в днях (от 1)'; return; }
    try { await api('/api/admin/promo', body); await load(v); } catch (x) { err.textContent = x.message; }
  };
  const c = v.querySelector('#pm-cancel'); if (c) c.onclick = () => paint(v, null);
  v.onclick = async e => {
    const ed = e.target.closest('[data-edit]'), tg = e.target.closest('[data-tog]'), dl = e.target.closest('[data-del]');
    try {
      if (ed) { paint(v, items.find(p => p.code === ed.dataset.edit)); window.scrollTo(0, 0); }
      else if (tg) { const p = items.find(x => x.code === tg.dataset.tog); await api('/api/admin/promo', { code: p.code, days: p.days, max_uses: p.max_uses, valid_until: p.valid_until, active: !p.active, note: p.note }); await load(v); }
      else if (dl) { if (!confirm('Удалить промокод ' + dl.dataset.del + '? История активаций тоже удалится (уже начисленные дни останутся).')) return; await api('/api/admin/promo/delete', { code: dl.dataset.del }); await load(v); }
    } catch (x) { alert(x.message); }
  };
}
async function load(v) {
  const r = await api('/api/admin/promos');
  items = r.items;
  paint(v, null);
}
async function show() {
  const tabs = document.getElementById('tabs'), v = document.getElementById('view');
  tabs.querySelectorAll('button').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
  v.innerHTML = '<div class="empty">Загрузка…</div>';
  try { await load(v); } catch (e) { v.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; }
}
})();
