import { mountDownload } from '../../book/book.js';
import { explorer } from '../explorer/scene.js';
import { landscape } from './scene.js';

const topics = [
  ['Gradient Descent','M2 24 14 5l12 19Z','#rate'],
  ['Neural Networks','M4 4h20v20H4Z','#/lab/neuron'],
  ['Loss Landscapes','M25 14a11 11 0 1 1-22 0 11 11 0 1 1 22 0','#surface'],
  ['Representation','M14 1 27 14 14 27 1 14Z','#latent-explorer'],
  ['Generative Models','M8 4h12l6 10-6 10H8L2 14Z','#/lab/transformer'],
  ['Backpropagation','M4 22 12 6l4 9 8-11','#/architecture'],
  ['Embeddings','M4 4h4v4H4zM20 20h4v4h-4zM8 6l12 16','#latent-explorer'],
  ['Attention','M14 3a11 11 0 1 1 0 22 11 11 0 0 1 0-22M14 9a5 5 0 1 0 0 10 5 5 0 0 0 0-10','#/lab/transformer'],
  ['Optimization','M2 22 9 13l5 5 12-14','#/optimizers']
];

// Topic strip items. The strip is rendered twice for the seamless marquee;
// the copy is hidden from assistive tech and removed from the tab order.
function topicItems(copy) {
  const hidden = copy ? ' tabindex="-1"' : '';
  return topics.map(([name,path,target]) => {
    const content = `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="${path}"/></svg>${name}`;
    return target.startsWith('#/') ? `<a href="${target}"${hidden}>${content}</a>` :
      `<button type="button" data-focus="${target}"${hidden}>${content}</button>`;
  }).join('');
}

const ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

// [name, summary, note, href, topic]
const algorithms = [
  ['Linear regression','Fit a line by minimizing squared prediction errors.','Loss: mean squared error','#/lab/ml','Foundations'],
  ['Logistic regression','Turn a weighted score into a probability for binary classification.','Loss: binary cross-entropy','#/architecture','Classification'],
  ['Gradient descent','Update parameters in the direction that lowers the objective.','η controls the step size','#/optimizers','Optimization'],
  ['k-nearest neighbors','Classify a point from the labels of its closest examples.','No fitted parameters','#/architecture','Classification'],
  ['Decision trees','Split the data into progressively simpler groups using feature tests.','A readable sequence of decisions','#/architecture','Classification'],
  ['k-means','Alternate assigning points to their nearest center and moving each center.','Unsupervised clustering','#/lab/ml','Clustering'],
  ['Support vector machines','Choose a separating boundary with the widest margin between classes.','Support vectors define the margin','#/lab/ml','Classification'],
  ['Principal component analysis','Project data onto directions that retain the most variance.','A linear dimensionality reduction','#/numbers','Representation'],
  ['Perceptron','Combine weighted inputs and apply an activation to make a prediction.','A small neural building block','#/lab/neuron','Neural networks'],
  ['Multilayer neural network','Stack learned transformations to model nonlinear relationships.','Weights learn through backpropagation','#/lab/neuron','Neural networks'],
  ['Softmax','Normalize scores into a probability distribution across classes.','Temperature adjusts its sharpness','#/lab/day3','Neural networks'],
  ['Self-attention','Weight each token’s information using its relation to the others.','Core operation inside a transformer','#/lab/transformer','Transformers']
];

/* ---------- Hover figures: small hand-built plots, drawn in with CSS ---------- */

const W = 320, H = 200;

// Seeded PRNG (mulberry32) so each figure is the same on every hover.
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sketch() {
  const out = [];
  let n = 0;
  const f = v => +v.toFixed(1);
  const step = () => Math.min(n++, 10);
  return {
    line(x1, y1, x2, y2, cls = '') {
      out.push(`<line class="draw ${cls}" pathLength="1" style="--d:${step()}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`);
    },
    path(d, cls = '', width = 1.6) {
      out.push(`<path class="draw ${cls}" pathLength="1" style="--d:${step()};stroke-width:${width}" d="${d}"/>`);
    },
    ref(x1, y1, x2, y2) {
      out.push(`<line class="ref" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`);
    },
    dot(x, y, r = 3.5, cls = '') {
      out.push(`<circle class="dot ${cls}" cx="${f(x)}" cy="${f(y)}" r="${r}"/>`);
    },
    bar(x, base, w, h, cls, i) {
      out.push(`<rect class="bar ${cls}" style="--d:${i}" x="${f(x)}" y="${f(base - h)}" width="${w}" height="${f(h)}" rx="2"/>`);
    },
    text(x, y, s) {
      out.push(`<text class="lbl" x="${f(x)}" y="${f(y)}">${s}</text>`);
    },
    svg() {
      return `<svg class="algo-plot" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">` +
        `<path class="axes" d="M24 12V178H300"/>${out.join('')}</svg>`;
    }
  };
}

