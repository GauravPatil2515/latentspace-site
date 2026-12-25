# LatentSpace

Same Internet. Different Layer.

Interactive machine learning experiments, journal articles and projects for [@laatentspace](https://instagram.com/laatentspace). The site uses static HTML, CSS, JavaScript and local browser libraries. A Node endpoint handles book downloads.

## Local development

Use Node.js 22.13 or later. From the repository root, run

```sh
npm ci
npm run dev
```

Open [the site](http://127.0.0.1:8715/) or [the download form](http://127.0.0.1:8715/book/). Restart the command after editing static files. The server builds the public files, handles the email submission and serves the private PDF. The local PDF is required for downloads. See [BOOK.md](BOOK.md) for setup and production storage. Static Python servers on ports 4173 and 8714 send book form submissions to port 8715.

## Loss landscape

The homepage opens in dark mode unless you have saved a theme. Drag the surface or focus it and use the arrow keys. Double-click or press Home to restore the camera. Change the learning rate to recompute the path. The play button replays, pauses and resumes the updates.

The surface illustrates an analytic objective made from Gaussian hills and valleys plus a quadratic penalty. The purple markers are gradient descent iterates on that objective. At the default rate of 0.08, the gradient norm falls below 0.001 after 101 updates. The simulation stops after at most 160 updates, so some rates end before convergence. Replay timing gives more time to longer steps.

Scroll down or choose Representation to enter the MNIST explorer. Each scene suspends drawing offscreen and has a Canvas fallback.

## Explorer

Each point is one MNIST training sample. The desktop view draws 19,200 points. A workspace below 700 CSS pixels wide draws the first 6,400 of the same seeded sample. The colors group digit labels using a shared palette. The labels do not enter PCA or UMAP. The opening example is training index 15254, a handwritten 7.

The explorer interpolates matched samples between two independent UMAP fits. The intermediate positions illustrate the transition. Distances in the plot are approximate, and no nearest-neighbor claim is made. A rigid rotation and an orthographic camera frame the points. Portrait mode rotates the plotted axes by a quarter turn.

- Drag to orbit. Click a point to lock its thumbnail. Click empty space or press Escape to clear it.
- Focus the plot for wheel zoom. On touch, tap to activate gestures, then drag or pinch. Tap empty space while active or focus another control to resume normal scrolling.
- With the plot focused, use arrows to inspect samples, + and − to zoom, 2 and 3 to change projection, R to rotate, and Home to reset.
- Ctrl+K, Command+K or / opens search. Other routes follow the system by default. All routes share explicit theme choices under `ls-theme`.

## Data preparation

The compiled assets are checked in. To regenerate them, use Python 3.12 in a virtual environment.

```sh
python3.12 -m venv /tmp/latent-env
/tmp/latent-env/bin/python -m pip install -r scripts/requirements.txt
/tmp/latent-env/bin/python scripts/prepare_embeddings.py
```

The script downloads the [Keras MNIST archive](https://storage.googleapis.com/tensorflow/tf-keras-datasets/mnist.npz) or accepts its local path as the first argument. It checks the SHA-256 digest, samples without replacement using seed 73, normalizes pixel values to [0, 1], fits a 64-component linear PCA encoder and computes 3D and 2D Euclidean UMAP projections. Numerical libraries and CPU differences may affect results across machines.

MNIST is by Yann LeCun, Corinna Cortes and Christopher J. C. Burges. See [metadata](data/embeddings/metadata.json) for provenance and format. Projection rows, labels, IDs and 28×28 image tiles share the same order. Twelve lossless WebP sheets each contain 40×40 inverted grayscale tiles. Only sheets needed for inspection load in the browser. No model weights are served.

## Routes and content

| Hash | Content |
| --- | --- |
| `#/` | Interactive loss landscape and MNIST explorer |
| `#/archive` | Searchable experiment library |
| `#/lab/:keyword` | Sandbox, code, write-up and repository |
| `#/journal`, `#/blog/:slug` | Markdown index and individual articles with embedded demos |
| `#/systems` | Open-source projects |
| `#/numbers`, `#/architecture` | Parameter timeline and model foundations |
| `#/autoencoder`, `#/optimizers` | Train a small network and compare optimization paths |

Reel links such as `/?kw=TURING`, `/?kw=PLANET` and `/?kw=DAY3` resolve to labs. Aliases and Markdown filenames are supported. Add a reel to `data/reels.json` and its trusted Markdown to `blogs/`. Set `blogPath` to the file path and implement new sandbox types in `js/sandbox.js` and `js/thumbs.js`. Project entries live in `data/systems.json`. Bare repository slugs resolve under [GauravPatil2515](https://github.com/GauravPatil2515).

## Implementation

- `index.html` contains the shared header, orbital logo, SVG symbols, palette and shared shell. `assets/logo.svg` is the standalone mark.
- `css/tokens.css`, `base.css`, `explorer.css` and `app.css` define themes, shared controls, the explorer and other pages.
- `js/core.js`, `main.js`, `ui.js` and `pages.js` handle routing, boot, navigation, commands and content.
- `css/landing.css` and `js/landscape/` define the homepage layout, mathematical objective, replay, camera and surface renderers.
- `js/explorer/` contains the scene lifecycle and interactions, projection and spatial picking, Three.js shaders, Canvas fallback and sample inspection. GPU resources, animation frames, observers and listeners are scoped to the route.
- `js/experiments.js` mounts the original `ae.js` network and the `hero3d.js` optimizer experiment. `js/foundations.js` supplies the model diagrams.
- `assets/` contains local Geist and IBM Plex Mono fonts, Three.js r128, marked 12.0.2, KaTeX 0.16.22 with math fonts and a highlight.js 11.11.1 bundle for JS, TS, Python and GLSL. Licenses are in `assets/licenses/`.

## Browser verification

Keep the server running in one terminal and run the following in another.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
node tests/landscape.mjs
python3 tests/browser.py
```

Set `CHROME` to use an existing Chrome executable. Set `BASE_URL` to change the server URL, including the trailing slash. The test exercises the nine target sizes, themes, selection, motion controls, WebGL context recovery, Canvas fallback, route teardown, archive, palette, reel deep links, labs, articles and extra experiments. It refreshes the [desktop](screenshots/landing-1440.png), [light](screenshots/landing-light.png), [mobile](screenshots/landing-390.png) and [explorer](screenshots/landing-explorer.png) screenshots. The local timing observer reports initial paint and layout shift in the lab only.
