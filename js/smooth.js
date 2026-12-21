/* LATENTSPACE — Lenis smooth scroll (desktop only; touch keeps native momentum) */
(function () {
  'use strict';
  const LS = window.LS = window.LS || {};
  LS.smooth = { lenis: null, to(y, o) { window.scrollTo({ top: y, behavior: LS.reduced ? 'auto' : 'smooth' }); } };

  function start() {
    if (typeof window.Lenis !== 'function') return;                 // CDN blocked: native scroll
    if (LS.reduced || matchMedia('(hover: none), (pointer: coarse)').matches) return;
    const lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, wheelMultiplier: 1 });
    LS.smooth.lenis = lenis;
    LS.smooth.to = (y, o) => lenis.scrollTo(y, o);
    document.documentElement.classList.add('lenis');

    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());

    // pause while an overlay (menu / palette) locks the page
    new MutationObserver(() => {
      document.documentElement.classList.contains('is-locked') ? lenis.stop() : lenis.start();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // new route: jump to top without easing
    document.addEventListener('ls:route', () => lenis.scrollTo(0, { immediate: true, force: true }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
