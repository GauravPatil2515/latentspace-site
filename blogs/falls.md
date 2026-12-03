# Latent Falls — Dense RGB ASCII

> **IG Keyword:** `FALLS` · **Format:** `1080×1920 · 30 FPS · 12s`

## Overview
18,360 live full-RGB ASCII characters per frame rendered in pure Python + NumPy using semantic masks and a continuous canopy stiffness field (`self.free`).

## Key Technique: Continuous Stiffness Field
Instead of moving the entire tree as a rigid block, `self.free` is `0.0` at the trunk anchor and `1.0` at the outer crown tips, creating organic wind sway without tearing.
