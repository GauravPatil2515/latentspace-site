import { camera, dataset } from './projection.js';
import { renderer } from './renderer.js';
import { inspector } from './selection.js';

// Digit sheets: 12 webp files, each a 40x40 grid of 28px tiles (1600 digits). Percent positions keep any tile size aligned.
const digitTile = k => {
  const i = k % 1600, c = i % 40, r = Math.floor(i / 40);
  return `<span style="background-image:url(data/embeddings/digits-${Math.floor(k / 1600)}.webp);background-position:${(c / 39 * 100).toFixed(3)}% ${(r / 39 * 100).toFixed(3)}%"></span>`;
};
const LEFT_DIGITS = [215, 3870, 7204, 10555, 14981];
const RIGHT_DIGITS = [1042, 5366, 8939, 12417, 17783];
const icon = id => '<svg class="icon" aria-hidden="true"><use href="#' + id + '"/></svg>';
export function explorer(view) {
  view.innerHTML = `
    <header class="intro"><h2 id="digits-title">Explore latent space.</h2>
      <p>See how a machine learning model organizes handwritten digits in a lower-dimensional space.</p>
    </header>
    <figure class="quote-band">
      <blockquote class="quote-band__text"><p>&ldquo;A computer program is said to learn from experience E with respect to some class of tasks T and performance measure P, if its performance at tasks in T, as measured by P, improves with experience E.&rdquo;</p><cite>Tom M. Mitchell, <em>Machine Learning</em> (1997)</cite></blockquote>
    </figure>
    <div class="stage">
    <div class="digit-strip digit-strip--left" aria-hidden="true">${LEFT_DIGITS.map(digitTile).join('')}</div>
    <div class="scene" tabindex="0" role="group" aria-label="Handwritten MNIST digits, projected with UMAP. Nearby points often share handwriting features." aria-describedby="help">
      <img class="preview" src="data/embeddings/preview.webp" alt="">
      <span class="sr-only" id="help">Drag to orbit, or tap once to enable touch gestures. Pinch or use plus and minus to zoom. Arrow keys inspect samples. Press 2 or 3 to switch dimensions, R to rotate, Home to reset or Escape to clear.</span>
      <span class="sr-only" role="status"></span>
      <div class="probe" hidden><span></span><canvas width="112" height="112" aria-hidden="true"></canvas></div>
    </div>
    <div class="digit-strip digit-strip--right" aria-hidden="true">${RIGHT_DIGITS.map(digitTile).join('')}</div>
    </div>
    <div class="controls" inert role="group" aria-label="Projection controls">
      <div class="segment"><button aria-pressed="false" id="two">2D</button><button id="three" aria-pressed="true">3D</button></div>
      <i></i><button id="spin" aria-pressed="false">${icon('orbit')}<span>Rotate</span></button>
      <i></i><button id="reset" aria-label="Reset view" title="Reset view">${icon('reset-icon')}</button>
    </div>`;
  const box = view.querySelector('.scene');
  const controller = new AbortController();
  const { signal } = controller;
  const lazy = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting) || signal.aborted) return;
    lazy.disconnect();
    load();
  }, { rootMargin: '100px' });
  lazy.observe(box);
  return () => { lazy.disconnect(); controller.abort(); };

  function load() {
    const three = LS.library('three').then(() => true, () => false);
    dataset(signal).then(data => {
      if (!signal.aborted) start(view, box, data, three, signal);
    }).catch(error => {
      if (signal.aborted) return;
      console.warn(error);
      view.querySelector('.controls').inert = false;
      view.querySelector('.controls').innerHTML = '<button>Reload digit data</button>';
      view.querySelector('.controls button').onclick = () => location.reload();
    });
  }
}

