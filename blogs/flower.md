# Living Lilies — 168,400 Vertices

> **IG Keyword:** `FLOWER` · **Format:** `1080×1920 · 30 FPS · 12s`

## Overview
Zero `.glb` or `.obj` 3D models were imported. Every stem, petal, and stamen is generated procedurally from parametric curvature equations and rendered as a 168,400-vertex point cloud.

## Mathematical Model
Each petal spine integrates curvature along $u \in [0, 1]$:

$$\Delta r = \sin\varphi \,\frac{L}{N} \qquad \Delta z = \cos\varphi \,\frac{L}{N}$$

$$w(u) = W \sin\!\left(\pi u^{0.78}\right)^{0.72}$$

<dl class="legend">
<div><dt>$r, z$</dt><dd>radial and vertical position</dd></div>
<div><dt>$\varphi$</dt><dd>spine angle</dd></div>
<div><dt>$L, N$</dt><dd>petal length, step count</dd></div>
<div><dt>$W$</dt><dd>maximum width</dd></div>
</dl>

## Reel Production Notes
- Rendered deterministically at 30 FPS via Playwright + FFmpeg (`libx264` CRF 17).
- Uses an ASCII-to-WebGL scanline wipe between Beat 01 and Beat 02.
