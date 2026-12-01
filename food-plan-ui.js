/* Значок тарифа: маленькая неоновая «таблетка» в стиле надписей в шапке, справа от логина. Pro и Admin — одинаковый бирюзовый неон с прозрачным фоном, Pro с короной. Только CSS (селекторы сильнее старых правил из food-plan.js). */
(() => {
'use strict';
const old = document.getElementById('food-plan-ui-style');
if (old) old.remove();
const crown = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z' fill='black'/></svg>\")";
const NEON = 'color:#7df0ff;border:1px solid rgba(56,232,255,.45);background:linear-gradient(100deg,rgba(56,232,255,.18),rgba(56,232,255,.04));box-shadow:0 0 14px rgba(56,232,255,.25),inset 0 0 10px rgba(56,232,255,.07);text-shadow:0 0 10px rgba(56,232,255,.55)';
const st = document.createElement('style');
st.id = 'food-plan-ui-style';
st.textContent = `
html body #ac-top div>br{display:none}
html body .fp-badge,html body .fp-badge.pro,html body .fp-badge.admin{display:inline-flex;align-items:center;vertical-align:middle;position:relative;top:-3px;margin:0 0 0 10px;padding:3px 9px 3px 5px;gap:5px;border-radius:999px;font:800 10px/1.2 system-ui,-apple-system,sans-serif;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;-webkit-text-fill-color:currentColor;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);${NEON}}
html body .fp-badge.pro::after,html body .fp-badge.admin::after{content:none;animation:none}
html body .fp-badge svg{width:12px;height:12px}
html body .fp-badge small{font:700 9px/1 system-ui;letter-spacing:.04em;text-transform:none;opacity:.8;margin-left:1px;text-shadow:none}
html body .fp-badge.free,html body .fp-badge.unknown{color:#cfe2d9;border:1px solid rgba(207,226,217,.38);background:rgba(255,255,255,.06);box-shadow:none;text-shadow:none}
html body .fp-badge.pro svg{display:none}
html body .fp-badge.pro::before{content:'';width:13px;height:13px;flex:none;background:currentColor;-webkit-mask:${crown} center/contain no-repeat;mask:${crown} center/contain no-repeat;filter:drop-shadow(0 0 4px rgba(56,232,255,.7))}
`;
document.head.appendChild(st);
})();
