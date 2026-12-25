/* LATENTSPACE — optimizer experiment: three optimizers descending a 3D loss surface (three.js r128).
   Every step shown is computed here from the analytic gradient of the surface. */
(function () {
  'use strict';
  const LS = (window.LS = window.LS || {});

  const R = 3, H = 0.48, MAX_STEPS = 400, STEPS_PER_SEC = 14;

  // loss = shallow bowl + three Gaussian bumps [height, centre x, centre y, width]
  const BUMPS = [[-1.6, 1.7, 0.3, 0.8], [-1.0, -1.5, -0.9, 0.55], [1.1, 0.1, 0.3, 0.7]];
  const loss = (x, y) => BUMPS.reduce((s, [h, a, b, w]) => s + h * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / w), 0.09 * x * x + 0.28 * y * y);
  const grad = (x, y) => BUMPS.reduce((g, [h, a, b, w]) => {
    const e = h * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / w) * -2 / w;
    return [g[0] + e * (x - a), g[1] + e * (y - b)];
  }, [0.18 * x, 0.56 * y]);

  const PALS = {
    dark: {
      stops: ['#0d2b22', '#1f6a4f', '#6fbd98', '#e4e2d3'], contour: '#eceee9', contourA: 0.22,
      wall: '#1b2a24', shadow: 0.45, opt: ['#f2f1ea', '#e8b25c', '#d68ad8']
    },
    light: {
      stops: ['#0f3b2e', '#2a7a5b', '#8cc3a5', '#f4f1e6'], contour: '#0e2a20', contourA: 0.26,
      wall: '#b4bfb1', shadow: 0.18, opt: ['#1c2421', '#b06c0a', '#8e3f96']
    }
  };

  const OPTIMIZERS = [
    { name: 'Gradient descent', step: (s, g, lr) => { s.x -= lr * g[0]; s.y -= lr * g[1]; } },
    {
      name: 'Momentum (β 0.9)',
      step: (s, g, lr) => {
        s.vx = 0.9 * s.vx + g[0]; s.vy = 0.9 * s.vy + g[1];
        s.x -= lr * s.vx; s.y -= lr * s.vy;
      }
    },
    {
      name: 'Adam',
      step: (s, g, lr) => {
        const t = s.n + 1;
        s.mx = 0.9 * s.mx + 0.1 * g[0]; s.my = 0.9 * s.my + 0.1 * g[1];
        s.vx = 0.999 * s.vx + 0.001 * g[0] * g[0]; s.vy = 0.999 * s.vy + 0.001 * g[1] * g[1];
        const cm = 1 - Math.pow(0.9, t), cv = 1 - Math.pow(0.999, t);
        s.x -= lr * (s.mx / cm) / (Math.sqrt(s.vx / cv) + 1e-8);
        s.y -= lr * (s.my / cm) / (Math.sqrt(s.vy / cv) + 1e-8);
      }
    }
  ];

  // Canvas loss contours use the same analytic gradients and optimizer steps.
  function contourView(canvas, rows, lrInput, lrOut, runBtn, randBtn) {
    const parent = canvas.parentElement;
    parent.querySelector('.hero__hint').textContent = 'Click the contour map to change the starting point';
    canvas.setAttribute('aria-label', 'Loss contours with optimizer paths from a common start');
    canvas.width = canvas.height = 480;
    canvas.style.cssText = 'width:auto;max-width:100%;left:50%;transform:translateX(-50%);cursor:crosshair';
    const ctx = canvas.getContext('2d');
    let start = [-2.3, 1.9];
    const bands = new Uint8Array(160 * 160);
    for (let i = 0; i < bands.length; i++) {
      const value = loss((i%160-80)*R/80, (Math.floor(i/160)-80)*R/80);
      bands[i] = Math.floor((value + 2)*9);
    }
    function plot() {
      const p = PALS[LS.theme.get()];
      const lr = Number(lrInput.value);
      lrOut.textContent = lr.toFixed(2);
      ctx.clearRect(0,0,480,480);
      ctx.fillStyle = p.contour;
      ctx.globalAlpha = .16;
      for (let i=0; i<bands.length; i++) {
        if (bands[i] !== bands[i-1] || bands[i] !== bands[i-160])
          ctx.fillRect(i%160*3, Math.floor(i/160)*3, 2, 2);
      }
      ctx.globalAlpha = 1;
      rows.replaceChildren();
      OPTIMIZERS.forEach((o,i) => {
        const s = { x:start[0], y:start[1], n:0, vx:0, vy:0, mx:0, my:0 };
        ctx.strokeStyle = ctx.fillStyle = p.opt[i];
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(240+s.x*80,240+s.y*80);
        while (s.n < MAX_STEPS) {
          const x = s.x, y = s.y;
          o.step(s,grad(x,y),lr);
          s.x = LS.clamp(s.x,-R,R);
          s.y = LS.clamp(s.y,-R,R);
          s.n++;
          ctx.lineTo(240+s.x*80,240+s.y*80);
          if (Math.hypot(s.x-x,s.y-y)<.0015 && Math.hypot(...grad(s.x,s.y))<.02) break;
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(240+s.x*80,240+s.y*80,5,0,Math.PI*2);
        ctx.fill();
        const tr = rows.insertRow();
        tr.innerHTML = '<th scope="row"><i aria-hidden="true"></i></th>';
        tr.querySelector('i').style.background = p.opt[i];
        tr.firstChild.append(o.name);
        tr.insertCell().textContent = s.n;
        tr.insertCell().textContent = loss(s.x,s.y).toFixed(3);
      });
    }
    canvas.onclick = e => {
      start = [(e.offsetX/canvas.clientWidth-.5)*6, (e.offsetY/canvas.clientHeight-.5)*6];
      plot();
    };
    runBtn.onclick = lrInput.oninput = plot;
    randBtn.onclick = () => { start = [Math.random()*5-2.5, Math.random()*5-2.5]; plot(); };
    window.addEventListener('ls:theme',plot);
    plot();
    return () => window.removeEventListener('ls:theme',plot);
  }

  LS.initHero = function (opts) {
    const THREE = window.THREE;
    const { lite = false, reduced = false, paused = () => false } = opts || {};
    const box = document.getElementById('hero3dBox');
    const canvas = document.getElementById('heroThreeCanvas');
    const rows = document.getElementById('heroOpt');
    const lrInput = document.getElementById('heroLr');
    const lrOut = document.getElementById('heroLrV');
    const runBtn = document.getElementById('heroRun');
    const randBtn = document.getElementById('heroRand');
    if (!box || !canvas || !rows || !lrInput) return () => {};

    const context = THREE && canvas.getContext('webgl2', { antialias:true, alpha:true });
    if (!context) return contourView(canvas, rows, lrInput, lrOut, runBtn, randBtn);
    const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.75 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    scene.add(new THREE.HemisphereLight(0xdfeee8, 0x0a100e, 0.55));
    const sun = new THREE.DirectionalLight(0xfff4e6, 0.85);
    sun.position.set(-4, 7, 3);
    sun.castShadow = true;
    sun.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 20 });
    sun.shadow.bias = -0.0008;
    scene.add(sun);

    const linear = (hex) => new THREE.Color(hex).convertSRGBToLinear();

    /* ---------- surface ---------- */
    const N = lite ? 110 : 160;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i <= N; i++) {
      for (let j = 0; j <= N; j++) {
        const v = loss(-R + (2 * R * i) / N, -R + (2 * R * j) / N);
        lo = Math.min(lo, v); hi = Math.max(hi, v);
      }
    }
    const base = lo * H - 0.5;
    const P = (x, y, lift = 0) => new THREE.Vector3(x, loss(x, y) * H + lift, y);

    const surfGeo = new THREE.PlaneGeometry(2 * R, 2 * R, N, N).rotateX(-Math.PI / 2);
    const pos = surfGeo.attributes.position;
    const values = [];
    for (let i = 0; i < pos.count; i++) {
      values.push(loss(pos.getX(i), pos.getZ(i)));
      pos.setY(i, values[i] * H);
    }
    surfGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3));
    surfGeo.computeVertexNormals();
    const surface = new THREE.Mesh(surfGeo, new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.62, metalness: 0.05, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
    }));
    surface.castShadow = surface.receiveShadow = true;
    scene.add(surface);

    /* contour lines (marching triangles) */
    const M = lite ? 90 : 120, segs = [];
    const corner = (i, j) => { const x = -R + (2 * R * i) / M, y = -R + (2 * R * j) / M; return [x, y, loss(x, y)]; };
    for (let level = lo + 0.18; level < hi; level += 0.28) {
      for (let i = 0; i < M; i++) {
        for (let j = 0; j < M; j++) {
          const q = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)];
          for (const tri of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) {
            const cut = [];
            for (let k = 0; k < 3; k++) {
              const a = tri[k], b = tri[(k + 1) % 3];
              if ((a[2] < level) !== (b[2] < level)) {
                const t = (level - a[2]) / (b[2] - a[2]);
                cut.push(a[0] + (b[0] - a[0]) * t, level * H + 0.006, a[1] + (b[1] - a[1]) * t);
              }
            }
            if (cut.length === 6) segs.push(...cut);
          }
        }
      }
    }
    const contourGeo = new THREE.BufferGeometry();
    contourGeo.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
    const contourMat = new THREE.LineBasicMaterial({ transparent: true });
    scene.add(new THREE.LineSegments(contourGeo, contourMat));

    /* side walls + shadow floor */
    const wallPts = [];
    const edges = [(t) => [-R + 2 * R * t, -R], (t) => [R, -R + 2 * R * t], (t) => [R - 2 * R * t, R], (t) => [-R, R - 2 * R * t]];
    for (const edge of edges) {
      for (let i = 0; i < N; i++) {
        const [ax, ay] = edge(i / N), [bx, by] = edge((i + 1) / N);
        const a = P(ax, ay), b = P(bx, by);
        wallPts.push(ax, a.y, ay, ax, base, ay, bx, b.y, by, bx, b.y, by, ax, base, ay, bx, base, by);
      }
    }
    const wallGeo = new THREE.BufferGeometry();
    wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wallPts, 3));
    wallGeo.computeVertexNormals();
    const wallMat = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide });
    scene.add(new THREE.Mesh(wallGeo, wallMat));

    const floorMat = new THREE.ShadowMaterial({ opacity: 0.45 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), floorMat);
    floor.position.y = base - 0.01;
    floor.receiveShadow = true;
    scene.add(floor);

    /* ---------- optimizers ---------- */
    const ballGeo = new THREE.SphereGeometry(0.11, 32, 20);
    const runs = OPTIMIZERS.map((o) => {
      const mat = new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.25 });
      const ball = new THREE.Mesh(ballGeo, mat);
      ball.castShadow = true;
      const trail = new THREE.Mesh(new THREE.BufferGeometry(), mat);
      scene.add(ball, trail);

      const tr = document.createElement('tr');
      tr.innerHTML = '<th scope="row"><i aria-hidden="true"></i></th><td>0</td><td></td>';
      tr.firstChild.appendChild(document.createTextNode(o.name));
      rows.appendChild(tr);
      return { o, mat, ball, trail, dot: tr.querySelector('i'), stepCell: tr.cells[1], lossCell: tr.cells[2] };
    });

    let start = [-2.3, 1.9], lr = +lrInput.value, acc = 0, dirty = true;

    function drawTrail(r) {
      r.trail.visible = r.pts.length > 1;
      if (!r.trail.visible) return;
      r.trail.geometry.dispose();
      r.trail.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(r.pts), r.pts.length * 3, 0.022, 6);
    }
    function readout(r) {
      r.stepCell.textContent = String(r.s.n);
      r.lossCell.textContent = loss(r.s.x, r.s.y).toFixed(3);
    }
    function advance(r) {
      if (r.done) return;
      const s = r.s, px = s.x, py = s.y;
      r.o.step(s, grad(s.x, s.y), lr);
      s.x = Math.max(-R, Math.min(R, s.x));
      s.y = Math.max(-R, Math.min(R, s.y));
      s.n++;
      r.prev = [px, py];
      r.pts.push(P(s.x, s.y, 0.05));
      const g = grad(s.x, s.y);
      r.done = s.n >= MAX_STEPS || (Math.hypot(s.x - px, s.y - py) < 0.0015 && Math.hypot(g[0], g[1]) < 0.02);
    }
    function placeBall(r, t) {
      const a = r.done ? 1 : t;
      r.ball.position.copy(P(r.prev[0] + (r.s.x - r.prev[0]) * a, r.prev[1] + (r.s.y - r.prev[1]) * a, 0.11));
    }
    function reset() {
      acc = 0;
      for (const r of runs) {
        r.s = { x: start[0], y: start[1], vx: 0, vy: 0, mx: 0, my: 0, n: 0 };
        r.prev = start.slice();
        r.pts = [P(start[0], start[1], 0.05)];
        r.done = false;
      }
      // reduced motion: show the finished paths without animating
      if (reduced) for (const r of runs) while (!r.done) advance(r);
      for (const r of runs) { drawTrail(r); readout(r); placeBall(r, 0); }
      dirty = true;
    }

    /* ---------- theme ---------- */
    function applyTheme() {
      const p = PALS[document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'];
      const stops = p.stops.map(linear), col = surfGeo.attributes.color, c = new THREE.Color();
      for (let i = 0; i < values.length; i++) {
        const t = Math.pow((values[i] - lo) / (hi - lo), 0.75) * 3, k = Math.min(2, Math.floor(t));
        c.copy(stops[k]).lerp(stops[k + 1], t - k);
        col.setXYZ(i, c.r, c.g, c.b);
      }
      col.needsUpdate = true;
      contourMat.color.copy(linear(p.contour));
      contourMat.opacity = p.contourA;
      wallMat.color.copy(linear(p.wall));
      floorMat.opacity = p.shadow;
      runs.forEach((r, i) => { r.mat.color.copy(linear(p.opt[i])); r.dot.style.background = p.opt[i]; });
      dirty = true;
    }

    /* ---------- camera + input ---------- */
    let yaw = 0.55, pitch = 0.66, touched = false, drag = null;
    function placeCamera() {
      const k = 2 * Math.tan((camera.fov * Math.PI) / 360);
      const d = Math.max(8.3 / k, 9.2 / (k * camera.aspect));
      camera.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d);
      camera.lookAt(0, -0.65, 0);
    }
    function render() {
      placeCamera();
      renderer.render(scene, camera);
      dirty = false;
    }
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    }

    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const onDown = (e) => {
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.x = e.clientX; drag.y = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      if (drag.moved < 5) return;
      touched = true;
      yaw -= dx * 0.006;
      pitch = Math.max(0.2, Math.min(1.35, pitch + dy * 0.005));
      dirty = true;
    };
    const onUp = (e) => {
      if (drag && drag.moved < 5) {
        const b = canvas.getBoundingClientRect();
        ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObject(surface)[0];
        if (hit) { touched = true; start = [hit.point.x, hit.point.z]; reset(); }
      }
      drag = null;
    };
    const onCancel = () => { drag = null; };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onCancel);

    const onLr = () => { lr = +lrInput.value; lrOut.textContent = lr.toFixed(2); reset(); };
    const onRandom = () => { start = [Math.random() * 5 - 2.5, Math.random() * 5 - 2.5]; reset(); };
    lrInput.addEventListener('input', onLr);
    runBtn.addEventListener('click', reset);
    randBtn.addEventListener('click', onRandom);

    /* ---------- loop ---------- */
    let raf = 0, visible = true, last = performance.now();
    function frame(now) {
      if (!canvas.isConnected) { cleanup(); return; }
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || paused()) return;
      if (!reduced) {
        if (!touched) { yaw += dt * 0.05; dirty = true; }
        if (runs.some((r) => !r.done)) {
          acc += dt * STEPS_PER_SEC;
          while (acc >= 1) {
            acc -= 1;
            for (const r of runs) if (!r.done) { advance(r); drawTrail(r); readout(r); }
          }
          for (const r of runs) placeBall(r, acc);
          dirty = true;
        }
      }
      if (dirty) render();
    }

    const mo = new MutationObserver(() => { applyTheme(); render(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const io = new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; });
    io.observe(box);

    let dead = false;
    function cleanup() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf);
      mo.disconnect(); ro.disconnect(); io.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onCancel);
      lrInput.removeEventListener('input', onLr);
      runBtn.removeEventListener('click', reset);
      randBtn.removeEventListener('click', onRandom);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      sun.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    }

    applyTheme();
    reset();
    resize();
    raf = requestAnimationFrame(frame);
    return cleanup;
  };
})();
