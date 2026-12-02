/* Раздел «Чат»: кнопка в нижнем меню после «Привычек», синий шар и выемка, отдельная страница со списком чатов и перепиской.
   API то же, что у Up: /api/chat/threads, /api/chat/messages, /api/chat/send.

   Анимация шара для ВСЕХ переходов меню: полёт по дуге FLY=380 мс, высота дуги LIFT=38 px, горизонталь 0.5-0.5cos (без перелёта центра).
   design/setup-ui.js запускает полёт через Element.animate — мы перехватываем этот вызов и подменяем кадры и длительность.
   Если сайт перерисовал меню во время полёта (новый шар берёт старт заново), полёт продолжается с того же момента и с той же точки старта дуги.
   Выемка скользит за шаром кадр за кадром; после полёта шар выравнивается по центру кнопки. */
(() => {
'use strict';
if (window.__setupChatNav) return;
window.__setupChatNav = true;
const API = 'https://food-pro-api.onrender.com';
const root = document.documentElement;
const FLY = 380, LIFT = 38;
const authNow = () => { try { return JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return null; } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

/* ---------- Дуга полёта шара для всех переходов ---------- */
const arc = (from, to) => {
  const dist = to - from, N = 80, out = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, e = 0.5 - 0.5 * Math.cos(Math.PI * t);
    out.push({transform: 'translate3d(' + (from + dist * e) + 'px, ' + (-Math.sin(Math.PI * t) * LIFT) + 'px, 0) translate(-50%, 0)'});
  }
  return out;
};
const INNER_KF = [
  {transform: 'scale(1,1)', offset: 0},
  {transform: 'scale(1,1)', offset: 0.82},
  {transform: 'scale(1.08,0.92)', offset: 0.92},
  {transform: 'scale(0.98,1.02)', offset: 0.97},
  {transform: 'scale(1,1)', offset: 1}
];
let flt = null;
const origAnimate = Element.prototype.animate;
if (origAnimate && !origAnimate.__setupPatched) {
  const patched = function (kf, opts) {
    try {
      const cl = this.classList;
      if (cl && Array.isArray(kf)) {
        const isOrb = cl.contains('setup-nav-orb'), isGlow = cl.contains('setup-nav-glow');
        if ((isOrb || isGlow) && kf.length > 10) {
          const mf = /translate3d\(\s*(-?[\d.]+)px/.exec(kf[0].transform || '');
          const ml = /translate3d\(\s*(-?[\d.]+)px/.exec(kf[kf.length - 1].transform || '');
          if (mf && ml) {
            let from = +mf[1];
            const to = +ml[1], now = performance.now();
            let el = 0;
            if (flt && Math.abs(flt.to - to) < 3 && now - flt.t0 < FLY - 20) { el = now - flt.t0; from = flt.from; }
            else if (isOrb) flt = {from, to, t0: now};
            const a = origAnimate.call(this, arc(from, to), {duration: FLY, easing: 'linear'});
            if (el > 4) { try { a.currentTime = el; } catch (e) {} }
            return a;
          }
        }
        if (cl.contains('setup-nav-orb-inner') && kf.length === 5) {
          const now = performance.now();
          const a = origAnimate.call(this, kf, Object.assign({}, opts, {duration: FLY}));
          if (flt && now - flt.t0 < FLY - 20 && now - flt.t0 > 8) { try { a.currentTime = now - flt.t0; } catch (e) {} }
          return a;
        }
      }
    } catch (e) {}
    return origAnimate.call(this, kf, opts);
  };
  patched.__setupPatched = true;
  Element.prototype.animate = patched;
}

const css = document.createElement('style');
css.id = 'setup-chat-nav-css';
css.textContent = [
  'html:root:root:root body #nav .setup-wordnav[data-chat-on]{--orb-x:var(--chat-cx)!important}',
  'html:root:root:root body #nav:has(.setup-sphere-layer.is-on[data-sphere="chat"]) .setup-nav-orb{box-shadow:0 6px 16px rgba(0,0,0,.55),0 0 18px rgba(59,140,255,.6)!important}',
  'html:root:root:root body #nav:has(.setup-sphere-layer.is-on[data-sphere="chat"]) .setup-nav-glow{background:radial-gradient(circle,rgba(59,140,255,.42) 0%,rgba(59,140,255,0) 70%)!important}',
  'html[data-chat-on] .setup-header-cap{visibility:hidden}',
  'html body #nav .setup-wordnav>button.setup-chat-trigger{position:relative}',
  '.setup-chat-badge{position:absolute;top:0;left:calc(50% + 6px);min-width:16px;height:16px;padding:0 4px;box-sizing:border-box;border-radius:99px;background:#ff5a5a;color:#fff;font:800 10px/16px system-ui,sans-serif;text-align:center;z-index:8;pointer-events:none}',
  '.setup-chat-badge[hidden]{display:none}',
  '#setup-chat-page{position:fixed;left:0;right:0;top:var(--sc-top,0px);bottom:var(--sc-bottom,0px);z-index:55;display:flex;flex-direction:column;box-sizing:border-box;background:radial-gradient(120% 40% at 50% -6%,rgba(59,140,255,.18),transparent 62%),linear-gradient(180deg,#0d2620,#081713);color:#eef7f2;font:15px/1.4 system-ui,-apple-system,sans-serif;overflow:hidden}',
  '#setup-chat-page[hidden]{display:none}',
  '#setup-chat-page *{box-sizing:border-box}',
  '#setup-chat-page .sc-head{flex:none;display:flex;align-items:center;gap:10px;padding:14px 16px 8px}',
  '#setup-chat-page .sc-title{flex:1;min-width:0;font:800 24px/1.2 system-ui,sans-serif;letter-spacing:-.02em;background:linear-gradient(100deg,#bfe0ff,#3b8cff);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}',
  '#setup-chat-page .sc-peer{flex:1;min-width:0;display:flex;align-items:center;gap:10px;font:800 17px/1.2 system-ui,sans-serif}',
  '#setup-chat-page .sc-peer b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '#setup-chat-page .sc-back{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid rgba(147,197,255,.4);background:rgba(59,140,255,.12);color:#bfe0ff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}',
  '#setup-chat-page .sc-back svg{width:20px;height:20px}',
  '#setup-chat-page .sc-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 14px 12px}',
  '#setup-chat-page .sc-pad{flex:none;height:30px}',
  '#setup-chat-page .sc-srch{display:block;width:100%;margin:2px 0 10px;padding:12px 14px;border-radius:14px;border:1px solid rgba(147,197,255,.28);background:#08140f;color:#fff;font-size:16px}',
  '#setup-chat-page .sc-row{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;margin:6px 0;padding:8px 12px 8px 10px;border-radius:16px;border:1px solid rgba(147,197,255,.2);background:linear-gradient(160deg,#16403a,#0e2822);color:inherit;font:inherit;text-align:left;cursor:pointer}',
  '#setup-chat-page .sc-av{flex:none;width:44px;height:44px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#123229;color:#bfe0ff;font:800 18px system-ui,sans-serif;border:1px solid rgba(147,197,255,.35)}',
  '#setup-chat-page .sc-av img{width:100%;height:100%;object-fit:cover;display:block}',
  '#setup-chat-page .sc-av .av{width:44px!important;height:44px!important;border:0!important;box-shadow:none!important}',
  '#setup-chat-page .sc-tx{flex:1;min-width:0}',
  '#setup-chat-page .sc-tx b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '#setup-chat-page .sc-tx small{display:block;margin-top:2px;font-size:13px;color:#98b5aa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '#setup-chat-page .sc-meta{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px;font-size:11.5px;color:#7f9b90}',
  '#setup-chat-page .sc-u{min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:#3b8cff;color:#fff;font:800 11px/20px system-ui,sans-serif;text-align:center}',
  '#setup-chat-page .sc-empty{padding:34px 16px;text-align:center;color:#98b5aa;font-size:14px;line-height:1.5}',
  '#setup-chat-page .sc-empty b{display:block;margin-bottom:6px;color:#eef7f2;font-size:17px}',
  '#setup-chat-page .sc-btn{display:inline-block;margin-top:14px;min-height:46px;padding:0 22px;border-radius:14px;border:0;background:linear-gradient(135deg,#bfe0ff,#3b8cff);color:#04152e;font:800 15px system-ui,sans-serif;cursor:pointer}',
  '#setup-chat-page .sc-msgs{display:flex;flex-direction:column;gap:6px}',
  '#setup-chat-page .sc-m{max-width:84%;padding:8px 11px;border-radius:14px;font-size:15px;line-height:1.35;overflow-wrap:anywhere;white-space:pre-wrap}',
  '#setup-chat-page .sc-m.me{align-self:flex-end;background:#3b8cff;color:#fff;border-bottom-right-radius:4px}',
  '#setup-chat-page .sc-m.th{align-self:flex-start;background:#173a33;color:#eef7f2;border:1px solid rgba(147,197,255,.16);border-bottom-left-radius:4px}',
  '#setup-chat-page .sc-m i{display:block;margin-top:2px;font-style:normal;font-size:10.5px;opacity:.7;text-align:right}',
  '#setup-chat-page .sc-comp{flex:none;display:flex;gap:8px;align-items:center;padding:8px 14px 0}',
  '#setup-chat-page .sc-in{flex:1;min-width:0;padding:12px 14px;border-radius:22px;border:1px solid rgba(147,197,255,.28);background:#08140f;color:#fff;font-size:16px}',
  '#setup-chat-page .sc-send{flex:none;width:46px;height:46px;border-radius:50%;border:0;background:#3b8cff;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}',
  '#setup-chat-page .sc-send svg{width:21px;height:21px}',
  '#setup-chat-page .sc-err{min-height:18px;margin:4px 14px 0;font-size:13px;color:#ff8a7a}'
].join('');
document.head.append(css);

const ICON_BUBBLE = '<g fill="none" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round"><path d="M 150 196 Q 150 150 196 150 L 316 150 Q 362 150 362 196 L 362 268 Q 362 314 316 314 L 232 314 L 182 362 L 182 314 Q 150 310 150 268 Z" stroke-width="17"/><path d="M 204 212 L 308 212" stroke-width="15"/><path d="M 204 256 L 270 256" stroke-width="15"/></g>';
const SEND_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>';
const BACK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

let active = false, view = 'list', peer = '', lastId = 0, threads = [], unread = 0, avatars = null, query = '', msgIv = 0, thrIv = 0, savedOn = new Set(), enq = false, busy = false, inEnf = false, leaving = false, lastX = null, lastBar = null;
let anim = null, animRaf = 0, raq = 0;

const getBar = () => document.querySelector('#nav .setup-wordnav');

function uniq(svg, prefix) {
  return svg.replace(/(id="|url\(#)(sphereGrad|rimLight|neonGrad|checkWhiteGrad|glossTop|glossSide|neonGlow|checkShadow|mazeCutout|sphereClip)/g, '$1' + prefix + '-$2');
}
function chatSphere() {
  const src = (window.setupSphereSvgs && window.setupSphereSvgs.eat) || '';
  if (!src) return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><circle cx="256" cy="256" r="236" fill="#0a1a33" stroke="#3b8cff" stroke-width="10"/>' + '<g transform="translate(256 256) scale(0.68) translate(-256 -256)">' + ICON_BUBBLE + '</g></svg>';
  let t = src;
  for (const [a, b] of [['#b4ff6b', '#bfe0ff'], ['#76e86c', '#3b8cff'], ['#2ba859', '#1747b8'], ['#4ce66d', '#3b8cff']]) t = t.split(a).join(b);
  const bubble = '<g transform="translate(256 256) scale(0.68) translate(-256 -256)">' + ICON_BUBBLE + '</g>';
  t = t.replace(/<!-- Fork and knife[\s\S]*?<\/g>/, bubble);
  return uniq(t, 'sph-chat');
}

function makeButton() {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'setup-chat-trigger';
  b.dataset.setupDecorated = 'true';
  b.setAttribute('aria-label', 'Чат');
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '60 60 392 392');
  s.setAttribute('fill', 'none');
  s.setAttribute('aria-hidden', 'true');
  s.classList.add('setup-brand-icon');
  s.innerHTML = ICON_BUBBLE;
  const span = document.createElement('span');
  span.className = 'setup-brand-label';
  span.textContent = 'Чат';
  const badge = document.createElement('i');
  badge.className = 'setup-chat-badge';
  badge.hidden = true;
  b.append(s, span, badge);
  return b;
}
function ensureButton(bar) {
  const tracker = bar.querySelector(':scope > [data-setup-destination="tracker"]');
  if (!tracker) return null;
  let b = bar.querySelector(':scope > .setup-chat-trigger');
  if (!b) { b = makeButton(); tracker.after(b); }
  else if (b.previousElementSibling !== tracker) tracker.after(b);
  return b;
}
function paintBadge() {
  const b = document.querySelector('#nav .setup-chat-badge');
  if (!b) return;
  const n = unread > 99 ? '99+' : String(unread);
  if (unread > 0) { if (b.textContent !== n) b.textContent = n; if (b.hidden) b.hidden = false; }
  else if (!b.hidden) b.hidden = true;
}

/* Выемка дока. stable=true: всегда одинаковое число команд (нужно для плавного сдвига по кадрам) */
function notchPaths(w, h, cx, habitsCx, stable) {
  const D = window.innerWidth < 1000 ? 26 : 42, TIGHT = 40;
  const S = Math.min(90, Math.max(56, Math.min(150, habitsCx - 16, w - 16 - habitsCx)));
  const ls = cx - S, rs = cx + S, a = S * 0.63;
  const startD = (stable || ls >= 16) ? 'M 0 16 C 0 6 6 0 16 0 L ' + ls + ' 0' : 'M ' + ls + ' 0';
  const endD = (stable || rs <= w - 16) ? 'L ' + (w - 16) + ' 0 C ' + (w - 6) + ' 0 ' + w + ' 6 ' + w + ' 16' : '';
  const curve = 'C ' + (ls + a) + ' 0, ' + (cx - TIGHT) + ' ' + D + ', ' + cx + ' ' + D + ' C ' + (cx + TIGHT) + ' ' + D + ', ' + (rs - a) + ' 0, ' + rs + ' 0';
  return {
    fill: 'M -20 0 L ' + ls + ' 0 ' + curve + ' L ' + (w + 20) + ' 0 L ' + (w + 20) + ' ' + (h + 20) + ' L -20 ' + (h + 20) + ' Z',
    top: startD + ' ' + curve + ' ' + endD
  };
}
function dockPaths(bar) {
  const svg = bar && bar.querySelector(':scope > .setup-dock-svg');
  const ps = svg ? svg.querySelectorAll(':scope > path') : [];
  return ps.length >= 2 ? ps : null;
}
function writeD(bar, d) {
  const ps = dockPaths(bar);
  if (!ps || !d) return;
  if (ps[0].getAttribute('d') !== d.fill) ps[0].setAttribute('d', d.fill);
  if (ps[1].getAttribute('d') !== d.top) ps[1].setAttribute('d', d.top);
}
function notchAt(bar, cx, stable) {
  const w = bar.offsetWidth, h = bar.offsetHeight;
  if (!(w > 0) || !(h > 0)) return null;
  const tr = bar.querySelector(':scope > [data-setup-destination="tracker"]');
  const hc = tr ? tr.offsetLeft + tr.offsetWidth / 2 : cx;
  return notchPaths(w, h, cx, hc, stable);
}
const orbVar = bar => { const v = parseFloat(bar && bar.style.getPropertyValue('--orb-x')); return isFinite(v) ? v : null; };
function orbLive(bar) {
  const orb = bar && bar.querySelector(':scope > .setup-nav-orb');
  if (!orb) return null;
  const r = orb.getBoundingClientRect(), br = bar.getBoundingClientRect();
  return r.width ? r.left + r.width / 2 - br.left : null;
}

/* Полёт шара для «Чата»: та же дуга (кадры и длительность подменяет перехват Element.animate) */
function flyTo(from, to) {
  const bar = getBar();
  if (!bar || from == null || to == null || Math.abs(to - from) < 4) return false;
  const orb = bar.querySelector(':scope > .setup-nav-orb');
  const glow = bar.querySelector(':scope > .setup-nav-glow');
  const inner = orb && orb.querySelector('.setup-nav-orb-inner');
  if (!orb || typeof orb.animate !== 'function') return false;
  [orb, glow, inner].forEach(el => { if (el && el.getAnimations) el.getAnimations().forEach(a => a.cancel()); });
  flt = null;
  const move = arc(from, to);
  orb.animate(move, {duration: FLY, easing: 'linear'});
  if (glow) glow.animate(move, {duration: FLY, easing: 'linear'});
  if (inner) inner.animate(INNER_KF, {duration: FLY, easing: 'ease-in-out'});
  return true;
}

/* Если сайт пересобрал меню посреди полёта, новый шар сразу (до отрисовки кадра) продолжает ту же дугу с того же момента */
function resumeFlight(bar) {
  if (!flt || performance.now() - flt.t0 >= FLY - 20) return;
  const orb = bar.querySelector(':scope > .setup-nav-orb');
  if (!orb || typeof orb.animate !== 'function') return;
  if (orb.getAnimations && orb.getAnimations().length) return;
  const glow = bar.querySelector(':scope > .setup-nav-glow');
  const inner = orb.querySelector('.setup-nav-orb-inner');
  if (orbVar(bar) == null) bar.style.setProperty('--orb-x', flt.to + 'px');
  const move = arc(flt.from, flt.to);
  orb.animate(move, {duration: FLY, easing: 'linear'});
  if (glow) glow.animate(move, {duration: FLY, easing: 'linear'});
  if (inner) inner.animate(INNER_KF, {duration: FLY, easing: 'ease-in-out'});
}

/* Выемка едет за шаром: та же кривая 0.5-0.5cos, каждый кадр */
function slideNotch(from, to) {
  if (from == null || to == null || Math.abs(to - from) < 4) return;
  if (anim && Math.abs(anim.to - to) < 3) return;
  if (anim) from = anim.cur;
  anim = {from, to, t0: performance.now(), cur: from, p: null};
  if (!animRaf) animRaf = requestAnimationFrame(animFrame);
  setTimeout(realignSoon, FLY + 60);
}
function animFrame(now) {
  animRaf = 0;
  if (!anim) return;
  const bar = getBar();
  const t = Math.max(0, Math.min(1, (now - anim.t0) / FLY));
  const e = 0.5 - 0.5 * Math.cos(Math.PI * t);
  anim.cur = anim.from + (anim.to - anim.from) * e;
  if (bar) {
    const p = notchAt(bar, anim.cur, true);
    if (p) { anim.p = p; writeD(bar, p); }
  }
  if (t < 1) { animRaf = requestAnimationFrame(animFrame); return; }
  const fin = anim.to;
  anim = null;
  if (bar) { const p = notchAt(bar, fin, false); if (p) writeD(bar, p); }
}

/* После полёта и при любом изменении размеров меню шар и выемка встают ровно по центру кнопки */
function flying() { return !!anim || (flt && performance.now() - flt.t0 < FLY + 30); }
function realign() {
  raq = 0;
  if (active || leaving || flying()) return;
  if (document.getElementById('goals-questionnaire-about')) return;
  const bar = getBar();
  if (!bar) return;
  const b = bar.querySelector(':scope > button.orb-under:not(.setup-menu-trigger):not(.setup-chat-trigger)') || bar.querySelector(':scope > [data-setup-destination].on:not(.setup-menu-trigger)');
  if (!b || b.offsetWidth === 0) return;
  const cx = b.offsetLeft + b.offsetWidth / 2;
  const x = orbVar(bar);
  if (x == null || Math.abs(x - cx) > 1.5) {
    bar.style.setProperty('--orb-x', cx + 'px');
    lastX = cx;
    const p = notchAt(bar, cx, false);
    if (p) writeD(bar, p);
  }
}
function realignSoon() { if (!raq) raq = requestAnimationFrame(realign); }
let ro = null;
function watchSize(bar) {
  if (!bar || (ro && ro.__bar === bar)) return;
  if (ro) ro.disconnect();
  if (typeof ResizeObserver !== 'function') return;
  ro = new ResizeObserver(realignSoon);
  ro.__bar = bar;
  ro.observe(bar);
  bar.querySelectorAll(':scope > button').forEach(b => ro.observe(b));
}

function enforce() {
  if (inEnf) return;
  inEnf = true;
  try {
    enq = false;
    const bar = getBar();
    if (!bar) return;
    const btn = ensureButton(bar);
    if (!btn) return;
    watchSize(bar);
    paintBadge();
    if (anim && anim.p) writeD(bar, anim.p);
    if (!active) {
      if (bar.hasAttribute('data-chat-on')) bar.removeAttribute('data-chat-on');
      return;
    }
    if (!bar.hasAttribute('data-chat-on')) bar.setAttribute('data-chat-on', '1');
    const cx = btn.offsetLeft + btn.offsetWidth / 2;
    const cxs = cx + 'px';
    if (bar.style.getPropertyValue('--chat-cx') !== cxs) bar.style.setProperty('--chat-cx', cxs);
    bar.querySelectorAll(':scope > button').forEach(b => {
      if (b === btn) return;
      if (b.classList.contains('on')) { if (b.dataset.setupDestination) savedOn.add(b.dataset.setupDestination); b.classList.remove('on'); }
      if (b.classList.contains('orb-under')) b.classList.remove('orb-under');
      if (b.hasAttribute('aria-current')) b.removeAttribute('aria-current');
    });
    if (!btn.classList.contains('on')) btn.classList.add('on');
    if (!btn.classList.contains('orb-under')) btn.classList.add('orb-under');
    if (btn.getAttribute('aria-current') !== 'page') btn.setAttribute('aria-current', 'page');
    const inner = bar.querySelector('.setup-nav-orb-inner');
    if (inner) {
      let layer = inner.querySelector('.setup-sphere-layer[data-sphere="chat"]');
      if (!layer) {
        layer = document.createElement('div');
        layer.className = 'setup-sphere-layer';
        layer.dataset.sphere = 'chat';
        layer.innerHTML = chatSphere();
        inner.appendChild(layer);
      }
      inner.querySelectorAll('.setup-sphere-layer').forEach(l => {
        const on = l.dataset.sphere === 'chat';
        if (l.classList.contains('is-on') !== on) l.classList.toggle('is-on', on);
      });
    }
    if (!anim) { const p = notchAt(bar, cx, false); if (p) writeD(bar, p); }
  } finally { inEnf = false; }
}
function schedEnforce() { if (!enq) { enq = true; requestAnimationFrame(() => { enq = false; enforce(); }); } }

/* Срабатывает в микрозадаче сразу после любого изменения меню: кнопка «Чат» встаёт ДО того, как design/setup-ui.js измерит положения пунктов */
function onNavMut() {
  const bar = getBar();
  if (bar) {
    ensureButton(bar);
    if (bar !== lastBar) { lastBar = bar; resumeFlight(bar); }
    const x = orbVar(bar);
    if (x != null) {
      if (!active && !leaving && lastX != null && Math.abs(x - lastX) > 4) slideNotch(lastX, x);
      lastX = x;
    }
    if (anim && anim.p) writeD(bar, anim.p);
  }
  if (active) enforce(); else schedEnforce();
}
let obsNav = null;
function watchNav() {
  const nav = document.getElementById('nav');
  if (!nav || obsNav === nav) return;
  obsNav = nav;
  new MutationObserver(onNavMut).observe(nav, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'd', 'aria-current', 'style']});
}

/* ---------- Страница чата ---------- */
const pageEl = () => document.getElementById('setup-chat-page');
function buildPage() {
  let p = pageEl();
  if (p) return p;
  p = document.createElement('section');
  p.id = 'setup-chat-page';
  p.hidden = true;
  p.setAttribute('aria-label', 'Чат');
  document.body.append(p);
  return p;
}
function layout() {
  const p = pageEl();
  if (!p) return;
  const brand = document.querySelector('.brand:not(.big), main>.setup-home');
  let top = 0;
  if (brand) { const r = brand.getBoundingClientRect(); if (r.bottom > 0 && r.top < 80) top = Math.max(0, r.bottom); }
  const dock = getBar();
  let bottom = 0;
  if (dock) { const r = dock.getBoundingClientRect(); if (r.height && r.top < window.innerHeight) bottom = Math.max(0, window.innerHeight - r.top); }
  const vv = window.visualViewport;
  if (vv && vv.height < window.innerHeight - 120) bottom = Math.max(0, window.innerHeight - (vv.offsetTop + vv.height));
  root.style.setProperty('--sc-top', top + 'px');
  root.style.setProperty('--sc-bottom', bottom + 'px');
  const pad = p.querySelector('.sc-pad');
  if (pad) pad.style.height = (vv && vv.height < window.innerHeight - 120) ? '8px' : '30px';
}

async function req(path, body) {
  const a = authNow();
  const r = await fetch(API + path, {method: body !== undefined ? 'POST' : 'GET', headers: Object.assign({Authorization: 'Bearer ' + (a ? a.token : '')}, body !== undefined ? {'Content-Type': 'application/json'} : {}), body: body !== undefined ? JSON.stringify(body) : undefined});
  let j = null;
  try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((j && typeof j.detail === 'string' && j.detail) || 'Ошибка сервера'); e.status = r.status; throw e; }
  return j;
}
const AVRE = /^(p:\d{1,3}|data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]+)$/;
function avHTML(login) {
  const v = avatars && avatars[String(login).toLowerCase()];
  if (v && AVRE.test(v)) {
    if (v.indexOf('data:') === 0) return '<img src="' + v + '" alt="">';
    try { if (window.setupAvatar && window.setupAvatar.html) return window.setupAvatar.html(44, v); } catch (e) {}
  }
  return esc(String(login || '?').slice(0, 1).toUpperCase());
}
function fmtTime(ts) {
  const d = new Date(ts * 1000), n = new Date();
  const hm = d.toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'});
  const sod = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((sod(n) - sod(d)) / 86400000);
  if (diff <= 0) return hm;
  if (diff === 1) return 'вчера';
  return d.toLocaleDateString('ru-RU', {day: 'numeric', month: 'short'});
}

async function loadThreads() {
  if (!authNow()) { unread = 0; paintBadge(); return; }
  try {
    const j = await req('/api/chat/threads');
    threads = (j.threads || []).slice().sort((a, b) => ((b.last ? b.last.ts : 0) - (a.last ? a.last.ts : 0)) || a.login.localeCompare(b.login, 'ru', {sensitivity: 'base'}));
    unread = j.unread || 0;
    paintBadge();
    if (active && view === 'list') paintList();
  } catch (e) {
    if (e && e.status === 401) { unread = 0; paintBadge(); }
    const er = document.getElementById('sc-err');
    if (er && active && view === 'list') er.textContent = (e && e.message) || '';
  }
}
async function loadAvatars() {
  if (avatars || !authNow()) return;
  try { const j = await req('/api/friends/avatars'); avatars = (j && j.avatars) || {}; if (active && view === 'list') paintList(); } catch (e) { avatars = {}; }
}

function renderGuest() {
  const p = buildPage();
  p.innerHTML = '<div class="sc-head"><div class="sc-title">Чат</div></div><div class="sc-body"><div class="sc-empty"><b>Войдите в аккаунт</b>Чат доступен друзьям внутри аккаунта. Войдите или создайте аккаунт, чтобы переписываться.<br><button type="button" class="sc-btn" data-sc="login">Войти</button></div></div><div class="sc-pad"></div>';
}
function renderList() {
  const p = buildPage();
  p.innerHTML = '<div class="sc-head"><div class="sc-title">Чат</div></div><div class="sc-body"><input type="text" id="sc-q" class="sc-srch" placeholder="Поиск по логину" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" value="' + esc(query) + '"><div id="sc-list"></div><p class="sc-err" id="sc-err" role="alert"></p></div><div class="sc-pad"></div>';
  paintList();
  layout();
}
function paintList() {
  const box = document.getElementById('sc-list');
  if (!box) return;
  const q = query.trim().replace(/^@+/, '').toLowerCase();
  const list = q ? threads.filter(t => t.login.toLowerCase().indexOf(q) >= 0) : threads;
  let h = '';
  if (!list.length) {
    h = q ? '<div class="sc-empty">Среди друзей нет @' + esc(q) + '</div>' : '<div class="sc-empty"><b>Чатов пока нет</b>Переписываться можно с друзьями. Когда появятся друзья, их чаты будут здесь.</div>';
  } else {
    h = list.map(t => {
      const last = t.last;
      const sub = last ? (last.mine ? 'Вы: ' : '') + last.body : 'Написать сообщение';
      return '<button type="button" class="sc-row" data-sc="open" data-login="' + esc(t.login) + '"><span class="sc-av">' + avHTML(t.login) + '</span><span class="sc-tx"><b>@' + esc(t.login) + '</b><small>' + esc(sub) + '</small></span><span class="sc-meta">' + (last ? '<span>' + esc(fmtTime(last.ts)) + '</span>' : '') + (t.unread ? '<span class="sc-u">' + t.unread + '</span>' : '') + '</span></button>';
    }).join('');
  }
  box.innerHTML = h;
}
function renderConv() {
  const p = buildPage();
  p.innerHTML = '<div class="sc-head"><button type="button" class="sc-back" data-sc="back" aria-label="Назад">' + BACK_SVG + '</button><div class="sc-peer"><span class="sc-av">' + avHTML(peer) + '</span><b>@' + esc(peer) + '</b></div></div><div class="sc-body" id="sc-scroll"><div class="sc-msgs" id="sc-msgs"></div></div><p class="sc-err" id="sc-err" role="alert"></p><div class="sc-comp"><input type="text" id="sc-in" class="sc-in" placeholder="Сообщение" maxlength="1000" autocomplete="off" enterkeyhint="send"><button type="button" class="sc-send" data-sc="send" aria-label="Отправить">' + SEND_SVG + '</button></div><div class="sc-pad"></div>';
  layout();
}
function addMsgs(arr, force) {
  const box = document.getElementById('sc-msgs'), sc = document.getElementById('sc-scroll');
  if (!box || !sc) return;
  const fresh = (arr || []).filter(m => m.id > lastId);
  if (!fresh.length) { if (force) sc.scrollTop = sc.scrollHeight; return; }
  const near = force || sc.scrollHeight - sc.scrollTop - sc.clientHeight < 90;
  box.insertAdjacentHTML('beforeend', fresh.map(m => '<div class="sc-m ' + (m.mine ? 'me' : 'th') + '">' + esc(m.body) + '<i>' + esc(fmtTime(m.ts)) + '</i></div>').join(''));
  lastId = fresh[fresh.length - 1].id;
  if (near) sc.scrollTop = sc.scrollHeight;
}
async function pollMsgs(first) {
  if (!active || view !== 'conv' || !peer) return;
  const who = peer;
  try {
    const j = await req('/api/chat/messages?login=' + encodeURIComponent(who) + '&after=' + lastId);
    if (!active || view !== 'conv' || peer !== who) return;
    addMsgs(j.messages || [], !!first);
  } catch (e) {
    const er = document.getElementById('sc-err');
    if (er && first) er.textContent = (e && e.message) || 'Не удалось загрузить сообщения';
  }
}
function openConv(login) {
  peer = login;
  lastId = 0;
  view = 'conv';
  renderConv();
  pollMsgs(true);
  clearInterval(msgIv);
  msgIv = setInterval(() => { if (!document.hidden) pollMsgs(false); }, 2500);
}
function backToList() {
  clearInterval(msgIv);
  view = 'list';
  peer = '';
  renderList();
  loadThreads();
}
async function sendMsg() {
  if (busy) return;
  const inp = document.getElementById('sc-in');
  const er = document.getElementById('sc-err');
  const text = inp ? inp.value.trim() : '';
  if (!text || !peer) return;
  busy = true;
  if (er) er.textContent = '';
  try {
    const j = await req('/api/chat/send', {login: peer, body: text});
    if (inp) inp.value = '';
    if (j && j.message) addMsgs([j.message], true);
  } catch (e) {
    if (er) er.textContent = (e && e.message) || 'Не удалось отправить';
  } finally { busy = false; }
}

function renderRoot() {
  if (!authNow()) { view = 'list'; renderGuest(); layout(); return; }
  if (view === 'conv' && peer) renderConv(); else { view = 'list'; renderList(); }
}
function openChat() {
  if (active) return;
  const sheet = document.getElementById('ff-sheet');
  if (sheet && sheet.open) { try { sheet.close(); } catch (e) {} }
  const bar = getBar();
  const btn = bar ? ensureButton(bar) : null;
  const from = bar ? orbLive(bar) : null;
  const to = btn ? btn.offsetLeft + btn.offsetWidth / 2 : null;
  active = true;
  root.setAttribute('data-chat-on', '1');
  const p = buildPage();
  p.hidden = false;
  view = 'list';
  peer = '';
  renderRoot();
  layout();
  if (authNow()) { loadThreads(); loadAvatars(); }
  clearInterval(thrIv);
  thrIv = setInterval(() => { if (active && view === 'list' && !document.hidden) loadThreads(); }, 6000);
  window.scrollTo(0, 0);
  const flies = from != null && to != null && Math.abs(to - from) >= 4;
  if (flies) slideNotch(from, to);
  enforce();
  if (flies) flyTo(from, to);
  setTimeout(schedEnforce, 120);
}
function closeChat() {
  if (!active) return;
  active = false;
  root.removeAttribute('data-chat-on');
  clearInterval(msgIv);
  clearInterval(thrIv);
  const p = pageEl();
  if (p) p.hidden = true;
  const bar = getBar();
  if (bar) {
    bar.removeAttribute('data-chat-on');
    const btn = bar.querySelector(':scope > .setup-chat-trigger');
    if (btn) { btn.classList.remove('on', 'orb-under'); btn.removeAttribute('aria-current'); }
    savedOn.forEach(name => {
      const b = bar.querySelector(':scope > [data-setup-destination="' + name + '"]');
      if (b) { b.classList.add('on', 'orb-under'); b.setAttribute('aria-current', 'page'); }
    });
    const layer = bar.querySelector('.setup-sphere-layer[data-sphere="chat"]');
    if (layer) layer.classList.remove('is-on');
  }
  savedOn = new Set();
}
/* Уход с «Чата» нажатием другого пункта. Цель полёта читаем после того, как design/setup-ui.js обработал это же нажатие (в следующем кадре, до отрисовки) */
function leaveChat() {
  const bar = getBar();
  const from = bar ? orbLive(bar) : null;
  leaving = true;
  closeChat();
  requestAnimationFrame(() => {
    const b = getBar();
    const to = b ? orbVar(b) : null;
    if (from != null && to != null && Math.abs(to - from) >= 4) {
      slideNotch(from, to);
      flyTo(from, to);
    } else {
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    }
    if (to != null) lastX = to;
    leaving = false;
    enforce();
    setTimeout(realignSoon, FLY + 60);
  });
}

document.addEventListener('click', e => {
  const t = e.target;
  if (!t || !t.closest) return;
  const cb = t.closest('#nav .setup-wordnav > .setup-chat-trigger');
  if (cb) { e.preventDefault(); e.stopPropagation(); openChat(); return; }
  const sc = t.closest('#setup-chat-page [data-sc]');
  if (sc) {
    e.preventDefault();
    const a = sc.dataset.sc;
    if (a === 'open') openConv(sc.dataset.login);
    else if (a === 'back') backToList();
    else if (a === 'send') sendMsg();
    else if (a === 'login') { if (window.FoodFriends && typeof window.FoodFriends.open === 'function') window.FoodFriends.open(); }
    return;
  }
  if (!active) return;
  const nb = t.closest('#nav .setup-wordnav > button');
  if (nb && !nb.classList.contains('setup-menu-trigger')) { leaveChat(); return; }
  const q = t.closest('#setup-quick-menu [data-q]');
  if (q && q.dataset.q !== 'water') leaveChat();
}, true);
document.addEventListener('input', e => {
  const t = e.target;
  if (t && t.id === 'sc-q') { query = t.value; paintList(); }
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.key === 'Enter' && t && t.id === 'sc-in') { e.preventDefault(); sendMsg(); }
});
window.addEventListener('resize', () => { layout(); schedEnforce(); realignSoon(); });
if (window.visualViewport) { window.visualViewport.addEventListener('resize', layout); window.visualViewport.addEventListener('scroll', layout); }

const tick = () => { watchNav(); const b = getBar(); if (b) { if (lastX == null) { const x = orbVar(b); if (x != null) lastX = x; } ensureButton(b); watchSize(b); if (!lastBar) lastBar = b; } schedEnforce(); realignSoon(); };
setInterval(tick, 1000);
setInterval(() => { if (!active && authNow() && !document.hidden) loadThreads(); }, 30000);
tick();
setTimeout(() => { if (authNow()) loadThreads(); }, 2500);
})();
