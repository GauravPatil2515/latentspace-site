"""Build the static digit atlas and paired projections. Run from repository root."""
import os
for name in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "NUMBA_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[name] = "1"

import hashlib
import io
import json
import sys
from pathlib import Path
from urllib.request import urlopen

import numpy as np
from PIL import Image
from sklearn.decomposition import PCA
from umap import UMAP

URL = "https://storage.googleapis.com/tensorflow/tf-keras-datasets/mnist.npz"
SEED = 73
N = 19200
OUT = Path("data/embeddings")
OUT.mkdir(parents=True, exist_ok=True)
raw = Path(sys.argv[1]).read_bytes() if len(sys.argv) > 1 else urlopen(URL, timeout=90).read()
if hashlib.sha256(raw).hexdigest() != "731c5ac602752760c8e48fbffcf8c3b850d9dc2a2aedcf2cc48468fc17b673d1":
    raise ValueError("Unexpected MNIST file")
data = np.load(io.BytesIO(raw))
ids = np.random.default_rng(SEED).permutation(60000)[:N]
images = data["x_train"][ids]
labels = data["y_train"][ids]
labels.tofile(OUT / "labels.bin")
ids.astype("<u2").tofile(OUT / "ids.bin")

# Tile in row-major order so selection needs only one sheet.
for i in range(0, N, 1600):
    sheet = images[i:i+1600].reshape(40, 40, 28, 28).transpose(0, 2, 1, 3)
    Image.fromarray(255 - sheet.reshape(1120, 1120)).save(
        OUT / f"digits-{i//1600}.webp", lossless=True)

pixels = images.reshape(N, -1).astype("float32") / 255
features = PCA(n_components=64, svd_solver="randomized", random_state=SEED).fit_transform(pixels)
for d in (3, 2):
    print(f"Fitting {d}D UMAP", flush=True)
    points = UMAP(n_components=d, n_neighbors=13, min_dist=.32, n_epochs=300,
                  random_state=SEED, n_jobs=1).fit_transform(features)
    points.astype("<f4").tofile(OUT / f"mnist-{d}d.bin")

metadata = dict(dataset="MNIST training split", attribution="Yann LeCun, Corinna Cortes and Christopher J.C. Burges",
                source=URL, count=N, seed=SEED, preprocessing="28 by 28 grayscale flattened and divided by 255",
                encoder="PCA linear encoder fitted on the sampled training images", dimension=64,
                projection="Independent 3D and 2D UMAP fits, Euclidean, 13 neighbors, min_dist 0.32, 300 epochs",
                format="Row-major float32 LE projections, uint16 LE training indices, uint8 labels. Lossless inverted 28px tiles in 40 by 40 sheets, row-major.")
(OUT / "metadata.json").write_text(json.dumps(metadata, indent=2) + "\n")

# Small data-derived loading preview, also available if the binary fetch fails.
from PIL import ImageDraw
xyz = np.fromfile(OUT / "mnist-3d.bin", "<f4").reshape(-1, 3)
uv = xyz @ np.array([[0.85044, 0.32057, 0.41713], [0.42282, -0.88829, -0.17937]]).T
uv = (uv - uv.min(axis=0)) * 600 / np.ptp(uv[:, 0])
preview = Image.new("RGBA", (602, int(uv[:, 1].max()) + 2))
draw = ImageDraw.Draw(preview)
for (x, y), label in zip(uv[::3], labels[::3]):
    draw.ellipse((x,y,x+1,y+1), fill="#8338ff" if label in (3,7,8) else "#08744f")
preview.save(OUT / "preview.webp", lossless=True)
