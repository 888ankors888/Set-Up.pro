/* Значок тарифа: маленькая неоновая «таблетка» в стиле надписей в шапке, всегда справа от логина в одну строку; Pro — золотая залитая кнопка с короной. Только CSS. */
(() => {
'use strict';
const old = document.getElementById('food-plan-ui-style');
if (old) old.remove();
const crown = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z' fill='black'/></svg>\")";
const st = document.createElement('style');
st.id = 'food-plan-ui-style';
st.textContent = `
html body #ac-top div>br{display:none}
html body .fp-badge{display:inline-flex;align-items:center;vertical-align:middle;position:relative;top:-3px;margin:0 0 0 10px;padding:3px 9px 3px 5px;gap:5px;border-radius:999px;border:1px solid rgba(184,255,44,.38);background:linear-gradient(100deg,rgba(184,255,44,.16),rgba(56,232,255,.05) 70%,rgba(184,255,44,.02));box-shadow:0 0 14px rgba(184,255,44,.2),inset 0 0 10px rgba(184,255,44,.07);color:#d6ff6e;font:800 10px/1.2 system-ui,-apple-system,sans-serif;letter-spacing:.14em;text-transform:uppercase;text-shadow:0 0 10px rgba(184,255,44,.55);white-space:nowrap;-webkit-text-fill-color:currentColor;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);overflow:hidden}
html body .fp-badge svg{width:12px;height:12px}
html body .fp-badge small{font:700 9px/1 system-ui;letter-spacing:.04em;text-transform:none;opacity:.8;margin-left:1px;text-shadow:none}
html body .fp-badge.free,html body .fp-badge.unknown{color:#cfe2d9;border-color:rgba(207,226,217,.38);background:rgba(255,255,255,.06);box-shadow:none;text-shadow:none}
html body .fp-badge.admin{color:#7df0ff;border-color:rgba(56,232,255,.45);background:linear-gradient(100deg,rgba(56,232,255,.18),rgba(56,232,255,.04));box-shadow:0 0 14px rgba(56,232,255,.25),inset 0 0 10px rgba(56,232,255,.07);text-shadow:0 0 10px rgba(56,232,255,.55)}
html body .fp-badge.pro{color:#3a2500;border:0;padding:4px 10px 4px 7px;background:linear-gradient(135deg,#fff1a8 0%,#ffc83d 45%,#e8960c 100%);box-shadow:0 0 16px rgba(255,200,61,.55),inset 0 1px 0 rgba(255,255,255,.6);text-shadow:none;letter-spacing:.12em}
html body .fp-badge.pro svg{display:none}
html body .fp-badge.pro::before{content:'';width:13px;height:13px;flex:none;background:currentColor;-webkit-mask:${crown} center/contain no-repeat;mask:${crown} center/contain no-repeat}
html body .fp-badge.pro::after{content:'';position:absolute;top:0;bottom:0;left:-40%;width:35%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.65),transparent);transform:skewX(-20deg);animation:fpShine 3.6s ease-in-out infinite}
html body .fp-badge.pro small{opacity:.75}
@keyframes fpShine{0%,55%{left:-40%}100%{left:130%}}
@media(prefers-reduced-motion:reduce){html body .fp-badge.pro::after{animation:none;display:none}}
`;
document.head.appendChild(st);
})();
