# Day 03 / 100 of ML Algorithms — Softmax & Temperature

How does an LLM turn 50,257 raw logit scores into a single next word?

## Numerical Stability + Temperature

Subtracting `max(z)` prevents `exp(z)` overflow without changing any probability, and dividing by temperature `T` sharpens or flattens the distribution:

$$\text{softmax}(z)_i = \frac{e^{(z_i - \max(z)) / T}}{\sum_j e^{(z_j - \max(z)) / T}}$$

<dl class="legend">
<div><dt>$z_i$</dt><dd>raw logit of token i</dd></div>
<div><dt>$T$</dt><dd>temperature</dd></div>
<div><dt>$\max(z)$</dt><dd>largest logit, for stability</dd></div>
</dl>

```python
import numpy as np

def softmax(logits, temp=1.0):
    scaled = (logits - np.max(logits)) / temp
    exp_z = np.exp(scaled)
    return exp_z / np.sum(exp_z)
```

- Lower `T` (`0.2`): deterministic, high-confidence picks.
- Higher `T` (`1.4`): flatter distribution, creative/risky tokens.
