// Два отдельных фильтра в каталоге (тип блюда, кухня) + группа продуктов; загрузка каталога из catalog.json.
// Файлы перезаписываются только если все замены найдены ровно по одному разу и проверки прошли.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const wr = (f, s) => fs.writeFileSync(path.join(root, f), s);
const fail = m => { console.log('FAIL: ' + m); process.exit(1); };
function once(src, from, to, label) {
  const parts = src.split(from);
  if (parts.length !== 2) fail(label + ': ожидалось 1 вхождение, найдено ' + (parts.length - 1));
  return parts.join(to);
}

// ---- food-add-meals.js: вместо трёх файлов каталога один загрузчик
let meals = rd('food-add-meals.js');
const L1 = "if (!document.getElementById('food-catalog-extra-js')) { const s = document.createElement('script'); s.id = 'food-catalog-extra-js'; s.src = 'food-catalog-extra.js?v=1'; document.head.appendChild(s); }\n";
const L2 = "if (!document.getElementById('food-catalog-cuisines-js')) { const s = document.createElement('script'); s.id = 'food-catalog-cuisines-js'; s.src = 'food-catalog-cuisines.js?v=1'; document.head.appendChild(s); }\n";
const L3 = "if (!document.getElementById('food-catalog-uzbek-js')) { const s = document.createElement('script'); s.id = 'food-catalog-uzbek-js'; s.src = 'food-catalog-uzbek.js?v=1'; document.head.appendChild(s); }\n";
const LOAD = "if (!document.getElementById('food-catalog-loader-js')) { const s = document.createElement('script'); s.id = 'food-catalog-loader-js'; s.src = 'food-catalog-loader.js?v=1'; document.head.appendChild(s); }\n";
meals = once(meals, L1, LOAD, 'meals: extra');
meals = once(meals, L2, '', 'meals: cuisines');
meals = once(meals, L3, '', 'meals: uzbek');

// ---- food-add-modal.js: новая catalogHtml и обработчики
let modal = rd('food-add-modal.js');
const a = modal.indexOf('function catalogHtml() {');
const b = modal.indexOf('/* ----- saving ----- */');
if (a < 0 || b < 0 || a >= b) fail('modal: не найдены границы catalogHtml');
const oldFn = modal.slice(a, b);
if (oldFn.length > 3000 || !oldFn.includes('data-act=') || !oldFn.includes('catOf(f) === st.cat')) fail('modal: catalogHtml выглядит иначе, чем ожидалось');

const NEW_FN = String.raw`const CX_IC = { russian: '🥟', european: '🍕', azeri: '🥘', georgian: '🫓', uzbek: '🍚', mexican: '🌮', asian: '🍣', indian: '🍛', middleeast: '🧆', greek: '🫒', estonian: '🥔', american: '🍔' };
const GR_IC = { meat: '🥩', fish: '🐟', dairy: '🥛', grains: '🌾', bakery: '🍞', veg: '🥕', fruit: '🍌', nuts_oils: '🥜', sweets: '🍬', sauce: '🥫' };
function filterRow(act, items, sel, icons) {
  return '<div class="fam-cats">' + items.map(([k, label, n]) => '<button type="button" class="fam-chip' + (k === sel ? ' on' : '') + '" data-act="' + act + '" data-v="' + E(k) + '"' + (k && icons[k] ? ' data-ic="' + icons[k] + '"' : '') + (n ? ' data-n="' + n + '"' : '') + '>' + E(label) + '</button>').join('') + '</div>';
}
function catalogHtml() {
  const all = allFoods(), q = norm(st.q.trim()), meta = window.FoodCatalogMeta || { grps: {}, cuisines: {} };
  const counts = {}; all.forEach(f => { const c = catOf(f); counts[c] = (counts[c] || 0) + 1; });
  const cats = ['Все', 'Избранное'].concat(Object.keys(counts).sort((a, b) => counts[b] - counts[a]));
  const byCat = st.cat === 'Избранное' ? favs : st.cat === 'Все' ? all : all.filter(f => catOf(f) === st.cat);
  const useCx = st.cat !== 'Избранное', useGrp = st.cat === 'Продукты';
  const cxN = {}, grN = {};
  byCat.forEach(f => { if (useCx && f.cx) cxN[f.cx] = (cxN[f.cx] || 0) + 1; if (useGrp && f.grp) grN[f.grp] = (grN[f.grp] || 0) + 1; });
  if (st.cx && !cxN[st.cx]) st.cx = '';
  if (st.grp && !grN[st.grp]) st.grp = '';
  let list = byCat;
  if (st.cx) list = list.filter(f => f.cx === st.cx);
  if (st.grp) list = list.filter(f => f.grp === st.grp);
  if (q) list = list.filter(f => norm(f.n).includes(q));
  const shown = list.slice(0, 120);
  const cxKeys = Object.keys(cxN).sort((a, b) => cxN[b] - cxN[a]), grKeys = Object.keys(grN).sort((a, b) => grN[b] - grN[a]);
  return '<div class="fam-sub"><button type="button" class="fam-back" data-act="back">← Назад</button><span class="fam-label">' + list.length + ' позиций</span></div>' +
    '<div class="fam-cats">' + cats.map(c => '<button type="button" class="fam-chip' + (c === st.cat ? ' on' : '') + '" data-act="cat" data-cat="' + E(c) + '">' + E(c) + '</button>').join('') + '</div>' +
    (cxKeys.length ? filterRow('cx', [['', 'Любая кухня', 0]].concat(cxKeys.map(k => [k, meta.cuisines[k] || k, cxN[k]])), st.cx || '', CX_IC) : '') +
    (grKeys.length ? filterRow('grp', [['', 'Все группы', 0]].concat(grKeys.map(k => [k, meta.grps[k] || k, grN[k]])), st.grp || '', GR_IC) : '') +
    (shown.length ? '<div class="fam-list">' + shown.map(f => row(f, { plus: true, q: st.q.trim() })).join('') + '</div>' : '<div class="fam-empty">Ничего не найдено.</div>');
}

`;
modal = modal.slice(0, a) + NEW_FN + modal.slice(b);
modal = once(modal, "else if (act === 'cat') { st.cat = el.dataset.cat; paint(); }",
  "else if (act === 'cat') { st.cat = el.dataset.cat; st.grp = ''; paint(); }\n  else if (act === 'cx') { st.cx = el.dataset.v || ''; paint(); }\n  else if (act === 'grp') { st.grp = el.dataset.v || ''; paint(); }", 'modal: обработчики');
