(() => {
  'use strict';
  if (window.foodQuestionnaireGate) return;
  window.foodQuestionnaireGate = true;
  const ids = ['about', 'sport', 'nutrition', 'habits'];
  const titles = { about: 'О вас', nutrition: 'Питание', sport: 'Спорт', habits: 'Привычки' };
  const LOCK_TEXT = 'Можно заполнить после регистрации';
  const NOTE = 'Изменения сохраняются автоматически';
  const CHEV = '<svg class="gq-chev" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const LOCK = '<svg class="gq-lockic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const open = new Set(['about']);
  const authed = () => { try { return !!JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return false; } };
  let wasAuthed = authed();
  const style = document.createElement('style');
  style.id = 'goals-questionnaire-gate-style';
  style.textContent = '.goals-questionnaire-block{position:relative}.goals-questionnaire-block>.eyebrow,.goals-questionnaire-block>h2{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.gq-toggle{display:flex;align-items:center;gap:12px;width:100%;padding:2px 0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.gq-tx{flex:1;min-width:0}.gq-n{display:block;font-size:12px;opacity:.7}.gq-t{display:block;font-size:22px;font-weight:700;line-height:1.25}.gq-toggle svg{flex:none}.gq-chev{transition:transform .2s}.goals-questionnaire-block:not(.gq-closed) .gq-chev{transform:rotate(180deg)}.gq-locked .gq-toggle{opacity:.7}.gq-lock{display:none;margin:8px 0 0;font-size:13px;color:var(--mu)}.gq-msg>.gq-lock{display:block!important}.gq-closed>:not(.gq-toggle):not(.gq-lock){display:none!important}.gq-prereg>:not(.gq-toggle):not(.gq-reg):not(.gq-fallback):not(.fa-box){display:none!important}.gq-prereg>.gq-toggle{cursor:default}.gq-prereg .gq-chev{display:none}.gq-reg,.gq-fallback{display:block!important;margin:14px 0 0}.gq-fallback input{display:block;width:100%;box-sizing:border-box;margin:0 0 10px}.gq-prereg>.fa-box{display:block!important}';
  document.head.appendChild(style);
  const orbStyle = document.createElement('style');
  orbStyle.id = 'goals-hide-orb-style';
  const UPOFF = ':not(:has(#nav .setup-wordnav>[data-setup-destination="up"].on))';
  orbStyle.textContent = 'html:root:root:root body:has(#goals-questionnaire-about)' + UPOFF + ' #nav .setup-nav-orb,html:root:root:root body:has(#goals-questionnaire-about)' + UPOFF + ' #nav .setup-nav-glow{display:none!important}html:root:root:root:root:root:root:root body:has(#goals-questionnaire-about)' + UPOFF + ' #nav .setup-wordnav>button:not(.setup-menu-trigger).orb-under .setup-brand-icon,html:root:root:root:root:root:root:root body:has(#goals-questionnaire-about)' + UPOFF + ' #nav .setup-wordnav>button:not(.setup-menu-trigger).on .setup-brand-icon{opacity:1!important;transform:none!important}html:root:root:root:root:root:root:root body:has(#goals-questionnaire-about)' + UPOFF + ' #nav .setup-wordnav>button:not(.setup-menu-trigger).on .setup-brand-label{font-weight:400!important;text-shadow:none!important}';
  document.head.appendChild(orbStyle);
  const autoStyle = document.createElement('style');
  autoStyle.id = 'goals-autosave-style';
  autoStyle.textContent = 'html:root body .goals-questionnaire-block [data-save-block],html:root body #app button[onclick="saveForm()"],html:root body .goals-questionnaire-block [data-block-save-status]{display:none!important}html:root body .goals-questionnaire-block .goals-compact-actions:not(:has(>.btn:not([data-save-block]):not(.goals-save-all))){display:none!important}.gq-autonote{margin:14px 0 0;font-size:11.5px;line-height:1.4;color:var(--mu);opacity:.6;text-align:center}.gq-autonote.err{color:#ff8a7a;opacity:.9}';
  document.head.appendChild(autoStyle);
  const trimStyle = document.createElement('style');
  trimStyle.id = 'goals-about-trim-style';
  trimStyle.textContent = 'html:root body #goals-questionnaire-about label[for="act"],html:root body #goals-questionnaire-about #act,html:root body #goals-questionnaire-about #food-goals-form>h2,html:root body #goals-questionnaire-about #food-goals-form>p.mu,html:root body #goals-questionnaire-about #food-goals-form>label[for="food-body-goal"],html:root body #goals-questionnaire-about #food-body-goal,html:root body #goals-questionnaire-about #food-body-description{display:none!important}';
  document.head.appendChild(trimStyle);
  const glStyle = document.createElement('style');
  glStyle.id = 'goals-geo-style';
  glStyle.textContent = '.gl-box{margin:20px 0 0;padding-top:14px;border-top:1px solid var(--ln)}.gl-f{position:relative;margin:0 0 10px}.gl-f[hidden]{display:none!important}.gl-f label{display:block;font-size:13px;color:var(--mu);margin:0 0 4px}.gl-in{position:relative}.gl-f input{width:100%}.gl-in input{padding-right:50px}.gl-loc{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:0;background:var(--ac2);color:var(--ac);display:grid;place-items:center;cursor:pointer;padding:0}.gl-loc svg{width:19px;height:19px}.gl-loc.busy{opacity:.45;pointer-events:none}.gl-sug{position:absolute;left:0;right:0;top:100%;z-index:30;margin:4px 0 0;padding:4px;list-style:none;background:var(--card,#fff);border:1px solid var(--ln);border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.18);max-height:220px;overflow:auto}.gl-sug[hidden]{display:none!important}.gl-sug li{margin:0;padding:0}.gl-sug button{display:block;width:100%;text-align:left;padding:10px 12px;border:0;background:none;border-radius:10px;font:inherit;color:inherit;cursor:pointer}.gl-sug button:hover{background:var(--ac2)}.gl-hint{margin:6px 0 0;font-size:11.5px;line-height:1.4;color:var(--mu);opacity:.6}.gl-msg{margin:4px 0 0;font-size:11.5px;line-height:1.4;color:#ff8a7a}.gl-msg:empty{display:none}';
  document.head.appendChild(glStyle);
  let flatQueued = false;
  function flatDock() {
    flatQueued = false;
    if (!document.getElementById('goals-questionnaire-about')) return;
    if (document.querySelector('#nav .setup-wordnav>[data-setup-destination="up"].on')) return;
    const svg = document.querySelector('#nav .setup-dock-svg');
    if (!svg) return;
    const vb = (svg.getAttribute('viewBox') || '').trim().split(/\s+/).map(Number);
    const w = vb[2], h = vb[3];
    if (!(w > 0) || !(h > 0)) return;
    const ps = svg.querySelectorAll(':scope > path');
    if (ps.length < 2) return;
    const fill = 'M -20 0 L ' + (w + 20) + ' 0 L ' + (w + 20) + ' ' + (h + 20) + ' L -20 ' + (h + 20) + ' Z';
    const top = 'M 0 16 C 0 6 6 0 16 0 L ' + (w - 16) + ' 0 C ' + (w - 6) + ' 0 ' + w + ' 6 ' + w + ' 16';
    if (ps[0].getAttribute('d') !== fill) ps[0].setAttribute('d', fill);
    if (ps[1].getAttribute('d') !== top) ps[1].setAttribute('d', top);
  }
  function scheduleFlat() { if (flatQueued) return; flatQueued = true; requestAnimationFrame(flatDock); }
  new MutationObserver(scheduleFlat).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['d', 'viewBox', 'class'] });
  window.addEventListener('resize', scheduleFlat);
  scheduleFlat();

  /* Автосохранение блоков анкеты */
  const pend = new Map();
  const mute = fn => {
    const orig = window.toast;
    if (typeof orig !== 'function') return fn();
    window.toast = function () {};
    try { return fn(); } finally { window.toast = orig; }
  };
  function noteOf(block) {
    let n = block.querySelector(':scope>.gq-autonote');
    if (!n) {
      n = document.createElement('p');
      n.className = 'gq-autonote';
      n.setAttribute('role', 'status');
      n.setAttribute('aria-live', 'polite');
      n.textContent = NOTE;
      block.appendChild(n);
    }
    return n;
  }
  function ensureNotes() {
    ids.forEach(id => { const b = document.getElementById('goals-questionnaire-' + id); if (b) noteOf(b); });
    const ab = document.getElementById('goals-questionnaire-about');
    if (ab) {
      const hp = ab.querySelector(':scope>p.mu');
      if (hp && /главный ориентир/i.test(hp.textContent)) hp.textContent = 'Ваши данные. Ответы можно изменить позже.';
    }
  }
  function autoSave(id) {
    if (!authed()) return;
    const block = document.getElementById('goals-questionnaire-' + id);
    if (!block) return;
    const status = block.querySelector('[data-block-save-status]');
    if (status) status.textContent = '';
    let ok = false, msg = '';
    try {
      if (typeof S !== 'undefined' && !S.profile && typeof saveForm === 'function') {
        mute(() => saveForm());
        ok = !!S.profile;
        if (!ok) msg = 'заполните основные поля анкеты';
      } else if (typeof window.foodSaveQuestionnaireBlock === 'function') {
        mute(() => window.foodSaveQuestionnaireBlock(id));
        const t = (status ? status.textContent : '').trim();
        ok = /сохранён$/.test(t);
        if (!ok) msg = t;
      }
    } catch (e) { msg = 'ошибка сохранения'; }
    const cur = document.getElementById('goals-questionnaire-' + id);
    const n = cur ? noteOf(cur) : null;
    if (!n) return;
    clearTimeout(n.__t);
    if (ok) {
      n.classList.remove('err');
      n.textContent = 'Сохранено автоматически';
      n.__t = setTimeout(() => { n.textContent = NOTE; }, 2500);
    } else {
      n.classList.add('err');
      n.textContent = msg ? 'Не сохранено: ' + msg : NOTE;
    }
  }
  function onEdit(e) {
    const t = e.target;
    if (!t || !t.closest || !/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    const block = t.closest('.goals-questionnaire-block');
    if (!block || t.closest('#fa-box,#ac-top,.gq-fallback,.fa-box,.gl-box')) return;
    if (!authed()) return;
    const id = block.id.replace('goals-questionnaire-', '');
    if (!ids.includes(id)) return;
    clearTimeout(pend.get(id));
    pend.set(id, setTimeout(() => { pend.delete(id); autoSave(id); }, 1200));
  }
  function flush() {
    [...pend].forEach(([id, tm]) => { clearTimeout(tm); pend.delete(id); autoSave(id); });
  }
  document.addEventListener('input', onEdit, true);
  document.addEventListener('change', onEdit, true);
  document.addEventListener('pointerdown', e => {
    if (!pend.size) return;
    if (e.target && e.target.closest && e.target.closest('.goals-questionnaire-block')) return;
    flush();
  }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);

  /* Местоположение: город, улица, дом */
  const GEO_KEY = 'setup_geo';
  const PHOTON = 'https://photon.komoot.io';
  let geo = (() => { try { return JSON.parse(localStorage.getItem(GEO_KEY) || 'null') || {}; } catch (e) { return {}; } })();
  geo = { city: geo.city || '', street: geo.street || '', house: geo.house || '', lat: geo.lat, lon: geo.lon, cityOk: !!geo.city, streetOk: !!geo.street };
  const GL_PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>';
  const glEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const glTimers = {}, glCtl = {};
  function persistGeo() {
    const data = { city: geo.city, street: geo.street, house: geo.house, lat: geo.lat, lon: geo.lon };
    try { localStorage.setItem(GEO_KEY, JSON.stringify(data)); } catch (e) {}
    try {
      const raw = JSON.parse(localStorage.getItem('nt1') || 'null');
      if (raw && raw.profile) { raw.profile.location = data; localStorage.setItem('nt1', JSON.stringify(raw)); }
      if (typeof S !== 'undefined' && S && S.profile) S.profile.location = data;
    } catch (e) {}
  }
  function geoHTML() {
    return '<div class="gl-f"><label for="gl-city">Город</label><div class="gl-in"><input id="gl-city" data-gl="city" autocomplete="off" maxlength="80" value="' + glEsc(geo.city) + '"><button type="button" class="gl-loc" data-gl-loc="1" aria-label="Определить местоположение" title="Определить местоположение">' + GL_PIN + '</button></div><ul class="gl-sug" data-gl-sug="city" hidden></ul></div>' +
      '<div class="gl-f" data-gl-w="street"' + (geo.cityOk ? '' : ' hidden') + '><label for="gl-street">Улица</label><input id="gl-street" data-gl="street" autocomplete="off" maxlength="120" value="' + glEsc(geo.street) + '"><ul class="gl-sug" data-gl-sug="street" hidden></ul></div>' +
      '<div class="gl-f" data-gl-w="house"' + (geo.cityOk && geo.streetOk ? '' : ' hidden') + '><label for="gl-house">Дом</label><input id="gl-house" data-gl="house" autocomplete="off" maxlength="20" value="' + glEsc(geo.house) + '"><ul class="gl-sug" data-gl-sug="house" hidden></ul></div>' +
      '<p class="gl-hint">Информация для актуальных алгоритмов подбора предложений по вашему местоположению</p><p class="gl-msg" role="status" aria-live="polite"></p>';
  }
  function ensureGeo() {
    const ab = document.getElementById('goals-questionnaire-about');
    let box = document.getElementById('gl-box');
    if (!ab || !authed()) { if (box) box.remove(); return; }
    const note = ab.querySelector(':scope>.gq-autonote');
    if (box && box.parentElement === ab && (!note || box.nextElementSibling === note)) return;
    if (box) box.remove();
    box = document.createElement('div');
    box.id = 'gl-box';
    box.className = 'gl-box';
    box.innerHTML = geoHTML();
    if (note) ab.insertBefore(box, note); else ab.appendChild(box);
  }
  const glMsg = t => { const m = document.querySelector('#gl-box .gl-msg'); if (m) m.textContent = t || ''; };
  const glInput = k => document.getElementById('gl-' + k);
  function syncWrap() {
    const s = document.querySelector('#gl-box [data-gl-w="street"]'), h = document.querySelector('#gl-box [data-gl-w="house"]');
    if (s) s.hidden = !geo.cityOk;
    if (h) h.hidden = !(geo.cityOk && geo.streetOk);
  }
  function fillInputs() {
    ['city', 'street', 'house'].forEach(k => { const i = glInput(k); if (i) i.value = geo[k] || ''; });
    syncWrap();
  }
  function clearBelow(kind) {
    const list = kind === 'city' ? ['street', 'house'] : kind === 'street' ? ['house'] : [];
    list.forEach(k => { const i = glInput(k); if (i) i.value = ''; });
  }
  const km = (a, b, c, d) => {
    const r = x => x * Math.PI / 180, dLa = r(c - a), dLo = r(d - b);
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dLo / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  };
  const cityOf = p => p.city || p.town || p.village || p.locality || p.county || '';
  const isCity = p => p.type === 'city' || (p.osm_key === 'place' && ['city', 'town', 'village', 'municipality', 'hamlet'].includes(p.osm_value));
  async function photon(path, params, key) {
    if (glCtl[key]) glCtl[key].abort();
    const ctl = glCtl[key] = new AbortController();
    const u = new URL(PHOTON + path);
    Object.keys(params).forEach(k => { if (params[k] != null && params[k] !== '') u.searchParams.set(k, params[k]); });
    const r = await fetch(u.href, { signal: ctl.signal });
    if (!r.ok) throw new Error('geo ' + r.status);
    const j = await r.json();
    return j.features || [];
  }
  function showList(kind, items) {
    const ul = document.querySelector('#gl-box [data-gl-sug="' + kind + '"]');
    if (!ul) return;
    ul.innerHTML = items.map((it, i) => '<li><button type="button" data-gl-pick="' + kind + '" data-i="' + i + '">' + glEsc(it.label) + '</button></li>').join('');
    ul.hidden = !items.length;
    ul.__items = items;
  }
  function hideLists() { document.querySelectorAll('#gl-box .gl-sug').forEach(u => { u.hidden = true; }); }
  const near = (f) => {
    const c = (f.geometry && f.geometry.coordinates) || [];
    if (Number.isFinite(geo.lat) && Number.isFinite(geo.lon) && Number.isFinite(c[1]) && Number.isFinite(c[0])) return km(geo.lat, geo.lon, c[1], c[0]) < 40;
    const cc = cityOf(f.properties || {}).toLowerCase();
    return !cc || !geo.city || cc.includes(geo.city.toLowerCase()) || geo.city.toLowerCase().includes(cc);
  };
  async function search(kind, text) {
    const q = text.trim();
    if (!q || (kind !== 'house' && q.length < 2)) { showList(kind, []); return; }
    try {
      const items = [], seen = new Set();
      if (kind === 'city') {
        const fs = await photon('/api/', { q, limit: 10 }, 'city');
        fs.forEach(f => {
          const p = f.properties || {}, c = (f.geometry && f.geometry.coordinates) || [];
          if (!isCity(p) || !p.name) return;
          const label = [p.name, p.state, p.country].filter(Boolean).join(', ');
          if (seen.has(label)) return;
          seen.add(label);
          items.push({ label, value: p.name, lat: c[1], lon: c[0] });
        });
      } else if (kind === 'street') {
        const fs = await photon('/api/', { q: q + ' ' + geo.city, limit: 12, lat: geo.lat, lon: geo.lon }, 'street');
        fs.forEach(f => {
          const p = f.properties || {};
          if (!(p.type === 'street' || p.osm_key === 'highway') || !p.name || !near(f) || seen.has(p.name)) return;
          seen.add(p.name);
          items.push({ label: p.district ? p.name + ', ' + p.district : p.name, value: p.name });
        });
      } else {
        const fs = await photon('/api/', { q: geo.street + ' ' + q + ' ' + geo.city, limit: 15, lat: geo.lat, lon: geo.lon }, 'house');
        fs.forEach(f => {
          const p = f.properties || {}, hn = String(p.housenumber || '');
          if (p.type !== 'house' || !hn || !hn.toLowerCase().startsWith(q.toLowerCase()) || !near(f) || seen.has(hn)) return;
          seen.add(hn);
          items.push({ label: hn, value: hn });
        });
      }
      const cur = glInput(kind);
      if (!cur || cur.value.trim() !== q) return;
      showList(kind, items);
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      showList(kind, []);
      glMsg('Подсказки временно недоступны, можно ввести вручную');
    }
  }
  document.addEventListener('input', e => {
    const t = e.target;
    if (!t || !t.dataset || !t.dataset.gl) return;
    const k = t.dataset.gl, v = t.value;
    if (k === 'city') { geo.city = v; geo.lat = undefined; geo.lon = undefined; geo.cityOk = false; geo.street = ''; geo.house = ''; geo.streetOk = false; clearBelow('city'); }
    else if (k === 'street') { geo.street = v; geo.streetOk = false; geo.house = ''; clearBelow('street'); }
    else geo.house = v;
    syncWrap();
    persistGeo();
    glMsg('');
    clearTimeout(glTimers[k]);
    glTimers[k] = setTimeout(() => search(k, v), 400);
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (!t || !t.dataset || !t.dataset.gl) return;
    const k = t.dataset.gl;
    if (k === 'city' && geo.city.trim()) geo.cityOk = true;
    else if (k === 'street' && geo.street.trim()) geo.streetOk = true;
    syncWrap();
    persistGeo();
  });
  function locate(btn) {
    if (!navigator.geolocation) { glMsg('Определение местоположения недоступно в этом браузере'); return; }
    btn.classList.add('busy');
    glMsg('');
    navigator.geolocation.getCurrentPosition(async pos => {
      try {
        const lat = pos.coords.latitude, lon = pos.coords.longitude;
        const fs = await photon('/reverse', { lat, lon, limit: 1 }, 'rev');
        const p = (fs[0] && fs[0].properties) || {};
        const city = cityOf(p);
        if (!city) throw new Error('nocity');
        const street = p.street || (p.type === 'street' ? p.name : '') || '';
        geo = { city, street, house: p.housenumber || '', lat, lon, cityOk: true, streetOk: !!street };
        hideLists();
        fillInputs();
        persistGeo();
      } catch (err) {
        glMsg('Не удалось определить адрес. Введите вручную');
      } finally { btn.classList.remove('busy'); }
    }, err => {
      btn.classList.remove('busy');
      glMsg(err && err.code === 1 ? 'Нет разрешения на геопозицию. Разрешите доступ в настройках браузера' : 'Не удалось определить местоположение');
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }
  document.addEventListener('click', e => {
    const tg = e.target;
    if (!tg || !tg.closest) return;
    const loc = tg.closest('[data-gl-loc]');
    if (loc) { locate(loc); return; }
    const pick = tg.closest('[data-gl-pick]');
    if (pick) {
      const kind = pick.dataset.glPick, ul = pick.closest('.gl-sug'), it = ul && ul.__items && ul.__items[Number(pick.dataset.i)];
      if (!it) return;
      if (kind === 'city') { geo.city = it.value; geo.lat = it.lat; geo.lon = it.lon; geo.cityOk = true; geo.street = ''; geo.house = ''; geo.streetOk = false; }
      else if (kind === 'street') { geo.street = it.value; geo.streetOk = true; geo.house = ''; }
      else geo.house = it.value;
      clearBelow(kind);
      const inp = glInput(kind);
      if (inp) inp.value = it.value;
      hideLists();
      syncWrap();
      persistGeo();
      const next = kind === 'city' ? 'street' : kind === 'street' ? 'house' : '';
      const ni = next ? glInput(next) : null;
      if (ni) ni.focus();
      return;
    }
    if (!tg.closest('#gl-box')) hideLists();
  });

  function authForm() {
    const box = document.createElement('section');
    box.className = 'card ac-top gq-fallback';
    box.id = 'ac-top';
    box.innerHTML = '<h2 style="margin:0 0 6px">Аккаунт</h2><p class="mu" data-t>Создайте аккаунт, чтобы продолжить работу с другого устройства. Нужны только логин и пароль.</p><form data-mode="register"><input name="l" autocomplete="username" autocapitalize="none" placeholder="Логин" required minlength="3" maxlength="40"><input name="p" type="password" autocomplete="new-password" placeholder="Пароль (от 6 символов)" required minlength="6" maxlength="128"><p class="ac-err" role="alert" style="color:#ff6b57;font-size:13px;min-height:16px;margin:4px 0"></p><button class="btn" data-go>Зарегистрироваться</button><button type="button" class="btn s" data-sw style="margin-top:8px">У меня уже есть аккаунт</button></form>';
    return box;
  }
  function build(block, id, index) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'gq-toggle';
    toggle.dataset.gq = id;
    toggle.innerHTML = '<span class="gq-tx"><span class="gq-n">Блок ' + (index + 1) + ' из ' + ids.length + '</span><span class="gq-t">' + titles[id] + '</span></span><span class="gq-ico"></span>';
    const note = document.createElement('p');
    note.className = 'gq-lock';
    note.setAttribute('role', 'status');
    note.textContent = LOCK_TEXT;
    block.prepend(toggle, note);
    return toggle;
  }
  function apply() {
    const nowAuthed = authed();
    if (nowAuthed && !wasAuthed) open.add('about');
    wasAuthed = nowAuthed;
    const nu = document.getElementById('goals-questionnaire-nutrition'), sp = document.getElementById('goals-questionnaire-sport');
    if (nu && sp && (nu.compareDocumentPosition(sp) & Node.DOCUMENT_POSITION_FOLLOWING)) nu.before(sp);
    const registered = nowAuthed;
    const real = [...document.querySelectorAll('#ac-top')].find(n => !n.classList.contains('gq-fallback'));
    ids.forEach((id, index) => {
      const block = document.getElementById('goals-questionnaire-' + id);
      if (!block) return;
      const toggle = block.querySelector(':scope>.gq-toggle') || build(block, id, index);
      const num = toggle.querySelector('.gq-n');
      if (num) { const label = 'Блок ' + (index + 1) + ' из ' + ids.length; if (num.textContent !== label) num.textContent = label; }
      const locked = !registered && id !== 'about';
      const prereg = !registered && id === 'about';
      const isOpen = prereg || (!locked && open.has(id));
      block.classList.toggle('gq-closed', !isOpen);
      block.classList.toggle('gq-locked', locked);
      block.classList.toggle('gq-prereg', prereg);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-disabled', String(locked || prereg));
      toggle.querySelector('.gq-ico').innerHTML = locked ? LOCK : (prereg ? '' : CHEV);
      const fallback = block.querySelector(':scope>.gq-fallback');
      const anchor = block.querySelector(':scope>.gq-lock').nextSibling;
      if (prereg && real) {
        if (fallback) fallback.remove();
        if (real.parentElement !== block) {
          real.classList.add('gq-reg');
          block.insertBefore(real, anchor);
        }
      } else if (prereg) {
        if (!fallback) block.insertBefore(authForm(), anchor);
      } else if (fallback) fallback.remove();
    });
    ensureNotes();
    ensureGeo();
  }
  document.addEventListener('click', e => {
    const toggle = e.target.closest && e.target.closest('.gq-toggle');
    if (!toggle) return;
    const id = toggle.dataset.gq, block = toggle.closest('.goals-questionnaire-block');
    if (!authed()) {
      if (id === 'about' || !block) return;
      block.classList.add('gq-msg');
      try { toast(LOCK_TEXT); } catch (err) {}
      clearTimeout(block.__gqT);
      block.__gqT = setTimeout(() => block.classList.remove('gq-msg'), 3500);
      return;
    }
    if (open.has(id)) open.delete(id); else open.add(id);
    apply();
  });
  if (typeof render === 'function') {
    const previous = render;
    render = function () { const result = previous.apply(this, arguments); try { apply(); } catch (e) {} return result; };
  }
  setInterval(() => { try { ensureGeo(); } catch (e) {} }, 1500);
  function welcome() {
    let state = '';
    try { state = localStorage.getItem('setup_onboard') || ''; } catch (e) { return false; }
    const later = [...document.querySelectorAll('.fr-back [data-fr="later"]')][0];
    if (later) { later.click(); return true; }
    if (state !== 'pending') return false;
    try { localStorage.setItem('setup_onboard', 'done'); } catch (e) {}
    return true;
  }
  function firstOpen() {
    if (window.__gqFirstOpen) return;
    let state = '';
    try { state = localStorage.getItem('setup_onboard') || ''; } catch (e) { return; }
    const shown = !!document.querySelector('.fr-back [data-fr="later"]');
    if (state !== 'pending' && !shown) return;
    window.__gqFirstOpen = true;
    welcome();
    if (!authed()) {
      try {
        if (typeof tab !== 'undefined' && tab !== 'goals') { tab = 'goals'; render(); window.scrollTo(0, 0); }
      } catch (e) {}
    }
  }
  firstOpen();
  new MutationObserver(() => { if (document.querySelector('.fr-back [data-fr="later"]')) welcome(); }).observe(document.body, { childList: true });
  apply();
})();
