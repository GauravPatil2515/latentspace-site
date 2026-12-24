# LATENTSPACE — Same Internet. Different Layer.

Companion site for the Instagram channel [@laatentspace](https://instagram.com/laatentspace): machine learning, AI and statistics. Every reel gets a live in-browser sandbox, a Markdown write-up and, where it exists, a repo.

Plain HTML, CSS and JS. No build step. Three.js r128 and marked are loaded from a CDN.

## Layout
- `index.html` — shell (nav, tab bar, palette, loader).
- `css/` — `tokens.css` (palette, fonts), `base.css` (nav, buttons, cursor, overlays), `app.css` (pages).
- `js/` — `core.js` (router, data, helpers), `pages.js` (all routes), `ui.js` (palette, cursor, theme), `hero3d.js` + `ae.js` (live autoencoder), `sandbox.js` / `thumbs.js` (lab demos).
- `data/reels.json`, `data/systems.json`, `blogs/<keyword>.md`.

## Routes (hash-based)
`#/`, `#/archive`, `#/lab/<kw>`, `#/blog/<kw>`, `#/numbers`, `#/systems`, `#/architecture`. A deep link like `/?kw=TURING` redirects to that reel's lab. Search is Ctrl/⌘ + K.

## Add a reel
1. Write `blogs/<keyword>.md` (or set `blogPath` on the entry if the file name differs).
2. Add an entry to `data/reels.json`.
3. Push to `main`; Vercel redeploys.

## Add a repo
Add it to `data/systems.json`. A bare slug in `repo` is expanded to `https://github.com/GauravPatil2515/<slug>`.

## Theme
Dark by default, light via the toggle (saved as `ls-theme`). Green is the brand colour; purple is only for micro-labels and focus.

## Motion
Full on desktop, reduced on mobile, off with `prefers-reduced-motion`.
