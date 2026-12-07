/* Умный поиск в окне добавления еды: опечатки, неверная раскладка, синонимы. Показывает «Возможно, вы искали», если точных совпадений нет. */
(() => {
'use strict';
if (window.__foodFuzzy) return;
window.__foodFuzzy = true;
const EN = "qwertyuiop[]asdfghjkl;'zxcvbnm,.", RU = 'йцукенгшщзхъфывапролджэячсмитьбю';
const fixLayout = s => /[a-z]/.test(s) && !/[а-я]/.test(s) ? s.replace(/[a-z\[\];',.]/g, c => RU[EN.indexOf(c)] || c) : s;
const norm = t => fixLayout(String(t || '').toLowerCase()).replace(/ё/g, 'е').replace(/[^a-zа-я0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
const SYN = {
  картошка: ['картофел'], картошку: ['картофел'], картофан: ['картофел'], фри: ['картофел'],
  курица: ['куриц', 'курин'], курятина: ['куриц', 'курин'], цыпленок: ['куриц'], птица: ['куриц', 'индейк'],
  гречка: ['гречнев', 'греч'], греча: ['гречнев', 'греч'], овсянка: ['овсян'], геркулес: ['овсян'],
  макароны: ['паста', 'спагетти', 'макарон'], спагетти: ['паста', 'макарон'], лапша: ['паста', 'лапш'],
  говядина: ['говяж', 'говяд'], свинина: ['свин'], баранина: ['баран'], мясо: ['говяж', 'свин', 'куриц', 'мясн'],
  рыба: ['лосос', 'семг', 'тунец', 'треск', 'рыб'], семга: ['лосос'], форель: ['лосос'],
  яичница: ['яйц', 'омлет'], яйца: ['яйц'], яйцо: ['яйц'], омлет: ['яйц'],
  творог: ['творож'], кефир: ['кефир', 'йогурт'], йогурт: ['йогурт'], сыр: ['сыр'],
  хлеб: ['хлеб', 'батон', 'тост'], булка: ['хлеб', 'булочк'], батон: ['хлеб'],
  кофе: ['кофе', 'капучино', 'латте'], чай: ['чай'], сок: ['сок'], газировка: ['кола', 'напиток'],
  плов: ['плов'], борщ: ['борщ', 'суп'], суп: ['суп', 'борщ'], пельмени: ['пельмен'], вареники: ['вареник'],
  шаурма: ['шаурм', 'шаверм'], шаверма: ['шаурм', 'шаверм'], бургер: ['бургер', 'гамбургер'], пицца: ['пицц'],
  яблоко: ['яблок'], банан: ['банан'], апельсин: ['апельсин', 'цитрус'], помидор: ['томат', 'помидор'], томат: ['помидор', 'томат'],
  огурец: ['огурц'], капуста: ['капуст'], морковь: ['морков'], рис: ['рис'], орехи: ['орех', 'миндал', 'грецк'],
  шоколад: ['шоколад'], конфета: ['конфет', 'шоколад'], печенье: ['печень'], торт: ['торт', 'пирожн'], мороженое: ['мороженн', 'пломбир']
};
function dist(a, b) {
  const n = a.length, m = b.length;
  if (!n) return m; if (!m) return n;
  const d = Array.from({ length: n + 1 }, (_, i) => { const r = new Array(m + 1).fill(0); r[0] = i; return r; });
  for (let j = 0; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    const c = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[n][m];
}
function tokScore(q, t) {
  if (t.startsWith(q)) return 0;
  const allow = q.length <= 3 ? 0 : q.length <= 6 ? 1 : 2;
  if (!allow) return Infinity;
  const d = Math.min(dist(q, t), dist(q, t.slice(0, q.length)));
  return d <= allow ? d : Infinity;
}
function foods() {
  let a = [];
  try { if (typeof FD !== 'undefined' && Array.isArray(FD)) a = a.concat(FD); } catch (e) {}
  ['setup_ai_foods', 'setup_fav_foods'].forEach(k => { try { a = a.concat(JSON.parse(localStorage.getItem(k) || '[]')); } catch (e) {} });
  const seen = new Set();
  return a.filter(f => f && f.n && !seen.has(f.n) && seen.add(f.n));
}
let cache = null, cacheLen = -1;
function index() {
  const list = foods();
  if (cache && cacheLen === list.length) return cache;
  cacheLen = list.length;
  cache = list.map(f => ({ f, t: norm(f.n).split(' ') }));
  return cache;
}
function suggest(raw) {
  const qt = norm(raw).split(' ').filter(Boolean);
  if (!qt.length || norm(raw).length < 2) return [];
  const alts = qt.map(w => [w].concat(SYN[w] || []));
  const out = [];
  for (const it of index()) {
    let sum = 0;
    for (const options of alts) {
      let best = Infinity;
      for (const o of options) for (const t of it.t) { const s = tokScore(o, t) + (o === options[0] ? 0 : 0.5); if (s < best) best = s; }
      if (best === Infinity) { sum = Infinity; break; }
      sum += best;
    }
    if (sum !== Infinity) out.push({ f: it.f, s: sum + it.f.n.length * 0.01 });
  }
  return out.sort((a, b) => a.s - b.s).slice(0, 6).map(x => x.f);
}
const E = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const st = document.createElement('style');
st.id = 'food-fuzzy-style';
st.textContent = '.fam-fuzzy{margin:0 0 10px}.fam-fuzzy-t{font-size:12px;color:#98b5aa;margin:0 0 6px}.fam-fuzzy-l{display:flex;flex-wrap:wrap;gap:6px}.fam-fuzzy-l button{padding:7px 12px;border-radius:999px;background:#112d25!important;border:1px solid rgba(198,248,92,.35)!important;color:#c6f85c;font-size:13px;font-weight:600;cursor:pointer}.fam-fuzzy-l button:active{transform:scale(.96)}';
document.head.appendChild(st);

function run() {
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg || !dlg.open) return;
  const work = dlg.querySelector('#fam-work'), input = dlg.querySelector('#fam-input');
  if (!work || !input) return;
  const q = input.value.trim();
  let box = work.querySelector('.fam-fuzzy');
  if (box && (box.dataset.q !== q || work.querySelector('.fam-row'))) { box.remove(); box = null; }
  if (box || q.length < 2 || work.querySelector('.fam-row') || dlg.querySelector('.fam-ib.on')) return;
  const list = suggest(q);
  if (!list.length) return;
  box = document.createElement('div');
  box.className = 'fam-fuzzy';
  box.dataset.q = q;
  box.innerHTML = '<div class="fam-fuzzy-t">Возможно, вы искали:</div><div class="fam-fuzzy-l">' + list.map(f => '<button type="button" data-n="' + E(f.n) + '">' + E(f.n) + '</button>').join('') + '</div>';
  work.insertBefore(box, work.firstChild);
}
let raf = 0;
const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { run(); } catch (e) {} }); };
document.addEventListener('input', e => { if (e.target && e.target.id === 'fam-input') { setTimeout(schedule, 30); setTimeout(schedule, 300); } }, true);
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.fam-fuzzy-l button');
  if (!b) return;
  e.preventDefault();
  const input = document.getElementById('fam-input');
  if (!input) return;
  input.value = b.dataset.n;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  try { input.focus({ preventScroll: true }); } catch (er) {}
}, true);
})();
