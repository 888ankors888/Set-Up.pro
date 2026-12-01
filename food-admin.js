/* Переключатель «Админ-панель / Приложение» в профиле. Администратор определяется сервером (/api/admin/me); в коде нет ни паролей, ни логинов. */
(() => {
'use strict';
if (window.__foodAdmin) return;
window.__foodAdmin = true;
if (/admin\.html$/.test(location.pathname)) return;
const API = 'https://food-pro-api.onrender.com';
const MODE = 'setup_admin_mode', FLAG = 'setup_is_admin';
const auth = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
const bypass = /[?&]app=1/.test(location.search);
const isAdmin = () => sessionStorage.getItem(FLAG) === '1';
const mode = () => localStorage.getItem(MODE) || 'admin';

function goAdmin() { if (!bypass) location.replace('admin.html'); }

if (isAdmin() && mode() === 'admin' && !bypass) goAdmin();

let lastToken = null;
async function check() {
  const a = auth();
  if (!a) { lastToken = null; sessionStorage.removeItem(FLAG); return; }
  if (a.token === lastToken) return;
  lastToken = a.token;
  try {
    const r = await fetch(API + '/api/admin/me', { headers: { Authorization: 'Bearer ' + a.token } });
    if (!r.ok) { sessionStorage.removeItem(FLAG); return; }
    const j = await r.json();
    if (j.admin) {
      sessionStorage.setItem(FLAG, '1');
      if (mode() === 'admin' && !bypass) { goAdmin(); return; }
      if (typeof tab !== 'undefined' && tab === 'profile' && typeof render === 'function') render();
    } else sessionStorage.removeItem(FLAG);
  } catch (e) {}
}
check();
setInterval(check, 4000);

function card() {
  if (!isAdmin()) return '';
  const m = mode();
  const b = (k, t) => '<button type="button" data-admin-mode="' + k + '" style="flex:1;min-height:46px;border-radius:14px;border:1px solid ' + (m === k ? '#c6f85c' : 'rgba(178,232,207,.25)') + ';background:' + (m === k ? 'linear-gradient(135deg,#dcff85,#b5ec3f)' : 'rgba(255,255,255,.04)') + ';color:' + (m === k ? '#0a1914' : 'inherit') + ';font-weight:800;cursor:pointer">' + t + '</button>';
  return '<section class="card" id="admin-mode-card"><h2>Режим администратора</h2><p class="mu">Вы вошли как администратор. Выберите, что открывать при входе.</p><div style="display:flex;gap:8px">' + b('admin', 'Админ-панель') + b('app', 'Приложение') + '</div></section>';
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-admin-mode]');
  if (!b) return;
  const k = b.dataset.adminMode;
  localStorage.setItem(MODE, k);
  if (k === 'admin') location.href = 'admin.html';
  else if (typeof render === 'function') render();
});
try {
  if (typeof profileView === 'function') {
    const prev = profileView;
    profileView = function () { return card() + prev(); };
  }
} catch (e) {}
})();
