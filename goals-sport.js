/* Set-Up.pro: анкета «Спорт и тренировки» v2 (блок 3 в «Моих целях»). Данные и правила ветвления — sport-profile.js */
(() => {
  const scriptSrc = (() => { try { return document.currentScript && document.currentScript.src || ''; } catch (e) { return ''; } })();
  const query = (() => { try { return new URL(scriptSrc).search || '?v=1'; } catch (e) { return '?v=1'; } })();
  function boot() {
    if (window.foodSportQuestionnaireV2) return;
    window.foodSportQuestionnaireV2 = true;
    const P = window.SetUpSportProfile;
    const e2 = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const say = t => { try { toast(t); } catch (e) {} };
    let memo = null, extraOpen = false;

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
    function blockHtml(block, a) {
      let html = '', last = '';
      for (const f of P.FIELDS) {
        if (f.block !== block || !P.isShown(f, a)) continue;
        if (f.group && f.group !== last) {
          if (!last) html += '<h4 class="sq-sub">6. Уточни по главным направлениям</h4>';
          last = f.group; const d = P.DIRS.find(x => x.id === f.group);
          html += '<h4 class="sq-group"><span aria-hidden="true">' + d.icon + '</span> ' + e2(d.label) + '</h4>';
        }
        html += fieldHtml(f, a);
      }
      return html;
    }
    function rootHtml(a) {
      const v = P.validate(a), blockers = P.blockers(a), gentle = P.get(a).gentle;
      const status = v.complete ? '<p class="sq-status ok">✅ Этого достаточно, чтобы ИИ собрал конкретную тренировку под тебя.</p>' : '<p class="sq-status">Осталось заполнить: ' + e2(v.missing.slice(0, 6).join(', ')) + (v.missing.length > 6 ? '…' : '') + '</p>';
      const notes = v.errors.map(x => '<p class="sq-status warn">' + e2(x) + '</p>').join('') + blockers.map(x => '<p class="sq-status warn">' + e2(x) + '</p>').join('') + (gentle && !blockers.length ? '<p class="sq-status">Учтём ограничения: план будет щадящим, с предупреждениями. Это не лечение и не реабилитация.</p>' : '');
      return '<div id="sport-q"><p class="mu">💡 Умная анкета показывает только то, что относится к тебе. Выбрал направление — видишь уточнения только по нему.</p>' +
        '<section class="sq-block"><h3>🟢 Основной блок</h3><p class="subtle">Без него ИИ не соберёт тренировку. ~1–2 минуты.</p>' + blockHtml('main', a) + status + notes + '</section>' +
        '<details class="sq-block" id="sq-extra"' + (extraOpen ? ' open' : '') + '><summary>🔵 Дополнительный блок — для супер-персонализации (можно пропустить)</summary>' + blockHtml('extra', a) + '</details>' +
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
      extraOpen = !!host.querySelector('#sq-extra')?.open;
      const y = window.scrollY; host.outerHTML = rootHtml(a); window.scrollTo(0, y);
    });
    document.addEventListener('click', event => {
      const done = event.target.closest && event.target.closest('[data-sq-done]');
      if (done) { if (typeof window.foodSaveQuestionnaireBlock === 'function') window.foodSaveQuestionnaireBlock('sport'); return; }
      const more = event.target.closest && event.target.closest('[data-sq-more]');
      if (more) { const d = document.getElementById('sq-extra'); if (d) { d.open = true; extraOpen = true; d.scrollIntoView({behavior:'smooth', block:'start'}); } }
    });
    document.addEventListener('toggle', event => { if (event.target && event.target.id === 'sq-extra') extraOpen = event.target.open; }, true);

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
    style.textContent = '#goals-questionnaire-sport [hidden]{display:none!important}#sport-q .sq-block{margin:16px 0;padding:16px;border:1px solid #2E7D46;border-radius:18px;background:#EAF7EE;color:#1F2937;color-scheme:light;--tx:#1F2937;--mu:#4B5563;--ac:#2E7D46;--ac2:#EAF7EE;--ln:rgba(31,41,55,.16)}#sport-q .sq-block :is(label,legend,.chk,summary,h3,h4){color:#1F2937}#sport-q .sq-block :is(.subtle,small){color:#4B5563}#sport-q .sq-block :is(input[type=text],input[type=date],select){background:rgba(255,255,255,.72);color:#1F2937}#sport-q .sq-block input[type=radio],#sport-q .sq-block input[type=checkbox]{width:auto;flex:none;margin-top:5px;accent-color:#2E7D46}#sport-q summary{cursor:pointer;font-weight:600;font-size:16px}#sport-q .sq-block h3{margin:0 0 4px}#sport-q .sq-sub{margin:18px 0 6px;font-size:16px}#sport-q .sq-group{margin:16px 0 4px;padding-top:10px;border-top:1px solid rgba(31,41,55,.16);font-size:17px}#sport-q .sport-question{border:0;margin:14px 0;padding:0}#sport-q .sport-question legend{font-weight:600;margin-bottom:4px}#sport-q .sport-question .chk{display:flex;align-items:flex-start;gap:8px;padding:7px 0}#sport-q .sq-status{margin:14px 0 4px;font-size:14px}#sport-q .sq-status.ok{color:#1d6b38;font-weight:600}#sport-q .sq-status.warn{color:#9a3412;font-weight:600}#sport-q .sq-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:8px}@media(max-width:600px){#sport-q .sq-actions{grid-template-columns:1fr}}';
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
