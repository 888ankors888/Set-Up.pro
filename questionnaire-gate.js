(() => {
  'use strict';
  if (window.foodQuestionnaireGate) return;
  window.foodQuestionnaireGate = true;
  const ids = ['about', 'nutrition', 'sport', 'habits'];
  const titles = { about: 'О вас', nutrition: 'Питание', sport: 'Спорт', habits: 'Привычки' };
  const LOCK_TEXT = 'Можно заполнить после регистрации';
  const NOTE = 'Изменения сохраняются автоматически';
  const CHEV = '<svg class="gq-chev" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const LOCK = '<svg class="gq-lockic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const open = new Set(['about']);
  const authed = () => { try { return !!JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return false; } };
  const style = document.createElement('style');
  style.id = 'goals-questionnaire-gate-style';
  style.textContent = '.goals-questionnaire-block{position:relative}.goals-questionnaire-block>.eyebrow,.goals-questionnaire-block>h2{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.gq-toggle{display:flex;align-items:center;gap:12px;width:100%;padding:2px 0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.gq-tx{flex:1;min-width:0}.gq-n{display:block;font-size:12px;opacity:.7}.gq-t{display:block;font-size:22px;font-weight:700;line-height:1.25}.gq-toggle svg{flex:none}.gq-chev{transition:transform .2s}.goals-questionnaire-block:not(.gq-closed) .gq-chev{transform:rotate(180deg)}.gq-locked .gq-toggle{opacity:.7}.gq-lock{display:none;margin:8px 0 0;font-size:13px;color:var(--mu)}.gq-msg>.gq-lock{display:block!important}.gq-closed>:not(.gq-toggle):not(.gq-lock){display:none!important}.gq-prereg>:not(.gq-toggle):not(.gq-reg):not(.gq-fallback):not(.fa-box){display:none!important}.gq-prereg>.gq-toggle{cursor:default}.gq-prereg .gq-chev{display:none}.gq-reg,.gq-fallback{display:block!important;margin:14px 0 0}.gq-fallback input{display:block;width:100%;box-sizing:border-box;margin:0 0 10px}.gq-prereg>.fa-box{display:block!important}';
  document.head.appendChild(style);
  const orbStyle = document.createElement('style');
  orbStyle.id = 'goals-hide-orb-style';
  orbStyle.textContent = 'html:root:root:root body:has(#goals-questionnaire-about) #nav .setup-nav-orb,html:root:root:root body:has(#goals-questionnaire-about) #nav .setup-nav-glow{display:none!important}html:root:root:root:root:root:root:root body:has(#goals-questionnaire-about) #nav .setup-wordnav>button:not(.setup-menu-trigger).orb-under .setup-brand-icon,html:root:root:root:root:root:root:root body:has(#goals-questionnaire-about) #nav .setup-wordnav>button:not(.setup-menu-trigger).on .setup-brand-icon{opacity:1!important;transform:none!important}html:root:root:root:root:root:root:root body:has(#goals-questionnaire-about) #nav .setup-wordnav>button:not(.setup-menu-trigger).on .setup-brand-label{font-weight:400!important;text-shadow:none!important}';
  document.head.appendChild(orbStyle);
  const autoStyle = document.createElement('style');
  autoStyle.id = 'goals-autosave-style';
  autoStyle.textContent = 'html:root body .goals-questionnaire-block [data-save-block],html:root body #app button[onclick="saveForm()"],html:root body .goals-questionnaire-block [data-block-save-status]{display:none!important}html:root body .goals-questionnaire-block .goals-compact-actions:not(:has(>.btn:not([data-save-block]):not(.goals-save-all))){display:none!important}.gq-autonote{margin:14px 0 0;font-size:11.5px;line-height:1.4;color:var(--mu);opacity:.6;text-align:center}.gq-autonote.err{color:#ff8a7a;opacity:.9}';
  document.head.appendChild(autoStyle);
  const trimStyle = document.createElement('style');
  trimStyle.id = 'goals-about-trim-style';
  trimStyle.textContent = 'html:root body #goals-questionnaire-about label[for="act"],html:root body #goals-questionnaire-about #act,html:root body #goals-questionnaire-about #food-goals-form>h2,html:root body #goals-questionnaire-about #food-goals-form>p.mu,html:root body #goals-questionnaire-about #food-goals-form>label[for="food-body-goal"],html:root body #goals-questionnaire-about #food-body-goal,html:root body #goals-questionnaire-about #food-body-description{display:none!important}';
  document.head.appendChild(trimStyle);
  let flatQueued = false;
  function flatDock() {
    flatQueued = false;
    if (!document.getElementById('goals-questionnaire-about')) return;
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
  new MutationObserver(scheduleFlat).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['d', 'viewBox'] });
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
    if (!block || t.closest('#fa-box,#ac-top,.gq-fallback,.fa-box')) return;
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
    const registered = authed();
    const real = [...document.querySelectorAll('#ac-top')].find(n => !n.classList.contains('gq-fallback'));
    ids.forEach((id, index) => {
      const block = document.getElementById('goals-questionnaire-' + id);
      if (!block) return;
      const toggle = block.querySelector(':scope>.gq-toggle') || build(block, id, index);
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