modal = once(modal, 'window.foodOpenEstimateWindow = openEstimate;',
  "document.addEventListener('food-catalog-ready', () => { try { if (dlg && dlg.isConnected && dlg.open && st.view === 'catalog') paint(); } catch (e) {} });\nwindow.foodOpenEstimateWindow = openEstimate;", 'modal: событие');

// ---- проверки
try { new vm.Script(meals); } catch (e) { fail('food-add-meals.js: синтаксис: ' + e.message); }
try { new vm.Script(modal); } catch (e) { fail('food-add-modal.js: синтаксис: ' + e.message); }
const loaderSrc = rd('food-catalog-loader.js');
try { new vm.Script(loaderSrc); } catch (e) { fail('food-catalog-loader.js: синтаксис: ' + e.message); }

const data = JSON.parse(rd('catalog.json'));
function extractStatement(src) {
  const m = /(?:const|let|var)\s+FD\s*=\s*/.exec(src);
  if (!m) return null;
  let i = m.index + m[0].length, depth = 0, q = null, esc2 = false;
  for (; i < src.length; i++) {
    const c = src[i];
    if (q) { if (esc2) esc2 = false; else if (c === '\\') esc2 = true; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '(' || c === '[' || c === '{') depth++;
    else if (c === ')' || c === ']' || c === '}') depth--;
    else if (c === ';' && depth === 0) return src.slice(m.index, i + 1);
  }
  return null;
}
const stmt = extractStatement(rd('index.html'));
if (!stmt) fail('FD не найден в index.html');
const FD = vm.runInNewContext('(function(){' + stmt + '\nreturn FD;})()', {});
const base0 = FD.length;
const events = [];
const ctx = { FD, console: { log() {} }, setTimeout, CustomEvent: function (t, o) { this.type = t; this.detail = o && o.detail; },
  document: { getElementById: () => null, createElement: () => ({}), head: { appendChild() {} }, dispatchEvent: e => { events.push(e.type); return true; } },
  fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve(data) }) };
ctx.window = ctx;
vm.createContext(ctx);

