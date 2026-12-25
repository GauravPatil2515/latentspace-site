// An orthographic projection shared by the GPU and Canvas renderers.
// x and z are model coordinates, with positive depth toward the viewer.
export function framing(w,h,yaw,pitch) {
  const a = Math.cos(yaw), b = Math.sin(yaw);
  const c = Math.cos(pitch), d = Math.sin(pitch);
  const mobile = innerWidth < 800;
  const sx = Math.min(w/(mobile ? 10.1 : 9.52), h/6.3);
  // Leave room for the higher silhouette as the user pitches toward a side view.
  const extra = Math.abs(yaw-.644)*1.5 + Math.abs(pitch-.77)*2.4;
  const sy = Math.min(h/((mobile ? 8.95 : 7.96)+extra), sx*1.09);
  const cx = mobile ? w*.5 : w*.535, cy = h*(mobile ? .558 : .545);
  const pixel = 1/Math.sqrt(sx*sy);
  return {
    sx,sy,cx,cy,pixel,a,b,c,d,
    radius: Math.max(5.2,Math.min(11, .093/pixel)),
    line: Math.max(2.4,Math.min(4.7,.04/pixel)),
    project({x,y,z}) {
      return [cx+sx*(x*a-z*b), cy+sy*((x*b+z*a)*d-y*c)];
    }
  };
}
