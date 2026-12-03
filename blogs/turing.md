# Turing Bloom — Gray-Scott Reaction-Diffusion

> **IG Keyword:** `TURING` · **Format:** `1080×1920 · 30 FPS · 512² FBO`

## Overview
Two virtual chemicals (`U` and `V`) diffuse and react across a ping-pong framebuffer, self-organizing into coral ridges and glowing `#7CFF9B` growth fronts.

## PDE Equations
- `∂U/∂t = Dᵤ∇²U − UV² + f(1 − U)`
- `∂V/∂t = Dᵥ∇²V + UV² − (f + k)V`
- Classic coral parameters: `f = 0.0545`, `k = 0.0620`.
