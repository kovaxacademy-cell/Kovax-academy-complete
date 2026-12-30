/* Enfòmasyon moun nan rete sou aparèy li sèlman. Yon ti sorti pa efase anyen; apre 2 èdtan san li pa touche sit la, tout efase poukont yo. */
(function () {
  'use strict'; if (window.KovaxSave) return;
  var MAX = 2 * 36e5, PII = ['kx_form', 'kovax_last_student', 'studentEmail', 'studentName', 'kovax_country', 'kovax_email'], last = 0, L; try { L = window.localStorage; } catch (e) {}
  function get(k) { try { return L.getItem(k); } catch (e) { return null; } }
  function has() { return PII.some(function (k) { return get(k); }); }
  function wipe() { try { sessionStorage.removeItem('kx_kovi_en'); sessionStorage.removeItem('kx_kovi_ht'); } catch (e) {} PII.concat('kx_t').forEach(function (k) { try { L.removeItem(k); } catch (e) {} }); }
  function time() { var t = +get('kx_t'); if (!t) try { t = +JSON.parse(get('kx_form')).t; } catch (e) {} return t || 0; }
  function check() { var a = Date.now() - time(); if (!has() || a >= 0 && a <= MAX) return false; try { if (get('kx_form')) sessionStorage.setItem('kx_fini', '1'); } catch (e) {} wipe(); return true; }
  // Yon fòm ki rete louvri san pèsonn: li vid poukont li tou. Paj pèman an pa janm rechaje pandan moun nan ap peye.
  function page() { if (location.pathname === '/paiement' || location.pathname === '/paiement.html') return; if (check() && /^\/formulaire/.test(location.pathname)) location.replace(location.pathname + location.search); }
  function touch() { var n = Date.now(); if (n - last < 5000) return; page(); last = n; try { L.setItem('kx_t', n); } catch (e) {} }
  check(); ['pointerdown', 'keydown', 'input'].forEach(function (x) { document.addEventListener(x, touch, { capture: true, passive: true }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) page(); }); window.addEventListener('pageshow', function (e) { if (e.persisted) page(); }); setInterval(page, 60000);
  window.KovaxSave = { wipe: wipe, fini: function () { try { var f = sessionStorage.getItem('kx_fini'); sessionStorage.removeItem('kx_fini'); return !!f; } catch (e) { return false; } } };
})();
