/* «Совместный доступ»: две вкладки («Доступ ко мне», «Войти в другой аккаунт») с иконками, группы контактов в обеих вкладках, мини-чат между аккаунтами,
   уровни по разделам (питание, спорт, привычки, «Мои данные»):
   Скрыть (0) — раздел другу недоступен (в меню отмечен крестиком, при нажатии — окно с доступными разделами),
   Только чтение (1) — можно смотреть, но не менять, Полный доступ (2) — весь функционал раздела.
   Вход открывает первый доступный раздел (Питание → Спорт → Привычки → Мои данные), при выходе друг попадает в «Мои данные» своего аккаунта.
   Данные владельца живут только в памяти страницы (подмена localStorage), синхронизация вашего аккаунта на это время блокируется.
   Группы и чат работают через backend/social_api.py; если сервер их ещё не обновил, кнопки групп и чата не показываются. */
(() => {
'use strict';
if (window.__foodFriends) return;
window.__foodFriends = true;
const API = 'https://food-pro-api.onrender.com';
const LS = localStorage;
const auth = () => { try { return JSON.parse(LS.getItem('setup_auth')); } catch (e) { return null; } };
const say = m => { try { toast(m); } catch (e) {} };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dword = n => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? 'дней' : b === 1 ? 'день' : b > 1 && b < 5 ? 'дня' : 'дней'; };
const SEC = [['food', 'Питание'], ['sport', 'Спорт'], ['habits', 'Привычки'], ['profile', 'Мои данные']];
const ORDER = SEC.map(x => x[0]);
const LV = ['Скрыть', 'Только чтение', 'Полный доступ'];
const NAV_RE = { food: /питан/i, sport: /трен|спорт/i, habits: /привыч/i, profile: /данн|цел/i };
const NOEDIT = 'У вас нет доступа для внесения корректировок в данном блоке, для вас открыто только чтение.';
const TAB_ICON = {
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="15" cy="8" r="3.2"/><path d="M9 20v-1a6 6 0 0 1 12 0v1"/><path d="M2 12h6M5.5 9l2.5 3-2.5 3"/></svg>',
  mine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="M4 12h10M10.5 8l3.5 4-3.5 4"/></svg>'
};
const FOLDER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
const SEND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>';
const secKey = k => {
  const s = String(k).toLowerCase();
  if (s === 'profile' || s === 'weights') return 'profile';
  if (s.includes('habit')) return 'habits';
  if (/sport|workout|training|exercise/.test(s)) return 'sport';
  if (/entr|meal|diary|water|food|fav|nutri|recipe|deliv|groc|video|calor/.test(s)) return 'food';
  return null;
};
const tabSec = t => {
  const s = String(t || '').toLowerCase();
  if (/habit|привыч/.test(s)) return 'habits';
  if (/train|sport|workout|спорт/.test(s)) return 'sport';
  if (/goal|profile|mydata|данн/.test(s)) return 'profile';
  if (/food|diary|meal|eat|nutri|питан/.test(s)) return 'food';
  return null;
};
const isData = k => /^(nt1|sportHubFavs|setup_data_saved)$/.test(k) || /^nt1_/.test(k) || secKey(k) !== null;
const lvTxt = v => v === 2 ? 'полный доступ' : 'только чтение';

async function req(path, body) {
  const a = auth();
  const r = await fetch(API + path, { method: body !== undefined ? 'POST' : 'GET', headers: Object.assign({ Authorization: 'Bearer ' + (a ? a.token : '') }, body !== undefined ? { 'Content-Type': 'application/json' } : {}), body: body !== undefined ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера'); e.status = r.status; throw e; }
  return j;
}

const css = document.createElement('style');
css.id = 'food-friends-style';
css.textContent = `
.fd-tabs{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin:4px 0 10px}.fd-tabs button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:6px 8px;border-radius:12px;border:1px solid rgba(178,232,207,.25);background:rgba(255,255,255,.04);color:inherit;font:700 12.5px/1.15 system-ui,sans-serif;cursor:pointer;overflow-wrap:anywhere}.fd-tabs button svg{flex:none;width:18px;height:18px}.fd-tabs button.on{background:#c6f85c;color:#0a1914;border-color:#c6f85c}.fd-tabs i{font-style:normal;color:#ff7a7a;margin-left:2px}.fd-tabs button.on i{color:#0a1914}
.fd-item{padding:12px;border-radius:16px;background:linear-gradient(160deg,#16403a,#0e2822);border:1px solid rgba(178,232,207,.18);margin:8px 0}.fd-item b{font-size:16px}.fd-item small{display:block;color:#98b5aa;margin-top:2px;font-size:12.5px;line-height:1.4}.fd-item .st{float:right;max-width:55%;text-align:right;font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;background:rgba(198,248,92,.14);color:#c6f85c}.fd-item .st.bad{background:rgba(255,207,92,.16);color:#ffcf5c}.fd-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.fd-acts button{flex:1;min-width:110px;min-height:40px;border-radius:12px;border:1px solid rgba(178,232,207,.25);background:rgba(255,255,255,.05);color:#eef7f2;font:700 13px system-ui,sans-serif;cursor:pointer}.fd-acts button.pri{background:#c6f85c;color:#0a1914;border:0}.fd-acts button.bad{color:#ff8a7a}.fd-acts button:disabled{opacity:.5}
.fd-u{display:inline-block;min-width:18px;margin-left:6px;padding:1px 6px;border-radius:99px;background:#ff5a5a;color:#fff;font:800 11px/16px system-ui,sans-serif;font-style:normal}
.fd-acts button.fd-ic{flex:none;min-width:44px;width:44px;padding:0;display:flex;align-items:center;justify-content:center;position:relative}.fd-ic svg{width:20px;height:20px}.fd-ic .fd-u{position:absolute;top:-6px;right:-6px;margin:0}
.fd-acts button.fd-edit{display:flex;align-items:center;justify-content:center;gap:6px}.fd-edit svg{width:16px;height:16px;flex:none}
.fd-sw{position:relative;overflow:hidden;border-radius:16px;margin:8px 0;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}.fd-sw .fd-item{margin:0;transition:transform .2s}.fd-sw.sw-open .fd-item{transform:translateX(-60px)}.fd-swb{position:absolute;right:4px;top:50%;margin-top:-22px;width:44px;height:44px;border-radius:50%;border:0;background:#c6f85c;color:#0a1914;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .2s;cursor:pointer;padding:0}.fd-swb svg{width:20px;height:20px}.fd-sw.sw-open .fd-swb{opacity:1;pointer-events:auto}.fd-dragging{opacity:.35}.fd-ghost{position:fixed!important;z-index:99999;margin:0!important;opacity:.92;pointer-events:none;box-shadow:0 14px 30px rgba(0,0,0,.55);transform:scale(1.02)}.fd-ghost .fd-swb{display:none}.fd-ghead.drop{background:rgba(198,248,92,.18);outline:1px dashed #c6f85c;border-radius:12px}
.fd-ghead{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:12px 0 4px;padding:2px 2px}.fd-gt{display:flex;align-items:center;gap:6px;padding:6px 4px;border:0;background:none;color:inherit;cursor:pointer;font:inherit;min-width:0}.fd-gt b,.fd-ghead.plain b{font-size:15px;overflow-wrap:anywhere;text-align:left}.fd-ghead.plain b{padding:6px 4px;opacity:.8}.fd-chev{flex:none;width:18px;height:18px;color:#c6f85c;transition:transform .2s}.fd-ghead.open .fd-chev{transform:rotate(180deg)}.fd-gc{margin-left:auto;min-width:24px;padding:2px 8px;border-radius:99px;background:rgba(198,248,92,.14);color:#c6f85c;font:800 12px/18px system-ui,sans-serif;text-align:center}.fd-gi{flex:none;width:32px;height:32px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid rgba(178,232,207,.25);background:transparent;color:#c6dccf;cursor:pointer}.fd-gi svg{width:16px;height:16px}.fd-gi.bad{color:#ff8a7a}.fd-gact{flex-basis:100%;display:flex;flex-wrap:wrap;align-items:center;gap:6px}.fd-gact button:not(.fd-gi){padding:6px 12px;border-radius:9px;border:1px solid rgba(178,232,207,.25);background:transparent;color:#c6dccf;font:600 12px system-ui,sans-serif;cursor:pointer}.fd-gempty{margin:4px 2px 8px}
.fd-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.fd-seg button{padding:9px 3px;border-radius:12px;border:1px solid rgba(178,232,207,.25);background:rgba(255,255,255,.04);color:inherit;font:700 11.5px/1.15 system-ui,sans-serif;cursor:pointer}.fd-seg button.on{background:#c6f85c;color:#0a1914;border-color:#c6f85c}.fd-row{margin:10px 0}.fd-row>b{display:block;margin:0 0 5px;font-size:13px}
#fd-sheet input[type=text],#fd-sheet input[type=number],#fd-modal input[type=text]{display:block;width:100%;padding:12px;border-radius:12px;border:1px solid rgba(178,232,207,.25);background:#08140f;color:#fff;font-size:16px;margin:4px 0}.fd-unl{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:14px}.fd-unl input{width:auto!important;margin:0!important}
.fd-err{min-height:18px;margin:4px 0 0;font-size:13px;line-height:1.35;color:#ff8a7a}
.fd-note{padding:10px 12px;border-radius:14px;background:rgba(255,207,92,.1);border:1px solid rgba(255,207,92,.3);font-size:13px;margin:8px 0}
.fd-msgs{display:flex;flex-direction:column;gap:6px;height:min(50vh,420px);overflow-y:auto;padding:4px 2px;margin-bottom:8px}.fd-m{max-width:84%;padding:8px 11px;border-radius:14px;font-size:14.5px;line-height:1.35;overflow-wrap:anywhere}.fd-m.me{align-self:flex-end;background:#c6f85c;color:#0a1914;border-bottom-right-radius:4px}.fd-m.th{align-self:flex-start;background:#173a33;color:#eef7f2;border:1px solid rgba(178,232,207,.16);border-bottom-left-radius:4px}.fd-m i{display:block;margin-top:2px;font-style:normal;font-size:10.5px;opacity:.65;text-align:right}
.fd-comp{display:flex;gap:8px;align-items:center}#fd-sheet .fd-comp input[type=text]{flex:1;min-width:0;width:auto!important;margin:0!important}.fd-send{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:#c6f85c;color:#0a1914;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.fd-send svg{width:20px;height:20px}
#fd-modal .fp-bar{flex-direction:column;align-items:stretch}#fd-modal .fp-bar .fp-btn{width:100%}
#fd-bar{position:fixed;top:0;left:0;right:0;z-index:9000;display:flex;align-items:center;gap:8px;min-height:34px;box-sizing:border-box;padding:calc(3px + env(safe-area-inset-top)) 10px 3px;background:rgba(10,24,20,.9);border-bottom:1px solid rgba(178,232,207,.14);color:#9db8ad;font:12px system-ui,sans-serif;backdrop-filter:blur(8px)}#fd-bar .fd-t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#fd-bar b{color:#d4e6dd;font-weight:700}#fd-bar .fd-tm{font-variant-numeric:tabular-nums;color:#7f9b90;margin-left:6px}#fd-bar .fd-lv{flex:none;padding:2px 8px;border-radius:99px;border:1px solid rgba(178,232,207,.28);color:#c6dccf;font-size:11px;white-space:nowrap}#fd-bar .fd-end{flex:none;border:1px solid rgba(178,232,207,.22);background:transparent;color:#b9d0c6;border-radius:9px;padding:4px 9px;font:600 11.5px system-ui,sans-serif;cursor:pointer}.fd-av{flex:none;width:26px;height:26px;border-radius:50%;border:1px solid rgba(178,232,207,.35);background:#123229;color:#b9d0c6;font:700 12px system-ui;cursor:pointer;padding:0;overflow:hidden;display:flex;align-items:center;justify-content:center}.fd-av img{width:100%;height:100%;object-fit:cover}
#fd-menu{position:fixed;top:calc(40px + env(safe-area-inset-top));right:10px;z-index:9001;width:min(300px,calc(100vw - 20px));padding:14px;border-radius:18px;background:#0d2620;border:1px solid rgba(178,232,207,.25);color:#eef7f2;font:14px system-ui,sans-serif;box-shadow:0 18px 40px rgba(0,0,0,.6)}#fd-menu p{margin:0 0 10px;color:#bcd3c9;font-size:13px}#fd-menu button{display:block;width:100%;min-height:44px;border-radius:12px;border:0;background:linear-gradient(135deg,#dcff85,#b5ec3f);color:#0a1914;font:800 14px system-ui,sans-serif;cursor:pointer}
#fd-strip{position:fixed;top:0;left:0;right:0;z-index:9000;display:flex;align-items:center;gap:8px;min-height:34px;box-sizing:border-box;padding:calc(3px + env(safe-area-inset-top)) 10px 3px;background:rgba(40,30,10,.9);border-bottom:1px solid rgba(255,207,92,.25);color:#e6cf9c;font:12px system-ui,sans-serif}#fd-strip span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#fd-strip button{border:1px solid rgba(255,207,92,.3);background:transparent;color:#e6cf9c;border-radius:9px;padding:4px 9px;font:600 11.5px system-ui,sans-serif;cursor:pointer}
body.fd-view,body.fd-lockbar{padding-top:calc(36px + env(safe-area-inset-top))!important}
body #nav button.fd-hid{position:relative;opacity:.55}body #nav button .fd-x{position:absolute;top:4px;right:6px;width:17px;height:17px;border-radius:50%;background:#ff5a5a;color:#fff;font:800 10px/17px system-ui,sans-serif;font-style:normal;text-align:center;box-shadow:0 0 0 2px rgba(0,0,0,.25)}
#fa-box.fd-dot .fa-gear{position:relative}#fa-box.fd-dot .fa-gear:not(.fr-share)::after{content:'';position:absolute;top:1px;right:1px;width:11px;height:11px;border-radius:50%;background:#ff5a5a;border:2px solid #0d2620}`;
document.head.appendChild(css);

function dlg(id) {
  let d = document.getElementById(id);
  if (d) return d;
  const base = document.getElementById('food-plan-style');
  if (base && !document.getElementById(id + '-style')) {
    const s = document.createElement('style');
    s.id = id + '-style';
    s.textContent = base.textContent.replace(/#fp-sheet/g, '#' + id);
    document.head.appendChild(s);
  }
  d = document.createElement('dialog');
  d.id = id;
  document.body.appendChild(d);
  if (id === 'fd-sheet') {
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => { if (CH) { stopChat(); refreshBadge(); } });
  }
  return d;
}
const head = (title, sub, close) => '<div class="fp-grab"></div><div class="fp-head"><div><div class="fp-eye">Доступ</div><h3>' + esc(title) + '</h3>' + (sub ? '<div class="fp-sub">' + esc(sub) + '</div>' : '') + '</div>' + (close === false ? '' : '<button type="button" class="fp-x" data-fd="close" aria-label="Закрыть">✕</button>') + '</div>';

function ask(title, text, buttons) {
  return new Promise(res => {
    const d = dlg('fd-modal');
    d.innerHTML = head(title, '', false) + '<div class="fp-body"><p>' + esc(text) + '</p></div><div class="fp-bar">' + buttons.map(([k, t, c]) => '<button type="button" class="fp-btn ' + (c || '') + '" data-fd-ans="' + esc(k) + '">' + esc(t) + '</button>').join('') + '</div>';
    d.oncancel = e => e.preventDefault();
    d.onclick = e => { const b = e.target.closest('[data-fd-ans]'); if (!b) return; d.onclick = null; d.close(); res(b.dataset.fdAns); };
    if (!d.open) d.showModal();
  });
}
function promptName(title, val) {
  return new Promise(res => {
    const d = dlg('fd-modal');
    d.innerHTML = head(title, '', false) + '<div class="fp-body"><input type="text" id="fd-gname" maxlength="30" placeholder="Название группы" autocomplete="off" value="' + esc(val || '') + '"></div><div class="fp-bar"><button type="button" class="fp-btn pri" data-fd-ans="ok">Сохранить</button><button type="button" class="fp-btn" data-fd-ans="x">Отмена</button></div>';
    d.oncancel = e => e.preventDefault();
    d.onclick = e => {
      const b = e.target.closest('[data-fd-ans]'); if (!b) return;
      const inp = document.getElementById('fd-gname');
      const v = inp ? inp.value.trim() : '';
      d.onclick = null; d.close();
      res(b.dataset.fdAns === 'ok' && v ? v : null);
    };
    if (!d.open) d.showModal();
  });
}

/* ---------- Списки, группы и форма ---------- */
let L = null, G = null, T = null, CH = null, TAB = 'share', F = null;
async function load() {
  L = await req('/api/friends/list');
  try { G = (await req('/api/friends/groups')).groups; } catch (e) { G = null; }
  try { T = await req('/api/chat/threads'); T.map = {}; T.threads.forEach(x => { T.map[x.login.toLowerCase()] = x; }); } catch (e) { T = null; }
  dot();
}
function dot() { const n = (L ? L.invites_in.length : 0) + (T ? T.unread : 0); const b = document.getElementById('fa-box'); if (b) b.classList.toggle('fd-dot', n > 0); }
const unreadOf = login => (T && T.map[String(login).toLowerCase()]) ? T.map[String(login).toLowerCase()].unread : 0;
const permSum = p => SEC.map(([k, n]) => n + ': ' + (p[k] > 0 ? lvTxt(p[k]) : 'скрыто')).join(' · ');
function expTxt(expires, days, pending) {
  if (pending) return days ? 'на ' + days + ' ' + dword(days) + ' после принятия' : 'бессрочно';
  if (!expires) return 'бессрочно';
  const left = Math.ceil((expires - L.server_time) / 86400);
  return left > 0 ? 'осталось ' + left + ' ' + dword(left) : 'срок истёк';
}
const REASON = { expired: 'Срок истёк', owner_not_pro: 'Приостановлен: у владельца нет Pro' };

const CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
const CHEV = '<svg class="fd-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const PENCIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
const TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
const GOPEN = new Set();
let GMENU = null;
const note = t => t ? '<small>' + t + '</small>' : '';
const sw = (id, kind, inner) => G ? '<div class="fd-sw" data-aid="' + id + '" data-kind="' + kind + '"><button type="button" class="fd-swb" data-fd="gset:' + id + ':' + kind + '" aria-label="Переместить в группу">' + PENCIL + '</button>' + inner + '</div>' : inner;
const chatBtn = (login, ok) => (T && ok) ? '<button type="button" class="fd-ic" aria-label="Написать" title="Написать" data-fd="chat:' + encodeURIComponent(login) + '">' + CHAT + (unreadOf(login) ? '<i class="fd-u">' + unreadOf(login) + '</i>' : '') + '</button>' : '';
const shareItem = s => sw(s.id, 'share', shareCard(s));
const sharedItem = s => sw(s.id, 'mine', sharedCard(s));
function shareCard(s) {
  const pend = s.status === 'pending';
  return '<div class="fd-item"><span class="st' + (pend ? ' bad' : '') + '">' + (pend ? 'Ожидает ответа' : 'Активен') + '</span><b>@' + esc(s.login) + '</b>' + note(s.session ? 'Сейчас в сессии: ' + (s.session.mode === 'edit' ? 'редактирование' : 'просмотр') : '') + '<div class="fd-acts"><button type="button" class="fd-edit" data-fd="edit:' + s.id + '">' + PENCIL + '<span>Доступ</span></button>' + chatBtn(s.login, !pend) + (s.session ? '<button data-fd="kick:' + s.id + '">Закрыть сессию</button>' : '') + '<button class="bad" data-fd="revoke:' + s.id + '">' + (pend ? 'Отменить приглашение' : 'Закрыть доступ') + '</button></div></div>';
}
function sharedCard(s) {
  const bad = !!s.reason;
  return '<div class="fd-item"><span class="st' + (bad ? ' bad' : '') + '">' + (bad ? 'Недоступно' : 'Открыто') + '</span><b>@' + esc(s.login) + '</b>' + note([bad ? esc(REASON[s.reason] || 'Доступ недоступен') : '', s.busy_by ? 'Сейчас работает @' + esc(s.busy_by) : ''].filter(Boolean).join('<br>')) + '<div class="fd-acts"><button class="pri" data-fd="enter:' + s.id + '"' + (bad ? ' disabled' : '') + '>Войти в аккаунт</button>' + chatBtn(s.login, true) + '<button class="bad" data-fd="unlink:' + s.id + '">Отвязаться</button></div></div>';
}
function groupHead(g, n, kind) {
  const open = GOPEN.has(g.id);
  return '<div class="fd-ghead' + (open ? ' open' : '') + '" data-gid="' + g.id + '" data-kind="' + kind + '"><button type="button" class="fd-gt" data-fd="gtog:' + g.id + '" aria-expanded="' + open + '"><b>' + esc(g.name) + '</b>' + CHEV + '</button>' + (open ? '<button type="button" class="fd-gi" data-fd="gmenu:' + g.id + '" aria-label="Изменить группу">' + PENCIL + '</button>' : '') + '<span class="fd-gc" title="Участников">' + n + '</span>' + (open && GMENU === g.id ? '<div class="fd-gact">' + (kind === 'share' ? '<button type="button" data-fd="gperm:' + g.id + '">Права группы</button>' : '') + '<button type="button" data-fd="grename:' + g.id + '">Название</button><button type="button" class="fd-gi bad" data-fd="gdel:' + g.id + '" aria-label="Удалить группу">' + TRASH + '</button></div>' : '') + '</div>';
}
function grouped(kind, list, render) {
  if (!G) return list.map(render).join('');
  const groups = G.filter(g => g.kind === kind);
  const used = new Set();
  let out = '';
  groups.forEach(g => {
    const mem = list.filter(x => g.members.indexOf(x.id) >= 0);
    mem.forEach(x => used.add(x.id));
    out += groupHead(g, mem.length, kind) + (!GOPEN.has(g.id) ? '' : mem.length ? mem.map(render).join('') : '<p class="fp-sub fd-gempty">В группе пока никого. Перетащите сюда контакт или сдвиньте его влево.</p>');
  });
  const rest = list.filter(x => !used.has(x.id));
  if (groups.length || rest.length) out += (groups.length ? '<div class="fd-ghead plain" data-gid="0" data-kind="' + kind + '"><b>Без группы</b><span class="fd-gc">' + rest.length + '</span></div>' : '') + rest.map(render).join('');
  return out;
}

function tabHTML() {
  if (TAB === 'share') {
    const note = L.pro ? '' : '<div class="fd-note">Открывать доступ можно на тарифе Pro. Принимать чужие приглашения можно и на Free.<div class="fd-acts"><button class="pri" data-fd="pro">Узнать о Pro</button></div></div>';
    const items = grouped('share', L.sharing, shareItem);
    return note + (L.sharing.length ? items : (L.pro ? '<p class="fp-sub">Вы никому не открыли доступ. Нажмите «Открыть доступ».</p>' : ''));
  }
  const incoming = L.invites_in.map(i => '<div class="fd-item"><span class="st bad">Ожидает вашего действия</span><b>@' + esc(i.login) + '</b><small>Хочет открыть вам доступ к своей странице.<br>' + esc(permSum(i.perms)) + '<br>Срок: ' + expTxt(null, i.days, true) + '</small><div class="fd-acts"><button class="pri" data-fd="accept:' + i.id + '">Принять</button><button data-fd="decline:' + i.id + '">Отклонить</button></div></div>').join('');
  if (!L.invites_in.length && !L.shared.length) return '<p class="fp-sub">Никто пока не открыл вам доступ к своей странице.</p>';
  return incoming + grouped('mine', L.shared, sharedItem);
}
function showMain() {
  const d = dlg('fd-sheet');
  const uSum = list => T ? list.reduce((s, x) => s + unreadOf(x.login), 0) : 0;
  const cnt = { share: uSum(L.sharing.filter(x => x.status === 'accepted')), mine: L.invites_in.length + uSum(L.shared) };
  d.innerHTML = head('Совместный доступ', 'Доступ к страницам по приглашению') + '<div class="fp-body"><div class="fd-tabs">' +
    [['share', 'Доступ ко мне'], ['mine', 'Войти в другой аккаунт']].map(([k, n]) => '<button type="button" class="' + (TAB === k ? 'on' : '') + '" data-fd="tab:' + k + '">' + TAB_ICON[k] + '<span>' + n + '</span>' + (cnt[k] ? '<i>' + cnt[k] + '</i>' : '') + '</button>').join('') + '</div>' + tabHTML() + '</div>' +
    '<div class="fp-bar">' + (TAB === 'share' && L.pro ? '<button class="fp-btn pri" data-fd="new">Открыть доступ</button>' : '') + '<button class="fp-btn" data-fd="close">Закрыть</button></div>';
  if (!d.open) d.showModal();
}
async function openMain(tab) {
  if (!auth()) { say('Войдите в аккаунт'); return; }
  ['fa-sheet', 'fp-sheet'].forEach(id => { const x = document.getElementById(id); if (x && x.open) x.close(); });
  try { await load(); } catch (e) { say(e.message); return; }
  if (tab) TAB = tab; else if (L.invites_in.length) TAB = 'mine'; else if (TAB !== 'share' && TAB !== 'mine') TAB = 'share';
  showMain();
}
function showForm(err) {
  const d = dlg('fd-sheet');
  const isG = !!F.gid;
  d.innerHTML = head(isG ? 'Права группы' : (F.id ? 'Изменить доступ' : 'Открыть доступ'), isG ? F.gname : (F.id ? '@' + F.login : '')) + '<div class="fp-body">' +
    (F.id || isG ? '' : '<label class="fp-sub">Логин друга</label><input type="text" id="fd-login" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="41" placeholder="@Логин" value="' + esc(F.login) + '"><p class="fd-err" id="fd-err" role="alert">' + esc(err || '') + '</p>') +
    SEC.map(([k, n]) => '<div class="fd-row"><b>' + n + '</b><div class="fd-seg">' + LV.map((t, i) => '<button type="button" class="' + (F.perms[k] === i ? 'on' : '') + '" data-fd="perm:' + k + ':' + i + '">' + t + '</button>').join('') + '</div></div>').join('') +
    '<p class="fp-sub">«Скрыть» — раздел другу недоступен. «Только чтение» — можно смотреть, но нельзя менять. «Полный доступ» — весь функционал раздела.</p>' +
    '<div class="fd-row"><b>Срок доступа</b><label class="fd-unl"><input type="checkbox" id="fd-unl" data-fd="unl"' + (F.unl ? ' checked' : '') + '> Бессрочно</label>' + (F.unl ? '' : '<input type="number" id="fd-days" min="1" max="3650" placeholder="Дней" value="' + esc(F.days) + '">') + '</div>' +
    (isG ? '<p class="fp-sub">Права и срок применятся ко всем участникам группы. У тех, кто уже принял приглашение, срок отсчитывается заново с момента сохранения.</p></div>' :
      '<p class="fp-sub">Друг может быть на любом тарифе. Срок считается с момента принятия приглашения. Пока друг редактирует вашу страницу, вы не сможете вносить данные. Правка «Мои данные» изменит ваши нормы КБЖУ.</p></div>') +
    '<div class="fp-bar"><button class="fp-btn pri" data-fd="send">' + (F.id || isG ? 'Сохранить' : 'Отправить приглашение') + '</button><button class="fp-btn" data-fd="back2">Назад</button></div>';
  if (!d.open) d.showModal();
}
function readForm() {
  const l = document.getElementById('fd-login'); if (l) F.login = l.value.trim().replace(/^@+/, '');
  const dd = document.getElementById('fd-days'); if (dd) F.days = dd.value;
}

/* ---------- Выбор группы ---------- */
async function pickGroup(aid, kind) {
  if (!G) return;
  const gs = G.filter(g => g.kind === kind);
  const cur = gs.find(g => g.members.indexOf(aid) >= 0);
  const btns = gs.map(g => ['g:' + g.id, (cur && cur.id === g.id ? '✓ ' : '') + g.name, '']);
  btns.push(['new', '＋ Новая группа', 'pri']);
  if (cur) btns.push(['g:0', 'Убрать из группы', '']);
  btns.push(['x', 'Отмена', '']);
  const ans = await ask('В какую группу добавить?', gs.length ? 'Выберите группу для этого контакта.' : 'Групп пока нет — создайте первую.', btns);
  if (!ans || ans === 'x') return;
  let gid;
  if (ans === 'new') {
    const nm = await promptName('Новая группа', '');
    if (!nm) return;
    gid = (await req('/api/friends/groups/create', { kind, name: nm })).id;
  } else gid = parseInt(ans.slice(2), 10);
  await req('/api/friends/groups/assign', { access_id: aid, group_id: gid || null });
  if (gid) GOPEN.add(gid);
  await load();
  showMain();
}

/* ---------- Мини-чат ---------- */
function hhmm(ts) {
  const d = new Date(ts * 1000), n = new Date(), p = x => String(x).padStart(2, '0');
  const t = p(d.getHours()) + ':' + p(d.getMinutes());
  return d.toDateString() === n.toDateString() ? t : p(d.getDate()) + '.' + p(d.getMonth() + 1) + ' ' + t;
}
function stopChat() { if (CH) { clearInterval(CH.t); CH = null; } }
function drawMsgs(force) {
  const m = document.getElementById('fd-msgs');
  if (!m || !CH) return;
  const atBottom = m.scrollHeight - m.scrollTop - m.clientHeight < 60;
  const html = CH.msgs.length ? CH.msgs.map(x => '<div class="fd-m ' + (x.mine ? 'me' : 'th') + '"><span>' + esc(x.body).replace(/\n/g, '<br>') + '</span><i>' + hhmm(x.ts) + (x.mine ? (x.id <= CH.peerRead ? ' ✓✓' : ' ✓') : '') + '</i></div>').join('') : '<p class="fp-sub">Сообщений пока нет. Напишите первым.</p>';
  if (m.dataset.h !== html) { m.dataset.h = html; m.innerHTML = html; if (force || atBottom) m.scrollTop = m.scrollHeight; }
}
async function chatPoll(first) {
  const ch = CH;
  if (!ch || ch.busy) return;
  ch.busy = true;
  try {
    const r = await req('/api/chat/messages?login=' + encodeURIComponent(ch.login) + '&after=' + ch.last);
    if (CH !== ch) return;
    ch.peerRead = r.peer_read || 0;
    const fresh = r.messages.filter(x => x.id > ch.last);
    if (fresh.length) { ch.msgs = ch.msgs.concat(fresh); ch.last = ch.msgs[ch.msgs.length - 1].id; }
    drawMsgs(first === true || fresh.length > 0);
  } catch (e) {
    if (first === true) { const m = document.getElementById('fd-msgs'); if (m) m.innerHTML = '<p class="fd-err">' + esc(e.message) + '</p>'; }
  } finally { ch.busy = false; }
}
function openChat(login) {
  stopChat();
  CH = { login, last: 0, msgs: [], peerRead: 0, busy: false, t: 0 };
  const d = dlg('fd-sheet');
  d.innerHTML = head('Чат', '@' + login) + '<div class="fp-body"><div id="fd-msgs" class="fd-msgs"><p class="fp-sub">Загрузка…</p></div><div class="fd-comp"><input type="text" id="fd-cin" maxlength="1000" placeholder="Сообщение" autocomplete="off" enterkeyhint="send"><button type="button" class="fd-send" data-fd="csend" aria-label="Отправить">' + SEND + '</button></div></div><div class="fp-bar"><button class="fp-btn" data-fd="cback">Назад к списку</button></div>';
  if (!d.open) d.showModal();
  chatPoll(true);
  CH.t = setInterval(chatPoll, 4000);
}
async function chatSend() {
  const inp = document.getElementById('fd-cin');
  const ch = CH;
  if (!inp || !ch) return;
  const text = inp.value.trim();
  if (!text) return;
  inp.disabled = true;
  try {
    const r = await req('/api/chat/send', { login: ch.login, body: text });
    inp.value = '';
    if (CH === ch && r.message.id > ch.last) { ch.msgs.push(r.message); ch.last = r.message.id; }
    drawMsgs(true);
  } catch (e) { say(e.message); }
  finally { inp.disabled = false; try { inp.focus(); } catch (e) {} }
}
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target && e.target.id === 'fd-cin') { e.preventDefault(); chatSend(); }
});

