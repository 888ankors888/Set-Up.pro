/* Set-Up.pro: разделы и фильтры «Спорт» по спортивной анкете v2. Не меняет sport-hub.js: сужает SportCatalog.categories,
   подмешивает фильтры в SportCatalog.query и дорисовывает панель фильтров, кнопку «＋» и кнопку «Все».
   Окно «Добавить тренировку» закреплено вверху и имеет фиксированную высоту; шапка с заголовком и датой перенесена внутрь прокручиваемой области и уходит вверх,
   а при прокрутке закреплены поиск, ряд «Программы / Упражнения» и шапка с направлениями и мышцами; весь этот блок —
   один непрерывный мягкий тёмно-зелёный градиент с тонкими разделителями.
   Аватар (#av-head) скрыт, пока окно открыто. Панель фильтров свёрнута по умолчанию, открывается кнопкой настроек
   (data-act="catfo" в «Упражнениях», data-ss-gear в «Программах»; состояние фильтров и панель общие). Панель закрывается при прокрутке;
   если при открытой панели нажать на упражнение или программу, панель только сворачивается, само нажатие не выполняется. */
(() => {
'use strict';
if (window.__sportSections) return;
window.__sportSections = true;
const profileSrc = (() => { try { return new URL('sport-profile.js?v=1', document.baseURI).href; } catch (e) { return 'sport-profile.js'; } })();

function start() {
  const C = window.SportCatalog, P = window.SetUpSportProfile;
  if (!C || !P) return;
  const ALL = C.categories.slice();
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const arr = v => Array.isArray(v) ? v : [];
  const emptyFs = () => ({level:[], equipment:[], place:[], format:[]});
  let fs = emptyFs();
  let sections = [];
  let panelOpen = false, eqOpen = false, panelScroll = 0, resetTimer = 0, baseTop = 0, ignoreUntil = 0;
  const GREEN_TOP = [22, 57, 43], GREEN_BOTTOM = [12, 35, 24];
  const GEAR = 'button[data-act="catfo"],button[data-ss-gear]';
  const GEAR_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';

  const old0 = document.getElementById('ss-style'); if (old0) old0.remove();
  const st = document.createElement('style');
  st.id = 'ss-style';
  st.textContent =
    'html.ss-addm-open #av-head{display:none!important}' +
    '#sport-hub .sh-modal.sh-addm{align-items:flex-start!important;padding-top:max(10px,env(safe-area-inset-top))!important}' +
    '#sport-hub .sh-adds{height:min(760px,calc(100dvh - 24px))!important;max-height:none!important}' +
    '#sport-hub .sh-abody{padding-top:0!important}' +
    '#sport-hub .sh-adds .ss-ahead{margin:0 -20px!important;padding:16px 20px 10px!important;border-bottom:1px solid rgba(120,200,150,.16)}' +
    '#sport-hub .ss-pin-search{position:sticky!important;top:0;z-index:8;background:#163a2b;margin:0 -20px;padding:10px 20px 8px;border-bottom:1px solid rgba(120,200,150,.16)}' +
    '#sport-hub .ss-pin-row{position:sticky!important;z-index:7;background:#133425;margin:0 -20px!important;padding:8px 20px 8px!important;border-bottom:1px solid rgba(120,200,150,.16)}' +
    '#sport-hub [data-arest] div[style*="sticky"]:not(.ss-pin-row){background:#0f2b1e!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;padding-top:8px!important;padding-bottom:8px!important;margin-top:0!important;border-bottom:1px solid rgba(120,200,150,.3);box-shadow:0 8px 10px -9px rgba(0,0,0,.7)}' +
    '#sport-hub button[data-act="catfo"],#sport-hub button[data-ss-gear]{background:linear-gradient(145deg,#24425a,#172f42)!important;border-color:rgba(125,170,205,.38)!important;color:#b9d3e6!important;box-shadow:none!important;transition:background .2s,border-color .2s}' +
    '#sport-hub button[data-act="catfo"][data-ss-active="1"],#sport-hub button[data-ss-gear][data-ss-active="1"]{background:linear-gradient(145deg,#33607f,#244a66)!important;border-color:rgba(165,205,232,.6)!important;color:#e6f1f8!important}' +
    '#sport-hub button[data-act="catfo"][data-ss-open="1"],#sport-hub button[data-ss-gear][data-ss-open="1"]{border-color:rgba(190,220,240,.75)!important}' +
    '#sport-hub #ss-filters .sh-lbl{color:#9fbdd2}' +
    '#sport-hub #ss-filters .sh-mu{color:#c4d8e6}' +
    '#sport-hub #ss-filters .sh-chip{background:rgba(255,255,255,.06);border-color:rgba(150,190,220,.25);color:#d5e5f0;box-shadow:none}' +
    '#sport-hub #ss-filters .sh-chip.on{background:#c9deed;border-color:#c9deed;color:#17324a;box-shadow:none}';
  document.head.appendChild(st);

  function labelFor(dir, base) {
    const own = sections.filter(s => s.dir === dir);
    if ((dir === 'games' || dir === 'winter') && own.length === 1) return own[0].label;
    return base;
  }
  function recompute() {
    const a = P.normalize(P.stored());
    sections = P.getSections(a);
    const has = sections.length > 0;
    const keep = has ? ALL.filter(c => sections.some(s => s.dir === c.id)) : ALL;
    C.categories.splice(0, C.categories.length, ...keep.map(c => ({...c, label:labelFor(c.id, c.label)})));
    const f = P.getFilters('strength', a);
    fs = emptyFs();
    if (f) {
      const lv = P.levelOf(a, 'strength');
      fs.level = lv === 'novice' ? ['beginner'] : lv === 'middle' ? ['beginner', 'intermediate'] : [];
      fs.equipment = arr(a.strength_equipment).length ? f.catalog.equipment : [];
      fs.place = f.catalog.place || [];
    }
  }

  const origQuery = C.query;
  C.query = function (id, f) {
    f = Object.assign({}, f || {});
    if (id === 'strength') for (const k of ['equipment', 'level', 'place']) if ((!f[k] || !f[k].length) && fs[k] && fs[k].length) f[k] = fs[k];
    return origQuery.call(C, id, f);
  };

  const repaint = () => { const on = document.querySelector('button[data-act="catset"].on') || document.querySelector('button[data-act="catset"]'); if (on) on.click(); };
  const activeCat = () => {
    const on = document.querySelector('button[data-act="catset"].on');
    if (on) return on.dataset.v;
    return document.querySelector('button[data-ss-gear]') ? 'strength' : null;
  };
  const hasFilters = () => ['level', 'equipment', 'place'].some(k => fs[k].length > 0);

  function chip(label, on, attrs) { return '<button type="button" class="sh-chip' + (on ? ' on' : '') + '" ' + attrs + ' style="flex:none">' + esc(label) + '</button>'; }
  function circle(on) {
    return '<span aria-hidden="true" style="flex:none;width:18px;height:18px;border-radius:50%;box-sizing:border-box;border:2px solid ' + (on ? '#c9deed' : 'rgba(200,220,235,.5)') + ';background:' + (on ? '#c9deed' : 'transparent') + ';box-shadow:' + (on ? 'inset 0 0 0 3px #17324a' : 'none') + '"></span>';
  }
  function equipmentBlock() {
    const n = fs.equipment.length, line = 'rgba(150,190,220,.28)';
    const head = '<button type="button" data-ss-acc aria-expanded="' + eqOpen + '" style="width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border:1px solid ' + line + ';border-radius:12px;background:rgba(255,255,255,.05);color:inherit;font:inherit;text-align:left"><span>' + (n ? 'Выбрано: ' + n : 'Любое') + '</span><span aria-hidden="true">' + (eqOpen ? '▴' : '▾') + '</span></button>';
    const list = eqOpen ? '<div role="group" aria-label="Оборудование" style="margin-top:6px;border:1px solid ' + line + ';border-radius:12px;overflow:hidden;background:rgba(8,24,36,.3)">' + C.filters.equipment.map(o => {
      const on = fs.equipment.includes(o.id);
      return '<button type="button" data-ss-f="equipment" data-ss-v="' + esc(o.id) + '" aria-pressed="' + on + '" style="width:100%;display:flex;align-items:center;gap:10px;padding:10px 12px;border:0;border-bottom:1px solid rgba(150,190,220,.14);background:transparent;color:inherit;font:inherit;text-align:left">' + circle(on) + '<span>' + esc(o.label) + '</span></button>';
    }).join('') + '</div>' : '';
    return '<div class="sh-lbl" style="margin:0 0 4px">Оборудование</div>' + head + list;
  }
  function chipGroup(k, label, opts) {
    return '<div class="sh-lbl" style="margin:10px 0 4px">' + esc(label) + '</div><div class="sh-chips" style="flex-wrap:wrap">' + opts.map(o => chip(o.label, fs[k].includes(o.id), 'data-ss-f="' + k + '" data-ss-v="' + esc(o.id) + '"')).join('') + '</div>';
  }
  const PANEL_STYLE = 'margin:6px 0 0;padding:12px;color:#dbe8f1;background:linear-gradient(145deg,#1f3a4d 0%,#172d3f 55%,#12222f 100%);border:1px solid rgba(125,170,205,.35);border-radius:16px;box-shadow:0 6px 16px -10px rgba(0,0,0,.6)';
  const SCROLL_STYLE = ';max-height:min(46vh,380px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch';
  function filterBar(cat) {
    if (cat === 'strength') {
      if (!panelOpen) return '';
      return '<div id="ss-filters" data-cat="strength" style="' + PANEL_STYLE + SCROLL_STYLE + '">' + equipmentBlock() + chipGroup('level', 'Уровень', C.filters.level) + chipGroup('place', 'Место', C.filters.place) +
        '<div style="margin-top:10px">' + chip('Сбросить фильтры', false, 'data-ss-reset') + '</div></div>';
    }
    const sec = sections.find(s => s.dir === cat);
    const flt = sec && P.getFilters(sec.id);
    if (!flt) return '';
    const picked = flt.groups.map(g => g.options.filter(o => g.selected.includes(o.id)).map(o => o.label)).flat();
    return '<div id="ss-filters" data-cat="' + esc(cat) + '" style="' + PANEL_STYLE + '"><p class="sh-mu" style="margin:0">Ваши ответы в анкете' + (picked.length ? ': ' + esc(picked.join(' · ')) : '') + '. Каталог упражнений этого направления пополняется — пока можно добавить своё упражнение через поиск.</p></div>';
  }
  function anchor() {
    const btn = document.querySelector(GEAR);
    if (btn && btn.parentElement) return btn.parentElement;
    const first = document.querySelector('button[data-act="catset"]');
    return first ? first.parentElement : null;
  }
  function syncButton() {
    document.querySelectorAll(GEAR).forEach(btn => {
      btn.dataset.ssActive = hasFilters() ? '1' : '0';
      btn.dataset.ssOpen = panelOpen ? '1' : '0';
      btn.setAttribute('aria-expanded', String(panelOpen));
    });
  }
  function renderPanel() {
    const cat = activeCat(), old = document.getElementById('ss-filters'), at = anchor();
    if (old) { panelScroll = old.scrollTop; old.remove(); }
    ignoreUntil = Date.now() + 500;
    if (!at || !cat) return;
    const html = filterBar(cat);
    if (html) {
      at.insertAdjacentHTML('afterend', html);
      const fresh = document.getElementById('ss-filters');
      if (fresh && panelScroll) fresh.scrollTop = panelScroll;
    }
    const ab = document.querySelector('.sh-abody'); baseTop = ab ? ab.scrollTop : 0;
    syncButton();
    pinLayout();
  }
  function closePanel() {
    if (!panelOpen) return;
    panelOpen = false; eqOpen = false; panelScroll = 0;
    renderPanel();
  }
  function ensureAll() {
    const gear = document.querySelector('button[data-act="catfo"]');
    const rowEl = gear && gear.nextElementSibling;
    if (!rowEl || rowEl.querySelector('[data-ss-all]')) return;
    const picked = [...rowEl.querySelectorAll('button[data-act="catg"]')].some(b => /color:\s*#000/.test(b.getAttribute('style') || ''));
    rowEl.insertAdjacentHTML('afterbegin', '<button type="button" class="sh-chip' + (picked ? '' : ' on') + '" data-act="catg" data-v="all" data-ss-all style="flex:none">Все</button>');
  }
  function decorateProgs() {
    const pg = document.querySelector('button[data-act="pgm"]');
    if (!pg) return false;
    const row = pg.parentElement;
    if (!row) return false;
    if (row.parentElement && row.parentElement.hasAttribute('data-ss-pwrap')) return true;
    const head = row.parentElement;
    if (!head || head.querySelector('[data-ss-ptabs]') || head.querySelector('[data-ss-gear]')) return true;
    row.style.flexWrap = 'nowrap'; row.style.overflowX = 'auto'; row.style.margin = '0'; row.style.flex = '1'; row.style.minWidth = '0';
    row.insertAdjacentHTML('beforebegin', '<div class="sh-chips" data-ss-ptabs style="margin-bottom:6px;flex-wrap:nowrap;overflow-x:auto">' + C.categories.map(c => chip(c.label, c.id === 'strength', 'data-ss-ptab="' + esc(c.id) + '"')).join('') + chip('＋', false, 'data-ss-add aria-label="Добавить направление" title="Добавить направление"') + '</div>');
    const wrap = document.createElement('div');
    wrap.setAttribute('data-ss-pwrap', '');
    wrap.style.cssText = 'display:flex;align-items:stretch;gap:6px';
    row.parentNode.insertBefore(wrap, row);
    wrap.insertAdjacentHTML('beforeend', '<button type="button" class="sh-chip" data-ss-gear title="Фильтры" aria-label="Фильтры" style="flex:none;align-self:stretch;display:inline-flex;align-items:center;justify-content:center;padding:0 9px;line-height:0">' + GEAR_ICON + '</button>');
    wrap.appendChild(row);
    syncButton();
    return true;
  }
  const mix = t => 'rgb(' + GREEN_TOP.map((v, i) => Math.round(v + (GREEN_BOTTOM[i] - v) * t)).join(',') + ')';
  function pinLayout() {
    const sheet = document.querySelector('.sh-adds');
    const body = sheet && sheet.querySelector('.sh-abody');
    if (!body) return;
    const ahead = sheet.querySelector('.sh-ahead');
    if (ahead && ahead.parentElement !== body) { body.insertBefore(ahead, body.firstChild); ahead.classList.add('ss-ahead'); }
    const inp = body.querySelector('input[data-aq]'), sw = inp && inp.parentElement;
    if (sw && !sw.classList.contains('ss-pin-search')) sw.classList.add('ss-pin-search');
    const h1 = sw ? sw.offsetHeight : 0;
    const rest = body.querySelector('[data-arest]');
    const row = rest && rest.firstElementChild;
    let h2 = 0;
    const pinned = [];
    const head = body.firstElementChild;
    if (head && head.classList.contains('ss-ahead')) pinned.push(head);
    if (sw) pinned.push(sw);
    if (row && row.classList.contains('sh-row')) {
      row.classList.add('ss-pin-row');
      row.style.setProperty('top', h1 + 'px', 'important');
      h2 = row.offsetHeight;
      pinned.push(row);
    }
    const so = rest && rest.querySelector('div[style*="sticky"]:not(.ss-pin-row)');
    if (so) { so.style.setProperty('top', (h1 + h2) + 'px', 'important'); pinned.push(so); }
    const total = pinned.reduce((a, el) => a + el.offsetHeight, 0) || 1;
    let y = 0;
    pinned.forEach(el => {
      const h = el.offsetHeight;
      el.style.setProperty('background', 'linear-gradient(180deg,' + mix(y / total) + ',' + mix((y + h) / total) + ')', 'important');
      y += h;
    });
  }
  function decorate() {
    document.documentElement.classList.toggle('ss-addm-open', !!document.querySelector('.sh-modal.sh-addm'));
    const progs = decorateProgs();
    ensureAll();
    pinLayout();
    if (progs) {
      clearTimeout(resetTimer);
      if (!document.getElementById('ss-filters')) renderPanel(); else syncButton();
      return;
    }
    const chips = [...document.querySelectorAll('button[data-act="catset"]')];
    if (!chips.length) {
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => { if (!document.querySelector('button[data-act="catset"]') && !document.querySelector('button[data-ss-gear]')) { panelOpen = false; eqOpen = false; panelScroll = 0; } }, 800);
      return;
    }
    clearTimeout(resetTimer);
    if (!chips.some(c => c.classList.contains('on'))) { chips[0].click(); return; }
    const bar = chips[0].parentElement;
    if (bar && !bar.querySelector('[data-ss-add]')) bar.insertAdjacentHTML('beforeend', chip('＋', false, 'data-ss-add aria-label="Добавить направление" title="Добавить направление"'));
    const old = document.getElementById('ss-filters'), cat = activeCat();
    if (old && old.dataset.cat !== cat) old.remove();
    if (!document.getElementById('ss-filters')) renderPanel(); else { syncButton(); }
  }
  let timer = 0;
  const mo = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(() => { mo.disconnect(); try { decorate(); } finally { mo.observe(document.body, {childList:true, subtree:true}); } }, 60); });

  function openAdd() {
    const left = P.addable();
    if (!left.length) { try { toast('Все направления уже добавлены'); } catch (e) {} return; }
    let d = document.getElementById('ss-add-dialog');
    if (d) d.remove();
    d = document.createElement('dialog'); d.id = 'ss-add-dialog';
    d.style.cssText = 'max-width:420px;width:92vw;border-radius:18px;padding:18px';
    d.innerHTML = '<form method="dialog"><h3 style="margin:0 0 10px">Добавить направление</h3><label>Направление<select id="ss-dir" style="width:100%">' + left.map(x => '<option value="' + x.id + '">' + esc(x.icon + ' ' + x.label) + '</option>').join('') + '</select></label><label style="display:block;margin-top:10px">Ваш уровень<select id="ss-lvl" style="width:100%"><option value="novice">Новичок</option><option value="middle">Средний</option><option value="advanced">Продвинутый</option></select></label><p class="sh-mu" style="margin:10px 0">Остальные уточнения ИИ подберёт сам. Их можно задать в «Мои цели → Спорт».</p><div style="display:flex;gap:8px"><button type="button" class="sh-btn ghost" data-ss-cancel style="flex:1">Отмена</button><button type="button" class="sh-btn" data-ss-ok style="flex:1">Добавить</button></div></form>';
    document.body.appendChild(d);
    d.querySelector('[data-ss-cancel]').onclick = () => d.close();
    d.querySelector('[data-ss-ok]').onclick = () => {
      try {
        const id = d.querySelector('#ss-dir').value, lv = d.querySelector('#ss-lvl').value;
        P.addDirection(id, lv);
        const pk = P.SPEC[id].fields.find(f => f.primary);
        if (pk) { const a = {...P.stored()}; if (!arr(a[id + '_' + pk.k]).length) { a[id + '_' + pk.k] = ['unknown']; P.persist(a); } }
        d.close(); recompute(); repaint();
      } catch (e) { try { toast(e.message || 'Не удалось добавить'); } catch (x) {} }
    };
    d.showModal();
  }

  const inPinned = el => !!(el.closest('#ss-filters') || el.closest('div[style*="sticky"]') || el.closest('.ss-pin-search') || el.closest('.ss-pin-row') || el.closest('.ss-ahead'));
  document.addEventListener('click', ev => {
    const tg = ev.target;
    if (panelOpen && tg && tg.closest && tg.closest('.sh-abody') && !inPinned(tg)) {
      ev.preventDefault(); ev.stopPropagation();
      closePanel();
      return;
    }
    const t = tg.closest && tg.closest('[data-ss-f],[data-ss-add],[data-ss-reset],[data-ss-acc],[data-ss-ptab],[data-ss-gear],[data-act="catfo"]');
    if (!t) return;
    ev.preventDefault(); ev.stopPropagation();
    if (t.hasAttribute('data-ss-add')) return openAdd();
    if (t.hasAttribute('data-ss-ptab')) { if (t.dataset.ssPtab !== 'strength') { try { toast('Программы для этого направления появятся позже'); } catch (e) {} } return; }
    if (t.dataset.act === 'catfo' || t.hasAttribute('data-ss-gear')) { panelOpen = !panelOpen; if (!panelOpen) { eqOpen = false; panelScroll = 0; } return renderPanel(); }
    if (t.hasAttribute('data-ss-acc')) { eqOpen = !eqOpen; return renderPanel(); }
    if (t.hasAttribute('data-ss-reset')) { fs = emptyFs(); repaint(); return renderPanel(); }
    const k = t.dataset.ssF, v = t.dataset.ssV, i = fs[k].indexOf(v);
    if (i < 0) fs[k].push(v); else fs[k].splice(i, 1);
    const box = document.getElementById('ss-filters'); if (box) panelScroll = box.scrollTop;
    repaint();
    renderPanel();
  }, true);
  document.addEventListener('click', () => { try { decorate(); } catch (e) {} });
  document.addEventListener('scroll', ev => {
    if (!panelOpen || Date.now() < ignoreUntil) return;
    const el = ev.target;
    if (!el || !el.classList || !el.classList.contains('sh-abody')) return;
    if (Math.abs(el.scrollTop - baseTop) > 12) closePanel();
  }, true);
  window.addEventListener('sportprofile:changed', () => { recompute(); });
  window.addEventListener('resize', () => { try { pinLayout(); } catch (e) {} });

  recompute();
  mo.observe(document.body, {childList:true, subtree:true});
}
function boot() {
  if (window.SetUpSportProfile && window.SportCatalog) return start();
  const waitCatalog = () => { if (window.SportCatalog) start(); else setTimeout(waitCatalog, 200); };
  if (window.SetUpSportProfile) return waitCatalog();
  const s = document.createElement('script'); s.src = profileSrc; s.onload = waitCatalog; document.head.appendChild(s);
}
boot();
})();
