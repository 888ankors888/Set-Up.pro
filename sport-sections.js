/* Set-Up.pro: разделы и фильтры «Спорт» по спортивной анкете v2. Не меняет sport-hub.js: сужает SportCatalog.categories,
   подмешивает фильтры в SportCatalog.query и дорисовывает панель фильтров и кнопку «＋».
   Панель фильтров свёрнута по умолчанию и открывается кнопкой настроек (data-act="catfo"); «Оборудование» — выпадающий список с кружками.
   Оформление: шапка меню #0c2015 без зазора под датой, панель и кнопка настроек — синие. */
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
  let panelOpen = false, eqOpen = false, panelScroll = 0, resetTimer = 0;

  if (!document.getElementById('ss-style')) {
    const st = document.createElement('style');
    st.id = 'ss-style';
    st.textContent =
      '#sport-hub .sh-abody{padding-top:0!important}' +
      '#sport-hub .sh-adds .sh-ahead{padding-bottom:0!important}' +
      '#sport-hub .sh-abody>div[style*="sticky"]{background:#0c2015!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;padding-top:10px!important;margin-top:0!important}' +
      '#sport-hub button[data-act="catfo"]{background:linear-gradient(145deg,#1e4fc4,#0f2a6b)!important;border-color:rgba(147,197,253,.6)!important;color:#dbeafe!important;transition:box-shadow .2s,background .2s}' +
      '#sport-hub button[data-act="catfo"][data-ss-active="1"]{background:linear-gradient(145deg,#3b82f6,#1d4ed8)!important;border-color:#bfdbfe!important;color:#fff!important;box-shadow:0 0 14px -2px rgba(59,130,246,.85)}' +
      '#sport-hub button[data-act="catfo"][data-ss-open="1"]{box-shadow:0 0 0 2px rgba(147,197,253,.55)}' +
      '#sport-hub #ss-filters .sh-lbl{color:#bfdbfe}' +
      '#sport-hub #ss-filters .sh-mu{color:#dbeafe}' +
      '#sport-hub #ss-filters .sh-chip{background:rgba(255,255,255,.1);border-color:rgba(191,219,254,.38);color:#eff6ff;box-shadow:none}' +
      '#sport-hub #ss-filters .sh-chip.on{background:#fff;border-color:#fff;color:#1e3a8a;box-shadow:0 0 12px -2px rgba(255,255,255,.55)}';
    document.head.appendChild(st);
  }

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
  const activeCat = () => { const on = document.querySelector('button[data-act="catset"].on'); return on ? on.dataset.v : null; };
  const hasFilters = () => ['level', 'equipment', 'place'].some(k => fs[k].length > 0);

  function chip(label, on, attrs) { return '<button type="button" class="sh-chip' + (on ? ' on' : '') + '" ' + attrs + ' style="flex:none">' + esc(label) + '</button>'; }
  function circle(on) {
    return '<span aria-hidden="true" style="flex:none;width:18px;height:18px;border-radius:50%;box-sizing:border-box;border:2px solid ' + (on ? '#fff' : 'rgba(255,255,255,.6)') + ';background:' + (on ? '#fff' : 'transparent') + ';box-shadow:' + (on ? 'inset 0 0 0 3px #1e3a8a' : 'none') + '"></span>';
  }
  function equipmentBlock() {
    const n = fs.equipment.length, line = 'rgba(191,219,254,.4)';
    const head = '<button type="button" data-ss-acc aria-expanded="' + eqOpen + '" style="width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border:1px solid ' + line + ';border-radius:12px;background:rgba(255,255,255,.08);color:inherit;font:inherit;text-align:left"><span>' + (n ? 'Выбрано: ' + n : 'Любое') + '</span><span aria-hidden="true">' + (eqOpen ? '▴' : '▾') + '</span></button>';
    const list = eqOpen ? '<div role="group" aria-label="Оборудование" style="margin-top:6px;border:1px solid ' + line + ';border-radius:12px;overflow:hidden;background:rgba(8,20,60,.35)">' + C.filters.equipment.map(o => {
      const on = fs.equipment.includes(o.id);
      return '<button type="button" data-ss-f="equipment" data-ss-v="' + esc(o.id) + '" aria-pressed="' + on + '" style="width:100%;display:flex;align-items:center;gap:10px;padding:10px 12px;border:0;border-bottom:1px solid rgba(191,219,254,.15);background:transparent;color:inherit;font:inherit;text-align:left">' + circle(on) + '<span>' + esc(o.label) + '</span></button>';
    }).join('') + '</div>' : '';
    return '<div class="sh-lbl" style="margin:0 0 4px">Оборудование</div>' + head + list;
  }
  function chipGroup(k, label, opts) {
    return '<div class="sh-lbl" style="margin:10px 0 4px">' + esc(label) + '</div><div class="sh-chips" style="flex-wrap:wrap">' + opts.map(o => chip(o.label, fs[k].includes(o.id), 'data-ss-f="' + k + '" data-ss-v="' + esc(o.id) + '"')).join('') + '</div>';
  }
  const PANEL_STYLE = 'margin:6px 0 8px;padding:12px;color:#eff6ff;background:linear-gradient(145deg,#1d4ed8 0%,#1e3a8a 55%,#172554 100%);border:1px solid rgba(147,197,253,.6);border-radius:16px;box-shadow:0 10px 24px -12px rgba(37,99,235,.8),inset 0 1px 0 rgba(255,255,255,.2)';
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
    const btn = document.querySelector('button[data-act="catfo"]');
    if (btn && btn.parentElement) return btn.parentElement;
    const first = document.querySelector('button[data-act="catset"]');
    return first ? first.parentElement : null;
  }
  function syncButton() {
    const btn = document.querySelector('button[data-act="catfo"]');
    if (!btn) return;
    btn.dataset.ssActive = hasFilters() ? '1' : '0';
    btn.dataset.ssOpen = panelOpen ? '1' : '0';
    btn.setAttribute('aria-expanded', String(panelOpen));
  }
  function renderPanel() {
    const cat = activeCat(), old = document.getElementById('ss-filters'), at = anchor();
    if (old) { panelScroll = old.scrollTop; old.remove(); }
    if (!at || !cat) return;
    const html = filterBar(cat);
    if (html) {
      at.insertAdjacentHTML('afterend', html);
      const fresh = document.getElementById('ss-filters');
      if (fresh && panelScroll) fresh.scrollTop = panelScroll;
    }
    syncButton();
  }
  function decorate() {
    const chips = [...document.querySelectorAll('button[data-act="catset"]')];
    if (!chips.length) {
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => { if (!document.querySelector('button[data-act="catset"]')) { panelOpen = false; eqOpen = false; panelScroll = 0; } }, 800);
      return;
    }
    clearTimeout(resetTimer);
    if (!chips.some(c => c.classList.contains('on'))) { chips[0].click(); return; }
    const bar = chips[0].parentElement;
    if (bar && !bar.querySelector('[data-ss-add]')) bar.insertAdjacentHTML('beforeend', chip('＋', false, 'data-ss-add aria-label="Добавить направление" title="Добавить направление"'));
    const old = document.getElementById('ss-filters'), cat = activeCat();
    if (old && old.dataset.cat !== cat) old.remove();
    if (!document.getElementById('ss-filters')) renderPanel(); else syncButton();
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

  document.addEventListener('click', ev => {
    const t = ev.target.closest && ev.target.closest('[data-ss-f],[data-ss-add],[data-ss-reset],[data-ss-acc],[data-act="catfo"]');
    if (!t) return;
    ev.preventDefault(); ev.stopPropagation();
    if (t.hasAttribute('data-ss-add')) return openAdd();
    if (t.dataset.act === 'catfo') { panelOpen = !panelOpen; if (!panelOpen) { eqOpen = false; panelScroll = 0; } return renderPanel(); }
    if (t.hasAttribute('data-ss-acc')) { eqOpen = !eqOpen; return renderPanel(); }
    if (t.hasAttribute('data-ss-reset')) { fs = emptyFs(); repaint(); return renderPanel(); }
    const k = t.dataset.ssF, v = t.dataset.ssV, i = fs[k].indexOf(v);
    if (i < 0) fs[k].push(v); else fs[k].splice(i, 1);
    const box = document.getElementById('ss-filters'); if (box) panelScroll = box.scrollTop;
    repaint();
    renderPanel();
  }, true);
  window.addEventListener('sportprofile:changed', () => { recompute(); });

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
