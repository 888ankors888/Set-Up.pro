/* Поделиться блюдом и перенести съеденное на другую дату.
   1) Нажатие на съеденную запись (.ent[data-ec] в дневнике) открывает то же окно рецепта (#fr-recipe), что и для плана,
      но внизу вместо «Отметить съеденным»: «Запланировать на другую дату» (data-sh="resched") и «Поделиться» (data-sh="share").
      Свои кнопки делаются без data-plr, чтобы не попасть под обработчик плана (food-meal-plan.js).
   2) «Поделиться»: список друзей из /api/chat/threads; нажатие на друга отправляет сообщение через /api/chat/send {login, body}.
      Тело: читаемый текст (две строки) + маркер ⟦dish:base64(JSON)⟧. Сервер хранит обычный текст, поэтому карточка рисуется на клиенте:
      наблюдатель заменяет пузыри с маркером (.sc-m) на карточку и укорачивает превью в списке чатов (.sc-tx small).
   3) Нажатие на карточку в чате открывает «переписку с помощником» (#fs-assist): съеденное или план → дата → приём пищи,
      после чего открывается дневник и окно «Добавить» с этим блюдом (поиск по названию → клик по .fam-row[data-act=pick]).
      Дата для плана задаётся глобальной переменной day: дальше работает перехват «Добавить» из food-meal-plan.js.
      Если блюда нет в каталоге у получателя, запись создаётся напрямую из данных сообщения. */
