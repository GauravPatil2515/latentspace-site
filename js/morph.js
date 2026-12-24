/* Home hero: particles that morph from the autoencoder into shapes from the labs.
   hero3d.js owns the renderer and frame loop; this owns the morph cloud and its caption. */
(function () {
  const LS = (window.LS = window.LS || {});
  const HOLD = 5.5, FIRST_HOLD = 6.5, MORPH = 2.2;
  const TAU = Math.PI * 2;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ss = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

  const VERT = `
    attribute vec3 aFrom; attribute vec4 aRnd; attribute vec2 aTone;
    uniform float uMorph, uTime, uScale, uScroll, uMouseOn, uMouseR; uniform vec2 uMouse;
    uniform vec3 uC0, uC1, uC2; varying vec3 vC; varying float vA;
    vec3 tone(float t) { return t < 0.5 ? uC0 : (t < 1.5 ? uC1 : uC2); }
    void main() {
      float b = clamp((uMorph - aRnd.x * 0.4) / 0.6, 0.0, 1.0); b = b * b * (3.0 - 2.0 * b);
      vec3 p = mix(aFrom, position, b);
      float arc = sin(b * 3.14159);
      p += normalize(aRnd.yzw - 0.5 + 0.001) * arc * (0.3 + aRnd.y * 1.1);
      p += 0.025 * vec3(sin(uTime * (0.6 + aRnd.z) + aRnd.w * 6.28), cos(uTime * (0.5 + aRnd.w) + aRnd.y * 6.28), 0.0);
      p *= 1.0 + uScroll * (0.5 + aRnd.x * 1.8);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vec2 d = mv.xy - uMouse; float f = smoothstep(uMouseR, 0.0, length(d)) * uMouseOn;
      mv.xy += normalize(d + 0.0001) * f * uMouseR * 0.45;
      gl_Position = projectionMatrix * mv;
      gl_PointSize = max(1.0, (0.038 + 0.05 * aRnd.w * aRnd.w) * uScale / -mv.z);
      vC = mix(tone(aTone.x), tone(aTone.y), b);
      vA = (0.45 + 0.5 * aRnd.z) * clamp(1.0 - (-mv.z - 13.0) / 9.0, 0.3, 1.0);
    }`;
  const FRAG = `
    uniform float uAlpha; varying vec3 vC; varying float vA;
    void main() {
      float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard;
      gl_FragColor = vec4(vC, (1.0 - smoothstep(0.35, 1.0, r)) * vA * uAlpha);
    }`;

  /* ---------- shapes: each fills n points into pos (xyz) and tone (0..2) ---------- */
  function neuron(n, pos, tone, rnd) {
    const paths = [];
    const curve = (a, b, bend, w0, w1, t, weight) => paths.push({ a, b, bend, w0, w1, t, weight });
    const soma = [-1.5, 0, 0];
    for (let i = 0; i < 7; i++) {
      const ang = Math.PI * (0.42 + (i / 6) * 1.16) + (rnd() - 0.5) * 0.2, len = 1.5 + rnd() * 0.7;
      const end = [soma[0] + Math.cos(ang) * len, Math.sin(ang) * len * 1.25, (rnd() - 0.5) * 1.2];
      curve(soma, end, (rnd() - 0.5) * 0.7, 0.16, 0.04, 1, 1);
      for (let k = 0; k < 2; k++) {
        const a2 = ang + (k ? 0.6 : -0.6) + (rnd() - 0.5) * 0.3;
        curve(end, [end[0] + Math.cos(a2) * 0.75, end[1] + Math.sin(a2) * 0.75, end[2]], (rnd() - 0.5) * 0.3, 0.05, 0.02, 0, 0.35);
      }
    }
    curve(soma, [2.3, -0.15, 0], 0.25, 0.09, 0.07, 1, 1.2);
    for (let i = 0; i < 4; i++) {
      const end = [3.45 + rnd() * 0.3, -1.15 + i * 0.7, (rnd() - 0.5) * 0.8];
      curve([2.3, -0.15, 0], end, (rnd() - 0.5) * 0.3, 0.05, 0.03, 1, 0.4);
      curve(end, end, 0, 0.13, 0.13, 2, 0.25);
    }
    const total = paths.reduce((s, p) => s + p.weight, 0);
    let path = 0, acc = paths[0].weight;
    const somaN = Math.floor(n * 0.24), myelinN = Math.floor(n * 0.12);
    for (let i = 0; i < n; i++) {
      if (i < somaN) {
        const u = rnd() * 2 - 1, th = rnd() * TAU, r = 0.62 * Math.pow(rnd(), 0.25), q = Math.sqrt(1 - u * u);
        pos.set([soma[0] + r * q * Math.cos(th), r * q * Math.sin(th), r * u], i * 3);
        tone[i] = r < 0.3 ? 2 : 1; continue;
      }
      if (i < somaN + myelinN) {
        const seg = i % 4, t = 0.2 + seg * 0.2 + rnd() * 0.13, th = rnd() * TAU;
        const x = soma[0] + 3.8 * t, y = -0.15 * t + 0.25 * Math.sin(Math.PI * t);
        pos.set([x, y + Math.cos(th) * 0.2, Math.sin(th) * 0.2], i * 3);
        tone[i] = 0; continue;
      }
      const want = ((i - somaN - myelinN) / (n - somaN - myelinN)) * total;
      while (want > acc && path < paths.length - 1) acc += paths[++path].weight;
      const p = paths[path], t = rnd(), w = (p.w0 + (p.w1 - p.w0) * t) * Math.sqrt(rnd()), th = rnd() * TAU;
      const bend = Math.sin(Math.PI * t) * p.bend;
      pos.set([p.a[0] + (p.b[0] - p.a[0]) * t + Math.cos(th) * w,
        p.a[1] + (p.b[1] - p.a[1]) * t + bend + Math.sin(th) * w,
        p.a[2] + (p.b[2] - p.a[2]) * t + (rnd() - 0.5) * w], i * 3);
      tone[i] = p.t;
    }
  }

  function softmax(n, pos, tone, rnd) {
    const logits = [0.4, 1.3, 2.6, 1.9, 0.9, 0.1], exp = logits.map(Math.exp), z = exp.reduce((a, b) => a + b, 0);
    const probs = exp.map((e) => e / z), top = Math.max(...probs);
    const hs = probs.map((p) => 0.25 + (p / top) * 4), sum = hs.reduce((a, b) => a + b + 0.4, 0);
    const floor = Math.floor(n * 0.07);
    let bar = 0, acc = hs[0] + 0.4;
    for (let i = 0; i < n; i++) {
      if (i < floor) { pos.set([(rnd() - 0.5) * 6.4, -2.25 + (rnd() - 0.5) * 0.04, (rnd() - 0.5) * 0.6], i * 3); tone[i] = 0; continue; }
      const want = ((i - floor) / (n - floor)) * sum;
      while (want > acc && bar < 5) acc += hs[++bar] + 0.4;
      const x0 = -2.95 + bar * 1.05, h = hs[bar], cap = rnd() < 0.14, edge = rnd() < 0.35;
      let x = x0 + rnd() * 0.66, d = (rnd() - 0.5) * 0.6;
      if (edge) { x = x0 + (rnd() < 0.5 ? 0 : 0.66); d = rnd() < 0.5 ? -0.3 : 0.3; }
      pos.set([x, -2.2 + (cap ? h : rnd() * h), d], i * 3);
      tone[i] = probs[bar] === top ? (cap ? 2 : 1) : (cap ? 1 : 0);
    }
  }

  function attention(n, pos, tone, rnd) {
    const K = 7, cell = 0.74, w = [];
    for (let r = 0; r < K; r++) {
      const row = [];
      for (let c = 0; c < K; c++) row.push(Math.exp((c === r ? 2.2 : 0) + (c === r - 1 ? 1.4 : 0) + (c === 1 && r > 3 ? 2 : 0) + (c > r ? -1.5 : 0)));
      const max = Math.max(...row);
      row.forEach((v) => w.push(0.1 + 0.9 * (v / max)));
    }
    const total = w.reduce((a, b) => a + b, 0);
    let k = 0, acc = w[0];
    for (let i = 0; i < n; i++) {
      const want = (i / n) * total;
      while (want > acc && k < w.length - 1) acc += w[++k];
      const c = k % K, r = Math.floor(k / K), v = w[k], half = cell * 0.4;
      pos.set([(c - (K - 1) / 2) * cell + (rnd() - 0.5) * 2 * half, ((K - 1) / 2 - r) * cell + (rnd() - 0.5) * 2 * half,
        (v - 0.5) * 0.9 * (rnd() < 0.5 ? 1 : rnd())], i * 3);
      tone[i] = v > 0.75 ? 2 : (v > 0.3 ? 1 : 0);
    }
  }

  function flower(n, pos, tone, rnd) {
    const tilt = -0.75, ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let i = 0; i < n; i++) {
      let x, y, z, t;
      const kind = rnd();
      if (kind < 0.86) {
        const inner = rnd() < 0.4, petal = Math.floor(rnd() * 6), a = (petal / 6) * TAU + (inner ? TAU / 12 : 0);
        const u = Math.pow(rnd(), 0.75), edge = rnd() < 0.3, v = edge ? (rnd() < 0.5 ? -1 : 1) : (rnd() < 0.15 ? 0 : rnd() * 2 - 1);
        const len = inner ? 2.2 : 3.05, wid = Math.sin(Math.PI * Math.pow(u, 0.8)) * (inner ? 0.48 : 0.7);
        const rad = 0.18 + u * len, side = v * wid;
        x = Math.cos(a) * rad - Math.sin(a) * side; y = Math.sin(a) * rad + Math.cos(a) * side;
        z = (inner ? 1.6 : 1.1) * u * u * (inner ? 1 : 1 - 0.5 * u) + Math.abs(v) * 0.25 * u + (inner ? 0.15 : 0);
        t = edge || v === 0 ? 2 : (inner ? 1 : 0);
      } else {
        const s = Math.floor(rnd() * 7), a = (s / 7) * TAU, tip = rnd() < 0.4, u = tip ? 1 : rnd();
        x = Math.cos(a) * u * 0.6 + (rnd() - 0.5) * (tip ? 0.18 : 0.04);
        y = Math.sin(a) * u * 0.6 + (rnd() - 0.5) * (tip ? 0.18 : 0.04);
        z = u * 1.7; t = tip ? 2 : 1;
      }
      pos.set([x, y * ct - z * st, y * st + z * ct - 0.4], i * 3);
      tone[i] = t;
    }
  }

  function planet(n, pos, tone, rnd) {
    const R = 2.35, ringN = Math.floor(n * 0.16);
    for (let i = 0; i < n; i++) {
      if (i < ringN) {
        const a = rnd() * TAU, r = 3.0 + rnd() * 0.45;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        pos.set([x * 0.95 - z * 0.06, x * 0.2 + z * 0.36, z * 0.9], i * 3); tone[i] = 0; continue;
      }
      let x, y, z, v, tries = 0;
      do {
        const u = rnd() * 2 - 1, th = rnd() * TAU, q = Math.sqrt(1 - u * u);
        x = q * Math.cos(th); y = u; z = q * Math.sin(th);
        // warped interfering waves give the labyrinth look of a reaction-diffusion field
        v = Math.sin(9 * x + 3 * Math.sin(5 * y + 2 * z)) + Math.sin(8 * y + 3 * Math.sin(6 * z + x)) * 0.8;
      } while (v < 0.15 && rnd() < 0.93 && ++tries < 12);
      pos.set([x * R, y * R, z * R], i * 3);
      tone[i] = v > 0.9 ? 2 : (v > 0.15 ? 1 : 0);
    }
  }

  const SHAPES = [
    { name: 'Autoencoder', href: '#/archive', cta: 'All labs', live: false },
    { name: 'Neuron', href: '#/lab/neuron', cta: 'Open lab', live: true, make: neuron },
    { name: 'Softmax', href: '#/lab/softmax', cta: 'Open lab', live: true, make: softmax },
    { name: 'Attention', href: '#/lab/transformer', cta: 'Open lab', live: true, make: attention },
    { name: 'Living lily', href: '#/lab/flower', cta: 'Open lab', live: true, make: flower },
    { name: 'Turing planet', href: '#/lab/turing', cta: 'Open lab', live: true, make: planet },
  ];

  /* opts: { THREE, count, uniforms, sources: [Float32Array of autoencoder positions], reduced, onJump } */
  LS.createMorph = function (opts) {
    const { THREE, count: n, uniforms: U, sources, reduced } = opts;
    let seed = 31;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const targets = SHAPES.map((s) => {
      const pos = new Float32Array(n * 3), tone = new Float32Array(n);
      if (s.make) s.make(n, pos, tone, rnd);
      else {
        for (let i = 0; i < n; i++) {
          const src = sources[rnd() < 0.55 ? 0 : 1], j = Math.floor(rnd() * (src.length / 3)) * 3;
          pos.set([src[j], src[j + 1], src[j + 2]], i * 3);
          tone[i] = Math.floor(rnd() * 2);
        }
      }
      // shuffle so neighbouring particles do not travel together
      for (let i = n - 1; i > 0; i--) {
        const k = Math.floor(rnd() * (i + 1));
        for (let c = 0; c < 3; c++) { const t = pos[i * 3 + c]; pos[i * 3 + c] = pos[k * 3 + c]; pos[k * 3 + c] = t; }
        const t = tone[i]; tone[i] = tone[k]; tone[k] = t;
      }
      return { pos, tone };
    });

    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(targets[0].pos), from = new Float32Array(targets[0].pos);
    const rndA = new Float32Array(n * 4), toneA = new Float32Array(n * 2);
    for (let i = 0; i < n * 4; i++) rndA[i] = rnd();
    for (let i = 0; i < n; i++) toneA[i * 2] = toneA[i * 2 + 1] = targets[0].tone[i];
    const attr = (name, arr, size) => geo.setAttribute(name, new THREE.BufferAttribute(arr, size));
    attr('position', pos, 3); attr('aFrom', from, 3); attr('aRnd', rndA, 4); attr('aTone', toneA, 2);

    const mat = new THREE.ShaderMaterial({
      uniforms: Object.assign({
        uMorph: { value: 1 }, uAlpha: { value: 0 }, uScroll: { value: 0 },
        uC0: { value: new THREE.Color() }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() },
      }, U),
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;

    let cur = 0, prev = 0, morph = 1, held = 0, first = true, paused = false;

    const cap = document.getElementById('mcap');
    const segs = cap ? Array.from(cap.querySelectorAll('.mcap__seg')) : [];
    const nameEl = cap && cap.querySelector('.mcap__name'), link = cap && cap.querySelector('.mcap__link');
    const hero = cap && cap.closest('.hero');

    function caption() {
      if (!cap) return;
      const s = SHAPES[cur];
      nameEl.textContent = s.name;
      link.setAttribute('href', s.href);
      link.querySelector('span').textContent = s.cta;
      link.querySelector('.livedot').hidden = !s.live;
      segs.forEach((el, i) => {
        el.setAttribute('aria-current', String(i === cur));
        el.style.setProperty('--p', i < cur ? 1 : 0);
      });
      hero.classList.toggle('is-morphed', cur !== 0);
    }

    function go(k) {
      if (k === cur) return;
      // freeze whatever is on screen now as the new starting state
      const m = morph;
      for (let i = 0; i < n; i++) {
        const b = ss((m - rndA[i * 4] * 0.4) / 0.6);
        for (let c = 0; c < 3; c++) { const j = i * 3 + c; from[j] += (pos[j] - from[j]) * b; }
        toneA[i * 2] = b > 0.5 ? toneA[i * 2 + 1] : toneA[i * 2];
      }
      pos.set(targets[k].pos);
      for (let i = 0; i < n; i++) toneA[i * 2 + 1] = targets[k].tone[i];
      geo.attributes.position.needsUpdate = geo.attributes.aFrom.needsUpdate = geo.attributes.aTone.needsUpdate = true;
      prev = morph < 0.5 ? prev : cur; cur = k; held = 0; first = false;
      morph = reduced ? 1 : 0;
      caption();
    }

    const onClick = (e) => {
      const i = segs.indexOf(e.currentTarget);
      go(i);
      if (opts.onJump) opts.onJump();
    };
    const hold = () => (paused = true), release = () => (paused = false);
    segs.forEach((el) => el.addEventListener('click', onClick));
    if (cap) {
      cap.addEventListener('pointerenter', hold); cap.addEventListener('pointerleave', release);
      cap.addEventListener('focusin', hold); cap.addEventListener('focusout', release);
    }
    caption();

    return {
      points,
      theme(P) {
        mat.uniforms.uC0.value.set(P.outer); mat.uniforms.uC1.value.set(P.mid); mat.uniforms.uC2.value.set(P.inner);
        mat.blending = P.add ? THREE.AdditiveBlending : THREE.NormalBlending; mat.needsUpdate = true;
      },
      /* returns how visible the autoencoder should be, 0..1 */
      update(dt, scroll) {
        if (!reduced) {
          if (morph < 1) morph = Math.min(1, morph + dt / MORPH);
          else if (!paused && scroll < 0.05) {
            held += dt;
            const need = first ? FIRST_HOLD : HOLD;
            if (held >= need) go((cur + 1) % SHAPES.length);
            else if (segs[cur]) segs[cur].style.setProperty('--p', (held / need).toFixed(3));
          }
        }
        let ae = cur === 0 ? (morph >= 1 ? 1 : ss((morph - 0.65) / 0.35)) : (prev === 0 ? 1 - ss(morph / 0.3) : 0);
        ae *= 1 - ss(scroll / 0.3);
        mat.uniforms.uMorph.value = morph;
        mat.uniforms.uScroll.value = scroll;
        mat.uniforms.uAlpha.value = (1 - ae) * (1 - 0.6 * scroll);
        points.visible = ae < 0.999;
        return ae;
      },
      dispose() {
        segs.forEach((el) => el.removeEventListener('click', onClick));
        geo.dispose(); mat.dispose();
      },
    };
  };
})();
