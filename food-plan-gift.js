/* Тарифы при регистрации: сначала Free, потом Pro (14 дней бесплатно; по приглашению — 30), ниже поле промокода с кнопкой «Применить»
   (появляется, когда код введён). При принятом коде бонусные дни сразу видны в тарифе Pro; начисление — после регистрации.
   При выборе Free аккаунт остаётся на Free; 14 дней Pro активируются один раз кнопкой в окне тарифа Free. */
(() => {
'use strict';
if (window.__foodPlanGift) return;
window.__foodPlanGift = true;
const API = 'https://food-pro-api.onrender.com';
const GIFT = 14;
const LS = localStorage, SS = sessionStorage;
const auth = () => { try { return JSON.parse(LS.getItem('setup_auth')); } catch (e) { return null; } };
const plan = () => { try { const o = JSON.parse(SS.getItem('setup_plan_cache') || 'null'); return o && o.d ? o.d : null; } catch (e) { return null; } };
const avail = () => { const P = plan(); return !!(P && P.gift_available); };
const say = m => { try { toast(m); } catch (e) {} };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dword = n => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? 'дней' : b === 1 ? 'день' : b > 1 && b < 5 ? 'дня' : 'дней'; };
const norm = s => String(s || '').replace(/\s+/g, '').toUpperCase();
const jget = k => { try { return JSON.parse(LS.getItem(k) || 'null'); } catch (e) { return null; } };
const baseDays = () => { const r = LS.getItem('setup_ref') ? jget('setup_ref_info') : null; return r && r.days ? r.days : GIFT; };
const NOTE = 'Если выбрать Free: бесплатно и без срока. Pro: первые 14 дней бесплатно, потом Free, если не продлить. Перейти на Pro с 14 днями бесплатно можно позже: в настройках аккаунта или в окне тарифа Free.';
const NOTE_REF = 'Free: бесплатно и без срока. Pro: по приглашению друга — 30 дней бесплатно (бонус начислится после регистрации в любом тарифе), потом Free, если не продлить. Выбор можно изменить позже.';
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
css.textContent = '.fp-promo{margin:10px 0 4px}.fp-promo>label{display:block;font-size:12px;opacity:.7;margin:0 0 5px}.fp-promo .row,.fp-redeem .row{display:grid;grid-template-columns:1fr auto;gap:8px}.fp-promo-in,.fp-redeem-in{display:block;width:100%;min-width:0;padding:11px 13px;border-radius:14px;border:1.5px solid rgba(178,232,207,.25);background:rgba(255,255,255,.04);color:inherit;font:inherit;text-transform:uppercase;letter-spacing:.04em;outline:0}.fp-promo-in:focus,.fp-redeem-in:focus{border-color:#c6f85c}.fp-promo-btn,.fp-redeem button{padding:0 16px;border-radius:14px;border:1px solid rgba(198,248,92,.5);background:rgba(198,248,92,.12);color:#c6f85c;font:800 14px system-ui,sans-serif;cursor:pointer}.fp-promo-btn[hidden],.fp-redeem button[hidden]{display:none}.fp-promo-btn:disabled,.fp-redeem button:disabled{opacity:.55}.fp-promo-msg{margin:6px 0 0;font-size:12.5px;line-height:1.35;min-height:0}.fp-promo-msg.ok{color:#c6f85c}.fp-promo-msg.bad{color:#ff8a7a}.fp-redeem{margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.08)}';
document.head.appendChild(css);

function fixText(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const t = n.nodeValue;
    let c = t;
    for (const [a, b] of REPL) if (c.includes(a)) c = c.split(a).join(b);
    if (c !== t) n.nodeValue = c;
  }
}
function promoState(val) {
  const m = jget('setup_promo_msg');
  return m && val && m.code === norm(val) ? m : null;
}
function patchPick(box) {
  const opts = [...box.querySelectorAll('.fp-opt')];
  const pro = opts.find(o => o.dataset.fpPick === 'pro'), free = opts.find(o => o.dataset.fpPick === 'free');
  if (pro && free && pro.compareDocumentPosition(free) & Node.DOCUMENT_POSITION_FOLLOWING) pro.before(free);
  const cur = LS.getItem('setup_pref_plan') || 'free';
  opts.forEach(o => o.classList.toggle('on', o.dataset.fpPick === cur));
  const pend = LS.getItem('setup_promo_pending') || '';
  const ps = promoState(pend);
  const bonus = ps && ps.ok ? ps.days : 0;
  const bd = baseDays();
  const em = pro && pro.querySelector('em');
  if (em) { const t = (bd + bonus) + ' ' + dword(bd + bonus) + ' бесплатно'; if (em.textContent !== t) em.textContent = t; }
  const note = box.querySelector('.fp-pick-n');
  const nt = bd > GIFT ? NOTE_REF : NOTE;
  if (note && note.textContent !== nt) note.textContent = nt;
  let d = box.querySelector('.fp-promo');
  if (!d) {
    d = document.createElement('div');
    d.className = 'fp-promo';
    d.innerHTML = '<label>Промокод</label><div class="row"><input class="fp-promo-in" placeholder="Есть промокод? Введите здесь" maxlength="32" autocomplete="off" autocapitalize="characters" spellcheck="false" value="' + esc(pend) + '"><button type="button" class="fp-promo-btn" data-fp="promo-check" hidden>Применить</button></div><p class="fp-promo-msg"></p>';
    (note || box.lastElementChild).before(d);
  }
  const inp = d.querySelector('.fp-promo-in'), btn = d.querySelector('.fp-promo-btn'), msg = d.querySelector('.fp-promo-msg');
  const has = !!inp.value.trim();
  const showBtn = has && !(ps && ps.ok);
  if (btn.hidden === showBtn) btn.hidden = !showBtn;
  const txt = ps ? ps.text : '';
  if (msg.textContent !== txt) msg.textContent = txt;
  const cls = 'fp-promo-msg' + (ps ? (ps.ok ? ' ok' : ' bad') : '');
  if (msg.className !== cls) msg.className = cls;
}
function addRedeem(sh) {
  const body = sh.querySelector('.fp-body');
  if (!body || body.querySelector('.fp-redeem') || !auth()) return;
  const d = document.createElement('div');
  d.className = 'fp-redeem';
  d.innerHTML = '<div class="fp-h" style="margin-top:0">Промокод</div><div class="row"><input class="fp-redeem-in" placeholder="Введите промокод" maxlength="32" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="button" data-fp="redeem" hidden>Применить</button></div>';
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
setInterval(sched, 1500);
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
  if (!t || !t.classList) return;
  if (t.classList.contains('fp-promo-in')) {
    LS.setItem('setup_promo_pending', t.value.trim());
    const m = jget('setup_promo_msg');
    if (m && m.code !== norm(t.value)) LS.removeItem('setup_promo_msg');
    document.querySelectorAll('.fp-promo-in').forEach(i => { if (i !== t) i.value = t.value; });
    sched();
  } else if (t.classList.contains('fp-redeem-in')) {
    const b = t.parentElement.querySelector('button');
    if (b) b.hidden = !t.value.trim();
  }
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
    LS.removeItem('setup_promo_reg'); LS.removeItem('setup_promo_pending'); LS.removeItem('setup_promo_msg'); tries = 0;
    say('Промокод применён: +' + r.days + ' ' + dword(r.days) + ' Pro');
    await refresh(true);
  } catch (x) {
    if (x.status && x.status < 500) { LS.removeItem('setup_promo_reg'); LS.removeItem('setup_promo_pending'); LS.removeItem('setup_promo_msg'); say(x.message); }
    else if (++tries >= 5) { LS.removeItem('setup_promo_reg'); say('Не удалось применить промокод, введите его в окне тарифа'); }
  }
  busy = false;
}
setInterval(redeemPending, 3500);

