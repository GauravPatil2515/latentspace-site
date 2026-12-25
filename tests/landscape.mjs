import assert from 'node:assert/strict';
import { X, Z, loss, gradient, descent, offset } from '../js/landscape/objective.js';
import { trajectory, sample } from '../js/landscape/trajectory.js';

const epsilon = 1e-5;
for (let x=-3; x<=3; x+=.5) {
  for (let z=-3; z<=3; z+=.5) {
    const [dx,dz] = gradient(x,z);
    assert.ok(Math.abs(dx-(loss(x+epsilon,z)-loss(x-epsilon,z))/(2*epsilon)) < 1e-7);
    assert.ok(Math.abs(dz-(loss(x,z+epsilon)-loss(x,z-epsilon))/(2*epsilon)) < 1e-7);
  }
}
for (let i=1; i<=30; i++) {
  const rate = i/100;
  const steps = descent(rate);
  const {points,marks} = trajectory(rate);
  assert.ok(steps.length<=161);
  for (const k of marks) {
    const p = points[k], s = steps[p.t];
    assert.ok(s && Math.hypot(p.x-s.x,p.z-s.z)<1e-9);
  }
  for (let t=0; t<=100; t++) {
    const p = sample(points,t/100);
    assert.ok(Math.abs(p.x)<=X && Math.abs(p.z)<=Z);
    assert.ok(Math.abs(loss(p.x,p.z)-offset-p.y)<1e-9);
  }
  if (rate===.08) {
    assert.equal(marks.length,5);
    const {x,z} = steps.at(-1);
    assert.ok(x>1 && z>0 && Math.hypot(...gradient(x,z))<.001);
    assert.ok(steps.every((s,k)=>!k || s.y<=steps[k-1].y));
    console.log('Default path',steps.length-1,'iterations. Checkpoints',marks.map(k=>points[k].t));
  }
}
console.log('Analytic gradient, all 30 rates and on-surface interpolation passed');
