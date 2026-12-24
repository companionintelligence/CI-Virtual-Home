// A small CPU path tracer for the light bake (scripts/photoreal/bake-light.mts): a binned-SAH BVH over world-space triangles in
// shared memory, and one worker job per probe or reflection texel. No dependency; seeded per job, so a bake is reproducible
// however its jobs land on the workers.
import { parentPort, workerData, isMainThread } from 'node:worker_threads';

export type Mesh = { pos: Float32Array; albedo: Float32Array; emit: Float32Array; twoSided: Uint8Array };
export type Bvh = { bounds: Float32Array; meta: Int32Array; order: Int32Array };

const shared = (bytes: number) => new SharedArrayBuffer(bytes);

export function buildBvh(pos: Float32Array): Bvh {
  const n = pos.length / 9, cen = new Float32Array(n * 3), lo = new Float32Array(n * 3), hi = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) {
    const p = pos[i * 9 + a], q = pos[i * 9 + 3 + a], r = pos[i * 9 + 6 + a];
    lo[i * 3 + a] = Math.min(p, q, r); hi[i * 3 + a] = Math.max(p, q, r); cen[i * 3 + a] = (lo[i * 3 + a] + hi[i * 3 + a]) / 2;
  }
  const order = new Int32Array(shared(n * 4)); for (let i = 0; i < n; i++) order[i] = i;
  const bounds = new Float32Array(shared(n * 2 * 6 * 4)), meta = new Int32Array(shared(n * 2 * 2 * 4));   // meta: [first | left, count (0 = inner)]
  let nodes = 1; const BINS = 16, stack = [[0, 0, n]];
  const cnt = new Int32Array(BINS), bb = new Float64Array(BINS * 6), rA = new Float64Array(BINS);
  const area = (b: ArrayLike<number>, o: number) => { const x = b[o + 3] - b[o], y = b[o + 4] - b[o + 1], z = b[o + 5] - b[o + 2]; return x < 0 ? 0 : x * y + y * z + z * x; };
  while (stack.length) {
    const [node, from, to] = stack.pop()!, B = node * 6;
    const nb = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], cb = nb.slice();
    for (let k = from; k < to; k++) { const t = order[k] * 3; for (let a = 0; a < 3; a++) { nb[a] = Math.min(nb[a], lo[t + a]); nb[a + 3] = Math.max(nb[a + 3], hi[t + a]); cb[a] = Math.min(cb[a], cen[t + a]); cb[a + 3] = Math.max(cb[a + 3], cen[t + a]); } }
    for (let a = 0; a < 6; a++) bounds[B + a] = nb[a];
    const count = to - from;
    let best = Infinity, axis = -1, split = 0;
    if (count > 4) for (let a = 0; a < 3; a++) {
      const w = cb[a + 3] - cb[a]; if (w < 1e-6) continue;
      cnt.fill(0); for (let b = 0; b < BINS; b++) for (let c = 0; c < 3; c++) { bb[b * 6 + c] = Infinity; bb[b * 6 + c + 3] = -Infinity; }
      const s = BINS / w * .9999;
      for (let k = from; k < to; k++) { const t = order[k] * 3, b = ((cen[t + a] - cb[a]) * s) | 0; cnt[b]++; for (let c = 0; c < 3; c++) { bb[b * 6 + c] = Math.min(bb[b * 6 + c], lo[t + c]); bb[b * 6 + c + 3] = Math.max(bb[b * 6 + c + 3], hi[t + c]); } }
      const g = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; let c = 0;
      const grow = (b: number) => { for (let q = 0; q < 3; q++) { g[q] = Math.min(g[q], bb[b * 6 + q]); g[q + 3] = Math.max(g[q + 3], bb[b * 6 + q + 3]); } c += cnt[b]; };
      for (let b = BINS - 1; b > 0; b--) { grow(b); rA[b] = c * area(g, 0); }
      g.fill(Infinity, 0, 3); g.fill(-Infinity, 3, 6); c = 0;
      for (let b = 0; b < BINS - 1; b++) { grow(b); if (!c || c === count) continue; const cost = c * area(g, 0) + rA[b + 1]; if (cost < best) { best = cost; axis = a; split = b; } }
    }
    if (axis < 0 || (best >= count * area(nb, 0) && count <= 12)) { meta[node * 2] = from; meta[node * 2 + 1] = count; continue; }
    const s = BINS / (cb[axis + 3] - cb[axis]) * .9999; let i = from, j = to - 1;
    while (i <= j) { if ((((cen[order[i] * 3 + axis] - cb[axis]) * s) | 0) <= split) i++; else { const t = order[i]; order[i] = order[j]; order[j--] = t; } }
    const left = nodes; nodes += 2; meta[node * 2] = left; meta[node * 2 + 1] = 0;
    stack.push([left, from, i], [left + 1, i, to]);
  }
  return { bounds, meta, order };
}