async function checkPromo(b) {
  const inp = b.parentElement.querySelector('.fp-promo-in');
  const code = norm(inp.value);
  if (!code) return;
  const label = b.textContent;
  b.disabled = true; b.textContent = '…';
  let m;
  try {
    const r = await fetch(API + '/api/promo/check?code=' + encodeURIComponent(code));
    let j = null; try { j = await r.json(); } catch (x) {}
    if (!r.ok) throw new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера');
    const tot = baseDays() + j.days;
    m = { code, ok: true, days: j.days, text: 'Промокод принят: +' + j.days + ' ' + dword(j.days) + ' Pro. В тарифе Pro теперь ' + tot + ' ' + dword(tot) + ' бесплатно; бонус начислится после регистрации.' };
  } catch (x) { m = { code, ok: false, days: 0, text: x.message }; }
  LS.setItem('setup_promo_msg', JSON.stringify(m));
  b.disabled = false; b.textContent = label;
  sched();
}

document.addEventListener('click', async e => {
  const b = e.target.closest && e.target.closest('[data-fp="gift"], [data-fp="redeem"], [data-fp="promo-check"]');
  if (!b) return;
  if (b.dataset.fp === 'promo-check') { e.preventDefault(); e.stopImmediatePropagation(); checkPromo(b); return; }
  if (!auth()) return;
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
    say('Pro активирован на ' + (r.days || GIFT) + ' ' + dword(r.days || GIFT));
    await refresh(true);
  } catch (x) {
    say(x.message);
    SS.removeItem('setup_plan_cache');
    b.disabled = false; b.textContent = label;
  }
}, true);
})();
