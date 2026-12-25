// Illustrative differentiable objective. Each term is [amplitude, x, z, x variance factor, z variance factor].
export const offset = 4;
export const X = 3.65, Z = 3.25;
const terms = [
  [3.82, -2.57, -.465, 1.14, 1.36],
  [4.36, 2.23, -1.46, 1.68, 1.46],
  [-1.47, 1.68, .69, 1.34, 1.38],
  [.55, -.15, -1.45, 3.35, 2.2],
  [.87, -1.24, 2.65, 1.9, 1.51],
  [.54, -.41, .92, 1.04, .69],
  [-.53, 3.24, 2.96, 1.97, 1.18],
  [-3.45, -1.83, -3.9, 6.7, 2.33],
  [-1.35, -3.9, -2.9, 2.3, 1.8],
  [.5, 3.9, 1.55, 1.37, 2.2],
  [-.24, -2.68, 3.25, .63, .25]
];
const penalty = .009;
export function loss(x,z) {
  let y = offset + penalty*(x*x+z*z);
  for (const [a,b,c,u,v] of terms)
    y += a*Math.exp(-((x-b)**2/u+(z-c)**2/v));
  return y;
}
export function gradient(x,z) {
  let dx = 2*penalty*x, dz = 2*penalty*z;
  for (const [a,b,c,u,v] of terms) {
    const slope = -2*a*Math.exp(-((x-b)**2/u+(z-c)**2/v));
    dx += slope*(x-b)/u;
    dz += slope*(z-c)/v;
  }
  return [dx,dz];
}

export function descent(rate, x = -2.1, z = -.29) {
  const steps = [];
  for (let i=0; i<=160 && Math.abs(x)<=X && Math.abs(z)<=Z; i++) {
    steps.push({x, z, y: loss(x,z)});
    const [dx,dz] = gradient(x,z);
    if (Math.hypot(dx,dz)<.001) break;
    x -= rate*dx;
    z -= rate*dz;
  }
  return steps;
}

// Round the front corner of the sampled domain without changing the objective.
export function domain(x,z) {
  const t = Math.max(0,x/X+z/Z-1.52);
  return [x-X*t*t/1.92,z-Z*t*t/1.92];
}
