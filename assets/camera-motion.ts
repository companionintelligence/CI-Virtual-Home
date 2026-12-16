// Camera-space smoothing for a single continuous move. This runs once per
// segment and aspect. No previous frame, clock, or samples across a cut.
import type { V3 } from './shot-probe.js';

type Pose = { eye: V3; target: V3; fov: number };
const tau = 2*Math.PI;

// Three centred box passes approximate a Gaussian in linear time. Extend a
// moving end along its tangent. At a stop reflect time instead, so velocity
// decays to zero over the filter window, not just the last pair of samples.
function smooth(input: Float64Array, radius: number, stopStart: boolean, stopEnd: boolean) {
  const n = input.length - 1;
  const r = Math.min(Math.round(radius), n);
  let a = input.slice(), b = new Float64Array(n + 1);
  for (let pass = 0; pass < 3; pass++) {
    const at = (i: number) => {
      if (i<0) return stopStart ? a[-i] : 2*a[0]-a[-i];
      if (i>n) return stopEnd ? a[2*n-i] : 2*a[n]-a[2*n-i];
      return a[i];
    };
    let sum = 0;
    for (let i=-r; i<=r; i++) sum += at(i);
    b[0] = sum/(2*r+1);
    for (let i = 1; i <= n; i++) {
      sum += at(i+r)-at(i-r-1);
      b[i] = sum/(2*r+1);
    }
    [a,b] = [b,a];
  }
  // Keep the exact rest pose on both sides of the join.
  const width = Math.min(n, 5*r+1);
  const start = input[0]-a[0], end = input[n]-a[n];
  for (let i=0; i<width; i++) {
    const u = i/width, w = 1-u*u*u*(10+u*(-15+6*u));
    a[i] += start*w;
    a[n-i] += end*w;
  }
  a[0] = input[0]; a[n] = input[n];
  return a;
}

// Solve the cubic spline derivative equations once. Adjacent pieces share
// velocity AND acceleration. An adjoining static shot requires a zero slope.
function channel(values: Float64Array, radius: number, stopStart: boolean, stopEnd: boolean) {
  const a = smooth(values, radius, stopStart, stopEnd);
  const n = a.length-1;
  const slope = new Float64Array(n+1), factor = new Float64Array(n+1);
  if (!stopStart) slope[0] = a[1]-a[0];
  if (!stopEnd) slope[n] = a[n]-a[n-1];
  for (let i=1; i<n; i++) {
    factor[i] = 1/(4-factor[i-1]);
    slope[i] = (3*(a[i+1]-a[i-1])-slope[i-1])*factor[i];
  }
  for (let i=n-1; i>0; i--) slope[i] -= factor[i]*slope[i+1];
  return (i: number, u: number) => {
    const v = 1-u;
    return a[i] + u*u*(3-2*u)*(a[i+1]-a[i]) + u*v*(v*slope[i]-u*slope[i+1]);
  };
}

export function cameraMotion(seconds: number, at: (t: number) => Pose, kind: 'shot'|'walk'|'intro') {
  if (!(seconds > 0)) return () => at(0);
  const n = Math.max(6, Math.ceil(seconds*24));
  const hz = n/seconds;
  const [x,y,z,yaw,pitch,range,lens] = Array.from({length:7}, () => new Float64Array(n+1));
  for (let i=0; i<=n; i++) {
    const {eye:e, target:g, fov} = at(i/n);
    x[i] = e[0]; y[i] = e[1]; z[i] = e[2];
    const dx = g[0]-e[0], dy = g[1]-e[1], dz = g[2]-e[2];
    const heading = Math.atan2(dx,dz);
    yaw[i] = i ? heading + tau*Math.round((yaw[i-1]-heading)/tau) : heading;
    pitch[i] = Math.atan2(dy,Math.hypot(dx,dz));
    range[i] = Math.hypot(dx,dy,dz);
    lens[i] = fov;
  }
  if (kind !== 'walk') {
    // Anticipate the extra width a narrow frame will need before the
    // appliance comes into view. Release it gradually after the reveal.
    const end = lens[n];
    const step = Math.max(13, Math.abs(end-lens[0])/seconds)/hz;
    for (let i=1; i<=n; i++) lens[i] = Math.max(lens[i],lens[i-1]-step);
    for (let i=n-1; i>=0; i--) lens[i] = Math.max(lens[i],lens[i+1]-step);
    if (kind==='intro') {
      for (let i=0; i<=n; i++) lens[i] = Math.min(lens[i], end+(n-i)*step);
    }
  }
  const curve = (v: Float64Array, sigma: number) => channel(v, sigma*hz-.5, kind==='walk', kind!=='shot');
  const px = curve(x,.132), py = curve(y,.132), pz = curve(z,.132);
  const pan = curve(yaw,.345), tilt = curve(pitch,.345), reach = curve(range,.132);
  // Story walks interpolate FOV with smoothstep, whose peak acceleration is
  // 6 |ΔFOV| / duration². Use the wider lens filter for steep zooms only.
  const gentleWalk = kind === 'walk' && 6 * Math.abs(lens[n] - lens[0]) / (seconds * seconds) < 140;
  const zoom = curve(lens, gentleWalk ? .16 : .32);
  return (t: number): Pose => {
    const f = Math.max(0,Math.min(1,t))*n;
    const i = Math.min(n-1,Math.floor(f)), u = f-i;
    const eye: V3 = [px(i,u),py(i,u),pz(i,u)];
    const a = pan(i,u), b = tilt(i,u), d = Math.max(.01,reach(i,u)), h = d*Math.cos(b);
    const target: V3 = [eye[0]+h*Math.sin(a),eye[1]+d*Math.sin(b),eye[2]+h*Math.cos(a)];
    return { eye, target, fov: zoom(i,u) };
  };
}

// Keep the reference frame used by path overlays plus the current screen.
// Resizing a window should never leave a copy per intermediate aspect.
type Motion = ReturnType<typeof cameraMotion>;
export function motionCache() {
  const paths = new WeakMap<object, { wide?: Motion; other?: Motion; aspect?: number }>();
  return (key: object, aspect: number, make: () => Motion) => {
    let cache = paths.get(key);
    if (!cache) { cache = {}; paths.set(key,cache); }
    if (aspect===16/9) return cache.wide ??= make();
    if (cache.aspect!==aspect) {
      cache.other = make();
      cache.aspect = aspect;
    }
    return cache.other!;
  };
}
