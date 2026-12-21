/* LATENTSPACE — hero: a real autoencoder learning live in the browser.
   Left/top : a 3-D point cloud on a curved sheet (the data manifold).
   Right/bot: the 2-D latent space the network invents for it (training updates it every frame).
   Wireframe: the decoder sheet — a flat 2-D grid pushed back through the decoder into 3-D.
   Needs THREE (global) and LS.AE (js/ae.js). */
(function () {
  'use strict';

  const SEEDS = [3, 9, 1, 5, 7, 11];
  const MAX_STEPS = 12000;
  const G = 18;                       // decoder grid resolution
  const PALS = {
    dark: ['#B07FB6', '#8F8FB8', '#7CC9A4', '#B5E0C8'],   // lavender → mint, glows on the dark page
    light: ['#8B4A91', '#5A6FA0', '#2F7F63', '#1D4E3E']   // plum → deep green, reads on the warm paper
  };
  const toRC = (pal) => pal.map((h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]);
  let RC = toRC(PALS.dark);

  function ramp(u, out) {
    const t = Math.min(0.9999, Math.max(0, u)) * (RC.length - 1);
    const i = Math.floor(t), f = t - i, a = RC[i], b = RC[i + 1];
    out[0] = a[0] + (b[0] - a[0]) * f; out[1] = a[1] + (b[1] - a[1]) * f; out[2] = a[2] + (b[2] - a[2]) * f;
  }

  function sprite() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.85)');
    r.addColorStop(.7, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  window.LS = window.LS || {};
  LS.initHero = function (opts) {
    opts = opts || {};
    const box = document.getElementById('hero3dBox'), canvas = document.getElementById('heroThreeCanvas');
    if (!box || !canvas || !window.THREE || !LS.AE) return;
    const lite = !!opts.lite, reduced = !!opts.reduced;
    const N = lite ? 480 : 820;
    const H = 24;
    const AE = LS.AE.AE, makeData = LS.AE.makeData;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
    const tanH = Math.tan((35 / 2) * Math.PI / 180);

    const gD = new THREE.Group(), gL = new THREE.Group();
    scene.add(gD, gL);
    const gS = new THREE.Group(); gS.scale.set(0.95, 1, 0.52); gD.add(gS);   // display-only squash: the S-curve is deeper than the box
    const tex = sprite();

    /* ---------- state ---------- */
    let kind = 'scurve', seedIdx = 0, data, ae, step = 0, loss = 0, first = true;
    const cen = [0, 0], rng = [1, 1];  // smoothed latent bbox centre/range

    /* ---------- data cloud ---------- */
    const dGeo = new THREE.BufferGeometry();
    const dPos = new Float32Array(N * 3), dCol = new Float32Array(N * 3);
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
    const dPts = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: lite ? 0.1 : 0.085, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    dPts.frustumCulled = false; gS.add(dPts);

    gD.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.1, 2.1, 2.1)),
      new THREE.LineBasicMaterial({ color: 0xEDEDEA, transparent: true, opacity: 0.12 })));

    /* ---------- latent cloud ---------- */
    const lGeo = new THREE.BufferGeometry();
    const lPos = new Float32Array(N * 3);
    lGeo.setAttribute('position', new THREE.BufferAttribute(lPos, 3));
    lGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
    const lPts = new THREE.Points(lGeo, new THREE.PointsMaterial({ size: lite ? 0.085 : 0.07, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    lPts.frustumCulled = false; gL.add(lPts);

    (function () {
      const a = [], h = 0.95;
      a.push(-h, -h, 0, h, -h, 0, h, -h, 0, h, h, 0, h, h, 0, -h, h, 0, -h, h, 0, -h, -h, 0);
      for (let k = 1; k < 6; k++) { const v = -h + (2 * h * k) / 6; a.push(v, -h, 0, v, h, 0, -h, v, 0, h, v, 0); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
      gL.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xEDEDEA, transparent: true, opacity: 0.13 })));
      const b = [], c = 0.28;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
        b.push(sx * h, sy * h, 0, sx * (h - c), sy * h, 0, sx * h, sy * h, 0, sx * h, sy * (h - c), 0);
      });
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(b, 3));
      gL.add(new THREE.LineSegments(bg, new THREE.LineBasicMaterial({ color: 0x7CC9A4, transparent: true, opacity: 0.9 })));
    })();
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ visible: false }));
    gL.add(hit);

    /* ---------- decoder sheet ---------- */
    const sheetPts = new Float32Array(G * G * 3);
    const sPos = new Float32Array(2 * G * (G - 1) * 2 * 3);   // oversized; only half is used
    const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    const sheet = new THREE.LineSegments(sGeo, new THREE.LineBasicMaterial({ color: 0xB5E0C8, transparent: true, opacity: 0.5 }));
    sheet.frustumCulled = false; gS.add(sheet);
    const mIdx = new Uint16Array((G - 1) * (G - 1) * 6);
    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute('position', new THREE.BufferAttribute(sheetPts, 3)); mGeo.setIndex(new THREE.BufferAttribute(mIdx, 1));
    const sheetMesh = new THREE.Mesh(mGeo, new THREE.MeshBasicMaterial({ color: 0xB5E0C8, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
    sheetMesh.frustumCulled = false; gS.add(sheetMesh);
    const spPos = new Float32Array(G * G * 3);
    const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const sheetDots = new THREE.Points(spGeo, new THREE.PointsMaterial({ size: lite ? 0.06 : 0.05, map: tex, color: 0xB5E0C8, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true }));
    sheetDots.visible = sheet.visible = sheetMesh.visible = false; sheetDots.frustumCulled = false; gS.add(sheetDots);

    /* ---------- encoder curves ---------- */
    const NC = lite ? 16 : 30, SEG = 12;
    const cIdx = []; for (let i = 0; i < NC; i++) cIdx.push(Math.floor((i + 0.5) * N / NC));
    const cPos = new Float32Array(NC * SEG * 6), cCol = new Float32Array(NC * SEG * 6);
    const cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
    cGeo.setAttribute('color', new THREE.BufferAttribute(cCol, 3));
    const curves = new THREE.LineSegments(cGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending }));
    curves.frustumCulled = false; curves.visible = false; scene.add(curves);

    /* ---------- probe ---------- */
    const mk = (size) => {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
      const p = new THREE.Points(g, new THREE.PointsMaterial({ size, map: tex, color: 0xEDEDEA, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
      p.frustumCulled = false; return p;
    };
    const mL = mk(0.26), mD = mk(0.26);
    gL.add(mL); gS.add(mD);
    const lnPos = new Float32Array(24 * 3);
    const lnGeo = new THREE.BufferGeometry(); lnGeo.setAttribute('position', new THREE.BufferAttribute(lnPos, 3));
    const probeLine = new THREE.Line(lnGeo, new THREE.LineBasicMaterial({ color: 0xEDEDEA, transparent: true, opacity: 0.55 }));
    probeLine.frustumCulled = false; scene.add(probeLine);

    /* ---------- HTML labels ---------- */
    const lbl = {};
    ['data', 'lat', 'enc', 'dec'].forEach((k) => {
      const e = document.createElement('div'); e.className = 'ae__lbl ae__lbl--' + k; box.appendChild(e); lbl[k] = e;
    });
    lbl.data.innerHTML = '<b>DATA SPACE</b> R³';
    lbl.lat.innerHTML = '<b>LATENT SPACE</b> R²';
    const statEl = document.getElementById('aeStat');
    const dataBtn = document.getElementById('aeData'), reBtn = document.getElementById('aeReinit');

    function recolor() {
      if (!data) return;
      const c = [0, 0, 0];
      for (let i = 0; i < N; i++) { ramp(data.U[i], c); dCol[i * 3] = c[0]; dCol[i * 3 + 1] = c[1]; dCol[i * 3 + 2] = c[2]; }
      dGeo.attributes.color.needsUpdate = true;
    }
    /* the scene sits straight on the page, so it follows the site theme */
    function applyTheme() {
      const light = document.documentElement.getAttribute('data-theme') === 'light';
      RC = toRC(light ? PALS.light : PALS.dark);
      scene.traverse((o) => {
        const m = o.material; if (!m) return;
        const u = m.userData;
        if (!u.role) {
          const h = m.color ? m.color.getHex() : 0;
          u.role = h === 0xEDEDEA ? 'ink' : h === 0x7CC9A4 ? 'accent' : h === 0xB5E0C8 ? 'sheet' : m.vertexColors ? 'vc' : 'other';
          u.op = m.opacity;
        }
        if (m.isPointsMaterial || u.role === 'vc') m.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
        if (u.role === 'ink') { m.color.set(light ? 0x161918 : 0xEDEDEA); m.opacity = Math.min(1, u.op * (light ? 1.7 : 1)); }
        if (u.role === 'accent') m.color.set(light ? 0x17604A : 0x7CC9A4);
        if (u.role === 'sheet') m.color.set(light ? 0x17604A : 0xB5E0C8);
        if (u.role === 'vc') m.opacity = u.op * (light ? 1.9 : 1);
        m.needsUpdate = true;
      });
      recolor();
    }

    function build() {
      data = makeData(kind, N, 7 + seedIdx);
      ae = new AE(H, SEEDS[seedIdx % SEEDS.length]);
      step = 0; loss = 0; first = true;
      for (let i = 0; i < N; i++) {
        dPos[i * 3] = data.X[i * 3]; dPos[i * 3 + 1] = data.X[i * 3 + 1]; dPos[i * 3 + 2] = data.X[i * 3 + 2];
      }
      recolor();
      dGeo.attributes.position.needsUpdate = true;
      if (dataBtn) dataBtn.textContent = kind === 'scurve' ? 'S-CURVE' : 'SWISS ROLL';
    }

    const x3 = new Float32Array(3), z2 = new Float32Array(2);
    function train(k) {
      for (let i = 0; i < k && step < MAX_STEPS; i++) {
        const lr = step < 4000 ? 0.006 : step < 8000 ? 0.003 : 0.0015;
        ae.step(data, 48, lr); step++;
      }
    }

    let scl = 1;
    const zs = new Float32Array(N * 2);
    function updateLatent(snap) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < N; i++) {
        x3[0] = data.X[i * 3]; x3[1] = data.X[i * 3 + 1]; x3[2] = data.X[i * 3 + 2];
        ae.encode(x3, z2); zs[i * 2] = z2[0]; zs[i * 2 + 1] = z2[1];
        if (z2[0] < x0) x0 = z2[0]; if (z2[0] > x1) x1 = z2[0]; if (z2[1] < y0) y0 = z2[1]; if (z2[1] > y1) y1 = z2[1];
      }
      const k = (snap || first) ? 1 : 0.06;
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = Math.max(1e-3, x1 - x0), ry = Math.max(1e-3, y1 - y0);
      cen[0] += (cx - cen[0]) * k; cen[1] += (cy - cen[1]) * k;
      rng[0] += (rx - rng[0]) * k; rng[1] += (ry - rng[1]) * k;
      scl = 1.7 / (Math.max(rng[0], rng[1]) * 1.1);   // one uniform scale keeps the geometry honest
      for (let i = 0; i < N; i++) {
        lPos[i * 3] = (zs[i * 2] - cen[0]) * scl; lPos[i * 3 + 1] = (zs[i * 2 + 1] - cen[1]) * scl; lPos[i * 3 + 2] = 0;
      }
      lGeo.attributes.position.needsUpdate = true;
      first = false;
    }
    const toZ = (px, py, out) => { out[0] = cen[0] + px / scl; out[1] = cen[1] + py / scl; return out; };

    const zz = new Float32Array(2), yy = new Float32Array(3);
    const NB = 14, bins = new Uint8Array(NB * NB), ok = new Uint8Array(G * G);
    const bi = (v) => Math.max(0, Math.min(NB - 1, Math.floor((v + 0.95) / 1.9 * NB)));
    function updateSheet() {
      /* only draw the decoder sheet where encoded data actually lives; elsewhere it just extrapolates */
      bins.fill(0);
      for (let i = 0; i < N; i += 2) bins[bi(lPos[i * 3 + 1]) * NB + bi(lPos[i * 3])] = 1;
      for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
        const px = -0.85 + 1.7 * i / (G - 1), py = -0.85 + 1.7 * j / (G - 1);
        toZ(px, py, zz);
        ae.decode(zz, yy);
        const o = (i * G + j) * 3; sheetPts[o] = yy[0]; sheetPts[o + 1] = yy[1]; sheetPts[o + 2] = yy[2];
        let hit = 0; const bx = bi(px), by = bi(py);
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
          const x = bx + a, y = by + b;
          if (x >= 0 && y >= 0 && x < NB && y < NB && bins[y * NB + x]) hit = 1;
        }
        ok[i * G + j] = hit;
      }
      let o = 0;
      const put = (a, b) => {
        let c = ok[a] && ok[b] ? b : a;
        const dx = sheetPts[a * 3] - sheetPts[b * 3], dy = sheetPts[a * 3 + 1] - sheetPts[b * 3 + 1], dz = sheetPts[a * 3 + 2] - sheetPts[b * 3 + 2];
        if (dx * dx + dy * dy + dz * dz > 0.1) c = a;   // a long jump means the decoder folded here: skip the chord
        for (let k = 0; k < 3; k++) sPos[o++] = sheetPts[a * 3 + k];
        for (let k = 0; k < 3; k++) sPos[o++] = sheetPts[c * 3 + k];
      };
      for (let i = 0; i < G; i += 2) for (let j = 0; j < G - 1; j++) put(i * G + j, i * G + j + 1);
      for (let j = 0; j < G; j += 2) for (let i = 0; i < G - 1; i++) put(i * G + j, (i + 1) * G + j);
      sGeo.attributes.position.needsUpdate = true;
      /* translucent surface: a quad only where all four corners hold data and no edge is stretched */
      let t = 0;
      const far = (a, b) => { const dx = sheetPts[a * 3] - sheetPts[b * 3], dy = sheetPts[a * 3 + 1] - sheetPts[b * 3 + 1], dz = sheetPts[a * 3 + 2] - sheetPts[b * 3 + 2]; return dx * dx + dy * dy + dz * dz > 0.1; };
      for (let i = 0; i < G - 1; i++) for (let j = 0; j < G - 1; j++) {
        const a = i * G + j, b = a + 1, c = a + G, d = c + 1;
        if (!(ok[a] && ok[b] && ok[c] && ok[d]) || far(a, b) || far(a, c) || far(b, d) || far(c, d)) continue;
        mIdx[t++] = a; mIdx[t++] = b; mIdx[t++] = c; mIdx[t++] = b; mIdx[t++] = d; mIdx[t++] = c;
      }
      mGeo.index.needsUpdate = true; mGeo.setDrawRange(0, t); mGeo.attributes.position.needsUpdate = true;
      for (let q = 0; q < G * G; q++) {
        for (let k = 0; k < 3; k++) spPos[q * 3 + k] = ok[q] ? sheetPts[q * 3 + k] : 99;
      }
      spGeo.attributes.position.needsUpdate = true;
    }

    /* ---------- layout ---------- */
    let vertical = false;
    function resize() {
      const w = box.clientWidth || 1, h = box.clientHeight || 1;
      renderer.setSize(w, h, false);
      const asp = w / h; camera.aspect = asp;
      vertical = asp < 1.12;
      let vw, vh;
      gL.scale.setScalar(vertical ? 1.15 : 1.28);
      if (vertical) { gD.position.set(0, 1.5, 0); gL.position.set(0, -1.55, 0); vw = 3.6; vh = 6.4; }
      else { gD.position.set(-1.75, 0, 0); gL.position.set(1.75, 0, 0); vw = 6.8; vh = 3.5; }
      camera.position.set(0, 0, Math.max(vh / (2 * tanH), vw / (2 * tanH * asp)));
      camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
      box.classList.toggle('ae--v', vertical);
      lbl.enc.innerHTML = vertical ? 'ENCODER <i>↓</i>' : 'ENCODER <i>→</i>';
      lbl.dec.innerHTML = vertical ? '<i>↑</i> DECODER' : '<i>←</i> DECODER';
    }
    const v3 = new THREE.Vector3();
    function place(el, x, y) {
      v3.set(x, y, 0).project(camera);
      el.style.left = ((v3.x * 0.5 + 0.5) * 100).toFixed(2) + '%';
      el.style.top = ((-v3.y * 0.5 + 0.5) * 100).toFixed(2) + '%';
    }
    function labels() {
      place(lbl.data, gD.position.x - 1.05, gD.position.y + 1.5);
      place(lbl.lat, gL.position.x - 1.2, gL.position.y + (vertical ? 1.3 : 1.5));
      if (vertical) { place(lbl.enc, -1.0, 0); place(lbl.dec, 1.0, 0); }
      else { place(lbl.enc, 0, 0.42); place(lbl.dec, 0, -0.42); }
    }

    /* ---------- interaction ---------- */
    let yaw = 0.18, pitch = 1.1, ty = 0.18, tp = 1.1, drag = false, lx = 0, ly = 0, hover = null, hoverT = 0;
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    box.addEventListener('pointerdown', (e) => {
      if (e.target.closest && e.target.closest('.ae__ui')) return;
      drag = true; lx = e.clientX; ly = e.clientY; try { box.setPointerCapture(e.pointerId); } catch (_) { }
    });
    box.addEventListener('pointermove', (e) => {
      if (drag) {
        ty += (e.clientX - lx) * 0.009; tp = Math.max(-0.5, Math.min(0.9, tp + (e.clientY - ly) * 0.006));
        lx = e.clientX; ly = e.clientY; hover = null; return;
      }
      if (e.pointerType === 'touch') return;
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      gL.updateMatrixWorld(true);
      const h = ray.intersectObject(hit)[0];
      if (h) {
        const p = gL.worldToLocal(h.point.clone());
        if (Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95) {
          hover = [Math.max(-0.85, Math.min(0.85, p.x)), Math.max(-0.85, Math.min(0.85, p.y))]; hoverT = performance.now(); return;
        }
      }
      hover = null;
    });
    const end = () => { drag = false; };
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
    box.addEventListener('pointerleave', () => { hover = null; });
    if (dataBtn) dataBtn.addEventListener('click', () => {
      kind = kind === 'scurve' ? 'roll' : 'scurve'; build();
      LS.toast && LS.toast(kind === 'scurve' ? 'S-curve: unrolls cleanly into 2-D' : 'Swiss roll: a harder manifold, it only partly unrolls');
    });
    if (reBtn) reBtn.addEventListener('click', () => { seedIdx++; build(); });

    /* ---------- curves + probe ---------- */
    const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
    function updateCurves() {
      const col = [0, 0, 0];
      for (let n = 0; n < NC; n++) {
        const i = cIdx[n];
        A.set(dPos[i * 3], dPos[i * 3 + 1], dPos[i * 3 + 2]).applyMatrix4(gS.matrixWorld);
        B.set(lPos[i * 3], lPos[i * 3 + 1], 0).applyMatrix4(gL.matrixWorld);
        C.copy(A).add(B).multiplyScalar(0.5);
        const bow = Math.sin(n * 2.4) * 0.3;
        if (vertical) C.x += bow; else C.y += bow;
        C.z += 0.5;
        ramp(data.U[i], col);
        let px = A.x, py = A.y, pz = A.z;
        for (let s = 1; s <= SEG; s++) {
          const t = s / SEG, u = 1 - t;
          const qx = u * u * A.x + 2 * u * t * C.x + t * t * B.x, qy = u * u * A.y + 2 * u * t * C.y + t * t * B.y, qz = u * u * A.z + 2 * u * t * C.z + t * t * B.z;
          const o = (n * SEG + s - 1) * 6;
          cPos[o] = px; cPos[o + 1] = py; cPos[o + 2] = pz; cPos[o + 3] = qx; cPos[o + 4] = qy; cPos[o + 5] = qz;
          for (let k = 0; k < 2; k++) { cCol[o + k * 3] = col[0]; cCol[o + k * 3 + 1] = col[1]; cCol[o + k * 3 + 2] = col[2]; }
          px = qx; py = qy; pz = qz;
        }
      }
      cGeo.attributes.position.needsUpdate = true; cGeo.attributes.color.needsUpdate = true;
    }
    function updateProbe(time) {
      let px, py;
      if (hover && performance.now() - hoverT < 4000) { px = hover[0]; py = hover[1]; }
      else { px = 0.62 * Math.sin(time * 0.55); py = 0.62 * Math.sin(time * 0.83 + 1.1); }
      mL.position.set(px, py, 0.02);
      toZ(px, py, zz); ae.decode(zz, yy);
      mD.position.set(yy[0], yy[1], yy[2]);
      A.copy(mL.position).applyMatrix4(gL.matrixWorld);
      B.copy(mD.position).applyMatrix4(gS.matrixWorld);
      C.copy(A).add(B).multiplyScalar(0.5); C.z += 0.9;
      for (let s = 0; s < 24; s++) {
        const t = s / 23, u = 1 - t;
        lnPos[s * 3] = u * u * A.x + 2 * u * t * C.x + t * t * B.x;
        lnPos[s * 3 + 1] = u * u * A.y + 2 * u * t * C.y + t * t * B.y;
        lnPos[s * 3 + 2] = u * u * A.z + 2 * u * t * C.z + t * t * B.z;
      }
      lnGeo.attributes.position.needsUpdate = true;
    }

    /* ---------- loop ---------- */
    let visible = true, raf = 0, frame = 0, alive = true;
    const t0 = performance.now();
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.01 }) : null;
    if (io) io.observe(box);
    let ro; if ('ResizeObserver' in window) { ro = new ResizeObserver(resize); ro.observe(box); } else window.addEventListener('resize', resize);

    function render(now) {
      if (!reduced) ty += 0.0035;
      yaw += (ty - yaw) * 0.08; pitch += (tp - pitch) * 0.08;
      gD.rotation.set(pitch, yaw, 0);
      gL.rotation.set(-0.22 + pitch * 0.18, Math.sin(yaw) * 0.12, 0);
      gD.updateMatrixWorld(true); gL.updateMatrixWorld(true);
      updateLatent(); updateSheet(); updateProbe((now - t0) / 1000); labels();
      renderer.render(scene, camera);
    }
    function status() {
      if (!statEl) return;
      if (frame % 20 === 0) loss = ae.evalLoss(data);
      statEl.textContent = (step >= MAX_STEPS ? 'converged · ' : 'step ' + step.toLocaleString('en-US') + ' · ') + 'mse ' + loss.toFixed(4);
    }
    function cleanup() {
      alive = false; cancelAnimationFrame(raf); io && io.disconnect(); ro && ro.disconnect(); tmo && tmo.disconnect();
      window.removeEventListener('resize', resize);
      renderer.dispose(); tex.dispose();
    }
    function tick(now) {
      if (!alive) return;
      if (!canvas.isConnected) { cleanup(); return; }
      raf = requestAnimationFrame(tick);
      if (!visible || (opts.paused && opts.paused())) return;
      frame++;
      if (!reduced) train(lite ? 6 : 14);
      status(); render(now);
    }

    build();
    applyTheme();
    var tmo = new MutationObserver(applyTheme);
    tmo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    resize();
    if (reduced) train(3500);
    updateLatent(true);
    frame = 0; status();
    render(performance.now());
    raf = requestAnimationFrame(tick);
  };
})();