/* ---------- Режим чужой страницы ---------- */
let VM = null, ROLOCK = null, LOCK_OPEN = false, saved = null, pingT = 0, tickT = 0, lastToast = 0, lastRestore = 0, renderWrapped = false;
const canon = s => { try { const o = JSON.parse(s); if (o && o.foodPrefs) delete o.foodPrefs.t; return JSON.stringify(o); } catch (e) { return String(s); } };
const norm = s => { try { return JSON.stringify(JSON.parse(s)); } catch (e) { return s; } };
function isDirty() {
  if (!VM) return false;
  const ks = new Set([...Object.keys(VM.data), ...Object.keys(VM.orig)]);
  for (const k of ks) { const a = VM.data[k], b = VM.orig[k]; if (a === b) continue; if (k === 'nt1' && a != null && b != null && canon(a) === canon(b)) continue; return true; }
  return false;
}
function vmKeys() {
  const out = Object.keys(VM.data), n = saved.len.get.call(LS);
  for (let i = 0; i < n; i++) { const k = saved.key.call(LS, i); if (k && !isData(k)) out.push(k); }
  return out;
}
function restoreFrom(str) { try { S = JSON.parse(str); if (typeof render === 'function') render(); } catch (e) {} }
function toastOnce(m) { if (Date.now() - lastToast > 3000) { lastToast = Date.now(); say(m); } }
function blockedSec(k, v) {
  if (k === 'nt1') {
    let a, b;
    try { a = JSON.parse(v) || {}; b = JSON.parse(VM.data.nt1 || '{}') || {}; } catch (e) { return null; }
    for (const x of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (x === 'foodPrefs' || JSON.stringify(a[x]) === JSON.stringify(b[x])) continue;
      const s = secKey(x);
      if (s && VM.perms[s] < 2) return s;
    }
    return null;
  }
  const s = secKey(k);
  return s && VM.perms[s] < 2 ? s : null;
}
function onWrite(k, v) {
  if (ROLOCK && !VM) {
    const cur = saved.get.call(LS, k);
    if (k === 'nt1' && cur != null && canon(cur) === canon(v)) return;
    toastOnce('Сейчас в аккаунте работает @' + ROLOCK.login + ': вносить данные нельзя');
    if (Date.now() - lastRestore > 1500) { lastRestore = Date.now(); if (k === 'nt1' && cur) restoreFrom(cur); showLock(); }
    return;
  }
  if (!VM) return;
  if (VM.ro || blockedSec(k, v)) {
    if (k === 'nt1' && canon(v) === canon(VM.data.nt1 || '')) return;
    toastOnce(NOEDIT);
    if (Date.now() - lastRestore > 1500) { lastRestore = Date.now(); restoreFrom(VM.data.nt1); }
    return;
  }
  VM.data[k] = k === 'nt1' ? norm(v) : v;
}
function onRemove(k) {
  if (ROLOCK && !VM) return;
  if (!VM) return;
  if (VM.ro || blockedSec(k, '')) { toastOnce(NOEDIT); return; }
  delete VM.data[k];
}
function navTo(sec, silent) {
  const b = Array.from(document.querySelectorAll('#nav button')).find(x => NAV_RE[sec].test(x.textContent.replace(/✕/g, '')));
  if (b) { b.click(); return true; }
  if (!silent) say('Откройте нужный раздел из меню');
  return false;
}
async function showHidden() {
  if (!VM || VM.hiddenOpen) return;
  VM.hiddenOpen = true;
  const avail = SEC.filter(([k]) => VM.perms[k] > 0);
  const btns = avail.map(([k, n], i) => ['go:' + k, 'Перейти в раздел «' + n + '» · ' + (VM.ro && VM.perms[k] === 2 ? lvTxt(1) : lvTxt(VM.perms[k])), i === 0 ? 'pri' : '']);
  btns.push(['x', 'Закрыть', '']);
  const ans = await ask('Раздел скрыт', 'Ваш друг предпочёл скрыть данный раздел.' + (avail.length ? ' Для вас доступны:' : ' Других доступных разделов нет.'), btns);
  if (VM) VM.hiddenOpen = false;
  if (ans && ans.indexOf('go:') === 0) navTo(ans.slice(3));
}
function guardTab() {
  if (!VM) return;
  let t; try { t = tab; } catch (e) { return; }
  const sec = tabSec(t);
  if (sec && VM.perms[sec] === 0) {
    try { tab = VM.lastTab || 'home'; } catch (e) {}
    if (!VM.quiet) showHidden();
  } else VM.lastTab = t;
}
function installGuard() {
  if (saved) return;
  const SP = Storage.prototype;
  saved = { get: SP.getItem, set: SP.setItem, rem: SP.removeItem, key: SP.key, len: Object.getOwnPropertyDescriptor(SP, 'length') };
  SP.getItem = function (k) { if (this === LS && VM && isData(String(k))) return Object.prototype.hasOwnProperty.call(VM.data, k) ? VM.data[k] : null; return saved.get.call(this, k); };
  SP.setItem = function (k, v) { if (this === LS && (VM || ROLOCK) && isData(String(k))) return onWrite(String(k), String(v)); return saved.set.call(this, k, v); };
  SP.removeItem = function (k) { if (this === LS && (VM || ROLOCK) && isData(String(k))) return onRemove(String(k)); return saved.rem.call(this, k); };
  SP.key = function (i) { if (this === LS && VM) { const ks = vmKeys(); return i < ks.length ? ks[i] : null; } return saved.key.call(this, i); };
  Object.defineProperty(SP, 'length', { configurable: true, get() { if (this === LS && VM) return vmKeys().length; return saved.len.get.call(this); } });
  if (!renderWrapped && typeof render === 'function') {
    renderWrapped = true;
    const pr = render;
    render = function () { try { guardTab(); } catch (e) {} return pr.apply(this, arguments); };
  }
}
const rf = window.fetch.bind(window);
window.fetch = function (u, o) {
  const url = typeof u === 'string' ? u : (u && u.url) || '';
  if (VM && /\/api\/sync(\?|$)/.test(url)) {
    let base = 0; try { base = JSON.parse(LS.getItem('setup_sync_meta')).base || 0; } catch (e) {}
    return Promise.resolve(new Response(JSON.stringify({ login: '', data: null, updated_at: base }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
  }
  return rf(u, o);
};

async function openFriend(id, mode) {
  if (VM) { say('Сначала вернитесь на свою страницу'); return; }
  let r;
  try { r = await req('/api/friends/open', { id, mode }); }
  catch (e) {
    if (mode === 'edit' && e.status === 409) { say(e.message + ': открыто только чтение'); try { r = await req('/api/friends/open', { id, mode: 'read' }); } catch (e2) { say(e2.message); return; } }
    else { say(e.message); return; }
  }
  installGuard();
  const data = {};
  Object.keys(r.data).forEach(k => { data[k] = k === 'nt1' ? norm(r.data[k]) : r.data[k]; });
  VM = { id, owner: r.owner, mode: r.mode, ro: r.mode !== 'edit', perms: r.perms, data, orig: Object.assign({}, data), version: r.version, ownS: S, t0: Date.now(), lastTab: 'home', quiet: true };
  try { S = JSON.parse(data.nt1); } catch (e) { VM = null; say('Не удалось открыть страницу'); return; }
  document.body.classList.add('fd-view');
  const sh = document.getElementById('fd-sheet'); if (sh && sh.open) sh.close();
  bar();
  clearInterval(pingT); clearInterval(tickT);
  pingT = setInterval(ping, 20000);
  tickT = setInterval(tick, 1000);
  try { if (typeof render === 'function') render(); window.scrollTo(0, 0); } catch (e) {}
  const first = ORDER.find(k => VM.perms[k] > 0);
  setTimeout(() => { if (!VM) return; if (first) navTo(first, true); setTimeout(() => { if (VM) VM.quiet = false; }, 400); }, 80);
}
function avatarHTML() {
  let v = null; try { v = LS.getItem('setup_avatar'); } catch (e) {}
  let src = '';
  if (v) { if (/^(data:|https?:)/.test(v)) src = v; else { try { const m = JSON.stringify(JSON.parse(v)).match(/"((?:data:|https?:)[^"]+)"/); if (m) src = m[1]; } catch (e) {} } }
  if (src) return '<img src="' + esc(src) + '" alt="">';
  const a = auth();
  return esc(((a && a.login) || '?').slice(0, 1).toUpperCase());
}
function elapsed() {
  if (!VM) return '0:00';
  const s = Math.max(0, Math.floor((Date.now() - VM.t0) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
}
function tick() { const t = document.getElementById('fd-tm'); if (t) t.textContent = elapsed(); }
function levelLabel() {
  let t; try { t = tab; } catch (e) {}
  const sec = tabSec(t);
  let lv = sec && VM.perms[sec] > 0 ? VM.perms[sec] : Math.max.apply(null, ORDER.map(k => VM.perms[k]));
  if (VM.ro && lv === 2) lv = 1;
  const txt = lvTxt(lv);
  return (sec && VM.perms[sec] > 0 ? '' : 'макс.: ') + (sec && VM.perms[sec] > 0 ? txt.charAt(0).toUpperCase() + txt.slice(1) : txt);
}
function bar() {
  let b = document.getElementById('fd-bar');
  if (!VM) { if (b) b.remove(); const m = document.getElementById('fd-menu'); if (m) m.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'fd-bar'; document.body.appendChild(b); }
  const html = '<div class="fd-t">Сейчас вы в окне: <b>@' + esc(VM.owner.login) + '</b><span class="fd-tm" id="fd-tm">' + elapsed() + '</span></div><span class="fd-lv">' + esc(levelLabel()) + '</span><button type="button" class="fd-end" data-fd="back">Завершить сессию</button><button type="button" class="fd-av" data-fd="avatar" aria-label="Меню">' + avatarHTML() + '</button>';
  const key = html.replace(/id="fd-tm">[^<]*/, '');
  if (b.dataset.h !== key) { b.dataset.h = key; b.innerHTML = html; }
}
function markNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  nav.querySelectorAll('button').forEach(b => {
    let hid = false;
    if (VM) {
      const label = b.textContent.replace(/✕/g, '');
      const sec = ORDER.find(k => NAV_RE[k].test(label));
      hid = !!(sec && VM.perms[sec] === 0);
    }
    b.classList.toggle('fd-hid', hid);
    const x = b.querySelector(':scope>.fd-x');
    if (hid && !x) { const i = document.createElement('i'); i.className = 'fd-x'; i.textContent = '✕'; b.appendChild(i); }
    else if (!hid && x) x.remove();
  });
}
function toggleMenu() {
  let m = document.getElementById('fd-menu');
  if (m) { m.remove(); return; }
  if (!VM) return;
  const secs = SEC.filter(([k]) => VM.perms[k] > 0).map(([k, n]) => n + ' (' + (VM.ro ? lvTxt(1) : lvTxt(VM.perms[k])) + ')').join(', ');
  m = document.createElement('div'); m.id = 'fd-menu';
  m.innerHTML = '<p>Вы на странице <b>@' + esc(VM.owner.login) + '</b>. Доступно: ' + esc(secs) + '</p><button type="button" data-fd="back">Вернуться на мою страницу</button>';
  document.body.appendChild(m);
}
const CLOSED = { owner: 'Владелец закрыл сессию. Несохранённые изменения не сохранены.', expired: 'Срок доступа истёк.', owner_not_pro: 'Доступ приостановлен: у владельца нет тарифа Pro.', other: 'Страницу открыл другой друг для правки.', timeout: 'Сессия завершена: долго не было связи.', revoked: 'Доступ закрыт.', friend: 'Сессия завершена.' };
async function ping() {
  if (!VM) return;
  try {
    const r = await req('/api/friends/ping', { id: VM.id });
    if (r.closed) { await forceExit(CLOSED[r.by] || 'Сессия завершена.'); return; }
    if (r.perms) { VM.perms = r.perms; bar(); markNav(); }
  } catch (e) { if (e.status === 401) forceExit('Вы вышли из аккаунта.'); }
}
async function forceExit(msg) {
  if (!VM) return;
  const m = document.getElementById('fd-menu'); if (m) m.remove();
  await ask('Сессия завершена', msg, [['ok', 'Понятно', 'pri']]);
  await leave(false);
}
async function saveVM() {
  try { await req('/api/friends/save', { id: VM.id, base: VM.version, data: VM.data }); return true; } catch (e) { return e.message || 'Ошибка'; }
}
async function back() {
  if (!VM) return;
  const m = document.getElementById('fd-menu'); if (m) m.remove();
  if (!VM.ro && isDirty()) {
    let msg = 'Вы внесли изменения на странице @' + VM.owner.login + '.';
    for (;;) {
      const ch = await ask('Сохранить изменения перед выходом?', msg, [['save', 'Сохранить', 'pri'], ['discard', 'Оставить как было', ''], ['stay', 'Остаться', '']]);
      if (ch === 'stay') return;
      if (ch === 'discard') break;
      const r = await saveVM();
      if (r === true) { say('Изменения сохранены'); break; }
      msg = 'Не удалось сохранить: ' + r;
    }
  }
  await leave(true);
}
async function leave(notify) {
  if (!VM) return;
  clearInterval(pingT); clearInterval(tickT);
  const id = VM.id, own = VM.ownS;
  if (notify) { try { await req('/api/friends/close', { id }); } catch (e) {} }
  VM = null;
  S = own;
  document.body.classList.remove('fd-view');
  bar(); markNav();
  try { if (typeof render === 'function') render(); window.scrollTo(0, 0); } catch (e) {}
  setTimeout(() => { if (!navTo('profile', true)) { try { tab = 'goals'; if (typeof render === 'function') render(); } catch (e) {} } }, 80);
}

/* ---------- Блокировка владельца ---------- */
function strip() {
  let s = document.getElementById('fd-strip');
  const show = ROLOCK && !LOCK_OPEN && !VM;
  document.body.classList.toggle('fd-lockbar', !!show);
  if (!show) { if (s) s.remove(); return; }
  if (!s) { s = document.createElement('div'); s.id = 'fd-strip'; document.body.appendChild(s); }
  const t = '<span>Сейчас в аккаунте работает @' + esc(ROLOCK.login) + ' — только чтение</span><button type="button" data-fd="lockopen">Подробнее</button>';
  if (s.innerHTML !== t) s.innerHTML = t;
}
function showLock() {
  if (!ROLOCK || LOCK_OPEN || VM) return;
  LOCK_OPEN = true; strip();
  const d = dlg('fd-modal');
  d.innerHTML = head('Страница занята', '', false) + '<div class="fp-body"><p>В данный момент в вашем аккаунте работает <b>@' + esc(ROLOCK.login) + '</b>. Пока он не закончит, вносить данные нельзя.</p></div><div class="fp-bar"><button type="button" class="fp-btn pri" data-fd="lkick">Закрыть сессию</button><button type="button" class="fp-btn" data-fd="lwait">Не мешать работать</button></div>';
  d.oncancel = e => e.preventDefault();
  if (!d.open) d.showModal();
}
function hideLock() { LOCK_OPEN = false; const d = document.getElementById('fd-modal'); if (d && d.open && /Страница занята/.test(d.textContent)) d.close(); strip(); }
async function pollLock() {
  if (!auth() || VM) return;
  try {
    const r = await req('/api/friends/lock');
    if (r.locked) {
      const fresh = !ROLOCK || ROLOCK.access_id !== r.access_id;
      installGuard();
      ROLOCK = { access_id: r.access_id, login: r.login };
      if (fresh) { LOCK_OPEN = false; showLock(); } else strip();
    } else if (ROLOCK) {
      ROLOCK = null; hideLock();
      say('Друг закончил работу, страница обновляется');
      setTimeout(() => location.reload(), 900);
    }
  } catch (e) {}
}
setInterval(pollLock, 20000);
setTimeout(pollLock, 4000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) pollLock(); });

/* ---------- Перетаскивание и свайп контактов ---------- */
let DR = null, SWP = null, MS = null, lpT = 0, SUPP = 0;
function swClose(except) { document.querySelectorAll('.fd-sw.sw-open').forEach(x => { if (x !== except) x.classList.remove('sw-open'); }); }
function dragStart(el, x, y) {
  swClose();
  const r = el.getBoundingClientRect();
  const ghost = el.cloneNode(true);
  ghost.classList.remove('sw-open'); ghost.classList.add('fd-ghost');
  ghost.style.width = r.width + 'px'; ghost.style.left = r.left + 'px'; ghost.style.top = r.top + 'px';
  (document.getElementById('fd-sheet') || document.body).appendChild(ghost);
  el.classList.add('fd-dragging');
  DR = { el, ghost, dx: x - r.left, dy: y - r.top, aid: parseInt(el.dataset.aid, 10), kind: el.dataset.kind, over: null };
  try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) {}
}
function dragMove(x, y) {
  DR.ghost.style.left = (x - DR.dx) + 'px'; DR.ghost.style.top = (y - DR.dy) + 'px';
  const t = document.elementFromPoint(x, y), h = t && t.closest ? t.closest('.fd-ghead[data-gid]') : null;
  const ok = h && h.dataset.kind === DR.kind ? h : null;
  if (DR.over !== ok) { if (DR.over) DR.over.classList.remove('drop'); DR.over = ok; if (ok) ok.classList.add('drop'); }
  const sh = document.getElementById('fd-sheet');
  if (sh) { const r = sh.getBoundingClientRect(); if (y < r.top + 70) sh.scrollTop -= 12; else if (y > r.bottom - 70) sh.scrollTop += 12; }
}
async function dragEnd(cancel) {
  const d = DR; DR = null; if (!d) return;
  SUPP = Date.now();
  d.ghost.remove(); d.el.classList.remove('fd-dragging'); if (d.over) d.over.classList.remove('drop');
  if (cancel || !d.over) return;
  const gid = parseInt(d.over.dataset.gid, 10) || 0;
  try {
    await req('/api/friends/groups/assign', { access_id: d.aid, group_id: gid || null });
    if (gid) GOPEN.add(gid);
    await load(); showMain();
  } catch (e) { say(e.message); }
}
document.addEventListener('touchstart', e => {
  const el = e.target.closest && e.target.closest('.fd-sw');
  if (!el || e.touches.length !== 1 || DR || e.target.closest('.fd-swb')) return;
  const t = e.touches[0];
  SWP = { el, x: t.clientX, y: t.clientY, mode: '', dx: 0 };
  clearTimeout(lpT);
  lpT = setTimeout(() => { if (SWP && !SWP.mode) { SWP.mode = 'drag'; dragStart(el, SWP.x, SWP.y); } }, 450);
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!SWP) return;
  const t = e.touches[0], dx = t.clientX - SWP.x, dy = t.clientY - SWP.y;
  if (SWP.mode === 'drag') { if (e.cancelable) e.preventDefault(); dragMove(t.clientX, t.clientY); return; }
  if (!SWP.mode && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) { clearTimeout(lpT); SWP.mode = Math.abs(dx) > Math.abs(dy) ? 'swipe' : 'scroll'; }
  if (SWP.mode === 'swipe') { if (e.cancelable) e.preventDefault(); SWP.dx = dx; }
}, { passive: false });
document.addEventListener('touchend', () => {
  clearTimeout(lpT);
  const s = SWP; SWP = null;
  if (!s) return;
  if (s.mode === 'drag') dragEnd(false);
  else if (s.mode === 'swipe') {
    SUPP = Date.now();
    if (s.dx < -40) { swClose(s.el); s.el.classList.add('sw-open'); } else if (s.dx > 40) s.el.classList.remove('sw-open');
  }
}, true);
document.addEventListener('touchcancel', () => { clearTimeout(lpT); const s = SWP; SWP = null; if (s && s.mode === 'drag') dragEnd(true); }, true);
document.addEventListener('mousedown', e => {
  const el = e.target.closest && e.target.closest('.fd-sw');
  if (!el || e.button !== 0 || e.target.closest('button,input,a')) return;
  MS = { el, x: e.clientX, y: e.clientY };
}, true);
document.addEventListener('mousemove', e => {
  if (DR) { dragMove(e.clientX, e.clientY); return; }
  if (MS && Math.hypot(e.clientX - MS.x, e.clientY - MS.y) > 6) { dragStart(MS.el, MS.x, MS.y); dragMove(e.clientX, e.clientY); }
}, true);
document.addEventListener('mouseup', () => { MS = null; if (DR) dragEnd(false); }, true);

/* ---------- Действия ---------- */
async function act(a) {
  const [name, p1, p2] = a.split(':');
  try {
    if (name === 'close') { const d = document.getElementById('fd-sheet'); if (d) d.close(); }
    else if (name === 'open') await openMain();
    else if (name === 'tab') { TAB = p1; showMain(); }
    else if (name === 'pro') { const d = document.getElementById('fd-sheet'); if (d) d.close(); if (window.FoodPlan && window.FoodPlan.open) window.FoodPlan.open(); }
    else if (name === 'new') { F = { id: null, login: '', unl: true, days: '30', perms: { food: 1, sport: 1, habits: 1, profile: 0 } }; showForm(); }
    else if (name === 'edit') { const s = L.sharing.find(x => String(x.id) === p1); if (!s) return; F = { id: s.id, login: s.login, status: s.status, unl: !s.days, days: String(s.days || 30), perms: Object.assign({}, s.perms) }; showForm(); }
    else if (name === 'perm') { readForm(); F.perms[p1] = parseInt(p2, 10); showForm(); }
    else if (name === 'unl') { readForm(); F.unl = document.getElementById('fd-unl').checked; showForm(); }
    else if (name === 'back2') { await load(); showMain(); }
    else if (name === 'send') {
      readForm();
      const days = F.unl ? null : parseInt(F.days, 10);
      if (!F.unl && !(days >= 1)) { say('Укажите число дней или выберите «Бессрочно»'); return; }
      if (!F.id && !F.gid && F.login.length < 3) { showForm('Введите логин друга (минимум 3 символа)'); return; }
      if (!Object.values(F.perms).some(v => v > 0)) { say('Откройте хотя бы один раздел: «Только чтение» или «Полный доступ»'); return; }
      if (F.gid) {
        const r = await req('/api/friends/groups/perms', { id: F.gid, perms: F.perms, days });
        await load();
        TAB = 'share';
        say('Права обновлены у участников группы: ' + r.count);
        showMain();
        return;
      }
      if (F.id) await req('/api/friends/update', { id: F.id, perms: F.perms, days });
      else {
        try { await req('/api/friends/invite', { login: F.login, perms: F.perms, days }); }
        catch (e) { if (e.status === 404) { showForm('Аккаунт не существует. Приглашение не отправлено'); say('Аккаунт не существует'); return; } throw e; }
      }
      await load();
      TAB = 'share';
      say(F.id ? 'Доступ обновлён' : 'Приглашение отправлено: статус «Ожидает ответа»');
      showMain();
    }
    else if (name === 'accept' || name === 'decline') { await req('/api/friends/respond', { id: parseInt(p1, 10), accept: name === 'accept' }); say(name === 'accept' ? 'Приглашение принято' : 'Приглашение отклонено'); TAB = 'mine'; await load(); showMain(); }
    else if (name === 'revoke') { const ok = await ask('Закрыть доступ?', 'Доступ будет закрыт или приглашение отменено, текущая сессия (если есть) завершится.', [['y', 'Подтвердить', 'pri'], ['n', 'Отмена', '']]); if (ok === 'y') { await req('/api/friends/revoke', { id: parseInt(p1, 10) }); await load(); } showMain(); }
    else if (name === 'unlink') { const s = L.shared.find(x => String(x.id) === p1); const ok = await ask('Отвязаться?', 'Вы больше не сможете входить в аккаунт' + (s ? ' @' + s.login : '') + '. Чтобы вернуть доступ, владельцу придётся пригласить вас снова.', [['y', 'Отвязаться', 'pri'], ['n', 'Отмена', '']]); if (ok === 'y') { await req('/api/friends/revoke', { id: parseInt(p1, 10) }); say('Вы отвязались от аккаунта'); await load(); } showMain(); }
    else if (name === 'kick') { await req('/api/friends/kick', { id: parseInt(p1, 10) }); say('Сессия друга закрыта'); await load(); showMain(); }
    else if (name === 'enter') { const s = L.shared.find(x => String(x.id) === p1); const canEdit = !!s && SEC.some(([k]) => s.perms[k] === 2); await openFriend(parseInt(p1, 10), canEdit && !s.busy_by ? 'edit' : 'read'); if (canEdit && s.busy_by && VM) say('Сейчас работает @' + s.busy_by + ': открыто только чтение'); }
    else if (name === 'gtog') { const id = parseInt(p1, 10); if (GOPEN.has(id)) { GOPEN.delete(id); if (GMENU === id) GMENU = null; } else GOPEN.add(id); showMain(); }
    else if (name === 'gmenu') { const id = parseInt(p1, 10); GMENU = GMENU === id ? null : id; showMain(); }
    else if (name === 'gnew') {
      const kind = TAB === 'share' ? 'share' : 'mine';
      const nm = await promptName('Новая группа', '');
      if (nm) { await req('/api/friends/groups/create', { kind, name: nm }); await load(); say('Группа создана'); }
      showMain();
    }
    else if (name === 'grename') {
      const g = G && G.find(x => String(x.id) === p1); if (!g) return;
      const nm = await promptName('Название группы', g.name);
      if (nm && nm !== g.name) { await req('/api/friends/groups/rename', { id: g.id, name: nm }); await load(); }
      GMENU = null;
      showMain();
    }
    else if (name === 'gdel') {
      const g = G && G.find(x => String(x.id) === p1); if (!g) return;
      const ok = await ask('Удалить группу?', 'Группа «' + g.name + '» будет удалена. Люди из неё останутся в списке без группы, их доступ не изменится.', [['y', 'Удалить', 'pri'], ['n', 'Отмена', '']]);
      if (ok === 'y') { await req('/api/friends/groups/delete', { id: g.id }); GOPEN.delete(g.id); GMENU = null; await load(); }
      showMain();
    }
    else if (name === 'gset') await pickGroup(parseInt(p1, 10), p2);
    else if (name === 'gperm') {
      const g = G && G.find(x => String(x.id) === p1); if (!g) return;
      const mem = L.sharing.filter(x => g.members.indexOf(x.id) >= 0);
      if (!mem.length) { say('В группе пока никого: перетащите контакты в группу или сдвиньте контакт влево'); return; }
      F = { id: null, gid: g.id, gname: g.name, unl: !mem[0].days, days: String(mem[0].days || 30), perms: Object.assign({}, mem[0].perms) };
      showForm();
    }
    else if (name === 'chat') openChat(decodeURIComponent(p1));
    else if (name === 'csend') await chatSend();
    else if (name === 'cback') { stopChat(); await load(); showMain(); }
    else if (name === 'avatar') toggleMenu();
    else if (name === 'back') await back();
    else if (name === 'lockopen') { LOCK_OPEN = false; showLock(); }
    else if (name === 'lwait') { const d = document.getElementById('fd-modal'); if (d) d.close(); LOCK_OPEN = false; strip(); }
    else if (name === 'lkick') { if (ROLOCK) { await req('/api/friends/kick', { id: ROLOCK.access_id }); ROLOCK = null; say('Сессия закрыта, можно работать'); } hideLock(); }
  } catch (e) {
    say(e.message);
    if (name === 'accept' || name === 'decline' || name === 'revoke' || name === 'unlink' || name === 'kick') { try { await load(); showMain(); } catch (x) {} }
  }
}
document.addEventListener('click', e => {
  if (Date.now() - SUPP < 500) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  const b = e.target.closest && e.target.closest('[data-fd]');
  if (b) { e.preventDefault(); e.stopImmediatePropagation(); act(b.dataset.fd); return; }
  const nb = VM && e.target.closest && e.target.closest('#nav button');
  if (nb && nb.classList.contains('fd-hid')) { e.preventDefault(); e.stopImmediatePropagation(); showHidden(); return; }
  const m = document.getElementById('fd-menu');
  if (m && !m.contains(e.target)) m.remove();
}, true);

/* ---------- Встраивание в интерфейс ---------- */
const PRO_LINE = 'Совместный доступ к вашей странице: питание, спорт, привычки и «Мои данные» — скрыть, только чтение или полный доступ, срок по вашему выбору; группы контактов и мини-чат';
function patch() {
  if (VM) { bar(); }
  markNav();
  const m = document.getElementById('fa-sheet');
  if (m && m.open && auth() && !VM) {
    const out = m.querySelector('[data-fa="logout"]');
    if (out && !m.querySelector('[data-fd="open"]')) {
      const b = document.createElement('button');
      b.className = 'fa-item'; b.dataset.fd = 'open';
      b.textContent = 'Совместный доступ' + (L && L.invites_in.length ? ' (' + L.invites_in.length + ')' : '');
      out.before(b);
    }
  }
  const p = document.getElementById('fp-sheet');
  if (p && p.open) p.querySelectorAll('.fp-list.pro').forEach(ul => { if (!ul.querySelector('[data-fd-li]')) { const li = document.createElement('li'); li.dataset.fdLi = '1'; li.textContent = PRO_LINE; ul.appendChild(li); } });
  if (L) dot();
}
let raf = 0;
const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { patch(); } catch (e) {} }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
setInterval(sched, 1500);
sched();
async function refreshBadge() { if (!auth() || VM) return; try { await load(); } catch (e) {} }
setInterval(refreshBadge, 60000);
setTimeout(refreshBadge, 3000);
window.FoodFriends = { open: openMain };
})();
