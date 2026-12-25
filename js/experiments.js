(function () {
  const { $, router } = LS;
  router.add('/optimizers', 'archive', view => {
    LS.pageTitle = 'Compare optimizers';
    view.innerHTML = `<div class="wrap library"><h1 class="h-display">Compare optimizers</h1>
          <div class="hero__stage">
            <div class="stage__bar">
              <span class="stage__bar-l"><i aria-hidden="true"></i>Loss surface · 3 optimizers</span>
              <span class="stage__bar-r">Computed in your browser</span>
            </div>
            <div class="hero__bg" id="hero3dBox">
              <canvas id="heroThreeCanvas" role="img" aria-label="A 3D loss surface with gradient descent, momentum and Adam descending from the same start point"></canvas>
              <span class="hero__hint">Drag to rotate · click the surface to set a start</span>
            </div>
            <div class="stage__panel">
              <table class="opt">
                <thead><tr><th scope="col">Optimizer</th><th scope="col">Step</th><th scope="col">Loss</th></tr></thead>
                <tbody id="heroOpt"></tbody>
              </table>
              <div class="stage__ctl">
                <label class="stage__lr">Learning rate <input id="heroLr" type="range" min="0.01" max="0.3" step="0.01" value="0.06"><output id="heroLrV" for="heroLr">0.06</output></label>
                <button type="button" class="chip" id="heroRun">Run again</button>
                <button type="button" class="chip" id="heroRand">Random start</button>
              </div>
            </div>
          </div>
    </div>`;
    const container = $('.hero__stage', view);
    let dispose;
    Promise.all([LS.library('three').catch(() => null), import('./hero3d.js')]).then(() => {
      if (container.isConnected) dispose = LS.initHero({ lite: LS.mobile || LS.touch, reduced: LS.reduced, paused: () => document.hidden });
    }).catch(() => { container.textContent = 'The loss surface requires WebGL. Try the Canvas autoencoder in Experiments.'; });
    return () => dispose?.();
  });

  router.add('/autoencoder', 'archive', view => {
    LS.pageTitle = 'Train an autoencoder';
    view.innerHTML = `<div class="wrap library">
      <h1 class="h-display">Train an autoencoder</h1>
      <p class="lede">Compress 3D samples into two coordinates. Watch the reconstruction approach the original as the network learns.</p>
      <div class="tools"><button class="btn" id="train">Train</button>
        <button class="chip" id="restart">Reset</button>
        <select aria-label="Dataset"><option value="roll">Swiss roll</option><option value="scurve">S-curve</option></select>
        <output></output>
      </div>
      <div class="reconstruction">${['Original','Encoding','Reconstruction'].map(label =>
        `<figure><canvas width="520" height="520" aria-label="${label} samples"></canvas><figcaption>${label}</figcaption></figure>`).join('')}</div>
    </div>`;
    const train = $('#train'), select = $('select',view), output = $('output',view);
    const charts = LS.$$('canvas',view).map(canvas => canvas.getContext('2d'));
    let data, model, frame, running = false;
    function draw() {
      const color = getComputedStyle(view);
      const inks = ['--accent','--purple','--fg'].map(k => color.getPropertyValue(k));
      const y = new Float32Array(3);
      charts.forEach(ctx => ctx.clearRect(0,0,520,520));
      for (let i = 0; i < data.n; i++) {
        const x = data.X.subarray(i*3,i*3+3);
        const z = model.encode(x);
        model.decode(z,y);
        [x,z,y].forEach((v,k) => {
          const ctx = charts[k];
          ctx.fillStyle = inks[Math.floor(data.U[i]*3)];
          ctx.fillRect(258+v[0]*(k===1 ? 65 : 190),258-(k===1 ? v[1]*65 : (v[2]+v[1]*.22)*190),4,4);
        });
      }
      output.textContent = 'Step ' + model.t + ' · MSE ' + model.evalLoss(data).toFixed(5);
    }
    function step() {
      if (!running || document.hidden) return;
      for (let i=0; i<6; i++) model.step(data,32,.004);
      draw();
      frame = requestAnimationFrame(step);
    }
    function pause() {
      cancelAnimationFrame(frame);
      running = false;
      train.textContent = 'Train';
    }
    function reset() {
      pause();
      model = new LS.AE.AE(16,3);
      data = LS.AE.makeData(select.value,900,7);
      draw();
    }
    train.onclick = () => {
      if (running) return pause();
      running = true;
      train.textContent = 'Pause';
      step();
    };
    $('#restart').onclick = select.onchange = reset;
    reset();
    window.addEventListener('ls:theme',draw);
    document.addEventListener('visibilitychange',pause);
    return () => {
      pause();
      window.removeEventListener('ls:theme',draw);
      document.removeEventListener('visibilitychange',pause);
    };
  });
})();
