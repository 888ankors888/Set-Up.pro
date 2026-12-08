/* Поиск по альтернативным словам для окна «Добавить еду». Если прямых совпадений нет (например, голос выдал «Солянку.», «салат оливье» или «гречка с курицей»):
   • общие слова (салат, суп, каша, напиток, соус, десерт...) необязательны: блюдо может называться просто «Оливье …»;
   • если в запросе одно специфичное слово, в строку поиска подставляется только оно («оливье»), и видны все варианты блюда;
   • если специфичных слов несколько, находится блюдо, где есть ВСЕ эти слова (с учётом окончаний и синонимов), с минимумом лишних, и подставляется его полное название; под строкой показываются ещё до 4 близких блюд (кнопки «Не то? Другие варианты»);
   • слова из словаря food-synonyms.js не укорачиваются.
   Также добавляет в каталог солянки и рамен, если их там нет. */
(() => {
'use strict';
if (window.__foodAlt) return;
window.__foodAlt = true;
if (!window.FoodSyn && !document.getElementById('food-synonyms-js')) { const s = document.createElement('script'); s.id = 'food-synonyms-js'; s.src = 'food-synonyms.js?v=1'; document.head.appendChild(s); }
const lc = t => String(t || '').toLowerCase().replace(/ё/g, 'е');
const norm = t => lc(t).replace(/[^a-zа-я0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
const E = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FILL = new Set(['пожалуйста', 'мне', 'я', 'съел', 'съела', 'ел', 'ела', 'поел', 'поела', 'на', 'в', 'за', 'и', 'с', 'со', 'из', 'без', 'для', 'по', 'от', 'завтрак', 'обед', 'ужин', 'перекус', 'запиши', 'записать', 'добавь', 'добавить', 'порцию', 'порция', 'тарелку', 'тарелка', 'кусок', 'кусочек', 'штуку', 'штуки', 'стакан', 'чашку', 'немного', 'еще', 'ещё', 'сегодня', 'сейчас', 'блюдо', 'еду', 'еда']);
const GENERIC = new Set(['салат', 'суп', 'каша', 'напиток', 'соус', 'закуска', 'десерт', 'коктейль']);
const END = /(иями|ями|ами|ого|его|ому|ему|ыми|ими|ой|ей|ою|ею|ом|ем|ах|ях|ов|ев|ую|юю|ая|яя|ое|ее|ые|ие|ых|их|ам|ям|ы|и|а|я|у|ю|е|о|ь)$/;
const stem = w => { let s = w; for (let i = 0; i < 2; i++) { const m = s.replace(END, ''); if (m.length >= 4 && m !== s) s = m; else break; } return s; };
const syn = w => { try { return (window.FoodSyn && window.FoodSyn.lookup(w)) || null; } catch (e) { return null; } };
const isGen = w => GENERIC.has(w) || GENERIC.has(stem(w));
function foods() {
  let a = [];
  try { if (typeof FD !== 'undefined' && Array.isArray(FD)) a = a.concat(FD); } catch (e) {}
  ['setup_ai_foods', 'setup_fav_foods'].forEach(k => { try { a = a.concat(JSON.parse(localStorage.getItem(k) || '[]')); } catch (e) {} });
  return a.filter(f => f && f.n);
}
function wordOpts(w) {
  const o = [];
  const add = (t, sc) => { if (t && t.length >= 3 && !o.some(x => x.t === t)) o.push({ t, sc }); };
  add(w, 2);
  const sy = syn(w);
  if (sy) { sy.forEach(t => add(t, 1.8)); return o; }
  const s = stem(w);
  add(s, 2);
  for (let l = s.length - 1; l >= Math.max(4, s.length - 2); l--) add(s.slice(0, l), 1);
  return o;
}
function queryWords(q) { return norm(q).split(' ').filter(w => w && !FILL.has(w)); }
/* возвращает массив названий от лучшего к худшему */
function rankFoods(words) {
  if (words.length < 2) return [];
  const info = words.map(w => ({ gen: isGen(w), o: wordOpts(w) }));
  const all = [].concat.apply([], info.map(i => i.o));
  const scored = [];
  for (const f of foods()) {
    const n = lc(f.n);
    let sum = 0, ok = true, hit = 0;
    for (const it of info) {
      let m = 0;
      for (const x of it.o) if (n.includes(x.t) && x.sc > m) m = x.sc;
      if (m) { sum += m; if (!it.gen) hit++; }
      else if (it.gen) sum -= 1;
      else { ok = false; break; }
    }
    if (!ok || (!hit && info.some(i => !i.gen))) continue;
    const toks = n.split(/[^a-zа-я0-9]+/).filter(t => t.length >= 3);
    const extra = toks.filter(t => !all.some(x => t.includes(x.t))).length;
    scored.push({ s: sum - extra * 0.7 - n.length * 0.005, n: f.n });
  }
  scored.sort((a, b) => b.s - a.s);
  const seen = new Set();
  return scored.filter(x => !seen.has(x.n) && seen.add(x.n)).map(x => x.n);
}
function candidates(q) {
  const words = queryWords(q);
  const out = [];
  const add = c => { if (c && c.length >= 3 && !out.includes(c)) out.push(c); };
  if (!words.length) return out;
  const phrase = words.join(' ');
  add(phrase);
  const ps = syn(phrase);
  if (ps) ps.forEach(add);
  words.forEach(w => { const a = syn(w); if (a) a.forEach(add); });
  add(words.map(stem).join(' '));
  words.slice().sort((a, b) => b.length - a.length).forEach(w => {
    const s = stem(w);
    add(s);
    for (let l = s.length - 1; l >= Math.max(4, s.length - 2); l--) add(s.slice(0, l));
  });
  return out;
}
/* возвращает { text, alts } или null */
function resolve(q) {
  const names = foods().map(f => lc(f.n));
  const direct = lc(q.trim());
  if (names.some(n => n.includes(direct))) return null;
  const words = queryWords(q);
  const spec = words.filter(w => !isGen(w));
  if (words.length >= 2 && spec.length === 1) {
    const o = wordOpts(spec[0]).sort((a, b) => b.sc - a.sc);
    for (const x of o) if (names.some(n => n.includes(x.t))) return { text: x.t, alts: [] };
  }
  const ranked = rankFoods(words);
  if (ranked.length) return { text: ranked[0], alts: ranked.slice(1, 5) };
  for (const c of candidates(q)) if (names.some(n => n.includes(c))) return { text: c, alts: [] };
  return null;
}
let tm = 0, busy = false, lastAlt = null;
function setInput(input, v) {
  busy = true;
  input.value = v;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  busy = false;
}
function run() {
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg || !dlg.open) return;
  const input = dlg.querySelector('#fam-input');
  if (!input || dlg.querySelector('.fam-ib.on:not(.catalog)')) return;
  const q = input.value.trim();
  if (q.length < 3) return;
  const r = resolve(q);
  if (!r || lc(r.text) === lc(q)) return;
  lastAlt = { val: r.text, alts: r.alts.filter(n => lc(n) !== lc(r.text)).slice(0, 4) };
  setInput(input, r.text);
  try { if (typeof toast === 'function') toast('Искал: «' + r.text + '»'); } catch (e) {}
}
document.addEventListener('input', e => {
  if (busy || !e.target || e.target.id !== 'fam-input') return;
  clearTimeout(tm);
  tm = setTimeout(run, 650);
}, true);

/* кнопки «Не то? Другие варианты» */
const st = document.createElement('style');
st.id = 'food-alt-style';
st.textContent = '.fam-alt{margin:0 0 10px}.fam-alt-t{font-size:12px;color:#98b5aa;margin:0 0 6px}.fam-alt-l{display:flex;flex-wrap:wrap;gap:6px}.fam-alt-l button{padding:7px 12px;border-radius:999px;background:#112d25!important;border:1px solid rgba(198,248,92,.35)!important;color:#c6f85c;font-size:13px;font-weight:600;cursor:pointer;text-align:left}.fam-alt-l button:active{transform:scale(.96)}';
document.head.appendChild(st);
function showAlts() {
  const dlg = document.getElementById('food-add-dialog');
  if (!dlg || !dlg.open || !lastAlt) return;
  const work = dlg.querySelector('#fam-work'), input = dlg.querySelector('#fam-input');
  if (!work || !input) return;
  let box = work.querySelector('.fam-alt');
  if (lc(input.value.trim()) !== lc(lastAlt.val)) { if (box) box.remove(); lastAlt = null; return; }
  if (box || !lastAlt.alts.length) return;
  box = document.createElement('div');
  box.className = 'fam-alt';
  box.innerHTML = '<div class="fam-alt-t">Не то? Другие варианты:</div><div class="fam-alt-l">' + lastAlt.alts.map(n => '<button type="button" data-n="' + E(n) + '">' + E(n) + '</button>').join('') + '</div>';
  work.insertBefore(box, work.firstChild);
}
let raf = 0;
const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { showAlts(); } catch (e) {} }); };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.fam-alt-l button');
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  const input = document.getElementById('fam-input');
  if (!input) return;
  lastAlt = null;
  const box = document.querySelector('.fam-alt');
  if (box) box.remove();
  setInput(input, b.dataset.n);
  try { input.focus({ preventScroll: true }); } catch (er) {}
}, true);

