/* Точные рецепты из catalog/*.json: состав в граммах, шаги и время. Перехватывает кнопку «Рецепт» у блюд, для которых в window.FOOD_RECIPES есть данные; остальные блюда обрабатывает food-recipe-ui.js. Кнопки имеют те же data-fr, что и в food-recipe-ui.js, чтобы получить SVG-иконки из food-ui-polish.js. */
(() => {
'use strict';
if (window.__foodRecipeExtra) return;
window.__foodRecipeExtra = true;
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const say = m => { try { toast(m); } catch (e) {} };
const dlgEl = () => document.getElementById('food-add-dialog');
const lavka = q => 'https://lavka.yandex.ru/search?text=' + encodeURIComponent(q);
const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent('рецепт ' + q);
const eda = q => 'https://eda.yandex.ru/search?text=' + encodeURIComponent(q);
const MEALS = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];
const nowMeal = () => { const h = new Date().getHours(); return h < 11 ? MEALS[0] : h < 16 ? MEALS[1] : h < 21 ? MEALS[2] : MEALS[3]; };
const favs = () => { try { return JSON.parse(localStorage.getItem('setup_fav_foods') || '[]'); } catch (e) { return []; } };
const isFav = n => favs().some(f => f && f.n === n);
function cardInfo() {
  const d = dlgEl();
  if (!d) return null;
  const p = Array.from(d.querySelectorAll('.fam-primary')).find(b => /^Добавить в/.test(b.textContent.trim()));
  const nm = d.querySelector('.fam-pname');
  if (!p || !nm) return null;
  const t = d.querySelector('#fam-title');
  const meal = t ? (t.textContent.split('·')[1] || '').trim() : '';
  return { d, p, name: nm.textContent.trim(), meal };
}
let rd = null;
function openRecipe(name, meal, r) {
  document.querySelectorAll('#fr-recipe').forEach(x => x.remove());
  rd = document.createElement('dialog');
  rd.id = 'fr-recipe';
  document.body.appendChild(rd);
  rd.addEventListener('click', e => { if (e.target === rd) rd.close(); });
  const d = dlgEl();
  const per = d && d.querySelector('.fam-per');
  const kc = d && d.querySelector('.fam-kcal b');
  const macros = per ? per.textContent.trim() : '';
  const kcal = kc ? kc.textContent.trim() + ' ккал в порции' : '';
  const fav = isFav(name);
  const ing = Array.isArray(r.ing) ? r.ing : [];
  const st = Array.isArray(r.st) ? r.st : [];
  rd.innerHTML =
    '<div class="fr-head"><div><div class="fr-eye">Рецепт</div><h2>' + E(name) + '</h2></div><button type="button" class="fr-x" data-fr="close" aria-label="Закрыть">✕</button></div>' +
    '<div class="fr-body"><div class="fr-meta">' + (r.tm ? '<span>⏱ ~' + r.tm + ' мин</span>' : '') + (r.g ? '<span>🍽 порция ' + r.g + ' г</span>' : '') + (kcal ? '<span>🔥 ' + E(kcal) + '</span>' : '') + (macros ? '<span>' + E(macros) + '</span>' : '') + '</div>' +
    '<div class="fr-h">Ингредиенты (на 1 порцию)</div>' +
    (ing.length ? '<ul class="fr-ing">' + ing.map(a => '<li><span>' + E(a[0]) + '</span><em>' + a[1] + ' г</em><a href="' + lavka(a[0]) + '" target="_blank" rel="noopener" title="Найти в Яндекс Лавке">🛒</a></li>').join('') + '</ul>' : '<div class="fr-note">Состав не задан.</div>') +
    '<div class="fr-h">Приготовление</div><ol class="fr-steps">' + st.map(s => '<li>' + E(s) + '</li>').join('') + '</ol>' +
    '<div class="fr-note">Количество продуктов и время указаны ориентировочно. КБЖУ рассчитаны по составу и не являются лабораторными данными.</div></div>' +
    '<div class="fr-foot">' +
    '<button type="button" class="fr-btn pri wide" data-fr="add">Добавить в ' + E(meal || nowMeal()) + '</button>' +
    '<button type="button" class="fr-btn' + (fav ? ' on' : '') + '" data-fr="fav2">' + (fav ? '♥ В избранном' : '♡ В избранное') + '</button>' +
    '<button type="button" class="fr-btn" data-fr="buy">🛒 Продукты в Лавке</button>' +
    '<button type="button" class="fr-btn" data-fr="yt">▶ Видео на YouTube</button>' +
    '<button type="button" class="fr-btn" data-fr="eda2">🛵 Заказать блюдо</button></div>';
  rd.__name = name;
  rd.__ing = ing;
  try { rd.showModal(); } catch (er) { rd.show(); }
}
let waiting = false;
function busy(b, on) {
  try { if (!b) return; b.style.opacity = on ? '.55' : ''; b.style.pointerEvents = on ? 'none' : ''; b.setAttribute('aria-busy', on ? 'true' : 'false'); } catch (e) {}
}
let down = null;
window.addEventListener('pointerdown', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-fr="recipe"]') : null;
  down = t ? { b: t, x: e.clientX, y: e.clientY, at: Date.now() } : null;
}, true);
window.addEventListener('pointerup', e => {
  const d0 = down; down = null;
  if (!d0 || d0.b.isConnected || Date.now() - d0.at > 1500) return;
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const nb = el && el.closest ? el.closest('[data-fr="recipe"]') : null;
  if (nb && nb !== d0.b) setTimeout(() => nb.click(), 0);
}, true);
function waitRecipes() {
  return new Promise(res => {
    if (window.FOOD_RECIPES_READY || !window.FOOD_RECIPES_PENDING) { res(); return; }
    let done = false, tm = 0;
    const fin = () => { if (done) return; done = true; clearTimeout(tm); document.removeEventListener('food-recipes-ready', fin); res(); };
    tm = setTimeout(() => { fin(); }, 2500);
    document.addEventListener('food-recipes-ready', fin);
  });
}
window.addEventListener('click', e => {
  const t = e.target;
  if (!t || !t.closest) return;
  const b = t.closest('[data-fr]');
  if (!b) return;
  if (rd && rd.isConnected && rd.contains(b)) {
    e.preventDefault();
    e.stopPropagation();
    const act = b.dataset.fr, name = rd.__name;
    if (act === 'close') rd.close();
    else if (act === 'add') { rd.close(); const c = cardInfo(); if (c) c.p.click(); }
    else if (act === 'fav2') {
      const fb = dlgEl() && dlgEl().querySelector('.fr-row [data-fr="fav"], .fr-actions [data-fr="fav"]');
      if (fb) fb.click();
      setTimeout(() => { const on = isFav(name); b.classList.toggle('on', on); b.textContent = on ? '♥ В избранном' : '♡ В избранное'; }, 80);
    }
    else if (act === 'buy') {
      const text = 'Продукты для «' + name + '»:\n' + rd.__ing.map(a => '• ' + a[0] + ' — ' + a[1] + ' г').join('\n');
      try { if (navigator.clipboard) navigator.clipboard.writeText(text); } catch (er) {}
      say('Список скопирован. Открываю Яндекс Лавку');
      const main = rd.__ing.slice().sort((a, c) => c[1] - a[1])[0];
      window.open(lavka(main ? main[0] : name), '_blank', 'noopener');
    }
    else if (act === 'yt') window.open(yt(name), '_blank', 'noopener');
    else if (act === 'eda2') window.open(eda(name), '_blank', 'noopener');
    return;
  }
  if (b.dataset.fr !== 'recipe') return;
  if (window.FOOD_RECIPES_PENDING && !window.FOOD_RECIPES_READY) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (waiting) return;
    waiting = true;
    say('Загружаю рецепт…');
    busy(b, true);
    waitRecipes().then(() => {
      waiting = false;
      busy(b, false);
      window.FOOD_RECIPES_PENDING = false;
      const d2 = dlgEl();
      const b2 = d2 && d2.querySelector('[data-fr="recipe"]');
      if (b2) b2.click();
    });
    return;
  }
  const d = dlgEl();
  const nm = d && d.querySelector('.fam-pname');
  const R = window.FOOD_RECIPES;
  const r = nm && R && R[norm(nm.textContent)];
  if (!r) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const c = cardInfo();
  openRecipe(nm.textContent.trim(), c ? c.meal : '', r);
}, true);
})();