(() => {
'use strict';
if (window.__foodShare) return;
window.__foodShare = true;
const API = 'https://food-pro-api.onrender.com';
const PK = 'setup_meal_plan';
const FAVK = 'setup_fav_foods';
const MEALS = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];
const DEF_TIME = { 'Завтрак': '08:00', 'Обед': '13:00', 'Ужин': '19:00', 'Перекус': '16:00' };
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const say = m => { try { toast(m); } catch (e) {} };
const r1 = v => Math.round((Number(v) || 0) * 10) / 10;
const wait = ms => new Promise(r => setTimeout(r, ms));
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayIso = () => iso(new Date());
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const shortD = s => new Date(s + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
const dayLabel = s => s === todayIso() ? 'Сегодня' : s === addDays(1) ? 'Завтра' : s === addDays(2) ? 'Послезавтра' : shortD(s);
const autoMeal = () => { const h = new Date().getHours(); return h < 11 ? MEALS[0] : h < 16 ? MEALS[1] : h < 21 ? MEALS[2] : MEALS[3]; };
const authNow = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
async function req(path, body) {
  const a = authNow();
  const r = await fetch(API + path, { method: body !== undefined ? 'POST' : 'GET', headers: Object.assign({ Authorization: 'Bearer ' + (a ? a.token : '') }, body !== undefined ? { 'Content-Type': 'application/json' } : {}), body: body !== undefined ? JSON.stringify(body) : undefined });
  let j = null;
  try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const er = new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера'); er.status = r.status; throw er; }
  return j;
}

/* ---------- данные блюда ---------- */
const dishOf = e => ({ n: e.name, g: Math.round(e.g || 0), k: Math.round(e.k || 0), p: r1(e.p), f: r1(e.f), c: r1(e.c) });
const enc = d => btoa(unescape(encodeURIComponent(JSON.stringify(d))));
function dec(s) {
  try {
    const d = JSON.parse(decodeURIComponent(escape(atob(s))));
    if (!d || typeof d.n !== 'string' || !d.n) return null;
    return { n: d.n.slice(0, 120), g: Math.round(+d.g || 0), k: Math.round(+d.k || 0), p: r1(d.p), f: r1(d.f), c: r1(d.c) };
  } catch (e) { return null; }
}
const MARK = /⟦dish:([A-Za-z0-9+\/=]+)⟧/;
function msgText(d) {
  return '🍽 ' + d.n + ' · ' + d.k + ' ккал\nБ ' + d.p + ' · Ж ' + d.f + ' · У ' + d.c + ' · ' + d.g + ' г\n⟦dish:' + enc(d) + '⟧';
}
const macHtml = d => '<span class="ec-mac"><i class="p">Б ' + d.p + '</i><i class="f">Ж ' + d.f + '</i><i class="c">У ' + d.c + '</i></span>';

function planAdd(d, meal, D) {
  let a = [];
  try { a = JSON.parse(localStorage.getItem(PK) || '[]'); if (!Array.isArray(a)) a = []; } catch (e) { a = []; }
  a.push({ id: 'pl' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: D, meal, done: false, name: d.n, g: d.g, k: d.k, p: d.p, f: d.f, c: d.c });
  try { localStorage.setItem(PK, JSON.stringify(a.slice(-800))); } catch (e) { return false; }
  try { render(); } catch (e) {}
  return true;
}
function eatDirect(d, meal, D) {
  const time = D === todayIso() ? new Date().toTimeString().slice(0, 5) : (DEF_TIME[meal] || '12:00');
  const entry = { id: crypto.randomUUID(), date: D, time, meal, name: d.n, g: d.g, k: d.k, p: d.p, f: d.f, c: d.c, thumb: '' };
  try {
    const next = Object.assign({}, S, { entries: S.entries.concat([entry]) });
    localStorage.setItem('nt1', JSON.stringify(next));
    S = next;
    try { render(); } catch (e) {}
    return true;
  } catch (e) { return false; }
}
function allFoods() {
  let a = [];
  try { if (typeof FD !== 'undefined' && Array.isArray(FD)) a = a.concat(FD); } catch (e) {}
  [FAVK, 'setup_ai_foods'].forEach(k => { try { a = a.concat(JSON.parse(localStorage.getItem(k) || '[]')); } catch (e) {} });
  return a.filter(f => f && f.n);
}
const findFood = n => { const l = allFoods(), s = String(n).toLowerCase(); return l.find(f => f.n === n) || l.find(f => String(f.n).toLowerCase() === s); };
const isFavName = n => { try { return JSON.parse(localStorage.getItem(FAVK) || '[]').some(f => f && f.n === n); } catch (e) { return false; } };
function toggleFavName(n) {
  try {
    let a = JSON.parse(localStorage.getItem(FAVK) || '[]').filter(f => f && f.n);
    if (a.some(f => f.n === n)) a = a.filter(f => f.n !== n);
    else { const f = findFood(n); if (!f) return false; a.push({ n: f.n, k: f.k, p: f.p, f: f.f, u: f.u, kd: f.kd, pc: f.pc, ai: f.ai }); }
    localStorage.setItem(FAVK, JSON.stringify(a));
    return true;
  } catch (e) { return false; }
}

/* ---------- иконки ---------- */
const sv = (body, fill) => '<svg viewBox="0 0 24 24" fill="' + (fill ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
const IC = {
  cart: sv('<path d="M3 4h2l2.4 11h10.2l2-8H6.2"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>'),
  play: sv('<path d="M8 5v14l11-7z"/>', true),
  bag: sv('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  heart: sv('<path d="M12 20.5s-7-4.4-9.2-8.6C1.1 8.6 3.2 5 6.8 5c2.1 0 3.8 1.1 5.2 2.8C13.4 6.1 15.1 5 17.2 5c3.6 0 5.7 3.6 4 6.9-2.2 4.2-9.2 8.6-9.2 8.6Z"/>'),
  heartOn: sv('<path d="M12 20.5s-7-4.4-9.2-8.6C1.1 8.6 3.2 5 6.8 5c2.1 0 3.8 1.1 5.2 2.8C13.4 6.1 15.1 5 17.2 5c3.6 0 5.7 3.6 4 6.9-2.2 4.2-9.2 8.6-9.2 8.6Z"/>', true),
  share: sv('<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 15V3"/><path d="m7.5 7.5 4.5-4.5 4.5 4.5"/>'),
  chev: sv('<path d="m9 6 6 6-6 6"/>')
};

/* ---------- стили ---------- */
const css = document.createElement('style');
css.id = 'food-share-style';
css.textContent = [
  '#fr-recipe .plr-foot .plb.sec{flex:none;width:auto;height:45px;min-height:45px;padding:0 16px;border-radius:14px;justify-content:center;gap:9px;font-weight:500;font-size:14px;white-space:nowrap}',
  '#fr-recipe .plr-foot .plb.sec svg{width:20px;height:20px}',
  'html:root:root body #fr-recipe .plr-foot .plb.pri.grow{flex:1 1 auto;min-width:0}',
  'html:root:root body #fr-recipe .plr-foot .plb.pri.grow .t{overflow:hidden;text-overflow:ellipsis;min-width:0}',
  'html:root:root body #fr-recipe .plr-foot .plb.pri.grow .t b{font-size:14px!important;overflow:hidden;text-overflow:ellipsis}',
  '.fs-sheet{width:min(440px,100vw);max-height:86dvh;margin:auto auto 0;padding:0;border:1px solid rgba(178,232,207,.22);border-bottom:0;border-radius:28px 28px 0 0;background:radial-gradient(120% 40% at 50% -6%,rgba(198,248,92,.14),transparent 62%),linear-gradient(180deg,#0d2620,#081713);color:#eef7f2;font:14px/1.4 system-ui,-apple-system,sans-serif;overflow:hidden;box-shadow:0 -24px 70px -14px rgba(0,0,0,.9)}',
  '.fs-sheet[open]{display:flex;flex-direction:column}',
  '.fs-sheet::backdrop{background:rgba(2,9,7,.72);backdrop-filter:blur(7px)}',
  '.fs-sheet *{box-sizing:border-box}',
  '.fs-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:20px 18px 8px 22px;flex:none}',
  '.fs-hd h3{margin:0;font-size:20px;font-weight:600;letter-spacing:-.01em}',
  '.fs-hd small{display:block;margin-top:3px;color:#98b5aa;font-size:12.5px;max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '.fs-x{width:40px;height:40px;flex:none;border-radius:50%;border:1px solid rgba(178,232,207,.2);background:rgba(255,255,255,.06);color:#bcd3c9;font-size:16px;cursor:pointer}',
  '.fs-bd{flex:1 1 auto;overflow-y:auto;padding:6px 18px 22px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}',
  '.fs-lab{margin:14px 2px 8px;font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#7f9d92}',
  '.fs-chips{display:flex;flex-wrap:wrap;gap:8px}',
  '.fs-chip{min-height:40px;padding:0 16px;border-radius:999px;border:1px solid rgba(178,232,207,.2);background:rgba(255,255,255,.05);color:#d8ece3;font:500 14px system-ui,sans-serif;cursor:pointer}',
  '.fs-chip.on{background:#c6f85c;border-color:#c6f85c;color:#0a1914}',
  '.fs-date{display:block;width:100%;height:46px;margin-top:10px;padding:0 14px;border-radius:14px;border:1px solid rgba(178,232,207,.2);background:#08140f;color:#fff;font-size:16px;color-scheme:dark}',
  '.fs-go{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;margin-top:18px;border:0;border-radius:16px;background:linear-gradient(135deg,#dcff85,#b5ec3f);color:#0a1914;font:500 15px system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 26px -12px rgba(198,248,92,.7)}',
  '.fs-fr{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;margin:0 0 8px;padding:8px 14px 8px 10px;border-radius:18px;border:1px solid rgba(178,232,207,.16);background:linear-gradient(160deg,#16403a,#0e2822);color:inherit;font:inherit;text-align:left;cursor:pointer}',
  '.fs-fr:active{transform:scale(.98)}',
  '.fs-fr .av{flex:none;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#123229;border:1px solid rgba(198,248,92,.35);color:#c6f85c;font:600 17px system-ui,sans-serif}',
  '.fs-fr b{flex:1;min-width:0;font-weight:500;font-size:15.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '.fs-fr em{flex:none;font-style:normal;font-size:12.5px;color:#98b5aa}',
  '.fs-fr.ok em{color:#c6f85c}',
  '.fs-empty{padding:26px 8px;text-align:center;color:#98b5aa;font-size:14px;line-height:1.5}',
  /* карточка блюда в чате */
  '#setup-chat-page .fs-card{display:block;width:min(260px,100%);margin:0;padding:10px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.28);background:rgba(8,23,19,.38);color:#fff;font:inherit;text-align:left;white-space:normal;cursor:pointer}',
  '#setup-chat-page .fs-card .fs-ck{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;opacity:.8;margin-bottom:3px}',
  '#setup-chat-page .fs-card b{display:block;font-size:15px;font-weight:500;line-height:1.3;overflow-wrap:anywhere}',
  '#setup-chat-page .fs-card small{display:block;margin-top:2px;font-size:12.5px;opacity:.85}',
  '#setup-chat-page .fs-card .ec-mac{margin-top:5px}',
  '#setup-chat-page .fs-card .fs-cgo{display:block;margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,.2);font-size:13px;font-weight:500}',
  /* помощник */
  '#fs-assist{width:auto;max-width:none;height:auto;max-height:none;margin:0;padding:0;border:1px solid rgba(147,197,255,.22);border-radius:26px;background:radial-gradient(120% 40% at 50% -6%,rgba(59,140,255,.18),transparent 62%),linear-gradient(180deg,#0d2620,#081713);color:#eef7f2;font:15px/1.4 system-ui,-apple-system,sans-serif;overflow:hidden}',
  'html:root:root body #fs-assist[open]{position:fixed;left:5px;right:5px;top:max(5px,env(safe-area-inset-top,0px));bottom:max(5px,env(safe-area-inset-bottom,0px));display:flex;flex-direction:column}',
  '#fs-assist::backdrop{background:rgba(2,9,7,.78);backdrop-filter:blur(8px)}',
  '#fs-assist *{box-sizing:border-box}',
  '#fs-assist .fa-hd{flex:none;display:flex;align-items:center;gap:12px;padding:14px 14px 10px 18px;border-bottom:1px solid rgba(147,197,255,.14)}',
  '#fs-assist .fa-av{flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#bfe0ff,#3b8cff);color:#04152e;font:700 17px system-ui,sans-serif}',
  '#fs-assist .fa-nm{flex:1;min-width:0;font-weight:600;font-size:17px}',
  '#fs-assist .fa-nm small{display:block;font-weight:400;font-size:12px;color:#7f9b90}',
  '#fs-assist .fs-x{border-color:rgba(147,197,255,.3)}',
  '#fs-assist .fa-msgs{flex:1 1 auto;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:14px;-webkit-overflow-scrolling:touch}',
  '#fs-assist .fa-b{max-width:86%;padding:9px 13px;border-radius:16px;font-size:15px;line-height:1.4;overflow-wrap:anywhere;animation:faIn .22s ease-out}',
  '#fs-assist .fa-b.bot{align-self:flex-start;background:#173a33;border:1px solid rgba(147,197,255,.16);border-bottom-left-radius:5px}',
  '#fs-assist .fa-b.me{align-self:flex-end;background:#3b8cff;color:#fff;border-bottom-right-radius:5px}',
  '#fs-assist .fa-b b{font-weight:600}',
  '#fs-assist .fa-b .ec-mac{margin-top:4px}',
  '#fs-assist .fa-opts{flex:none;display:flex;flex-wrap:wrap;gap:8px;padding:10px 14px 14px;border-top:1px solid rgba(147,197,255,.12)}',
  '#fs-assist .fa-o{flex:1 1 auto;min-height:44px;padding:0 16px;border-radius:14px;border:1px solid rgba(147,197,255,.35);background:rgba(59,140,255,.12);color:#d4e6ff;font:500 14.5px system-ui,sans-serif;cursor:pointer}',
  '#fs-assist .fa-o.pri{border:0;background:#3b8cff;color:#fff}',
  '#fs-assist .fa-o.mut{border-color:rgba(255,255,255,.15);background:transparent;color:#98b5aa}',
  '#fs-assist .fa-dt{flex:1 1 100%;display:flex;gap:8px}',
  '#fs-assist .fa-dt input{flex:1;min-width:0;height:44px;padding:0 12px;border-radius:12px;border:1px solid rgba(147,197,255,.35);background:#08140f;color:#fff;font-size:16px;color-scheme:dark}',
  '@keyframes faIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
].join('\n');
document.head.appendChild(css);

function sheet(id) {
  let d = document.getElementById(id);
  if (!d) {
    d = document.createElement('dialog');
    d.id = id;
    d.className = 'fs-sheet';
    document.body.appendChild(d);
    d.addEventListener('click', e => { if (e.target === d || (e.target.closest && e.target.closest('[data-fs="close"]'))) d.close(); });
  }
  return d;
}

/* ---------- дата и приём пищи (перенос съеденного) ---------- */
function openDateSheet(d, meal0) {
  const dlg = sheet('fs-date');
  const s = { D: addDays(1), meal: MEALS.indexOf(meal0) >= 0 ? meal0 : autoMeal() };
  const paint = () => {
    const quick = [todayIso(), addDays(1), addDays(2)];
    dlg.innerHTML = '<div class="fs-hd"><div><h3>Запланировать на другую дату</h3><small>' + E(d.n) + '</small></div><button type="button" class="fs-x" data-fs="close" aria-label="Закрыть">✕</button></div>' +
      '<div class="fs-bd"><div class="fs-lab">Дата</div><div class="fs-chips">' + quick.map(q => '<button type="button" class="fs-chip' + (s.D === q ? ' on' : '') + '" data-fsd="' + q + '">' + dayLabel(q) + '</button>').join('') + '</div>' +
      '<input type="date" class="fs-date" id="fs-dt" min="' + todayIso() + '" max="' + addDays(366) + '" value="' + s.D + '">' +
      '<div class="fs-lab">Приём пищи</div><div class="fs-chips">' + MEALS.map(m => '<button type="button" class="fs-chip' + (s.meal === m ? ' on' : '') + '" data-fsm="' + m + '">' + m + '</button>').join('') + '</div>' +
      '<button type="button" class="fs-go" data-fsgo="1">Запланировать · ' + E(shortD(s.D)) + ' · ' + E(s.meal) + '</button></div>';
  };
  dlg.onclick = e => {
    if (e.target === dlg || (e.target.closest && e.target.closest('[data-fs="close"]'))) { dlg.close(); return; }
    const q = e.target.closest && e.target.closest('[data-fsd]');
    if (q) { s.D = q.dataset.fsd; paint(); return; }
    const m = e.target.closest && e.target.closest('[data-fsm]');
    if (m) { s.meal = m.dataset.fsm; paint(); return; }
    if (e.target.closest && e.target.closest('[data-fsgo]')) {
      if (!s.D || s.D < todayIso()) { say('Выберите дату не раньше сегодняшней'); return; }
      if (planAdd(d, s.meal, s.D)) say('Запланировано: ' + d.n + ' · ' + s.meal + ' · ' + shortD(s.D));
      else say('Не удалось сохранить план');
      dlg.close();
    }
  };
  dlg.onchange = e => {
    if (e.target && e.target.id === 'fs-dt' && /^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) { s.D = e.target.value; paint(); }
  };
  paint();
  if (!dlg.open) dlg.showModal();
}

/* ---------- поделиться: выбор друга ---------- */
async function openShareSheet(d) {
  const dlg = sheet('fs-share');
  const head = '<div class="fs-hd"><div><h3>Поделиться блюдом</h3><small>' + E(d.n) + ' · ' + d.k + ' ккал</small></div><button type="button" class="fs-x" data-fs="close" aria-label="Закрыть">✕</button></div>';
  dlg.innerHTML = head + '<div class="fs-bd"><div class="fs-empty">Загрузка друзей…</div></div>';
  if (!dlg.open) dlg.showModal();
  const body = () => dlg.querySelector('.fs-bd');
  if (!authNow()) { body().innerHTML = '<div class="fs-empty">Чтобы отправить блюдо, войдите в аккаунт.</div>'; return; }
  let list = [];
  try { const j = await req('/api/chat/threads'); list = (j.threads || []).slice().sort((a, b) => a.login.localeCompare(b.login, 'ru', { sensitivity: 'base' })); }
  catch (e) { body().innerHTML = '<div class="fs-empty">' + E((e && e.message) || 'Не удалось загрузить друзей') + '</div>'; return; }
  if (!list.length) { body().innerHTML = '<div class="fs-empty">Пока нет друзей с включённым чатом. Добавьте друга в разделе «Чат».</div>'; return; }
  body().innerHTML = '<div class="fs-lab">Кому отправить</div>' + list.map(t => '<button type="button" class="fs-fr" data-fsl="' + E(t.login) + '"><span class="av">' + E(t.login.slice(0, 1).toUpperCase()) + '</span><b>' + E(t.login) + '</b><em>Отправить</em></button>').join('');
  let busy = false;
  dlg.onclick = async e => {
    if (e.target === dlg || (e.target.closest && e.target.closest('[data-fs="close"]'))) { dlg.close(); return; }
    const b = e.target.closest && e.target.closest('[data-fsl]');
    if (!b || busy) return;
    busy = true;
    const em = b.querySelector('em');
    if (em) em.textContent = 'Отправка…';
    try {
      await req('/api/chat/send', { login: b.dataset.fsl, body: msgText(d) });
      b.classList.add('ok');
      if (em) em.textContent = '✓ Отправлено';
      say('Блюдо отправлено: ' + b.dataset.fsl);
      setTimeout(() => { if (dlg.open) dlg.close(); }, 700);
    } catch (er) {
      if (em) em.textContent = 'Ошибка';
      say((er && er.message) || 'Не удалось отправить');
    }
    busy = false;
  };
}

/* ---------- окно рецепта для съеденного ---------- */
function plb(cls, data, icon, title, sub, chev) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'plb ' + cls;
  Object.keys(data).forEach(k => { b.dataset[k] = data[k]; });
  b.innerHTML = icon + (title ? '<span class="t"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' : '') + (chev ? IC.chev.replace('<svg', '<svg class="chev"') : '');
  return b;
}
async function openEatenRecipe(e) {
  if (typeof window.__frOpenRecipe !== 'function') { say('Рецепт ещё не загрузился. Перезапустите приложение и попробуйте снова'); return; }
  try { await window.__frOpenRecipe(e.name, e.meal); } catch (er) { say('Не удалось открыть рецепт'); return; }
  const rd = document.getElementById('fr-recipe');
  if (!rd) return;
  delete rd.dataset.planId;
  rd.__eaten = dishOf(e);
  rd.__eatenMeal = e.meal;
  const meta = rd.querySelector('.fr-meta');
  if (meta) { const s = document.createElement('span'); s.textContent = '🔥 ' + (e.k || 0) + ' ккал · ' + (e.g || 0) + ' г · ' + e.meal; meta.appendChild(s); }
  rd.querySelectorAll('.fr-note').forEach(n => { if (/Состав подобран/.test(n.textContent)) n.remove(); });

  const buy = plb('plr-gap', { fr: 'buy' }, IC.cart, 'Заказать продукты домой', 'Собрать список и открыть Яндекс Лавку', true);
  const ul = rd.querySelector('.fr-ing');
  if (ul) ul.after(buy);
  else { const h = rd.querySelectorAll('.fr-h')[1]; if (h) h.before(buy); }

  const yt = plb('video plr-gap', { fr: 'yt' }, IC.play, 'Видео рецепта', 'YouTube и RuTube', true);
  const ol = rd.querySelector('.fr-steps');
  if (ol) ol.after(yt); else { const bd = rd.querySelector('.fr-body'); if (bd) bd.appendChild(yt); }

  const fav = isFavName(e.name);
  const row = document.createElement('div');
  row.className = 'plr-row';
  row.appendChild(plb('', { fr: 'eda2' }, IC.bag, 'Заказать блюдо домой', 'Доставка готового блюда', false));
  const fb = plb('sq' + (fav ? ' on' : ''), { sh: 'fav' }, fav ? IC.heartOn : IC.heart, '', '', false);
  fb.setAttribute('aria-label', 'Избранное');
  row.appendChild(fb);
  yt.after(row);

  const foot = rd.querySelector('.fr-foot');
  if (foot) {
    foot.innerHTML = '';
    foot.classList.add('plr-foot');
    foot.appendChild(plb('pri grow', { sh: 'resched' }, '', 'Запланировать на другую дату', '', false));
    foot.appendChild(plb('sec', { sh: 'share' }, IC.share, '<span>Поделиться</span>', '', false));
  }
}
window.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-sh]');
  if (!b) return;
  const rd = document.getElementById('fr-recipe');
  if (!rd || !rd.contains(b)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const d = rd.__eaten;
  if (!d) return;
  const act = b.dataset.sh;
  if (act === 'fav') {
    if (!toggleFavName(d.n)) { say('Не удалось изменить избранное'); return; }
    const on = isFavName(d.n);
    b.classList.toggle('on', on);
    b.innerHTML = on ? IC.heartOn : IC.heart;
    say(on ? 'Добавлено в избранное' : 'Убрано из избранного');
    return;
  }
  if (act === 'resched') { openDateSheet(d, rd.__eatenMeal); return; }
  if (act === 'share') { openShareSheet(d); }
}, true);

/* нажатие на съеденную запись в дневнике */
window.addEventListener('click', e => {
  const row = e.target.closest && e.target.closest('.meal-record-list > .ent[data-ec]');
  if (!row) return;
  if (e.target.closest('button')) return;
  let en = null;
  try { en = S.entries.find(x => String(x.id) === String(row.dataset.ec)); } catch (er) {}
  if (!en) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  openEatenRecipe(en);
}, true);

/* ---------- карточка блюда в переписке ---------- */
function decorateChat() {
  const page = document.getElementById('setup-chat-page');
  if (!page || page.hidden) return;
  page.querySelectorAll('.sc-m:not([data-fsd])').forEach(m => {
    const mt = MARK.exec(m.textContent || '');
    if (!mt) { return; }
    const d = dec(mt[1]);
    m.dataset.fsd = '1';
    if (!d) return;
    const ti = m.querySelector('i');
    const mine = m.classList.contains('me');
    m.textContent = '';
    const c = document.createElement('button');
    c.type = 'button';
    c.className = 'fs-card';
    c.dataset.fsDish = enc(d);
    c.dataset.fsMine = mine ? '1' : '';
    c.innerHTML = '<span class="fs-ck">🍽 Блюдо</span><b>' + E(d.n) + '</b><small>' + d.g + ' г · ' + d.k + ' ккал</small>' + macHtml(d) + '<span class="fs-cgo">' + (mine ? 'Открыть →' : 'Добавить в съеденное или план →') + '</span>';
    m.append(c);
    if (ti) m.append(ti);
  });
  page.querySelectorAll('.sc-tx small').forEach(sm => {
    const t = sm.textContent || '';
    if (t.indexOf('\u27e6') < 0) return;
    const first = t.split('\n')[0].replace(/\u27e6.*$/, '').trim();
    if (sm.textContent !== first) sm.textContent = first;
  });
}
new MutationObserver(() => { try { decorateChat(); } catch (e) {} }).observe(document.body, { childList: true, subtree: true });

/* ---------- переписка с помощником ---------- */
function goDiary() {
  const nav = document.getElementById('nav');
  let b = null;
  if (nav) {
    const all = Array.from(nav.querySelectorAll('[data-setup-destination]'));
    b = all.find(x => /^(eat|food|diary|meal|nutrition)$/i.test(x.dataset.setupDestination)) || all.find(x => /eat|food|diary|meal|nutri/i.test(x.dataset.setupDestination));
  }
  let inDiary = false;
  try { inDiary = tab === 'diary'; } catch (e) {}
  if (b && !inDiary) { try { b.click(); } catch (e) {} }
  return wait(inDiary ? 80 : 650);
}
async function openInCatalog(d, meal, D) {
  await goDiary();
  try { day = D || todayIso(); } catch (e) {}
  try { render(); } catch (e) {}
  await wait(200);
  let opened = false;
  if (typeof window.foodOpenMealWindow === 'function') {
    try { window.foodOpenMealWindow(meal); opened = true; } catch (e) {}
  }
  if (opened) {
    await wait(250);
    const inp = document.getElementById('fam-input');
    if (inp) {
      inp.value = d.n;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      await wait(400);
      const r = Array.from(document.querySelectorAll('#food-add-dialog .fam-row[data-act="pick"]')).find(x => x.dataset.key === d.n);
      if (r) {
        r.click();
        await wait(300);
        const g = document.querySelector('#food-add-dialog input.fam-g');
        if (g && d.g > 0) {
          g.value = String(d.g);
          g.dispatchEvent(new Event('input', { bubbles: true }));
          g.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return;
      }
    }
    const dl = document.getElementById('food-add-dialog');
    if (dl && dl.open) { try { dl.close(); } catch (e) {} }
  }
  const td = todayIso();
  const dd = D || td;
  if (dd > td) { if (planAdd(d, meal, dd)) say('Блюда нет в вашем каталоге. Запланировано по данным из сообщения'); }
  else if (eatDirect(d, meal, dd)) say('Блюда нет в вашем каталоге. Добавлено в съеденное по данным из сообщения');
  else say('Не удалось добавить блюдо');
}
function openAssistant(d, from, mine) {
  let dlg = document.getElementById('fs-assist');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'fs-assist'; document.body.appendChild(dlg); }
  const st = { D: '', meal: '', mode: '' };
  dlg.innerHTML = '<div class="fa-hd"><span class="fa-av">U</span><div class="fa-nm">Помощник<small>блюдо из чата</small></div><button type="button" class="fs-x" data-fa="close" aria-label="Закрыть">✕</button></div><div class="fa-msgs" id="fa-msgs"></div><div class="fa-opts" id="fa-opts"></div>';
  const msgs = dlg.querySelector('#fa-msgs'), opts = dlg.querySelector('#fa-opts');
  const add = (cls, html) => { const b = document.createElement('div'); b.className = 'fa-b ' + cls; b.innerHTML = html; msgs.appendChild(b); msgs.scrollTop = msgs.scrollHeight; };
  const bot = (html, then) => { opts.innerHTML = ''; setTimeout(() => { add('bot', html); if (then) then(); }, 320); };
  const me = t => add('me', E(t));
  const setOpts = list => { opts.innerHTML = list.map(o => '<button type="button" class="fa-o ' + (o.c || '') + '" data-fa="' + o.k + '"' + (o.v ? ' data-v="' + E(o.v) + '"' : '') + '>' + o.t + '</button>').join(''); };
  const mealOpts = () => setOpts(MEALS.map(m => ({ k: 'meal', v: m, t: m + (m === autoMeal() ? ' · сейчас' : ''), c: m === autoMeal() ? 'pri' : '' })));
  const askMeal = () => bot('В какой приём пищи?', mealOpts);
  const intro = (mine ? 'Вы отправили ' + E(from) + ' блюдо' : E(from) + ' прислал(а) блюдо') + ' <b>' + E(d.n) + '</b> · ' + d.g + ' г · ' + d.k + ' ккал' + macHtml(d) + '<div style="margin-top:6px">Что сделать с ним?</div>';
  dlg.onclick = e => {
    const b = e.target.closest && e.target.closest('[data-fa]');
    if (!b) return;
    const k = b.dataset.fa, v = b.dataset.v || '';
    if (k === 'close') { dlg.close(); return; }
    if (k === 'eat') { st.mode = 'eat'; st.D = todayIso(); me('Добавить в съеденное'); askMeal(); return; }
    if (k === 'plan') {
      st.mode = 'plan'; me('Запланировать');
      bot('На какую дату?', () => setOpts([todayIso(), addDays(1), addDays(2)].map(q => ({ k: 'date', v: q, t: dayLabel(q) })).concat([{ k: 'pick', t: 'Другая дата…', c: 'mut' }])));
      return;
    }
    if (k === 'pick') {
      opts.innerHTML = '<div class="fa-dt"><input type="date" id="fa-dt" min="' + todayIso() + '" max="' + addDays(366) + '" value="' + addDays(1) + '"><button type="button" class="fa-o pri" data-fa="datepick" style="flex:none">ОК</button></div>';
      return;
    }
    if (k === 'datepick') {
      const inp = dlg.querySelector('#fa-dt');
      const q = inp && inp.value;
      if (!q || q < todayIso()) { say('Выберите дату не раньше сегодняшней'); return; }
      st.D = q; me(shortD(q)); askMeal(); return;
    }
    if (k === 'date') { st.D = v; me(dayLabel(v)); askMeal(); return; }
    if (k === 'meal') {
      st.meal = v; me(v);
      bot('Открываю «' + E(d.n) + '» в каталоге: ' + E(v) + (st.D && st.D !== todayIso() ? ', ' + E(shortD(st.D)) : '') + '…', () => {
        setTimeout(() => { dlg.close(); openInCatalog(d, st.meal, st.D); }, 450);
      });
    }
  };
  if (!dlg.open) dlg.showModal();
  bot(intro, () => setOpts([{ k: 'eat', t: '✓ Добавить в съеденное', c: 'pri' }, { k: 'plan', t: '🗓 Запланировать на дату' }, { k: 'close', t: 'Позже', c: 'mut' }]));
}
window.addEventListener('click', e => {
  const c = e.target.closest && e.target.closest('#setup-chat-page .fs-card');
  if (!c) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const d = dec(c.dataset.fsDish || '');
  if (!d) return;
  const pb = document.querySelector('#setup-chat-page .sc-peer b');
  const from = pb ? pb.textContent.replace(/^@/, '') : 'Друг';
  openAssistant(d, from, !!c.dataset.fsMine);
}, true);

window.FoodShare = { openShareSheet, openDateSheet, openAssistant };
})();
