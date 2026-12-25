import { offset,domain, loss, X, Z} from './objective.js';

const vertexShader = `
  varying vec2 grid;
  varying vec3 N;
  varying float height;
  uniform vec2 cells;
  void main() {
    N = normalMatrix * normal;
    // Rotate the two perpendicular grid axes relative to the view.
    grid = mat2(.94,.341,-.341,.94) * position.xz * cells / vec2(7.3,6.5);
    height = position.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }`;

const fragmentShader = `
  varying vec2 grid;
  varying vec3 N;
  varying float height;
  uniform vec3 wire, shadow, light;
  uniform float ratio;
  void main() {
    vec3 n = normalize(N);
    float facing = abs(n.z);
    float rim = pow(1.-facing,2.5);
    float silk = pow(max(0., dot(n,normalize(vec3(.49,.86,-.16)))),5.);
    float soft = max(0., dot(n,normalize(vec3(-.6,.76,.12))));
    float bounce = pow(max(0., dot(n,normalize(vec3(-.68,.68,.18)))),7.);
    float luma = .012 + .16*soft + .72*silk + .65*rim + .42*bounce + .2*smoothstep(.2,3.5,height);
    luma *= .54+.46*smoothstep(-1.9,.4,height);
    vec3 base = mix(shadow, light, clamp(luma,0.,1.));
    // Distance in pixels to the two isoparametric lines. No triangle diagonals.
    vec2 scale = max(sqrt(pow(abs(dFdx(grid)),vec2(2.))+pow(abs(dFdy(grid)),vec2(2.))),vec2(.0001));
    vec2 dist = abs(fract(grid-.5)-.5)/scale;
    vec2 coverage = 1.-smoothstep(vec2(-.46),vec2(.54),dist-.415*ratio);
    coverage *= 1.-.74*smoothstep(vec2(.25),vec2(1.4),scale);
    float ink = max(coverage.x,coverage.y);
    ink *= .3 + .56*smoothstep(-1.6,2.1,height) + .12*rim;
    gl_FragColor = vec4(mix(base,wire,ink),1.);
  }`;

export function webgl(canvas, gl, small) {
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5,5,4,-4,.1,80);
  const n = small ? 96 : 200;
  const surface = new T.PlaneGeometry(2*X,2*Z,n,n);
  surface.rotateX(-Math.PI/2);
  const vertices = surface.attributes.position;
  for (let i=0; i<vertices.count; i++) {
    const [x,z] = domain(vertices.getX(i),vertices.getZ(i));
    vertices.setXYZ(i,x,loss(x,z)-offset,z);
  }
  surface.computeVertexNormals();
  const uniforms = {
    cells:{value:new T.Vector2(small ? 34 : 54,small ? 30 : 48)},
    ratio:{value:1},
    wire:{value:new T.Color()},shadow:{value:new T.Color()},light:{value:new T.Color()}
  };
  const material = new T.ShaderMaterial({
    vertexShader,fragmentShader,uniforms,side:T.DoubleSide,extensions:{derivatives:true},
    polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1
  });
  scene.add(new T.Mesh(surface,material));
  const pathMaterial = new T.MeshBasicMaterial();
  const checkpoint = new T.MeshPhongMaterial({shininess:14});
  scene.add(new T.AmbientLight(0xffffff,.91));
  const key = new T.DirectionalLight(0xffffff,.26);
  key.position.set(2,6,4);
  scene.add(key);
  const sphere = new T.SphereGeometry(1,24,16);
  const balls = Array.from({length:6}, () => {
    const ball = new T.Mesh(sphere,checkpoint);
    scene.add(ball);
    return ball;
  });
  let tube, previous, unit;

  function rebuild(path,frame) {
    if (tube) {
      scene.remove(tube);
      tube.geometry.dispose();
    }
    unit = frame.pixel;
    previous = path;
    const coords = path.points.map(p => new T.Vector3(p.x,p.y+.024,p.z));
    const curve = new T.CatmullRomCurve3(coords);
    // TubeGeometry samples arc length by default. Use our parameter samples
    // directly so the draw range corresponds to the current optimizer step.
    curve.getPointAt = curve.getPoint;
    curve.getTangentAt = curve.getTangent;
    tube = new T.Mesh(new T.TubeGeometry(curve,coords.length-1,frame.line*unit/2,8,false),pathMaterial);
    scene.add(tube);
  }

  return {
    resize(w,h,dpr) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w,h,false);
      uniforms.ratio.value = dpr;
    },
    draw({w,h,frame:f,colors,path,active,complete}) {
      if (previous !== path || unit !== f.pixel) rebuild(path,f);
      for (const name of ['wire','shadow','light']) uniforms[name].value.set(colors[name]);
      pathMaterial.color.set(colors.path);
      checkpoint.color.set(colors.dot);
      checkpoint.specular.set(colors.shine).multiplyScalar(.09);
      camera.position.set(20*f.b*f.c,20*f.d,20*f.a*f.c);
      camera.lookAt(0,0,0);
      camera.left = -f.cx/f.sx;
      camera.right = (w-f.cx)/f.sx;
      camera.top = f.cy/f.sy;
      camera.bottom = (f.cy-h)/f.sy;
      camera.updateProjectionMatrix();
      tube.geometry.setDrawRange(0, active.end*48);
      for (let i=0; i<balls.length; i++) {
        const ball = balls[i], running = !complete && i===path.marks.length;
        const p = running ? active : path.points[path.marks[i]];
        ball.visible = running || !!p && path.marks[i] <= active.end;
        if (!ball.visible) continue;
        ball.position.set(p.x,p.y+.04,p.z);
        const radius = f.radius*(running ? 1.16 : 1);
        ball.quaternion.copy(camera.quaternion);
        ball.scale.set(radius/f.sx,radius/f.sy,radius*f.pixel);
      }
      renderer.render(scene,camera);
    },
    dispose() {
      surface.dispose();
      material.dispose();
      tube?.geometry.dispose();
      sphere.dispose();
      checkpoint.dispose();
      pathMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    }
  };
}
