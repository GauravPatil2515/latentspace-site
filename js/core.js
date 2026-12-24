/* LATENTSPACE — core: helpers, data, theme, toast, hash router + curtain transitions */
(function () {
  'use strict';
  const LS = (window.LS = window.LS || {});

  /* ---------- environment ---------- */
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mqTouch = matchMedia('(hover: none), (pointer: coarse)');
  const mqMobile = matchMedia('(max-width: 759px)');
  Object.defineProperty(LS, 'reduced', { get: () => mqReduce.matches });
  Object.defineProperty(LS, 'touch', { get: () => mqTouch.matches });
  Object.defineProperty(LS, 'mobile', { get: () => mqMobile.matches });
  LS.mq = { reduce: mqReduce, touch: mqTouch, mobile: mqMobile };
  LS.EASE = 'cubic-bezier(.22,1,.36,1)';

  /* ---------- helpers ---------- */
  LS.$ = (s, r) => (r || document).querySelector(s);
  LS.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  LS.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  LS.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  LS.pad = (n, w) => String(n).padStart(w || 2, '0');

  let toastTimer = 0;
  LS.toast = function (msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 2200);
  };

  LS.copy = async function (text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      ta.remove();
    }
    LS.toast((label || 'Copied') + ' ✓');
  };

  /* ---------- data ---------- */
  let dataP = null;
  LS.data = { reels: [], systems: [] };
  LS.load = function () {
    if (dataP) return dataP;
    const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
    dataP = Promise.all([get('data/reels.json'), get('data/systems.json').catch(() => [])]).then(([reels, systems]) => {
      LS.data.reels = reels;
      LS.data.systems = systems.map((x) => Object.assign({}, x, { repo: /^https?:/.test(x.repo) ? x.repo : 'https://github.com/GauravPatil2515/' + x.repo })).sort((a, b) => a.rank - b.rank);
      return LS.data;
    });
    dataP.catch(() => { dataP = null; });
    return dataP;
  };
  LS.findReel = function (raw) {
    const q = String(raw || '').trim().toUpperCase();
    if (!q) return null;
    return LS.data.reels.find((r) => r.keyword === q || r.id === q || r.id.toLowerCase() === q.toLowerCase() ||
      (r.aliases || []).some((a) => a.toUpperCase() === q)) || null;
  };

  /* ---------- theme ---------- */
  LS.theme = {
    get: () => document.documentElement.getAttribute('data-theme') || 'dark',
    apply(t) {
      document.documentElement.setAttribute('data-theme', t);
      try { localStorage.setItem('ls-theme', t); } catch (e) {}
      const m = document.querySelector('meta[name=theme-color]');
      if (m) m.content = t === 'light' ? '#F5F3EC' : '#0E231C';
      window.dispatchEvent(new CustomEvent('ls:theme', { detail: t }));
    },
    toggle(origin) {
      const next = LS.theme.get() === 'dark' ? 'light' : 'dark';
      if (!document.startViewTransition || LS.reduced) { LS.theme.apply(next); return; }
      const x = origin ? origin.x : innerWidth / 2, y = origin ? origin.y : 0;
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const vt = document.startViewTransition(() => LS.theme.apply(next));
      vt.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 700, easing: LS.EASE, pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    }
  };

  /* ---------- router ---------- */
  const routes = [];
  let teardown = null;
  let navToken = 0;
  let first = true;
  LS.route = { name: '', params: {}, path: '/' };

  LS.router = {
    add(pattern, name, render) {
      const keys = [];
      const re = new RegExp('^' + pattern.replace(/:([a-z]+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$', 'i');
      routes.push({ re, keys, name, render });
    },
    go(path) { location.hash = '#' + path; },
    parse() {
      let h = location.hash.replace(/^#/, '') || '/';
      if (h[0] !== '/') h = '/' + h;
      return h.split('?')[0];
    },
    match(path) {
      for (const r of routes) {
        const m = r.re.exec(path);
        if (m) {
          const params = {};
          r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
          return { r, params };
        }
      }
      return null;
    },
    start() {
      // legacy deep links: ?kw=TURING -> #/lab/turing
      const kw = new URLSearchParams(location.search).get('kw');
      if (kw) {
        history.replaceState(null, '', location.pathname + '#/lab/' + encodeURIComponent(kw.toLowerCase()));
      }
      window.addEventListener('hashchange', () => LS.router.render());
      LS.router.render();
    },
    async render() {
      const token = ++navToken;
      const path = LS.router.parse();
      const view = document.getElementById('view');
      const hit = LS.router.match(path) || LS.router.match('/');
      const params = hit.params;
      const label = hit.r.name === 'home' ? 'Home' : hit.r.name.charAt(0).toUpperCase() + hit.r.name.slice(1);

      const animate = !first && !LS.reduced;
      if (animate) await LS.curtain.cover(label);
      if (token !== navToken) return;

      if (typeof teardown === 'function') { try { teardown(); } catch (e) { console.error(e); } }
      teardown = null;
      view.innerHTML = '';
      LS.route = { name: hit.r.name, params, path };
      document.documentElement.classList.remove('is-locked');
      window.scrollTo(0, 0);
      document.dispatchEvent(new CustomEvent('ls:route', { detail: LS.route }));

      try {
        await LS.load();
        if (token !== navToken) return;
        const out = await hit.r.render(view, params);
        if (token !== navToken) { if (typeof out === 'function') out(); return; }
        teardown = out;
      } catch (err) {
        console.error(err);
        view.innerHTML = '<section class="section"><div class="wrap empty"><h2 class="h-section">Signal lost.</h2><p class="lede">Something failed to load. <a href="#/">Back to start</a>.</p></div></section>';
      }
      document.title = (LS.pageTitle ? LS.pageTitle + ' — ' : '') + 'LATENTSPACE';
      LS.pageTitle = '';
      document.dispatchEvent(new CustomEvent('ls:rendered', { detail: LS.route }));
      if (animate) await LS.curtain.reveal();
      first = false;
    }
  };

  /* ---------- curtain ---------- */
  LS.curtain = {
    strips: () => LS.$$('#curtain i'),
    async cover(label) {
      const c = document.getElementById('curtain');
      const lab = document.getElementById('curtainLabel');
      if (lab) lab.textContent = label || '';
      c.classList.add('is-on');
      const anims = LS.curtain.strips().map((el, i) => {
        el.style.transformOrigin = 'bottom';
        return el.animate({ transform: ['scaleY(0)', 'scaleY(1)'] },
          { duration: 460, delay: i * 45, easing: LS.EASE, fill: 'forwards' }).finished;
      });
      if (lab) lab.animate({ opacity: [0, 1] }, { duration: 300, delay: 200, fill: 'forwards' });
      await Promise.all(anims).catch(() => {});
    },
    async reveal() {
      const c = document.getElementById('curtain');
      const lab = document.getElementById('curtainLabel');
      const anims = LS.curtain.strips().map((el, i) => {
        el.style.transformOrigin = 'top';
        return el.animate({ transform: ['scaleY(1)', 'scaleY(0)'] },
          { duration: 460, delay: 60 + i * 45, easing: LS.EASE, fill: 'forwards' }).finished;
      });
      if (lab) lab.animate({ opacity: [1, 0] }, { duration: 200, fill: 'forwards' });
      await Promise.all(anims).catch(() => {});
      LS.curtain.strips().forEach((el) => { el.getAnimations().forEach((a) => a.cancel()); el.style.transformOrigin = ''; });
      if (lab) lab.getAnimations().forEach((a) => a.cancel());
      c.classList.remove('is-on');
    }
  };
})();
