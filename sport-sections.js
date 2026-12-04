/* Set-Up.pro: разделы и фильтры «Спорт» по спортивной анкете v2. Не меняет sport-hub.js: сужает SportCatalog.categories,
   подмешивает фильтры в SportCatalog.query и дорисовывает панель фильтров и кнопку «＋». */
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
  let fs = {level:[], equipment:[], place:[], format:[]};
  let sections = [];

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
    fs = {level:[], equipment:[], place:[], format:[]};
    if (f) {
      const lv = P.levelOf(a, 'strength');
      fs.level = lv === 'novice' ? ['beginner'] : lv === 'middle' ? ['beginner', 'intermediate'] : [];
      fs.equipment = arr(a.strength_equipment).length ? f.catalog.equipment : [];
      fs.place = f.catalog.place || [];
      fs.format = arr(a.strength_style).some(s => ['powerlifting', 'crossfit'].includes(s)) ? f.catalog.format : [];
    }
  }

  const origQuery = C.query;
  C.query = function (id, f) {
    f = Object.assign({}, f || {});
    if (id === 'strength') for (const k of ['equipment', 'level', 'place', 'format']) if ((!f[k] || !f[k].length) && fs[k] && fs[k].length) f[k] = fs[k];
    return origQuery.call(C, id, f);
  };

  const repaint = () => { const on = document.querySelector('button[data-act="catset"].on') || document.querySelector('button[data-act="catset"]'); if (on) on.click(); };
  const activeCat = () => { const on = document.querySelector('button[data-act="catset"].on'); return on ? on.dataset.v : null; };

  function chip(label, on, attrs) { return '<button type="button" class="sh-chip' + (on ? ' on' : '') + '" ' + attrs + ' style="flex:none">' + esc(label) + '</button>'; }
  function filterBar(cat) {
    if (cat === 'strength') {
      const defs = [['level', 'Уровень', C.filters.level], ['equipment', 'Оборудование', C.filters.equipment], ['place', 'Место', C.filters.place], ['format', 'Формат', C.filters.format]];
      return '<div id="ss-filters" style="margin:6px 0 8px">' + defs.map(([k, label, opts]) =>
        '<div class="sh-lbl" style="margin:8px 0 4px">' + esc(label) + '</div><div class="sh-chips" style="flex-wrap:wrap">' + opts.map(o => chip(o.label, fs[k].includes(o.id), 'data-ss-f="' + k + '" data-ss-v="' + esc(o.id) + '"')).join('') + '</div>').join('') +
        '<div style="margin-top:8px">' + chip('Сбросить фильтры', false, 'data-ss-reset') + '</div></div>';
    }
    const sec = sections.find(s => s.dir === cat);
    const flt = sec && P.getFilters(sec.id);
    if (!flt) return '';
    const picked = flt.groups.map(g => g.options.filter(o => g.selected.includes(o.id)).map(o => o.label)).flat();
    return '<div id="ss-filters" style="margin:6px 0 8px"><p class="sh-mu" style="margin:6px 0">Ваши ответы в анкете' + (picked.length ? ': ' + esc(picked.join(' · ')) : '') + '. Каталог упражнений этого направления пополняется — пока можно добавить своё упражнение через поиск.</p></div>';
  }
  function decorate() {
    const chips = [...document.querySelectorAll('button[data-act="catset"]')];
    if (!chips.length) return;
    if (!chips.some(c => c.classList.contains('on'))) { chips[0].click(); return; }
    const bar = chips[0].parentElement;
    if (bar && !bar.querySelector('[data-ss-add]')) bar.insertAdjacentHTML('beforeend', chip('＋', false, 'data-ss-add aria-label="Добавить направление" title="Добавить направление"'));
    const old = document.getElementById('ss-filters');
    const cat = activeCat();
    if (!old && bar) bar.insertAdjacentHTML('afterend', filterBar(cat));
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
    const t = ev.target.closest && ev.target.closest('[data-ss-f],[data-ss-add],[data-ss-reset]');
    if (!t) return;
    ev.preventDefault(); ev.stopPropagation();
    if (t.hasAttribute('data-ss-add')) return openAdd();
    if (t.hasAttribute('data-ss-reset')) { fs = {level:[], equipment:[], place:[], format:[]}; return repaint(); }
    const k = t.dataset.ssF, v = t.dataset.ssV, i = fs[k].indexOf(v);
    if (i < 0) fs[k].push(v); else fs[k].splice(i, 1);
    repaint();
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
