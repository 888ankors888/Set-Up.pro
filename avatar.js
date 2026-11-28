/* Аватар: 25 готовых, своё фото или селфи, тематическая обработка через ИИ. */
(() => {
'use strict';
if (window.setupAvatar) return;
const API = 'https://food-pro-api.onrender.com', KEY = 'setup_avatar';
const PRESETS = [['🦊','#ff9a3c','#ff5e62'],['🐼','#d9e2ec','#7b8794'],['🐱','#ffd36e','#f08c3a'],['🐶','#c9a27a','#7a5230'],['🦁','#ffcf4d','#d9822b'],['🐯','#ffb347','#c2410c'],['🐨','#b8c4d0','#6b7c93'],['🐸','#b8ff2c','#2f9e44'],['🐵','#e0b080','#8a5a3b'],['🦄','#f9a8ff','#7c6cff'],['🐙','#ff8fb1','#a83279'],['🦉','#c9b08a','#6b4e2e'],['🐧','#38e8ff','#1d4e89'],['🐰','#ffd6e8','#e56b9f'],['🐻','#b07a4f','#4a2c14'],['🦅','#8fd3ff','#2b5876'],['🐺','#9aa5b1','#323f4b'],['🐲','#7dff9b','#0b6e4f'],['🚀','#38e8ff','#1a1a6e'],['⚡','#fff36b','#ff8a00'],['🔥','#ff9a3c','#c1121f'],['🌿','#b8ff2c','#0b6e4f'],['💪','#ffb199','#e5383b'],['🧘','#bb6bd9','#3a1c71'],['🏃','#38e8ff','#00a86b']];
const THEMES = [['anime','🌸','Аниме'],['pixar','🎬','3D-мульт'],['cyberpunk','🌆','Киберпанк'],['hero','🦸','Супергерой'],['fantasy','⚔️','Фэнтези'],['space','🚀','Космонавт'],['watercolor','🎨','Акварель'],['pixel','👾','Пиксель-арт'],['synthwave','🌅','Синтвейв'],['sport','🏋️','Спорт-постер']];
const get = () => { try { const v = localStorage.getItem(KEY) || ''; return v === 'none' ? '' : v; } catch (e) { return ''; } };
const set = v => { try { localStorage.setItem(KEY, v || 'none'); } catch (e) { if (typeof toast === 'function') toast('Не удалось сохранить аватар'); } };
function html(size, v) {
  v = v === undefined ? get() : v; const st = `width:${size}px;height:${size}px;border-radius:50%;flex:none;`;
  if (v.startsWith('data:')) return `<img class="av" alt="Аватар" src="${v}" style="${st}object-fit:cover;border:2px solid #b8ff2c">`;
  const p = v.startsWith('p:') ? PRESETS[+v.slice(2)] : null;
  if (p) return `<div class="av" style="${st}display:flex;align-items:center;justify-content:center;font-size:${Math.round(size * .55)}px;background:linear-gradient(135deg,${p[1]},${p[2]});border:2px solid #b8ff2c">${p[0]}</div>`;
  return `<div class="av" style="${st}display:flex;align-items:center;justify-content:center;font-size:${Math.round(size * .5)}px;background:rgba(255,255,255,.08);border:2px dashed rgba(184,255,44,.6);color:#b8ff2c">+</div>`;
}
const css = document.createElement('style');
css.textContent = `.av-back{position:fixed;inset:0;z-index:9600;background:rgba(2,9,7,.82);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px}
.av-card{width:100%;max-width:420px;max-height:92vh;overflow:auto;background:#0c1d17;border:1px solid rgba(184,255,44,.35);border-radius:24px;padding:20px;color:#effff6;font-family:system-ui,-apple-system,sans-serif}
.av-card h2{margin:0 0 6px;font-size:21px}.av-card p{margin:0 0 12px;font-size:14px;line-height:1.4;color:#c9ddd2}
.av-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:0 0 14px}.av-grid button,.av-themes button{background:none;border:0;padding:0;cursor:pointer}
.av-grid button.on .av{box-shadow:0 0 0 3px #b8ff2c}
.av-btn{display:block;width:100%;padding:13px;border-radius:14px;border:0;background:#b8ff2c;color:#000;font:700 15px system-ui;cursor:pointer;margin-top:8px}
.av-btn.ghost{background:transparent;color:#b8ff2c;border:1px solid rgba(184,255,44,.4)}.av-btn:disabled{opacity:.45}
.av-themes{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:0 0 6px}.av-themes button{border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:11px 8px;color:#effff6;font:600 14px system-ui;text-align:left}
.av-themes button.on{border-color:#b8ff2c;background:rgba(184,255,44,.14);color:#b8ff2c}
.av-prev{display:flex;justify-content:center;margin:6px 0 14px}.av-prev video{width:240px;height:240px;border-radius:50%;object-fit:cover;transform:scaleX(-1);border:2px solid #b8ff2c;background:#000}
.av-err{color:#ff8a7a;font-size:13px;margin:6px 0 0;min-height:16px}
.av-spin{width:40px;height:40px;border:4px solid rgba(184,255,44,.25);border-top-color:#b8ff2c;border-radius:50%;animation:avs 1s linear infinite;margin:20px auto}@keyframes avs{to{transform:rotate(360deg)}}
html:root:root:root:root:root:root:root:root body .brand .setup-header-cap{margin-left:2px!important;margin-right:43px!important}
html:root:root:root:root:root:root:root:root body .setup-header-cap .eyebrow[data-ph=data]{color:#b8ff2c!important;border-color:#b8ff2c!important;background:linear-gradient(100deg,rgba(184,255,44,.2),rgba(184,255,44,.05))!important;text-shadow:0 0 6px rgba(184,255,44,.9),0 0 16px rgba(184,255,44,.6);box-shadow:0 0 14px rgba(184,255,44,.55),0 0 30px rgba(184,255,44,.25),inset 0 0 12px rgba(184,255,44,.18)!important;font-weight:800!important;letter-spacing:.14em!important;white-space:nowrap}
#av-head .av{border-color:var(--avc,#b8ff2c)!important;box-shadow:0 0 8px var(--avc,#b8ff2c);transition:border-color .25s,box-shadow .25s}
.av-head{position:fixed;z-index:790;right:14px;top:calc(env(safe-area-inset-top,0px) + 9px);padding:0;border:0;background:none;cursor:pointer}`;
document.head.append(css);

let desc = '', box = null, photo = null /* dataURL 512 */, result = null, theme = '', stream = null;
const close = () => { stopCam(); if (box) { box.remove(); box = null; } photo = result = null; theme = ''; head(); if (typeof render === 'function' && typeof tab !== 'undefined' && tab === 'goals' && !(typeof editing !== 'undefined' && editing)) render(); };
function stopCam() { if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }
function view(inner) { if (!box) { box = document.createElement('div'); box.className = 'av-back'; box.addEventListener('click', e => { if (e.target === box) close(); }); document.body.append(box); } box.innerHTML = '<div class="av-card">' + inner + '</div>'; return box.firstChild; }
const apply = v => { set(v); close(); if (typeof toast === 'function') toast(v ? 'Аватар сохранён' : 'Аватар удалён'); };

function pick() {
  stopCam(); const cur = get();
  const c = view(`<h2>Аватар</h2><p>Выберите готовый или добавьте своё фото.</p><div class="av-grid">${PRESETS.map((_, i) => `<button type="button" data-p="${i}" class="${cur === 'p:' + i ? 'on' : ''}" aria-label="Аватар ${i + 1}">${html(54, 'p:' + i)}</button>`).join('')}</div><button class="av-btn" data-a="file">Загрузить фото</button><button class="av-btn ghost" data-a="cam">Сделать селфи</button>${cur ? '<button class="av-btn ghost" data-a="del">Убрать аватар</button>' : ''}<button class="av-btn ghost" data-a="x">Закрыть</button><input type="file" accept="image/*" hidden id="av-file"><input type="file" accept="image/*" capture="user" hidden id="av-cap">`);
  c.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p) return apply('p:' + b.dataset.p);
    const a = b.dataset.a;
    if (a === 'file') c.querySelector('#av-file').click();
    else if (a === 'cam') camera();
    else if (a === 'del') apply('');
    else if (a === 'x') close();
  };
  c.querySelector('#av-file').onchange = fromFile; c.querySelector('#av-cap').onchange = fromFile;
}
function fromFile(e) { const f = e.target.files && e.target.files[0]; if (f) load(f); }
function load(src) {
  const url = src instanceof Blob ? URL.createObjectURL(src) : src, img = new Image();
  img.onload = () => {
    const sq = n => { const s = Math.min(img.width, img.height), cv = document.createElement('canvas'); cv.width = cv.height = n; cv.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, n, n); return cv; };
    desc = ''; photo = sq(512).toDataURL('image/jpeg', .85); photo256 = sq(256).toDataURL('image/jpeg', .85);
    if (src instanceof Blob) URL.revokeObjectURL(url); photoStep();
  };
  img.onerror = () => { if (typeof toast === 'function') toast('Не удалось открыть фото'); };
  img.src = url;
}
let photo256 = '';
function photoStep() {
  stopCam();
  const c = view(`<h2>Ваше фото</h2><p>Можно использовать как есть или превратить в тематический аватар с помощью ИИ.</p><div class="av-prev">${html(200, photo256)}</div><button class="av-btn" data-a="use">Использовать это фото</button><button class="av-btn ghost" data-a="ai">Изменить с помощью ИИ</button><button class="av-btn ghost" data-a="back">Назад</button>`);
  c.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (a === 'use') apply(photo256); else if (a === 'ai') themes(); else if (a === 'back') pick(); };
}
async function camera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { const i = box.querySelector('#av-cap'); return i.click(); }
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 960 } }, audio: false }); }
  catch (e) { return box.querySelector('#av-cap').click(); }
  const c = view('<h2>Селфи</h2><p>Расположите лицо по центру и нажмите «Снять».</p><div class="av-prev"><video autoplay playsinline muted></video></div><button class="av-btn" data-a="shot">Снять</button><button class="av-btn ghost" data-a="back">Назад</button>');
  const v = c.querySelector('video'); v.srcObject = stream; v.play().catch(() => {});
  c.onclick = e => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'back') pick();
    else if (a === 'shot') {
      if (!v.videoWidth) return;
      const cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight; const x = cv.getContext('2d'); x.translate(cv.width, 0); x.scale(-1, 1); x.drawImage(v, 0, 0);
      load(cv.toDataURL('image/jpeg', .9));
    }
  };
}
function themes(err) {
  result = null;
  const c = view(`<h2>Выберите тему</h2><p>ИИ нарисует новый аватар по вашему фото в выбранном стиле. Это новый рисунок, он может отличаться от оригинала.</p><div class="av-themes">${THEMES.map(t => `<button type="button" data-t="${t[0]}" class="${theme === t[0] ? 'on' : ''}">${t[1]} ${t[2]}</button>`).join('')}</div><p class="av-err">${err || ''}</p><button class="av-btn" data-a="gen" ${theme ? '' : 'disabled'}>Сгенерировать</button><button class="av-btn ghost" data-a="back">Назад</button>`);
  c.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t) { theme = b.dataset.t; c.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)); c.querySelector('[data-a=gen]').disabled = false; }
    else if (b.dataset.a === 'gen' && theme) generate();
    else if (b.dataset.a === 'back') photoStep();
  };
}
async function generate() {
  view('<h2>Рисуем аватар</h2><p>Обычно это занимает 20–60 секунд.</p><div class="av-spin"></div>');
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 150000), my = box;
  try {
    const blob = await (await fetch(photo)).blob(), fd = new FormData(); fd.append('photo', blob, 'me.jpg'); fd.append('theme', theme); if (desc) fd.append('desc', desc);
    const r = await fetch(API + '/api/avatar/generate', { method: 'POST', body: fd, signal: ctl.signal }), j = await r.json().catch(() => null);
    if (box !== my) return;
    if (!r.ok) throw new Error(typeof j?.detail === 'string' ? j.detail : r.status === 429 ? 'Слишком много запросов, попробуйте позже' : 'Не удалось создать аватар, попробуйте ещё раз');
    result = j.image; if (j.desc) desc = j.desc; resultStep();
  } catch (e) { if (box === my) themes(e.name === 'AbortError' ? 'Слишком долго, попробуйте ещё раз' : e.message === 'Failed to fetch' ? 'Нет связи с сервером' : e.message); }
  finally { clearTimeout(to); }
}
function resultStep() {
  const c = view(`<h2>Готово</h2><p>Тема: ${THEMES.find(t => t[0] === theme)[2]}</p><div class="av-prev">${html(220, result)}</div><button class="av-btn" data-a="ok">Применить аватар</button><button class="av-btn ghost" data-a="again">Сделать заново</button><button class="av-btn ghost" data-a="back">Другая тема</button>`);
  c.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (a === 'ok') { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; cv.getContext('2d').drawImage(im, 0, 0, 256, 256); apply(cv.toDataURL('image/jpeg', .85)); }; im.src = result; } else if (a === 'again') generate(); else if (a === 'back') themes(); };
}
function slot() { return `<button type="button" onclick="setupAvatar.open()" style="background:none;border:0;padding:0;cursor:pointer;flex:none" aria-label="${get() ? 'Сменить аватар' : 'Добавить аватар'}">${html(72)}</button>`; }
function card() { if (window.setupAccount && window.setupAccount.ready()) return ''; return `<section class="card" id="av-card" style="display:flex;align-items:center;gap:14px"><button type="button" onclick="setupAvatar.open()" style="background:none;border:0;padding:0;cursor:pointer" aria-label="Сменить аватар">${html(72)}</button><div style="min-width:0"><h2 style="margin:0 0 4px">Мой аватар</h2><button class="btn s" onclick="setupAvatar.open()">${get() ? 'Сменить аватар' : 'Выбрать аватар'}</button></div></section>`; }
const USER_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/></svg>';
function goData() {
  const t = document.querySelector('[data-setup-destination="questionnaire"]');
  if (t) { t.click(); return; }
  if (typeof tab !== 'undefined' && typeof render === 'function') { try { editing = false; } catch (e) {} tab = 'goals'; render(); scrollTo(0, 0); }
}
function head() {
  let b = document.getElementById('av-head'); const v = get();
  if (!b) { b = document.createElement('button'); b.id = 'av-head'; b.className = 'av-head'; b.type = 'button'; b.setAttribute('aria-label', 'Аккаунт, Мои данные'); b.onclick = goData; document.body.append(b); }
  const sig = v || 'icon'; if (b.dataset.sig === sig) return; b.dataset.sig = sig;
  b.innerHTML = v ? html(31, v) : '<span class="av" style="width:31px;height:31px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(10,28,21,.88);border:1.5px solid #b8ff2c;color:#b8ff2c">' + USER_ICON + '</span>';
}
function open() { desc = ''; photo = result = null; theme = ''; pick(); }
window.setupAvatar = { open, card, slot, html, refresh: head };
function wrap() {
  if (typeof window.foodGoalsPage === 'function' && !window.foodGoalsPage.__av) {
    const pg = window.foodGoalsPage; window.foodGoalsPage = function () { return '<header class="setup-page-heading"><div class="eyebrow" data-ph="data">Sport • Eat • Tracker</div></header>' + card() + pg(); }; window.foodGoalsPage.__av = 1;
    if (typeof tab !== 'undefined' && tab === 'goals' && typeof render === 'function') render();
  }
}
function tint() {
  const b = document.getElementById('av-head'); if (!b) return;
  const p = document.querySelector('.setup-header-cap .eyebrow'); const c = p ? getComputedStyle(p).color : '#b8ff2c';
  if (b.dataset.c !== c) { b.dataset.c = c; b.style.setProperty('--avc', c); }
}
addEventListener('load', () => { wrap(); head(); tint(); setInterval(() => { head(); tint(); }, 400); });
})();
