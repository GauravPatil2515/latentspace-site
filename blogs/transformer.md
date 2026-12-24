# Transformers Explained Like You're 15

> **IG Keyword:** `TRANSFORMER` · **Format:** `1080×1350 · 10-Slide Carousel`

## Overview
An 8-stage visual architecture walkthrough from sub-word tokenization and RoPE positional rotation through causal `Q · K · V` self-attention to Softmax next-token sampling.

## Core Equation
$$\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\!\left(\frac{QK^{\top} + M}{\sqrt{d_k}}\right) V$$

<dl class="legend">
<div><dt>$Q, K, V$</dt><dd>query, key and value matrices</dd></div>
<div><dt>$M$</dt><dd>causal mask</dd></div>
<div><dt>$d_k$</dt><dd>key dimension</dd></div>
</dl>