export function createTracer(m: Mesh, b: Bvh) {
  const { pos } = m, { bounds, meta, order } = b, stack = new Int32Array(96);
  const hit = { t: 0, tri: -1, nx: 0, ny: 0, nz: 0, back: false };
  function slab(n: number, ox: number, oy: number, oz: number, ix: number, iy: number, iz: number, far: number) {
    const o = n * 6;
    let a = (bounds[o] - ox) * ix, c = (bounds[o + 3] - ox) * ix, t0 = a < c ? a : c, t1 = a < c ? c : a;
    a = (bounds[o + 1] - oy) * iy; c = (bounds[o + 4] - oy) * iy; if (a > c) { const q = a; a = c; c = q; } if (a > t0) t0 = a; if (c < t1) t1 = c;
    a = (bounds[o + 2] - oz) * iz; c = (bounds[o + 5] - oz) * iz; if (a > c) { const q = a; a = c; c = q; } if (a > t0) t0 = a; if (c < t1) t1 = c;
    return t1 >= Math.max(t0, 0) && t0 < far ? t0 : Infinity;
  }
  /** nearest hit (or any hit, `any`) from 0.1 mm to `far` */
  function trace(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, far: number, any = false) {
    const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12);
    let sp = 0, best = far, tri = -1; stack[sp++] = 0;
    while (sp) {
      const n = stack[--sp], c = meta[n * 2 + 1], f = meta[n * 2];
      if (c) for (let k = f; k < f + c; k++) {
        const p = order[k] * 9, ax = pos[p], ay = pos[p + 1], az = pos[p + 2];
        const ux = pos[p + 3] - ax, uy = pos[p + 4] - ay, uz = pos[p + 5] - az, vx = pos[p + 6] - ax, vy = pos[p + 7] - ay, vz = pos[p + 8] - az;
        const px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx, det = ux * px + uy * py + uz * pz;
        if (det > -1e-14 && det < 1e-14) continue;
        const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
        const qx = ty * uz - tz * uy, qy = tz * ux - tx * uz, qz = tx * uy - ty * ux, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue;
        const t = (vx * qx + vy * qy + vz * qz) * inv;
        if (t > 1e-4 && t < best) { best = t; tri = order[k]; if (any) return true; }
      } else {
        const a = slab(f, ox, oy, oz, ix, iy, iz, best), d = slab(f + 1, ox, oy, oz, ix, iy, iz, best);
        if (a < d) { if (d < Infinity) stack[sp++] = f + 1; stack[sp++] = f; } else { if (a < Infinity) stack[sp++] = f; if (d < Infinity) stack[sp++] = f + 1; }
      }
    }
    if (tri < 0) return false;
    if (any) return true;
    const p = tri * 9, ux = pos[p + 3] - pos[p], uy = pos[p + 4] - pos[p + 1], uz = pos[p + 5] - pos[p + 2], vx = pos[p + 6] - pos[p], vy = pos[p + 7] - pos[p + 1], vz = pos[p + 8] - pos[p + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = 1 / Math.hypot(nx, ny, nz);
    nx *= l; ny *= l; nz *= l; hit.back = nx * dx + ny * dy + nz * dz > 0; if (hit.back) { nx = -nx; ny = -ny; nz = -nz; }
    hit.t = best; hit.tri = tri; hit.nx = nx; hit.ny = ny; hit.nz = nz;
    return true;
  }
  return { trace, hit };
}

export type Light = { sunDir: number[]; sun: number[]; sky: number[][]; skyScale: number };
export type Job = { points: Float32Array; rays: number; bounces: number; light: Light; mode: 'probe' | 'octa'; size: number };

export function mulberry(a: number) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

