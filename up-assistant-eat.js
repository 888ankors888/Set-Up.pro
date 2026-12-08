/* Помощник: «что съесть?». Бывшая кнопка «Что съесть?» из «Энергии дня»: совет по текущему балансу КБЖУ + список блюд.
   Хук вызывается из process() помощника (up-assistant.js): food-mic.js при загрузке подставляет перед «const meal = mealOf(t);»
   вызов window.__upEat(t). Возвращает текст ответа или null. Блюда показываются списком и кнопками-подсказками (.as-c);
   выбор блюда (кнопкой, номером или «первое») открывает его в каталоге добавления. */
(() => {
'use strict';
if (window.__upEat) return;
const norm = t => String(t || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => Math.max(0, Number(n) || 0), valid = n => Number.isFinite(Number(n)) && Number(n) > 0;
const fmt = n => Number(n).toLocaleString('ru-RU', { maximumFractionDigits: 1 });
const wait = ms => new Promise(r => setTimeout(r, ms));
const pad = n => String(n).padStart(2, '0');
const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const nowMeal = () => { const h = new Date().getHours(); return h < 11 ? 'Завтрак' : h < 16 ? 'Обед' : h < 21 ? 'Ужин' : 'Перекус'; };
const mealIn = t => /завтрак/.test(t) ? 'Завтрак' : /обед/.test(t) ? 'Обед' : /ужин/.test(t) ? 'Ужин' : /перекус|полдник|перекуш/.test(t) ? 'Перекус' : null;
const INTENT = /(что (мне |бы |такого )*(съесть|поесть|скушать|покушать|кушать|приготовить)|чем (перекусить|поужинать|пообедать|позавтракать)|что (на|к) (завтрак|обед|ужин|перекус)|посоветуй (еду|блюд|что|чем)|подскажи (блюд|что (поесть|съесть))|идеи (для )?(еды|блюд|ужина|обеда|завтрака|перекуса))/;
const DEFAULT_CHIPS = ['Пройти обучение', 'Записать завтрак', 'Где отчёты?', 'Добавить тренировку', 'Где вода?', 'Что съесть?', 'Как работает голосовой ввод?'];
const DISHES = [['Филе индейки с бурым рисом', 'Постный белок + сложные углеводы', 330, 35, 3.5, 39], ['Творог 0% с ягодами', 'Минимум жиров', 145, 26, .6, 9.5], ['Креветки и киноа', 'Лёгкий белок', 275, 31, 2.8, 31], ['Омлет из белков со шпинатом', 'Белковый вариант', 92, 19, .4, 2.2], ['Куриная грудка с брокколи', 'Белок и овощи', 195, 34, 2.4, 9], ['Тунец с огурцом и зеленью', 'Белковый вариант', 148, 32, 1.2, 3], ['Овсянка с творогом и ягодами', 'Вариант завтрака', 340, 24, 6.5, 46], ['Куриная грудка с гречкой', 'Белок и гарнир', 363, 38.2, 5.4, 38.4], ['Индейка с овощами', 'Белок и овощи', 235, 33, 4.5, 15]];
let pending = null, seed = 0;

function goals() {
  const p = S.profile, b = p.bodyGoal || p.goal, t = { ...targets({ ...p, goal: ({ cut: 'lose', recomp: 'maintain', reverse: 'maintain' })[b] || b }) }, f = p.nutritionGoalSettings?.proteinFactor;
  if (p.nutritionGoals?.includes('protein') && Number.isFinite(f) && f >= .5 && f <= 3 && p.w > 0) t.p = Math.round(p.w * f);
  return t;
}
function build(meal0) {
  const today = todayKey(), t = goals(), v = tot(today), k = num(v.kcal ?? v.k), g = Number(t.kcal ?? t.k), has = valid(g), pct = has ? k / g * 100 : 0;
  const fp = valid(t.f) ? num(v.f) / t.f * 100 : null, pp = valid(t.p) ? num(v.p) / t.p * 100 : null;
  let text, pool;
  if (!has) { text = 'Дневной ориентир не задан, поэтому покажу примеры блюд без персонального подбора.'; pool = [6, 7, 8]; }
  else if (k === 0) { text = 'День пока пуст: добавьте первый приём пищи. Вот несколько идей для начала.'; pool = [6, 7, 8]; }
  else if (k > g) { text = 'Записанный итог выше ориентира на ' + fmt(k - g) + ' ккал. Это не повод пропускать еду: ориентируйтесь также на голод и самочувствие.'; pool = [4, 7, 8]; }
  else if (fp !== null && fp >= 80) { text = fp > 100 ? 'Жиры выше дневного ориентира на ' + fmt(num(v.f) - t.f) + ' г. На следующий приём можно взять белок с гарниром без большого количества масла.' : 'Жиры почти выбраны (осталось ' + fmt(Math.max(0, t.f - num(v.f))) + ' г): лучше постный белок и сложные углеводы.'; pool = fp > 100 ? [3, 4, 5] : [0, 1, 2]; }
  else if (pp !== null && pct - pp >= 20) { text = 'Белок отстаёт от темпа калорий: до дневного ориентира ' + fmt(Math.max(0, t.p - num(v.p))) + ' г. Ниже варианты с белком.'; pool = [1, 4, 5]; }
  else { text = 'До дневного ориентира осталось ' + fmt(g - k) + ' ккал. Вот идеи для следующего приёма пищи.'; pool = [7, 8, 6]; }
  const logged = (S.entries || []).filter(e => e.date === today);
  const meal = meal0 || (['Завтрак', 'Обед', 'Ужин', 'Перекус'].includes(nowMeal()) ? nowMeal() : 'Перекус');
  let sug = null;
  try { sug = window.FoodSuggest && window.FoodSuggest.pick({ S, day: today, meal, t: { kcal: g, p: t.p, f: t.f, c: t.c }, v: { kcal: k, p: num(v.p), f: num(v.f), c: num(v.c) }, goalKey: (S.profile.bodyGoal || S.profile.goal), loggedMeals: logged.map(e => e.meal), seed }); } catch (e) { sug = null; }
  const items = sug && sug.items && sug.items.length ? sug.items : pool.map(i => DISHES[i]);
  return { text, items, meal };
}
function setChips(list) {
  const c = document.querySelector('#as-panel .as-c');
  if (c) c.innerHTML = list.map(x => '<button type="button" data-c="' + E(x) + '">' + E(x) + '</button>').join('');
}
function reply(b) {
  pending = { items: b.items, meal: b.meal, ts: Date.now() };
  setTimeout(() => setChips(b.items.map(d => d[0]).concat('Другие варианты')), 80);
  return b.text + '\n\nДля «' + b.meal + '»:\n' + b.items.map((d, i) => (i + 1) + '. ' + d[0] + ' — ≈ ' + fmt(d[2]) + ' ккал · Б ' + fmt(d[3]) + ' · Ж ' + fmt(d[4]) + ' · У ' + fmt(d[5])).join('\n') + '\n\nНажмите на блюдо или назовите номер: открою его в каталоге для добавления. КБЖУ ориентировочные, зависят от рецепта и порции.';
}

function goDiary() {
  let inDiary = false;
  try { inDiary = tab === 'diary'; } catch (e) {}
  const cp = document.getElementById('setup-chat-page');
  const chatOpen = !!(cp && !cp.hidden);
  if (inDiary && !chatOpen) return wait(80);
  const b = Array.from(document.querySelectorAll('#nav button')).find(x => /дневник|питани|еда|food|diary|eat/i.test((x.textContent || '') + ' ' + (x.dataset.setupDestination || '')));
  if (b) { try { b.click(); } catch (e) {} } else { try { tab = 'diary'; render(); } catch (e) {} }
  return wait(700);
}
async function runOpen(d, meal) {
  const x = document.querySelector('#as-panel .as-x');
  if (x) x.click();
  const ff = document.getElementById('ff-sheet');
  if (ff && ff.open) { try { ff.close(); } catch (e) {} }
  await goDiary();
  try { day = todayKey(); } catch (e) {}
  try { render(); } catch (e) {}
  await wait(200);
  if (typeof window.foodOpenMealWindow !== 'function') return;
  window.foodOpenMealWindow(meal);
  await wait(260);
  const inp = document.getElementById('fam-input');
  if (!inp) return;
  inp.value = d[0];
  inp.dispatchEvent(new Event('input', { bubbles: true }));
  await wait(420);
  const r = Array.from(document.querySelectorAll('#food-add-dialog .fam-row[data-act="pick"]')).find(el => el.dataset.key === d[0]);
  if (r) r.click();
  else inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
}
function openDish(d, meal) {
  const p = pending;
  pending = null;
  setTimeout(() => setChips(DEFAULT_CHIPS), 80);
  setTimeout(() => { runOpen(d, meal || (p && p.meal) || nowMeal()).catch(() => {}); }, 400);
  return 'Открываю «' + d[0] + '» в каталоге: ' + (meal || (p && p.meal) || nowMeal()) + '. Проверьте порцию и нажмите «Добавить».';
}
function pickIndex(t) {
  if (t.length > 40) return -1;
  const m = /^(?:номер\s*)?([1-9])(?:\s*[ео]?[ейюя]?)?$/.exec(t);
  if (m) return Number(m[1]) - 1;
  if (/перв/.test(t)) return 0;
  if (/втор/.test(t)) return 1;
  if (/трет/.test(t)) return 2;
  if (/четв[её]рт/.test(t)) return 3;
  return -1;
}

window.__upEat = t => {
  try {
    if (pending && Date.now() - pending.ts < 900000) {
      const byName = pending.items.findIndex(d => norm(d[0]) === t);
      if (byName >= 0) return openDish(pending.items[byName], pending.meal);
      if (/^(другие|другое|еще|ещё)/.test(t)) { seed++; return reply(build(pending.meal)); }
      const i = pickIndex(t);
      if (i >= 0 && pending.items[i]) return openDish(pending.items[i], pending.meal);
    }
    if (INTENT.test(t)) { seed = 0; return reply(build(mealIn(t))); }
  } catch (e) {}
  return null;
};
})();
