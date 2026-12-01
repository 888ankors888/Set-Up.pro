/* «Заказать продукты домой»: выбор магазина из 10, последний выбор запоминается; список ингредиентов копируется, магазин открывается с поиском первого продукта, остальные — чек-лист с поиском по каждому. */
(() => {
'use strict';
if (window.__foodGrocery) return;
window.__foodGrocery = true;
const KEY = 'setup_grocery_prefs';
const STORES = [
  { id: 'lavka', n: 'Яндекс Лавка', d: 'Доставка от 10 минут', c: '#ffb703', t: '#111', l: 'Л', u: q => 'https://lavka.yandex.ru/search?text=' + q },
  { id: 'kuper', n: 'Купер (бывший СберМаркет)', d: 'Продукты из магазинов города', c: '#00b140', t: '#fff', l: 'К', u: q => 'https://kuper.ru/search?q=' + q },
  { id: 'samokat', n: 'Самокат', d: 'Экспресс-доставка от 15 минут', c: '#ff2d6f', t: '#fff', l: 'С', u: q => 'https://samokat.ru/search?value=' + q },
  { id: 'vkusvill', n: 'ВкусВилл', d: 'Фермерские продукты', c: '#6bb43a', t: '#fff', l: 'В', u: q => 'https://vkusvill.ru/search/?q=' + q },
  { id: 'perek', n: 'Перекрёсток', d: 'Супермаркет с доставкой', c: '#1a8a3c', t: '#fff', l: 'П', u: q => 'https://www.perekrestok.ru/cat/search?search=' + q },
  { id: 'magnit', n: 'Магнит Доставка', d: 'Продукты из «Магнита»', c: '#e30613', t: '#fff', l: 'М', u: q => 'https://magnit.ru/search?term=' + q },
  { id: 'lenta', n: 'Лента', d: 'Гипермаркет онлайн', c: '#0f4ba0', t: '#fff', l: 'Л', u: q => 'https://lenta.com/search/?searchText=' + q },
  { id: 'ozon', n: 'Ozon Fresh', d: 'Продукты с доставкой Ozon', c: '#005bff', t: '#fff', l: 'O', u: q => 'https://www.ozon.ru/search/?text=' + q },
  { id: '5ka', n: 'Пятёрочка', d: 'Магазин у дома, доставка', c: '#e2231a', t: '#fff', l: '5', u: q => 'https://5ka.ru/search?q=' + q },
  { id: 'auchan', n: 'Ашан', d: 'Гипермаркет, доставка на дом', c: '#d6001c', t: '#fff', l: 'А', u: q => 'https://www.auchan.ru/search/?q=' + q }
];
const load = () => { try { const p = JSON.parse(localStorage.getItem(KEY) || '{}'); return { last: p.last || '', counts: p.counts || {} }; } catch (e) { return { last: '', counts: {} }; } };
const save = p => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} };
function sorted() {
  const p = load();
  return STORES.map((s, i) => ({ s, i, cnt: p.counts[s.id] || 0, last: p.last === s.id })).sort((a, b) => (b.last - a.last) || (b.cnt - a.cnt) || (a.i - b.i)).map(x => Object.assign({}, x.s, { cnt: x.cnt, last: x.last }));
}
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const own = document.createElement('style');
own.id = 'food-grocery-style';
own.textContent = `
body #fr-recipe .fr-btn[data-fr=buy]{--t:'Заказать продукты домой'}
#fr-recipe .fr-foot [data-fr=add]{order:0}
#fr-recipe .fr-foot [data-fr=fav2]{order:1}
#fr-recipe .fr-foot [data-fr=yt]{order:2}
#fr-recipe .fr-foot [data-fr=buy]{order:3;grid-column:1/-1}
#fr-recipe .fr-foot [data-fr=eda2]{order:4;grid-column:1/-1}
#fg-sheet .fg-it{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 8px;padding:10px 12px;border-radius:16px;border:1px solid rgba(178,232,207,.16);background:linear-gradient(160deg,#16403a,#0e2822);color:inherit;font:inherit;text-align:left;cursor:pointer;transition:transform .15s,opacity .2s}
#fg-sheet .fg-it:active{transform:scale(.97)}
#fg-sheet .fg-ck{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid rgba(198,248,92,.55);display:grid;place-items:center;color:transparent;font-size:14px;font-weight:900}
#fg-sheet .fg-it.done{opacity:.55}
#fg-sheet .fg-it.done .fg-ck{background:#c6f85c;color:#0a1914;border-color:#c6f85c}
#fg-sheet .fg-it.done b{text-decoration:line-through}
#fg-sheet .fg-it b{flex:1;min-width:0;font-size:14px;font-weight:700;text-transform:capitalize;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#fg-sheet .fg-it em{flex:none;font-style:normal;color:#98b5aa;font-size:12.5px}
#fg-sheet .fg-bar{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:6px 14px 14px}
#fg-sheet .fg-bar button{min-height:48px;border-radius:16px;border:1px solid rgba(178,232,207,.2);background:linear-gradient(160deg,#16403a,#0e2822);color:#eef7f2;font:700 13.5px system-ui,sans-serif;cursor:pointer}
#fg-sheet .fg-bar button.pri{border:0;background:linear-gradient(135deg,#dcff85,#b5ec3f);color:#0a1914;font-weight:800}
`;
document.head.appendChild(own);

