/* LATENTSPACE — core: helpers, data, theme, toast, hash router */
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

  /* ---------- share metadata (per route) ---------- */
  // Defaults come from index.html; a route may set LS.pageMeta = { description } during render.
  const metaDefaults = {
    title: 'LATENTSPACE — Same Internet. Different Layer.',
    description: (document.querySelector('meta[name="description"]') || {}).content || '',
  };
  function setMetaTag(sel, content) {
    const el = document.querySelector(sel);
    if (el && content) el.setAttribute('content', content);
  }
  LS.applyMeta = (pageTitle) => {
    const meta = LS.pageMeta || {};
    const title = pageTitle ? pageTitle + ' — LATENTSPACE' : metaDefaults.title;
    const desc = meta.description || metaDefaults.description;
    setMetaTag('meta[name="description"]', desc);
    setMetaTag('meta[property="og:title"]', title);
    setMetaTag('meta[property="og:description"]', desc);
    setMetaTag('meta[name="twitter:title"]', title);
    setMetaTag('meta[name="twitter:description"]', desc);
    LS.pageMeta = null;
  };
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
      window.dispatchEvent(new CustomEvent('ls:theme', { detail: t }));
    },
    toggle() {
      LS.theme.apply(LS.theme.get() === 'dark' ? 'light' : 'dark');
    }
  };

  const libraries = new Map();
  LS.library = name => {
    if (!libraries.has(name)) libraries.set(name, new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/' + name + '.min.js';
      script.onload = resolve;
      script.onerror = () => { libraries.delete(name); reject(new Error(name)); };
      document.head.append(script);
    }));
    return libraries.get(name);
  };

  /* ---------- router ---------- */
  // Shown for any hash that matches no route. Never echoes the requested path.
  function notFound(view) {
    LS.pageTitle = 'Not found';
    view.innerHTML = '<section class="section"><div class="wrap empty"><p class="eyebrow">404</p><h2 class="h-section">Off the map.</h2><p class="lede">That page isn\'t here. <a href="#/">Back to start</a>.</p></div></section>';
  }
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
      h = h.split('?')[0];
      return h === '/home' ? '/' : h;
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
      window.addEventListener('hashchange', () => {
        const raw = location.hash;
        if (raw && !raw.startsWith('#/')) {
          const target = document.getElementById(raw.slice(1).split('?')[0]);
          if (target) { target.scrollIntoView({ behavior: LS.reduced ? 'auto' : 'smooth' }); return; }
        }
        LS.router.render();
      });
      LS.router.render();
    },
    async render() {
      const token = ++navToken;
      const rawHash = location.hash;
      const isAnchor = rawHash && !rawHash.startsWith('#/');
      const path = LS.router.parse();
      const view = document.getElementById('view');
      const hit = LS.router.match(path) || (isAnchor ? LS.router.match('/') : { r: { name: 'not-found', render: notFound }, params: {} });
      const params = hit.params;

      const animate = !first && !LS.reduced;
      LS.pageMeta = null;
      if (typeof teardown === 'function') { try { teardown(); } catch (e) { console.error(e); } }
      teardown = null;
      view.innerHTML = '';
      LS.route = { name: hit.r.name, params, path };
      document.documentElement.classList.remove('is-locked');
      window.scrollTo(0, 0);
      document.dispatchEvent(new CustomEvent('ls:route', { detail: LS.route }));

      try {
        if (hit.r.name === 'home') LS.load().catch(() => {});
        else await LS.load();
        if (token !== navToken) return;
        const out = await hit.r.render(view, params);
        if (token !== navToken) { if (typeof out === 'function') out(); return; }
        teardown = out;
      } catch (err) {
        if (token !== navToken) return;
        console.error(err);
        view.innerHTML = '<section class="section"><div class="wrap empty"><h2 class="h-section">Signal lost.</h2><p class="lede">Something failed to load. <a href="#/">Back to start</a>.</p></div></section>';
      }
      document.title = (LS.pageTitle ? LS.pageTitle + ' — ' : '') + 'LATENTSPACE';
      LS.applyMeta(LS.pageTitle);
      LS.pageTitle = '';
      document.dispatchEvent(new CustomEvent('ls:rendered', { detail: LS.route }));
      if (isAnchor) {
        const anchorTarget = document.getElementById(rawHash.slice(1).split('?')[0]);
        if (anchorTarget) anchorTarget.scrollIntoView({ behavior: 'auto' });
      }
      if (!first) view.focus({ preventScroll: true });
      if (animate && view.animate) {
        view.animate(
          [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
          { duration: 220, easing: LS.EASE }
        );
      }
      first = false;
    }
  };
})();