const plots = [
  // Linear regression: noisy points and a fitted line
  (c, r) => {
    for (let i = 0; i < 24; i++) {
      const x = 44 + r() * 232;
      c.dot(x, 150 - (x - 44) * 0.46 + (r() - 0.5) * 50, 3.2, 'm');
    }
    c.line(40, 150, 284, 38, 'a');
  },
  // Logistic regression: two classes and a sigmoid
  (c, r) => {
    for (let i = 0; i < 22; i++) {
      const one = r() > 0.5;
      const x = one ? 170 + r() * 110 : 40 + r() * 120;
      const y = one ? 36 + r() * 48 : 124 + r() * 46;
      c.dot(x, y, 3.2, one ? 'b' : 'a');
    }
    let d = '';
    for (let x = 30; x <= 290; x += 4) {
      const s = 1 / (1 + Math.exp(-(x - 160) / 16));
      d += (d ? ' L' : 'M') + x + ' ' + (170 - 130 * s).toFixed(1);
    }
    c.path(d, 'm');
    c.ref(24, 100, 296, 100);
  },
  // Gradient descent: steps sliding down a parabola
  (c) => {
    const f = x => 40 + ((x - 160) / 112) ** 2 * 118;
    let d = '';
    for (let x = 36; x <= 284; x += 4) d += (d ? ' L' : 'M') + x + ' ' + f(x).toFixed(1);
    c.path(d, 'm');
    const steps = Array.from({ length: 7 }, (_, k) => {
      const x = 160 - 110 * 0.6 ** k;
      return [x, f(x)];
    });
    steps.slice(1).forEach(([x, y], i) => c.line(steps[i][0], steps[i][1], x, y, 'b'));
    steps.forEach(([x, y]) => c.dot(x, y, 3.6, 'b'));
  },
  // k-nearest neighbors: a query point and its three closest examples
  (c, r) => {
    const q = [160, 100];
    const pts = Array.from({ length: 24 }, (_, i) => {
      const b = i % 2;
      return { x: (b ? 214 : 104) + (r() - 0.5) * 118, y: (b ? 62 : 138) + (r() - 0.5) * 92, b };
    });
    const d2 = p => (p.x - q[0]) ** 2 + (p.y - q[1]) ** 2;
    [...pts].sort((a, z) => d2(a) - d2(z)).slice(0, 3)
      .forEach(p => c.line(q[0], q[1], p.x, p.y, 'm'));
    pts.forEach(p => c.dot(p.x, p.y, 3.4, p.b ? 'b' : 'a'));
    c.line(153, 93, 167, 107, '');
    c.line(167, 93, 153, 107, '');
  },
  // Decision tree: splits leading to leaves
  (c) => {
    const n = { root: [160, 36], l: [92, 100], r: [228, 100], ll: [52, 166], lm: [132, 166], rl: [188, 166], rr: [268, 166] };
    [['root', 'l'], ['root', 'r'], ['l', 'll'], ['l', 'lm'], ['r', 'rl'], ['r', 'rr']]
      .forEach(([a, b]) => c.line(...n[a], ...n[b], 'm'));
    const leaves = ['ll', 'lm', 'rl', 'rr'];
    Object.entries(n).forEach(([k, [x, y]]) => c.dot(x, y, k === 'root' ? 6 : 5, leaves.includes(k) ? 'a' : ''));
  },
  // k-means: three clusters and their centers
  (c, r) => {
    const groups = [[84, 72, 'a'], [236, 64, 'b'], [158, 148, 'm']];
    groups.forEach(([cx, cy, cls]) => {
      for (let i = 0; i < 9; i++) c.dot(cx + (r() - 0.5) * 78, cy + (r() - 0.5) * 60, 3, cls);
    });
    groups.forEach(([cx, cy]) => {
      c.line(cx - 7, cy, cx + 7, cy, '');
      c.line(cx, cy - 7, cx, cy + 7, '');
    });
  },
  // Support vector machine: separator, margins and support vectors
  (c, r) => {
    const yl = x => 150 - 0.4 * (x - 30);
    c.ref(30, yl(30) + 18, 290, yl(290) + 18);
    c.ref(30, yl(30) - 18, 290, yl(290) - 18);
    c.line(30, yl(30), 290, yl(290), 'a');
    for (let i = 0; i < 16; i++) {
      const side = i % 2;
      const x = 44 + r() * 232;
      const y = yl(x) + (side ? -1 : 1) * (22 + r() * 46);
      c.dot(x, Math.min(186, Math.max(14, y)), 3.2, side ? 'b' : 'a');
    }
    [[120, yl(120) + 18, 'a'], [200, yl(200) - 18, 'b']].forEach(([x, y, cls]) => {
      c.dot(x, y, 3.4, cls);
      c.dot(x, y, 8, 'ring');
    });
  },
  // PCA: a correlated cloud and its principal axis
  (c, r) => {
    const a = -0.42, cs = Math.cos(a), sn = Math.sin(a);
    const g = () => (r() + r() + r() + r() - 2) * 1.2;
    for (let i = 0; i < 46; i++) {
      const t = g() * 52, s = g() * 16;
      c.dot(160 + t * cs - s * sn, 100 + t * sn + s * cs, 3, 'm');
    }
    c.line(160 - 140 * cs, 100 - 140 * sn, 160 + 140 * cs, 100 + 140 * sn, 'a');
  },
  // Perceptron: weighted inputs, a sum, and one output
  (c) => {
    const ins = [[46, 62, 'm'], [46, 100, 'a'], [46, 138, 'm']];
    ins.forEach(([x, y, cls]) => c.line(x + 8, y, 147, 100, cls));
    ins.forEach(([x, y]) => c.dot(x, y, 5, 'm'));
    c.dot(160, 100, 13, 'ring');
    c.dot(160, 100, 4, 'a');
    c.line(173, 100, 262, 100, 'a');
    c.dot(276, 100, 6, 'a');
  },
  // Multilayer network: fully connected layers
  (c, r) => {
    const layers = [[50, 3], [160, 5], [270, 3]];
    const pos = layers.map(([x, n]) =>
      Array.from({ length: n }, (_, i) => [x, 36 + i * (128 / (n - 1))]));
    pos.slice(1).forEach((layer, li) =>
      pos[li].forEach(([x1, y1]) =>
        layer.forEach(([x2, y2]) => c.line(x1, y1, x2, y2, r() > 0.8 ? 'b' : 'm'))));
    pos.forEach((layer, li) =>
      layer.forEach(([x, y]) => c.dot(x, y, 5, li === 2 ? 'a' : li === 0 ? 'm' : '')));
  },
  // Softmax: raw scores become a probability distribution
  (c) => {
    const z = [2.1, 0.9, 0.2, -0.8];
    const e = z.map(Math.exp);
    const sum = e.reduce((s, v) => s + v, 0);
    const p = e.map(v => v / sum);
    c.ref(24, 176, 296, 176);
    z.forEach((v, i) => c.bar(44 + i * 26, 176, 16, Math.max(6, (v + 1) * 30), 'm', i));
    p.forEach((v, i) => c.bar(180 + i * 26, 176, 16, v * 150, 'a', i));
    c.text(66, 192, 'scores');
    c.text(206, 192, 'probabilities');
  },
  // Self-attention: tokens connected by weighted attention arcs
  (c) => {
    const xs = [52, 120, 200, 268], base = 170;
    const pairs = [[0, 2, 'b', 3.2], [0, 1, 'm', 1.2], [1, 3, 'b', 2.4], [2, 3, 'm', 1.6], [3, 1, 'm', 0.9]];
    pairs.forEach(([a, b, cls, w]) => {
      const x1 = xs[a], x2 = xs[b];
      const mid = (x1 + x2) / 2, span = Math.abs(x2 - x1) * 0.9;
      c.path(`M${x1} ${base} Q${mid} ${base - span} ${x2} ${base}`, cls, w);
    });
    xs.forEach((x, i) => c.dot(x, base, 5, i === 0 ? 'a' : ''));
    ['the', 'cat', 'sat', 'mat'].forEach((word, i) => c.text(xs[i], 190, word));
  }
];

