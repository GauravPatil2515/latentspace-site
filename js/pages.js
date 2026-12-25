/* LATENTSPACE — page routes */
(function () {
  'use strict';
  const LS = (window.LS = window.LS || {});
  const { $, $$, esc, pad } = LS;

  const GH = 'https://github.com/GauravPatil2515';
  const ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
  const GHI = '<svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 014 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>';

  const pageTitle = (t) => (LS.pageTitle = t);
  const reelHref = (r) => '#/lab/' + r.keyword.toLowerCase();
  const blogSlug = (r) => (r.blogPath || '').replace(/^.*\//, '').replace(/\.md$/, '') || r.keyword.toLowerCase();

  function head(eyebrow, h1, lede) {
    return `<header class="phead"><div class="bg-grid"></div><div class="wrap">
      ${eyebrow ? '<span class="eyebrow">' + eyebrow + '</span>' : ''}
      <h1 class="h-display">${h1}</h1>
      ${lede ? `<p class="lede">${lede}</p>` : ''}
    </div></header>`;
  }
  function shead(eyebrow, title, lede, right) {
    return `<div class="shead"><div class="shead__l">${eyebrow ? '<span class="eyebrow">' + eyebrow + '</span>' : ''}<h2 class="h-section">${title}</h2>${lede ? `<p class="lede">${lede}</p>` : ''}</div>${right || ''}</div>`;
  }

  const R = LS.router;
  const topic = r => r.category === 'CODE-ART' ? 'Code art' : r.keyword === 'SHUFFLE' ? 'Statistics' : 'Machine learning';
  const names = {
    PLANET: 'ASCII cosmos', SHUFFLE: 'The shuffle algorithm', JELLY: 'Bioluminescent jellyfish',
    DAY3: 'Softmax and temperature', FLOWER: 'Living lilies', NEURON: 'Draw a digit',
    TURING: 'Turing bloom', FALLS: 'Latent falls', ML: 'Four classical solvers', TRANSFORMER: 'Inside a transformer'
  };

  R.add('/archive', 'archive', view => {
    pageTitle('Experiments');
    view.innerHTML = `<div class="page wrap library">
      <h1 class="h-display">Experiments</h1>
      <p class="lede">Every algorithm in the lab, with its live graph, the formula behind it, and where to read or run it.</p>
      <div class="exp-list">${LS.data.reels.map(r => `<article class="exp">
        <a class="exp__media" href="${reelHref(r)}" aria-label="Open ${esc(names[r.keyword] || r.title)}">
          <canvas aria-hidden="true" width="340" height="185" data-type="${esc(r.sandboxType)}"></canvas>
        </a>
        <div class="exp__body">
          <small>${topic(r)} · ${esc(r.keyword)} · ${esc(r.category)}</small>
          <h2>${esc(names[r.keyword] || r.title)}</h2>
          <p class="exp__title">${esc(r.title)}</p>
          <p>${esc(r.shortDesc)}</p>
          <dl class="exp__facts">
            <div><dt>Formula</dt><dd><code>${esc(r.formula)}</code></dd></div>
            <div><dt>Language</dt><dd>${esc(r.language)}</dd></div>
            <div><dt>Spec</dt><dd>${esc(r.reelSpec)}</dd></div>
            <div><dt>Also known as</dt><dd>${r.aliases.length ? r.aliases.map(esc).join(', ') : '—'}</dd></div>
          </dl>
          <ul class="exp__tags">${r.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
          <nav class="exp__links" aria-label="Links for ${esc(names[r.keyword] || r.title)}">
            <a href="${reelHref(r)}">Open the lab ${ARROW}</a>
            ${r.blogPath ? `<a href="#/blog/${esc(blogSlug(r))}">Write-up ${ARROW}</a>` : ''}
            ${r.githubUrl ? `<a href="${esc(r.githubUrl)}" target="_blank" rel="noopener">Source ↗</a>` : ''}
            <a href="${esc(r.reelUrl)}" target="_blank" rel="noopener">Reel ↗</a>
          </nav>
        </div>
      </article>`).join('')}</div>
    </div>`;
    $$('canvas', view).forEach(c => LS.thumbs.add(c, c.dataset.type));
    return () => LS.thumbs.clear();
  });

  R.add('/journal', 'journal', view => {
    pageTitle('Journal');
    view.innerHTML = `<div class="wrap library"><h1 class="h-display">Journal</h1>
      ${LS.data.reels.filter(r => r.blogPath).map(r => `<a class="entry" href="#/blog/${esc(blogSlug(r))}">
        <small>${topic(r)}</small><h2>${esc(r.title)}</h2>${ARROW}</a>`).join('')}</div>`;
  });

  R.add('/architecture', 'archive', view => {
    pageTitle('Model foundations');
    view.innerHTML = `<section class="section"><div class="wrap">
        ${shead('Foundations', 'Basic models. One line each.', 'The core algorithms behind modern ML: why each one was invented and why it still matters.', `<a class="btn btn--ghost btn--sm" href="#/numbers">ML in numbers ${ARROW}</a>`)}
        <div class="idx" id="idx">${[
          { id: 'linreg', tag: 'OLS', name: 'Linear Regression', swap: 'ŷ = wᵀx + b', era: '1805 · REGRESSION', quote: 'Born to track asteroids in 1805; still the baseline every forecasting model has to beat.', href: '#/lab/ml' },
          { id: 'logreg', tag: 'SIGMOID', name: 'Logistic Regression', swap: 'P(y=1|x) = σ(wᵀx + b)', era: '1958 · CLASSIFICATION', quote: 'Bends a straight line into a calibrated probability. The workhorse of medicine, credit, and ranking.', href: '#/lab/ml' },
          { id: 'knn', tag: 'k-NN', name: 'k-Nearest Neighbors', swap: 'ŷ = mode({ yᵢ : xᵢ ∈ Nₖ(x) })', era: '1951 · NON-PARAMETRIC', quote: 'No training loop at all: it remembers the dataset and lets your closest neighbors cast the vote.', href: '#/lab/ml' },
          { id: 'tree', tag: 'TREE', name: 'Decision Trees', swap: 'IG = H(S) − Σ (|Sᵥ|/|S|)·H(Sᵥ)', era: '1963 · TABULAR', quote: 'Turns messy tables into human-readable if-else rules. The root of every gradient-boosted champion.', href: '#/lab/ml' },
          { id: 'kmeans', tag: 'k-MEANS', name: 'k-Means Clustering', swap: 'min Σₖ Σₓ∈Cₖ ‖x − μₖ‖²', era: '1957 · UNSUPERVISED', quote: 'Conceived at Bell Labs to quantize signals; still the fastest way to find structure without labels.', href: '#/lab/ml' },
          { id: 'svm', tag: 'SVM', name: 'Support Vector Machine', swap: 'min ½‖w‖²  s.t.  yᵢ(wᵀxᵢ + b) ≥ 1', era: '1995 · MARGIN', quote: 'Doesn’t just separate classes. It carves the widest possible street between them.', href: '#/lab/ml' },
          { id: 'mlp', tag: 'MLP', name: 'Perceptron & MLP', swap: 'ŷ = φ(W₂·σ(W₁x + b₁) + b₂)', era: '1958 · NEURAL NETS', quote: 'Wired in 1958 to recognize shapes; stack it with backprop and it becomes a universal approximator.', href: '#/lab/neuron' },
          { id: 'attn', tag: 'ATTN', name: 'Transformer', swap: 'Attention(Q,K,V) = softmax(QKᵀ / √dₖ)V', era: '2017 · ATTENTION', quote: 'Replaced recurrence with parallel self-attention, so every token reads every other token at once.', href: '#/lab/transformer' },
        ].map((m, i) => `
          <a class="idx__row" href="${m.href}" data-graph="${m.id}" data-tag="${m.tag}" style="--d:${(i % 6) * 0.04}s">
            <span class="idx__n">${pad(i + 1)}</span>
            <span class="idx__main">
              <span class="idx__t"><span class="swap"><span>${esc(m.name)}</span><span>${esc(m.swap)}</span></span></span>
              <span class="idx__q">${esc(m.quote)}</span>
            </span>
            <span class="idx__c">${esc(String(m.era).replace(/[A-Za-z]+/g,w=>w[0]+w.slice(1).toLowerCase()))}</span>
            <span class="idx__a">${ARROW}</span>
          </a>`).join('')}</div>
        <figure class="qt">
          <blockquote>Every algorithm here asks one question: <span class="serif">where do I draw the line?</span> Linear regression draws it through the data. Logistic regression bends it into a probability. An SVM pushes it as far from both classes as it can. Neural nets, transformers and latent spaces are that same question, asked in more dimensions.</blockquote>
          <figcaption>Linear, logistic, SVM: one idea, eight models.</figcaption>
        </figure>
      </div></section>

`;
    return initModelPreview($('#idx'));
  });

  /* ================= LAB ================= */
  R.add('/lab/:id', 'lab', async (view, p) => {
    const reels = LS.data.reels;
    const r = LS.findReel(p.id);
    if (!r) { view.innerHTML = `<div class="page"><section class="section"><div class="wrap empty"><h2 class="h-section">No lab called “${esc(p.id)}”.</h2><p class="lede" style="margin:18px auto">Try one of: ${reels.map((x) => esc(x.keyword)).join(', ')}.</p><a class="btn" href="#/archive">Open the archive</a></div></section></div>`; return null; }
    const i = reels.indexOf(r), prev = reels[(i - 1 + reels.length) % reels.length], next = reels[(i + 1) % reels.length];
    const clone = r.githubUrl ? 'git clone ' + r.githubUrl + '.git' : '';
    pageTitle(r.keyword + ' — ' + r.title);
    LS.pageMeta = { description: r.title + '. Interactive machine learning lab, runs in your browser.' };
    view.innerHTML = `<div class="page">
      <header class="lab-hero"><div class="bg-grid"></div><div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a> <span>/</span> <a href="#/archive">Archive</a> <span>/</span> ${esc(r.keyword)}</nav>
        <div class="lab-badges"><span class="tag k">IG KEYWORD: ${esc(r.keyword)}</span><span class="tag">${esc(r.id)}</span><span class="tag">${esc(r.category)}</span><span class="tag">${esc(r.language)}</span></div>
        <h1>${esc(r.title)}</h1>
        <p class="lede">${esc(r.shortDesc)}</p>
        ${r.formula ? `<div class="formula mono">${esc(r.formula)}</div>` : ''}
        <div class="lab-actions">
          ${r.githubUrl ? `<a class="btn" href="${esc(r.githubUrl)}" target="_blank" rel="noopener">${GHI} GitHub repo</a>` : ''}
          ${r.reelUrl ? `<a class="btn btn--ghost" href="${esc(r.reelUrl)}" target="_blank" rel="noopener">Watch the reel</a>` : ''}
          <button class="btn btn--ghost" id="shareBtn">Copy share link</button>
        </div>
      </div></header>

      <nav class="subnav" aria-label="Lab sections"><div class="wrap subnav__in">
        <a href="#sec-sandbox" data-sec="sec-sandbox" class="is-on">Sandbox</a><a href="#sec-source" data-sec="sec-source">Source</a><a href="#sec-blog" data-sec="sec-blog">Blog</a>${r.githubUrl ? `<a href="#sec-repo" data-sec="sec-repo">Repo</a>` : ''}
        <span class="subnav__sp"></span><span class="tag">${esc(r.keyword)}</span>
        <div class="subnav__bar"></div>
      </div></nav>

      <section class="lab-sec" id="sec-sandbox"><div class="wrap">
        <div class="lab-sec__h"><span>01</span><h2>Live sandbox</h2></div>
        <div class="sandbox">
          <div class="sandbox__win"><div class="sandbox__bar"><span class="sandbox__status"><i class="dot" aria-hidden="true"></i>CLIENT-SIDE · ZERO NETWORK</span><span>${esc(r.id)} · ${esc(r.sandboxType)}</span></div><canvas id="sbCanvas" width="640" height="480" aria-label="${esc(r.title)} interactive sandbox"></canvas></div>
          <aside class="sandbox__side" aria-label="Sandbox controls and specs">
            <div class="sandbox__group">
              <span class="sandbox__lbl">Interactive controls</span>
              <div class="sandbox__ctl" id="sbCtl"></div>
            </div>
            <dl class="sandbox__specs">
              <div class="sandbox__spec"><dt>Runtime</dt><dd>${esc(r.language)}</dd></div>
              <div class="sandbox__spec"><dt>Experiment</dt><dd>${esc(r.id)} · ${esc(r.keyword)}</dd></div>
              ${r.reelSpec ? `<div class="sandbox__spec"><dt>Reel spec</dt><dd>${esc(r.reelSpec)}</dd></div>` : ''}
            </dl>
            <p class="sandbox__hint">Runs entirely in your browser canvas. Click or drag directly on the canvas where supported, or toggle presets above.</p>
          </aside>
        </div>
      </div></section>

      <section class="lab-sec" id="sec-source"><div class="wrap">
        <div class="lab-sec__h"><span>02</span><h2>Source</h2></div>
        <div class="codebox"><div class="codebox__bar"><b>${esc(r.fileName)}</b><span>${esc(r.language)}</span><button class="btn btn--ghost btn--sm" id="copyCode">Copy code</button></div><pre><code id="codeEl"></code></pre></div>
        ${clone ? `<div class="clone"><code class="mono">${esc(clone)}</code><button class="btn btn--ghost btn--sm" id="copyClone">Copy</button></div>` : ''}
        ${r.reelSpec ? `<p class="note" style="margin-top:14px">Reel spec: ${esc(r.reelSpec)}</p>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:14px">${(r.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      </div></section>

      <section class="lab-sec" id="sec-blog"><div class="wrap">
        <div class="lab-sec__h"><span>03</span><h2>Write-up</h2></div>
        <div class="blog-layout"><article class="prose" id="blogEl"><p class="dim mono">Loading write-up…</p></article><aside class="toc" id="tocEl" aria-label="On this page"></aside></div>
        <p style="margin-top:18px"><a class="btn btn--ghost btn--sm" href="#/blog/${esc(blogSlug(r))}">Open as a full page ${ARROW}</a></p>
      </div></section>

      ${r.githubUrl ? `<section class="lab-sec" id="sec-repo"><div class="wrap">
        <div class="lab-sec__h"><span>04</span><h2>Repo</h2></div>
        <p class="lede">Everything above lives in one repository: code, assets and the Markdown source of the write-up. Clone it, fork it, ship something stranger.</p>
        <div class="lab-actions" style="margin-top:20px"><a class="btn" href="${esc(r.githubUrl)}" target="_blank" rel="noopener">${GHI} Open on GitHub</a></div>
      </div></section>` : ''}

      <nav class="pn" aria-label="Previous and next lab">
        <a href="${reelHref(prev)}"><small>← Previous</small><b>${esc(prev.title)}</b></a>
        <a href="${reelHref(next)}"><small>Next →</small><b>${esc(next.title)}</b></a>
      </nav>
      
    </div>`;
    const code = $('#codeEl');
    code.textContent = r.code || '';
    code.className = 'language-' + r.fileName.split('.').pop();
    highlight(code);
    $('#copyCode').addEventListener('click', () => LS.copy(r.code || '', 'Code'));
    $('#copyClone')?.addEventListener('click', () => LS.copy(clone, 'Clone command'));
    $('#shareBtn').addEventListener('click', () => LS.copy(location.origin + location.pathname + '?kw=' + r.keyword, 'Share link'));

    try { LS.sandbox.mount($('#sbCanvas'), $('#sbCtl'), r); } catch (e) { console.warn('sandbox', e); }
    const stopArticle = loadBlog(r, $('#blogEl'), $('#tocEl'));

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
    return () => { stopArticle(); spy.disconnect(); try { LS.sandbox.unmount(); } catch (e) { console.warn('sandbox unmount', e); } };
  });

  async function fetchMd(r) {
    try {
      const res = await fetch(r.blogPath.replace(/^\.\//, ''));
      if (!res.ok) throw new Error(res.status);
      return await res.text();
    } catch (e) { console.warn('article fetch failed', r.blogPath, e); return null; }
  }
  function renderMd(md, r) {
    if (md && window.marked) {
      try { return window.marked.parse(md); } catch (e) { console.warn('marked failed, showing fallback', e); }
    }
    return `<h1>${esc(r.title)}</h1><p>${esc(r.shortDesc)}</p>${r.formula ? `<pre><code>${esc(r.formula)}</code></pre>` : ''}<p class="dim">The full write-up could not be loaded.</p>`;
  }
  async function highlight(code) {
    try {
      await LS.library('highlight');
      if (code.isConnected) window.hljs.highlightElement(code);
    } catch { /* Plain code remains readable offline. */ }
  }
  function loadBlog(r, el, tocEl) {
    const controller = new AbortController();
    article(r, el, tocEl, controller.signal);
    return () => controller.abort();
  }
  async function article(r, el, tocEl, signal) {
    const [md] = await Promise.all([fetchMd(r), LS.library('marked').catch(() => null)]);
    if (!el.isConnected) return;
    const equations = [];
    const source = md?.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) =>
      '<div class="equation" data-math="' + (equations.push(tex)-1) + '"></div>');
    el.innerHTML = renderMd(source, r);
    if (LS.route.name === 'blog') $('h1', el)?.remove();
    $$('pre code[class]', el).forEach(highlight);
    if (equations.length) {
      if (!$('#mathStyle')) {
        const link = document.createElement('link');
        link.id = 'mathStyle';
        link.rel = 'stylesheet';
        link.href = 'assets/katex.min.css';
        document.head.append(link);
      }
      $$('.equation', el).forEach(node => {
        node.textContent = equations[node.dataset.math];
        LS.library('katex').then(() => {
          if (!signal.aborted) window.katex.render(equations[node.dataset.math], node, {displayMode:true, throwOnError:false});
        }).catch(() => {});
      });
    }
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
      signal.addEventListener('abort', () => so.disconnect());
    }
  }

  /* ================= BLOG ================= */
  R.add('/blog/:slug', 'blog', async (view, p) => {
    const r = LS.findReel(p.slug) || LS.data.reels.find((x) => blogSlug(x) === p.slug.toLowerCase());
    if (!r) { view.innerHTML = `<div class="page"><section class="section"><div class="wrap empty"><h2 class="h-section">No write-up called “${esc(p.slug)}”.</h2><p style="margin:18px"><a class="btn" href="#/archive">Back to archive</a></p></div></section></div>`; return null; }
    pageTitle(r.title + ' — write-up');
    LS.pageMeta = { description: 'Write-up: ' + r.title + '.' };
    view.innerHTML = `<div class="page">
      <header class="phead"><div class="bg-grid"></div><div class="wrap">
        <nav class="crumbs"><a href="#/">Home</a> <span>/</span> <a href="#/journal">Journal</a> <span>/</span> <a href="${reelHref(r)}">${esc(r.keyword)}</a> <span>/</span> Write-up</nav>
        <h1 class="h-display">${esc(r.title)}</h1>
        <div class="lab-actions" style="margin-top:22px"><a class="btn" href="${reelHref(r)}">Open the lab ${ARROW}</a>${r.githubUrl ? `<a class="btn btn--ghost" href="${esc(r.githubUrl)}" target="_blank" rel="noopener">GitHub</a>` : ''}</div>
      </div></header>
      <section class="section section--tight"><div class="wrap"><div class="blog-layout"><article class="prose" id="blogEl"><p class="dim mono">Loading…</p></article><aside class="toc" id="tocEl"></aside></div></div></section>
      <section class="wrap inline-demo"><h2>Try the experiment</h2>
        <div class="sandbox"><div class="sandbox__win"><canvas width="640" height="480" aria-label="${esc(r.title)}"></canvas></div>
        <div class="sandbox__ctl"></div></div>
        ${r.githubUrl ? `<a href="${esc(r.githubUrl)}" target="_blank" rel="noopener">Source on GitHub ↗</a>` : ''}
      </section></div>`;
    LS.sandbox.mount($('.inline-demo canvas'), $('.inline-demo .sandbox__ctl'), r);
    const stopArticle = loadBlog(r, $('#blogEl'), $('#tocEl'));
    return () => { stopArticle(); LS.sandbox.unmount(); };
  });

  R.add('/systems', 'systems', view => {
    pageTitle('Projects');
    view.innerHTML = `<div class="wrap library"><h1 class="h-display">Projects</h1>
      ${LS.data.systems.map(s => `<article class="entry">
        <small>${esc(s.tag)}</small><div><h2>${esc(s.name)}</h2><p>${esc(s.desc)}</p></div>
        <div class="repo-links"><a href="${esc(s.repo)}" target="_blank" rel="noopener">GitHub ↗</a>
        <button data-clone="${esc(s.repo)}.git">Copy clone</button></div>
      </article>`).join('')}</div>`;
    $$('.repo-links button', view).forEach(b => b.onclick = () => LS.copy('git clone ' + b.dataset.clone, 'Clone command'));
  });

  /* ================= NUMBERS ================= */
  const MODELS = [
    { n: 'LeNet-5', y: 1998, p: 6e4, dx: 10, dy: -10, a: 'start', note: 'Handwritten digits on a bank-cheque budget. The ancestor of every conv-net.' },
    { n: 'AlexNet', y: 2012, p: 6e7, dx: -12, dy: -10, a: 'end', note: 'Two GPUs, 60M parameters, and the ImageNet moment.' },
    { n: 'ResNet-50', y: 2015, p: 2.56e7, dx: -10, dy: 20, a: 'end', note: 'Skip connections made depth trainable. Smaller than AlexNet, far stronger.' },
    { n: 'Transformer', y: 2017, p: 6.5e7, dx: 12, dy: 18, a: 'start', note: '“Attention is all you need.” The base model, 65M parameters.' },
    { n: 'BERT-base', y: 2018, p: 1.1e8, dx: -12, dy: -14, a: 'end', note: 'Bidirectional pre-training became the default for language understanding.' },
    { n: 'GPT-2', y: 2019, p: 1.5e9, dx: -12, dy: 4, a: 'end', note: '1.5B parameters. Judged too dangerous to release at first.' },
    { n: 'GPT-3', y: 2020, p: 1.75e11, dx: -12, dy: -6, a: 'end', note: '175B parameters: the first scale that made few-shot prompting work.' },
    { n: 'Llama 2 70B', y: 2023, p: 7e10, dx: -10, dy: 22, a: 'end', note: 'Open weights at 70B. Within reach of one multi-GPU box once quantized.' }
  ];
  const fmtP = (p) => (p >= 1e9 ? (p / 1e9).toFixed(p >= 1e11 ? 0 : 1).replace(/\.0$/, '') + 'B' : p >= 1e6 ? (p / 1e6).toFixed(p >= 1e8 ? 0 : 1).replace(/\.0$/, '') + 'M' : (p / 1e3).toFixed(0) + 'K');
  const fmtB = (b) => (b >= 1e12 ? (b / 1e12).toFixed(2) + ' TB' : b >= 1e9 ? (b / 1e9).toFixed(b >= 1e11 ? 0 : 1) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : (b / 1e3).toFixed(0) + ' KB');

  R.add('/numbers', 'numbers', (view) => {
    pageTitle('Numbers');
    view.innerHTML = `<div class="page">
      ${head('Numbers', 'Machine learning, in numbers.', 'Parameter counts have grown by six orders of magnitude in 25 years. Drag the timeline, pick a model, and see what its weights cost in memory.')}
      <section class="section section--tight"><div class="wrap">
        <div class="scale">
          <div class="scale__chart corner-card">
            <svg id="scSvg" viewBox="0 0 640 380" role="group" aria-label="Parameters of landmark models, 1995 to 2025, log scale"></svg>
            <div class="scale__ctl"><label for="scYear">Show models up to</label><input id="scYear" type="range" min="1998" max="2025" step="1" value="2025"><output id="scOut">2025</output></div>
          </div>
          <div class="scale__read corner-card" style="--d:.08s" aria-live="polite">
            <span class="eyebrow">Selected model</span>
            <h3 id="scName"></h3>
            <div class="scale__big"><span id="scBig"></span><small id="scYr"></small></div>
            <p class="scale__note" id="scNote"></p>
            <div class="mem" id="scMem"></div>
            <p class="scale__foot">Weights only (params × bytes). Excludes KV cache and activations. See <a href="#/lab/transformer">TRANSFORMER</a> and <a href="${GH}/EKVA" target="_blank" rel="noopener">EKVA</a> for the cache side.</p>
          </div>
        </div>
      </div></section>
      <section class="section section--tight"><div class="wrap">
        ${shead('[ ON THIS SITE ]', 'The numbers behind this site.', '')}
        <div class="stats">
          <div class="stat"><div class="stat__n"><span data-count="${LS.data.reels.length}"><span class="cnt">0</span></span></div><div class="stat__l"><b>Reels &amp; labs</b>runnable</div></div>
          <div class="stat"><div class="stat__n"><span data-count="${LS.data.systems.length}"><span class="cnt">0</span></span></div><div class="stat__l"><b>GitHub repos</b>open source</div></div>
          <div class="stat"><div class="stat__n"><span data-count="${LS.data.reels.length}"><span class="cnt">0</span></span></div><div class="stat__l"><b>Write-ups</b>Markdown</div></div>
          <div class="stat"><div class="stat__n"><span data-count="0"><span class="cnt">0</span></span></div><div class="stat__l"><b>Build steps</b>plain HTML, CSS, JS</div></div>
          <div class="stat"><div class="stat__n"><span data-count="4"><span class="cnt">0</span></span></div><div class="stat__l"><b>Libraries</b>Three.js, marked, KaTeX, highlight.js</div></div>
          </div>
        <p class="note" style="margin-top:16px">Parameter counts are published figures for each model (base configurations). Memory figures are arithmetic: parameters × bytes per weight.</p>
      </div></section>
      </div>`;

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
      const x = X(m.y), y = Y(m.p);
      g += `<g class="pt" data-i="${i}" tabindex="0" role="button" aria-label="${esc(m.n)}, ${m.y}, ${fmtP(m.p)} parameters"><circle class="halo" cx="${x}" cy="${y}" r="15"/><line class="leader" x1="${x}" y1="${y}" x2="${x + m.dx}" y2="${y + m.dy - 3}"/><circle class="dot" cx="${x}" cy="${y}" r="5"/><text x="${x + m.dx}" y="${y + m.dy}" text-anchor="${m.a}">${esc(m.n)}</text></g>`;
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

  })();