if (!isMainThread && workerData?.photoreal) {
  const { mesh, bvh } = workerData, { trace, hit } = createTracer(mesh, bvh), { albedo, emit, twoSided } = mesh as Mesh;
  const L = [0, 0, 0]; let inside = 0, backs = 0;
  // radiance arriving along one ray, in L; `inside` = 1 when it came off a surface, 0 when it is the open sky
  function radiance(rnd: () => number, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, light: Light, bounces: number) {
    let r = 1, g = 1, b = 1; L[0] = L[1] = L[2] = 0; inside = 0;
    for (let k = 0; k <= bounces; k++) {
      if (!trace(ox, oy, oz, dx, dy, dz, 400)) {
        const [top, hor, ground] = light.sky, up = dy >= 0, q = up ? Math.pow(dy, .55) : Math.min(1, -dy * 4), to = up ? top : ground, s = light.skyScale;
        L[0] += r * s * (hor[0] + (to[0] - hor[0]) * q); L[1] += g * s * (hor[1] + (to[1] - hor[1]) * q); L[2] += b * s * (hor[2] + (to[2] - hor[2]) * q);
        return;
      }
      const t = hit.tri * 3, nx = hit.nx, ny = hit.ny, nz = hit.nz;
      if (k === 0) { inside = 1; if (hit.back && !twoSided[hit.tri]) backs++; }
      L[0] += r * emit[t]; L[1] += g * emit[t + 1]; L[2] += b * emit[t + 2];
      r *= albedo[t]; g *= albedo[t + 1]; b *= albedo[t + 2];
      const x = ox + dx * hit.t + nx * 1e-3, y = oy + dy * hit.t + ny * 1e-3, z = oz + dz * hit.t + nz * 1e-3;
      // the sun is a disc half a degree across: jitter it, so a sunlit patch in the bake has the soft edge the bounce should have
      const s = light.sunDir, j = .009, sx = s[0] + (rnd() - .5) * j, sy = s[1] + (rnd() - .5) * j, sz = s[2] + (rnd() - .5) * j, c = nx * sx + ny * sy + nz * sz;
      if (c > 0 && !trace(x, y, z, sx, sy, sz, 400, true)) { const e = c / Math.PI; L[0] += r * light.sun[0] * e; L[1] += g * light.sun[1] * e; L[2] += b * light.sun[2] * e; }
      if (k >= 2) { const p = Math.min(.95, Math.max(r, g, b)); if (rnd() > p) return; r /= p; g /= p; b /= p; }
      // cosine-weighted bounce: a point on the unit sphere about the normal's tip
      const u = rnd() * 2 - 1, a = rnd() * 6.283185307, w = Math.sqrt(1 - u * u); dx = nx + w * Math.cos(a); dy = ny + w * Math.sin(a); dz = nz + u;
      const l = 1 / (Math.hypot(dx, dy, dz) || 1); dx *= l; dy *= l; dz *= l; ox = x; oy = y; oz = z;
    }
  }
  parentPort!.on('message', ({ from, to, job, out }: { from: number; to: number; job: Job; out: Float32Array }) => {
    const { points, rays, light, bounces } = job;
    for (let i = from; i < to; i++) {
      const rnd = mulberry(i * 2654435761 | 0);
      if (job.mode === 'probe') {                           // 13 floats: c0 rgb, c1x rgb, c1y rgb, c1z rgb, share of rays that met a back face
        const px = points[i * 3], py = points[i * 3 + 1], pz = points[i * 3 + 2], c = new Float64Array(12), turn = rnd() * 6.283185307; backs = 0;
        for (let k = 0; k < rays; k++) {
          const y = 1 - 2 * (k + rnd()) / rays, a = k * 2.399963229 + turn, w = Math.sqrt(Math.max(0, 1 - y * y)), x = w * Math.cos(a), z = w * Math.sin(a);
          radiance(rnd, px, py, pz, x, y, z, light, bounces);
          for (let q = 0; q < 3; q++) { const l = Math.min(L[q], 12); c[q] += l; c[3 + q] += l * x; c[6 + q] += l * y; c[9 + q] += l * z; }
        }
        for (let q = 0; q < 12; q++) out[i * 13 + q] = c[q] / rays * (q < 3 ? Math.PI : 2 * Math.PI);
        out[i * 13 + 12] = backs / rays;
      } else {                                              // octahedral radiance: 4 floats a texel, a = the share that is not open sky
        const S = job.size, room = Math.floor(i / (S * S)), t = i % (S * S), c = [0, 0, 0, 0];
        for (let k = 0; k < rays; k++) {
          let u = ((t % S) + rnd()) / S * 2 - 1, v = (Math.floor(t / S) + rnd()) / S * 2 - 1; let y = 1 - Math.abs(u) - Math.abs(v);
          if (y < 0) { const a = (1 - Math.abs(v)) * (u < 0 ? -1 : 1), b = (1 - Math.abs(u)) * (v < 0 ? -1 : 1); u = a; v = b; }
          const l = 1 / Math.hypot(u, y, v);
          radiance(rnd, points[room * 3], points[room * 3 + 1], points[room * 3 + 2], u * l, y * l, v * l, light, bounces);
          for (let q = 0; q < 3; q++) c[q] += Math.min(L[q], 12); c[3] += inside;
        }
        for (let q = 0; q < 4; q++) out[i * 4 + q] = c[q] / rays;
      }
    }
    parentPort!.postMessage(to - from);
  });
}
