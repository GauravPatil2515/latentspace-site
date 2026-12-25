/* LATENTSPACE — first-load loader + Cartesian pointer */
(function () {
  'use strict';
  const LS = (window.LS = window.LS || {});
  const root = document.documentElement;

  /* ---------- loader: first visit per session ---------- */
  function loader() {
    const el = document.getElementById('loader');
    const bar = document.getElementById('loaderBar');
    const pct = document.getElementById('loaderPct');
    if (!el) return;
    let seen = false;
    try { seen = sessionStorage.getItem('ls-seen') === '1'; } catch (e) {}
    if (seen || LS.reduced) { el.remove(); return; }
    root.classList.add('is-loading');
    const DUR = 1500, t0 = performance.now();
    (function tick(now) {
      const k = Math.min(1, (now - t0) / DUR);
      const e = 1 - Math.pow(1 - k, 3);
      bar.style.transform = 'scaleX(' + e + ')';
      pct.textContent = Math.round(e * 100) + '%';
      if (k < 1) return requestAnimationFrame(tick);
      el.classList.add('is-done');
      root.classList.remove('is-loading');
      try { sessionStorage.setItem('ls-seen', '1'); } catch (e2) {}
      setTimeout(() => el.remove(), 1000);
    })(t0);
  }

  function cursor() {
    const point = document.getElementById('cursor');
    if (!point) return;
    const label = point.querySelector('.cursor__coords');
    const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let x, y, frame;
    function draw() {
      frame = 0;
      point.style.transform = `translate3d(${x}px,${y}px,0)`;
      point.classList.toggle('left', x > innerWidth - 140);
      point.classList.toggle('above', y > innerHeight - 48);
      label.textContent = `x ${x}   y ${innerHeight - y}`;
      root.classList.add('has-cursor');
    }
    function hide() {
      cancelAnimationFrame(frame);
      frame = 0;
      root.classList.remove('has-cursor');
      point.classList.remove('is-press');
    }
    function move(e) {
      if (!enabled.matches || e.pointerType !== 'mouse' ||
          e.target.closest?.('textarea, select, input:not([type=range]), [contenteditable=true], iframe')) {
        hide();
        return;
      }
      x = Math.round(e.clientX);
      y = Math.round(e.clientY);
      point.classList.toggle('is-hover', !!e.target.closest?.('a,button,summary,input,label,[data-hover]'));
      if (!frame) frame = requestAnimationFrame(draw);
    }
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', move);
    document.addEventListener('pointerdown', () => point.classList.add('is-press'));
    window.addEventListener('pointerup', () => point.classList.remove('is-press'));
    document.addEventListener('pointerleave', hide);
    document.addEventListener('pointercancel', hide);
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('resize', hide);
    enabled.addEventListener('change', hide);
  }

  function start() { loader(); cursor(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