function start(view, box, data, three, signal) {
  const $ = selector => view.querySelector(selector);
  const on = (target, name, fn, opts) => target.addEventListener(name, fn, {signal, ...opts});
  const cam = camera(data);
  const probe = inspector(box, data, cam.positions);
  // Row 990 is a clear handwritten 7 near the center of its cluster.
  const initial = data.labels[990] === 7 ? 990 : data.labels.indexOf(7);
  const defaults = { yaw: 0, pitch: 0, mix: 0, zoom: 1 };
  const state = {...defaults};
  const engine = renderer(box, cam.positions, data.labels, signal, request);
  let w, h, count, frame = 0, last = 0, visible = false, flat = false, spin = false;
  let vx = 0, vy = 0, tween, locked = false, saved = {...defaults};

  function request() {
    if (!signal.aborted && !frame && visible && !document.hidden) frame = requestAnimationFrame(render);
  }
  function render(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(48, now-last);
    last = now;
    if (tween) {
      const t = LS.reduced ? 1 : LS.clamp((now-tween.start)/tween.ms,0,1);
      const f = t*t*(3-2*t);
      for (const key in defaults) state[key] = tween.from[key]*(1-f) + tween.to[key]*f;
      if (t === 1) tween = null;
    } else if (!pointers.size) {
      state.yaw += (vx + (spin ? .00017 : 0))*dt;
      state.pitch = LS.clamp(state.pitch+vy*dt,-1.45,1.45);
      vx *= Math.exp(-dt/180);
      vy *= Math.exp(-dt/180);
      if (Math.abs(vx)+Math.abs(vy) < .00002 || LS.reduced) vx = vy = 0;
    }
    cam.project(state,w,h,count);
    engine.draw(state,count);
    probe.place(w,h);
    if (tween || spin || (!pointers.size && (vx || vy))) request();
  }
  function resize() {
    w = box.clientWidth;
    h = box.clientHeight;
    count = Math.min(data.labels.length, w < 700 ? 6400 : 19200);
    if (probe.index() >= count) probe.select(initial);
    engine.resize(w,h);
    request();
  }
  function rotate(enabled) {
    spin = enabled && !flat;
    $('#spin').setAttribute('aria-pressed', String(spin));
    $('#spin span').textContent = spin ? 'Pause' : 'Rotate';
    vx = vy = 0;
    request();
  }
  function change(toFlat, reset = false) {
    if (flat === toFlat && !reset) return;
    if (!flat && !tween) saved = {...state};
    if (reset) {
      saved = {...defaults};
      locked = false;
      probe.select(initial);
    }
    flat = toFlat;
    rotate(false);
    $('#two').setAttribute('aria-pressed', String(flat));
    $('#three').setAttribute('aria-pressed', String(!flat));
    $('#spin').disabled = flat;
    box.classList.toggle('flat', flat);
    tween = { from: {...state}, to: flat ? {...defaults, mix: 1} : saved, start: performance.now(), ms: reset ? 680 : 860 };
    request();
  }
  function zoom(factor) {
    rotate(false);
    if (!tween) state.zoom = LS.clamp(state.zoom*factor,.55,4);
  }
  on($('#two'),'click', () => change(true));
  on($('#three'),'click', () => change(false));
  on($('#reset'),'click', () => change(false,true));
  on($('#spin'),'click', () => rotate(!spin));
  on(box,'wheel', e => {
    if (document.activeElement !== box || e.ctrlKey || e.deltaY === 0) return;
    const before = state.zoom;
    zoom(Math.exp(-e.deltaY*(e.deltaMode ? .045 : .0015)));
    if (state.zoom !== before) e.preventDefault();
  }, {passive:false});

  const pointers = new Map();
  // Once activated, handle the gesture here so a fling cannot swallow the next tap.
  on(box, "touchstart", e => {
    if (box.classList.contains("engaged") && e.cancelable) e.preventDefault();
  }, { passive: false });
  let moved = false;
  function hit(e) {
    const rect = box.getBoundingClientRect();
    return cam.pick(e.clientX-rect.left, e.clientY-rect.top, e.pointerType === 'touch' ? 18 : 6);
  }
  on(box,'pointerdown', e => {
    if (e.button !== 0) return;
    moved = pointers.size > 0;
    rotate(false);
    box.focus({preventScroll:true});
    box.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
  });
  on(box,'pointermove', e => {
    const prev = pointers.get(e.pointerId);
    if (!prev) {
      if (!locked && e.pointerType === 'mouse' && !spin) {
        const index = hit(e);
        if (index >= 0 || probe.index() !== initial) probe.select(index);
      }
      return;
    }
    const dx = e.clientX-prev.clientX, dy = e.clientY-prev.clientY;
    if (!moved && Math.hypot(dx,dy) < 4 && pointers.size === 1) return;
    moved = true;
    if (pointers.size === 2) {
      const other = [...pointers.values()].find(p => p !== prev);
      const distance = p => Math.hypot(other.clientX-p.clientX,other.clientY-p.clientY);
      zoom(distance(e)/Math.max(1,distance(prev)));
    } else if (!flat && !tween) {
      const dt = Math.max(12,e.timeStamp-prev.timeStamp);
      state.yaw += dx*.006;
      state.pitch = LS.clamp(state.pitch-dy*.006,-1.45,1.45);
      vx = LS.clamp(dx*.006/dt,-.003,.003);
      vy = LS.clamp(-dy*.006/dt,-.003,.003);
      request();
    }
    pointers.set(e.pointerId,e);
  });
  function release(e) {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    pointers.delete(e.pointerId);
    if (!moved && e.type === 'pointerup') {
      const index = hit(e);
      locked = index >= 0;
      probe.select(index);
      box.classList.toggle('engaged', e.pointerType === 'touch' && (locked || !box.classList.contains('engaged')));
    }
    if (e.type === 'pointercancel' || LS.reduced || e.timeStamp-prev.timeStamp > 65) vx = vy = 0;
    request();
  }
  on(box,'pointerup',release);
  on(box,'pointercancel',release);
  on(box,'blur',() => box.classList.remove('engaged'));
  on(document,'keydown', e => {
    if (e.key === 'Escape' && !document.querySelector('.pal.is-open')) {
      locked = false;
      probe.select(-1);
      box.classList.remove('engaged');
    }
  });
  on(box,'keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    switch(e.key.toLowerCase()) {
      case '2': change(true); break;
      case '3': change(false); break;
      case 'r': rotate(!spin); break;
      case 'home': change(false,true); break;
      case '=': case '+': zoom(1.15); break;
      case '-': zoom(1/1.15); break;
      case 'arrowleft': case 'arrowright': case 'arrowup': case 'arrowdown':
        locked = true;
        probe.select((probe.index()+count+(['ArrowLeft','ArrowUp'].includes(e.key) ? -1 : 1))%count);
        break;
      default: return;
    }
    e.preventDefault();
  });
  const ro = new ResizeObserver(resize);
  const io = new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    request();
  });
  on(document,'visibilitychange',request);
  on(window,'ls:theme', () => { engine.theme(); request(); });
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    ro.disconnect();
    io.disconnect();
    engine.dispose();
  });
  ro.observe(box);
  io.observe(box);
  resize();
  probe.select(initial);
  $('.controls').inert = false;
  $('.preview').remove();
  three.then(ok => { if (ok) engine.upgrade(); }).catch(() => request());
}
