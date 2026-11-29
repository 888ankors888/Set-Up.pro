/* Тарифы при регистрации: сначала Free, потом Pro (14 дней бесплатно), ниже поле промокода.
   При выборе Free аккаунт остаётся на Free; 14 дней Pro активируются один раз кнопкой в окне тарифа Free.
   Промокод применяется после регистрации или вручную в окне тарифа. Доступность подарка решает сервер (gift_available). */
(() => {
'use strict';
if (window.__foodPlanGift) return;
window.__foodPlanGift = true;
const API = 'https://food-pro-api.onrender.com';
const LS = localStorage, SS = sessionStorage;
const auth = () => { try { return JSON.parse(LS.getItem('setup_auth')); } catch (e) { return null; } };
const plan = () => { try { const o = JSON.parse(SS.getItem('setup_plan_cache') || 'null'); return o && o.d ? o.d : null; } catch (e) { return null; } };
const avail = () => { const P = plan(); return !!(P && P.gift_available); };
const say = m => { try { toast(m); } catch (e) {} };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dword = n => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? 'дней' : b === 1 ? 'день' : b > 1 && b < 5 ? 'дня' : 'дней'; };
const NOTE = 'Free: бесплатно и без срока. Pro: первые 14 дней бесплатно, потом Free, если не продлить. Перейти на Pro с 14 днями бесплатно можно позже: в настройках аккаунта или в окне тарифа Free.';
const GIFT_TXT = 'Перейти на Pro — 14 дней бесплатно';
const REPL = [
  ['1 месяц в подарок', '14 дней бесплатно'],
  ['Месяц Pro в подарок', '14 дней Pro в подарок'],
  ['первый месяц в подарок', 'первые 14 дней бесплатно'],
  ['получить месяц Pro', 'получить 14 дней Pro'],
  ['Подарочный месяц Pro закончился', 'Подарочный период Pro закончился'],
  ['подарочного месяца', 'подарочного периода'],
  ['Free · после подарка', 'Free · бесплатно, без срока']
];
if (!LS.getItem('setup_pref_plan')) LS.setItem('setup_pref_plan', 'free');

const css = document.createElement('style');
css.id = 'food-plan-gift-style';
css.textContent = '.fp-promo{margin:10px 0 4px}.fp-promo label{display:block;font-size:12px;opacity:.7;margin:0 0 5px}.fp-promo-in,.fp-redeem-in{display:block;width:100%;padding:11px 13px;border-radius:14px;border:1.5px solid rgba(178,232,207,.25);background:rgba(255,255,255,.04);color:inherit;font:inherit;text-transform:uppercase;letter-spacing:.04em;outline:0}.fp-promo-in:focus,.fp-redeem-in:focus{border-color:#c6f85c}.fp-redeem{margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.08)}.fp-redeem .row{display:grid;grid-template-columns:1fr auto;gap:8px}.fp-redeem button{padding:0 16px;border-radius:14px;border:1px solid rgba(178,232,207,.3);background:linear-gradient(160deg,#16403a,#0e2822);color:#eef7f2;font:800 14px system-ui,sans-serif;cursor:pointer}.fp-redeem button:disabled{opacity:.55}';
document.head.appendChild(css);

function fixText(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    let t = n.nodeValue, c = t;
    for (const [a, b] of REPL) if (c.includes(a)) c = c.split(a).join(b);
    if (c !== t) n.nodeValue = c;
  }
}
function patchPick(box) {
  const opts = [...box.querySelectorAll('.fp-opt')];
  const pro = opts.find(o => o.dataset.fpPick === 'pro'), free = opts.find(o => o.dataset.fpPick === 'free');
  if (pro && free && pro.compareDocumentPosition(free) & Node.DOCUMENT_POSITION_FOLLOWING) pro.before(free);
  const cur = LS.getItem('setup_pref_plan') || 'free';
  opts.forEach(o => o.classList.toggle('on', o.dataset.fpPick === cur));
  const em = pro && pro.querySelector('em'); if (em && em.textContent !== '14 дней бесплатно') em.textContent = '14 дней бесплатно';
  const note = box.querySelector('.fp-pick-n'); if (note && note.textContent !== NOTE) note.textContent = NOTE;
  if (!box.querySelector('.fp-promo')) {
    const d = document.createElement('div');
    d.className = 'fp-promo';
    d.innerHTML = '<label>Промокод</label><input class="fp-promo-in" placeholder="Есть промокод? Введите здесь" maxlength="32" autocomplete="off" autocapitalize="characters" spellcheck="false" value="' + esc(LS.getItem('setup_promo_pending') || '') + '">';
    (note || box.lastElementChild).before(d);
  }
}
function addRedeem(sh) {
  const body = sh.querySelector('.fp-body');
  if (!body || body.querySelector('.fp-redeem') || !auth()) return;
  const d = document.createElement('div');
  d.className = 'fp-redeem';
  d.innerHTML = '<div class="fp-h" style="margin-top:0">Промокод</div><div class="row"><input class="fp-redeem-in" placeholder="Введите промокод" maxlength="32" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="button" data-fp="redeem">Применить</button></div>';
  body.appendChild(d);
}
function patch() {
  document.querySelectorAll('.fp-pick').forEach(patchPick);
  const sh = document.getElementById('fp-sheet');
  if (!sh || !sh.open) return;
  fixText(sh);
  addRedeem(sh);
  if (!avail()) return;
  const up = sh.querySelector('.fp-bar [data-fp="upgrade"]');
  if (up && /^(Перейти на Pro|Узнать о Pro)$/.test(up.textContent.trim())) { up.textContent = GIFT_TXT; up.dataset.fp = 'gift'; }
  const send = sh.querySelector('.fp-bar [data-fp="send"]');
  if (send && !sh.querySelector('.fp-bar [data-fp="gift"]')) {
    const g = document.createElement('button');
    g.type = 'button'; g.className = 'fp-btn pri'; g.dataset.fp = 'gift'; g.textContent = GIFT_TXT;
    send.classList.remove('pri');
    send.before(g);
  }
}
let raf = 0;
const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { patch(); } catch (e) {} }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
sched();

