/* Выбор сервиса доставки для блюда: 10 сервисов, последний выбор и частота запоминаются, автопереход в поиск сервиса с названием блюда. */
(() => {
'use strict';
if (window.__foodDelivery) return;
window.__foodDelivery = true;
const KEY = 'setup_delivery_prefs';
const SERVICES = [
  { id: 'yeda', n: 'Яндекс Еда', d: 'Рестораны и готовая еда', c: '#fcd116', t: '#111', l: 'Е', u: q => 'https://eda.yandex.ru/search?text=' + q },
  { id: 'lavka', n: 'Яндекс Лавка', d: 'Готовая еда и продукты', c: '#ffb703', t: '#111', l: 'Л', u: q => 'https://lavka.yandex.ru/search?text=' + q },
  { id: 'kuper', n: 'Купер (бывший СберМаркет)', d: 'Доставка из магазинов', c: '#00b140', t: '#fff', l: 'К', u: q => 'https://kuper.ru/search?q=' + q },
  { id: 'samokat', n: 'Самокат', d: 'Готовая еда от 15 минут', c: '#ff2d6f', t: '#fff', l: 'С', u: q => 'https://samokat.ru/search?value=' + q },
  { id: 'vkusvill', n: 'ВкусВилл', d: 'Готовая еда и кулинария', c: '#6bb43a', t: '#fff', l: 'В', u: q => 'https://vkusvill.ru/search/?q=' + q },
  { id: 'perek', n: 'Перекрёсток', d: 'Кулинария и доставка', c: '#1a8a3c', t: '#fff', l: 'П', u: q => 'https://www.perekrestok.ru/cat/search?search=' + q },
  { id: 'magnit', n: 'Магнит Доставка', d: 'Готовая еда из Магнита', c: '#e30613', t: '#fff', l: 'М', u: q => 'https://magnit.ru/search?term=' + q },
  { id: 'lenta', n: 'Лента', d: 'Кулинария и готовые блюда', c: '#0f4ba0', t: '#fff', l: 'Л', u: q => 'https://lenta.com/search/?searchText=' + q },
  { id: 'ozon', n: 'Ozon Fresh', d: 'Доставка готовой еды', c: '#005bff', t: '#fff', l: 'O', u: q => 'https://www.ozon.ru/search/?text=' + q },
  { id: 'web', n: 'Поиск в Яндексе', d: 'Все предложения рядом', c: '#ff3b30', t: '#fff', l: 'Я', u: q => 'https://yandex.ru/search/?text=' + q }
];
const load = () => { try { const p = JSON.parse(localStorage.getItem(KEY) || '{}'); return { last: p.last || '', counts: p.counts || {} }; } catch (e) { return { last: '', counts: {} }; } };
const save = p => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} };
function sorted() {
  const p = load();
  return SERVICES.map((s, i) => ({ s, i, cnt: p.counts[s.id] || 0, last: p.last === s.id })).sort((a, b) => (b.last - a.last) || (b.cnt - a.cnt) || (a.i - b.i)).map(x => Object.assign({}, x.s, { cnt: x.cnt, last: x.last }));
}
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const css = document.createElement('style');
css.id = 'food-delivery-style';
css.textContent = `
#fd-sheet{width:min(440px,100vw);max-height:86dvh;margin:auto auto 0;padding:0;border:1px solid rgba(178,232,207,.22);border-bottom:0;border-radius:28px 28px 0 0;background:radial-gradient(120% 40% at 50% -6%,rgba(198,248,92,.14),transparent 62%),linear-gradient(180deg,#0d2620,#081713);color:#eef7f2;font:14px/1.4 system-ui,-apple-system,sans-serif;overflow:hidden;box-shadow:0 -24px 70px -14px rgba(0,0,0,.9)}
#fd-sheet[open]{display:flex;flex-direction:column;animation:fdUp .32s cubic-bezier(.22,1.15,.36,1)}
@keyframes fdUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
#fd-sheet::backdrop{background:rgba(2,9,7,.72);backdrop-filter:blur(7px)}
#fd-sheet *{box-sizing:border-box}
.fd-grab{width:42px;height:4px;border-radius:4px;background:rgba(255,255,255,.2);margin:10px auto 0;flex:none}
.fd-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:14px 18px 8px 22px;flex:none}
.fd-eye{font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#c6f85c}
.fd-head h3{margin:2px 0 0;font-size:19px;font-weight:800;letter-spacing:-.02em}
.fd-dish{margin-top:2px;font-size:12.5px;color:#98b5aa;max-width:290px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fd-x{width:36px;height:36px;flex:none;border-radius:50%;border:1px solid rgba(178,232,207,.2);background:rgba(255,255,255,.06);color:#bcd3c9;font-size:15px;cursor:pointer}
.fd-list{flex:1 1 auto;overflow-y:auto;padding:6px 14px 8px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.fd-row{display:flex;align-items:center;gap:12px;width:100%;min-height:62px;margin:0 0 8px;padding:8px 14px 8px 10px;border-radius:18px;border:1px solid rgba(178,232,207,.16);background:linear-gradient(160deg,#16403a,#0e2822);color:inherit;font:inherit;text-align:left;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.06);transition:transform .15s,border-color .15s}
.fd-row:active{transform:scale(.97)}
.fd-row:hover{border-color:rgba(198,248,92,.5)}
.fd-row.top{border-color:rgba(198,248,92,.65);background:linear-gradient(160deg,rgba(198,248,92,.2),rgba(198,248,92,.05))}
.fd-badge{flex:none;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;font-weight:900;font-size:19px}
.fd-t{flex:1;min-width:0}
.fd-t b{display:block;font-size:14.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fd-t small{display:block;font-size:12px;color:#98b5aa;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fd-tag{flex:none;padding:3px 9px;border-radius:999px;background:rgba(198,248,92,.16);color:#c6f85c;font-size:10.5px;font-weight:800}
.fd-arrow{flex:none;width:18px;height:18px;background:#c6f85c;-webkit-mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><path d='M7 17 17 7M8 7h9v9'/></svg>") center/contain no-repeat;mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><path d='M7 17 17 7M8 7h9v9'/></svg>") center/contain no-repeat}
.fd-note{flex:none;padding:6px 20px 16px;font-size:11.5px;color:#7f9d92}
@media(prefers-reduced-motion:reduce){#fd-sheet[open]{animation:none}}
`;
document.head.appendChild(css);

