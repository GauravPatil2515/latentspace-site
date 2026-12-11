# Bioluminescent ASCII Jellyfish (`jellyfish.js`)

3,400 animated ASCII characters driven by coupled sine waves and radial bell contraction.

## Bell & Tentacle Kinematics

The bell pulses with an asymmetric contraction wave (fast squeeze, slow glide), while trailing tentacles propagate a phase-delayed sine wave downward along each strand:

```js
const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 2.1), 1.6);
const radius = baseR * (0.78 + 0.22 * pulse);
const tentacleX = anchorX + Math.sin(y * 0.14 - t * 3.2 + strandPhase) * (6 + y * 0.12);
```

No sprites, no video textures — every pixel is a live luminance-mapped ASCII glyph.
