// A rigid change of basis chosen for the initial view. No class labels enter the projection.
const basis = [
  [0.85044, 0.32057, 0.41713],
  [0.42282, -0.88829, -0.17937],
  [.31303, .32891, -.89097]
];

export async function dataset(signal) {
  async function read(file, Type) {
    const r = await fetch('data/embeddings/' + file + '.bin', { signal });
    if (!r.ok) throw new Error(file);
    return new Type(await r.arrayBuffer());
  }
  const [xyz, flat, labels, ids] = await Promise.all([
    read('mnist-3d', Float32Array), read('mnist-2d', Float32Array),
    read('labels', Uint8Array), read('ids', Uint16Array)
  ]);
  if (!labels.length || xyz.length !== labels.length * 3 ||
      flat.length !== labels.length * 2 || ids.length !== labels.length) throw new Error('Incomplete projections');
  for (let i = 0; i < xyz.length; i += 3) {
    const x = xyz[i], y = xyz[i+1], z = xyz[i+2];
    for (let j = 0; j < 3; j++) {
      const b = basis[j];
      xyz[i+j] = x*b[0] + y*b[1] + z*b[2];
    }
  }
  for (const a of [xyz, flat]) {
    const stride = a === xyz ? 3 : 2;
    for (let j = 0; j < stride; j++) {
      let lo = Infinity, hi = -Infinity;
      for (let k = j; k < a.length; k += stride) {
        lo = Math.min(lo, a[k]);
        hi = Math.max(hi, a[k]);
      }
      for (let k = j; k < a.length; k += stride) a[k] -= (lo + hi) / 2;
    }
  }
  return { xyz, flat, labels, ids };
}

// Both renderers and hit testing share a single orthographic camera transform.
// Only update this buffer on camera changes. The last axis stores signed depth.
export function camera({ xyz, flat, labels }) {
  const positions = new Float32Array(xyz.length);
  const next = new Int32Array(labels.length);
  const cell = 16;
  let bins, cols, rows;
  function project({ yaw, pitch, mix, zoom }, w, h, count) {
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch);
    const portrait = w / h < 1.05;
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (let j = 0; j < count; j++) {
      const i = j * 3;
      const x = xyz[i], y = xyz[i+1], z = xyz[i+2];
      const depth = z*a - x*b;
      const u = (x*a + z*b)*(1-mix) + flat[2*j]*mix;
      const v = (y*c - depth*d)*(1-mix) + flat[2*j+1]*mix;
      positions[i] = portrait ? -v : u;
      positions[i+1] = portrait ? u : v;
      positions[i+2] = (depth*c + y*d)*(1-mix);
      left = Math.min(left, positions[i]);
      right = Math.max(right, positions[i]);
      top = Math.min(top, positions[i+1]);
      bottom = Math.max(bottom, positions[i+1]);
    }
    const scale = zoom * Math.min(w*.88 / (right-left), h*.915 / (bottom-top));
    const cx = (left+right)/2, cy = (bottom+top)/2;
    cols = Math.ceil(w/cell);
    rows = Math.ceil(h/cell);
    if (bins?.length !== cols * rows) bins = new Int32Array(cols*rows);
    bins.fill(-1);
    for (let j = 0; j < count; j++) {
      const i = j*3;
      const x = positions[i] = (positions[i]-cx)*scale + w/2;
      const y = positions[i+1] = (positions[i+1]-cy)*scale + h/2;
      if (x < 0 || x >= w || y < 0 || y >= h) continue;
      const k = Math.floor(y/cell)*cols + Math.floor(x/cell);
      next[j] = bins[k];
      bins[k] = j;
    }
  }
  function pick(x, y, radius) {
    let best = -1, dist = radius*radius;
    for (let row = Math.max(0, Math.floor((y-radius)/cell)); row <= Math.min(rows-1, (y+radius)/cell); row++) {
      for (let col = Math.max(0, Math.floor((x-radius)/cell)); col <= Math.min(cols-1, (x+radius)/cell); col++) {
        for (let j = bins[row*cols+col]; j >= 0; j = next[j]) {
          const r = (positions[j*3]-x)**2 + (positions[j*3+1]-y)**2;
          if (r < dist) { dist = r; best = j; }
        }
      }
    }
    return best;
  }
  return { positions, project, pick };
}