function figure(index) {
  const c = sketch();
  plots[index](c, rng(index * 97 + 13));
  return `<figure class="algo-figure">${c.svg()}</figure>`;
}

function renderJournal(section) {
  const list = section.querySelector('.home-journal__list');
  const preview = section.querySelector('.algorithm-preview');
  const description = i => {
    const [name, summary, note, , topic] = algorithms[i];
    return `<span class="eyebrow">${topic}</span><h3>${name}</h3><p>${summary}</p>${figure(i)}<small>${note}</small>`;
  };
  list.innerHTML = algorithms.map(([name,,,href,topic], i) =>
    `<div class="algorithm-row">
      <a class="algorithm-item" href="${href}">
        <span class="algorithm-item__number">${String(i+1).padStart(2,'0')}</span>
        <span class="algorithm-item__title">${name}</span><span class="algorithm-item__topic">${topic}</span>${ARROW}
      </a>
      <details name="algorithm"><summary>${name}</summary>
        <div class="algorithm-preview">${description(i)}
          <a href="${href}">Explore related material ${ARROW}</a>
        </div>
      </details>
    </div>`).join('');
  // Reveal rows as they scroll into view (skipped for reduced motion / no IntersectionObserver).
  if (!LS.reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.2 });
    list.classList.add('is-reveal-ready');
    list.querySelectorAll('.algorithm-row').forEach((row, i) => {
      row.style.transitionDelay = (i % 6) * 60 + 'ms';
      io.observe(row);
    });
  }
  const links = list.querySelectorAll('.algorithm-item');
  let active;
  function show(index) {
    if (index === active) return;
    links[active]?.classList.remove('is-preview');
    active = index;
    links[index].classList.add('is-preview');
    preview.innerHTML = description(index);
  }
  links.forEach((link,i) => {
    link.onmouseenter = link.onfocus = () => show(i);
  });
  show(0);
}

