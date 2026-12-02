/* Хранение данных разделов спорт, питание, привычки и настроек сервисов в аккаунте на сервере.
   account.js уже синхронизирует nt1 (основное состояние: дневник питания, привычки, план спорта, вода), sportHubFavs, setup_data_saved, setup_avatar.
   Всё остальное (другие ключи localStorage: журнал тренировок, избранное, выбор сервисов и т.д.) кладётся в S.foodPrefs внутри nt1 и уходит на сервер тем же каналом. Дополнительно копии выбора сервисов в IndexedDB и cookie. */
(() => {
'use strict';
if (window.__foodPersist) return;
window.__foodPersist = true;
const MIRROR = ['setup_delivery_prefs', 'setup_grocery_prefs', 'setup_video_prefs', 'setup_fav_foods'];
const EXC = /^(nt1|nt1_backup_local|sportHubFavs|setup_data_saved|setup_avatar|setup_auth|setup_sync_meta|setup_food_prefs_t|setup_extra_h|setup_lang)$/;
const T = 'setup_food_prefs_t', H = 'setup_extra_h';
const MAX_ONE = 400000, MAX_ALL = 2500000;
const DB = 'setup_persist', ST = 'kv';
const ls = window.localStorage;
const ck = k => 'sp_' + k;
const num = k => { try { return Number(ls.getItem(k)) || 0; } catch (e) { return 0; } };
function cookieSet(k, v) { try { if (String(v).length < 3500) document.cookie = ck(k) + '=' + encodeURIComponent(v) + ';max-age=315360000;path=/;SameSite=Lax'; } catch (e) {} }
function cookieGet(k) { try { const m = document.cookie.split('; ').find(c => c.startsWith(ck(k) + '=')); return m ? decodeURIComponent(m.slice(ck(k).length + 1)) : null; } catch (e) { return null; } }
function idb() { return new Promise(res => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } }); }
async function idbSet(k, v) { const db = await idb(); if (!db) return; try { db.transaction(ST, 'readwrite').objectStore(ST).put(v, k); } catch (e) {} }
async function idbGet(k) { const db = await idb(); if (!db) return null; return new Promise(res => { try { const q = db.transaction(ST).objectStore(ST).get(k); q.onsuccess = () => res(q.result == null ? null : q.result); q.onerror = () => res(null); } catch (e) { res(null); } }); }
const sget = () => { try { return typeof S === 'object' && S ? S : null; } catch (e) { return null; } };
const rawSet = Storage.prototype.setItem;
const rawRemove = Storage.prototype.removeItem;

function collect() {
  const d = {};
  let total = 0;
  try {
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (!k || EXC.test(k) || k.startsWith('nt1_')) continue;
      const v = ls.getItem(k);
      if (typeof v !== 'string' || v.length > MAX_ONE || total + v.length > MAX_ALL) continue;
      d[k] = v; total += v.length;
    }
  } catch (e) {}
  return d;
}
function hashOf(d) {
  let h = 5381;
  const s = Object.keys(d).sort().map(k => k + '=' + d[k]).join('\u0001');
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return String(h) + ':' + s.length;
}
let silent = false, timer = 0;
function pushAccount() {
  const s = sget();
  if (!s || !ls.getItem('setup_auth')) return;
  const d = collect();
  s.foodPrefs = { t: num(T) || Date.now(), d };
  try { rawSet.call(ls, H, hashOf(d)); ls.setItem('nt1', JSON.stringify(s)); } catch (e) {}
}
function touch(k) {
  rawSet.call(ls, T, String(Date.now()));
  clearTimeout(timer); timer = setTimeout(pushAccount, 1500);
}
Storage.prototype.setItem = function (k, v) {
  rawSet.call(this, k, v);
  if (this === ls && !silent && !EXC.test(k) && !String(k).startsWith('nt1_')) {
    if (MIRROR.includes(k)) { cookieSet(k, v); idbSet(k, String(v)); }
    touch(k);
  }
};
Storage.prototype.removeItem = function (k) {
  rawRemove.call(this, k);
  if (this === ls && !silent && !EXC.test(k)) {
    if (MIRROR.includes(k)) { document.cookie = ck(k) + '=;max-age=0;path=/'; idbSet(k, null); }
    touch(k);
  }
};

function restoreFromAccount(tries) {
  const s = sget();
  if (!s) { if (tries > 0) setTimeout(() => restoreFromAccount(tries - 1), 300); return; }
  const logged = !!ls.getItem('setup_auth');
  if (!logged) return;
  const fp = s.foodPrefs, local = collect(), h = hashOf(local), stored = ls.getItem(H);
  const localChanged = stored !== null && h !== stored;
  if (localChanged) { rawSet.call(ls, T, String(Date.now())); pushAccount(); return; }
  if (fp && fp.d && fp.t > num(T)) {
    let changed = false;
    silent = true;
    try {
      Object.keys(fp.d).forEach(k => {
        if (EXC.test(k) || typeof fp.d[k] !== 'string') return;
        if (ls.getItem(k) !== fp.d[k]) { rawSet.call(ls, k, fp.d[k]); changed = true; }
      });
      rawSet.call(ls, T, String(fp.t));
      rawSet.call(ls, H, hashOf(collect()));
    } finally { silent = false; }
    if (changed && !sessionStorage.getItem('setup_extra_reloaded')) { sessionStorage.setItem('setup_extra_reloaded', '1'); location.reload(); }
  } else if (!fp || stored === null) {
    if (Object.keys(local).length) pushAccount();
  }
}
(async () => {
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
  for (const k of MIRROR) {
    let cur = null;
    try { cur = ls.getItem(k); } catch (e) {}
    if (cur != null) { cookieSet(k, cur); idbSet(k, cur); continue; }
    const v = (await idbGet(k)) || cookieGet(k);
    if (v) { silent = true; try { rawSet.call(ls, k, v); } finally { silent = false; } }
  }
  restoreFromAccount(10);
})();
})();
