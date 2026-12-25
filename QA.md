# LatentSpace redesign verification

Compared the rendered homepage with `Wireframe Peaks of Machine Learning.png` and adjusted the peak positions, camera, wireframe, path and typography. The mobile layout stacks the surface between the description and the controls.

Capture links for [1920×1080](screenshots/landing-1920.png), [1440×900](screenshots/landing-1440.png), [1366×768](screenshots/landing-1366.png), [390×844](screenshots/landing-390.png), [mobile topics](screenshots/landing-mobile-section.png), [light mode](screenshots/landing-light.png) and the [second section](screenshots/landing-explorer.png).

## Browser results

The final run of [tests/browser.py](tests/browser.py) passed in headless Chrome 159 on Linux using SwiftShader. No console errors, page exceptions or HTTP error responses were recorded.

- Verified the learning rate, pause and resume, camera controls and WebGL context recovery. Counted draw calls while scrolling during replay and rotation to verify that the hidden scene suspended drawing and preserved state.
- `node tests/landscape.mjs` checked the analytic gradient, updates and interpolation across all 30 slider settings. At 0.08 the checkpoints are iterations 0, 3, 15, 55 and 101.
- Verified landing bounds and horizontal overflow at 360×800, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080 and 2560×1440.
- Checked persisted theme, drag, zoom, rotation, reset, keyboard inspection, selection, Escape, 2D and 3D controls, forced context loss and restoration.
- Checked touch selection, pinch and drag, reduced motion, menu, theme and the optimizer contour view with WebGL disabled.
- Exercised both command shortcuts, search and topic filtering, all ten lab and article pairs, the Numbers timeline page, Projects, foundations, optimizer and autoencoder routes, KaTeX and highlighting, and the TURING, PLANET and DAY3 query links.
- After five homepage-to-archive cycles, Chrome reported 73 JavaScript listeners after each teardown and both old WebGL contexts reported lost. This check covers the observed cycles only.
- Local 1440×900 PerformanceObserver sample over HTTP on loopback measured LCP of 124 ms and CLS of 0. Production Core Web Vitals, real-device performance and field INP remain unmeasured.

## Earlier MNIST data and source checks

All 19,200 training indices were unique. Labels and every inverted image tile matched the original MNIST rows. Both projection buffers had the expected length and finite coordinates. A second run of the pinned pipeline matched the shipped asset directory byte for byte. JavaScript syntax checks and `git diff --check` passed.

## Homepage changes

- Added `css/landing.css`, `js/landscape/{camera,fallback,index,objective,renderer,scene,trajectory}.js`, `tests/landscape.mjs` and `screenshots/landing-*.png`.
- Updated `index.html`, `js/main.js`, `js/ui.js`, `js/explorer/scene.js`, `css/explorer.css`, `tests/browser.py`, `README.md` and `QA.md`. The MNIST assets are unchanged.

## Earlier explorer redesign inventory

| Change | Paths |
| --- | --- |
| Updated | `README.md`, `index.html`, `css/app.css`, `css/base.css`, `css/tokens.css` |
| Updated | `js/ae.js`, `js/core.js`, `js/hero3d.js`, `js/main.js`, `js/pages.js`, `js/sandbox.js`, `js/thumbs.js`, `js/ui.js` |
| Removed | `js/smooth.js` for native scrolling |
| Added | `css/explorer.css`, `js/experiments.js`, `js/foundations.js`, `js/explorer/{projection,renderer,scene,selection}.js` |
| Added | `assets/logo.svg`, `assets/{geist,mono}.woff2`, `assets/{three,marked,katex,highlight}.min.js`, `assets/katex.min.css`, `assets/fonts/`, `assets/licenses/` |
| Added | `scripts/prepare_embeddings.py`, `scripts/requirements.txt`, `data/embeddings/{ids,labels,mnist-2d,mnist-3d}.bin`, `data/embeddings/metadata.json`, `data/embeddings/preview.webp`, `data/embeddings/digits-0.webp` through `digits-11.webp` |
| Added | `QA.md`, `tests/browser.py`, `screenshots/{desktop,dark,mobile}.png` |

The source Markdown, reel and project JSON, Vercel configuration and supplied wireframe were left untouched.
