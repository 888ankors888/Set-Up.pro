/* «Совместный доступ» в виде списка друзей, как в соцсетях.
   Вверху поле поиска по логинам друзей; если логина нет среди друзей — кнопка «Добавить друга» (приглашение).
   Под полем группы-чипы: «Все», свои группы и «＋». Друг после принятия приглашения попадает в «Все»;
   дружба взаимная (встречную запись создаёт сервер), доступ к разделам — односторонний.
   Карточка друга: аватар, @логин, «Войти в аккаунт» (если друг открыл вам разделы) и чат.
   Свайп влево или долгое нажатие показывает карандаш: окно доступов (чат вкл/выкл; Питание, Спорт, Привычки,
   «Мои данные» — Скрыть / Только чтение / Полный доступ; срок; группа) и кнопка «Удалить из друзей и запретить доступы».
   При приглашении по умолчанию: чат включён, все разделы «Только чтение».
   Вход открывает первый доступный раздел (Питание → Спорт → Привычки → Мои данные), при выходе друг попадает в «Мои данные» своего аккаунта.
   Данные владельца живут только в памяти страницы (подмена localStorage), синхронизация вашего аккаунта на это время блокируется.
   Окно называется #ff-sheet (id #fd-sheet занят окном доставки из food-delivery.js). */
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
.fd-item{padding:12px;border-radius:16px;background:linear-gradient(160deg,#16403a,#0e2822);border:1px solid rgba(178,232,207,.18);margin:8px 0}.fd-item b{font-size:16px}.fd-item small{display:block;color:#98b5aa;margin-top:2px;font-size:12.5px;line-height:1.4}.fd-item .st{float:right;max-width:55%;text-align:right;font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;background:rgba(198,248,92,.14);color:#c6f85c}.fd-item .st.bad{background:rgba(255,207,92,.16);color:#ffcf5c}.fd-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.fd-acts button{flex:1;min-width:110px;min-height:40px;border-radius:12px;border:1px solid rgba(178,232,207,.25);background:rgba(255,255,255,.05);color:#eef7f2;font:700 13px system-ui,sans-serif;cursor:pointer}.fd-acts button.pri{background:#c6f85c;color:#0a1914;border:0}.fd-acts button.bad{color:#ff8a7a}.fd-acts button:disabled{opacity:.5}
.fd-u{display:inline-block;min-width:18px;margin-left:6px;padding:1px 6px;border-radius:99px;background:#ff5a5a;color:#fff;font:800 11px/16px system-ui,sans-serif;font-style:normal}
.fd-sw{position:relative;overflow:hidden;border-radius:16px;margin:6px 0;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}.fd-sw .fd-fc{position:relative;z-index:1;transition:transform .2s}.fd-sw.sw-open .fd-fc{transform:translateX(-58px)}.fd-swb{position:absolute;right:5px;top:50%;margin-top:-22px;width:44px;height:44px;border-radius:50%;border:0;background:#c6f85c;color:#0a1914;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .2s;cursor:pointer;padding:0}.fd-swb svg{width:20px;height:20px}.fd-sw.sw-open .fd-swb{opacity:1;pointer-events:auto}
.fd-srch{position:relative;display:flex;align-items:center;margin:2px 0 10px}.fd-srch>svg{position:absolute;left:13px;width:18px;height:18px;color:#7f9b90;pointer-events:none;z-index:1}#ff-sheet .fd-srch input[type=text]{margin:0;padding-left:40px;padding-right:52px}.fd-add{position:absolute;right:5px;width:40px;height:40px;border-radius:10px;border:0;background:#c6f85c;color:#0a1914;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.fd-add[hidden]{display:none}.fd-add svg{width:21px;height:21px}
.fd-chips{display:flex;gap:6px;overflow-x:auto;padding:0 0 8px;margin:0 0 2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.fd-chips::-webkit-scrollbar{display:none}.fd-chips.wrap{flex-wrap:wrap;overflow:visible}.fd-chips button{flex:none;display:flex;align-items:center;gap:6px;height:34px;padding:0 13px;border-radius:99px;border:1px solid rgba(178,232,207,.25);background:rgba(255,255,255,.04);color:#c6dccf;font:700 13px system-ui,sans-serif;cursor:pointer;white-space:nowrap}.fd-chips button.on{background:#c6f85c;color:#0a1914;border-color:#c6f85c}.fd-chips button i{font-style:normal;font-weight:600;opacity:.65}.fd-chips .fd-cplus,.fd-chips .fd-cic{width:34px;padding:0;justify-content:center;font-size:17px}.fd-cic svg{width:15px;height:15px}#fd-chips[hidden]{display:none}
.fd-sec{margin:14px 2px 6px;font:800 11px/1.2 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#7f9b90}
.fd-fc{display:flex;align-items:center;gap:10px;min-height:60px;padding:8px 8px 8px 10px;border-radius:16px;background:linear-gradient(160deg,#16403a,#0e2822);border:1px solid rgba(178,232,207,.16);box-sizing:border-box}.fd-inv{margin:6px 0;border-color:rgba(255,207,92,.35)}
.fd-fav{flex:none;width:42px;height:42px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#123229;color:#c6f85c;font:800 17px system-ui,sans-serif;border:1px solid rgba(178,232,207,.3);box-sizing:border-box}.fd-fav img{width:100%;height:100%;object-fit:cover;display:block}.fd-fav .av{width:42px!important;height:42px!important;border:0!important;box-shadow:none!important}
.fd-fn{flex:1;min-width:0}.fd-fn b{display:block;font-size:15px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fd-fn small{display:block;margin-top:2px;font-size:12px;line-height:1.3;color:#98b5aa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fd-fn small.bad{color:#ffcf5c}
.fd-fb{flex:none;display:flex;align-items:center;gap:6px}.fd-go{display:flex;align-items:center;gap:5px;height:36px;padding:0 12px;border-radius:11px;border:0;background:#c6f85c;color:#0a1914;font:800 12.5px system-ui,sans-serif;cursor:pointer;white-space:nowrap}.fd-go svg{width:16px;height:16px}.fd-go:disabled{opacity:.45;cursor:default}.fd-go .s{display:none}@media(max-width:400px){.fd-go .l{display:none}.fd-go .s{display:inline}.fd-inv .fd-go{padding:0 10px}}
.fd-cb{position:relative;flex:none;width:38px;height:36px;border-radius:11px;border:1px solid rgba(178,232,207,.25);background:rgba(255,255,255,.05);color:#eef7f2;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;font:700 15px system-ui,sans-serif}.fd-cb svg{width:19px;height:19px}.fd-cb .fd-u{position:absolute;top:-6px;right:-6px;margin:0}
.fd-addrow{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;margin:6px 0;padding:8px 12px;border-radius:16px;border:1px dashed rgba(198,248,92,.55);background:rgba(198,248,92,.07);color:#eef7f2;font:600 14px system-ui,sans-serif;cursor:pointer;text-align:left}.fd-addrow svg{flex:none;width:22px;height:22px;color:#c6f85c}.fd-addrow b{color:#c6f85c;overflow-wrap:anywhere}
.fd-empty{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:22px 10px 8px}.fd-empty b{font-size:16px}.fd-empty small{color:#98b5aa;font-size:13px;line-height:1.4;max-width:300px}.fd-bigadd{width:64px;height:64px;border-radius:50%;border:0;background:#c6f85c;color:#0a1914;display:flex;align-items:center;justify-content:center;cursor:pointer;margin-bottom:4px;padding:0}.fd-bigadd svg{width:30px;height:30px}
.fd-gempty{margin:8px 2px}.fd-info{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(178,232,207,.16);font-size:13px;line-height:1.45;color:#c6dccf}
.fd-danger{display:block;width:100%;min-height:46px;margin:18px 0 4px;border-radius:14px;border:1px solid rgba(255,138,122,.45);background:rgba(255,90,90,.08);color:#ff8a7a;font:800 14px system-ui,sans-serif;cursor:pointer}
.fd-seg.two{grid-template-columns:repeat(2,1fr)}
.fd-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.fd-seg button{padding:9px 3px;border-radius:12px;border:1px solid rgba(178,232,207,.25);background:rgba(255,255,255,.04);color:inherit;font:700 11.5px/1.15 system-ui,sans-serif;cursor:pointer}.fd-seg button.on{background:#c6f85c;color:#0a1914;border-color:#c6f85c}.fd-prow{margin:10px 0}.fd-prow>b{display:block;margin:0 0 5px;font-size:13px}
#ff-sheet input[type=text],#ff-sheet input[type=number],#fd-modal input[type=text]{display:block;width:100%;padding:12px;border-radius:12px;border:1px solid rgba(178,232,207,.25);background:#08140f;color:#fff;font-size:16px;margin:4px 0}.fd-unl{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:14px}.fd-unl input{width:auto!important;margin:0!important}
.fd-err{min-height:18px;margin:4px 0 0;font-size:13px;line-height:1.35;color:#ff8a7a}
.fd-pnote{padding:10px 12px;border-radius:14px;background:rgba(255,207,92,.1);border:1px solid rgba(255,207,92,.3);font-size:13px;margin:8px 0}
.fd-msgs{display:flex;flex-direction:column;gap:6px;height:min(50vh,420px);overflow-y:auto;padding:4px 2px;margin-bottom:8px}.fd-m{max-width:84%;padding:8px 11px;border-radius:14px;font-size:14.5px;line-height:1.35;overflow-wrap:anywhere}.fd-m.me{align-self:flex-end;background:#c6f85c;color:#0a1914;border-bottom-right-radius:4px}.fd-m.th{align-self:flex-start;background:#173a33;color:#eef7f2;border:1px solid rgba(178,232,207,.16);border-bottom-left-radius:4px}.fd-m i{display:block;margin-top:2px;font-style:normal;font-size:10.5px;opacity:.65;text-align:right}
.fd-comp{display:flex;gap:8px;align-items:center}#ff-sheet .fd-comp input[type=text]{flex:1;min-width:0;width:auto!important;margin:0!important}.fd-send{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:#c6f85c;color:#0a1914;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.fd-send svg{width:20px;height:20px}
#fd-modal .fp-bar{flex-direction:column;align-items:stretch}#fd-modal .fp-bar .fp-btn{width:100%}
#fd-bar{position:fixed;top:0;left:0;right:0;z-index:9000;display:flex;align-items:center;gap:8px;min-height:34px;box-sizing:border-box;padding:calc(3px + env(safe-area-inset-top)) 10px 3px;background:rgba(10,24,20,.9);border-bottom:1px solid rgba(178,232,207,.14);color:#9db8ad;font:12px system-ui,sans-serif;backdrop-filter:blur(8px)}#fd-bar .fd-bt{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#fd-bar b{color:#d4e6dd;font-weight:700}#fd-bar .fd-tm{font-variant-numeric:tabular-nums;color:#7f9b90;margin-left:6px}#fd-bar .fd-lv{flex:none;padding:2px 8px;border-radius:99px;border:1px solid rgba(178,232,207,.28);color:#c6dccf;font-size:11px;white-space:nowrap}#fd-bar .fd-end{flex:none;border:1px solid rgba(178,232,207,.22);background:transparent;color:#b9d0c6;border-radius:9px;padding:4px 9px;font:600 11.5px system-ui,sans-serif;cursor:pointer}.fd-av{flex:none;width:26px;height:26px;border-radius:50%;border:1px solid rgba(178,232,207,.35);background:#123229;color:#b9d0c6;font:700 12px system-ui;cursor:pointer;padding:0;overflow:hidden;display:flex;align-items:center;justify-content:center}.fd-av img{width:100%;height:100%;object-fit:cover}
#fd-menu{position:fixed;top:calc(40px + env(safe-area-inset-top));right:10px;z-index:9001;width:min(300px,calc(100vw - 20px));padding:14px;border-radius:18px;background:#0d2620;border:1px solid rgba(178,232,207,.25);color:#eef7f2;font:14px system-ui,sans-serif;box-shadow:0 18px 40px rgba(0,0,0,.6)}#fd-menu p{margin:0 0 10px;color:#bcd3c9;font-size:13px}#fd-menu button{display:block;width:100%;min-height:44px;border-radius:12px;border:0;background:linear-gradient(135deg,#dcff85,#b5ec3f);color:#0a1914;font:800 14px system-ui,sans-serif;cursor:pointer}
#fd-strip{position:fixed;top:0;left:0;right:0;z-index:9000;display:flex;align-items:center;gap:8px;min-height:34px;box-sizing:border-box;padding:calc(3px + env(safe-area-inset-top)) 10px 3px;background:rgba(40,30,10,.9);border-bottom:1px solid rgba(255,207,92,.25);color:#e6cf9c;font:12px system-ui,sans-serif}#fd-strip span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#fd-strip button{border:1px solid rgba(255,207,92,.3);background:transparent;color:#e6cf9c;border-radius:9px;padding:4px 9px;font:600 11.5px system-ui,sans-serif;cursor:pointer}
body.fd-view,body.fd-lockbar{padding-top:calc(36px + env(safe-area-inset-top))!important}
body #nav button.fd-hid{position:relative;opacity:.55}body #nav button .fd-x{position:absolute;top:4px;right:6px;width:17px;height:17px;border-radius:50%;background:#ff5a5a;color:#fff;font:800 10px/17px system-ui,sans-serif;font-style:normal;text-align:center;box-shadow:0 0 0 2px rgba(0,0,0,.25)}
#fa-box.fd-dot .fa-gear{position:relative}#fa-box.fd-dot .fa-gear:not(.fr-share)::after{content:'';position:absolute;top:1px;right:1px;width:11px;height:11px;border-radius:50%;background:#ff5a5a;border:2px solid #0d2620}
 /* Полноэкранная панель совместного доступа: между шапкой и клавиатурой/нижней навигацией. */
 #ff-sheet{position:fixed;inset:var(--ff-top,0px) 0 var(--ff-bottom,0px) 0;width:100%;max-width:none;height:auto;max-height:none;min-width:0;margin:0;padding:0;border:1px solid rgba(178,232,207,.22);border-radius:0;background:radial-gradient(120% 40% at 50% -6%,rgba(198,248,92,.14),transparent 62%),linear-gradient(180deg,#0d2620,#081713);overflow:hidden;overscroll-behavior:contain;box-shadow:0 12px 48px rgba(0,0,0,.35)}
 #ff-sheet[open]{display:flex;flex-direction:column;animation:ffPanelIn .18s ease-out}
 #ff-sheet::backdrop{background:rgba(2,9,7,.62);backdrop-filter:blur(5px)}
 #ff-sheet .fp-grab{display:none}
 #ff-sheet .fp-head{padding-top:max(14px,env(safe-area-inset-top))}
 #ff-sheet .fp-body{min-height:0;overscroll-behavior:contain;scrollbar-width:thin}
 #ff-sheet .fp-bar{padding:8px 18px 12px;padding-bottom:max(12px,env(safe-area-inset-bottom))}
 @keyframes ffPanelIn{from{opacity:.75;transform:translateY(8px)}to{opacity:1;transform:none}}
 @media(max-width:600px){#ff-sheet{border-left:0;border-right:0}#ff-sheet .fp-head{padding-left:16px;padding-right:16px}#ff-sheet .fp-body{padding-left:16px;padding-right:16px}}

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
  if (id === 'ff-sheet') {
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => { document.documentElement.style.removeProperty('--ff-top'); document.documentElement.style.removeProperty('--ff-bottom'); if (CH) { stopChat(); refreshBadge(); } });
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

/* ---------- Друзья: список, группы и форма ---------- */
let L = null, G = null, T = null, CH = null, F = null, AV = null, Q = '', GSEL = 0;
async function load(av) {
  const sh = document.getElementById('ff-sheet');
  const wantAv = av || !AV || !!(sh && sh.open);
  const [l, g, t, a] = await Promise.all([
    req('/api/friends/list'),
    req('/api/friends/groups').catch(() => null),
    req('/api/chat/threads').catch(() => null),
    wantAv ? req('/api/friends/avatars').catch(() => null) : Promise.resolve(null)
  ]);
  L = l;
  G = g ? g.groups.filter(x => x.kind === 'share') : null;
  T = t; if (T) { T.map = {}; T.threads.forEach(x => { T.map[x.login.toLowerCase()] = x; }); }
  if (a && a.avatars) AV = a.avatars; else if (!AV) AV = {};
  if (G && GSEL && !G.some(x => x.id === GSEL)) GSEL = 0;
  dot();
}
function dot() { const n = (L ? L.invites_in.length : 0) + (T ? T.unread : 0); const b = document.getElementById('fa-box'); if (b) b.classList.toggle('fd-dot', n > 0); }
const unreadOf = login => (T && T.map[String(login).toLowerCase()]) ? T.map[String(login).toLowerCase()].unread : 0;
const canChat = login => !!(T && T.map[String(login).toLowerCase()]);
const anyOpen = p => !!p && SEC.some(([k]) => p[k] > 0);
const permSum = p => SEC.map(([k, n]) => n + ': ' + (p[k] > 0 ? lvTxt(p[k]) : 'скрыто')).join(' · ');
const openList = p => SEC.filter(([k]) => p[k] > 0).map(([, n]) => n).join(', ');
function expTxt(expires, days, pending) {
  if (pending) return days ? 'на ' + days + ' ' + dword(days) + ' после принятия' : 'бессрочно';
  if (!expires) return 'бессрочно';
  const left = Math.ceil((expires - L.server_time) / 86400);
  return left > 0 ? 'осталось ' + left + ' ' + dword(left) : 'срок истёк';
}
const REASON = { expired: 'Срок доступа истёк', owner_not_pro: 'Доступ приостановлен: у друга нет Pro' };

const CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
const PENCIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
const SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
const ADDF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.6"/><path d="M2.5 20v-.8A6.5 6.5 0 0 1 9 12.7a6.5 6.5 0 0 1 4.2 1.5"/><path d="M18.5 13v7M15 16.5h7"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const AVRE = /^(p:\d{1,3}|data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]+)$/;
function avHTML(login) {
  const v = AV && AV[String(login).toLowerCase()];
  if (v && AVRE.test(v)) {
    if (v.indexOf('data:') === 0) return '<img src="' + v + '" alt="">';
    try { if (window.setupAvatar && window.setupAvatar.html) return window.setupAvatar.html(42, v); } catch (e) {}
  }
  return esc(String(login || '?').slice(0, 1).toUpperCase());
}

/* Один друг = один логин; out — что я открыл ему (моя запись), inn — что он открыл мне. */
function friends() {
  const m = new Map();
  const get = login => { const k = String(login).toLowerCase(); if (!m.has(k)) m.set(k, { login, out: null, inn: null }); return m.get(k); };
  L.sharing.forEach(s => { get(s.login).out = s; });
  L.shared.forEach(s => { get(s.login).inn = s; });
  const list = Array.from(m.values());
  list.forEach(f => { f.pend = !f.inn && !!f.out && f.out.status === 'pending'; f.unread = unreadOf(f.login); });
  return list.sort((a, b) => (a.pend - b.pend) || (b.unread - a.unread) || a.login.localeCompare(b.login, 'ru', { sensitivity: 'base' }));
}
const findF = login => friends().find(f => f.login.toLowerCase() === String(login).toLowerCase());
const groupOf = f => (G && f.out) ? G.find(g => g.members.indexOf(f.out.id) >= 0) : null;
const normQ = q => String(q || '').trim().replace(/^@+/, '').toLowerCase();

function friendCard(f) {
  const lg = encodeURIComponent(f.login);
  const enter = f.inn && anyOpen(f.inn.perms);
  let sub = '', bad = false;
  if (f.pend) { sub = 'Ожидает ответа'; bad = true; }
  else if (f.out && f.out.session) sub = 'Сейчас в вашем аккаунте: ' + (f.out.session.mode === 'edit' ? 'правит' : 'смотрит');
  else if (enter && f.inn.reason) { sub = REASON[f.inn.reason] || 'Доступ недоступен'; bad = true; }
  else if (enter && f.inn.busy_by) sub = 'Сейчас работает @' + f.inn.busy_by;
  else if (enter) sub = 'Вам открыто: ' + openList(f.inn.perms);
  else { const g = groupOf(f); sub = g ? g.name : 'Друг'; }
  const u = f.unread;
  return '<div class="fd-sw" data-login="' + esc(f.login) + '"><button type="button" class="fd-swb" data-fd="fedit:' + lg + '" aria-label="Доступы и настройки друга">' + PENCIL + '</button>' +
    '<div class="fd-fc"><span class="fd-fav">' + avHTML(f.login) + '</span><div class="fd-fn"><b>@' + esc(f.login) + '</b><small' + (bad ? ' class="bad"' : '') + '>' + esc(sub) + '</small></div><div class="fd-fb">' +
    (enter ? '<button type="button" class="fd-go" data-fd="enter:' + f.inn.id + '"' + (f.inn.reason ? ' disabled' : '') + '><span class="l">Войти в аккаунт</span><span class="s">Войти</span></button>' : '') +
    (canChat(f.login) ? '<button type="button" class="fd-cb" data-fd="chat:' + lg + '" aria-label="Написать" title="Написать">' + CHAT + (u ? '<i class="fd-u">' + u + '</i>' : '') + '</button>' : '') +
    '</div></div></div>';
}
function inviteCard(i) {
  return '<div class="fd-fc fd-inv"><span class="fd-fav">' + avHTML(i.login) + '</span><div class="fd-fn"><b>@' + esc(i.login) + '</b><small>' + esc(anyOpen(i.perms) ? 'Приглашает в друзья и открывает: ' + openList(i.perms) : 'Приглашает в друзья') + '</small></div><div class="fd-fb">' +
    '<button type="button" class="fd-go" data-fd="accept:' + i.id + '" aria-label="Принять">' + CHECK + '<span class="l">Принять</span></button>' +
    '<button type="button" class="fd-cb" data-fd="decline:' + i.id + '" aria-label="Отклонить" title="Отклонить">✕</button></div></div>';
}
function listHTML() {
  const all = friends(), q = normQ(Q);
  let out = '';
  if (L.invites_in.length && !q) out += '<div class="fd-sec">Приглашения · ' + L.invites_in.length + '</div>' + L.invites_in.map(inviteCard).join('');
  let list = all;
  if (q) list = all.filter(f => f.login.toLowerCase().indexOf(q) >= 0);
  else if (GSEL && G) { const g = G.find(x => x.id === GSEL); list = g ? all.filter(f => f.out && g.members.indexOf(f.out.id) >= 0) : all; }
  const exact = all.some(f => f.login.toLowerCase() === q);
  const addRow = q && !exact && q.length >= 3 ? '<button type="button" class="fd-addrow" data-fd="add">' + ADDF + '<span>Добавить <b>@' + esc(q) + '</b> в друзья</span></button>' : '';
  if (!all.length && !L.invites_in.length) {
    if (q) return out + addRow;
    out += '<div class="fd-empty"><button type="button" class="fd-bigadd" data-fd="add" aria-label="Добавить друга">' + ADDF + '</button><b>Друзей пока нет</b><small>Введите логин друга в поле выше и нажмите значок добавления. Когда друг примет приглашение, вы появитесь в списках друг у друга.</small></div>';
    return out;
  }
  if (list.length) out += (L.invites_in.length && !q ? '<div class="fd-sec">Друзья · ' + list.length + '</div>' : '') + list.map(friendCard).join('');
  else if (q && !addRow) out += '<p class="fp-sub fd-gempty">Среди друзей нет @' + esc(q) + '. Логин — минимум 3 символа.</p>';
  else if (GSEL) out += '<p class="fp-sub fd-gempty">В группе пока никого. Сдвиньте карточку друга влево или нажмите на неё и подержите, затем нажмите на карандаш и выберите группу.</p>';
  return out + addRow;
}
function chipsHTML() {
  if (!G) return '';
  const n = friends().length;
  return '<div class="fd-chips" role="tablist"><button type="button" class="' + (GSEL ? '' : 'on') + '" data-fd="gsel:0">Все<i>' + n + '</i></button>' +
    G.map(g => '<button type="button" class="' + (GSEL === g.id ? 'on' : '') + '" data-fd="gsel:' + g.id + '">' + esc(g.name) + '<i>' + g.members.filter(id => L.sharing.some(s => s.id === id)).length + '</i></button>').join('') +
    (GSEL ? '<button type="button" class="fd-cic" data-fd="gmenu:' + GSEL + '" aria-label="Изменить группу">' + PENCIL + '</button>' : '') +
    '<button type="button" class="fd-cplus" data-fd="gnew" aria-label="Новая группа">＋</button></div>';
}
function updateList() {
  const box = document.getElementById('fd-list'); if (!box || !L) return;
  box.innerHTML = listHTML();
  const q = normQ(Q), all = friends();
  const add = document.getElementById('fd-addq');
  if (add) add.hidden = !(!all.length || (q && !all.some(f => f.login.toLowerCase() === q)));
  const ch = document.getElementById('fd-chips'); if (ch) ch.hidden = !!q;
}
function showMain() {
  const d = dlg('ff-sheet');
  d.innerHTML = head('Совместный доступ', 'Друзья, доступы и чат') + '<div class="fp-body">' +
    '<div class="fd-srch">' + SEARCH + '<input type="text" id="fd-q" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="41" placeholder="Имя или @логин" value="' + esc(Q) + '"><button type="button" class="fd-add" id="fd-addq" data-fd="add" aria-label="Добавить друга" title="Добавить друга">' + ADDF + '</button></div>' +
    '<div id="fd-chips">' + chipsHTML() + '</div><div id="fd-list"></div></div>' +
    '<div class="fp-bar"><button class="fp-btn" data-fd="close">Закрыть</button></div>';
  if (!d.open) d.showModal();
  queueFriendSheetViewport();
  updateList();
}
/* Подстраиваем границы панели под реальную шапку, нижнюю навигацию и экранную клавиатуру. */
function syncFriendSheetViewport() {
  const d = document.getElementById('ff-sheet');
  if (!d || !d.open) return;
  const root = document.documentElement;
  const brand = document.querySelector('#app .brand, .brand');
  /* Шапка закреплена и совпадает с самим .brand; родитель (main) намного выше и давал top=0. */
  const topRect = brand && brand.getBoundingClientRect ? brand.getBoundingClientRect() : null;
  const top = topRect && topRect.height && topRect.bottom > 0 && topRect.top < 80 ? Math.ceil(topRect.bottom) : 0;
  const nav = document.getElementById('nav');
  const navRect = nav && nav.getBoundingClientRect ? nav.getBoundingClientRect() : null;
  const vv = window.visualViewport;
  const visualBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
  const keyboardGap = Math.max(0, window.innerHeight - visualBottom);
  const keyboardOpen = !!(vv && keyboardGap > 110 && vv.height < window.innerHeight - 100);
  const navGap = navRect && navRect.height && navRect.top < window.innerHeight ? Math.max(0, window.innerHeight - navRect.top) : 0;
  const bottom = keyboardOpen ? keyboardGap : navGap;
  root.style.setProperty('--ff-top', top + 'px');
  root.style.setProperty('--ff-bottom', bottom + 'px');
}
let ffViewportRaf = 0;
function queueFriendSheetViewport() {
  if (ffViewportRaf) return;
  ffViewportRaf = requestAnimationFrame(() => { ffViewportRaf = 0; syncFriendSheetViewport(); });
}
window.addEventListener('resize', queueFriendSheetViewport, { passive: true });
window.addEventListener('orientationchange', queueFriendSheetViewport, { passive: true });
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', queueFriendSheetViewport, { passive: true });
  window.visualViewport.addEventListener('scroll', queueFriendSheetViewport, { passive: true });
}
document.addEventListener('focusin', e => { if (e.target && e.target.closest && e.target.closest('#ff-sheet')) setTimeout(queueFriendSheetViewport, 60); });
document.addEventListener('focusout', e => { if (e.target && e.target.closest && e.target.closest('#ff-sheet')) setTimeout(queueFriendSheetViewport, 180); });

async function openMain() {
  if (!auth()) { say('Войдите в аккаунт'); return; }
  ['fa-sheet', 'fp-sheet'].forEach(id => { const x = document.getElementById(id); if (x && x.open) x.close(); });
  /* Сначала открываем интерфейс, не заставляя пользователя ждать ответа API. */
  showMain();
  const list = document.getElementById('fd-list');
  if (list) list.innerHTML = '<div class="fd-empty"><b>Загружаем совместный доступ…</b><small>Подождите несколько секунд</small></div>';
  try {
    await load(true);
    updateList();
  } catch (e) {
    const box = document.getElementById('fd-list');
    if (box) box.innerHTML = '<div class="fd-empty"><b>Не удалось загрузить совместный доступ</b><small>' + esc(e && e.message ? e.message : 'Проверьте подключение к интернету') + '</small><button type="button" class="fd-acts" data-fd="retry">Повторить</button></div>';
    say(e && e.message ? e.message : 'Ошибка загрузки');
  }
}
document.addEventListener('input', e => { if (e.target && e.target.id === 'fd-q') { Q = e.target.value; updateList(); } });
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target || e.target.id !== 'fd-q') return;
  e.preventDefault();
  const q = normQ(Q), all = friends();
  if (q.length >= 3 && !all.some(f => f.login.toLowerCase() === q)) act('add');
});

const PRO_ERR = 'Открыть разделы можно на тарифе Pro. Поставьте «Скрыть» во всех разделах, чтобы просто добавить в друзья и общаться в чате.';
function showForm(err) {
  const d = dlg('ff-sheet');
  const m = F.mode, f = m === 'edit' ? findF(F.login) : null;
  const title = m === 'group' ? 'Права группы' : m === 'add' ? 'Добавить в друзья' : '@' + F.login;
  const sub = m === 'group' ? F.gname : m === 'add' ? 'Выберите, что откроете другу' : (f && f.pend ? 'Приглашение ожидает ответа' : 'Друг');
  const who = m === 'edit' ? '@' + F.login : 'друг';
  let h = head(title, sub) + '<div class="fp-body">';
  if (m === 'add') h += '<label class="fp-sub" for="fd-login">Логин друга</label><input type="text" id="fd-login" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="41" placeholder="@Логин" value="' + esc(F.login ? '@' + F.login : '') + '">';
  h += '<p class="fd-err" id="fd-err" role="alert">' + esc(err || '') + '</p>';
  if (!L.pro) h += '<div class="fd-pnote">Разделы открываются на тарифе Pro. Без Pro можно добавить в друзья с чатом: поставьте «Скрыть» во всех разделах.<div class="fd-acts"><button class="pri" data-fd="pro">Узнать о Pro</button></div></div>';
  h += '<div class="fd-sec">' + (m === 'group' ? 'Доступы для всех в группе' : 'Что видит ' + esc(who)) + '</div>';
  h += '<div class="fd-prow"><b>Чат</b><div class="fd-seg two">' + [['0', 'Выключен'], ['1', 'Включён']].map(([v, t]) => '<button type="button" class="' + ((F.chat ? '1' : '0') === v ? 'on' : '') + '" data-fd="chatsw:' + v + '">' + t + '</button>').join('') + '</div></div>';
  h += SEC.map(([k, n]) => '<div class="fd-prow"><b>' + n + '</b><div class="fd-seg">' + LV.map((t, i) => '<button type="button" class="' + (F.perms[k] === i ? 'on' : '') + '" data-fd="perm:' + k + ':' + i + '">' + t + '</button>').join('') + '</div></div>').join('');
  h += '<p class="fp-sub">«Скрыть» — раздел недоступен. «Только чтение» — можно смотреть, но нельзя менять. «Полный доступ» — весь функционал раздела. Пока друг редактирует вашу страницу, вы не сможете вносить данные.</p>';
  h += '<div class="fd-prow"><b>Срок доступа</b><label class="fd-unl"><input type="checkbox" id="fd-unl" data-fd="unl"' + (F.unl ? ' checked' : '') + '> Бессрочно</label>' + (F.unl ? '' : '<input type="number" id="fd-days" min="1" max="3650" placeholder="Дней" value="' + esc(F.days) + '">') + '</div>';
  if (m === 'add') h += '<p class="fp-sub">Срок считается с момента принятия приглашения. Когда друг примет приглашение, вы появитесь в списках друг у друга в группе «Все».</p>';
  if (m === 'group') h += '<p class="fp-sub">Права, чат и срок применятся ко всем участникам группы. У тех, кто уже в друзьях, срок отсчитывается заново с момента сохранения.</p>';
  if (m === 'edit' && G && F.outId) h += '<div class="fd-sec">Группа</div><div class="fd-chips wrap"><button type="button" class="' + (F.gid ? '' : 'on') + '" data-fd="fgrp:0">Только «Все»</button>' + G.map(g => '<button type="button" class="' + (F.gid === g.id ? 'on' : '') + '" data-fd="fgrp:' + g.id + '">' + esc(g.name) + '</button>').join('') + '<button type="button" class="fd-cplus" data-fd="fgnew" aria-label="Новая группа">＋</button></div>';
  if (m === 'edit' && f && f.inn) h += '<div class="fd-sec">Что @' + esc(F.login) + ' открыл вам</div><div class="fd-info">' + esc(anyOpen(f.inn.perms) ? permSum(f.inn.perms) + ' · срок: ' + expTxt(f.inn.expires, f.inn.days, false) : 'Разделы скрыты, доступна только дружба' + (f.inn.chat === false ? '' : ' и чат')) + (f.inn.reason && anyOpen(f.inn.perms) ? '<br>' + esc(REASON[f.inn.reason] || '') : '') + '</div>';
  if (m === 'edit' && f && f.out && f.out.session) h += '<div class="fd-acts"><button type="button" data-fd="kick:' + f.out.id + '">Закрыть сессию @' + esc(F.login) + '</button></div>';
  if (m === 'edit') h += '<button type="button" class="fd-danger" data-fd="unfriend:' + encodeURIComponent(F.login) + '">' + (f && f.pend ? 'Отменить приглашение' : 'Удалить из друзей и запретить доступы') + '</button>';
  h += '</div><div class="fp-bar"><button class="fp-btn pri" data-fd="send">' + (m === 'add' ? 'Отправить приглашение' : 'Сохранить') + '</button><button class="fp-btn" data-fd="back2">Назад</button></div>';
  d.innerHTML = h;
  if (!d.open) d.showModal();
  queueFriendSheetViewport();
  if (err) { const e = document.getElementById('fd-err'); if (e) try { e.scrollIntoView({ block: 'center' }); } catch (x) {} }
}
function readForm() {
  const l = document.getElementById('fd-login'); if (l) F.login = l.value.trim().replace(/^@+/, '');
  const dd = document.getElementById('fd-days'); if (dd) F.days = dd.value;
}
function editForm(login) {
  const f = findF(login); if (!f) return;
  const o = f.out, g = groupOf(f);
  F = { mode: 'edit', login: f.login, outId: o ? o.id : null, chat: o ? o.chat !== false : true, perms: o ? Object.assign({}, o.perms) : { food: 0, sport: 0, habits: 0, profile: 0 }, unl: !(o && o.days), days: String((o && o.days) || 30), gid: g ? g.id : 0 };
  F.gid0 = F.gid;
  showForm();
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
  const d = dlg('ff-sheet');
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
  const sh = document.getElementById('ff-sheet'); if (sh && sh.open) sh.close();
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
  const html = '<div class="fd-bt">Сейчас вы в окне: <b>@' + esc(VM.owner.login) + '</b><span class="fd-tm" id="fd-tm">' + elapsed() + '</span></div><span class="fd-lv">' + esc(levelLabel()) + '</span><button type="button" class="fd-end" data-fd="back">Завершить сессию</button><button type="button" class="fd-av" data-fd="avatar" aria-label="Меню">' + avatarHTML() + '</button>';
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

/* ---------- Свайп влево и долгое нажатие по карточке друга: показывают карандаш ---------- */
let SWP = null, MS = null, lpT = 0, SUPP = 0;
function swClose(except) { document.querySelectorAll('.fd-sw.sw-open').forEach(x => { if (x !== except) x.classList.remove('sw-open'); }); }
function swOpen(el) { swClose(el); el.classList.add('sw-open'); }
const buzz = () => { try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) {} };
document.addEventListener('touchstart', e => {
  const el = e.target.closest && e.target.closest('.fd-sw');
  if (!el || e.touches.length !== 1 || e.target.closest('.fd-swb')) return;
  const t = e.touches[0];
  SWP = { el, x: t.clientX, y: t.clientY, mode: '', dx: 0 };
  clearTimeout(lpT);
  lpT = setTimeout(() => { if (SWP && !SWP.mode) { SWP.mode = 'lp'; swOpen(el); buzz(); } }, 450);
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!SWP) return;
  const t = e.touches[0], dx = t.clientX - SWP.x, dy = t.clientY - SWP.y;
  if (SWP.mode === 'lp') return;
  if (!SWP.mode && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) { clearTimeout(lpT); SWP.mode = Math.abs(dx) > Math.abs(dy) ? 'swipe' : 'scroll'; }
  if (SWP.mode === 'swipe') { if (e.cancelable) e.preventDefault(); SWP.dx = dx; }
}, { passive: false });
document.addEventListener('touchend', () => {
  clearTimeout(lpT);
  const s = SWP; SWP = null;
  if (!s) return;
  if (s.mode === 'lp') SUPP = Date.now();
  else if (s.mode === 'swipe') {
    SUPP = Date.now();
    if (s.dx < -40) swOpen(s.el); else if (s.dx > 40) s.el.classList.remove('sw-open');
  }
}, true);
document.addEventListener('touchcancel', () => { clearTimeout(lpT); SWP = null; }, true);
document.addEventListener('mousedown', e => {
  const el = e.target.closest && e.target.closest('.fd-sw');
  if (!el || e.button !== 0 || e.target.closest('.fd-swb')) return;
  MS = { el, x: e.clientX, y: e.clientY, done: false };
  clearTimeout(lpT);
  lpT = setTimeout(() => { if (MS && !MS.done) { MS.done = true; swOpen(el); } }, 500);
}, true);
document.addEventListener('mousemove', e => {
  if (!MS || MS.done) return;
  const dx = e.clientX - MS.x;
  if (Math.abs(e.clientY - MS.y) > 12) { clearTimeout(lpT); MS = null; return; }
  if (dx < -40) { clearTimeout(lpT); MS.done = true; swOpen(MS.el); }
  else if (dx > 40) { clearTimeout(lpT); MS.done = true; MS.el.classList.remove('sw-open'); }
}, true);
document.addEventListener('mouseup', () => { clearTimeout(lpT); if (MS && MS.done) SUPP = Date.now(); MS = null; }, true);
document.addEventListener('contextmenu', e => { const el = e.target.closest && e.target.closest('.fd-sw'); if (el) { e.preventDefault(); swOpen(el); } });

/* ---------- Действия ---------- */
async function revokeIds(ids) { for (const id of ids) { if (id) await req('/api/friends/revoke', { id }); } }
async function act(a) {
  const [name, p1, p2] = a.split(':');
  try {
    if (name === 'close') { const d = document.getElementById('ff-sheet'); if (d) d.close(); }
    else if (name === 'open') await openMain();
    else if (name === 'retry') await openMain();
    else if (name === 'pro') { const d = document.getElementById('ff-sheet'); if (d) d.close(); if (window.FoodPlan && window.FoodPlan.open) window.FoodPlan.open(); }
    else if (name === 'add') { const q = normQ(Q); F = { mode: 'add', login: q.length >= 3 && !findF(q) ? q : '', chat: true, unl: true, days: '30', perms: { food: 1, sport: 1, habits: 1, profile: 1 } }; showForm(); }
    else if (name === 'fedit') { swClose(); editForm(decodeURIComponent(p1)); }
    else if (name === 'perm') { readForm(); F.perms[p1] = parseInt(p2, 10); showForm(); }
    else if (name === 'chatsw') { readForm(); F.chat = p1 === '1'; showForm(); }
    else if (name === 'unl') { readForm(); F.unl = document.getElementById('fd-unl').checked; showForm(); }
    else if (name === 'fgrp') { readForm(); F.gid = parseInt(p1, 10) || 0; showForm(); }
    else if (name === 'fgnew') {
      readForm();
      const nm = await promptName('Новая группа', '');
      if (nm) { const r = await req('/api/friends/groups/create', { kind: 'share', name: nm }); await load(); F.gid = r.id; say('Группа создана'); }
      showForm();
    }
    else if (name === 'back2') { await load(); showMain(); }
    else if (name === 'send') {
      readForm();
      const days = F.unl ? null : parseInt(F.days, 10);
      if (!F.unl && !(days >= 1)) { showForm('Укажите число дней или выберите «Бессрочно»'); return; }
      if (F.mode === 'add' && F.login.length < 3) { showForm('Введите логин друга (минимум 3 символа)'); return; }
      if (F.mode === 'add' && findF(F.login)) { showForm('@' + F.login + ' уже есть в списке друзей'); return; }
      if (!L.pro && anyOpen(F.perms)) { showForm(PRO_ERR); return; }
      const body = { perms: F.perms, days, chat: !!F.chat };
      if (F.mode === 'group') {
        const r = await req('/api/friends/groups/perms', Object.assign({ id: F.gid }, body));
        await load();
        say('Права обновлены у участников группы: ' + r.count);
        showMain();
        return;
      }
      if (F.mode === 'edit' && F.outId) {
        await req('/api/friends/update', Object.assign({ id: F.outId }, body));
        if (G && F.gid !== F.gid0) await req('/api/friends/groups/assign', { access_id: F.outId, group_id: F.gid || null });
        await load();
        say('Сохранено');
        showMain();
        return;
      }
      try { await req('/api/friends/invite', Object.assign({ login: F.login }, body)); }
      catch (e) {
        if (e.status === 404) { showForm('Аккаунт не существует. Приглашение не отправлено'); say('Аккаунт не существует'); return; }
        if (e.status === 403 || e.status === 409 || e.status === 422) { showForm(e.message); return; }
        throw e;
      }
      const lg = F.login;
      if (F.mode === 'add') Q = '';
      await load();
      say(F.mode === 'add' ? 'Приглашение отправлено @' + lg + ': ожидает ответа' : 'Приглашение отправлено');
      showMain();
    }
    else if (name === 'accept' || name === 'decline') {
      const i = L.invites_in.find(x => String(x.id) === p1);
      await req('/api/friends/respond', { id: parseInt(p1, 10), accept: name === 'accept' });
      say(name === 'accept' ? (i ? '@' + i.login + ' добавлен в друзья' : 'Приглашение принято') : 'Приглашение отклонено');
      await load(true); showMain();
    }
    else if (name === 'revoke') { await req('/api/friends/revoke', { id: parseInt(p1, 10) }); await load(); showMain(); }
    else if (name === 'unfriend') {
      const f = findF(decodeURIComponent(p1)); if (!f) { showMain(); return; }
      const ok = f.pend
        ? await ask('Отменить приглашение?', 'Приглашение для @' + f.login + ' будет отменено.', [['y', 'Отменить приглашение', 'pri'], ['n', 'Назад', '']])
        : await ask('Удалить из друзей?', '@' + f.login + ' исчезнет из вашего списка, а вы — из его. Все доступы в обе стороны будут закрыты, открытые сессии завершатся, писать в чат будет нельзя.', [['y', 'Удалить и запретить доступы', 'pri'], ['n', 'Отмена', '']]);
      if (ok !== 'y') { showForm(); return; }
      await revokeIds([f.out && f.out.id, f.inn && f.inn.id]);
      say(f.pend ? 'Приглашение отменено' : '@' + f.login + ' удалён из друзей');
      await load(); showMain();
    }
    else if (name === 'kick') { await req('/api/friends/kick', { id: parseInt(p1, 10) }); say('Сессия друга закрыта'); await load(); showMain(); }
    else if (name === 'enter') { const s = L.shared.find(x => String(x.id) === p1); const canEdit = !!s && SEC.some(([k]) => s.perms[k] === 2); await openFriend(parseInt(p1, 10), canEdit && !s.busy_by ? 'edit' : 'read'); if (canEdit && s.busy_by && VM) say('Сейчас работает @' + s.busy_by + ': открыто только чтение'); }
    else if (name === 'gsel') { GSEL = parseInt(p1, 10) || 0; showMain(); }
    else if (name === 'gmenu') {
      const g = G && G.find(x => String(x.id) === p1); if (!g) return;
      const ans = await ask('Группа «' + g.name + '»', 'Чтобы добавить друга в группу, сдвиньте его карточку влево или подержите на ней палец, затем нажмите на карандаш.', [['gperm', 'Права группы', 'pri'], ['grename', 'Переименовать', ''], ['gdel', 'Удалить группу', ''], ['x', 'Отмена', '']]);
      if (ans && ans !== 'x') await act(ans + ':' + g.id); else showMain();
    }
    else if (name === 'gnew') {
      const nm = await promptName('Новая группа', '');
      if (nm) { const r = await req('/api/friends/groups/create', { kind: 'share', name: nm }); await load(); GSEL = r.id; say('Группа создана'); }
      showMain();
    }
    else if (name === 'grename') {
      const g = G && G.find(x => String(x.id) === p1); if (!g) return;
      const nm = await promptName('Название группы', g.name);
      if (nm && nm !== g.name) { await req('/api/friends/groups/rename', { id: g.id, name: nm }); await load(); }
      showMain();
    }
    else if (name === 'gdel') {
      const g = G && G.find(x => String(x.id) === p1); if (!g) return;
      const ok = await ask('Удалить группу?', 'Группа «' + g.name + '» будет удалена. Друзья из неё останутся в «Все», их доступы не изменятся.', [['y', 'Удалить', 'pri'], ['n', 'Отмена', '']]);
      if (ok === 'y') { await req('/api/friends/groups/delete', { id: g.id }); GSEL = 0; await load(); }
      showMain();
    }
    else if (name === 'gperm') {
      const g = G && G.find(x => String(x.id) === p1); if (!g) return;
      const mem = L.sharing.filter(x => g.members.indexOf(x.id) >= 0);
      if (!mem.length) { say('В группе пока никого: откройте карточку друга карандашом и выберите группу'); showMain(); return; }
      F = { mode: 'group', gid: g.id, gname: g.name, chat: mem[0].chat !== false, unl: !mem[0].days, days: String(mem[0].days || 30), perms: Object.assign({}, mem[0].perms) };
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
    if (name === 'accept' || name === 'decline' || name === 'revoke' || name === 'unfriend' || name === 'kick') { try { await load(); showMain(); } catch (x) {} }
  }
}
/* Только свои кнопки: атрибут data-fd есть и у строк выбора сервиса доставки (food-delivery.js) — их не трогаем. */
const OWN = '#ff-sheet,#fd-modal,#fd-bar,#fd-menu,#fd-strip,#fa-sheet,.fd-access';
document.addEventListener('click', e => {
  if (Date.now() - SUPP < 500 && e.target.closest && e.target.closest('.fd-sw')) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (!(e.target.closest && e.target.closest('.fd-swb'))) swClose();
  const b = e.target.closest && e.target.closest('[data-fd]');
  if (b && b.closest(OWN)) { e.preventDefault(); e.stopImmediatePropagation(); act(b.dataset.fd); return; }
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
