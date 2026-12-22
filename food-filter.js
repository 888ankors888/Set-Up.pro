/* Фильтр каталога: иконка слева в строке категорий (вместо «Все») открывает окно по центру с размытым фоном. Группы и подгруппы продуктов (2-й и 3-й порядок) и кухни показываются вертикальным списком; строки групп/кухонь под основными категориями скрыты, счётчики и иконки в названиях категорий убраны, строка категорий в два ряда со свайпом. Логика фильтрации остаётся в food-categories-ui.js и food-add-modal.js: окно только нажимает их скрытые чипы. */
(() => {
'use strict';
if (window.__foodFilter) return;
window.__foodFilter = true;
const GR = [['🥦', 'Овощи и фрукты'], ['🥛', 'Молочные продукты и яйца'], ['🥩', 'Мясо и птица'], ['🌭', 'Колбасы и деликатесы'], ['🐟', 'Рыба и морепродукты'], ['🍞', 'Хлеб и выпечка'], ['🌾', 'Бакалея'], ['🍫', 'Сладости'], ['🥨', 'Снеки'], ['🧊', 'Заморозка'], ['🍱', 'Готовая еда'], ['☕', 'Чай, кофе, какао'], ['🥤', 'Вода и напитки'], ['🍷', 'Алкоголь'], ['🥗', 'Здоровое питание'], ['🍼', 'Детское питание']];
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16"/><path d="M7 12h10"/><path d="M10 18h4"/></svg>';
let counts = {};
let dlg = null;

const css = document.createElement('style');
css.id = 'food-filter-style';
css.textContent = `
#food-add-dialog .fam-in>.fam-cats~.fam-cats{display:none!important}
#food-add-dialog .fam-in>.fam-cats .fam-chip::after{content:none!important;display:none!important}
#food-add-dialog .fam-in>.fam-cats:not(.fs-row){display:grid!important;grid-auto-flow:column;grid-template-rows:repeat(2,auto);grid-auto-columns:max-content;gap:6px!important;align-items:stretch;padding:4px 14px 8px!important}
#food-add-dialog .fam-in>.fam-cats:not(.fs-row) .fam-chip{min-height:30px!important;padding:0 10px!important;font-size:11.5px!important;border-radius:11px!important;gap:0!important}
#food-add-dialog .fam-in>.fam-cats:not(.fs-row) .fam-chip::before{content:none!important;display:none!important}
#food-add-dialog .fam-cats .ff-btn{order:-1;position:relative;flex:none;width:42px;min-height:38px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:linear-gradient(160deg,#143a30,#0e261f)!important;border:1px solid rgba(178,232,207,.2)!important;color:#c6f85c;box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 6px 14px -8px rgba(0,0,0,.6);transition:transform .16s,border-color .16s}
#food-add-dialog .fam-in>.fam-cats:not(.fs-row) .ff-btn{grid-row:1/span 2;width:36px;min-height:0!important;align-self:stretch;border-radius:11px}
#food-add-dialog .fam-cats .ff-btn:active{transform:scale(.93)}
#food-add-dialog .fam-cats .ff-btn.on{border-color:#c6f85c!important;box-shadow:0 0 0 2px rgba(198,248,92,.18)}
#food-add-dialog .ff-n{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#c6f85c;color:#0a1914;font-size:10px;font-weight:800;line-height:18px;text-align:center;pointer-events:none}
#food-add-dialog .ff-n[hidden]{display:none}
#food-filter-dialog{--ink:#0a1914;--lime:#c6f85c;--tx:#eef7f2;--mu:#98b5aa;--line:rgba(178,232,207,.16);width:min(380px,calc(100vw - 28px));max-height:min(580px,82dvh);margin:auto;padding:0;overflow:hidden;color:var(--tx);border:1px solid var(--line);border-radius:26px;background:linear-gradient(180deg,#0b1f1a 0%,#081713 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 28px 70px -12px rgba(0,0,0,.88),0 0 36px -12px rgba(198,248,92,.22);font:14px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:0}
#food-filter-dialog[open]{display:flex;flex-direction:column;animation:ffIn .26s cubic-bezier(.22,1.15,.36,1)}
@keyframes ffIn{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:none}}
#food-filter-dialog::backdrop{background:radial-gradient(circle at 50% 40%,rgba(6,18,14,.5),rgba(2,9,7,.8));backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
#food-filter-dialog *{box-sizing:border-box}
#food-filter-dialog button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0;text-align:left;-webkit-tap-highlight-color:transparent}
.ff-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 16px 10px 20px;flex:none}
.ff-eyebrow{font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--lime)}
.ff-title{margin:2px 0 0;font-size:19px;font-weight:800;letter-spacing:-.02em}
#food-filter-dialog .ff-x{width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:#112d25;color:var(--mu);display:flex;align-items:center;justify-content:center;text-align:center}
.ff-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:4px 16px 12px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.ff-body::-webkit-scrollbar{width:5px}.ff-body::-webkit-scrollbar-thumb{background:rgba(198,248,92,.24);border-radius:999px}
.ff-sec{margin:10px 4px 6px;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--mu)}
#food-filter-dialog .ff-g,#food-filter-dialog .ff-c1{width:100%;min-height:48px;display:flex;align-items:center;gap:10px;padding:0 12px;margin-bottom:6px;border-radius:14px;background:#112d25;border:1px solid var(--line);transition:border-color .16s,background .16s}
#food-filter-dialog .ff-g.on,#food-filter-dialog .ff-c1.on{border-color:var(--lime);background:linear-gradient(145deg,rgba(198,248,92,.16),#112d25 80%)}
.ff-ic{font-size:18px;line-height:1;flex:none}
.ff-t{flex:1;min-width:0;font-size:13.5px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ff-c{flex:none;min-width:24px;height:20px;padding:0 7px;border-radius:999px;background:rgba(198,248,92,.14);color:var(--lime);font-size:11px;font-weight:800;line-height:20px;text-align:center}
.ff-ch{flex:none;color:var(--mu);font-size:12px}
.ff-subs{margin:-2px 0 8px 14px;padding-left:10px;border-left:2px solid rgba(96,176,255,.35)}
#food-filter-dialog .ff-s{width:100%;min-height:42px;display:flex;align-items:center;gap:10px;padding:0 10px;margin-bottom:4px;border-radius:12px;background:rgba(23,80,127,.22);border:1px solid rgba(96,176,255,.22);color:#d7ecff}
#food-filter-dialog .ff-s.on{background:linear-gradient(160deg,#6cbcff,#2f8ae6);border-color:#8fceff;color:#06182a}
#food-filter-dialog .ff-s .ff-c{background:rgba(120,190,255,.18);color:#9fd2ff}
#food-filter-dialog .ff-s.on .ff-c{background:rgba(6,24,42,.2);color:#06182a}
.ff-box{width:18px;height:18px;flex:none;border-radius:6px;border:1.5px solid rgba(159,210,255,.6);position:relative}
.ff-s.on .ff-box{background:#06182a;border-color:#06182a}
.ff-s.on .ff-box::after{content:'';position:absolute;left:5px;top:1.5px;width:5px;height:10px;border:solid #8fceff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.ff-empty{padding:26px 14px;text-align:center;color:var(--mu);font-size:13px;border:1px dashed var(--line);border-radius:16px;margin-top:8px}
.ff-foot{display:flex;gap:10px;padding:12px 16px 16px;flex:none;border-top:1px solid rgba(178,232,207,.1);background:linear-gradient(180deg,rgba(8,23,19,.2),#081713 40%)}
#food-filter-dialog .ff-reset{min-height:46px;padding:0 16px;border-radius:14px;background:#112d25;border:1px solid var(--line);font-weight:700;font-size:13px;text-align:center}
#food-filter-dialog .ff-show{flex:1;min-height:46px;border-radius:14px;background:var(--lime);color:var(--ink);font-weight:800;font-size:14px;text-align:center;box-shadow:0 8px 22px -6px rgba(198,248,92,.5)}
@media(prefers-reduced-motion:reduce){#food-filter-dialog[open]{animation:none}}
`;
document.head.appendChild(css);

const mainDlg = () => document.getElementById('food-add-dialog');
const fsRow = () => { const d = mainDlg(); return d ? d.querySelector('.fam-cats.fs-row') : null; };
const fsChips = () => { const r = fsRow(); return r ? Array.from(r.querySelectorAll('.fs-chip')) : []; };
const cxChips = act => { const d = mainDlg(); return d ? Array.from(d.querySelectorAll('.fam-in .fam-chip[data-act="' + act + '"]')) : []; };
const frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 40))));
function activeCat() {
  const d = mainDlg(), on = d && d.querySelector('.fam-in > .fam-cats .fam-chip.on');
  return on ? on.textContent.trim() : '';
}
function total() {
  const d = mainDlg(), l = d && d.querySelector('.fam-in .fam-label'), m = l && /\d+/.exec(l.textContent);
  return m ? m[0] : '';
}
function cacheCounts() {
  const ch = fsChips(), grp = ch.filter(b => b.classList.contains('fs-grp'));
  if (grp.length > 1 && !ch.some(b => b.classList.contains('fs-sub')) && !grp.some(b => b.classList.contains('on'))) {
    counts = {};
    grp.forEach(b => { counts[b.dataset.fsG] = Number(b.dataset.n) || 0; });
  }
}
function activeN() {
  if (fsRow()) {
    const ch = fsChips();
    return (ch.some(b => b.classList.contains('fs-grp') && b.classList.contains('on')) ? 1 : 0) + (ch.some(b => b.classList.contains('fs-sub') && b.classList.contains('on')) ? 1 : 0);
  }
  return cxChips('cx').filter(b => b.classList.contains('on') && b.dataset.v).length + cxChips('grp').filter(b => b.classList.contains('on') && b.dataset.v).length;
}
function mount() {
  const d = mainDlg();
  if (!d) return;
  cacheCounts();
  const bar = d.querySelector('.fam-in > .fam-cats');
  if (!bar) return;
  bar.querySelectorAll('.fam-chip').forEach(ch => {
    if (ch.textContent.trim() === '\u0412\u0441\u0435' && !ch.hasAttribute('data-hide')) ch.setAttribute('data-hide', '1');
  });
  let btn = bar.querySelector('.ff-btn');
  if (!btn) {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ff-btn';
    btn.setAttribute('aria-label', '\u0424\u0438\u043b\u044c\u0442\u0440');
    btn.title = '\u0424\u0438\u043b\u044c\u0442\u0440';
    btn.innerHTML = ICON + '<span class="ff-n" hidden></span>';
    bar.insertBefore(btn, bar.firstChild);
  }
  const n = activeN(), badge = btn.querySelector('.ff-n');
  btn.classList.toggle('on', n > 0);
  const txt = n > 0 ? String(n) : '';
  if (badge.textContent !== txt) badge.textContent = txt;
  badge.hidden = n === 0;
}
let raf = 0;
const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { mount(); } catch (e) {} }); };
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
schedule();

