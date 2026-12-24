# Living Lilies — 168,400 Vertices

> **IG Keyword:** `FLOWER` · **Format:** `1080×1920 · 30 FPS · 12s`

## Overview
Zero `.glb` or `.obj` 3D models were imported. Every stem, petal, and stamen is generated procedurally from parametric curvature equations and rendered as a 168,400-vertex point cloud.

## Mathematical Model
Each petal spine integrates curvature along `u ∈ [0, 1]`:
- `r += sin(φ) · L / N`
- `z += cos(φ) · L / N`
- Width envelope: `W · sin(π · u^0.78)^0.72`

## Reel Production Notes
- Rendered deterministically at 30 FPS via Playwright + FFmpeg (`libx264` CRF 17).
- Uses an ASCII-to-WebGL scanline wipe between Beat 01 and Beat 02.
