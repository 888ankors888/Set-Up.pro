(() => {
'use strict';
const API = 'https://food-pro-api.onrender.com';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const auth = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
const LB = { free: 'Free', pro: 'Pro', admin: 'Admin', blocked: 'Заблокирован' };
const say = m => { const t = $('#toast'); if (!t) return; t.textContent = m; t.style.display = 'block'; clearTimeout(say.t); say.t = setTimeout(() => { t.style.display = 'none'; }, 3500); };
const B = { on: false, sel: new Map() };

async function api(path, body) {
  const a = auth();
  const r = await fetch(API + path, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, a ? { Authorization: 'Bearer ' + a.token } : {}), body: JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера'); e.status = r.status; throw e; }
  return j;
}

const css = document.createElement('style');
css.textContent = '.bk-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.bk-bar select{width:auto;flex:1;min-width:130px}.bk-bar b{font-size:13px}.bk-on .user{position:relative;padding-left:46px}.bk-cb{position:absolute;left:14px;top:16px;width:20px;height:20px;accent-color:#c6f85c}.user.bk-sel{border-color:var(--lime)}';
document.head.append(css);

function paintBar() {
  const bar = $('#bk-bar');
  if (!bar) return;
  bar.innerHTML = B.on
    ? '<b id="bk-n">Выбрано: ' + B.sel.size + '</b><button class="btn" id="bk-all" type="button">Все на странице</button><button class="btn" id="bk-none" type="button">Снять выбор</button><select id="bk-st">' + Object.keys(LB).map(k => '<option value="' + k + '">' + LB[k] + '</option>').join('') + '</select><button class="btn pri" id="bk-apply" type="button">Применить статус</button><button class="btn bad" id="bk-del" type="button">Удалить…</button><button class="btn" id="bk-off" type="button">Готово</button>'
    : '<button class="btn" id="bk-on" type="button">Выбрать нескольких</button>';
}

function decorate() {
  const f = $('#view .filters');
  document.body.classList.toggle('bk-on', !!f && B.on);
  if (!f) return;
  if (!$('#bk-bar')) {
    const bar = document.createElement('div');
    bar.id = 'bk-bar';
    bar.className = 'bk-bar';
    f.after(bar);
    paintBar();
  }
  document.querySelectorAll('#view .user[data-id]').forEach(u => {
    const id = +u.dataset.id;
    let cb = u.querySelector('.bk-cb');
    if (B.on && !cb) { cb = document.createElement('input'); cb.type = 'checkbox'; cb.className = 'bk-cb'; u.prepend(cb); }
    if (!B.on && cb) { cb.remove(); cb = null; }
    if (cb) cb.checked = B.sel.has(id);
    u.classList.toggle('bk-sel', B.on && B.sel.has(id));
  });
  const n = $('#bk-n'), t = 'Выбрано: ' + B.sel.size;
  if (n && n.textContent !== t) n.textContent = t;
}

function toggle(u) {
  const id = +u.dataset.id;
  if (B.sel.has(id)) B.sel.delete(id); else B.sel.set(id, u.querySelector('b').textContent.trim());
  decorate();
}

function reload() { const t = document.querySelector('#tabs [data-t="users"]'); if (t) t.click(); }

function danger(title, text, okLabel, run) {
  const d = document.createElement('dialog');
  d.id = 'bk-dlg';
  d.innerHTML = '<div class="dh"><h2>' + esc(title) + '</h2><button class="btn" data-x type="button">✕</button></div><p class="err" style="min-height:0;font-size:13px">' + text + '</p><label>Для подтверждения введите слово УДАЛИТЬ</label><input id="bk-w" autocomplete="off"><label>Ваш пароль администратора</label><input id="bk-pw" type="password" autocomplete="current-password"><p class="err" id="bk-e"></p><button class="btn bad" id="bk-ok" style="width:100%" disabled type="button">' + esc(okLabel) + '</button>';
  document.body.append(d);
  d.showModal();
  const chk = () => { $('#bk-ok').disabled = $('#bk-w').value.trim().toUpperCase() !== 'УДАЛИТЬ' || !$('#bk-pw').value; };
  d.addEventListener('input', chk);
  d.addEventListener('close', () => d.remove());
  d.querySelector('[data-x]').onclick = () => d.close();
  $('#bk-ok').onclick = async () => {
    $('#bk-ok').disabled = true;
    try { await run($('#bk-w').value.trim(), $('#bk-pw').value, d); } catch (e) { $('#bk-e').textContent = e.message; chk(); }
  };
}

async function apply() {
  const ids = [...B.sel.keys()];
  if (!ids.length) { say('Никто не выбран'); return; }
  const st = $('#bk-st').value;
  if (!confirm('Изменить статус у ' + ids.length + ' пользователей на «' + LB[st] + '»?')) return;
  try {
    const r = await api('/api/admin/users/status', { user_ids: ids, status: st });
    say('Изменено: ' + r.changed + (r.skipped.length ? '. Пропущено: ' + r.skipped.map(s => '@' + s.login + ' (' + s.reason + ')').join(', ') : ''));
    B.sel.clear();
    reload();
  } catch (e) { say(e.message); }
}

function del() {
  const ids = [...B.sel.keys()], names = [...B.sel.values()];
  if (!ids.length) { say('Никто не выбран'); return; }
  danger('Удалить навсегда: ' + ids.length, 'Это необратимо. Будут полностью удалены аккаунты ' + esc(names.slice(0, 8).map(n => '@' + n).join(', ')) + (names.length > 8 ? ' и ещё ' + (names.length - 8) : '') + ': данные, друзья, переписки, обращения в поддержку, подписки и платежи. Восстановить их нельзя.', 'Удалить навсегда', async (w, pw, d) => {
    const r = await api('/api/admin/users/delete', { user_ids: ids, confirm: w, password: pw });
    d.close();
    B.sel.clear();
    say('Удалено: ' + r.deleted + (r.skipped.length ? '. Пропущено: ' + r.skipped.map(s => '@' + s.login + ' (' + s.reason + ')').join(', ') : ''));
    reload();
  });
}

function cleanup() {
  danger('Очистка базы данных', 'Будут удалены просроченные сессии и коды, закрытые и старые приглашения, журнал друзей старше полугода и данные без аккаунта, затем запущен VACUUM. Данные действующих пользователей не затрагиваются.', 'Очистить базу', async (w, pw, d) => {
    const r = await api('/api/admin/db/cleanup', { confirm: w, password: pw });
    d.close();
    say('Готово. ' + Object.entries(r.removed).map(([k, v]) => k + ': ' + (v == null ? 'н/д' : v)).join(', ') + '. VACUUM: ' + (r.vacuum ? 'выполнен' : 'не выполнен'));
  });
}

function addClean() {
  if ($('#bk-clean')) return;
  const card = [...document.querySelectorAll('#view .card')].find(c => { const h = c.querySelector('h3'); return h && h.textContent.trim() === 'Экспорт'; });
  if (!card) return;
  const el = document.createElement('div');
  el.className = 'card';
  el.id = 'bk-clean';
  el.innerHTML = '<h3>Очистка базы данных</h3><p class="note">Удаляет просроченные сессии и коды, закрытые и старые приглашения, журнал друзей старше полугода и данные без аккаунта, затем запускает VACUUM. Данные действующих пользователей не затрагиваются. Нужен пароль администратора.</p><button class="btn bad" id="bk-cl" type="button" style="width:100%">Очистить базу…</button>';
  card.after(el);
}

document.addEventListener('click', e => {
  if (!B.on) return;
  const u = e.target.closest && e.target.closest('#view .user[data-id]');
  if (u && !e.target.closest('#bk-bar')) { e.preventDefault(); e.stopPropagation(); toggle(u); }
}, true);

document.addEventListener('click', e => {
  const b = e.target.closest('#bk-bar button, #bk-cl');
  if (!b) return;
  if (b.id === 'bk-on') { B.on = true; paintBar(); decorate(); }
  else if (b.id === 'bk-off') { B.on = false; B.sel.clear(); paintBar(); decorate(); }
  else if (b.id === 'bk-all') { document.querySelectorAll('#view .user[data-id]').forEach(u => { if (!B.sel.has(+u.dataset.id)) B.sel.set(+u.dataset.id, u.querySelector('b').textContent.trim()); }); decorate(); }
  else if (b.id === 'bk-none') { B.sel.clear(); decorate(); }
  else if (b.id === 'bk-apply') apply();
  else if (b.id === 'bk-del') del();
  else if (b.id === 'bk-cl') cleanup();
});

let raf = 0;
new MutationObserver(() => {
  if (raf) return;
  raf = requestAnimationFrame(() => { raf = 0; decorate(); addClean(); });
}).observe(document.body, { childList: true, subtree: true });
})();