export function home(view) {
  view.innerHTML = `<section id="loss-landscape" aria-labelledby="headline">
    <div class="composition">
      <div class="statement">
        <h1 id="headline">The shape of<br>machine<br><span class="accent">learning.</span></h1>
        <p>Interactive experiments in machine<br> learning, mathematics and code art.</p>
      </div>
      <a class="follow" href="https://instagram.com/laatentspace" target="_blank" rel="noopener">Follow LATENTSPACE on Instagram
        <svg class="icon" aria-hidden="true"><use href="#up-right"/></svg>
      </a>
      <div class="optimizer">
        <label for="rate">Learning rate</label>
        <div class="rate-track">
          <input type="range" id="rate" min="0.01" max="0.30" value="0.08" step="0.01">
          <output for="rate">0.08</output>
        </div>
        <button type="button" id="replay" aria-label="Play gradient descent" aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
            <path d="M6 3v18l16-9Z"/><path d="M5 4h5v16H5zm9 0h5v16h-5Z"/>
          </svg>
        </button>
      </div>
      <div id="surface" tabindex="0" role="group" aria-label="Illustrative loss landscape. Gradient descent moves down the left peak toward the front valley. Drag or use the arrow keys to rotate. Press Home or double-click to reset." title="Drag to rotate · Double-click or press Home to reset">
        <canvas aria-hidden="true"></canvas><canvas aria-hidden="true" hidden></canvas>
      </div>
    </div>
    <nav class="topics" aria-label="Mathematical topics">
      <div class="topics__track">
        <div class="topics__group">${topicItems(false)}</div>
        <div class="topics__group" aria-hidden="true">${topicItems(true)}</div>
      </div>
    </nav>
  </section>
  <section class="home-book" id="roadmap" aria-labelledby="roadmap-title">
    <div class="wrap">
      <a class="book-image" href="/book/" aria-label="Explore the Machine Learning 2027 field guide">
        <img loading="lazy" src="/book/cover.webp" alt="Machine Learning / 2027" width="1100" height="1557">
      </a>
      <div class="book-copy">
        <small>Free field guide &nbsp; / &nbsp; 10 pages &nbsp; / &nbsp; PDF</small>
        <h2 id="roadmap-title">Machine Learning <em>/</em> 2027</h2>
        <p>Turn basic Python into a working machine learning project. Follow a 12-week plan, pick one of six project briefs and learn how to debug a model that gets the wrong answer.</p>
        <div class="book-form"></div>
        <div class="book-links"><a href="/book/">Explore the book ↗</a>
          <a href="/book/sample.webp" target="_blank" rel="noopener">Preview page 7 ↗</a></div>
      </div>
    </div>
  </section>
  <section id="latent-explorer" class="explorer" tabindex="-1" aria-labelledby="digits-title"></section>
  <section id="journal-teaser" class="home-journal" aria-labelledby="journal-title">
    <div class="wrap">
      <header class="home-journal__head">
        <div>
          <span class="eyebrow">Journal</span>
          <h2 id="journal-title" class="h-display">Algorithms, up close.</h2>
          <p class="algorithm-intro">Twelve foundational ideas in machine learning.</p>
        </div>
        <a class="home-journal__link" href="#/journal">Open the journal
          <svg class="icon" aria-hidden="true"><use href="#up-right"/></svg>
        </a>
      </header>
      <div class="algorithm-browser"><nav class="home-journal__list" aria-label="Algorithms"></nav><aside class="algorithm-preview" id="algorithm-preview" aria-live="polite"></aside></div>
    </div>
  </section>`;
  const stopDownload = mountDownload(view.querySelector('.book-form'));
  renderJournal(view.querySelector('#journal-teaser'));
  const stopExplorer = explorer(view.querySelector('#latent-explorer'));
  const stopLandscape = landscape(view.querySelector('#loss-landscape'));
  for (const button of view.querySelectorAll('[data-focus]')) {
    button.onclick = () => {
      const target = view.querySelector(button.dataset.focus);
      target.focus({preventScroll:true});
      target.scrollIntoView({behavior: LS.reduced ? 'instant' : 'smooth',
        block: target.id === 'latent-explorer' ? 'start' : 'nearest'});
    };
  }
  return () => { stopLandscape(); stopExplorer(); stopDownload(); };
}
