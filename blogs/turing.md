# Turing Bloom — Gray-Scott Reaction-Diffusion

> **IG Keyword:** `TURING` · **Format:** `1080×1920 · 30 FPS · 512² FBO`

## Overview
Two virtual chemicals (`U` and `V`) diffuse and react across a ping-pong framebuffer, self-organizing into coral ridges and glowing `#7CFF9B` growth fronts.

## PDE Equations
$$\frac{\partial U}{\partial t} = D_u \nabla^2 U - UV^2 + f(1 - U)$$

$$\frac{\partial V}{\partial t} = D_v \nabla^2 V + UV^2 - (f + k)V$$

<dl class="legend">
<div><dt>$U, V$</dt><dd>chemical concentrations</dd></div>
<div><dt>$D_u, D_v$</dt><dd>diffusion rates</dd></div>
<div><dt>$f$</dt><dd>feed rate</dd></div>
<div><dt>$k$</dt><dd>kill rate</dd></div>
</dl>

Classic coral parameters: $f = 0.0545$, $k = 0.0620$.
