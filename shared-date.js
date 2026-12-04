(() => {
'use strict';
if (typeof window === 'undefined' || window.__setupSharedDate) return;
window.__setupSharedDate = true;
const iso = /^\d{4}-\d{2}-\d{2}$/;
const key = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const todayKey = () => key(new Date());
function getDay() { try { return typeof day === 'string' && iso.test(day) ? day : todayKey(); } catch (e) { return todayKey(); } }
function setDay(v) { try { if (typeof day !== 'undefined' && iso.test(v) && day !== v) day = v; } catch (e) {} }
function inHabitRange(v) { const m = new Date(); m.setDate(m.getDate() - 6); return iso.test(v) && v <= todayKey() && v >= key(m); }
function install() {
  if (typeof window.foodHabitsDate !== 'function' || typeof window.foodHabitsGo !== 'function') return false;
  if (window.foodHabitsDate.__shared) return true;
  const origDate = window.foodHabitsDate, origGo = window.foodHabitsGo;
  const date = function (v) { const r = origDate.apply(this, arguments); if (inHabitRange(v)) setDay(v); return r; };
  date.__shared = true;
  window.foodHabitsDate = date;
  const go = function () {
    const r = origGo.apply(this, arguments);
    const d = getDay();
    if (d !== todayKey() && inHabitRange(d)) origDate(d);
    return r;
  };
  go.__shared = true;
  window.foodHabitsGo = go;
  return true;
}
let tries = 0;
const timer = setInterval(() => { if (install() || ++tries > 50) clearInterval(timer); }, 200);
})();
