# Transformers Explained Like You're 15

> **IG Keyword:** `TRANSFORMER` · **Format:** `1080×1350 · 10-Slide Carousel`

## Overview
An 8-stage visual walkthrough from sub-word tokenization and RoPE positional rotation through causal `Q · K · V` self-attention to Softmax next-token sampling. Unlike RNNs, every token in the sequence attends to every earlier token in parallel.

## Core Equation & Shapes
```
Attention(Q, K, V) = softmax((QKᵀ + M) / √dₖ) · V
```

For batch size `B`, sequence length `T`, and head dimension `dₖ`:
- **Projections:** `Q, K, V ∈ ℝ^(B × T × dₖ)` computed in parallel from hidden state `X`.
- **Affinity scores:** `QKᵀ ∈ ℝ^(B × T × T)` scores how relevant every earlier key token `j` is to query token `i`.
- **Causal mask (`M`):** Upper-triangular `-∞` mask forces position `i` to ignore future positions `j > i` before Softmax.

## Why Divide by √dₖ?
When `dₖ` grows large, the dot product `q · k` has variance proportional to `dₖ`. Large positive or negative logits push `softmax` into flat regions with near-zero gradients. Dividing by `√dₖ` restores unit variance so gradients stay healthy during training.

## Symbol Legend
| Symbol | Meaning | Shape |
| :--- | :--- | :--- |
| `Q` | Query vectors (what each token is looking for) | `(B, T, dₖ)` |
| `K` | Key vectors (what each token advertises) | `(B, T, dₖ)` |
| `V` | Value vectors (information passed forward) | `(B, T, dᵥ)` |
| `M` | Causal mask (`0` for `j ≤ i`, `-∞` for `j > i`) | `(T, T)` |
| `√dₖ` | Variance scaling factor per attention head | scalar |
