(function () {
  'use strict';
  const LS = window.LS;
  const { $, $$, esc } = LS;
  const root = document.documentElement;
  function nav() {
    const menu = $('#menuBtn'), theme = $('#themeBtn');
    function expand(open) {
      menu.setAttribute('aria-expanded', String(open));
    }
    menu.onclick = () => expand(menu.getAttribute('aria-expanded') !== 'true');
    document.addEventListener('click', e => {
      if (!e.target.closest('.sidebar') || e.target.closest('a')) expand(false);
    });
    document.addEventListener('focusin', e => {
      if (!e.target.closest('.sidebar')) expand(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        expand(false);
        menu.focus();
      }
    });
    $('.skip').onclick = e => {
      e.preventDefault();
      $('#view').focus();
      window.scrollTo(0, 0);
    };
    const sync = () => theme.setAttribute('aria-checked', String(LS.theme.get() === 'dark'));
    theme.onclick = LS.theme.toggle;
    addEventListener('ls:theme', sync);
    sync();
    document.addEventListener('ls:route', () => {
      expand(false);
      const { name } = LS.route;
      const active = ({ lab: 'archive', numbers: 'archive', blog: 'journal' })[name] || name;
      $$('[data-route]').forEach(a => {
        if (a.dataset.route === active) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      root.classList.toggle('landing', name === 'home');
      try {
        if (!localStorage.getItem('ls-theme')) {
          root.dataset.theme = name === 'home' || matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
          sync();
        }
      } catch {
        /* Storage can be blocked (private mode); fall back to the default theme. */
      }
    });
  }

  /* ---------- progress ring ---------- */
  function ring() {
    function upd() {
      const max = document.documentElement.scrollHeight - innerHeight;
      const k = max > 0 ? LS.clamp(scrollY / max, 0, 1) : 0;

      const sb = $('.subnav__bar');
      if (sb) sb.style.setProperty('--p', k.toFixed(4));
    }
    let tk = false;
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { upd(); tk = false; }); } }, { passive: true });
    addEventListener('resize', upd);
    document.addEventListener('ls:rendered', upd);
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
        { g: 'Pages', t: 'Home', s: 'Overview & labs', k: 'home start', run: go('#/') },
        { g: 'Pages', t: 'Experiments', s: 'All reels & labs', k: 'archive reels labs experiments', run: go('#/archive') },
        { g: 'Pages', t: 'Projects', s: 'GitHub repositories', k: 'github repos open source systems', run: go('#/systems') },
        { g: 'Pages', t: 'Journal', s: 'All write-ups', k: 'blog', run: go('#/journal') },
        { g: 'Labs', t: 'Autoencoder', s: 'Train in the browser', k: 'compression', run: go('#/autoencoder') },
        { g: 'Labs', t: 'Loss surface', s: 'Compare optimizers', k: 'gradient descent', run: go('#/optimizers') },
        { g: 'Pages', t: 'Numbers', s: 'Machine learning in numbers', k: 'stats parameters scale memory', run: go('#/numbers') },
        { g: 'Pages', t: 'Definition', s: 'What does it mean to learn?', k: 'quote definition learning mitchell experience tasks performance samuel representation', run: go('#/quote') },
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
      input.removeAttribute('aria-activedescendant');
      if (!shown.length) { list.innerHTML = '<div class="pal__empty">Nothing in this layer matches “' + esc(input.value) + '”.</div>'; return; }
      let html = '', g = '';
      shown.forEach((it, i) => {
        if (it.g !== g) { g = it.g; html += '<div class="pal__grp">' + esc(g) + '</div>'; }
        html += '<div class="pal__it' + (i === sel ? ' is-sel' : '') + '" role="option" aria-selected="' + (i === sel) + '" id="command-' + i + '" data-i="' + i + '"><b>' + esc(it.t) + '</b><small>' + esc(it.s) + '</small></div>';
      });
      list.innerHTML = html;
      input.setAttribute('aria-activedescendant', 'command-' + sel);
      const s = $('.is-sel', list); s && s.scrollIntoView({ block: 'nearest' });
    }
    function open() {
      if (pal.classList.contains('is-open')) return;
      build();
      lastFocus = document.activeElement;
      pal.classList.add('is-open'); root.classList.add('is-locked');
      input.value = ''; sel = 0; render();
      input.setAttribute('aria-expanded','true');
      input.focus();
    }
    function close() {
      input.setAttribute('aria-expanded','false');
      pal.classList.remove('is-open'); root.classList.remove('is-locked');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      lastFocus = null;
    }
    function run(i) { const it = shown[i]; if (!it) return; close(); it.run(); }
    input.addEventListener('input', () => { sel = 0; render(); });
    list.addEventListener('mousemove', (e) => { const n = e.target.closest('.pal__it'); if (n && +n.dataset.i !== sel) { sel = +n.dataset.i; input.setAttribute('aria-activedescendant', n.id); $$('.pal__it', list).forEach(x => { x.classList.toggle('is-sel', x === n); x.setAttribute('aria-selected', String(x === n)); }); } });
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
      if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(shown.length, 1); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(shown.length, 1); render(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
    });
    $('#palBtn').addEventListener('click', open);
    LS.palette = { open, close };
  }

  LS.ui = {
    init() {
      nav();
      ring();
      palette();
      document.addEventListener('ls:route', () => {
        if ($('#pal').classList.contains('is-open')) LS.palette.close();
      });
      document.addEventListener('ls:rendered', () => {
        $$('[data-count]').forEach(el => el.textContent = el.dataset.count);
      });
    }
  };
})();