let sheet = null, ctx = null;
function ensureSheet() {
  if (sheet) return sheet;
  const base = document.getElementById('food-delivery-style');
  if (base && !document.getElementById('food-grocery-base')) {
    const s = document.createElement('style');
    s.id = 'food-grocery-base';
    s.textContent = base.textContent.replace(/#fd-sheet/g, '#fg-sheet');
    document.head.appendChild(s);
  }
  sheet = document.createElement('dialog');
  sheet.id = 'fg-sheet';
  document.body.appendChild(sheet);
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  return sheet;
}
function screenStores() {
  const list = sorted();
  const hist = list.some(x => x.last || x.cnt);
  sheet.innerHTML =
    '<div class="fd-grab"></div><div class="fd-head"><div><div class="fd-eye">Продукты</div><h3>Где заказать</h3><div class="fd-dish">Для «' + E(ctx.name) + '» · ' + ctx.ing.length + ' поз.</div></div><button type="button" class="fd-x" data-fg="close" aria-label="Закрыть">✕</button></div>' +
    '<div class="fd-list">' + list.map((s, i) => '<button type="button" class="fd-row' + (i === 0 && hist ? ' top' : '') + '" data-fg-store="' + s.id + '"><span class="fd-badge" style="background:' + s.c + ';color:' + s.t + '">' + E(s.l) + '</span><span class="fd-t"><b>' + E(s.n) + '</b><small>' + E(s.d) + '</small></span>' + (i === 0 && hist ? '<span class="fd-tag">Ваш выбор</span>' : '<i class="fd-arrow"></i>') + '</button>').join('') + '</div>' +
    '<div class="fd-note">Список продуктов скопируется, магазин откроется с поиском. Положить товар в корзину самим нельзя: магазины этого не позволяют.</div>';
}
function listText() { return 'Продукты для «' + ctx.name + '»:\n' + ctx.ing.map(([n, g]) => '• ' + n + ' — ' + g + ' г').join('\n'); }
function copy() { try { if (navigator.clipboard) navigator.clipboard.writeText(listText()); } catch (e) {} }
function screenList() {
  const s = ctx.store;
  sheet.innerHTML =
    '<div class="fd-grab"></div><div class="fd-head"><div><div class="fd-eye">' + E(s.n) + '</div><h3>Продукты для блюда</h3><div class="fd-dish">Нажмите на продукт — откроется поиск в магазине</div></div><button type="button" class="fd-x" data-fg="close" aria-label="Закрыть">✕</button></div>' +
    '<div class="fd-list">' + ctx.ing.map(([n, g], i) => '<button type="button" class="fg-it' + (ctx.done.has(i) ? ' done' : '') + '" data-fg-item="' + i + '"><span class="fg-ck">✓</span><b>' + E(n) + '</b><em>' + g + ' г</em></button>').join('') + '</div>' +
    '<div class="fg-bar"><button type="button" data-fg="copy">Скопировать список</button><button type="button" class="pri" data-fg="back">Сменить магазин</button></div>';
}
function openGrocery(name, ing) {
  ensureSheet();
  ctx = { name, ing, store: null, done: new Set() };
  screenStores();
  if (!sheet.open) sheet.showModal();
}
const search = (store, text) => store.u(encodeURIComponent(text));

document.addEventListener('click', e => {
  if (!sheet || !sheet.open) return;
  const t = e.target;
  if (!t.closest) return;
  const act = t.closest('[data-fg]');
  if (act) {
    const a = act.dataset.fg;
    if (a === 'close') sheet.close();
    else if (a === 'copy') { copy(); try { toast('Список скопирован'); } catch (er) {} act.textContent = 'Скопировано ✓'; }
    else if (a === 'back') screenStores();
    return;
  }
  const st = t.closest('[data-fg-store]');
  if (st) {
    const s = STORES.find(x => x.id === st.dataset.fgStore);
    if (!s) return;
    const p = load();
    p.last = s.id;
    p.counts[s.id] = (p.counts[s.id] || 0) + 1;
    save(p);
    ctx.store = s;
    copy();
    const first = ctx.ing.map((x, i) => [x, i]).sort((a, b) => b[0][1] - a[0][1])[0];
    if (first) { ctx.done.add(first[1]); window.open(search(s, first[0][0]), '_blank', 'noopener'); }
    screenList();
    return;
  }
  const it = t.closest('[data-fg-item]');
  if (it && ctx && ctx.store) {
    const i = +it.dataset.fgItem;
    ctx.done.add(i);
    it.classList.add('done');
    window.open(search(ctx.store, ctx.ing[i][0]), '_blank', 'noopener');
  }
});

window.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-fr="buy"]');
  if (!b) return;
  const rec = document.getElementById('fr-recipe');
  if (!rec || !rec.contains(b)) return;
  const ing = rec.__ing || [];
  const name = rec.__name || (rec.querySelector('.fr-head h2') || {}).textContent || '';
  if (!ing.length) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  openGrocery(name, ing);
}, true);

window.FoodGrocery = { open: openGrocery };
})();