/* блюда, которых могло не быть в каталоге (КБЖУ на 100 г ориентировочное). key: если в каталоге уже есть название с этим корнем, блюдо не добавляется */
const EXTRA = [
  { key: 'солянк', n: 'Солянка мясная сборная', k: 75, p: 5.5, f: 5, u: 2.5, cat: 'Супы', kd: 'dish', pc: { n: 'порция', g: 300 } },
  { key: 'солянк', n: 'Солянка рыбная', k: 58, p: 6, f: 2.8, u: 2, cat: 'Супы', kd: 'dish', pc: { n: 'порция', g: 300 } },
  { key: 'солянк', n: 'Солянка грибная', k: 48, p: 1.8, f: 2.6, u: 4.2, cat: 'Супы', kd: 'dish', pc: { n: 'порция', g: 300 } },
  { key: 'рамен', n: 'Рамен с курицей', k: 95, p: 6.5, f: 3.2, u: 10.5, cat: 'Супы', kd: 'dish', pc: { n: 'порция', g: 450 } },
  { key: 'рамен', n: 'Рамен со свининой', k: 115, p: 6, f: 5.5, u: 10.5, cat: 'Супы', kd: 'dish', pc: { n: 'порция', g: 450 } },
  { key: 'рамен', n: 'Рамен с говядиной', k: 105, p: 6.5, f: 4.5, u: 10.5, cat: 'Супы', kd: 'dish', pc: { n: 'порция', g: 450 } }
];
function inject() {
  let arr = null;
  try { arr = typeof FD !== 'undefined' && Array.isArray(FD) ? FD : null; } catch (e) { arr = null; }
  if (!arr) return false;
  const have = k => arr.some(f => f && lc(f.n).includes(k) && !f.__extra);
  const added = new Set();
  EXTRA.forEach(e => {
    if (!added.has(e.key) && have(e.key)) return;
    if (arr.some(f => f && lc(f.n) === lc(e.n))) return;
    const item = Object.assign({}, e); delete item.key; item.__extra = true;
    arr.push(item); added.add(e.key);
  });
  return true;
}
if (!inject()) { let t = 0; const iv = setInterval(() => { if (inject() || ++t > 40) clearInterval(iv); }, 250); }
})();
