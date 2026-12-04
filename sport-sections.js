/* Set-Up.pro: разделы и фильтры «Спорт» по спортивной анкете v2. Не меняет sport-hub.js.
   Источник правды для фильтров — ответы анкеты (SetUpSportProfile.stored/persist): панель настроек в «Добавить тренировку»
   рисует те же вопросы для текущего направления и пишет изменения обратно в анкету; изменения в анкете
   (событие sportprofile:changed) пересчитывают вкладки, фильтры и панель. Вкладки — только выбранные направления.
   Окно закреплено вверху; шапка уходит вверх при прокрутке, поиск/вкладки/мышцы закреплены. Панель настроек
   свёрнута по умолчанию; нажатие на фон или прокрутка только сворачивают её. */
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
  let panelOpen = false, panelScroll = 0, resetTimer = 0, baseTop = 0, ignoreUntil = 0;
  const GREEN_TOP = [22, 57, 43], GREEN_BOTTOM = [12, 35, 24];
  const GEAR = 'button[data-act="catfo"],button[data-ss-gear]';
  const GEAR_ICON = "<svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' aria-hidden='true'><path d='M4 7h10M18 7h2M4 17h2M10 17h10'/><circle cx='16' cy='7' r='2'/><circle cx='8' cy='17' r='2'/></svg>";
  const LV_CUM = {novice:['beginner'], middle:['beginner', 'intermediate'], advanced:[]};
  const CAT_EQUIP = {body:['bodyweight'], dumbbell:['dumbbell', 'band', 'kettlebell'], machines:['machine'], barbell:['barbell', 'bench', 'pullup_bar'], cable:['cable']};
  const CAT_FORMAT = {fullbody:['basic'], split:['basic', 'isolation'], powerlifting:['basic'], bodybuilding:['basic', 'isolation'], crossfit:['basic', 'explosive']};
  const placeMap = a => [...new Set(arr(a.places).map(p => p.startsWith('home') ? 'home' : p === 'outdoor' ? 'outdoor' : 'gym'))];
  const noGear = a => arr(a.places).length > 0 && !arr(a.places).some(p => ['gym', 'home_gear', 'section', 'other'].includes(p));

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
  /* вкладки и фильтры каталога силовых — из ответов анкеты */
  function recompute() {
    const a = P.normalize(P.stored());
    sections = P.getSections(a);
    const keep = sections.length ? ALL.filter(c => sections.some(s => s.dir === c.id)) : ALL;
    C.categories.splice(0, C.categories.length, ...keep.map(c => ({...c, label:labelFor(c.id, c.label)})));
    fs = emptyFs();
    if (P.sel(a).includes('strength')) {
      fs.level = LV_CUM[P.levelOf(a, 'strength')] || [];
      const eq = arr(a.strength_equipment);
      fs.equipment = eq.length ? [...new Set(eq.flatMap(e => CAT_EQUIP[e] || []))] : (noGear(a) ? ['bodyweight'] : []);
      fs.place = placeMap(a);
      fs.format = [...new Set(arr(a.strength_style).flatMap(s => CAT_FORMAT[s] || []))];
    }
  }

  const origQuery = C.query;
  C.query = function (id, f) {
    f = Object.assign({}, f || {});
    if (id === 'strength') for (const k of ['equipment', 'level', 'place', 'format']) if ((!f[k] || !f[k].length) && fs[k] && fs[k].length) f[k] = fs[k];
    return origQuery.call(C, id, f);
  };

  const repaint = () => { const on = document.querySelector('button[data-act="catset"].on') || document.querySelector('button[data-act="catset"]'); if (on) on.click(); };
  const activeCat = () => {
    const on = document.querySelector('button[data-act="catset"].on');
    if (on) return on.dataset.v;
    return document.querySelector('button[data-ss-gear]') ? 'strength' : null;
  };

  function chip(label, on, attrs) { return "<button type='button' class='sh-chip" + (on ? ' on' : '') + "' " + attrs + " style='flex:none'>" + esc(label) + '</button>'; }
  const shortLbl = s => String(s).split(' — ')[0].replace(/\s*\(.*\)\s*$/, '');
  const REQ = d => { const p = P.SPEC[d].fields.find(f => f.primary); return ['places', d + '_level'].concat(p ? [d + '_' + p.k] : []); };
  const PANEL_STYLE = 'margin:6px 0 0;padding:12px;color:#dbe8f1;background:linear-gradient(145deg,#1f3a4d 0%,#172d3f 55%,#12222f 100%);border:1px solid rgba(125,170,205,.35);border-radius:16px;box-shadow:0 6px 16px -10px rgba(0,0,0,.6)';
  const SCROLL_STYLE = ';max-height:min(46vh,380px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch';
  /* панель = те же вопросы анкеты для этого направления */
  function filterBar(cat) {
    if (!panelOpen || !P.SPEC[cat]) return '';
    const a = P.normalize(P.stored());
    if (!P.sel(a).includes(cat)) return '';
    const G = [{key:cat + '_level', label:'Уровень', opts:P.visibleOpts(P.FIELD[cat + '_level'], a), sel:[P.levelOf(a, cat)]}];
    for (const f of P.SPEC[cat].fields) {
      if (f.type !== 'check') continue;
      const F = P.FIELD[cat + '_' + f.k];
      if (!F || !P.isShown(F, a)) continue;
      G.push({key:F.key, label:f.title, opts:P.visibleOpts(F, a), sel:arr(a[F.key])});
    }
    G.push({key:'places', label:'Где тренируюсь', opts:P.visibleOpts(P.FIELD.places, a), sel:arr(a.places)});
    return "<div id='ss-filters' data-cat='" + esc(cat) + "' style='" + PANEL_STYLE + SCROLL_STYLE + "'>" +
      G.map((g, i) => "<div class='sh-lbl' style='margin:" + (i ? 10 : 0) + "px 0 4px'>" + esc(g.label) + "</div><div class='sh-chips' style='flex-wrap:wrap'>" + g.opts.map(o => chip(shortLbl(o[1]), g.sel.includes(o[0]), "data-ss-q='" + esc(g.key) + "' data-ss-v='" + esc(o[0]) + "'")).join('') + '</div>').join('') +
      "<p class='sh-mu' style='margin:12px 0 0;font-size:12px'>Изменения сохраняются в анкете «Мои цели → Спорт».</p></div>";
  }
  function setAnswer(key, val) {
    const F = P.FIELD[key];
    if (!F) return;
    const a = {...P.stored()};
    if (F.type === 'radio') { if (a[key] === val) return; a[key] = val; }
    else {
      let l = arr(a[key]).slice();
      const ex = arr(F.exclusive), i = l.indexOf(val);
      if (i >= 0) l.splice(i, 1); else if (ex.includes(val)) l = [val]; else l = l.filter(x => !ex.includes(x)).concat(val);
      const d = activeCat(), req = d && P.SPEC[d] ? REQ(d) : ['places'];
      if (!l.length && req.includes(key)) { try { toast('Оставьте хотя бы один вариант'); } catch (e) {} return; }
      a[key] = l;
    }
    try { P.persist(a); } catch (e) { try { toast(e.message || 'Не удалось сохранить'); } catch (x) {} }
  }
  function anchor() {
    const btn = document.querySelector(GEAR);
    return btn && btn.parentElement ? btn.parentElement : null;
  }
  function syncButton() {
    document.querySelectorAll(GEAR).forEach(btn => {
      btn.dataset.ssActive = P.sel(P.normalize(P.stored())).length ? '1' : '0';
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
  window.__sportSectionsRender = renderPanel;
  function closePanel() {
    if (!panelOpen) return;
    panelOpen = false; panelScroll = 0;
    renderPanel();
  }
  function ensureAll() {
    const gear = document.querySelector('button[data-act="catfo"]');
    const rowEl = gear && gear.nextElementSibling;
    if (!rowEl || rowEl.querySelector('[data-ss-all]')) return;
    const picked = [...rowEl.querySelectorAll('button[data-act="catg"]')].some(b => /color:\s*#000/.test(b.getAttribute('style') || ''));
    rowEl.insertAdjacentHTML('afterbegin', "<button type='button' class='sh-chip" + (picked ? '' : ' on') + "' data-act='catg' data-v='all' data-ss-all style='flex:none'>Все</button>");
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
    row.insertAdjacentHTML('beforebegin', "<div class='sh-chips' data-ss-ptabs style='margin-bottom:6px;flex-wrap:nowrap;overflow-x:auto'>" + C.categories.map(c => chip(c.label, c.id === 'strength', "data-ss-ptab='" + esc(c.id) + "'")).join('') + chip('＋', false, "data-ss-add aria-label='Добавить направление' title='Добавить направление'") + '</div>');
    const wrap = document.createElement('div');
    wrap.setAttribute('data-ss-pwrap', '');
    wrap.style.cssText = 'display:flex;align-items:stretch;gap:6px';
    row.parentNode.insertBefore(wrap, row);
    wrap.insertAdjacentHTML('beforeend', "<button type='button' class='sh-chip' data-ss-gear title='Фильтры' aria-label='Фильтры' style='flex:none;align-self:stretch;display:inline-flex;align-items:center;justify-content:center;padding:0 9px;line-height:0'>" + GEAR_ICON + '</button>');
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
      resetTimer = setTimeout(() => { if (!document.querySelector('button[data-act="catset"]') && !document.querySelector('button[data-ss-gear]')) { panelOpen = false; panelScroll = 0; } }, 800);
      return;
    }
    clearTimeout(resetTimer);
    if (!chips.some(c => c.classList.contains('on'))) { chips[0].click(); return; }
    const bar = chips[0].parentElement;
    if (bar && !bar.querySelector('[data-ss-add]')) bar.insertAdjacentHTML('beforeend', chip('＋', false, "data-ss-add aria-label='Добавить направление' title='Добавить направление'"));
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
    d.innerHTML = "<form method='dialog'><h3 style='margin:0 0 10px'>Добавить направление</h3><label>Направление<select id='ss-dir' style='width:100%'>" + left.map(x => "<option value='" + x.id + "'>" + esc(x.icon + ' ' + x.label) + '</option>').join('') + "</select></label><label style='display:block;margin-top:10px'>Ваш уровень<select id='ss-lvl' style='width:100%'><option value='novice'>Новичок</option><option value='middle'>Средний</option><option value='advanced'>Продвинутый</option></select></label><p class='sh-mu' style='margin:10px 0'>Остальные уточнения ИИ подберёт сам. Их можно задать в «Мои цели → Спорт» или в настройках вкладки.</p><div style='display:flex;gap:8px'><button type='button' class='sh-btn ghost' data-ss-cancel style='flex:1'>Отмена</button><button type='button' class='sh-btn' data-ss-ok style='flex:1'>Добавить</button></div></form>";
    document.body.appendChild(d);
    d.querySelector('[data-ss-cancel]').onclick = () => d.close();
    d.querySelector('[data-ss-ok]').onclick = () => {
      try {
        const id = d.querySelector('#ss-dir').value, lv = d.querySelector('#ss-lvl').value;
        P.addDirection(id, lv);
        const pk = P.SPEC[id].fields.find(f => f.primary);
        if (pk) { const a = {...P.stored()}; if (!arr(a[id + '_' + pk.k]).length) { a[id + '_' + pk.k] = ['unknown']; P.persist(a); } }
        d.close();
      } catch (e) { try { toast(e.message || 'Не удалось добавить'); } catch (x) {} }
    };
    d.showModal();
  }

  const inPinned = el => !!(el.closest('#ss-filters') || el.closest('[data-ss-gear]') || el.closest('button[data-act="catfo"]') || el.closest('div[style*="sticky"]') || el.closest('.ss-pin-search') || el.closest('.ss-pin-row') || el.closest('.ss-ahead'));
  document.addEventListener('click', ev => {
    const tg = ev.target;
    if (panelOpen && tg && tg.closest && tg.closest('.sh-abody') && !inPinned(tg)) {
      ev.preventDefault(); ev.stopPropagation();
      closePanel();
      return;
    }
    const t = tg.closest && tg.closest('[data-ss-q],[data-ss-add],[data-ss-ptab],[data-ss-gear],[data-act="catfo"]');
    if (!t) return;
    ev.preventDefault(); ev.stopPropagation();
    if (t.hasAttribute('data-ss-add')) return openAdd();
    if (t.hasAttribute('data-ss-ptab')) { if (t.dataset.ssPtab !== 'strength') { try { toast('Программы для этого направления появятся позже'); } catch (e) {} } return; }
    if (t.dataset.act === 'catfo' || t.hasAttribute('data-ss-gear')) { panelOpen = !panelOpen; if (!panelOpen) panelScroll = 0; return renderPanel(); }
    const box = document.getElementById('ss-filters'); if (box) panelScroll = box.scrollTop;
    setAnswer(t.dataset.ssQ, t.dataset.ssV);
  }, true);
  document.addEventListener('click', () => { try { decorate(); } catch (e) {} });
  document.addEventListener('scroll', ev => {
    if (!panelOpen || Date.now() < ignoreUntil) return;
    const el = ev.target;
    if (!el || !el.classList || !el.classList.contains('sh-abody')) return;
    if (Math.abs(el.scrollTop - baseTop) > 12) closePanel();
  }, true);
  /* анкета изменилась (из настроек вкладки или на странице «Мои цели») — пересчитать всё */
  window.addEventListener('sportprofile:changed', () => {
    try {
      recompute();
      const box = document.getElementById('ss-filters'); if (box) panelScroll = box.scrollTop;
      if (activeCat() === 'strength') repaint();
      renderPanel();
    } catch (e) {}
  });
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
