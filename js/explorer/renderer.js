const vertexShader = `
  attribute vec3 ink;
  attribute float diameter;
  uniform float scale;
  uniform float opacity;
  varying vec4 particle;
  void main() {
    float depth = clamp(position.z * .052, -.4, .4);
    particle = vec4(ink, opacity + depth * .4);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    gl_PointSize = max(2., scale * diameter * (1. + depth * .6) + 1.);
  }`;
const fragmentShader = `
  varying vec4 particle;
  void main() {
    float r = length(gl_PointCoord - .5);
    float aa = max(.04, fwidth(r));
    float coverage = 1. - smoothstep(.5-aa, .5, r);
    gl_FragColor = vec4(particle.rgb, particle.a * coverage);
  }`;

function points(canvas, context, positions, labels) {
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(0, 1, 0, 1, .1, 100);
  camera.position.z = 40;
  const geometry = new T.BufferGeometry();
  const ink = new T.BufferAttribute(new Float32Array(positions.length), 3);
  const size = new Float32Array(labels.length);
  for (let i = 0; i < size.length; i++) size[i] = 1.25 + (i*.618034 % 1)*1.1;
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('ink', ink);
  geometry.setAttribute('diameter', new T.BufferAttribute(size, 1));
  const material = new T.ShaderMaterial({
    uniforms: { scale: {value: 1}, opacity: {value: .83} }, vertexShader, fragmentShader,
    transparent: true, depthWrite: false, depthTest: false, extensions: { derivatives: true }
  });
  const cloud = new T.Points(geometry, material);
  cloud.frustumCulled = false;
  scene.add(cloud);
  let lastPalette;
  return {
    resize(w, h, ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.right = w;
      camera.bottom = h;
      camera.updateProjectionMatrix();
    },
    draw(n, colors, scale, opacity) {
      if (colors !== lastPalette) {
        const palette = colors.map(hex => new T.Color(hex));
        for (let i = 0; i < labels.length; i++) {
          const color = palette[labels[i]];
          ink.setXYZ(i, color.r, color.g, color.b);
        }
        ink.needsUpdate = true;
        lastPalette = colors;
      }
      geometry.setDrawRange(0, n);
      geometry.attributes.position.needsUpdate = true;
      material.uniforms.opacity.value = opacity;
      material.uniforms.scale.value = renderer.getPixelRatio()*scale;
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    }
  };
}

function grid(ctx, w, h, state, style) {
  if (state.mix === 1) return;
  const a = state.yaw + .5, c = Math.cos(a), s = Math.sin(a);
  const tilt = Math.sin(.34 + state.pitch);
  const unit = Math.min(w*.052, h*.089)*state.zoom;
  const fade = ctx.createRadialGradient(0,0,0,0,0,unit*10);
  fade.addColorStop(0, style.getPropertyValue('--fg-2'));
  fade.addColorStop(.28, style.getPropertyValue('--fg-2'));
  fade.addColorStop(1, 'transparent');
  ctx.save();
  ctx.translate(w/2, h*.63);
  ctx.strokeStyle = fade;
  ctx.lineWidth = 1;
  ctx.globalAlpha = .085 * (1-state.mix);
  function line(x, z, move) {
    const t = z*c+x*s;
    const k = unit / (1-.022*t);
    const u = k*(x*c-z*s), v = k*t*tilt;
    if (move) ctx.moveTo(u,v);
    else ctx.lineTo(u,v);
    return [u,v];
  }
  ctx.beginPath();
  for (let i = -14; i <= 14; i++) {
    line(i,-15,true); line(i,15);
    line(-15,i,true); line(15,i);
  }
  ctx.stroke();
  ctx.strokeStyle = style.getPropertyValue('--fg-2');
  ctx.globalAlpha *= 3.3;
  ctx.beginPath();
  for (const end of [line(9,0,true), line(0,9,true), [0, -unit*5.8*Math.cos(.34+state.pitch)]]) {
    const [x,y] = end, angle = Math.atan2(y,x);
    ctx.moveTo(0,0); ctx.lineTo(x,y);
    for (const dir of [-.42,.42]) {
      ctx.moveTo(x,y);
      ctx.lineTo(x-8*Math.cos(angle+dir), y-8*Math.sin(angle+dir));
    }
  }
  ctx.stroke();
  ctx.restore();
}

export function renderer(box, positions, labels, signal, invalidate) {
  const base = document.createElement('canvas'), gpu = document.createElement('canvas');
  box.prepend(base, gpu);
  const ctx = base.getContext('2d');
  let webgl, lost = false, w, h, ratio, colors, opacity;
  const style = getComputedStyle(document.documentElement);
  function theme() {
    colors = style.getPropertyValue('--dots').trim().split(/\s+/);
    opacity = Number(style.getPropertyValue('--dot-opacity'));
  }
  theme();
  function resize(width, height) {
    w = width;
    h = height;
    ratio = Math.min(devicePixelRatio || 1, w < 720 ? 1.5 : 2, Math.sqrt(4500000/(w*h)));
    base.width = Math.round(w*ratio);
    base.height = Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    if (!lost) webgl?.resize(w,h,ratio);
  }
  function upgrade() {
    if (signal.aborted || webgl) return;
    const gl = gpu.getContext('webgl2', {alpha:true, antialias:false});
    if (!gl) return;
    webgl = points(gpu, gl, positions, labels);
    webgl.resize(w,h,ratio);
    gpu.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      lost = true;
      gpu.hidden = true;
      invalidate();
    }, {signal});
    gpu.addEventListener('webglcontextrestored', () => {
      lost = gpu.hidden = false;
      webgl.resize(w,h,ratio);
      invalidate();
    }, {signal});
    invalidate();
  }
  function draw(state, n) {
    ctx.clearRect(0,0,w,h);
    grid(ctx,w,h,state,style);
    const scale = (w < 600 ? .8 : Math.min(1.25, .95+w/6600))*Math.sqrt(state.zoom);
    if (webgl && !lost) {
      box.dataset.renderer = 'webgl';
      webgl.draw(n,colors,scale,opacity);
    } else {
      box.dataset.renderer = 'canvas';
      ctx.save();
      for (let i = 0; i < n; i++) {
        const x = positions[3*i], y = positions[3*i+1];
        if (x < 0 || x > w || y < 0 || y > h) continue;
        ctx.globalAlpha = Math.min(1, opacity + positions[3*i+2]*.017);
        ctx.fillStyle = colors[labels[i]];
        const d = (1.35 + (i*.618034%1))*scale;
        ctx.fillRect(x-d/2,y-d/2,d,d);
      }
      ctx.restore();
    }
  }
  return { draw, theme, resize, upgrade, dispose: () => webgl?.dispose() };
}