function ensure() {
  if (dlg && dlg.isConnected) return dlg;
  dlg = document.createElement('dialog');
  dlg.id = 'food-filter-dialog';
  dlg.setAttribute('aria-label', 'Фильтр каталога');
  dlg.innerHTML = '<div class="ff-head"><div><div class="ff-eyebrow">FOOD.PRO</div><h2 class="ff-title" id="ff-title">Фильтр</h2></div>' +
    '<button type="button" class="ff-x" data-ff="close" aria-label="Закрыть"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>' +
    '<div class="ff-body" id="ff-body"></div>' +
    '<div class="ff-foot"><button type="button" class="ff-reset" data-ff="reset">Сбросить</button><button type="button" class="ff-show" id="ff-show" data-ff="close">Показать</button></div>';
  document.body.appendChild(dlg);
  dlg.addEventListener('click', onClick);
  dlg.addEventListener('close', schedule);
  return dlg;
}
const $ = id => document.getElementById(id);

function render() {
  if (!dlg || !dlg.open) return;
  const cat = activeCat();
  $('ff-title').textContent = 'Фильтр' + (cat && cat !== 'Все' ? ' · ' + cat : '');
  let html = '';
  if (fsRow()) {
    const ch = fsChips();
    const selChip = ch.find(b => b.classList.contains('fs-grp') && b.classList.contains('on'));
    const sel = selChip ? Number(selChip.dataset.fsG) : -1;
    const subs = ch.filter(b => b.classList.contains('fs-sub'));
    const has = Object.keys(counts).length > 0;
    html += '<div class="ff-sec">Группа продуктов</div>';
    GR.forEach((g, i) => {
      const n = counts[i], open = i === sel;
      if (has && !n && !open) return;
      html += '<button type="button" class="ff-g' + (open ? ' on' : '') + '" data-ff="grp" data-i="' + i + '"><span class="ff-ic">' + g[0] + '</span><span class="ff-t">' + E(g[1]) + '</span>' + (n ? '<span class="ff-c">' + n + '</span>' : '') + '<span class="ff-ch">' + (open ? '▴' : '▾') + '</span></button>';
      if (open && subs.length) {
        html += '<div class="ff-subs">' + subs.map(b => '<button type="button" class="ff-s' + (b.classList.contains('on') ? ' on' : '') + '" data-ff="sub" data-s="' + E(b.dataset.fsS) + '"><span class="ff-box"></span><span class="ff-t">' + E(b.textContent) + '</span>' + (b.dataset.n ? '<span class="ff-c">' + E(b.dataset.n) + '</span>' : '') + '</button>').join('') + '</div>';
      }
    });
  } else {
    [['cx', 'Кухня'], ['grp', 'Группа']].forEach(([act, title]) => {
      const list = cxChips(act).filter(b => b.dataset.v);
      if (!list.length) return;
      html += '<div class="ff-sec">' + title + '</div>' + list.map(b => '<button type="button" class="ff-c1' + (b.classList.contains('on') ? ' on' : '') + '" data-ff="c-' + act + '" data-v="' + E(b.dataset.v) + '"><span class="ff-ic">' + E(b.getAttribute('data-ic') || '') + '</span><span class="ff-t">' + E(b.textContent) + '</span>' + (b.dataset.n ? '<span class="ff-c">' + E(b.dataset.n) + '</span>' : '') + '</button>').join('');
    });
  }
  const body = $('ff-body'), top = body.scrollTop;
  body.innerHTML = html || '<div class="ff-empty">Для этой категории дополнительных фильтров нет.</div>';
  body.scrollTop = top;
  $('ff-show').textContent = 'Показать' + (total() ? ' ' + total() : '');
}

