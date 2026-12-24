# Neural Network From Scratch (25 → 8 → 10)

> **IG Keyword:** `NEURON` · **Format:** `1080×1920 · 8 Scenes + AI VO`

## Overview
A real 3-layer MLP (`25` pixel inputs → `8` ReLU hidden units → `10` Softmax digit outputs) running live forward and backward passes in the browser.

## Architecture
- **Input:** `5×5` binary/grayscale digit matrix
- **Hidden:** `h = ReLU(W₁x + b₁)`
- **Output:** `P(y|x) = softmax(W₂h + b₂)`