let sheet = null;
function openSheet(name) {
  if (!sheet) {
    sheet = document.createElement('dialog');
    sheet.id = 'fd-sheet';
    document.body.appendChild(sheet);
    sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  }
  const list = sorted();
  const hasHistory = list.some(x => x.last || x.cnt);
  sheet.innerHTML =
    '<div class="fd-grab"></div><div class="fd-head"><div><div class="fd-eye">Доставка</div><h3>Где заказать</h3><div class="fd-dish">«' + E(name) + '»</div></div><button type="button" class="fd-x" data-fd-close aria-label="Закрыть">✕</button></div>' +
    '<div class="fd-list">' + list.map((s, i) =>
      '<button type="button" class="fd-row' + (i === 0 && hasHistory ? ' top' : '') + '" data-fd="' + s.id + '"><span class="fd-badge" style="background:' + s.c + ';color:' + s.t + '">' + E(s.l) + '</span><span class="fd-t"><b>' + E(s.n) + '</b><small>' + E(s.d) + '</small></span>' + (i === 0 && hasHistory ? '<span class="fd-tag">Ваш выбор</span>' : '<i class="fd-arrow"></i>') + '</button>').join('') + '</div>' +
    '<div class="fd-note">Откроется сайт сервиса с уже введённым блюдом в поиске. Доставка зависит от вашего города.</div>';
  sheet.__name = name;
  if (!sheet.open) sheet.showModal();
}

document.addEventListener('click', e => {
  if (!sheet || !sheet.open) return;
  if (e.target.closest && e.target.closest('[data-fd-close]')) { sheet.close(); return; }
  const row = e.target.closest && e.target.closest('.fd-row');
  if (!row || !sheet.contains(row)) return;
  const s = SERVICES.find(x => x.id === row.dataset.fd);
  if (!s) return;
  const p = load();
  p.last = s.id;
  p.counts[s.id] = (p.counts[s.id] || 0) + 1;
  save(p);
  const q = encodeURIComponent(s.id === 'web' ? 'заказать ' + sheet.__name + ' с доставкой' : sheet.__name);
  window.open(s.u(q), '_blank', 'noopener');
  sheet.close();
});

/* Перехватываем кнопки «Заказать» до того, как их обработает прежний код */
window.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-fr="eda"],[data-fr="eda2"]');
  if (!b) return;
  let name = '';
  const rec = document.getElementById('fr-recipe');
  if (rec && rec.contains(b)) { const h = rec.querySelector('.fr-head h2'); name = h ? h.textContent.trim() : ''; }
  else { const d = document.getElementById('food-add-dialog'); const n = d && d.querySelector('.fam-pname'); name = n ? n.textContent.trim() : ''; }
  if (!name) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  openSheet(name);
}, true);

window.FoodDelivery = { open: openSheet, services: SERVICES.map(s => s.n) };
})();