async function pickGroup(i) {
  const cur = fsChips().find(b => b.classList.contains('fs-grp') && b.classList.contains('on'));
  if (cur && Number(cur.dataset.fsG) === i) { cur.click(); await frames(); render(); return; }
  if (cur) { cur.click(); await frames(); }
  const t = fsChips().find(b => b.classList.contains('fs-grp') && Number(b.dataset.fsG) === i);
  if (t) { t.click(); await frames(); }
  render();
}
async function pickSub(s) {
  const t = fsChips().find(b => b.classList.contains('fs-sub') && b.dataset.fsS === s);
  if (t) { t.click(); await frames(); }
  render();
}
async function pickChip(act, v) {
  const list = cxChips(act), t = list.find(b => b.dataset.v === v);
  if (!t) return;
  if (t.classList.contains('on')) { const all = list.find(b => !b.dataset.v); if (all) all.click(); } else t.click();
  await frames();
  render();
}
async function reset() {
  if (fsRow()) { const all = fsChips().find(b => b.classList.contains('fs-all')); if (all) all.click(); }
  ['cx', 'grp'].forEach(act => { const a = cxChips(act).find(b => !b.dataset.v); if (a) a.click(); });
  const d = mainDlg(), allCat = d && d.querySelector('.fam-in > .fam-cats .fam-chip[data-cat="\u0412\u0441\u0435"]');
  if (allCat && !allCat.classList.contains('on')) allCat.click();
  await frames();
  render();
}
function onClick(e) {
  if (e.target === dlg) { dlg.close(); return; }
  const el = e.target.closest('[data-ff]');
  if (!el) return;
  const a = el.dataset.ff;
  if (a === 'close') dlg.close();
  else if (a === 'reset') reset();
  else if (a === 'grp') pickGroup(Number(el.dataset.i));
  else if (a === 'sub') pickSub(el.dataset.s);
  else if (a === 'c-cx') pickChip('cx', el.dataset.v);
  else if (a === 'c-grp') pickChip('grp', el.dataset.v);
}
function open() {
  ensure();
  if (!dlg.open) dlg.showModal();
  render();
}
document.addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('.ff-btn') : null;
  if (!b) return;
  e.preventDefault();
  open();
}, true);
})();
