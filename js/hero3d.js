/* Hero: a particle autoencoder. Layers of glowing nodes narrow to a bottleneck where the
   LATENTSPACE star sits, then widen again. Signal particles run along the edges, from input
   x, through the latent z, out to the reconstruction x̂. Everything is built from points. */
(function () {
  'use strict';
  const LS = (window.LS = window.LS || {});

  const PALS = {
    dark:  { outer: '#5C9A82', mid: '#86D0B2', inner: '#D2F6E6', star: '#EDEDEA', sig: '#E4FFF2', edge: 0.10, dust: 0.38, add: true,  bg: '#070908' },
    light: { outer: '#2F6F5A', mid: '#1F7A5C', inner: '#0C4A38', star: '#16201C', sig: '#0C4A38', edge: 0.12, dust: 0.35, add: false, bg: '#ECEBE3' }
  };
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const mixc = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  // seeded random so the network looks the same on every visit
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  /* soft round glow for every point cloud */
  const VERT = `
    attribute float aSize; attribute float aA; attribute vec3 aFrom; attribute float aDelay;
    uniform float uScale, uBuild, uTime, uDrift, uMouseOn, uMouseR; uniform vec2 uMouse;
    varying vec3 vC; varying float vA;
    void main(){
      float b = clamp((uBuild - aDelay) / 0.55, 0.0, 1.0); b = b * b * (3.0 - 2.0 * b);
      vec3 p = mix(aFrom, position, b);
      p += uDrift * vec3(sin(uTime * 0.21 + position.y * 1.7 + aDelay * 9.0), cos(uTime * 0.17 + position.x * 1.3), sin(uTime * 0.13 + position.z)) * 0.35;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vec2 md = mv.xy - uMouse;
      mv.xy += normalize(md + 0.0001) * smoothstep(uMouseR, 0.0, length(md)) * uMouseOn * uMouseR * 0.45;
      gl_Position = projectionMatrix * mv;
      gl_PointSize = max(1.0, aSize * uScale / -mv.z);
      float depth = clamp(1.0 - (-mv.z - 12.5) / 9.0, 0.25, 1.0);
      vC = color; vA = aA * depth * b;
    }`;
  const FRAG = `
    uniform float uAlpha; varying vec3 vC; varying float vA;
    void main(){
      float d = length(gl_PointCoord - 0.5) * 2.0;
      if (d > 1.0) discard;
      float core = smoothstep(0.45, 0.0, d);
      float halo = (1.0 - d) * (1.0 - d) * 0.45;
      gl_FragColor = vec4(vC, (core + halo) * vA * uAlpha);
    }`;

  /* nodes: a real neuron disc, dim body, bright rim, brighter when it fires */
  const FRAG_NODE = `
    uniform float uAlpha; varying vec3 vC; varying float vA;
    void main(){
      float d = length(gl_PointCoord - 0.5) * 2.0;
      if (d > 1.0) discard;
      float body = smoothstep(0.60, 0.54, d) * vA * vA * 0.9;
      float rim  = smoothstep(0.46, 0.54, d) * smoothstep(0.66, 0.58, d) * (0.45 + 0.55 * vA);
      float halo = pow(1.0 - d, 3.0) * 0.30 * vA;
      gl_FragColor = vec4(vC, (body + rim + halo) * uAlpha);
    }`;

  LS.initHero = function (opts) {
    opts = opts || {};
    const box = document.getElementById('hero3dBox');
    const canvas = document.getElementById('heroThreeCanvas');
    if (!box || !canvas || !window.THREE) return;
    const THREE = window.THREE;
    const lite = !!opts.lite, reduced = !!opts.reduced;
    const paused = opts.paused || (() => false);
    seed = 7;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 16);
    const rig = new THREE.Group();      // placement + pointer tilt
    const net = new THREE.Group();      // spins around the data-flow axis
    const logo = new THREE.Group();     // faces the camera
    scene.add(rig); rig.add(net); rig.add(logo);
    const dustG = new THREE.Group(); scene.add(dustG);

    const shared = { uScale: { value: 1 }, uBuild: { value: reduced ? 2 : 0 }, uTime: { value: 0 } };
    const mouse = { uMouse: { value: new THREE.Vector2() }, uMouseOn: { value: 0 }, uMouseR: { value: 1.5 } };
    const disposables = [];
    function cloud(n, add, opt) {
      opt = opt || {};
      const g = new THREE.BufferGeometry();
      const pos = new Float32Array(n * 3), from = new Float32Array(n * 3), col = new Float32Array(n * 3);
      const size = new Float32Array(n), a = new Float32Array(n), delay = new Float32Array(n);
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('aFrom', new THREE.BufferAttribute(from, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
      g.setAttribute('aA', new THREE.BufferAttribute(a, 1));
      g.setAttribute('aDelay', new THREE.BufferAttribute(delay, 1));
      const m = new THREE.ShaderMaterial({
        uniforms: { uScale: opt.scale || shared.uScale, uBuild: shared.uBuild, uTime: shared.uTime, uAlpha: { value: 1 }, uDrift: { value: opt.drift || 0 }, uMouse: mouse.uMouse, uMouseOn: mouse.uMouseOn, uMouseR: mouse.uMouseR },
        vertexShader: VERT, fragmentShader: opt.frag || FRAG, vertexColors: true, transparent: true, depthWrite: false
      });
      const p = new THREE.Points(g, m); p.frustumCulled = false; add.add(p);
      disposables.push(g, m);
      return { g, m, p, pos, from, col, size, a, delay, n };
    }
    const scatter = (arr, i, r) => { // start positions for the build-in
      const u = rnd() * Math.PI * 2, v = Math.acos(2 * rnd() - 1), rr = r * (0.6 + rnd() * 0.6);
      arr[i * 3] = rr * Math.sin(v) * Math.cos(u); arr[i * 3 + 1] = rr * Math.sin(v) * Math.sin(u) * 0.6; arr[i * 3 + 2] = rr * Math.cos(v) * 0.6;
    };

    /* ---- network layout: an hourglass, symmetric about the latent bottleneck ---- */
    const GAP = 0.6;
    const XS = lite ? [-5.0, -3.4, -1.95, 0, 1.95, 3.4, 5.0] : [-5.2, -3.6, -2.05, 0, 2.05, 3.6, 5.2];
    const NS = lite ? [6, 5, 3, 1, 3, 5, 6] : [8, 6, 4, 1, 4, 6, 8];
    const LAYERS = NS.map((n, i) => ({ x: XS[i], n, r: ((n - 1) / 2) * GAP + 0.2 }));
    const CENTER = 3;
    const nodes = [];       // {x,y,z,layer}
    const layerStart = [];
    LAYERS.forEach((L, li) => {
      layerStart.push(nodes.length);
      for (let k = 0; k < L.n; k++) {
        const jz = (rnd() - 0.5) * 0.9; // slight depth so the tilt reads as 3D
        nodes.push({ x: L.x, y: (k - (L.n - 1) / 2) * GAP, z: L.n === 1 ? 0 : jz, layer: li });
      }
    });
    // edges: every node to every node of the next layer
    const edges = [], outEdges = nodes.map(() => []);
    for (let li = 0; li < LAYERS.length - 1; li++) {
      for (let i = 0; i < LAYERS[li].n; i++) for (let j = 0; j < LAYERS[li + 1].n; j++) {
        const a = layerStart[li] + i, b = layerStart[li + 1] + j;
        outEdges[a].push(edges.length); edges.push([a, b]);
      }
    }
    const tierOf = (li) => Math.abs(li - CENTER) / CENTER; // 1 at the outside, 0 at the bottleneck

    /* edges: a cloud of tiny points sampled along each edge reads finer than GL lines */
    const PER_EDGE = lite ? 3 : 5;
    const nodeCount = nodes.filter((n) => n.layer !== CENTER).length;
    const E = cloud(edges.length * PER_EDGE, net);
    const N = cloud(nodeCount, net, { frag: FRAG_NODE });
    const nodeIdx = new Int32Array(nodes.length).fill(-1);
    {
      let k = 0;
      nodes.forEach((nd, i) => {
        if (nd.layer === CENTER) return;
        nodeIdx[i] = k;
        N.pos[k * 3] = nd.x; N.pos[k * 3 + 1] = nd.y; N.pos[k * 3 + 2] = nd.z;
        scatter(N.from, k, 9);
        N.size[k] = 0.36; N.delay[k] = 0.1 + tierOf(nd.layer) * 0.35 + rnd() * 0.2;
        k++;
      });
      let e = 0;
      edges.forEach(([a, b]) => {
        const A = nodes[a], B = nodes[b];
        for (let s = 0; s < PER_EDGE; s++, e++) {
          const t = (s + 0.5) / PER_EDGE;
          E.pos[e * 3] = A.x + (B.x - A.x) * t; E.pos[e * 3 + 1] = A.y + (B.y - A.y) * t; E.pos[e * 3 + 2] = A.z + (B.z - A.z) * t;
          E.from[e * 3] = E.pos[e * 3] * 2.2; E.from[e * 3 + 1] = E.pos[e * 3 + 1] * 2.2; E.from[e * 3 + 2] = E.pos[e * 3 + 2] * 2.2;
          E.size[e] = 0.035; E.delay[e] = 0.55 + rnd() * 0.5;
        }
      });
    }
    // hairline wires under the edge particles so the layers read as a network
    const wireG = new THREE.BufferGeometry();
    const wirePos = new Float32Array(edges.length * 6), wireCol = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], i) => {
      const A = nodes[a], B = nodes[b];
      wirePos.set([A.x, A.y, A.z, B.x, B.y, B.z], i * 6);
    });
    wireG.setAttribute('position', new THREE.BufferAttribute(wirePos, 3));
    wireG.setAttribute('color', new THREE.BufferAttribute(wireCol, 3));
    const wireM = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false });
    const wires = new THREE.LineSegments(wireG, wireM); wires.frustumCulled = false; net.add(wires);
    disposables.push(wireG, wireM);
    const nodeAct = new Float32Array(nodes.length);
    const wI = edges.map(() => { const w = rnd(); return 0.18 + 0.82 * Math.pow(w, 2.2); }); // |weight| per connection

    /* signals: particles that walk edge to edge from input to output */
    const NSIG = lite ? 36 : 80, TRAIL = 4;
    const S = cloud(NSIG * TRAIL, net);
    const sig = [];
    function spawn(s, fresh) {
      const start = layerStart[0] + Math.floor(rnd() * LAYERS[0].n);
      const list = outEdges[start];
      s.e = list[Math.floor(rnd() * list.length)];
      s.p = fresh ? rnd() : 0;
      s.v = 0.55 + rnd() * 0.5;
      s.wait = fresh ? rnd() * 4 : rnd() * 1.2;
    }
    for (let i = 0; i < NSIG; i++) {
      const s = {}; spawn(s, true);
      // spread the initial population over the whole network
      let hops = Math.floor(rnd() * (LAYERS.length - 1));
      while (hops-- > 0) { const b = edges[s.e][1]; const l = outEdges[b]; if (!l.length) break; s.e = l[Math.floor(rnd() * l.length)]; }
      sig.push(s);
      for (let k = 0; k < TRAIL; k++) { const j = i * TRAIL + k; S.size[j] = 0.11 * (1 - k * 0.2); S.delay[j] = 1.1; }
    }

    /* ---- the LATENTSPACE mark, in particles: 4-point star, tilted orbit, moon ---- */
    const LOGO_K = 0.056; // svg unit -> world
    const bez = (p0, p1, p2, p3, t) => {
      const u = 1 - t;
      return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
              u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
    };
    // the four cubic segments of the star path, centred on (20,20)
    const SEG = [
      [[20, 3], [21.2, 15], [25, 18.8], [37, 20]], [[37, 20], [25, 21.2], [21.2, 25], [20, 37]],
      [[20, 37], [18.8, 25], [15, 21.2], [3, 20]], [[3, 20], [15, 18.8], [18.8, 15], [20, 3]]
    ];
    const STAR_OUT = lite ? 220 : 360, STAR_FILL = lite ? 420 : 820, ORBIT = lite ? 110 : 180;
    const LG = cloud(STAR_OUT + STAR_FILL + ORBIT, logo);
    const logoKind = new Uint8Array(LG.n); // 0 outline, 1 fill, 2 orbit
    const ORX = 17 * LOGO_K, ORY = 6.2 * LOGO_K, OROT = -22 * Math.PI / 180;
    const orbitPt = (a) => {
      const ex = Math.cos(a) * ORX, ey = Math.sin(a) * ORY;
      return [ex * Math.cos(OROT) - ey * Math.sin(OROT), ex * Math.sin(OROT) + ey * Math.cos(OROT)];
    };
    {
      let i = 0;
      const outline = [];
      for (let k = 0; k < STAR_OUT; k++) {
        const segI = Math.floor((k / STAR_OUT) * 4), t = (k / STAR_OUT) * 4 - segI;
        const q = bez(...SEG[segI], t);
        const x = (q[0] - 20) * LOGO_K, y = -(q[1] - 20) * LOGO_K;
        outline.push([x, y]);
        LG.pos[i * 3] = x; LG.pos[i * 3 + 1] = y; LG.pos[i * 3 + 2] = 0;
        LG.size[i] = 0.05; logoKind[i] = 0; i++;
      }
      for (let k = 0; k < STAR_FILL; k++) {
        // fill: points along rays to the outline, kept clear of the dark centre dot
        const o = outline[Math.floor(rnd() * outline.length)];
        const f = 0.2 + Math.sqrt(rnd()) * 0.78;
        LG.pos[i * 3] = o[0] * f; LG.pos[i * 3 + 1] = o[1] * f; LG.pos[i * 3 + 2] = (rnd() - 0.5) * 0.05;
        LG.size[i] = 0.032 + rnd() * 0.02; logoKind[i] = 1; i++;
      }
      for (let k = 0; k < ORBIT; k++) {
        const q = orbitPt((k / ORBIT) * Math.PI * 2);
        LG.pos[i * 3] = q[0]; LG.pos[i * 3 + 1] = q[1]; LG.pos[i * 3 + 2] = 0;
        LG.size[i] = 0.055; logoKind[i] = 2; i++;
      }
      for (let k = 0; k < LG.n; k++) { scatter(LG.from, k, 7); LG.delay[k] = 0.35 + rnd() * 0.45; }
    }
    // the moon rides the orbit
    const MOON = cloud(1, logo);
    MOON.size[0] = 0.3; MOON.delay[0] = 0.9;

    /* ---- ambient dust ---- */
    const ND = lite ? 260 : 620;
    const dustScale = { value: 1 };
    const D = cloud(ND, dustG, { drift: 1, scale: dustScale });
    for (let i = 0; i < ND; i++) {
      D.pos[i * 3] = (rnd() - 0.5) * 30; D.pos[i * 3 + 1] = (rnd() - 0.5) * 16; D.pos[i * 3 + 2] = -10 + rnd() * 14;
      D.from[i * 3] = D.pos[i * 3]; D.from[i * 3 + 1] = D.pos[i * 3 + 1]; D.from[i * 3 + 2] = D.pos[i * 3 + 2];
      D.size[i] = 0.025 + rnd() * rnd() * 0.07; D.delay[i] = rnd() * 0.6;
    }

    /* ---- theme ---- */
    let P = PALS.dark;
    /* ---- the morph cloud: autoencoder first, then shapes from the labs ---- */
    let morph = null, ae = 1, redraw = null;
    if (LS.createMorph) {
      morph = LS.createMorph({
        THREE, count: lite ? 4500 : 9000, sources: [E.pos, N.pos], reduced,
        uniforms: Object.assign({ uScale: shared.uScale, uTime: shared.uTime }, mouse),
        onJump: () => redraw && redraw(),
      });
      rig.add(morph.points);
      disposables.push(morph);
    }
    function applyTheme() {
      const light = document.documentElement.getAttribute('data-theme') === 'light';
      P = light ? PALS.light : PALS.dark;
      const outer = hex(P.outer), mid = hex(P.mid), inner = hex(P.inner), star = hex(P.star), sg = hex(P.sig);
      const tierCol = (t) => (t > 0.5 ? mixc(mid, outer, (t - 0.5) * 2) : mixc(inner, mid, t * 2));
      nodes.forEach((nd, i) => {
        const k = nodeIdx[i]; if (k < 0) return;
        const c = tierCol(tierOf(nd.layer)); N.col.set(c, k * 3);
      });
      let e = 0;
      edges.forEach(([a, b], ei) => {
        const ta = tierOf(nodes[a].layer), tb = tierOf(nodes[b].layer);
        for (let s = 0; s < PER_EDGE; s++, e++) {
          const t = (s + 0.5) / PER_EDGE;
          E.col.set(tierCol(ta + (tb - ta) * t), e * 3);
          E.a[e] = P.edge * wI[ei];
        }
      });
      const bg = hex(P.bg);
      edges.forEach(([a, b], i) => {
        const ca = tierCol(tierOf(nodes[a].layer)), cb = tierCol(tierOf(nodes[b].layer)), w = wI[i];
        wireCol.set(P.add ? ca.map((v) => v * w) : mixc(bg, ca, w), i * 6);
        wireCol.set(P.add ? cb.map((v) => v * w) : mixc(bg, cb, w), i * 6 + 3);
      });
      wireG.attributes.color.needsUpdate = true;
      wireM.blending = P.add ? THREE.AdditiveBlending : THREE.NormalBlending; wireM.needsUpdate = true;
      for (let i = 0; i < S.n; i++) S.col.set(sg, i * 3);
      for (let i = 0; i < LG.n; i++) {
        LG.col.set(logoKind[i] === 2 ? inner : star, i * 3);
        LG.a[i] = logoKind[i] === 0 ? 0.95 : logoKind[i] === 1 ? 0.55 : 0.7;
      }
      MOON.col.set(inner, 0); MOON.a[0] = 1;
      for (let i = 0; i < ND; i++) { D.col.set(rnd() < 0.7 ? mid : inner, i * 3); D.a[i] = P.dust * (0.25 + rnd() * 0.75); }
      for (const c of [E, N, S, LG, MOON, D]) {
        c.g.attributes.color.needsUpdate = true; c.g.attributes.aA.needsUpdate = true;
        c.m.blending = P.add ? THREE.AdditiveBlending : THREE.NormalBlending; c.m.needsUpdate = true;
      }
      LG.m.uniforms.uAlpha.value = light ? 0.95 : 1;
      if (morph) morph.theme(P);
      if (redraw) redraw();
    }
    for (const c of [E, N, S, LG, MOON, D]) { c.g.attributes.position.needsUpdate = true; }
    applyTheme();
    const mo = new MutationObserver(applyTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    /* ---- labels that follow the network: x, z, x̂ ---- */
    const labels = [['in', LAYERS[0].x, -LAYERS[0].r - 0.55], ['z', 0, -1.05], ['out', LAYERS[LAYERS.length - 1].x, -LAYERS[0].r - 0.55]]
      .map(([k, x, y]) => ({ el: box.querySelector(`[data-lbl="${k}"]`), v: new THREE.Vector3(x, y, 0) }))
      .filter((l) => l.el);

    /* ---- sizing: right half on desktop, under the copy on mobile ---- */
    let W = 0, Hh = 0, wide = true, baseScale = 1, dpr = 1;
    const SPAN = 12.6; // network width incl. node glow
    function resize() {
      const r = box.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); Hh = Math.max(1, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, Hh, false);
      camera.aspect = W / Hh;
      wide = W > 900;
      const fov = camera.fov * Math.PI / 180, visH = 2 * Math.tan(fov / 2) * camera.position.z, visW = visH * camera.aspect;
      baseScale = wide ? Math.min(0.95, (visW * 0.44) / SPAN) : Math.min(0.9, (visW * 0.96) / SPAN);
      rig.scale.setScalar(baseScale);
      rig.position.set(wide ? visW * 0.215 : 0, wide ? 0.05 : -visH * (W < 760 ? 0.23 : 0.27), 0);
      shared.uScale.value = (Hh * dpr) / (2 * Math.tan(fov / 2)) * baseScale;
      dustScale.value = (Hh * dpr) / (2 * Math.tan(fov / 2));
      mouse.uMouseR.value = Math.max(0.9, 1.7 * baseScale);
      if (morph) morph.points.scale.setScalar(wide ? 1 : 1.25);
      camera.updateProjectionMatrix();
      if (redraw) redraw();
    }
    resize();
    const ro = new ResizeObserver(resize); ro.observe(box);

    /* ---- interaction ---- */
    let px = 0, py = 0, pxT = 0, pyT = 0, hot = 0, hotT = 0, over = 0, nx = 0, ny = 0, scroll = 0, last = performance.now(), t0 = last, visible = true;
    const hero = box.closest('.hero') || box;
    function onMove(e) {
      const r = box.getBoundingClientRect();
      const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
      pxT = (u - 0.5) * 2; pyT = (v - 0.5) * 2;
      hotT = wide ? (u > 0.45 ? 1 : 0) : 0;
      nx = u * 2 - 1; ny = 1 - v * 2; over = 1;
    }
    function onLeave() { pxT = pyT = 0; hotT = 0; over = 0; }
    function onScroll() { const h = hero.offsetHeight || 1; scroll = Math.min(1, Math.max(0, window.scrollY / (h * 0.8))); }
    if (!LS.touch) { hero.addEventListener('pointermove', onMove); hero.addEventListener('pointerleave', onLeave); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0 });
    io.observe(box);

    /* ---- per-frame CPU work: ~80 signals and ~60 node glows ---- */
    const tmp = new THREE.Vector3();
    let pulse = 0;
    function stepSignals(dt, speed) {
      for (let i = 0; i < NSIG; i++) {
        const s = sig[i];
        if (s.wait > 0) { s.wait -= dt; for (let k = 0; k < TRAIL; k++) S.a[i * TRAIL + k] = 0; continue; }
        s.p += dt * s.v * speed;
        if (s.p >= 1) {
          const b = edges[s.e][1];
          nodeAct[b] = 1;
          if (nodes[b].layer === CENTER) pulse = Math.min(1, pulse + 0.22);
          const l = outEdges[b];
          if (!l.length) { spawn(s, false); continue; }
          s.e = l[Math.floor(rnd() * l.length)]; s.p -= 1;
        }
        const [a, b] = edges[s.e], A = nodes[a], B = nodes[b];
        for (let k = 0; k < TRAIL; k++) {
          const t = Math.max(0, s.p - k * 0.045), j = i * TRAIL + k;
          S.pos[j * 3] = A.x + (B.x - A.x) * t; S.pos[j * 3 + 1] = A.y + (B.y - A.y) * t; S.pos[j * 3 + 2] = A.z + (B.z - A.z) * t;
          S.from[j * 3] = S.pos[j * 3]; S.from[j * 3 + 1] = S.pos[j * 3 + 1]; S.from[j * 3 + 2] = S.pos[j * 3 + 2];
          const fade = (A.layer === 0 ? Math.min(1, t * 5) : 1) * (B.layer === LAYERS.length - 1 ? Math.min(1, (1 - t) * 5) : 1);
          S.a[j] = (1 - k / TRAIL) * (0.9 - 0.15 * k) * fade;
        }
      }
      S.g.attributes.position.needsUpdate = true; S.g.attributes.aFrom.needsUpdate = true; S.g.attributes.aA.needsUpdate = true;
    }
    function stepNodes(dt, boost) {
      nodes.forEach((nd, i) => {
        const k = nodeIdx[i]; if (k < 0) return;
        nodeAct[i] = Math.max(0, nodeAct[i] - dt * 1.6);
        N.a[k] = Math.min(1, 0.55 + 0.45 * nodeAct[i] + 0.12 * boost);
        N.size[k] = 0.36 + 0.1 * nodeAct[i];
      });
      N.g.attributes.aA.needsUpdate = true; N.g.attributes.aSize.needsUpdate = true;
    }
    function placeMoon(sec) {
      const q = orbitPt(sec * 0.55 - 0.6);
      MOON.pos[0] = q[0]; MOON.pos[1] = q[1]; MOON.pos[2] = 0.02;
      MOON.from[0] = q[0]; MOON.from[1] = q[1]; MOON.from[2] = 0.02;
      MOON.g.attributes.position.needsUpdate = true; MOON.g.attributes.aFrom.needsUpdate = true;
    }
    function placeLabels() {
      if (!wide) { labels.forEach((l) => (l.el.style.opacity = '0')); return; }
      const vis = ss((shared.uBuild.value - 1.1) / 0.6) * (1 - scroll) * ae;
      labels.forEach((l) => {
        tmp.copy(l.v); rig.localToWorld(tmp); tmp.project(camera);
        l.el.style.transform = `translate(${((tmp.x + 1) / 2) * W}px, ${((1 - tmp.y) / 2) * Hh}px) translate(-50%, 0)`;
        l.el.style.opacity = String(vis);
      });
    }

    let raf = 0, alive = true;
    function cleanup() {
      alive = false; cancelAnimationFrame(raf); mo.disconnect(); ro.disconnect(); io.disconnect();
      window.removeEventListener('scroll', onScroll);
      hero.removeEventListener('pointermove', onMove); hero.removeEventListener('pointerleave', onLeave);
      disposables.forEach((d) => d.dispose()); renderer.dispose();
    }

    function pose(sec) {
      net.rotation.y = Math.sin(sec * 0.22) * 0.1;
      rig.rotation.y = -0.2 + px * 0.14;
      rig.rotation.x = 0.1 + py * 0.08;
      logo.rotation.y = 0.2 - px * 0.07; // undo most of the rig turn so the mark reads flat
      dustG.rotation.y = px * 0.04; dustG.position.y = scroll * 1.2;
    }

    function frame(now) {
      if (!alive) return;
      if (!canvas.isConnected) { cleanup(); return; }
      raf = requestAnimationFrame(frame);
      if (!visible || paused()) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const sec = (now - t0) / 1000;
      px += (pxT - px) * Math.min(1, dt * 2.5); py += (pyT - py) * Math.min(1, dt * 2.5);
      hot += (hotT - hot) * Math.min(1, dt * 3);
      shared.uBuild.value = Math.min(2, sec / 1.6);
      shared.uTime.value = sec;
      stepSignals(dt, 0.75 + hot * 0.9);
      stepNodes(dt, hot);
      placeMoon(sec);
      pulse = Math.max(0, pulse - dt * 0.9);
      logo.scale.setScalar(1 + pulse * 0.07 + hot * 0.04);
      if (morph) ae = morph.update(dt, scroll);
      const half = Math.tan(camera.fov * Math.PI / 360) * (camera.position.z + scroll * 3);
      mouse.uMouse.value.set(nx * half * camera.aspect, ny * half);
      mouse.uMouseOn.value += (over - mouse.uMouseOn.value) * Math.min(1, dt * 6);
      LG.m.uniforms.uAlpha.value = ((P.add ? 0.85 : 0.9) + pulse * 0.15) * ae;
      E.m.uniforms.uAlpha.value = (1 + hot * 0.6) * ae;
      N.m.uniforms.uAlpha.value = S.m.uniforms.uAlpha.value = MOON.m.uniforms.uAlpha.value = ae;
      wireM.opacity = Math.min(1, Math.max(0, (shared.uBuild.value - 0.7) / 0.8)) * (P.add ? 0.9 : 0.85) * (1 + hot * 0.35) * ae;
      pose(sec);
      rig.position.z = -scroll * 3;
      placeLabels();
      renderer.render(scene, camera);
    }

    if (reduced) {
      for (let i = 0; i < 6; i++) stepSignals(0.4, 1);
      stepNodes(0, 0); placeMoon(0); pose(0); placeLabels();
      // no loop: redraw once after a caption click, theme change or resize
      redraw = () => {
        if (morph) ae = morph.update(0, 0);
        LG.m.uniforms.uAlpha.value = (P.add ? 0.85 : 0.9) * ae;
        E.m.uniforms.uAlpha.value = N.m.uniforms.uAlpha.value = S.m.uniforms.uAlpha.value = MOON.m.uniforms.uAlpha.value = ae;
        wireM.opacity = (P.add ? 0.9 : 0.85) * ae;
        placeLabels();
        renderer.render(scene, camera);
      };
      redraw();
      return cleanup;
    }
    raf = requestAnimationFrame(frame);
    return cleanup;
  };
})();
