/* LATENTSPACE — tiny autoencoder, plain JS. 3 → H → 2 → H → 3, tanh hidden, Adam.
   Real training: nothing here is scripted. Used by the autoencoder experiment. */
(function (root) {
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2831853 * r()); }

  /* datasets: points in [-1,1]^3 with a manifold coordinate u in [0,1] for colouring */
  function makeData(kind, n, seed) {
    const r = rng(seed || 7), X = new Float32Array(n * 3), U = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const u = r(), v = r();
      let x, y, z;
      if (kind === 'scurve') {
        const t = 3 * Math.PI * (u - 0.5);
        x = Math.sin(t); y = (v - 0.5) * 2; z = Math.sign(t) * (Math.cos(t) - 1) + 1;
        x *= 0.95; z = (z - 1) * 0.95;
      } else { /* swiss roll, ~1.1 turns */
        const t = 1.25 * Math.PI + u * 2.2 * Math.PI;
        x = t * Math.cos(t); z = t * Math.sin(t); y = (v - 0.5) * 2 * 6;
        x /= 10.5; z /= 10.5; y /= 6;
      }
      X[i * 3] = x + gauss(r) * 0.012; X[i * 3 + 1] = y * 0.9 + gauss(r) * 0.012; X[i * 3 + 2] = z + gauss(r) * 0.012;
      U[i] = u;
    }
    return { X, U, n };
  }

  function AE(H, seed) {
    const r = rng(seed || 3);
    this.H = H;
    const sizes = [[3, H], [H, 2], [2, H], [H, 3]];
    this.W = sizes.map(([i, o]) => { const w = new Float32Array(i * o), s = Math.sqrt(1 / i); for (let k = 0; k < w.length; k++) w[k] = gauss(r) * s; return w; });
    this.B = sizes.map(([, o]) => new Float32Array(o));
    this.sz = sizes;
    this.m = this.W.concat(this.B).map((a) => new Float32Array(a.length));
    this.v = this.W.concat(this.B).map((a) => new Float32Array(a.length));
    this.t = 0; this.loss = 1;
    this.h1 = new Float32Array(H); this.z = new Float32Array(2); this.h2 = new Float32Array(H); this.y = new Float32Array(3);
  }
  function layer(W, B, i, o, x, out, act) {
    for (let j = 0; j < o; j++) { let s = B[j]; for (let k = 0; k < i; k++) s += W[j * i + k] * x[k]; out[j] = act ? Math.tanh(s) : s; }
  }
  AE.prototype.encode = function (x, out) {
    layer(this.W[0], this.B[0], 3, this.H, x, this.h1, true);
    layer(this.W[1], this.B[1], this.H, 2, this.h1, out || this.z, false);
    return out || this.z;
  };
  AE.prototype.decode = function (z, out) {
    layer(this.W[2], this.B[2], 2, this.H, z, this.h2, true);
    layer(this.W[3], this.B[3], this.H, 3, this.h2, out || this.y, false);
    return out || this.y;
  };
  /* one Adam step on a minibatch; returns mean squared error */
  AE.prototype.step = function (data, bs, lr) {
    const H = this.H, W = this.W, G = this.W.concat(this.B).map((a) => new Float32Array(a.length));
    let L = 0;
    const x = new Float32Array(3), z = new Float32Array(2), y = new Float32Array(3);
    const d3 = new Float32Array(3), dh2 = new Float32Array(H), d2 = new Float32Array(2), dh1 = new Float32Array(H);
    for (let b = 0; b < bs; b++) {
      const idx = (Math.random() * data.n) | 0;
      x[0] = data.X[idx * 3]; x[1] = data.X[idx * 3 + 1]; x[2] = data.X[idx * 3 + 2];
      this.encode(x, z); this.decode(z, y);
      for (let k = 0; k < 3; k++) { d3[k] = 2 * (y[k] - x[k]) / bs; L += (y[k] - x[k]) * (y[k] - x[k]) / 3; }
      /* layer 4: H -> 3 */
      dh2.fill(0);
      for (let o = 0; o < 3; o++) { G[7][o] += d3[o]; for (let k = 0; k < H; k++) { G[3][o * H + k] += d3[o] * this.h2[k]; dh2[k] += d3[o] * W[3][o * H + k]; } }
      for (let k = 0; k < H; k++) dh2[k] *= 1 - this.h2[k] * this.h2[k];
      /* layer 3: 2 -> H */
      d2.fill(0);
      for (let o = 0; o < H; o++) { G[6][o] += dh2[o]; for (let k = 0; k < 2; k++) { G[2][o * 2 + k] += dh2[o] * z[k]; d2[k] += dh2[o] * W[2][o * 2 + k]; } }
      /* layer 2: H -> 2 */
      dh1.fill(0);
      for (let o = 0; o < 2; o++) { G[5][o] += d2[o]; for (let k = 0; k < H; k++) { G[1][o * H + k] += d2[o] * this.h1[k]; dh1[k] += d2[o] * W[1][o * H + k]; } }
      for (let k = 0; k < H; k++) dh1[k] *= 1 - this.h1[k] * this.h1[k];
      /* layer 1: 3 -> H */
      for (let o = 0; o < H; o++) { G[4][o] += dh1[o]; for (let k = 0; k < 3; k++) G[0][o * 3 + k] += dh1[o] * x[k]; }
    }
    this.t++;
    const P = this.W.concat(this.B), b1 = 0.9, b2 = 0.999, c1 = 1 - Math.pow(b1, this.t), c2 = 1 - Math.pow(b2, this.t);
    for (let p = 0; p < P.length; p++) {
      const a = P[p], g = G[p], m = this.m[p], v = this.v[p];
      for (let k = 0; k < a.length; k++) {
        m[k] = b1 * m[k] + (1 - b1) * g[k]; v[k] = b2 * v[k] + (1 - b2) * g[k] * g[k];
        a[k] -= lr * (m[k] / c1) / (Math.sqrt(v[k] / c2) + 1e-8);
      }
    }
    L /= bs;
    this.loss = this.t === 1 ? L : this.loss * 0.97 + L * 0.03;
    return L;
  };
  AE.prototype.evalLoss = function (data) {
    const x = new Float32Array(3), z = new Float32Array(2), y = new Float32Array(3); let L = 0;
    for (let i = 0; i < data.n; i++) {
      x[0] = data.X[i * 3]; x[1] = data.X[i * 3 + 1]; x[2] = data.X[i * 3 + 2];
      this.encode(x, z); this.decode(z, y);
      for (let k = 0; k < 3; k++) L += (y[k] - x[k]) * (y[k] - x[k]) / 3;
    }
    return L / data.n;
  };

  const api = { AE, makeData };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.LS = root.LS || {}; root.LS.AE = api; }
})(typeof window !== 'undefined' ? window : globalThis);
