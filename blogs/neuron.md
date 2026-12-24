# Neural Network From Scratch (25 → 8 → 10)

> **IG Keyword:** `NEURON` · **Format:** `1080×1920 · 8 Scenes + AI VO`

## Overview
A real 3-layer MLP (`25` pixel inputs → `8` ReLU hidden units → `10` Softmax digit outputs) running live forward and backward passes in the browser.

## Architecture
- **Input:** `5×5` binary/grayscale digit matrix

$$h = \mathrm{ReLU}(W_1 x + b_1)$$

$$P(y \mid x) = \mathrm{softmax}(W_2 h + b_2)$$

<dl class="legend">
<div><dt>$x$</dt><dd>25 input pixels</dd></div>
<div><dt>$h$</dt><dd>8 hidden activations</dd></div>
<div><dt>$W_1, W_2$</dt><dd>weight matrices</dd></div>
<div><dt>$b_1, b_2$</dt><dd>bias vectors</dd></div>
</dl>
