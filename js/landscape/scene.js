import { trajectory, sample } from './trajectory.js';
import { framing } from './camera.js';
import { fallback } from './fallback.js';
import { webgl } from './renderer.js';

export function landscape(section) {
  const controller = new AbortController();
  const {signal} = controller;
  const on = (target,name,fn) => target.addEventListener(name,fn,{signal});
  const box = section.querySelector('#surface');
  const [preview,canvas] = box.querySelectorAll('canvas');
  const play = section.querySelector('#replay'), rate = section.querySelector('#rate');
  const output = section.querySelector('output');
  const base = fallback(preview);
  const small = innerWidth < 800 || navigator.hardwareConcurrency <= 4;
  let gpu, lost = false, visible = false, raf = 0;
  let yaw = .644, pitch = .77, frame, w, h, dpr, drag, colors;
  let path, time = 1, last = null, playing = false;

  function schedule() {
    if (visible && !document.hidden && !signal.aborted && !raf) raf = requestAnimationFrame(draw);
  }
  function toggle(value) {
    playing = value;
    last = null;
    if (playing && time === 1) time = 0;
    play.setAttribute('aria-pressed', String(playing));
    play.setAttribute('aria-label', playing ? 'Pause gradient descent' : time === 1 ? 'Replay gradient descent' : 'Resume gradient descent');
    schedule();
  }
  function draw(now) {
    raf = 0;
    if (!visible || document.hidden || !w || !h) return;
    if (playing) {
      if (last !== null) time = Math.min(1,time+(now-last)/5200);
      last = now;
      if (time === 1) toggle(false);
      else schedule();
    }
    const state = {w,h,frame,colors,path,active:sample(path.points,time),complete:time===1};
    const useGL = gpu && !lost;
    (useGL ? gpu : base).draw(state);
    preview.hidden = !!useGL;
    canvas.hidden = !useGL;
    box.dataset.renderer = useGL ? 'webgl' : 'canvas';
  }
  function angle(y,p) {
    yaw = LS.clamp(y,.29,.99);
    pitch = LS.clamp(p,.57,1.08);
    frame = framing(w,h,yaw,pitch);
    schedule();
  }
  function resize() {
    w = box.clientWidth;
    h = box.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2, Math.sqrt(3600000/(w*h)));
    base.resize(w,h,dpr);
    if (!lost) gpu?.resize(w,h,dpr);
    angle(yaw,pitch);
  }
  function theme() {
    const style = getComputedStyle(section);
    const color = name => style.getPropertyValue('--'+name).trim();
    colors = {
      wire:color('surface-grid'), shadow:color('surface-shadow'), light:color('surface-highlight'),
      path:color('accent-purple'), dot:color('accent-purple'), shine:color('accent-purple-light')
    };
    schedule();
  }
  function compute() {
    path = trajectory(rate.valueAsNumber);
    output.value = rate.valueAsNumber.toFixed(2);
    output.style.setProperty('--position',100*(rate.valueAsNumber-rate.min)/(rate.max-rate.min)+'%');
    time = 1;
    toggle(false);
  }
  function activity() {
    last = null;
    if (document.hidden || !visible) { cancelAnimationFrame(raf); raf = 0; }
    else schedule();
  }
  const observer = new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    activity();
  });
  const sizes = new ResizeObserver(resize);
  on(document,'visibilitychange',activity);
  on(window,'ls:theme',theme);
  on(rate,'input',compute);
  on(play,'click',() => toggle(!playing));
  on(box,'pointerdown',e => {
    if (!e.isPrimary || e.button !== 0) return;
    box.setPointerCapture(e.pointerId);
    drag = {x:e.clientX,y:e.clientY,yaw,pitch};
  });
  on(box,'pointermove',e => {
    if (drag && box.hasPointerCapture(e.pointerId))
      angle(drag.yaw-(e.clientX-drag.x)*.004,drag.pitch+(e.clientY-drag.y)*.004);
  });
  on(box,'lostpointercapture',() => { drag = null; });
  on(box,'dblclick',() => angle(.644,.77));
  on(box,'keydown',e => {
    switch (e.key) {
      case 'Home': angle(.644,.77); break;
      case 'ArrowLeft': angle(yaw+.05,pitch); break;
      case 'ArrowRight': angle(yaw-.05,pitch); break;
      case 'ArrowUp': angle(yaw,pitch+.05); break;
      case 'ArrowDown': angle(yaw,pitch-.05); break;
      default: return;
    }
    e.preventDefault();
  });
  sizes.observe(box);
  observer.observe(box);
  resize();
  theme();
  compute();
  LS.library('three').then(() => {
    if (signal.aborted) return;
    const gl = canvas.getContext('webgl2',{alpha:true, antialias:true});
    if (!gl) return;
    gpu = webgl(canvas,gl,small);
    gpu.resize(w,h,dpr);
    on(canvas,'webglcontextlost',e => {
      e.preventDefault();
      lost = true;
      schedule();
    });
    on(canvas,'webglcontextrestored',() => {
      lost = false;
      gpu.resize(w,h,dpr);
      schedule();
    });
    schedule();
  }).catch(() => { lost = true; schedule(); });

  return () => {
    controller.abort();
    observer.disconnect();
    sizes.disconnect();
    cancelAnimationFrame(raf);
    gpu?.dispose();
  };
}
