/* LATENTSPACE — page routes */
(function () {
  'use strict';
  const LS = (window.LS = window.LS || {});
  const { $, $$, esc, pad } = LS;

  const GH = 'https://github.com/GauravPatil2515';
  const IG = 'https://instagram.com/laatentspace';
  const SITE_REPO = GH + '/latentspace-site';
  const ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
  const SEARCH = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="9" r="5.5"/><path d="M13.5 13.5L17 17"/></svg>';
  const GHI = '<svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 014 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>';

  const pageTitle = (t) => (LS.pageTitle = t);
  const reelHref = (r) => '#/lab/' + r.keyword.toLowerCase();
  const blogSlug = (r) => (r.blogPath || '').replace(/^.*\//, '').replace(/\.md$/, '') || r.keyword.toLowerCase();
  const plain = (s) => String(s || '').replace(/[`*_#]/g, '');

  function foot() {
    return `
    <footer class="foot">
      <div class="wrap">
        <div class="foot__cols">
          <div>
            <a class="brand" href="#/" aria-label="LATENTSPACE home"><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#ls-logo"/></svg><span class="brand__txt"><span class="brand__name">LATENT<b>SPACE</b></span><span class="brand__tag">FOR THE TERMINALLY CURIOUS.</span></span></a>
            <p class="lede" style="margin-top:18px;font-size:14px">Same internet. Different layer. A companion archive for every reel: runnable math, Markdown write-ups, and the code behind it.</p>
          </div>
          <div><h4>Explore</h4><ul><li><a href="#/archive">Archive</a></li><li><a href="#/systems">Open source</a></li><li><a href="#/numbers">Numbers</a></li><li><a href="#/architecture">Architecture</a></li></ul></div>
          <div><h4>Labs</h4><ul>${LS.data.reels.slice(0, 5).map((r) => `<li><a href="${reelHref(r)}">${esc(r.keyword)}</a></li>`).join('')}</ul></div>
          <div><h4>Elsewhere</h4><ul><li><a href="${IG}" target="_blank" rel="noopener">Instagram</a></li><li><a href="${GH}" target="_blank" rel="noopener">GitHub</a></li><li><a href="${SITE_REPO}" target="_blank" rel="noopener">This site’s source</a></li></ul></div>
        </div>
      </div>
      <div class="foot__word" aria-hidden="true">LATENTSPACE</div>
      <div class="wrap foot__base"><span>© ${new Date().getFullYear()} LATENTSPACE</span><span>FOR THE TERMINALLY CURIOUS.</span><span>Press <kbd>/</kbd> to search</span></div>
    </footer>`;
  }
  function head(eyebrow, h1, lede) {
    return `<header class="phead"><div class="bg-grid"></div><div class="wrap">
      <span class="eyebrow" data-reveal>${eyebrow}</span>
      <h1 class="h-display" data-split>${h1}</h1>
      ${lede ? `<p class="lede" data-reveal>${lede}</p>` : ''}
    </div></header>`;
  }
  function shead(eyebrow, title, lede, right) {
    return `<div class="shead"><div class="shead__l"><span class="eyebrow" data-reveal>${eyebrow}</span><h2 class="h-section" data-split>${title}</h2>${lede ? `<p class="lede" data-reveal>${lede}</p>` : ''}</div>${right || ''}</div>`;
  }

  /* ================= HOME ================= */
  const R = LS.router;
  R.add('/', 'home', (view) => {
    const reels = LS.data.reels, systems = LS.data.systems;
    const eq = reels.filter((r) => r.formula).map((r) => `<span class="marquee__it"><em>${esc(r.keyword)}</em>${esc(r.formula)}</span>`).join('');
    pageTitle('');
    view.innerHTML = `
    <div class="page">
      <section class="hero">
        <div class="hero__bg" id="hero3dBox">
          <svg class="hero__rings" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <g fill="none" stroke="currentColor" stroke-width="1">
              <ellipse cx="740" cy="300" rx="150" ry="52" transform="rotate(-14 740 300)"/>
              <ellipse cx="740" cy="300" rx="260" ry="92" transform="rotate(-14 740 300)"/>
              <ellipse cx="740" cy="300" rx="380" ry="136" transform="rotate(-14 740 300)"/>
              <ellipse cx="740" cy="300" rx="520" ry="190" transform="rotate(-14 740 300)"/>
              <ellipse cx="740" cy="300" rx="690" ry="256" transform="rotate(-14 740 300)"/>
            </g>
            <g stroke="currentColor" stroke-width="1"><path d="M0 300H1000M740 0V600" stroke-dasharray="2 7"/></g>
          </svg>
          <div class="hcard hcard--loss" aria-hidden="true">
            <div class="hcard__h"><span>Reconstruction loss</span><b id="hcLossV">0.842</b></div>
            <canvas id="hcLoss" width="440" height="150"></canvas>
            <div class="hcard__f"><span>epoch <i id="hcEp">0</i></span><span>MSE · 12 → 1 → 12</span></div>
          </div>
          <div class="hcard hcard--lat" aria-hidden="true">
            <div class="hcard__h"><span>Latent z, 2-D view</span><b>3 clusters</b></div>
            <canvas id="hcLat" width="440" height="190"></canvas>
          </div>
          <canvas id="heroThreeCanvas" role="img" aria-label="An autoencoder drawn in particles: layers of nodes narrow to a bottleneck holding the LATENTSPACE star, then widen again, with signals flowing from input to output"></canvas>
          <span class="hero__lbl" data-lbl="in">input x</span>
          <span class="hero__lbl hero__lbl--z" data-lbl="z">latent z</span>
          <span class="hero__lbl" data-lbl="out">output x̂</span>
        </div>
        <div class="wrap hero__in"><div class="hero__copy">
          <h1 class="h-display hero__h" data-split>The math under machine learning, <em class="hero__em">made to run.</em></h1>
          <p class="lede hero__sub" data-reveal>Short reels on machine learning, AI and statistics. This site has the part a reel can’t fit: a live demo, the derivation and the code for each one.</p>
          <div class="hero__cta" data-reveal>
            <a class="btn" href="#/archive" data-magnetic>Open the archive ${ARROW}</a>
            <a class="hero__link" href="${IG}" target="_blank" rel="noopener">Follow @laatentspace</a>
          </div>
        </div></div>
      </section>

      <div class="marquee" aria-label="Equations from the reels"><div class="marquee__track">${eq}${eq}</div></div>

      <section class="proof"><div class="wrap"><div class="stats">
        <div class="stat"><div class="stat__n">${reels.length}</div><div class="stat__l"><b>Reels with a lab</b>each one runs in your browser</div></div>
        <div class="stat"><div class="stat__n">${reels.filter((r) => r.blogPath).length}</div><div class="stat__l"><b>Written derivations</b>the maths behind each reel</div></div>
        <div class="stat"><div class="stat__n">${systems.length}</div><div class="stat__l"><b>Open-source repos</b>code you can fork</div></div>
        <div class="stat"><div class="stat__n">0</div><div class="stat__l"><b>Sign-ups</b>no account, no tracking</div></div>
      </div></div></section>

      <section class="section section--tight"><div class="wrap">
        ${shead('[ 01 // IN NUMBERS ]', 'Scale, in plain figures.', 'Published numbers from the papers and datasets behind modern ML. No estimates.', `<a class="btn btn--ghost btn--sm" href="#/numbers" data-magnetic>Machine learning in numbers ${ARROW}</a>`)}
        <div class="stats">
          <div class="stat" data-reveal><div class="stat__n"><span data-count="60000"><span class="cnt">0</span></span></div><div class="stat__l"><b>MNIST</b>training images, 28×28 px</div></div>
          <div class="stat" data-reveal style="--d:.05s"><div class="stat__n"><span data-count="1.28" data-dec="2"><span class="cnt">0</span></span><sup>M</sup></div><div class="stat__l"><b>ImageNet-1k</b>training images, 1,000 classes</div></div>
          <div class="stat" data-reveal style="--d:.1s"><div class="stat__n"><span data-count="25.6" data-dec="1"><span class="cnt">0</span></span><sup>M</sup></div><div class="stat__l"><b>ResNet-50</b>parameters (2015)</div></div>
          <div class="stat" data-reveal style="--d:.15s"><div class="stat__n"><span data-count="65"><span class="cnt">0</span></span><sup>M</sup></div><div class="stat__l"><b>Transformer</b>base model parameters (2017)</div></div>
          <div class="stat" data-reveal style="--d:.2s"><div class="stat__n"><span data-count="175"><span class="cnt">0</span></span><sup>B</sup></div><div class="stat__l"><b>GPT-3</b>parameters (2020)</div></div>
          <div class="stat" data-reveal style="--d:.25s"><div class="stat__n">3.14<sup>×10²³</sup></div><div class="stat__l"><b>GPT-3 training</b>floating-point operations</div></div>
        </div>
      </div></section>

      <section class="section"><div class="wrap">
        ${shead('[ 02 // REEL COMPANION ARCHIVE ]', 'Pick a reel. Open the lab.', '', `<a class="btn btn--ghost btn--sm" href="#/archive" data-magnetic>All experiments ${ARROW}</a>`)}
        <div class="idx" id="idx">${reels.map((r, i) => `
          <a class="idx__row" href="${reelHref(r)}" data-reveal data-cursor="OPEN" style="--d:${(i % 6) * 0.04}s">
            <span class="idx__n">${pad(i + 1)}</span>
            <span class="idx__t"><span class="swap"><span>${esc(r.title)}</span><span>${esc(r.keyword)}</span></span></span>
            <span class="idx__c">${esc(r.category)}</span>
            <span class="idx__a">${ARROW}</span>
          </a>`).join('')}</div>
        <figure class="qt" data-reveal>
          <blockquote>Every algorithm here asks one question: <span class="serif">where do I draw the line?</span> Linear regression draws it through the data. Logistic regression bends it into a probability. An SVM pushes it as far from both classes as it can. Neural nets, transformers and latent spaces are that same question, asked in more dimensions.</blockquote>
          <figcaption>LINEAR · LOGISTIC · SVM · ONE IDEA, TEN REELS</figcaption>
        </figure>
      </div></section>

      <section class="section section--tight"><div class="wrap">
        ${shead('[ 03 // OPEN SOURCE ]', 'Code you can clone.', 'Larger builds that grew out of the reels, each with a public repository.', `<a class="btn btn--sm" href="#/systems" data-magnetic>All repositories ${ARROW}</a>`)}
        <div class="sys-top">${systems.slice(0, 3).map((s) => sysCard(s)).join('')}</div>
      </div></section>

      <section class="section"><div class="wrap">
        ${shead('[ 04 // WHY IT’S DIFFERENT ]', 'Four rules for every topic.', '')}
        <div class="pillars">
          ${pillar('01', 'Made to be run', 'Each idea ships as a live sandbox: change a parameter and watch the model respond, instead of staring at a static diagram.', 'M4 20L20 4M4 4h16v16')}
          ${pillar('02', 'Real math, no hand-waving', 'The networks, loss curves and clustering demos run real forward and backward passes in your browser. Nothing is faked or pre-rendered.', 'M4 18c4-12 8 4 16-12')}
          ${pillar('03', 'Written derivations', 'Every reel has a matching write-up with the derivation, the code and the reasoning, in plain Markdown at <code>blogs/&lt;kw&gt;.md</code>.', 'M5 4h14v16H5zM8 9h8M8 13h8M8 17h5')}
          ${pillar('04', 'One keyword per reel', 'Each reel maps to a keyword and a deep link such as <code>?kw=TURING</code>, so a reel caption can point straight to its lab.', 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1')}
        </div>
      </div></section>

      <section class="section section--tight"><div class="wrap">
        <div class="flow">
          <div class="flow__s" data-reveal><span>STEP 01</span><b>Reel</b><p>See the idea move on Instagram in under a minute.</p></div>
          <div class="flow__s" data-reveal style="--d:.08s"><span>STEP 02</span><b>Blog &amp; demo</b><p>Open its lab, run the model, read the derivation.</p></div>
          <div class="flow__s" data-reveal style="--d:.16s"><span>STEP 03</span><b>GitHub</b><p>Clone the code and make it your own.</p></div>
        </div>
      </div></section>

      <section class="cta"><div class="wrap">
        <span class="eyebrow" data-reveal>[ NEXT ]</span>
        <h2 class="h-display" data-split>For the terminally curious.</h2>
        <div class="cta__row">
          <a class="btn" href="#/archive" data-magnetic data-cursor="GO">Open the archive ${ARROW}</a>
          <a class="btn btn--ghost" href="${IG}" target="_blank" rel="noopener" data-magnetic>Follow @laatentspace</a>
        </div>
      </div></section>
      ${foot()}
    </div>`;

    // 3D hero
    const lite = LS.mobile || LS.touch;
    if (window.THREE && LS.initHero) {
      try { LS.initHero({ lite, reduced: LS.reduced, paused: () => document.hidden }); } catch (e) { console.warn('hero3d', e); }
    } else {
      $('#hero3dBox').style.display = 'none';
    }

    return null;
  });

  function pillar(n, h, p, d) {
    return `<div class="pillar" data-reveal><span class="pillar__n">${n}</span><h3>${h}</h3><p>${p}</p></div>`;
  }

  /* ================= ARCHIVE ================= */
  R.add('/archive', 'archive', (view) => {
    const reels = LS.data.reels;
    const cats = ['ALL'].concat(Array.from(new Set(reels.map((r) => r.category))));
    pageTitle('Archive');
    view.innerHTML = `<div class="page">
      ${head('[ ARCHIVE // ' + pad(reels.length) + ' EXPERIMENTS ]', 'Every reel, runnable.', 'Filter by kind. Each card opens a full lab: live sandbox, source, write-up and repo.')}
      <section class="section section--tight"><div class="wrap">
        <div class="filters" role="group" aria-label="Filter by category">${cats.map((c, i) => `<button class="chip${i === 0 ? ' is-on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
        <div class="cards" id="cards"></div>
      </div></section>
      ${foot()}
    </div>`;
    const grid = $('#cards');
    function draw(cat) {
      LS.thumbs.clear();
      const list = cat === 'ALL' ? reels : reels.filter((r) => r.category === cat);
      grid.innerHTML = list.map((r) => `
        <a class="card corner-card" href="${reelHref(r)}" data-reveal data-cursor="OPEN">
          <div class="card__thumb"><canvas width="340" height="185" data-type="${esc(r.sandboxType)}"></canvas><span class="card__id">${esc(r.id)}</span></div>
          <div class="card__body">
            <div class="card__meta"><b>${esc(r.keyword)}</b><span>${esc(r.category)}</span></div>
            <h3>${esc(r.title)}</h3>
            <p>${esc(r.shortDesc)}</p>
            <span class="card__go"><span class="swap"><span>Open lab</span><span>Run it →</span></span></span>
          </div>
        </a>`).join('');
      $$('canvas', grid).forEach((c) => LS.thumbs.add(c, c.dataset.type));
      LS.ui.scan(grid);
    }
    draw('ALL');
    $('.filters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]'); if (!b) return;
      $$('.filters .chip').forEach((x) => x.classList.toggle('is-on', x === b));
      draw(b.dataset.cat);
    });
    return () => LS.thumbs.clear();
  });

  /* ================= LAB ================= */
  R.add('/lab/:id', 'lab', async (view, p) => {
    const reels = LS.data.reels;
    const r = LS.findReel(p.id);
    if (!r) { view.innerHTML = `<div class="page"><section class="section"><div class="wrap empty"><h2 class="h-section">No lab called “${esc(p.id)}”.</h2><p class="lede" style="margin:18px auto">Try one of: ${reels.map((x) => esc(x.keyword)).join(', ')}.</p><a class="btn" href="#/archive">Open the archive</a></div></section></div>`; return null; }
    const i = reels.indexOf(r), prev = reels[(i - 1 + reels.length) % reels.length], next = reels[(i + 1) % reels.length];
    const clone = 'git clone ' + r.githubUrl + '.git';
    pageTitle(r.keyword + ' — ' + r.title);
    view.innerHTML = `<div class="page">
      <header class="lab-hero"><div class="bg-grid"></div><div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a> <span>/</span> <a href="#/archive">Archive</a> <span>/</span> ${esc(r.keyword)}</nav>
        <div class="lab-badges"><span class="tag k">IG KEYWORD: ${esc(r.keyword)}</span><span class="tag">${esc(r.id)}</span><span class="tag">${esc(r.category)}</span><span class="tag">${esc(r.language)}</span></div>
        <h1 data-split>${esc(r.title)}</h1>
        <p class="lede" data-reveal>${esc(r.shortDesc)}</p>
        ${r.formula ? `<div class="formula mono" data-reveal>${esc(r.formula)}</div>` : ''}
        <div class="lab-actions" data-reveal>
          <a class="btn" href="${esc(r.githubUrl)}" target="_blank" rel="noopener" data-magnetic>${GHI} GitHub repo</a>
          ${r.reelUrl ? `<a class="btn btn--ghost" href="${esc(r.reelUrl)}" target="_blank" rel="noopener" data-magnetic>Watch the reel</a>` : ''}
          <button class="btn btn--ghost" id="shareBtn" data-magnetic>Copy share link</button>
        </div>
      </div></header>

      <nav class="subnav" aria-label="Lab sections"><div class="wrap subnav__in">
        <a href="#sec-sandbox" data-sec="sec-sandbox" class="is-on">Sandbox</a><a href="#sec-source" data-sec="sec-source">Source</a><a href="#sec-blog" data-sec="sec-blog">Blog</a><a href="#sec-repo" data-sec="sec-repo">Repo</a>
        <span class="subnav__sp"></span><span class="tag">${esc(r.keyword)}</span>
        <div class="subnav__bar"></div>
      </div></nav>

      <section class="lab-sec" id="sec-sandbox"><div class="wrap">
        <div class="lab-sec__h"><span>01</span><h2>Live sandbox</h2></div>
        <div class="sandbox">
          <div class="sandbox__win"><div class="sandbox__bar"><i></i><i></i><i></i><span>${esc(r.id)} · ${esc(r.sandboxType)}</span></div><canvas id="sbCanvas" width="640" height="480" aria-label="${esc(r.title)} interactive sandbox"></canvas></div>
          <div class="sandbox__ctl" id="sbCtl"></div>
          <p class="sandbox__hint">Runs entirely in your browser. No server, no tracking.</p>
        </div>
      </div></section>

      <section class="lab-sec" id="sec-source"><div class="wrap">
        <div class="lab-sec__h"><span>02</span><h2>Source</h2></div>
        <div class="codebox"><div class="codebox__bar"><b>${esc(r.fileName)}</b><span>${esc(r.language)}</span><button class="btn btn--ghost btn--sm" id="copyCode">Copy code</button></div><pre><code id="codeEl"></code></pre></div>
        <div class="clone"><code class="mono">${esc(clone)}</code><button class="btn btn--ghost btn--sm" id="copyClone">Copy</button></div>
        ${r.reelSpec ? `<p class="note" style="margin-top:14px">Reel spec — ${esc(r.reelSpec)}</p>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:14px">${(r.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      </div></section>

      <section class="lab-sec" id="sec-blog"><div class="wrap">
        <div class="lab-sec__h"><span>03</span><h2>Write-up</h2></div>
        <div class="blog-layout"><article class="prose" id="blogEl"><p class="dim mono">Loading write-up…</p></article><aside class="toc" id="tocEl" aria-label="On this page"></aside></div>
        <p style="margin-top:18px"><a class="btn btn--ghost btn--sm" href="#/blog/${esc(blogSlug(r))}">Open as a full page ${ARROW}</a></p>
      </div></section>

      <section class="lab-sec" id="sec-repo"><div class="wrap">
        <div class="lab-sec__h"><span>04</span><h2>Repo</h2></div>
        <p class="lede">Everything above lives in one repository: code, assets and the Markdown source of the write-up. Clone it, fork it, ship something stranger.</p>
        <div class="lab-actions" style="margin-top:20px"><a class="btn" href="${esc(r.githubUrl)}" target="_blank" rel="noopener" data-magnetic>${GHI} Open on GitHub</a></div>
      </div></section>

      <nav class="pn" aria-label="Previous and next lab">
        <a href="${reelHref(prev)}"><small>← Previous</small><b>${esc(prev.title)}</b></a>
        <a href="${reelHref(next)}"><small>Next →</small><b>${esc(next.title)}</b></a>
      </nav>
      ${foot()}
    </div>`;
    $('#codeEl').textContent = r.code || '';
    $('#copyCode').addEventListener('click', () => LS.copy(r.code || '', 'Code'));
    $('#copyClone').addEventListener('click', () => LS.copy(clone, 'Clone command'));
    $('#shareBtn').addEventListener('click', () => LS.copy(location.origin + location.pathname + '?kw=' + r.keyword, 'Share link'));

    try { LS.sandbox.mount($('#sbCanvas'), $('#sbCtl'), r); } catch (e) { console.warn('sandbox', e); }
    loadBlog(r, $('#blogEl'), $('#tocEl'));

    // sub-nav scrollspy
    const secs = $$('.lab-sec', view), links = $$('.subnav a', view);
    const spy = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) links.forEach((a) => a.classList.toggle('is-on', a.dataset.sec === en.target.id)); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    secs.forEach((s) => spy.observe(s));
    links.forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const t = document.getElementById(a.dataset.sec);
      t && t.scrollIntoView({ behavior: LS.reduced ? 'auto' : 'smooth', block: 'start' });
    }));
    return () => { spy.disconnect(); try { LS.sandbox.unmount(); } catch (e) {} };
  });

  async function fetchMd(r) {
    try {
      const res = await fetch(r.blogPath.replace(/^\.\//, ''));
      if (!res.ok) throw new Error(res.status);
      return await res.text();
    } catch (e) { return null; }
  }
  function renderMd(md, r) {
    if (md && window.marked) {
      try { return window.marked.parse(md); } catch (e) { /* fall through */ }
    }
    return `<h1>${esc(r.title)}</h1><p>${esc(r.shortDesc)}</p>${r.formula ? `<pre><code>${esc(r.formula)}</code></pre>` : ''}<p class="dim">The full write-up could not be loaded.</p>`;
  }
  async function loadBlog(r, el, tocEl) {
    const md = await fetchMd(r);
    if (!el.isConnected) return;
    el.innerHTML = renderMd(md, r);
    $$('a[href^="http"]', el).forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });
    const hs = $$('h2', el);
    if (tocEl) {
      if (hs.length < 2) { tocEl.style.display = 'none'; return; }
      hs.forEach((h, i) => (h.id = 'h-' + i));
      tocEl.innerHTML = '<small>On this page</small>' + hs.map((h, i) => `<a href="#h-${i}" data-h="h-${i}">${esc(h.textContent)}</a>`).join('');
      tocEl.addEventListener('click', (e) => {
        const a = e.target.closest('a'); if (!a) return;
        e.preventDefault(); document.getElementById(a.dataset.h).scrollIntoView({ behavior: LS.reduced ? 'auto' : 'smooth' });
      });
      const so = new IntersectionObserver((ents) => {
        ents.forEach((en) => { if (en.isIntersecting) $$('a', tocEl).forEach((a) => a.classList.toggle('is-on', a.dataset.h === en.target.id)); });
      }, { rootMargin: '-20% 0px -70% 0px' });
      hs.forEach((h) => so.observe(h));
    }
  }

  /* ================= BLOG ================= */
  R.add('/blog/:slug', 'blog', async (view, p) => {
    const r = LS.findReel(p.slug) || LS.data.reels.find((x) => blogSlug(x) === p.slug.toLowerCase());
    if (!r) { view.innerHTML = `<div class="page"><section class="section"><div class="wrap empty"><h2 class="h-section">No write-up called “${esc(p.slug)}”.</h2><p style="margin:18px"><a class="btn" href="#/archive">Back to archive</a></p></div></section></div>`; return null; }
    pageTitle(r.title + ' — write-up');
    view.innerHTML = `<div class="page">
      <header class="phead"><div class="bg-grid"></div><div class="wrap">
        <nav class="crumbs"><a href="#/">Home</a> <span>/</span> <a href="#/archive">Archive</a> <span>/</span> <a href="${reelHref(r)}">${esc(r.keyword)}</a> <span>/</span> Write-up</nav>
        <h1 class="h-display" data-split style="font-size:clamp(34px,6vw,84px)">${esc(r.title)}</h1>
        <div class="lab-actions" style="margin-top:22px"><a class="btn" href="${reelHref(r)}" data-magnetic>Open the lab ${ARROW}</a><a class="btn btn--ghost" href="${esc(r.githubUrl)}" target="_blank" rel="noopener" data-magnetic>GitHub</a></div>
      </div></header>
      <section class="section section--tight"><div class="wrap"><div class="blog-layout"><article class="prose" id="blogEl"><p class="dim mono">Loading…</p></article><aside class="toc" id="tocEl"></aside></div></div></section>
      ${foot()}</div>`;
    loadBlog(r, $('#blogEl'), $('#tocEl'));
    return null;
  });

  /* ================= SYSTEMS ================= */
  function sysCard(s) {
    return `<article class="sys" data-reveal style="--d:${(s.rank - 1) * 0.07}s">
      <div class="sys__rank"><span>${esc(s.id)} · ${esc(s.tag)}</span><b>${pad(s.rank)}</b></div>
      <h3>${esc(s.name)}</h3>
      <div class="sys__metric">${esc(s.metric)}</div>
      <p>${esc(s.desc)}</p>
            <div class="sys__cta"><a class="btn btn--sm" href="${esc(s.repo)}" target="_blank" rel="noopener" data-magnetic>${GHI} Repo</a><button class="btn btn--ghost btn--sm" data-clone="${esc(s.repo)}.git">Copy clone</button></div>
    </article>`;
  }
  R.add('/systems', 'systems', (view) => {
    const sy = LS.data.systems;
    pageTitle('Open source');
    view.innerHTML = `<div class="page">
      ${head('[ OPEN SOURCE // ' + pad(sy.length) + ' REPOSITORIES ]', 'Open-source builds.', 'Bigger projects that grew out of the reels. Each one is a public repository you can read, run and fork.')}
      <section class="section section--tight"><div class="wrap">
        <div class="sys-top">${sy.slice(0, 3).map(sysCard).join('')}</div>
        <div class="sys-list">${sy.slice(3).map((s) => `
          <div class="sys-row" data-reveal>
            <span class="sys-row__n">${pad(s.rank)}</span>
            <div><h3>${esc(s.name)}</h3><small>${esc(s.tag)} · ${esc(s.metric)}</small></div>
            <p>${esc(s.desc)}</p>
            <div class="sys-row__cta"><a class="btn btn--sm" href="${esc(s.repo)}" target="_blank" rel="noopener">Repo</a><button class="btn btn--ghost btn--sm" data-clone="${esc(s.repo)}.git">Clone</button></div>
          </div>`).join('')}</div>
      </div></section>
      ${foot()}</div>`;
    view.addEventListener('click', (e) => { const b = e.target.closest('[data-clone]'); if (b) LS.copy('git clone ' + b.dataset.clone, 'Clone command'); });
    return null;
  });

  /* ================= NUMBERS ================= */
  const MODELS = [
    { n: 'LeNet-5', y: 1998, p: 6e4, note: 'Handwritten digits on a bank-cheque budget. The ancestor of every conv-net.' },
    { n: 'AlexNet', y: 2012, p: 6e7, note: 'Two GPUs, 60M parameters, and the ImageNet moment.' },
    { n: 'ResNet-50', y: 2015, p: 2.56e7, note: 'Skip connections made depth trainable. Smaller than AlexNet, far stronger.' },
    { n: 'Transformer', y: 2017, p: 6.5e7, note: '“Attention is all you need” — the base model, 65M parameters.' },
    { n: 'BERT-base', y: 2018, p: 1.1e8, note: 'Bidirectional pre-training became the default for language understanding.' },
    { n: 'GPT-2', y: 2019, p: 1.5e9, note: '1.5B parameters. Judged too dangerous to release at first.' },
    { n: 'GPT-3', y: 2020, p: 1.75e11, note: '175B parameters: the first scale that made few-shot prompting work.' },
    { n: 'Llama 2 70B', y: 2023, p: 7e10, note: 'Open weights at 70B. Within reach of one multi-GPU box once quantised.' }
  ];
  const fmtP = (p) => (p >= 1e9 ? (p / 1e9).toFixed(p >= 1e11 ? 0 : 1).replace(/\.0$/, '') + 'B' : p >= 1e6 ? (p / 1e6).toFixed(p >= 1e8 ? 0 : 1).replace(/\.0$/, '') + 'M' : (p / 1e3).toFixed(0) + 'K');
  const fmtB = (b) => (b >= 1e12 ? (b / 1e12).toFixed(2) + ' TB' : b >= 1e9 ? (b / 1e9).toFixed(b >= 1e11 ? 0 : 1) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : (b / 1e3).toFixed(0) + ' KB');

  R.add('/numbers', 'numbers', (view) => {
    pageTitle('Numbers');
    view.innerHTML = `<div class="page">
      ${head('[ NUMBERS // MACHINE LEARNING, MADE VISIBLE ]', 'Machine learning, in numbers.', 'Parameter counts have grown by six orders of magnitude in 25 years. Drag the timeline, pick a model, and see what its weights cost in memory.')}
      <section class="section section--tight"><div class="wrap">
        <div class="scale">
          <div class="scale__chart corner-card" data-reveal>
            <svg id="scSvg" viewBox="0 0 640 380" role="group" aria-label="Parameters of landmark models, 1995 to 2025, log scale"></svg>
            <div class="scale__ctl"><label for="scYear">Show models up to</label><input id="scYear" type="range" min="1998" max="2025" step="1" value="2025"><output id="scOut">2025</output></div>
          </div>
          <div class="scale__read corner-card" data-reveal style="--d:.08s" aria-live="polite">
            <span class="eyebrow">Selected model</span>
            <h3 id="scName"></h3>
            <div class="scale__big"><span id="scBig"></span><small id="scYr"></small></div>
            <p class="scale__note" id="scNote"></p>
            <div class="mem" id="scMem"></div>
            <p class="scale__foot">Weights only (params × bytes). Excludes KV cache and activations — see <a href="#/lab/transformer">TRANSFORMER</a> and <a href="${GH}/EKVA" target="_blank" rel="noopener">EKVA</a> for the cache side.</p>
          </div>
        </div>
      </div></section>
      <section class="section section--tight"><div class="wrap">
        ${shead('[ ON THIS SITE ]', 'The numbers behind this site.', '')}
        <div class="stats">
          <div class="stat" data-reveal><div class="stat__n"><span data-count="${LS.data.reels.length}"><span class="cnt">0</span></span></div><div class="stat__l"><b>Reels &amp; labs</b>runnable</div></div>
          <div class="stat" data-reveal><div class="stat__n"><span data-count="${LS.data.systems.length}"><span class="cnt">0</span></span></div><div class="stat__l"><b>GitHub repos</b>open source</div></div>
          <div class="stat" data-reveal><div class="stat__n"><span data-count="${LS.data.reels.length}"><span class="cnt">0</span></span></div><div class="stat__l"><b>Write-ups</b>Markdown</div></div>
          <div class="stat" data-reveal><div class="stat__n"><span data-count="0"><span class="cnt">0</span></span></div><div class="stat__l"><b>Build steps</b>plain HTML, CSS, JS</div></div>
          <div class="stat" data-reveal><div class="stat__n"><span data-count="2"><span class="cnt">0</span></span></div><div class="stat__l"><b>Libraries</b>Three.js, marked</div></div>
          </div>
        <p class="note" style="margin-top:16px">Parameter counts are published figures for each model (base configurations). Memory figures are arithmetic: parameters × bytes per weight.</p>
      </div></section>
      ${foot()}</div>`;

    // chart
    const svg = $('#scSvg'), W = 640, H = 380, L = 54, Rr = 24, T = 20, B = 44;
    const X = (y) => L + ((y - 1995) / 30) * (W - L - Rr);
    const Y = (p) => T + (1 - (Math.log10(p) - 4) / 8) * (H - T - B);
    let g = '<g class="ax">';
    for (let e = 4; e <= 12; e += 2) g += `<line x1="${L}" x2="${W - Rr}" y1="${Y(Math.pow(10, e))}" y2="${Y(Math.pow(10, e))}"/><text x="${L - 10}" y="${Y(Math.pow(10, e)) + 4}" text-anchor="end">10${sup(e)}</text>`;
    for (let y = 1995; y <= 2025; y += 5) g += `<text x="${X(y)}" y="${H - 16}" text-anchor="middle">${y}</text>`;
    g += `<line class="ax-base" x1="${L}" x2="${W - Rr}" y1="${H - B}" y2="${H - B}"/></g>`;
    const sorted = MODELS.slice().sort((a, b) => a.y - b.y);
    g += `<polyline class="ln" points="${sorted.map((m) => X(m.y) + ',' + Y(m.p)).join(' ')}"/>`;
    MODELS.forEach((m, i) => {
      const x = X(m.y), y = Y(m.p), anchor = x > W - 120 ? 'end' : 'start', dx = anchor === 'end' ? -12 : 12;
      g += `<g class="pt" data-i="${i}" tabindex="0" role="button" aria-label="${esc(m.n)}, ${m.y}, ${fmtP(m.p)} parameters"><circle class="halo" cx="${x}" cy="${y}" r="15"/><circle class="dot" cx="${x}" cy="${y}" r="5"/><text x="${x + dx}" y="${y - 10}" text-anchor="${anchor}">${esc(m.n)}</text></g>`;
    });
    svg.innerHTML = g;
    function sup(n) { return String(n).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join(''); }

    const nm = $('#scName'), big = $('#scBig'), yr = $('#scYr'), note = $('#scNote'), mem = $('#scMem');
    const PREC = [['fp32', 4], ['fp16', 2], ['int8', 1], ['int4', 0.5]];
    let sel = 6;
    function show(i) {
      sel = i; const m = MODELS[i];
      $$('.pt', svg).forEach((n) => n.classList.toggle('is-sel', +n.dataset.i === i));
      nm.textContent = m.n; big.textContent = fmtP(m.p); yr.textContent = ' params · ' + m.y; note.textContent = m.note;
      const max = m.p * 4;
      mem.innerHTML = PREC.map(([l, b]) => `<div class="mem__r"><span>${l}</span><span class="mem__bar"><i style="width:${(m.p * b / max * 100).toFixed(1)}%"></i></span><b>${fmtB(m.p * b)}</b></div>`).join('');
    }
    svg.addEventListener('click', (e) => { const n = e.target.closest('.pt'); if (n) show(+n.dataset.i); });
    svg.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.pt')) { e.preventDefault(); show(+e.target.closest('.pt').dataset.i); } });
    const yearEl = $('#scYear'), out = $('#scOut');
    yearEl.addEventListener('input', () => {
      const cut = +yearEl.value; out.textContent = cut;
      $$('.pt', svg).forEach((n) => n.classList.toggle('is-off', MODELS[+n.dataset.i].y > cut));
      if (MODELS[sel].y > cut) { const vis = MODELS.map((m, i) => [m, i]).filter(([m]) => m.y <= cut); if (vis.length) show(vis[vis.length - 1][1]); }
    });
    show(6);
    return null;
  });

  /* ================= ARCHITECTURE ================= */
  R.add('/architecture', 'architecture', (view) => {
    pageTitle('Architecture');
    view.innerHTML = `<div class="page">
      ${head('[ ARCHITECTURE ]', 'How the layer works.', 'A static site on purpose: no framework, no build step, nothing between the idea and your browser.')}
      <section class="section section--tight"><div class="wrap">
        <div class="pillars">
          ${pillar('A', 'Static, hash-routed', 'Plain HTML, CSS and ES modules on Vercel. Routes live after the <code>#</code>, so every page is shareable and cache-friendly.', 'M4 6h16M4 12h16M4 18h10')}
          ${pillar('B', 'Data-driven', 'Reels live in <code>data/reels.json</code>, repos in <code>data/systems.json</code>, write-ups in <code>blogs/*.md</code>. Edit data, not code.', 'M5 5h14v4H5zM5 11h14v4H5zM5 17h14v2H5z')}
          ${pillar('C', 'Runs in your browser', 'Canvas, WebGL and plain JS solvers. Nothing leaves your device; there is no backend to trust.', 'M4 5h16v11H4zM9 20h6')}
          ${pillar('D', 'Accessible by default', 'Keyboard palette (<kbd>Ctrl K</kbd>), reduced-motion support, dark and light themes, and a mobile layout with its own navigation.', 'M12 4a2 2 0 100 4 2 2 0 000-4zM5 10h14M12 10v10M8 20l4-6 4 6')}
        </div>
      </div></section>
      <section class="section section--tight"><div class="wrap">
        ${shead('[ ADD A REEL ]', 'Three steps, no code.', '')}
        <div class="flow">
          <div class="flow__s" data-reveal><span>STEP 01</span><b>Write</b><p>Add <code>blogs/&lt;keyword&gt;.md</code> with the write-up.</p></div>
          <div class="flow__s" data-reveal style="--d:.08s"><span>STEP 02</span><b>Register</b><p>Append an entry to <code>data/reels.json</code>.</p></div>
          <div class="flow__s" data-reveal style="--d:.16s"><span>STEP 03</span><b>Push</b><p>Push to <code>main</code>. Vercel ships it; <code>?kw=KEYWORD</code> works at once.</p></div>
        </div>
      </div></section>
      <section class="cta"><div class="wrap"><h2 class="h-display" data-split>Read the source.</h2><div class="cta__row"><a class="btn" href="${SITE_REPO}" target="_blank" rel="noopener" data-magnetic>${GHI} latentspace-site</a><a class="btn btn--ghost" href="#/archive" data-magnetic>Back to the archive</a></div></div></section>
      ${foot()}</div>`;
    return null;
  });
})();
