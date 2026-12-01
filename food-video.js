/* «Видео рецепта»: выбор YouTube или RuTube, последний выбор ставится первым; поиск по названию блюда. */
(() => {
'use strict';
if (window.__foodVideo) return;
window.__foodVideo = true;
const KEY = 'setup_video_prefs';
const SRV = [
  { id: 'yt', n: 'YouTube', d: 'Видеорецепты всего мира', c: '#ff0033', t: '#fff', l: '▶', u: q => 'https://www.youtube.com/results?search_query=' + q },
  { id: 'rt', n: 'RuTube', d: 'Русскоязычные видео', c: '#14d1ff', t: '#0a1914', l: 'R', u: q => 'https://rutube.ru/search/?query=' + q }
];
const last = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let sheet = null;
function ensure() {
  if (sheet) return sheet;
  const base = document.getElementById('food-delivery-style');
  if (base && !document.getElementById('food-video-base')) {
    const s = document.createElement('style');
    s.id = 'food-video-base';
    s.textContent = base.textContent.replace(/#fd-sheet/g, '#fv-sheet');
    document.head.appendChild(s);
  }
  sheet = document.createElement('dialog');
  sheet.id = 'fv-sheet';
  document.body.appendChild(sheet);
  sheet.addEventListener('click', e => {
    if (e.target === sheet) { sheet.close(); return; }
    if (e.target.closest('[data-fv-close]')) { sheet.close(); return; }
    const row = e.target.closest('[data-fv]');
    if (!row) return;
    const s = SRV.find(x => x.id === row.dataset.fv);
    if (!s) return;
    try { localStorage.setItem(KEY, s.id); } catch (er) {}
    window.open(s.u(encodeURIComponent(sheet.__name + ' рецепт')), '_blank', 'noopener');
    sheet.close();
  });
  return sheet;
}
function open(name) {
  ensure();
  const l = last();
  const list = SRV.slice().sort((a, b) => (b.id === l) - (a.id === l));
  sheet.__name = name;
  sheet.innerHTML = '<div class="fd-grab"></div><div class="fd-head"><div><div class="fd-eye">Видео</div><h3>Где смотреть</h3><div class="fd-dish">«' + E(name) + '»</div></div><button type="button" class="fd-x" data-fv-close aria-label="Закрыть">✕</button></div>' +
    '<div class="fd-list">' + list.map((s, i) => '<button type="button" class="fd-row' + (i === 0 && l ? ' top' : '') + '" data-fv="' + s.id + '"><span class="fd-badge" style="background:' + s.c + ';color:' + s.t + '">' + s.l + '</span><span class="fd-t"><b>' + s.n + '</b><small>' + s.d + '</small></span>' + (i === 0 && l ? '<span class="fd-tag">Ваш выбор</span>' : '<i class="fd-arrow"></i>') + '</button>').join('') + '</div>' +
    '<div class="fd-note">Откроется поиск видео по названию блюда.</div>';
  if (!sheet.open) sheet.showModal();
}
window.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-fr="yt"]');
  if (!b) return;
  const rec = document.getElementById('fr-recipe');
  const h = rec && rec.querySelector('.fr-head h2');
  const name = (rec && (rec.__name || (h && h.textContent.trim()))) || '';
  if (!name) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  open(name);
}, true);
})();
