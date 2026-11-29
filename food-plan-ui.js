/* Значок тарифа: маленькая неоновая «таблетка» в стиле надписей в шапке (ПИТАНИЕ / СПОРТ), всегда справа от логина в одну строку. Только CSS. */
(() => {
'use strict';
if (document.getElementById('food-plan-ui-style')) return;
const st = document.createElement('style');
st.id = 'food-plan-ui-style';
st.textContent = `
html body #ac-top div>br{display:none}
html body .fp-badge{display:inline-flex;align-items:center;vertical-align:middle;position:relative;top:-3px;margin:0 0 0 10px;padding:3px 9px 3px 5px;gap:5px;border-radius:999px;border:1px solid rgba(184,255,44,.38);background:linear-gradient(100deg,rgba(184,255,44,.16),rgba(56,232,255,.05) 70%,rgba(184,255,44,.02));box-shadow:0 0 14px rgba(184,255,44,.2),inset 0 0 10px rgba(184,255,44,.07);color:#d6ff6e;font:800 10px/1.2 system-ui,-apple-system,sans-serif;letter-spacing:.14em;text-transform:uppercase;text-shadow:0 0 10px rgba(184,255,44,.55);white-space:nowrap;-webkit-text-fill-color:currentColor;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
html body .fp-badge svg{width:12px;height:12px}
html body .fp-badge small{font:700 9px/1 system-ui;letter-spacing:.04em;text-transform:none;opacity:.8;margin-left:1px;text-shadow:none}
html body .fp-badge.free,html body .fp-badge.unknown{color:#cfe2d9;border-color:rgba(207,226,217,.38);background:rgba(255,255,255,.06);box-shadow:none;text-shadow:none}
html body .fp-badge.admin{color:#7df0ff;border-color:rgba(56,232,255,.45);background:linear-gradient(100deg,rgba(56,232,255,.18),rgba(56,232,255,.04));box-shadow:0 0 14px rgba(56,232,255,.25),inset 0 0 10px rgba(56,232,255,.07);text-shadow:0 0 10px rgba(56,232,255,.55)}
`;
document.head.appendChild(st);
})();
