/* Устойчивое хранение выбора сервисов (доставка, продукты, видео) и избранного: копии в localStorage + IndexedDB + cookie (10 лет), запрос persistent storage; при потере в localStorage значения восстанавливаются. */
(() => {
'use strict';
if (window.__foodPersist) return;
window.__foodPersist = true;
const KEYS = ['setup_delivery_prefs', 'setup_grocery_prefs', 'setup_video_prefs', 'setup_fav_foods'];
const DB = 'setup_persist', ST = 'kv';
const ck = k => 'sp_' + k;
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
const rawSet = Storage.prototype.setItem;
const rawRemove = Storage.prototype.removeItem;
Storage.prototype.setItem = function (k, v) {
  rawSet.call(this, k, v);
  if (this === window.localStorage && KEYS.includes(k)) { cookieSet(k, v); idbSet(k, String(v)); }
};
Storage.prototype.removeItem = function (k) {
  rawRemove.call(this, k);
  if (this === window.localStorage && KEYS.includes(k)) { document.cookie = ck(k) + '=;max-age=0;path=/'; idbSet(k, null); }
};
(async () => {
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
  for (const k of KEYS) {
    let cur = null;
    try { cur = localStorage.getItem(k); } catch (e) {}
    if (cur != null) { cookieSet(k, cur); idbSet(k, cur); continue; }
    const v = (await idbGet(k)) || cookieGet(k);
    if (v) { try { rawSet.call(localStorage, k, v); } catch (e) {} }
  }
})();
})();
