/* Set-Up.pro: передаёт ответы спортивной анкеты v2 в ИИ-запросы раздела «Спорт» (day-plan, plan), не меняя sport-hub.js. */
(() => {
'use strict';
if (window.__sportAiBridge) return;
window.__sportAiBridge = true;
const URL_RE = /\/api\/sports\/(day-plan|plan)(\?|$)/;
const CONSENT = ' Также будут переданы ответы спортивной анкеты: направления и уровень, ограничения по здоровью, предпочтения и тон общения.';
function summary() {
  try {
    const P = window.SetUpSportProfile;
    if (!P) return null;
    const g = P.get();
    if (!g || !g.complete || !g.ai || !g.ai.directions.length) return null;
    const a = g.ai;
    return {
      directions: a.directions.slice(0, 4).map(d => ({id: d.id, level: d.level, details: d.details || {}})),
      goal: String(a.goal || '').slice(0, 20), places: a.places || [], minutes: a.minutes || null, limits: a.limits || [],
      freq: a.freq || '', time: a.time || '', event: a.event || null, recovery: a.recovery || [], motivation: a.motivation || [],
      tone: a.tone || '', barriers: a.barriers || [], tryNew: a.tryNew || ''
    };
  } catch (e) { return null; }
}
const origFetch = window.fetch;
if (typeof origFetch === 'function') window.fetch = function (input, init) {
  try {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    if (URL_RE.test(url) && method === 'POST' && init && typeof init.body === 'string') {
      const pv = summary();
      if (pv) { const body = JSON.parse(init.body); body.profile_v2 = pv; init = Object.assign({}, init, {body: JSON.stringify(body)}); }
    }
  } catch (e) {}
  return origFetch.call(this, input, init);
};
const origConfirm = window.confirm;
if (typeof origConfirm === 'function') window.confirm = function (message) {
  if (typeof message === 'string' && message.indexOf('Отправить на сервер ИИ') === 0 && summary()) message += CONSENT;
  return origConfirm.call(this, message);
};
})();
