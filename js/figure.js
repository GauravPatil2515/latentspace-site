/* LATENTSPACE — home figure: a linear autoencoder (PCA) on 8×8 shapes, computed in the browser */
(function () {
  'use strict';
  const LS = (window.LS = window.LS || {});
  const KMAX = 16;
  let model = null;

  function train() {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // c: 0 ring, 1 bar (flat: horizontal), 2 cross
    const img = (c, flat) => {
      const x = 2.5 + rnd() * 2, y = 2.5 + rnd() * 2, r = 1.6 + rnd() * 0.9;
      return Array.from({ length: 64 }, (_, i) => {
        const dx = (i % 8) - x, dy = (i >> 3) - y;
        const d = c === 0 ? Math.abs(Math.hypot(dx, dy) - r) : c === 1 ? Math.abs(flat ? dx : dy) : Math.min(Math.abs(dx), Math.abs(dy));
        return Math.max(0, 1 - d * 0.85);
      });
    };
    const data = Array.from({ length: 360 }, (_, i) => img(i % 3, rnd() < 0.5));
    const mean = data[0].map((_, j) => data.reduce((s, d) => s + d[j], 0) / data.length);
    const X = data.map((d) => d.map((v, j) => v - mean[j]));
    const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
    const W = []; // principal directions, by power iteration with deflation
    for (let k = 0; k < KMAX; k++) {
      let w = Array.from({ length: 64 }, () => rnd() - 0.5);
      for (let it = 0; it < 90; it++) {
        const n = new Array(64).fill(0);
        for (const x of X) { const p = dot(x, w); for (let j = 0; j < 64; j++) n[j] += p * x[j]; }
        for (const u of W) { const p = dot(n, u); for (let j = 0; j < 64; j++) n[j] -= p * u[j]; }
        const l = Math.hypot(...n);
        w = n.map((v) => v / l);
      }
      W.push(w);
    }
    return { mean, W, dot, samples: [img(0), img(1, true), img(2)] };
  }

  LS.figure = {
    html: `<figure class="ae">
      <div class="ae__pipe">
        <div class="ae__io"><canvas id="aeIn" width="8" height="8" role="img" aria-label="Input image"></canvas><span>input</span></div>
        <svg viewBox="0 0 56 120" preserveAspectRatio="none" aria-hidden="true"><path d="M1 2L55 38V82L1 118Z"/></svg>
        <div class="ae__io"><div class="ae__z" id="aeZ" aria-hidden="true"></div><span id="aeZl"></span></div>
        <svg viewBox="0 0 56 120" preserveAspectRatio="none" aria-hidden="true"><path d="M55 2L1 38V82L55 118Z"/></svg>
        <div class="ae__io"><canvas id="aeOut" width="8" height="8" role="img" aria-label="Rebuilt image"></canvas><span>rebuilt</span></div>
      </div>
      <div class="ae__ctl">
        <div class="ae__pick" role="group" aria-label="Input shape">
          <button type="button" data-s="0" aria-pressed="true">Ring</button><button type="button" data-s="1" aria-pressed="false">Bar</button><button type="button" data-s="2" aria-pressed="false">Cross</button>
        </div>
        <label class="ae__k">Numbers kept <input type="range" id="aeK" min="1" max="${KMAX}" value="3"><b id="aeKv">3</b></label>
        <output id="aeErr"></output>
      </div>
      <figcaption>A linear autoencoder squeezing an image into a few numbers and rebuilding it. Computed in your browser from 360 small images. Drag to keep more.</figcaption>
    </figure>`,

    init(root) {
      const q = (s) => root.querySelector(s);
      const fig = q('.ae');
      if (!fig) return;
      const m = (model = model || train());
      let s = 0;
      const paint = (canvas, px, col) => {
        const c = canvas.getContext('2d');
        c.globalAlpha = 1; c.fillStyle = col('--bg'); c.fillRect(0, 0, 8, 8);
        c.fillStyle = col('--accent');
        px.forEach((v, i) => { c.globalAlpha = Math.max(0, Math.min(1, v)); c.fillRect(i % 8, i >> 3, 1, 1); });
      };
      const draw = () => {
        const cs = getComputedStyle(document.documentElement);
        const col = (n) => cs.getPropertyValue(n).trim();
        const k = +q('#aeK').value, x = m.samples[s];
        const centred = x.map((v, j) => v - m.mean[j]);
        const z = m.W.slice(0, k).map((w) => m.dot(centred, w));
        const y = m.mean.map((v, j) => z.reduce((a, zi, i) => a + zi * m.W[i][j], v));
        paint(q('#aeIn'), x, col); paint(q('#aeOut'), y, col);
        q('#aeZ').innerHTML = z.map((v) => {
          const h = Math.min(50, Math.abs(v) * 22);
          return `<i class="${v < 0 ? 'neg' : ''}" style="top:${v < 0 ? 50 : 50 - h}%;height:${h}%"></i>`;
        }).map((bar) => `<span>${bar}</span>`).join('');
        q('#aeKv').textContent = k;
        q('#aeZl').textContent = k === 1 ? '1 number' : k + ' numbers';
        q('#aeErr').textContent = 'error ' + (x.reduce((a, v, j) => a + (v - y[j]) ** 2, 0) / 64).toFixed(3);
      };
      q('#aeK').addEventListener('input', draw);
      fig.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => {
        s = +b.dataset.s;
        fig.querySelectorAll('[data-s]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        draw();
      }));
      const mo = new MutationObserver(() => (fig.isConnected ? draw() : mo.disconnect()));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      draw();
    },
  };
})();