async function post(path, body) {
  const a = auth();
  const r = await fetch(API + path, { method: 'POST', headers: Object.assign({ Authorization: 'Bearer ' + a.token }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch (x) {}
  if (!r.ok) { const e = new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера'); e.status = r.status; throw e; }
  return j;
}
async function refresh(open) {
  SS.removeItem('setup_plan_cache');
  if (window.FoodPlan && window.FoodPlan.load) await window.FoodPlan.load(true);
  if (open && window.FoodPlan && window.FoodPlan.open) window.FoodPlan.open();
}

document.addEventListener('input', e => {
  const t = e.target;
  if (!t || !t.classList || !t.classList.contains('fp-promo-in')) return;
  LS.setItem('setup_promo_pending', t.value.trim());
  document.querySelectorAll('.fp-promo-in').forEach(i => { if (i !== t) i.value = t.value; });
});

document.addEventListener('submit', e => {
  const f = e.target;
  const pk = f && f.querySelector && f.querySelector('.fp-pick');
  if (pk && pk.style.display !== 'none') {
    const code = (LS.getItem('setup_promo_pending') || '').trim();
    if (code) LS.setItem('setup_promo_reg', code); else LS.removeItem('setup_promo_reg');
  }
}, true);

let tries = 0, busy = false;
async function redeemPending() {
  const code = LS.getItem('setup_promo_reg');
  if (!code || !auth() || busy) return;
  busy = true;
  try {
    const r = await post('/api/promo/redeem', { code });
    LS.removeItem('setup_promo_reg'); LS.removeItem('setup_promo_pending'); tries = 0;
    say('Промокод применён: +' + r.days + ' ' + dword(r.days) + ' Pro');
    await refresh(false);
  } catch (x) {
    if (x.status && x.status < 500) { LS.removeItem('setup_promo_reg'); LS.removeItem('setup_promo_pending'); say(x.message); }
    else if (++tries >= 5) { LS.removeItem('setup_promo_reg'); say('Не удалось применить промокод, введите его в окне тарифа'); }
  }
  busy = false;
}
setInterval(redeemPending, 3500);

document.addEventListener('click', async e => {
  const b = e.target.closest && e.target.closest('[data-fp="gift"], [data-fp="redeem"]');
  if (!b || !auth()) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const label = b.textContent;
  if (b.dataset.fp === 'redeem') {
    const inp = b.parentElement.querySelector('.fp-redeem-in');
    const code = (inp.value || '').trim();
    if (!code) { say('Введите промокод'); return; }
    b.disabled = true; b.textContent = '…';
    try {
      const r = await post('/api/promo/redeem', { code });
      say('Промокод применён: +' + r.days + ' ' + dword(r.days) + ' Pro');
      await refresh(true);
    } catch (x) { say(x.message); b.disabled = false; b.textContent = label; }
    return;
  }
  b.disabled = true; b.textContent = 'Подождите…';
  try {
    const r = await post('/api/plan/gift');
    say('Pro активирован на ' + (r.days || 14) + ' ' + dword(r.days || 14));
    await refresh(true);
  } catch (x) {
    say(x.message);
    SS.removeItem('setup_plan_cache');
    b.disabled = false; b.textContent = label;
  }
}, true);
})();
