/* LATENTSPACE — UI furniture: loader, nav, tab bar, menu, cursor, magnetic, reveal/split/scrub/count-up, palette, progress ring */
(function () {
  'use strict';
  const LS = (window.LS = window.LS || {});
  const { $, $$, esc } = LS;
  const root = document.documentElement;

  /* ---------- ready gate (reveals wait for the loader) ---------- */
  let readyRes; const readyP = new Promise((r) => (readyRes = r));
  LS.ready = readyP;

  /* ---------- loader ---------- */
  function loader() {
    const el = $('#loader'), bar = $('#loaderBar'), pct = $('#loaderPct');
    let seen = false;
    try { seen = sessionStorage.getItem('ls-seen') === '1'; } catch (e) {}
    if (seen || LS.reduced || !el) { el && el.remove(); readyRes(); return; }
    root.classList.add('is-locked');
    const DUR = 1900, t0 = performance.now();
    (function tick(now) {
      const k = LS.clamp((now - t0) / DUR, 0, 1);
      const e = 1 - Math.pow(1 - k, 3);
      bar.style.transform = 'scaleX(' + e + ')';
      pct.textContent = Math.round(e * 100) + '%';
      if (k < 1) return requestAnimationFrame(tick);
      el.classList.add('is-done');
      root.classList.remove('is-locked');
      try { sessionStorage.setItem('ls-seen', '1'); } catch (e2) {}
      setTimeout(() => el.remove(), 1100);
      readyRes();
    })(t0);
  }

  /* ---------- nav / tab bar / menu ---------- */
  function nav() {
    const nv = $('#nav'), tb = $('#tabbar'), links = $('#navLinks'), pill = $('#navPill');
    let lastY = scrollY, ticking = false;
    function onScroll() {
      const y = scrollY, dy = y - lastY;
      nv.classList.toggle('is-solid', y > 12);
      if (Math.abs(dy) > 6) {
        const hide = y > 140 && dy > 0 && !$('#menu').classList.contains('is-open');
        nv.classList.toggle('is-hidden', hide);
        tb.classList.toggle('is-hidden', hide);
        lastY = y;
      }
      if (y < 40) { nv.classList.remove('is-hidden'); tb.classList.remove('is-hidden'); }
      ticking = false;
    }
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();

    // sliding pill
    function movePill(a) {
      if (!a) { pill.style.opacity = 0; return; }
      const lr = links.getBoundingClientRect(), r = a.getBoundingClientRect();
      pill.style.width = r.width + 'px';
      pill.style.transform = 'translateX(' + (r.left - lr.left) + 'px)';
      pill.style.opacity = 1;
    }
    const active = () => $('a.is-active', links);
    $$('a', links).forEach((a) => {
      a.addEventListener('mouseenter', () => movePill(a));
      a.addEventListener('focus', () => movePill(a));
    });
    links.addEventListener('mouseleave', () => movePill(active()));
    links.addEventListener('focusout', () => movePill(active()));
    addEventListener('resize', () => movePill(active()));

    // active state per route
    function mark() {
      const name = LS.route.name === 'lab' || LS.route.name === 'blog' ? 'archive' : LS.route.name;
      $$('a', links).forEach((a) => a.classList.toggle('is-active', a.dataset.route === name));
      $$('a', tb).forEach((a) => a.classList.toggle('is-active', (a.dataset.route || 'home') === (name || 'home')));
      nv.classList.remove('is-hidden'); tb.classList.remove('is-hidden');
      movePill(active());
      closeMenu();
    }
    document.addEventListener('ls:route', mark);
    document.fonts && document.fonts.ready.then(() => movePill(active()));

    // overlay menu
    const menu = $('#menu'), mbtn = $('#menuBtn');
    function openMenu() { menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false'); mbtn.setAttribute('aria-expanded', 'true'); mbtn.classList.add('is-active'); root.classList.add('is-locked'); }
    function closeMenu() { if (!menu.classList.contains('is-open')) return; menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); mbtn.setAttribute('aria-expanded', 'false'); mbtn.classList.remove('is-active'); root.classList.remove('is-locked'); }
    mbtn.addEventListener('click', () => (menu.classList.contains('is-open') ? closeMenu() : openMenu()));
    $$('a', menu).forEach((a) => a.addEventListener('click', closeMenu));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
    mq(LS.mq.mobile, (m) => { if (!m) closeMenu(); });

    // theme buttons
    $('#themeBtn').addEventListener('click', (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      LS.theme.toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    });
    $('#menuTheme').addEventListener('click', (e) => {
      LS.theme.toggle({ x: e.clientX, y: e.clientY });
    });
  }
  function mq(m, fn) { m.addEventListener ? m.addEventListener('change', (e) => fn(e.matches)) : m.addListener((e) => fn(e.matches)); }

  /* ---------- cursor + magnetic ---------- */
  function cursor() {
    if (LS.touch) return;
    document.body.classList.add('has-cursor');
    const c = $('#cursor'), label = $('.cursor__label', c);
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, shown = false;
    addEventListener('mousemove', (e) => {
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; cx = x; cy = y; }
      const t = e.target.closest ? e.target.closest('[data-cursor],a,button,[role=button],input,.chip,.pt') : null;
      const txt = t && t.dataset ? t.dataset.cursor : '';
      c.classList.toggle('is-link', !!t && !txt);
      c.classList.toggle('has-label', !!txt);
      if (txt && label.textContent !== txt) label.textContent = txt;
    }, { passive: true });
    document.addEventListener('mouseleave', () => (c.style.opacity = 0));
    document.addEventListener('mouseenter', () => (c.style.opacity = 1));
    (function loop() {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      c.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      requestAnimationFrame(loop);
    })();

    // magnetic buttons (delegated)
    let mag = null;
    addEventListener('mousemove', (e) => {
      if (LS.reduced) return;
      const t = e.target.closest ? e.target.closest('[data-magnetic]') : null;
      if (mag && mag !== t) { mag.style.transform = ''; mag = null; }
      if (!t) return;
      mag = t;
      const r = t.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.25;
      t.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    }, { passive: true });
  }

  /* ---------- reveal / split / count-up / scrub ---------- */
  let io = null;
  function ensureIO() {
    if (io) return io;
    io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        const el = en.target;
        readyP.then(() => {
          el.classList.add('is-in');
          if (el.hasAttribute('data-count')) countUp(el);
        });
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    return io;
  }
  function splitText(el) {
    if (el.dataset.splitDone) return;
    el.dataset.splitDone = '1';
    let i = 0;
    (function walk(node) {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            const o = document.createElement('span'); o.className = 'split-w';
            const s = document.createElement('span'); s.style.setProperty('--i', i++); s.textContent = w;
            o.appendChild(s); frag.appendChild(o);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.matches('svg,canvas')) walk(n);
      });
    })(el);
    el.classList.add('split');
  }
  function countUp(el) {
    const to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0;
    const target = $('.cnt', el) || el;
    const fmt = (v) => dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US');
    if (LS.reduced) { target.textContent = fmt(to); return; }
    const t0 = performance.now(), D = 1600;
    (function tick(now) {
      const k = LS.clamp((now - t0) / D, 0, 1), e = 1 - Math.pow(1 - k, 4);
      target.textContent = fmt(to * e);
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }
  LS.ui = {
    scan(scope) {
      scope = scope || document;
      const obs = ensureIO();
      $$('[data-split]', scope).forEach(splitText);
      $$('[data-reveal],[data-split],[data-count]', scope).forEach((el) => {
        if (LS.reduced) { el.classList.add('is-in'); if (el.hasAttribute('data-count')) countUp(el); }
        else obs.observe(el);
      });
      scrubInit(scope);
    },
    countUp
  };

  // scroll-scrubbed manifest: words light up with scroll progress
  let scrubs = [];
  function scrubInit(scope) {
    $$('[data-scrub]', scope).forEach((p) => {
      if (!p.dataset.done) {
        p.dataset.done = '1';
        const html = p.innerHTML.replace(/(<[^>]+>)|([^<\s]+)/g, (m, tag, word) => tag ? tag : '<span class="mw">' + word + '</span>');
        p.innerHTML = html;
      }
      scrubs.push({ el: p, words: $$('.mw', p) });
    });
    scrubs = scrubs.filter((s) => s.el.isConnected);
    updScrub();
  }
  function updScrub() {
    scrubs.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      const k = LS.reduced ? 1 : LS.clamp((innerHeight * 0.86 - r.top) / (r.height + innerHeight * 0.34), 0, 1);
      const n = Math.round(k * s.words.length);
      s.words.forEach((w, i) => w.classList.toggle('on', i < n));
    });
  }

  /* ---------- progress ring ---------- */
  function ring() {
    const el = $('#ring'), arc = $('#ringArc'), pc = $('#ringPct');
    const C = 2 * Math.PI * 19;
    arc.style.strokeDasharray = C;
    function upd() {
      const max = document.documentElement.scrollHeight - innerHeight;
      const k = max > 0 ? LS.clamp(scrollY / max, 0, 1) : 0;
      arc.style.strokeDashoffset = C * (1 - k);
      pc.textContent = Math.round(k * 100);
      el.classList.toggle('is-on', scrollY > 500);
      updScrub();
      // sub-nav progress (lab pages)
      const sb = $('.subnav__bar');
      if (sb) sb.style.setProperty('--p', k.toFixed(4));
    }
    let tk = false;
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { upd(); tk = false; }); } }, { passive: true });
    addEventListener('resize', upd);
    document.addEventListener('ls:rendered', upd);
    el.addEventListener('click', () => scrollTo({ top: 0, behavior: LS.reduced ? 'auto' : 'smooth' }));
  }

  /* ---------- command palette ---------- */
  function palette() {
    const pal = $('#pal'), input = $('#palInput'), list = $('#palList');
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
    $('#palKey').textContent = isMac ? '⌘ K' : 'Ctrl K';
    let items = [], shown = [], sel = 0, lastFocus = null;

    function build() {
      const go = (h) => () => (location.hash = h);
      const ext = (u) => () => window.open(u, '_blank', 'noopener');
      items = [
        { g: 'Pages', t: 'Home', s: 'Layer 02', k: 'home start', run: go('#/') },
        { g: 'Pages', t: 'Archive', s: 'All reels & labs', k: 'reels labs experiments', run: go('#/archive') },
        { g: 'Pages', t: 'Open source', s: 'GitHub repositories', k: 'github repos open source systems', run: go('#/systems') },
        { g: 'Pages', t: 'Numbers', s: 'Machine learning in numbers', k: 'stats parameters scale memory', run: go('#/numbers') },
        { g: 'Pages', t: 'Architecture', s: 'How the site works', k: 'pillars how stack', run: go('#/architecture') }
      ];
      LS.data.reels.forEach((r) => items.push({ g: 'Labs', t: r.keyword, s: r.title, k: [r.id, r.category, (r.aliases || []).join(' '), (r.tags || []).join(' ')].join(' '), run: go('#/lab/' + r.keyword.toLowerCase()) }));
      LS.data.reels.forEach((r) => items.push({ g: 'Write-ups', t: r.keyword + ' — blog', s: 'Markdown write-up', k: r.title, run: go('#/blog/' + r.keyword.toLowerCase()) }));
      LS.data.systems.forEach((s) => items.push({ g: 'Repos', t: s.name, s: s.tag, k: s.desc, run: ext(s.repo) }));
      items.push(
        { g: 'Actions', t: 'Toggle light / dark theme', s: 'Theme', k: 'theme dark light mode', run: () => LS.theme.toggle() },
        { g: 'Actions', t: 'Instagram — @laatentspace', s: 'External', k: 'reels social', run: ext('https://instagram.com/laatentspace') },
        { g: 'Actions', t: 'GitHub — GauravPatil2515', s: 'External', k: 'code', run: ext('https://github.com/GauravPatil2515') }
      );
    }
    function score(it, q) {
      const hay = (it.t + ' ' + it.s + ' ' + it.k).toLowerCase();
      let ok = true, sc = 0;
      q.split(/\s+/).forEach((w) => {
        const i = hay.indexOf(w);
        if (i < 0) ok = false; else sc += (it.t.toLowerCase().startsWith(w) ? 0 : 1) + i / 400;
      });
      return ok ? sc : -1;
    }
    function render() {
      const q = input.value.trim().toLowerCase();
      shown = (q ? items.map((it) => ({ it, sc: score(it, q) })).filter((x) => x.sc >= 0).sort((a, b) => a.sc - b.sc).map((x) => x.it) : items).slice(0, 40);
      if (sel >= shown.length) sel = 0;
      if (!shown.length) { list.innerHTML = '<div class="pal__empty">Nothing in this layer matches “' + esc(input.value) + '”.</div>'; return; }
      let html = '', g = '';
      shown.forEach((it, i) => {
        if (it.g !== g) { g = it.g; html += '<div class="pal__grp">' + esc(g) + '</div>'; }
        html += '<div class="pal__it' + (i === sel ? ' is-sel' : '') + '" role="option" data-i="' + i + '"><b>' + esc(it.t) + '</b><small>' + esc(it.s) + '</small></div>';
      });
      list.innerHTML = html;
      const s = $('.is-sel', list); s && s.scrollIntoView({ block: 'nearest' });
    }
    function open() {
      if (pal.classList.contains('is-open')) return;
      if (!items.length) build();
      lastFocus = document.activeElement;
      pal.classList.add('is-open'); root.classList.add('is-locked');
      input.value = ''; sel = 0; render();
      setTimeout(() => input.focus(), 30);
    }
    function close() {
      pal.classList.remove('is-open'); root.classList.remove('is-locked');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    function run(i) { const it = shown[i]; if (!it) return; close(); setTimeout(it.run, 60); }
    input.addEventListener('input', () => { sel = 0; render(); });
    list.addEventListener('mousemove', (e) => { const n = e.target.closest('.pal__it'); if (n && +n.dataset.i !== sel) { sel = +n.dataset.i; $$('.pal__it', list).forEach((x) => x.classList.toggle('is-sel', x === n)); } });
    list.addEventListener('click', (e) => { const n = e.target.closest('.pal__it'); if (n) run(+n.dataset.i); });
    pal.addEventListener('mousedown', (e) => { if (e.target === pal) close(); });
    addEventListener('keydown', (e) => {
      const isOpen = pal.classList.contains('is-open');
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); isOpen ? close() : open(); return; }
      if (!isOpen) {
        const tag = (e.target.tagName || '').toLowerCase();
        if (e.key === '/' && tag !== 'input' && tag !== 'textarea') { e.preventDefault(); open(); }
        return;
      }
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(shown.length, 1); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(shown.length, 1); render(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
    });
    $('#palBtn').addEventListener('click', open);
    LS.palette = { open, close };
  }

  LS.ui.init = function () {
    if (LS.reduced) root.classList.add('no-motion');
    LS.mq.reduce.addEventListener && LS.mq.reduce.addEventListener('change', (e) => root.classList.toggle('no-motion', e.matches));
    loader(); nav(); cursor(); ring(); palette();
    document.addEventListener('ls:rendered', () => LS.ui.scan($('#view')));
  };
})();
