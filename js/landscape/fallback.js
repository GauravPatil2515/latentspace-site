import { offset, X,Z,loss,domain } from './objective.js';

// Cache a painter-ordered mesh. Only the path and markers change during replay.
export function fallback(canvas) {
  const ctx = canvas.getContext('2d');
  const base = document.createElement('canvas');
  const brush = base.getContext('2d');
  const cols = 44, rows = 40;
  const grid = Array.from({length:rows+1}, (_,r) =>
    Array.from({length:cols+1}, (_,i) => {
      const [x,z] = domain(X*(2*i/cols-1), Z*(2*r/rows-1));
      return {x,y:loss(x,z)-offset,z};
    }));
  let prior, palette;

  function paint(f,colors,w,h) {
    brush.clearRect(0,0,w,h);
    const screen = grid.map(row => row.map(f.project));
    brush.strokeStyle = colors.wire;
    brush.lineWidth = w < 500 ? .55 : .85;
    for (let r=0; r<rows; r++) {
      for (let i=0; i<cols; i++) {
        const a = grid[r][i];
        const light = Math.max(0,Math.min(60,11+7*a.y+
          38*(grid[r+1][i].y-a.y)+27*(grid[r][i+1].y-a.y)));
        brush.fillStyle = 'color-mix(in srgb,'+colors.light+' '+light+'%,'+colors.shadow+')';
        brush.beginPath();
        brush.moveTo(...screen[r][i]);
        brush.lineTo(...screen[r][i+1]);
        brush.lineTo(...screen[r+1][i+1]);
        brush.lineTo(...screen[r+1][i]);
        brush.closePath();
        brush.fill();
        brush.globalAlpha = .65;
        brush.stroke();
        brush.globalAlpha = 1;
      }
    }
    prior = f;
    palette = colors;
  }
  return {
    resize(w,h,dpr) {
      canvas.width = base.width = Math.round(w*dpr);
      canvas.height = base.height = Math.round(h*dpr);
      for (const c of [ctx,brush]) c.setTransform(dpr,0,0,dpr,0,0);
      prior = null;
    },
    draw({w,h,frame:f,colors,path,active,complete}) {
      if (prior !== f || palette !== colors) paint(f,colors,w,h);
      ctx.clearRect(0,0,w,h);
      ctx.drawImage(base,0,0,w,h);
      ctx.strokeStyle = colors.path;
      ctx.lineWidth = f.line;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i=0; i<=active.end; i++) ctx.lineTo(...f.project(path.points[i]));
      ctx.lineTo(...f.project(active));
      ctx.stroke();
      function dot(point,r) {
        const [x,y] = f.project(point);
        const gradient = ctx.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r);
        gradient.addColorStop(0,colors.shine);
        gradient.addColorStop(1,colors.dot);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x,y,r,0,2*Math.PI);
        ctx.fill();
      }
      for (const i of path.marks) if (i<=active.end) dot(path.points[i],f.radius);
      if (!complete) dot(active,f.radius*1.16);
    }
  };
}
