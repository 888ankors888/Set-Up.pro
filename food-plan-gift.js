/* Тарифы: при регистрации с выбором Free аккаунт остаётся на Free без подарка. Месяц Pro бесплатно активируется один раз
   кнопкой «Перейти на Pro — первый месяц бесплатно» в окне Free (и в «Сменить тариф» из настроек).
   Доступность подарка определяет сервер (поле gift_available в /api/plan/me). */
(() => {
'use strict';
if (window.__foodPlanGift) return;
window.__foodPlanGift = true;
const API = 'https://food-pro-api.onrender.com';
const SS = sessionStorage;
const auth = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
const plan = () => { try { const o = JSON.parse(SS.getItem('setup_plan_cache') || 'null'); return o && o.d ? o.d : null; } catch (e) { return null; } };
const avail = () => { const P = plan(); return !!(P && P.gift_available); };
const say = m => { try { toast(m); } catch (e) {} };
const NOTE = 'Pro: первый месяц в подарок, потом Free, если не продлить. Free: бесплатно и без срока. Перейти на Pro с бесплатным первым месяцем можно позже: в настройках аккаунта или в окне тарифа Free.';
const GIFT_TXT = 'Перейти на Pro — первый месяц бесплатно';

function patch() {
  document.querySelectorAll('.fp-pick-n').forEach(n => { if (n.textContent !== NOTE) n.textContent = NOTE; });
  const sh = document.getElementById('fp-sheet');
  if (!sh || !sh.open || !avail()) return;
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

document.addEventListener('click', async e => {
  const b = e.target.closest && e.target.closest('[data-fp="gift"]');
  if (!b) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const a = auth();
  if (!a) return;
  const label = b.textContent;
  b.disabled = true; b.textContent = 'Подождите…';
  try {
    const r = await fetch(API + '/api/plan/gift', { method: 'POST', headers: { Authorization: 'Bearer ' + a.token } });
    let j = null; try { j = await r.json(); } catch (x) {}
    if (!r.ok) throw new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера');
    SS.removeItem('setup_plan_cache');
    if (window.FoodPlan && window.FoodPlan.load) await window.FoodPlan.load(true);
    say('Pro активирован на 30 дней');
    if (window.FoodPlan && window.FoodPlan.open) window.FoodPlan.open();
  } catch (x) {
    say(x.message);
    SS.removeItem('setup_plan_cache');
    b.disabled = false; b.textContent = label;
  }
}, true);
})();
