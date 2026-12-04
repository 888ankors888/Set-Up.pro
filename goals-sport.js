/* Set-Up.pro: анкета «Спорт и тренировки» v2 (блок 3 в «Моих целях»). Данные и правила ветвления — sport-profile.js. Оформление — как у блока «Питание». */
(() => {
  const scriptSrc = (() => { try { return document.currentScript && document.currentScript.src || ''; } catch (e) { return ''; } })();
  const query = (() => { try { return new URL(scriptSrc).search || '?v=1'; } catch (e) { return '?v=1'; } })();
  function boot() {
    if (window.foodSportQuestionnaireV2) return;
    window.foodSportQuestionnaireV2 = true;
    const P = window.SetUpSportProfile;
    const e2 = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const say = t => { try { toast(t); } catch (e) {} };
    let memo = null;
    const openCards = new Set(['goal']), seen = new Set();
    const MAIN_CARDS = [
      ['goal', '🎯', 'Направления и цель', ['directions', 'directions_other', 'goal']],
      ['place', '📍', 'Где и сколько', ['places', 'places_other', 'minutes']],
      ['health', '🛡️', 'Здоровье', ['limits', 'limits_other']]
    ];
    const EXTRA_CARDS = [
      ['rhythm', '📅', 'Мой ритм', ['freq', 'time']],
      ['event', '🏁', 'Цели и события', ['tryNew', 'event', 'event_date', 'event_detail']],
      ['recover', '💤', 'Восстановление и мотивация', ['recovery', 'motivation']],
      ['talk', '💬', 'Общение и барьеры', ['tone', 'barriers']]
    ];

    function fieldHtml(f, a) {
      const id = 'sq-' + f.key, v = a[f.key];
      if (f.type === 'radio' || f.type === 'check') {
        const opts = P.visibleOpts(f, a);
        return '<fieldset class="sport-question" data-sq="' + f.key + '"><legend>' + e2(f.title) + '</legend>' + (f.hint ? '<p class="subtle">' + e2(f.hint) + '</p>' : '') +
          opts.map(([val, label], i) => '<label class="chk"><input type="' + (f.type === 'check' ? 'checkbox' : 'radio') + '" name="' + id + '" id="' + id + '-' + i + '" data-sq-key="' + f.key + '" value="' + e2(val) + '"' + ((f.type === 'check' ? Array.isArray(v) && v.includes(val) : v === val) ? ' checked' : '') + '>' + e2(label) + '</label>').join('') + '</fieldset>';
      }
      const isDate = f.type === 'date';
      return '<div class="sport-question" data-sq="' + f.key + '"><label for="' + id + '">' + e2(f.title) + '</label><input id="' + id + '" type="' + (isDate ? 'date' : 'text') + '" data-sq-key="' + f.key + '" ' + (isDate ? 'min="' + e2(today()) + '"' : 'maxlength="300"') + ' value="' + e2(v || '') + '"></div>';
    }
    function done(fields, a) {
      const need = fields.filter(f => f.type !== 'text' && f.type !== 'date');
      return need.length > 0 && need.every(f => f.type === 'radio' ? !!a[f.key] : (a[f.key] || []).length > 0);
    }
    function cardHtml(id, icon, title, fields, a) {
      if (!fields.length) return '';
      if (!seen.has(id)) { seen.add(id); if (id.indexOf('dir:') === 0) openCards.add(id); }
      return '<details class="sport-category" data-card="' + id + '"' + (openCards.has(id) ? ' open' : '') + '><summary><span aria-hidden="true">' + icon + '</span><span>' + e2(title) + '</span><span class="sq-tick" aria-hidden="true">' + (done(fields, a) ? '✓' : '') + '</span><span aria-hidden="true">⌄</span></summary><div data-sq-card="' + id + '">' + fields.map(f => fieldHtml(f, a)).join('') + '</div></details>';
    }
    function fieldsOf(keys, a) { return keys.map(k => P.FIELD[k]).filter(f => f && P.isShown(f, a)); }
    function mainCards(a) {
      let html = MAIN_CARDS.map(([id, icon, title, keys]) => cardHtml(id, icon, title, fieldsOf(keys, a), a)).join('');
      for (const d of P.DIRS) {
        if (!P.sel(a).includes(d.id)) continue;
        html += cardHtml('dir:' + d.id, d.icon, d.label, P.FIELDS.filter(f => f.group === d.id && P.isShown(f, a)), a);
      }
      return html;
    }
    function extraCards(a) { return EXTRA_CARDS.map(([id, icon, title, keys]) => cardHtml(id, icon, title, fieldsOf(keys, a), a)).join(''); }
    function rootHtml(a) {
      const v = P.validate(a), blockers = P.blockers(a), gentle = P.get(a).gentle;
      const status = v.complete ? '<p class="sq-status ok">✅ Этого достаточно, чтобы ИИ собрал конкретную тренировку под тебя.</p>' : '<p class="sq-status">Осталось заполнить: ' + e2(v.missing.slice(0, 6).join(', ')) + (v.missing.length > 6 ? '…' : '') + '</p>';
      const notes = v.errors.map(x => '<p class="sq-status warn">' + e2(x) + '</p>').join('') + blockers.map(x => '<p class="sq-status warn">' + e2(x) + '</p>').join('') + (gentle && !blockers.length ? '<p class="sq-status">Учтём ограничения: план будет щадящим, с предупреждениями. Это не лечение и не реабилитация.</p>' : '');
      const extra = extraCards(a);
      return '<div id="sport-q"><p class="mu">Умная анкета показывает только то, что относится к тебе. Выбрал направление — видишь уточнения только по нему.</p>' +
        '<h3 class="sq-head">🟢 Основной блок</h3><p class="subtle">Без него ИИ не соберёт тренировку. ~1–2 минуты.</p><div class="sport-categories">' + mainCards(a) + '</div>' + status + notes +
        (extra ? '<h3 class="sq-head" id="sq-extra-head">🔵 Дополнительный блок</h3><p class="subtle">Для супер-персонализации. Можно пропустить.</p><div class="sport-categories">' + extra + '</div>' : '') +
        '<div class="sq-actions"><button type="button" class="btn s" data-sq-done>Готово</button><button type="button" class="btn s" data-sq-more>Хочу супер-персонализацию →</button></div></div>';
    }
    function collect(host) {
      const raw = {};
      host.querySelectorAll('[data-sq-key]').forEach(n => {
        const k = n.dataset.sqKey, f = P.FIELD[k]; if (!f) return;
        if (f.type === 'check') { raw[k] = raw[k] || []; if (n.checked) raw[k].push(n.value); }
        else if (f.type === 'radio') { if (n.checked) raw[k] = n.value; else if (!(k in raw)) raw[k] = ''; }
        else raw[k] = n.value;
      });
      memo = {...(memo || {}), ...raw};
      return P.normalize(memo);
    }
    function current() { const host = document.getElementById('sport-q'); return host ? collect(host) : P.normalize(memo || P.stored()); }
    function syncLegacy(a) {
      if (!a || !(a.directions || []).length) return;
      const L = P.toLegacy(a), set = (id, v) => { const n = document.getElementById(id); if (n && v !== undefined && v !== '') n.value = v; };
      set('sp-level', L.level); set('sp-goal', L.goal); set('sp-place', L.place); set('sp-equipment', L.equipment); set('sp-minutes', L.minutes); set('sp-restrictions', L.restrictions);
      if (L.days) document.querySelectorAll('.sp-day').forEach(n => { n.checked = L.days.includes(Number(n.value)); });
      const en = document.getElementById('sp-enabled'); if (en) en.checked = true;
    }

    const previousForm = formView;
    formView = function () {
      const template = document.createElement('template'); template.innerHTML = previousForm();
      const root = template.content, block = root.querySelector('#goals-questionnaire-sport'); if (!block) return template.innerHTML;
      memo = {...P.stored()};
      const old = document.createElement('div'); old.hidden = true; old.id = 'sports-legacy-fields';
      while (block.firstChild) old.appendChild(block.firstChild);
      old.querySelector('#goals-questionnaire-sport-title')?.remove();
      block.appendChild(old);
      block.insertAdjacentHTML('beforeend', '<div class="eyebrow">Блок 3 из 4</div><h2 id="goals-questionnaire-sport-title">Спорт и тренировки</h2>' + rootHtml(P.normalize(memo)));
      return template.innerHTML;
    };

    document.addEventListener('change', event => {
      const t = event.target, host = t.closest && t.closest('#sport-q');
      if (!host || !t.dataset || !t.dataset.sqKey) return;
      const f = P.FIELD[t.dataset.sqKey];
      if (f && f.type === 'check' && t.checked) {
        const nodes = [...host.querySelectorAll('[data-sq-key="' + f.key + '"]')], ex = f.exclusive || [];
        if (ex.includes(t.value)) nodes.forEach(n => { if (n !== t) n.checked = false; });
        else nodes.forEach(n => { if (ex.includes(n.value)) n.checked = false; });
        if (f.max && nodes.filter(n => n.checked).length > f.max) { t.checked = false; say('Можно выбрать не больше ' + f.max); }
      }
      const a = collect(host);
      syncLegacy(a);
      if (t.type === 'text' || t.type === 'date') return;
      const y = window.scrollY; host.outerHTML = rootHtml(a); window.scrollTo(0, y);
    });
    document.addEventListener('click', event => {
      const ok = event.target.closest && event.target.closest('[data-sq-done]');
      if (ok) { if (typeof window.foodSaveQuestionnaireBlock === 'function') window.foodSaveQuestionnaireBlock('sport'); return; }
      const more = event.target.closest && event.target.closest('[data-sq-more]');
      if (more) {
        const head = document.getElementById('sq-extra-head');
        const first = document.querySelector('#sport-q details[data-card="rhythm"]');
        if (first) { first.open = true; openCards.add('rhythm'); }
        (head || first)?.scrollIntoView({behavior:'smooth', block:'start'});
      }
    });
    document.addEventListener('toggle', event => {
      const d = event.target;
      if (d && d.matches && d.matches('#sport-q details[data-card]')) { if (d.open) openCards.add(d.dataset.card); else openCards.delete(d.dataset.card); }
    }, true);

    window.foodCollectSport = function (profile, sportsProfile) {
      const a = current(), v = P.validate(a);
      if (v.errors.length) throw Error(v.errors[0]);
      Object.assign(sportsProfile, P.toLegacy(a));
      sportsProfile.questionnaireAnswers = a;
      return {version: 2, answers: a, complete: v.complete};
    };
    const previousGenerate = window.sportsGenerate;
    if (typeof previousGenerate === 'function') window.sportsGenerate = function (...args) {
      const g = P.get(P.stored());
      if (!g.complete) { say('Заполните основной блок спортивной анкеты в «Моих целях»: ' + g.missing.slice(0, 3).join(', ')); return; }
      if (g.blockers.length) { say(g.blockers[0]); return; }
      return previousGenerate.apply(this, args);
    };
    const previousRender = render;
    render = function () { previousRender.apply(this, arguments); try { syncLegacy(current()); } catch (e) {} };

    const style = document.createElement('style');
    style.id = 'goals-sport-v2-style';
    const S1 = '#goals-questionnaire-sport #sport-q ';
    style.textContent = '#goals-questionnaire-sport [hidden]{display:none!important}' +
      S1 + '.sport-categories{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:10px 0}' +
      S1 + '.sport-category{--section-bg:#F2F7E5;--section-accent:#637D25;--tx:#1F2937;--mu:#4B5563;--ac:var(--section-accent);--ac2:var(--section-bg);--site-field:rgba(255,255,255,.72);--ln:rgba(31,41,55,.16);margin:0!important;padding:0!important;border:1px solid var(--section-accent)!important;border-radius:18px;align-self:start;background:var(--section-bg)!important;color:#1F2937;color-scheme:light}' +
      S1 + '.sport-category>summary{display:flex;align-items:center;gap:12px;padding:16px;list-style:none;color:#1F2937;cursor:pointer}' +
      S1 + '.sport-category>summary::-webkit-details-marker{display:none}' +
      S1 + '.sport-category>summary>span:first-child{font-size:30px;display:grid;place-items:center;min-width:52px;height:52px;border-radius:16px;background:rgba(255,255,255,.55);border:1px solid var(--section-accent)}' +
      S1 + '.sport-category>summary>span:nth-child(2){flex:1}' +
      S1 + '.sport-category>summary>.sq-tick{color:var(--section-accent);font-weight:700}' +
      S1 + '.sport-category>[data-sq-card]{padding:0 16px 16px}' +
      S1 + '.sport-category :is(input[type=text],input[type=date],select){background:rgba(255,255,255,.72);color:#1F2937}' +
      S1 + '.sport-category :is(label,small,.subtle){color:#4B5563}' +
      S1 + '.sport-category :is(legend,.chk){color:#1F2937}' +
      S1 + '.sport-category :is(input[type=checkbox],input[type=radio]){accent-color:var(--section-accent);width:auto;flex:none;margin-top:5px}' +
      S1 + '.sport-question{border:0;margin:14px 0;padding:0}' +
      S1 + '.sport-question legend{font-weight:600;margin-bottom:4px}' +
      S1 + '.sport-question .chk{display:flex;align-items:flex-start;gap:8px;padding:8px 0}' +
      S1 + '.sq-head{margin:20px 0 4px}' +
      S1 + '.sq-status{margin:12px 0 4px;font-size:14px}' + S1 + '.sq-status.ok{color:#1d6b38;font-weight:600}' + S1 + '.sq-status.warn{color:#9a3412;font-weight:600}' +
      S1 + '.sq-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:16px}' +
      '@media(max-width:700px){' + S1 + '.sport-categories,' + S1 + '.sq-actions{grid-template-columns:1fr}}';
    document.head.appendChild(style);
    render();
  }
  if (window.SetUpSportProfile) boot();
  else {
    const s = document.createElement('script');
    s.src = new URL('sport-profile.js' + query, document.baseURI).href;
    s.onload = boot;
    s.onerror = () => { try { toast('Не удалось загрузить спортивную анкету. Обновите страницу'); } catch (e) { } };
    document.head.appendChild(s);
  }
})();
