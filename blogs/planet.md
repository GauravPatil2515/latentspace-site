# 5,400 ASCII Characters Morphing Across the Cosmos (`planet.js`)

Zero 3D engine. Zero textures. Pure orbital kinematics and depth-sorted ASCII glyphs running at 60 FPS.

## How It Works

Each particle sits on a parametric manifold (a ringed gas giant, spiral galaxy arms, a gravitational lensing accretion disk, or a pulsar torus) and blends smoothly between target states using cubic easing.

```js
// Project 3D orbital point (x, y, z) to terminal character density
const invZ = fov / (fov + zRot);
const sx = Math.floor(cx + xRot * invZ);
const sy = Math.floor(cy + yRot * invZ * 0.55);
const glyph = RAMP[Math.min(RAMP.length - 1, Math.floor(lum * RAMP.length))];
```

## Watch & Explore

- **Instagram Reel:** `https://www.instagram.com/laatentspace/reel/DgvURmsRR0t/`
- **Audio:** `ACIDO III (Over Slowed)`
