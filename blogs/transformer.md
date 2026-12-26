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

## Try It On a Real Model: What Is "it"?
*"The dog chased the ball until it"* — one attention head inside GPT-2 (small), layer 5, head 4, counting from 1. This is the row for `it`:

| Word | Attention share |
| :--- | :--- |
| dog | 57% |
| ball | 39% |
| The | 2% |
| chased | 1% |
| the | 1% |
| it | 1% |
| until | 0% |

**Read this carefully:** it is 1 head out of 144, picked because its pattern is easy to see. Other heads look elsewhere, and attention weights alone do not show that the model has decided what "it" means.

## Run It Yourself
```python
# pip install torch transformers
import torch
from transformers import GPT2Model, GPT2TokenizerFast

tok = GPT2TokenizerFast.from_pretrained("openai-community/gpt2")
model = GPT2Model.from_pretrained("openai-community/gpt2", attn_implementation="eager")
x = tok("The dog chased the ball until it", return_tensors="pt")
with torch.no_grad():
    out = model(**x, output_attentions=True)

w = out.attentions[4][0, 3][-1]   # layer index 4, head index 3, row for "it"
for t, p in zip(tok.convert_ids_to_tokens(x.input_ids[0]), w):
    print(f"{t.replace('Ġ', ''):8s} {p:.0%}")
```

Change the sentence, then change the layer and head numbers (0 to 11) and watch the shares move.

## Induction Heads: Copying a Made-Up Name

Give GPT-2 the text `Zorblat met Quix. Then Zor`, where "Zorblat" is a name I made up.

| Prompt | Top next token | Probability |
| --- | --- | --- |
| Zorblat met Quix. Then Zor | bl | 95.5% |
| Then Zor | in | 16% |

The model finds the last place it saw "or", looks one token to the right, and copies it: **A B … A → B**. Heads that do this are called *induction heads*. In layer 7, head 10 (counting from 0), 98% of the attention at the final "or" goes to "bl". It is one of several heads that do this, so it is not the only cause of the prediction. Researchers think this is a big part of how models learn from the prompt.

```python
# See GPT-2 copy a made-up name.  pip install torch transformers
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

tok = GPT2TokenizerFast.from_pretrained("openai-community/gpt2")
model = GPT2LMHeadModel.from_pretrained("openai-community/gpt2", attn_implementation="eager").eval()

for text in ["Zorblat met Quix. Then Zor", "Then Zor"]:
    x = tok(text, return_tensors="pt")
    with torch.no_grad():
        out = model(**x, output_attentions=True)
    p = out.logits[0, -1].softmax(-1)
    top = p.topk(3)
    print(text, "->", [(tok.decode([int(i)]), round(float(v), 3)) for v, i in zip(top.values, top.indices)])
    if text.startswith("Zorblat"):
        weights = out.attentions[7][0, 10, -1]   # layer 7, head 10 (counting from 0)
        for i, w in zip(x.input_ids[0], weights):
            print(f"{tok.decode([int(i)])!r:8} {float(w):.0%}")
```

**Next:** [free Machine Learning 2027 book](/book/)
