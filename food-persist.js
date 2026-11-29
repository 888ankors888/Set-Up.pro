/* Устойчивое хранение выбора сервисов (доставка, продукты, видео) и избранного:
   1) localStorage + IndexedDB + cookie на этом устройстве;
   2) синхронизация с аккаунтом на сервере: значения кладутся в S.foodPrefs внутри уже синхронизируемого ключа nt1 (account.js не трогаем). */
(() => {
'use strict';
if (window.__foodPersist) return;
window.__foodPersist = true;
const KEYS = ['setup_delivery_prefs', 'setup_grocery_prefs', 'setup_video_prefs', 'setup_fav_foods'];
const T = 'setup_food_prefs_t';
const DB = 'setup_persist', ST = 'kv';
const ls = window.localStorage;
const ck = k => 'sp_' + k;
const num = k => { try { return Number(ls.getItem(k)) || 0; } catch (e) { return 0; } };
function cookieSet(k, v) {
  try { if (String(v).length < 3500) document.cookie = ck(k) + '=' + encodeURIComponent(v) + ';max-age=315360000;path=/;SameSite=Lax'; } catch (e) {}
}
function cookieGet(k) {
  try { const m = document.cookie.split('; ').find(c => c.startsWith(ck(k) + '=')); return m ? decodeURIComponent(m.slice(ck(k).length + 1)) : null; } catch (e) { return null; }
}
function idb() {
  return new Promise(res => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(ST);
      r.onsuccess = () => res(r.result);
      r.onerror = () => res(null);
    } catch (e) { res(null); }
  });
}
async function idbSet(k, v) { const db = await idb(); if (!db) return; try { db.transaction(ST, 'readwrite').objectStore(ST).put(v, k); } catch (e) {} }
async function idbGet(k) {
  const db = await idb();
  if (!db) return null;
  return new Promise(res => { try { const q = db.transaction(ST).objectStore(ST).get(k); q.onsuccess = () => res(q.result == null ? null : q.result); q.onerror = () => res(null); } catch (e) { res(null); } });
}
const sget = () => { try { return typeof S === 'object' && S ? S : null; } catch (e) { return null; } };
let silent = false, pushTimer = 0;
function pushAccount() {
  const s = sget();
  if (!s || !ls.getItem('setup_auth')) return;
  const d = {};
  KEYS.forEach(k => { const v = ls.getItem(k); if (v != null) d[k] = v; });
  s.foodPrefs = { t: num(T) || Date.now(), d };
  try { ls.setItem('nt1', JSON.stringify(s)); } catch (e) {}
}
const rawSet = Storage.prototype.setItem;
const rawRemove = Storage.prototype.removeItem;
Storage.prototype.setItem = function (k, v) {
  rawSet.call(this, k, v);
  if (this === ls && KEYS.includes(k) && !silent) {
    rawSet.call(ls, T, String(Date.now()));
    cookieSet(k, v); idbSet(k, String(v));
    clearTimeout(pushTimer); pushTimer = setTimeout(pushAccount, 800);
  }
};
Storage.prototype.removeItem = function (k) {
  rawRemove.call(this, k);
  if (this === ls && KEYS.includes(k)) { document.cookie = ck(k) + '=;max-age=0;path=/'; idbSet(k, null); }
};
function restoreFromAccount(tries) {
  const s = sget();
  if (!s) { if (tries > 0) setTimeout(() => restoreFromAccount(tries - 1), 300); return; }
  const fp = s.foodPrefs;
  if (fp && fp.d && fp.t > num(T)) {
    silent = true;
    try {
      KEYS.forEach(k => { if (typeof fp.d[k] === 'string') { rawSet.call(ls, k, fp.d[k]); cookieSet(k, fp.d[k]); idbSet(k, fp.d[k]); } });
      rawSet.call(ls, T, String(fp.t));
    } finally { silent = false; }
  } else if ((!fp || fp.t < num(T)) && KEYS.some(k => ls.getItem(k) != null)) {
    pushAccount();
  }
}
(async () => {
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
  for (const k of KEYS) {
    let cur = null;
    try { cur = ls.getItem(k); } catch (e) {}
    if (cur != null) { cookieSet(k, cur); idbSet(k, cur); continue; }
    const v = (await idbGet(k)) || cookieGet(k);
    if (v) { silent = true; try { rawSet.call(ls, k, v); } finally { silent = false; } }
  }
  restoreFromAccount(10);
})();
})();
