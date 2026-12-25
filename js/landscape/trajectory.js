import { offset, descent, loss } from './objective.js';

// Subdivide each actual update in parameter space and re-evaluate the height.
// The normalized clock blends iteration time and distance so tiny final updates
// don't consume most of the replay.
export function trajectory(rate) {
  const steps = descent(rate);
  const points = [], iterations = [];
  let length = 0;
  function add(x,z,t) {
    const y = loss(x,z)-offset;
    const prev = points.at(-1);
    if (prev) length += Math.hypot(x-prev.x,y-prev.y,z-prev.z);
    points.push({ x,y,z,t,length });
  }
  add(steps[0].x,steps[0].z,0);
  iterations.push(0);
  for (let i=1; i<steps.length; i++) {
    const a = steps[i-1], b = steps[i];
    const n = Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*55));
    for (let j=1; j<=n; j++) {
      const f = j/n;
      add(a.x+(b.x-a.x)*f, a.z+(b.z-a.z)*f, i-1+f);
    }
    iterations.push(points.length-1);
  }
  for (const p of points) p.time = .82*p.length/length + .18*p.t/(steps.length-1);
  points.at(-1).time = 1;
  const marks = [0];
  for (const fraction of [.275,.5,.705]) {
    const distance = length*fraction;
    const k = iterations.reduce((a,b) =>
      Math.abs(points[a].length-distance) < Math.abs(points[b].length-distance) ? a : b);
    if (points[k].length-points[marks.at(-1)].length > length*.09 && points[k].length < length*.91) marks.push(k);
  }
  marks.push(points.length-1);
  return {points, marks};
}

export function sample(points,time) {
  let end = 0;
  while (end+1 < points.length && points[end+1].time <= time) end++;
  const a = points[end], b = points[end+1];
  if (!b) return {...a,end};
  const f = (time-a.time)/(b.time-a.time);
  const x = a.x+(b.x-a.x)*f, z = a.z+(b.z-a.z)*f;
  return {x,z,y:loss(x,z)-offset,end};
}
