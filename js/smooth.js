/* LATENTSPACE — Lenis smooth scroll (desktop only; touch & reduced-motion keep native scroll) */
(function () {
  'use strict';
  const LS = window.LS = window.LS || {};
  LS.smooth = { lenis: null, to(y, o) { window.scrollTo({ top: y, behavior: LS.reduced ? 'auto' : 'smooth' }); } };

  function start() {
    if (typeof window.Lenis !== 'function') return;
    if (LS.reduced || matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      prevent: (node) => node.classList && node.classList.contains('scene') && document.activeElement === node
    });
    LS.smooth.lenis = lenis;
    LS.smooth.to = (y, o) => lenis.scrollTo(y, o);
    document.documentElement.classList.add('lenis');

    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());

    // pause while an overlay (menu / palette) locks the page
    new MutationObserver(() => {
      document.documentElement.classList.contains('is-locked') ? lenis.stop() : lenis.start();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // toggle off if user switches OS reduced-motion live
    if (LS.mq && LS.mq.reduce && LS.mq.reduce.addEventListener) {
      LS.mq.reduce.addEventListener('change', (e) => { e.matches ? lenis.stop() : lenis.start(); });
    }

    // new route: jump to top immediately, then recompute limit after render
    document.addEventListener('ls:route', () => lenis.scrollTo(0, { immediate: true, force: true }));
    document.addEventListener('ls:rendered', () => requestAnimationFrame(() => lenis.resize()));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
