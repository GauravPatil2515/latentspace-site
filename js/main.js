/* LATENTSPACE — boot */
(function () {
  'use strict';
  function boot() {
    const LS = window.LS;
    try { LS.ui.init(); } catch (e) { console.error('ui', e); }
    try { LS.thumbs.start(); } catch (e) { console.error('thumbs', e); }
    LS.router.start();
  }
  // defer scripts (three, marked) run before DOMContentLoaded
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
