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
    const TERMS = ["Gradient descent", "Backpropagation", "Overfitting", "Bias–variance", "Regularization", "Embeddings", "Attention", "Autoencoder", "Latent space", "Softmax", "Logistic regression", "Support vectors", "Random forest", "Cross-entropy", "Dropout", "Batch norm", "Transformers", "Bayes' theorem", "Maximum likelihood", "Confidence interval", "Cross-validation", "Feature engineering", "Linear regression", "k-means", "Decision trees", "Neural networks", "Loss function", "Activation function", "PCA", "Normal distribution", "Central limit theorem", "Hyperparameters"];
    const eq = TERMS.map((t) => `<span class="marquee__it">${esc(t)}</span>`).join('');
    const featured = ['NEURON', 'TRANSFORMER', 'DAY3'].map((k) => reels.find((r) => r.keyword === k)).filter(Boolean);
    pageTitle('');
    view.innerHTML = `
    <div class="page">
      <section class="hero">
        <div class="wrap hero__grid">
          <div class="hero__copy">
            <span class="hero__eyebrow" data-reveal><i aria-hidden="true"></i>Companion archive · <b>${pad(reels.length)} runnable labs</b></span>
            <h1 class="h-display hero__h" data-split>The math under machine learning, <em class="hero__em serif">made to run.</em></h1>
            <p class="lede hero__sub" data-reveal>Short reels on ML, AI and statistics. Every reel has a live browser sandbox, the derivation behind it, and open-source code you can inspect.</p>
            <div class="hero__cta" data-reveal>
              <a class="btn" href="#/archive" data-magnetic>Explore ${reels.length} labs ${ARROW}</a>
              <a class="btn btn--ghost" href="#/systems">Open source (${pad(systems.length)})</a>
              <a class="hero__link" href="${IG}" target="_blank" rel="noopener">@laatentspace</a>
            </div>
            <div class="hero__quick" data-reveal>
              <span class="hero__qlbl">Jump to</span>
              <a class="qpill" href="#/lab/neuron"><b>01</b>Perceptron</a>
              <a class="qpill" href="#/lab/transformer"><b>02</b>Transformer</a>
              <a class="qpill" href="#/lab/day3"><b>03</b>Softmax</a>
              <a class="qpill" href="#/lab/ml"><b>04</b>ML Solvers</a>
            </div>
          </div>

          <div class="hero__stage" data-reveal>
            <div class="stage__bar">
              <span class="stage__bar-l"><i aria-hidden="true"></i>AUTOENCODER · 12 → 2 → 12</span>
              <span class="stage__bar-r"><span class="stage__tag">Three.js</span><span>Live 3D</span></span>
            </div>
            <div class="hero__bg" id="hero3dBox" data-framed="1">
              <svg class="hero__rings" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <g fill="none" stroke="currentColor" stroke-width="1">
                  <ellipse cx="400" cy="250" rx="120" ry="44" transform="rotate(-14 400 250)"/>
                  <ellipse cx="400" cy="250" rx="220" ry="82" transform="rotate(-14 400 250)"/>
                  <ellipse cx="400" cy="250" rx="340" ry="128" transform="rotate(-14 400 250)"/>
                </g>
                <g stroke="currentColor" stroke-width="1"><path d="M0 250H800M400 0V500" stroke-dasharray="2 7"/></g>
              </svg>
              <canvas id="heroThreeCanvas" role="img" aria-label="An autoencoder drawn in particles: layers of nodes narrow to a bottleneck holding the LATENTSPACE star, then widen again, with signals flowing from input to output"></canvas>
              <span class="hero__lbl" data-lbl="in">input x</span>
              <span class="hero__lbl hero__lbl--z" data-lbl="z">latent z</span>
              <span class="hero__lbl" data-lbl="out">output x̂</span>
            </div>
            <div class="stage__stats" aria-hidden="true">
              <div class="hcard">
                <div class="hcard__h"><span>Reconstruction loss</span><b id="hcLossV">0.000</b></div>
                <canvas id="hcLoss" width="440" height="120"></canvas>
                <div class="hcard__f"><span>step <i id="hcEp">000</i></span><span>MSE · N=120 · 2-D</span></div>
              </div>
              <div class="hcard">
                <div class="hcard__h"><span>Latent z, 2-D projection</span><b>3 clusters</b></div>
                <canvas id="hcLat" width="440" height="120"></canvas>
                <div class="hcard__f"><span>mint · ivory · plum</span><span>bottleneck</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="marquee" aria-label="Machine learning terms"><div class="marquee__track">${eq}${eq}</div></div>

      <section class="proof"><div class="wrap"><div class="stats">
        <div class="stat"><div class="stat__n">${reels.length}</div><div class="stat__l"><b>Reels with a lab</b>each one runs in your browser</div></div>
        <div class="stat"><div class="stat__n">${reels.filter((r) => r.blogPath).length}</div><div class="stat__l"><b>Written derivations</b>the math behind each reel</div></div>
        <div class="stat"><div class="stat__n">${systems.length}</div><div class="stat__l"><b>Open-source repos</b>code you can fork</div></div>
        <div class="stat"><div class="stat__n">0</div><div class="stat__l"><b>Sign-ups</b>no account, no tracking</div></div>
      </div></div></section>

      <section class="section"><div class="wrap">
        ${shead('Featured', 'Three labs to open <span class="serif accent">first.</span>', 'Live browser sandboxes paired with source code and step-by-step derivations.', `<a class="btn btn--ghost btn--sm" href="#/archive" data-magnetic>All ${reels.length} experiments ${ARROW}</a>`)}
        <div class="featured" id="homeFeatured">${featured.map((r) => `
          <a class="fcard corner-card" href="${reelHref(r)}" data-reveal>
            <div class="fcard__thumb"><canvas width="340" height="185" data-type="${esc(r.sandboxType)}"></canvas><span class="card__id">${esc(r.id)}</span></div>
            <div class="fcard__body">
              <div class="fcard__meta"><b>${esc(r.keyword)}</b><span>${esc(r.language)}</span></div>
              <h3>${esc(r.title)}</h3>
              <p>${esc(r.shortDesc)}</p>
              <span class="card__go">Launch lab ${ARROW}</span>
            </div>
          </a>`).join('')}</div>
      </div></section>

      <section class="section manifest"><div class="wrap">
        <span class="eyebrow" data-reveal>About</span>
        <p data-scrub>Machine learning is <span class="hl">statistics with a GPU budget</span>: a loss to minimize, a distribution to estimate, a space to compress. Every topic here is a live solver, a written derivation and a repo, so you can <span class="hl">watch the numbers move.</span></p>
      </div></section>

      <section class="section"><div class="wrap">
        ${shead('Foundations', 'Basic models. One line each.', 'The core algorithms that built modern ML — why they were invented and why they still matter.', `<a class="btn btn--ghost btn--sm" href="#/numbers" data-magnetic>ML in numbers ${ARROW}</a>`)}
        <div class="idx" id="idx">${[
          { id: 'linreg', tag: 'OLS', name: 'Linear Regression', swap: 'ŷ = wᵀx + b', era: '1805 · REGRESSION', quote: 'Born to track asteroids in 1805; still the baseline every forecasting model has to beat.', href: '#/lab/ml' },
          { id: 'logreg', tag: 'SIGMOID', name: 'Logistic Regression', swap: 'P(y=1|x) = σ(wᵀx + b)', era: '1958 · CLASSIFICATION', quote: 'Bends a straight line into a calibrated probability — the workhorse of medicine, credit, and ranking.', href: '#/lab/ml' },
          { id: 'knn', tag: 'k-NN', name: 'k-Nearest Neighbors', swap: 'ŷ = mode({ yᵢ : xᵢ ∈ Nₖ(x) })', era: '1951 · NON-PARAMETRIC', quote: 'No training loop at all: it remembers the dataset and lets your closest neighbors cast the vote.', href: '#/lab/ml' },
          { id: 'tree', tag: 'TREE', name: 'Decision Trees', swap: 'IG = H(S) − Σ (|Sᵥ|/|S|)·H(Sᵥ)', era: '1963 · TABULAR', quote: 'Turns messy tables into human-readable if-else rules — the root of every gradient-boosted champion.', href: '#/lab/ml' },
          { id: 'kmeans', tag: 'k-MEANS', name: 'k-Means Clustering', swap: 'min Σₖ Σₓ∈Cₖ ‖x − μₖ‖²', era: '1957 · UNSUPERVISED', quote: 'Conceived at Bell Labs to quantize signals; still the fastest way to find structure without labels.', href: '#/lab/ml' },
          { id: 'svm', tag: 'SVM', name: 'Support Vector Machine', swap: 'min ½‖w‖²  s.t.  yᵢ(wᵀxᵢ + b) ≥ 1', era: '1995 · MARGIN', quote: 'Doesn’t just separate classes — it carves the widest possible street between them.', href: '#/lab/ml' },
          { id: 'mlp', tag: 'MLP', name: 'Perceptron & MLP', swap: 'ŷ = φ(W₂·σ(W₁x + b₁) + b₂)', era: '1958 · NEURAL NETS', quote: 'Wired in 1958 to recognize shapes; stack it with backprop and it becomes a universal approximator.', href: '#/lab/neuron' },
          { id: 'attn', tag: 'ATTN', name: 'Transformer', swap: 'Attention(Q,K,V) = softmax(QKᵀ / √dₖ)V', era: '2017 · ATTENTION', quote: 'Replaced recurrence with parallel self-attention — letting every token read every other token at once.', href: '#/lab/transformer' },
        ].map((m, i) => `
          <a class="idx__row" href="${m.href}" data-graph="${m.id}" data-tag="${m.tag}" data-reveal style="--d:${(i % 6) * 0.04}s">
            <span class="idx__n">${pad(i + 1)}</span>
            <span class="idx__main">
              <span class="idx__t"><span class="swap"><span>${esc(m.name)}</span><span>${esc(m.swap)}</span></span></span>
              <span class="idx__q">${esc(m.quote)}</span>
            </span>
            <span class="idx__c">${esc(String(m.era).replace(/[A-Za-z]+/g,w=>w[0]+w.slice(1).toLowerCase()))}</span>
            <span class="idx__a">${ARROW}</span>
          </a>`).join('')}</div>
        <figure class="qt" data-reveal>
          <blockquote>Every algorithm here asks one question: <span class="serif">where do I draw the line?</span> Linear regression draws it through the data. Logistic regression bends it into a probability. An SVM pushes it as far from both classes as it can. Neural nets, transformers and latent spaces are that same question, asked in more dimensions.</blockquote>
          <figcaption>Linear, logistic, SVM: one idea, eight models.</figcaption>
        </figure>
      </div></section>

      <section class="cta"><div class="wrap">
        <span class="eyebrow" data-reveal>Next</span>
        <h2 class="h-display" data-split>Every reel has a lab.</h2>
        <div class="cta__row">
          <a class="btn" href="#/archive" data-magnetic>Open the archive ${ARROW}</a>
          <a class="hero__link" href="${IG}" target="_blank" rel="noopener">Follow @laatentspace</a>
        </div>
      </div></section>
      
    </div>`;

    // 3D hero
    const lite = LS.mobile || LS.touch;
    if (window.THREE && LS.initHero) {
      try { LS.initHero({ lite, reduced: LS.reduced, paused: () => document.hidden }); } catch (e) { console.warn('hero3d', e); }
    } else {
      $('#hero3dBox').style.display = 'none';
    }


    // hero cards: computed 3-cluster bottleneck projection + live MSE over the batch
    (function heroCards() {
      const cl = $('#hcLoss'), ca = $('#hcLat');
      if (!cl || !ca) return;
      const L = cl.getContext('2d'), A = ca.getContext('2d');
      let col = null, frameN = 0;
      const readCol = () => {
        const cs = getComputedStyle(document.documentElement);
        col = {
          fg: cs.getPropertyValue('--fg').trim() || '#EDEDEA',
          ac: cs.getPropertyValue('--accent').trim() || '#7CC9A4',
          warm: cs.getPropertyValue('--warm').trim() || '#B57FBB',
          line: cs.getPropertyValue('--line-strong').trim() || '#333'
        };
      };
      let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const N = 120, MAX = 90;
      const pts = Array.from({ length: N }, (_, i) => {
        const c = i % 3, a = c * 2.09 + 0.4;
        return { c, bx: Math.cos(a) * 0.56, by: Math.sin(a) * 0.5, jx: r() - .5, jy: r() - .5, ph: r() * 6.28 };
      });
      // precompute actual batch MSE at each step as dispersion shrinks toward cluster centroids
      const losses = Array.from({ length: MAX }, (_, e) => {
        const k = 0.25 + 0.75 * (e / (MAX - 1));
        const disp = 0.55 * (1.2 - k * 0.85);
        let mse = 0;
        for (let i = 0; i < N; i++) mse += (pts[i].jx * disp) ** 2 + (pts[i].jy * disp) ** 2;
        return (mse / N) * 8.5;
      });
      function drawLoss(ep) {
        const w = cl.width, h = cl.height; L.clearRect(0, 0, w, h);
        L.strokeStyle = col.line; L.globalAlpha = .35; L.lineWidth = 1; L.setLineDash([2, 5]);
        for (let i = 1; i < 4; i++) { L.beginPath(); L.moveTo(0, h * i / 4); L.lineTo(w, h * i / 4); L.stroke(); }
        L.setLineDash([]); L.globalAlpha = 1;
        const maxL = Math.max(0.1, losses[0] * 1.12);
        const X = (e) => 6 + (e / (MAX - 1)) * (w - 12), Y = (v) => h - 10 - (v / maxL) * (h - 22);
        L.beginPath(); for (let e = 0; e <= ep; e++) { e ? L.lineTo(X(e), Y(losses[e])) : L.moveTo(X(0), Y(losses[0])); }
        L.strokeStyle = col.ac; L.lineWidth = 2.2; L.lineJoin = 'round'; L.stroke();
        L.lineTo(X(ep), h); L.lineTo(X(0), h); L.closePath(); L.globalAlpha = .1; L.fillStyle = col.ac; L.fill(); L.globalAlpha = 1;
        L.beginPath(); L.arc(X(ep), Y(losses[ep]), 4, 0, 6.28); L.fillStyle = col.ac; L.fill();
        L.beginPath(); L.arc(X(ep), Y(losses[ep]), 9, 0, 6.28); L.strokeStyle = col.ac; L.globalAlpha = .35; L.lineWidth = 1; L.stroke(); L.globalAlpha = 1;
        $('#hcLossV').textContent = losses[ep].toFixed(3); $('#hcEp').textContent = String(ep).padStart(3, '0');
      }
      function drawLat(t, spread) {
        const w = ca.width, h = ca.height; A.clearRect(0, 0, w, h);
        A.strokeStyle = col.line; A.globalAlpha = .45; A.lineWidth = 1;
        A.beginPath(); A.moveTo(0, h / 2); A.lineTo(w, h / 2); A.moveTo(w / 2, 0); A.lineTo(w / 2, h); A.stroke(); A.globalAlpha = 1;
        const rot = t * 0.12;
        pts.forEach((p) => {
          const k = 0.25 + 0.75 * spread;
          const x0 = p.bx + p.jx * 0.55 * (1.2 - k * 0.85) + Math.sin(t * .8 + p.ph) * 0.015;
          const y0 = p.by + p.jy * 0.55 * (1.2 - k * 0.85) + Math.cos(t * .7 + p.ph) * 0.015;
          const x = x0 * Math.cos(rot) - y0 * Math.sin(rot), y = x0 * Math.sin(rot) + y0 * Math.cos(rot);
          A.beginPath(); A.arc(w / 2 + x * w * 0.5, h / 2 + y * h * 0.62, 3, 0, 6.28);
          A.fillStyle = [col.ac, col.fg, col.warm][p.c]; A.globalAlpha = .88; A.fill();
        });
        A.globalAlpha = 1;
      }
      readCol();
      const themeMo = new MutationObserver(() => {
        readCol();
        if (LS.reduced) { drawLoss(MAX - 1); drawLat(2, 1); }
      });
      themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      if (LS.reduced) { drawLoss(MAX - 1); drawLat(2, 1); return; }
      let ep = 0, acc = 0, last = performance.now();
      const tick = (now) => {
        if (!cl.isConnected) { themeMo.disconnect(); return; }
        requestAnimationFrame(tick);
        if (document.hidden) { last = now; return; }
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (++frameN % 120 === 0) readCol();
        acc += dt * 14; if (acc >= 1) { ep += Math.floor(acc); acc %= 1; }
        if (ep >= MAX + 14) ep = 0;
        const e = Math.min(ep, MAX - 1);
        drawLoss(e); drawLat(now / 1000, e / (MAX - 1));
      };
      requestAnimationFrame(tick);
    })();

    LS.thumbs.clear();
    $$('canvas[data-type]', view).forEach((c) => LS.thumbs.add(c, c.dataset.type));
    LS.ui.scan(view);

    const stopPreview = initModelPreview($('#idx'));
    return () => {
      stopPreview && stopPreview();
      LS.thumbs.clear();
    };
  });

  const MODEL_GRAPHS = {
    linreg: `<g fill="none">
      <line x1="28" y1="130" x2="218" y2="130" stroke="#59665A" stroke-opacity=".55" stroke-width="1"/>
      <line x1="28" y1="26" x2="28" y2="130" stroke="#59665A" stroke-opacity=".55" stroke-width="1"/>
      <line x1="48" y1="108" x2="48" y2="114" stroke="#E8A442" stroke-opacity=".75" stroke-width="1.2"/>
      <line x1="80" y1="84" x2="80" y2="98" stroke="#E8A442" stroke-opacity=".75" stroke-width="1.2"/>
      <line x1="112" y1="90" x2="112" y2="82" stroke="#E8A442" stroke-opacity=".75" stroke-width="1.2"/>
      <line x1="146" y1="56" x2="146" y2="66" stroke="#E8A442" stroke-opacity=".75" stroke-width="1.2"/>
      <line x1="176" y1="62" x2="176" y2="51" stroke="#E8A442" stroke-opacity=".75" stroke-width="1.2"/>
      <line x1="202" y1="32" x2="202" y2="39" stroke="#E8A442" stroke-opacity=".75" stroke-width="1.2"/>
      <line x1="36" y1="120" x2="212" y2="34" stroke="#7CFF9B" stroke-width="2" stroke-linecap="round"/>
      <g fill="#F1EBDD">
        <circle cx="48" cy="108" r="3.2"/><circle cx="64" cy="106" r="3.2"/><circle cx="80" cy="84" r="3.2"/>
        <circle cx="96" cy="91" r="3.2"/><circle cx="112" cy="90" r="3.2"/><circle cx="130" cy="73" r="3.2"/>
        <circle cx="146" cy="56" r="3.2"/><circle cx="162" cy="60" r="3.2"/><circle cx="176" cy="62" r="3.2"/>
        <circle cx="192" cy="44" r="3.2"/><circle cx="202" cy="32" r="3.2"/>
      </g>
    </g>`,
    logreg: `<g fill="none">
      <line x1="28" y1="130" x2="216" y2="130" stroke="#59665A" stroke-opacity=".55" stroke-width="1"/>
      <line x1="28" y1="78" x2="216" y2="78" stroke="#59665A" stroke-dasharray="3 4" stroke-opacity=".65"/>
      <path d="M30 122 C86 122, 102 118, 120 78 C138 38, 154 34, 214 34" stroke="#7CFF9B" stroke-width="2.2" stroke-linecap="round"/>
      <g fill="#E56B7A">
        <circle cx="44" cy="122" r="3.2"/><circle cx="62" cy="120" r="3.2"/><circle cx="78" cy="123" r="3.2"/><circle cx="94" cy="118" r="3.2"/>
      </g>
      <g fill="#7CFF9B">
        <circle cx="148" cy="36" r="3.2"/><circle cx="166" cy="34" r="3.2"/><circle cx="184" cy="35" r="3.2"/><circle cx="204" cy="34" r="3.2"/>
      </g>
      <circle cx="120" cy="78" r="4.2" fill="#F1EBDD" stroke="#0C0F0D" stroke-width="1.5"/>
    </g>`,
    knn: `<g fill="none">
      <circle cx="122" cy="80" r="44" fill="rgba(124,255,155,.07)" stroke="#7CFF9B" stroke-dasharray="4 3" stroke-width="1.3"/>
      <line x1="122" y1="80" x2="96" y2="62" stroke="#7CFF9B" stroke-opacity=".65" stroke-width="1.2"/>
      <line x1="122" y1="80" x2="146" y2="64" stroke="#7CFF9B" stroke-opacity=".65" stroke-width="1.2"/>
      <line x1="122" y1="80" x2="112" y2="108" stroke="#E56B7A" stroke-opacity=".65" stroke-width="1.2"/>
      <g fill="#7CFF9B">
        <circle cx="96" cy="62" r="3.8"/><circle cx="146" cy="64" r="3.8"/><circle cx="66" cy="48" r="3"/><circle cx="174" cy="44" r="3"/><circle cx="188" cy="72" r="3"/>
      </g>
      <g fill="#E56B7A">
        <circle cx="112" cy="108" r="3.8"/><circle cx="62" cy="112" r="3"/><circle cx="168" cy="118" r="3"/><circle cx="142" cy="128" r="3"/>
      </g>
      <circle cx="122" cy="80" r="4.8" fill="#F1EBDD" stroke="#7CFF9B" stroke-width="1.6"/>
    </g>`,
    tree: `<g fill="none" stroke-linecap="round">
      <path d="M120 34 L76 74 M120 34 L164 74 M76 74 L52 118 M76 74 L100 118 M164 74 L140 118 M164 74 L188 118" stroke="#59665A" stroke-width="1.4"/>
      <circle cx="120" cy="34" r="7" fill="#0C0F0D" stroke="#F1EBDD" stroke-width="1.6"/>
      <circle cx="76" cy="74" r="6" fill="#0C0F0D" stroke="#7CFF9B" stroke-width="1.6"/>
      <circle cx="164" cy="74" r="6" fill="#0C0F0D" stroke="#E8A442" stroke-width="1.6"/>
      <circle cx="52" cy="118" r="5" fill="#7CFF9B"/><circle cx="100" cy="118" r="5" fill="#E56B7A"/>
      <circle cx="140" cy="118" r="5" fill="#7CFF9B"/><circle cx="188" cy="118" r="5" fill="#E8A442"/>
    </g>`,
    kmeans: `<g fill="none">
      <circle cx="72" cy="58" r="30" stroke="#7CFF9B" stroke-opacity=".28" stroke-dasharray="3 3"/>
      <circle cx="166" cy="56" r="28" stroke="#E8A442" stroke-opacity=".28" stroke-dasharray="3 3"/>
      <circle cx="122" cy="114" r="28" stroke="#E56B7A" stroke-opacity=".28" stroke-dasharray="3 3"/>
      <g fill="#7CFF9B"><circle cx="58" cy="52" r="2.8"/><circle cx="82" cy="46" r="2.8"/><circle cx="64" cy="72" r="2.8"/><circle cx="86" cy="66" r="2.8"/></g>
      <g fill="#E8A442"><circle cx="154" cy="48" r="2.8"/><circle cx="178" cy="46" r="2.8"/><circle cx="156" cy="68" r="2.8"/><circle cx="176" cy="64" r="2.8"/></g>
      <g fill="#E56B7A"><circle cx="108" cy="108" r="2.8"/><circle cx="134" cy="106" r="2.8"/><circle cx="114" cy="126" r="2.8"/><circle cx="136" cy="124" r="2.8"/></g>
      <g stroke="#F1EBDD" stroke-width="1.8" stroke-linecap="round">
        <path d="M68 54l8 8m0-8l-8 8"/><path d="M162 52l8 8m0-8l-8 8"/><path d="M118 110l8 8m0-8l-8 8"/>
      </g>
    </g>`,
    svm: `<g fill="none">
      <line x1="42" y1="128" x2="198" y2="30" stroke="#7CFF9B" stroke-width="2"/>
      <line x1="26" y1="108" x2="182" y2="10" stroke="#59665A" stroke-dasharray="4 3" stroke-width="1.2"/>
      <line x1="58" y1="148" x2="214" y2="50" stroke="#59665A" stroke-dasharray="4 3" stroke-width="1.2"/>
      <g fill="#E8A442"><circle cx="54" cy="56" r="3.2"/><circle cx="76" cy="42" r="3.2"/><circle cx="96" cy="64" r="3.6"/><circle cx="46" cy="84" r="3.2"/></g>
      <g fill="#7CFF9B"><circle cx="144" cy="94" r="3.6"/><circle cx="174" cy="84" r="3.2"/><circle cx="158" cy="118" r="3.2"/><circle cx="192" cy="108" r="3.2"/></g>
      <circle cx="96" cy="64" r="6.5" stroke="#F1EBDD" stroke-width="1.3"/>
      <circle cx="144" cy="94" r="6.5" stroke="#F1EBDD" stroke-width="1.3"/>
    </g>`,
    mlp: `<g fill="none">
      <g stroke="#BFC4BD" stroke-opacity=".35" stroke-width=".9">
        <path d="M52 46L96 34M52 46L96 64M52 46L96 94M52 46L96 124M52 78L96 34M52 78L96 64M52 78L96 94M52 78L96 124M52 110L96 34M52 110L96 64M52 110L96 94M52 110L96 124"/>
        <path d="M96 34L144 34M96 34L144 64M96 34L144 94M96 34L144 124M96 64L144 34M96 64L144 64M96 64L144 94M96 64L144 124M96 94L144 34M96 94L144 64M96 94L144 94M96 94L144 124M96 124L144 34M96 124L144 64M96 124L144 94M96 124L144 124"/>
        <path d="M144 34L190 62M144 64L190 62M144 94L190 62M144 124L190 62M144 34L190 96M144 64L190 96M144 94L190 96M144 124L190 96"/>
      </g>
      <g fill="#F1EBDD">
        <circle cx="52" cy="46" r="4"/><circle cx="52" cy="78" r="4"/><circle cx="52" cy="110" r="4"/>
        <circle cx="96" cy="34" r="4"/><circle cx="96" cy="64" r="4"/><circle cx="96" cy="94" r="4"/><circle cx="96" cy="124" r="4"/>
        <circle cx="144" cy="34" r="4"/><circle cx="144" cy="64" r="4"/><circle cx="144" cy="94" r="4"/><circle cx="144" cy="124" r="4"/>
      </g>
      <circle cx="190" cy="62" r="4.5" fill="#7CFF9B"/><circle cx="190" cy="96" r="4.5" fill="#7CFF9B"/>
    </g>`,
    attn: `<g fill="none">
      <path d="M48 112 Q84 36 120 112" stroke="#7CFF9B" stroke-width="2" stroke-opacity=".9"/>
      <path d="M48 112 Q102 22 156 112" stroke="#7CFF9B" stroke-width="1.3" stroke-opacity=".5"/>
      <path d="M84 112 Q120 44 156 112" stroke="#E8A442" stroke-width="1.8" stroke-opacity=".8"/>
      <path d="M120 112 Q156 48 192 112" stroke="#7CFF9B" stroke-width="2.2" stroke-opacity=".95"/>
      <path d="M84 112 Q138 30 192 112" stroke="#BFC4BD" stroke-width="1" stroke-opacity=".35"/>
      <g fill="#0C0F0D" stroke="#F1EBDD" stroke-width="1.5">
        <rect x="40" y="112" width="16" height="12" rx="3"/><rect x="76" y="112" width="16" height="12" rx="3"/>
        <rect x="112" y="112" width="16" height="12" rx="3"/><rect x="148" y="112" width="16" height="12" rx="3"/>
        <rect x="184" y="112" width="16" height="12" rx="3"/>
      </g>
      <circle cx="120" cy="118" r="2.2" fill="#7CFF9B"/>
      <circle cx="192" cy="118" r="2.2" fill="#7CFF9B"/>
    </g>`,
  };

  function initModelPreview(idx) {
    if (!idx || LS.touch || LS.mobile) return null;
    const box = document.createElement('div');
    box.className = 'idx-preview';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<span class="idx-preview__tag"></span><svg viewBox="0 0 240 156"></svg>';
    document.body.appendChild(box);
    const tagEl = box.firstChild, svgEl = box.lastChild;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, on = false;

    function tick() {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      box.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      raf = on ? requestAnimationFrame(tick) : 0;
    }
    function place(e) {
      const w = 244, h = 158, ir = idx.getBoundingClientRect();
      tx = Math.min(innerWidth - w - 20, Math.max(e.clientX + 36, ir.right - w - 20));
      ty = Math.min(innerHeight - h - 16, Math.max(16, e.clientY - h * 0.55));
      if (!on) { cx = tx; cy = ty; }
    }
    function show(row, e) {
      const g = MODEL_GRAPHS[row.dataset.graph];
      if (!g) return;
      tagEl.textContent = row.dataset.tag || '';
      svgEl.innerHTML = g;
      if (e) place(e);
      if (!on) { on = true; box.classList.add('is-on'); if (!raf) raf = requestAnimationFrame(tick); }
    }
    function hide() { on = false; box.classList.remove('is-on'); }

    const onMove = (e) => { const r = e.target.closest('.idx__row'); if (r) show(r, e); };
    const onOver = (e) => { const r = e.target.closest('.idx__row'); if (r) show(r, e); };
    idx.addEventListener('pointermove', onMove, { passive: true });
    idx.addEventListener('pointerover', onOver, { passive: true });
    idx.addEventListener('pointerleave', hide);
    addEventListener('scroll', hide, { passive: true });
    return () => {
      hide();
      if (raf) cancelAnimationFrame(raf);
      idx.removeEventListener('pointermove', onMove);
      idx.removeEventListener('pointerover', onOver);
      idx.removeEventListener('pointerleave', hide);
      removeEventListener('scroll', hide);
      box.remove();
    };
  }

  function pillar(n, h, p, d) {
    return `<div class="pillar" data-reveal><span class="pillar__n">${n}</span><h3>${h}</h3><p>${p}</p></div>`;
  }

  /* ================= ARCHIVE ================= */
  R.add('/archive', 'archive', (view) => {
    const reels = LS.data.reels;
    const cats = ['ALL'].concat(Array.from(new Set(reels.map((r) => r.category))));
    pageTitle('Archive');
    view.innerHTML = `<div class="page">
      ${head(pad(reels.length) + ' experiments', 'Every reel, runnable.', 'Filter by kind. Each card opens a full lab: live sandbox, source, write-up and repo.')}
      <section class="section section--tight"><div class="wrap">
        <div class="filters" role="group" aria-label="Filter by category">${cats.map((c, i) => `<button class="chip${i === 0 ? ' is-on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
        <div class="cards" id="cards"></div>
      </div></section>
      
    </div>`;
    const grid = $('#cards');
    function draw(cat) {
      LS.thumbs.clear();
      const list = cat === 'ALL' ? reels : reels.filter((r) => r.category === cat);
      grid.innerHTML = list.map((r) => `
        <a class="card corner-card" href="${reelHref(r)}" data-reveal>
          <div class="card__thumb"><canvas width="340" height="185" data-type="${esc(r.sandboxType)}"></canvas><span class="card__id">${esc(r.id)}</span></div>
          <div class="card__body">
            <div class="card__meta"><b>${esc(r.keyword)}</b><span>${esc(r.category)}</span></div>
            <h3>${esc(r.title)}</h3>
            <p>${esc(r.shortDesc)}</p>
            <span class="card__go">Open lab ${ARROW}</span>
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
      </div>`;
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
      ${head(pad(sy.length) + ' repositories', 'Open-source builds.', 'Bigger projects that grew out of the reels. Each one is a public repository you can read, run and fork.')}
      <section class="section section--tight"><div class="wrap">
        <div class="sys-top">${sy.slice(0, 3).map(sysCard).join('')}</div>
        <div class="sys-list">${sy.slice(3).map((s) => `
          <div class="sys-row" data-reveal>
            <span class="sys-row__n">${pad(s.rank)}</span>
            <div><h3>${esc(s.name)}</h3><small>${esc(s.id)} · ${esc(s.tag)} · ${esc(s.metric)}</small></div>
            <p>${esc(s.desc)}</p>
            <div class="sys-row__cta"><a class="btn btn--sm" href="${esc(s.repo)}" target="_blank" rel="noopener">${GHI} Repo</a><button class="btn btn--ghost btn--sm" data-clone="${esc(s.repo)}.git">Copy clone</button></div>
          </div>`).join('')}</div>
      </div></section>
      </div>`;
    view.addEventListener('click', (e) => { const b = e.target.closest('[data-clone]'); if (b) LS.copy('git clone ' + b.dataset.clone, 'Clone command'); });
    return null;
  });

  /* ================= NUMBERS ================= */
  const MODELS = [
    { n: 'LeNet-5', y: 1998, p: 6e4, dx: 10, dy: -10, a: 'start', note: 'Handwritten digits on a bank-cheque budget. The ancestor of every conv-net.' },
    { n: 'AlexNet', y: 2012, p: 6e7, dx: -12, dy: -10, a: 'end', note: 'Two GPUs, 60M parameters, and the ImageNet moment.' },
    { n: 'ResNet-50', y: 2015, p: 2.56e7, dx: -10, dy: 20, a: 'end', note: 'Skip connections made depth trainable. Smaller than AlexNet, far stronger.' },
    { n: 'Transformer', y: 2017, p: 6.5e7, dx: 12, dy: 18, a: 'start', note: '“Attention is all you need” — the base model, 65M parameters.' },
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
          <div class="stat" data-reveal><div class="stat__n"><span data-count="3"><span class="cnt">0</span></span></div><div class="stat__l"><b>Libraries</b>Three.js, marked, Lenis</div></div>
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
