/* Значок тарифа: маленькая неоновая «таблетка» в стиле надписей в шапке, всегда справа от логина в одну строку. Pro оформлен как Admin, но с короной. Только CSS. */
(() => {
'use strict';
const old = document.getElementById('food-plan-ui-style');
if (old) old.remove();
const crown = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z' fill='black'/></svg>\")";
const st = document.createElement('style');
st.id = 'food-plan-ui-style';
st.textContent = `
html body #ac-top div>br{display:none}
html body .fp-badge{display:inline-flex;align-items:center;vertical-align:middle;position:relative;top:-3px;margin:0 0 0 10px;padding:3px 9px 3px 5px;gap:5px;border-radius:999px;border:1px solid rgba(56,232,255,.45);background:linear-gradient(100deg,rgba(56,232,255,.18),rgba(56,232,255,.04));box-shadow:0 0 14px rgba(56,232,255,.25),inset 0 0 10px rgba(56,232,255,.07);color:#7df0ff;font:800 10px/1.2 system-ui,-apple-system,sans-serif;letter-spacing:.14em;text-transform:uppercase;text-shadow:0 0 10px rgba(56,232,255,.55);white-space:nowrap;-webkit-text-fill-color:currentColor;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
html body .fp-badge svg{width:12px;height:12px}
html body .fp-badge small{font:700 9px/1 system-ui;letter-spacing:.04em;text-transform:none;opacity:.8;margin-left:1px;text-shadow:none}
html body .fp-badge.free,html body .fp-badge.unknown{color:#cfe2d9;border-color:rgba(207,226,217,.38);background:rgba(255,255,255,.06);box-shadow:none;text-shadow:none}
html body .fp-badge.pro svg{display:none}
html body .fp-badge.pro::before{content:'';width:13px;height:13px;flex:none;background:currentColor;-webkit-mask:${crown} center/contain no-repeat;mask:${crown} center/contain no-repeat;filter:drop-shadow(0 0 4px rgba(56,232,255,.7))}
`;
document.head.appendChild(st);
})();
