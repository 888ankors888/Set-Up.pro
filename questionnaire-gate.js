(() => {
  'use strict';
  if (window.foodQuestionnaireGate) return;
  window.foodQuestionnaireGate = true;
  const ids = ['about', 'nutrition', 'sport', 'habits'];
  const titles = { about: 'О вас', nutrition: 'Питание', sport: 'Спорт', habits: 'Привычки' };
  const LOCK_TEXT = 'Можно заполнить после регистрации';
  const CHEV = '<svg class="gq-chev" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const LOCK = '<svg class="gq-lockic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const open = new Set(['about']);
  const authed = () => { try { return !!JSON.parse(localStorage.getItem('setup_auth')); } catch (e) { return false; } };
  const style = document.createElement('style');
  style.id = 'goals-questionnaire-gate-style';
  style.textContent = '.goals-questionnaire-block{position:relative}.goals-questionnaire-block>.eyebrow,.goals-questionnaire-block>h2{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.gq-toggle{display:flex;align-items:center;gap:12px;width:100%;padding:2px 0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.gq-tx{flex:1;min-width:0}.gq-n{display:block;font-size:12px;opacity:.7}.gq-t{display:block;font-size:22px;font-weight:700;line-height:1.25}.gq-toggle svg{flex:none}.gq-chev{transition:transform .2s}.goals-questionnaire-block:not(.gq-closed) .gq-chev{transform:rotate(180deg)}.gq-locked .gq-toggle{opacity:.7}.gq-lock{display:none;margin:8px 0 0;font-size:13px;color:var(--mu)}.gq-msg>.gq-lock{display:block!important}.gq-closed>:not(.gq-toggle):not(.gq-lock){display:none!important}.gq-prereg>:not(.gq-toggle):not(.gq-reg):not(.gq-fallback){display:none!important}.gq-prereg>.gq-toggle{cursor:default}.gq-prereg .gq-chev{display:none}.gq-reg,.gq-fallback{margin:14px 0 0}';
  document.head.appendChild(style);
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
    const top = document.getElementById('ac-top');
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
      if (prereg && top) {
        if (fallback) fallback.remove();
        if (top.parentElement !== block) {
          top.classList.add('gq-reg');
          block.insertBefore(top, block.querySelector(':scope>.gq-lock').nextSibling);
        }
      } else if (prereg && !fallback) {
        const box = document.createElement('div');
        box.className = 'gq-fallback';
        box.innerHTML = '<p class="mu">Войдите в аккаунт или создайте новый — нужны только логин и пароль.</p><div class="tools"><button type="button" class="btn" data-gq-auth="register">Зарегистрироваться</button><button type="button" class="btn s" data-gq-auth="login">Войти</button></div>';
        block.insertBefore(box, block.querySelector(':scope>.gq-lock').nextSibling);
      } else if (!prereg && fallback) fallback.remove();
    });
  }
  document.addEventListener('click', e => {
    const auth = e.target.closest && e.target.closest('[data-gq-auth]');
    if (auth) {
      if (window.setupAccount && window.setupAccount.open) window.setupAccount.open(auth.dataset.gqAuth);
      else { try { toast('Сервис аккаунтов пока недоступен'); } catch (err) {} }
      return;
    }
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