(async () => {
  vm.runInContext(loaderSrc, ctx);
  await new Promise(r => setTimeout(r, 50));
  if (FD.length !== data.items.length) fail('после загрузчика в FD ' + FD.length + ' записей, в catalog.json ' + data.items.length);
  if (FD.some(x => !x.id)) fail('у части записей нет id');
  if (new Set(FD.map(x => x.id)).size !== FD.length) fail('id в FD не уникальны');
  if (FD.some(x => typeof x.cat !== 'string' && x.kd)) fail('у добавленных записей нет cat');
  if (!events.includes('food-catalog-ready') || !ctx.FoodCatalogMeta) fail('загрузчик не выставил метаданные/событие');
  const withCx = FD.filter(x => x.cx).length, withGrp = FD.filter(x => x.grp).length;
  if (!withCx || !withGrp) fail('нет записей с cx или grp');

  // тест catalogHtml
  const fnStart = modal.indexOf('const CX_IC'), fnEnd = modal.indexOf('/* ----- saving ----- */');
  const code = modal.slice(fnStart, fnEnd);
  const tctx = { FD, window: { FoodCatalogMeta: ctx.FoodCatalogMeta }, favs: [], st: { cat: 'Все', cx: '', grp: '', q: '' },
    norm: t => String(t || '').toLowerCase().replace(/ё/g, 'е'), E: s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    row: f => '<row ' + f.n + '>', allFoods: () => FD,
    catOf: f => { const c = f.cat || f.category || f.t; if (typeof c === 'string' && c.length < 24) return c; if (f.p >= 15) return 'Белок'; if (f.u >= 40) return 'Углеводы'; if (f.f >= 30) return 'Жиры'; if (f.k <= 60) return 'Лёгкое'; return 'Другое'; } };
  vm.createContext(tctx);
  vm.runInContext(code + '\nthis.catalogHtml = catalogHtml;', tctx);
  const total = h => Number(/(\d+) позиций/.exec(h)[1]);
  const h0 = tctx.catalogHtml();
  if (total(h0) !== FD.length) fail('фильтр «Все»: ' + total(h0) + ' вместо ' + FD.length);
  const typ = Object.keys(FD.reduce((m, x) => { m[x.cat] = 1; return m; }, {}));
  const cxByCat = {};
  FD.forEach(x => { if (x.cx) cxByCat[x.cat] = (cxByCat[x.cat] || 0) + 1; });
  const T1 = Object.keys(cxByCat).sort((p, q2) => cxByCat[q2] - cxByCat[p])[0];
  if (!T1) fail('нет ни одного типа блюда с кухней');
  tctx.st.cat = T1;
  const h1 = tctx.catalogHtml();
  if (!(total(h1) > 0) || !/data-act="cx"/.test(h1)) fail('тип «' + T1 + '»: нет позиций или нет ряда кухонь');
  tctx.st.cx = Object.keys(ctx.FoodCatalogMeta.cuisines).find(k => FD.some(x => x.cat === T1 && x.cx === k));
  const h2 = tctx.catalogHtml();
  const expect = FD.filter(x => x.cat === T1 && x.cx === tctx.st.cx).length;
  if (total(h2) !== expect || !expect) fail('«' + T1 + '» + кухня ' + tctx.st.cx + ': ' + total(h2) + ' вместо ' + expect);
  tctx.st.cat = 'Все';
  if (total(tctx.catalogHtml()) !== FD.filter(x => x.cx === tctx.st.cx).length) fail('«Все» + кухня: неверное число позиций');
  tctx.st.cat = 'Продукты'; tctx.st.cx = '';
  const h3 = tctx.catalogHtml();
  if (!/data-act="grp"/.test(h3)) fail('для «Продукты» нет ряда групп');
  tctx.st.cat = 'Избранное';
  const h4 = tctx.catalogHtml();
  if (/data-act="cx"|data-act="grp"/.test(h4)) fail('в «Избранное» не должно быть рядов кухонь и групп');
  console.log('Тесты: записей ' + FD.length + ' (было в index.html ' + base0 + '), с cx ' + withCx + ', с grp ' + withGrp + ', типов ' + typ.length);

  // версии подключений
  let bumped = 0;
  function walk(dir) {
    for (const n of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', '.git', 'tools'].includes(n.name)) continue;
      const p = path.join(dir, n.name);
      if (n.isDirectory()) { walk(p); continue; }
      if (!/\.(js|html)$/.test(n.name)) continue;
      const s0 = fs.readFileSync(p, 'utf8');
      const s1 = s0.replace(/(food-add-modal\.js\?v=|food-add-meals\.js\?v=)(\d+)/g, (m, pre, v) => { bumped++; return pre + (Number(v) + 1); });
      if (s1 !== s0 && n.name !== 'food-add-meals.js' && n.name !== 'food-add-modal.js') fs.writeFileSync(p, s1);
      if (s1 !== s0 && n.name === 'food-add-meals.js') meals = meals.replace(/(food-add-modal\.js\?v=|food-add-meals\.js\?v=)(\d+)/g, (m, pre, v) => pre + (Number(v) + 1));
    }
  }
  walk(root);
  console.log('Обновлено ссылок с версией: ' + bumped);

  wr('food-add-meals.js', meals);
  wr('food-add-modal.js', modal);
  console.log('Записано: food-add-meals.js, food-add-modal.js');
})().catch(e => fail('исключение: ' + e.message));
