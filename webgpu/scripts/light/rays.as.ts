// Follows rays through a home and gathers light along them, four boxes or triangles at a time. `layOut` in rays.ts puts the lists in the memory that all
// threads share; after a change here run `node scripts/build-wasm.mjs`.

const NODE: usize = 128, PACK: usize = 144, CROWN: usize = 128, SKIN: usize = 64, POINT: usize = 64, WAY: usize = 24, LAMP: usize = 432, SPOTS: i32 = 32, CURVE: f32 = 512, CURVES: i32 = 514, HOURS: i32 = 8;
const THIN: i32 = 1, CLOTH: i32 = 2, MIRROR: i32 = 4, LAND: i32 = 8, CHARTED: i32 = 16, BOTH: i32 = 1, SHADE: i32 = 2, NOWHERE: i32 = 0xffffff;
const NEAREST: i32 = 0, BLOCKED: i32 = 1, PANES: i32 = 2, CROWNS: i32 = 3;
/** Metres between a point and its surface, how near something is that a point lies against, and how near all is that a point sees which cannot be seen from the room. */
const LIFT: f32 = 0.002, TOUCHING: f32 = 0.03, GAP: f32 = 0.6, EDGE: f32 = 1e-5, AWAY: f32 = 1e4;
/** In place of the share of its rays that a point lost: it is to look around again. */
const AGAIN: i32 = 255;

let nodes: usize, packs: usize, flags: usize, loose: usize, owner: usize, places: usize, paneNodes: usize, panes: usize, through: usize, crownNodes: usize, crowns: usize;
let at: usize, facing: usize, marks: usize, skin: usize, texels: usize, lamps: usize, suns: usize, curves: usize, kinds: usize;
let ends: usize, blind: usize, stand: usize, direct: usize, light0: usize, light1: usize, out: usize, noise: usize, ways: usize, keptRays: usize, lastRays: usize;
let windows: usize, aims: usize, closed: usize, width: i32, columns: i32, rows: i32, ground: i32, crowned: i32, away: i32, sky: i32, unseen: i32, lampCount: i32, windowCount: i32, kept: i32, last: i32, around: i32, up: i32;
let gridX: f32, gridZ: f32, step: f32;
let stack: usize, lanes: usize, views: usize, spreads: usize;

/** Takes the addresses and numbers in `list`, and 4 KB that no other thread uses. */
export function open(list: usize, scratch: usize): void {
  nodes = load<u32>(list); packs = load<u32>(list, 4); flags = load<u32>(list, 8); loose = load<u32>(list, 12); owner = load<u32>(list, 16); places = load<u32>(list, 20); paneNodes = load<u32>(list, 24); panes = load<u32>(list, 28); through = load<u32>(list, 32); crownNodes = load<u32>(list, 36); crowns = load<u32>(list, 40);
  at = load<u32>(list, 44); facing = load<u32>(list, 48); marks = load<u32>(list, 52); skin = load<u32>(list, 56); texels = load<u32>(list, 60); lamps = load<u32>(list, 64); suns = load<u32>(list, 68); curves = load<u32>(list, 72); kinds = load<u32>(list, 76);
  ends = load<u32>(list, 80); blind = load<u32>(list, 84); stand = load<u32>(list, 88); direct = load<u32>(list, 92); light0 = load<u32>(list, 96); light1 = load<u32>(list, 100); out = load<u32>(list, 104); noise = load<u32>(list, 108); ways = load<u32>(list, 112); keptRays = load<u32>(list, 116); lastRays = load<u32>(list, 120); windows = load<u32>(list, 124); aims = load<u32>(list, 128); closed = load<u32>(list, 132);
  const n = list + 136;
  width = load<i32>(n); columns = load<i32>(n, 4); rows = load<i32>(n, 8); ground = load<i32>(n, 12); crowned = load<i32>(n, 16); away = load<i32>(n, 20); sky = load<i32>(n, 24); unseen = load<i32>(n, 28); lampCount = load<i32>(n, 32); windowCount = load<i32>(n, 36); kept = load<i32>(n, 40); last = load<i32>(n, 44); around = load<i32>(n, 48); up = load<i32>(n, 52);
  gridX = load<f32>(n, 56); gridZ = load<f32>(n, 60); step = load<f32>(n, 64);
  lanes = scratch; stack = scratch + 32; views = scratch + 2048; spreads = scratch + 2560;
}

// @ts-ignore: decorator
@inline function all(x: f32): v128 { return f32x4.splat(x); }
// @ts-ignore: decorator
@inline function sum(a: v128, b: v128): v128 { return f32x4.add(a, b); }
// @ts-ignore: decorator
@inline function minus(a: v128, b: v128): v128 { return f32x4.sub(a, b); }
// @ts-ignore: decorator
@inline function times(a: v128, b: v128): v128 { return f32x4.mul(a, b); }
// @ts-ignore: decorator
@inline function dot(ax: v128, ay: v128, az: v128, bx: v128, by: v128, bz: v128): v128 { return sum(sum(times(ax, bx), times(ay, by)), times(az, bz)); }
// @ts-ignore: decorator
@inline function inverse(x: f32): f32 { return <f32>1 / (abs(x) < 1e-12 ? <f32>1e-12 : x); }
/** A number from 0 to 1 that always belongs to the same pair. */
function fraction(a: i32, b: i32): f32 {
  let h: u32 = (<u32>a ^ <u32>b * 0x9e3779b1) * 0x85ebca6b;
  h ^= h >>> 13; h *= 0xc2b2ae35;
  return <f32>((h ^ h >>> 16) >>> 8) * <f32>(1.0 / 16777216);
}

/** What the last ray met. */
export let distance: f32 = 0;
export let triangle: i32 = -1;
export let back: bool = false;
let hitU: f32, hitV: f32;
/** The light that is left of the last ray after panes and crowns, and the point of the crown that caught it, or -1. */
let clear: f32, crown: i32;

/** Goes through a tree along a ray. One function for all four questions, spelled out for each by the compiler. */
// @ts-ignore: decorator
@inline function walk(kind: i32, root: usize, groups: usize, ox: f32, oy: f32, oz: f32, dx: f32, dy: f32, dz: f32, reach: f32, salt: i32, lamp: i32, own: f32): bool {
  const ix = inverse(dx), iy = inverse(dy), iz = inverse(dz), nx: usize = ix >= 0 ? 0 : 48, ny: usize = iy >= 0 ? 16 : 64, nz: usize = iz >= 0 ? 32 : 80, fx: usize = 48 - nx, fy: usize = 80 - ny, fz: usize = 112 - nz;
  const px = all(ox), py = all(oy), pz = all(oz), sx = all(ix), sy = all(iy), sz = all(iz), vx = all(dx), vy = all(dy), vz = all(dz), none = all(0);
  let best = reach, depth = stack, link = 0, found = -1, caught = reach;
  for (;;) {
    if (link >= 0) {
      const n = root + (<usize>link << 7);
      const near = f32x4.pmax(f32x4.pmax(times(minus(v128.load(n + nx), px), sx), times(minus(v128.load(n + ny), py), sy)), f32x4.pmax(times(minus(v128.load(n + nz), pz), sz), none));
      const far = f32x4.pmin(f32x4.pmin(times(minus(v128.load(n + fx), px), sx), times(minus(v128.load(n + fy), py), sy)), f32x4.pmin(times(minus(v128.load(n + fz), pz), sz), all(best)));
      let mask = i32x4.bitmask(f32x4.le(near, far));
      if (mask != 0) {
        let first = ctz(mask);
        mask &= mask - 1;
        if (mask != 0) {
          v128.store(lanes, near);
          let t = load<f32>(lanes + (first << 2));
          do {
            const k = ctz(mask), s = load<f32>(lanes + (k << 2));
            mask &= mask - 1;
            if (s < t) { store<i32>(depth, load<i32>(n + (first << 2), 96)); store<f32>(depth, t, 4); first = k; t = s; }
            else { store<i32>(depth, load<i32>(n + (k << 2), 96)); store<f32>(depth, s, 4); }
            depth += 8;
          } while (mask != 0);
        }
        link = load<i32>(n + (first << 2), 96);
        continue;
      }
    } else if (kind == CROWNS) {
      const c = groups + <usize>(-1 - link) * CROWN, kx = v128.load(c, 48), ky = v128.load(c, 64), kz = v128.load(c, 80), x = times(minus(px, v128.load(c)), kx), y = times(minus(py, v128.load(c, 16)), ky), z = times(minus(pz, v128.load(c, 32)), kz), ex = times(vx, kx), ey = times(vy, ky), ez = times(vz, kz);
      const a = dot(ex, ey, ez, ex, ey, ez), b = dot(x, y, z, ex, ey, ez), square = minus(times(b, b), times(a, minus(dot(x, y, z, x, y, z), all(1))));
      let mask = i32x4.bitmask(f32x4.gt(square, none));
      if (mask != 0) {
        const half = f32x4.sqrt(square), t0 = f32x4.pmax(f32x4.div(minus(f32x4.neg(b), half), a), none), t1 = f32x4.pmin(f32x4.div(minus(half, b), a), all(reach));
        mask &= i32x4.bitmask(f32x4.gt(t1, t0));
        v128.store(lanes, times(minus(t0, t1), v128.load(c, 96))); v128.store(lanes, t0, 16);
        for (; mask != 0; mask &= mask - 1) {
          const k = <usize>ctz(mask) << 2, passes = Mathf.exp(load<f32>(lanes + k)), from = load<f32>(lanes + k, 16);
          if (salt < 0) clear *= passes;
          else if (from < caught) { const point = load<i32>(c + k, 112); if (fraction(salt, point) >= passes) { caught = from; crown = point; } }
        }
      }
    } else {
      const g = <usize>(-1 - link), p = groups + g * PACK, ax = v128.load(p, 48), ay = v128.load(p, 64), az = v128.load(p, 80), bx = v128.load(p, 96), by = v128.load(p, 112), bz = v128.load(p, 128);
      const hx = minus(times(vy, bz), times(vz, by)), hy = minus(times(vz, bx), times(vx, bz)), hz = minus(times(vx, by), times(vy, bx)), det = dot(ax, ay, az, hx, hy, hz), per = f32x4.div(all(1), det);
      const tx = minus(px, v128.load(p)), ty = minus(py, v128.load(p, 16)), tz = minus(pz, v128.load(p, 32)), u4 = times(dot(tx, ty, tz, hx, hy, hz), per);
      const qx = minus(times(ty, az), times(tz, ay)), qy = minus(times(tz, ax), times(tx, az)), qz = minus(times(tx, ay), times(ty, ax)), v4 = times(dot(vx, vy, vz, qx, qy, qz), per), t4 = times(dot(bx, by, bz, qx, qy, qz), per);
      let mask = i32x4.bitmask(v128.and(v128.and(v128.and(f32x4.ge(u4, all(-EDGE)), f32x4.ge(v4, all(-EDGE))), f32x4.le(sum(u4, v4), all(1 + EDGE))), v128.and(f32x4.gt(t4, none), f32x4.lt(t4, all(best)))));
      if (mask != 0) {
        v128.store(lanes, t4);
        for (; mask != 0; mask &= mask - 1) {
          const k = <usize>ctz(mask), i = g << 2 | k, t = load<f32>(lanes + (k << 2));
          if (kind == PANES) { if (reach - t >= own) clear *= load<f32>(through + (i << 2)); continue; }
          if (kind == NEAREST && t >= best) continue;
          if (kind == BLOCKED && (((load<u8>(flags + i) & CLOTH) != 0 && reach - t < own) || load<i16>(owner + (i << 1)) == lamp)) continue;
          const slips = <f32>load<u8>(loose + i);
          if (kind == BLOCKED) { if (slips == 0) return true; clear *= slips * <f32>(1.0 / 255); continue; }
          if (slips != 0 && fraction(salt, <i32>i) * 255 < slips) continue;
          best = t; found = <i32>i;
          v128.store(lanes, u4, 16); hitU = load<f32>(lanes + (k << 2), 16);
          v128.store(lanes, v4, 16); hitV = load<f32>(lanes + (k << 2), 16);
          v128.store(lanes, det, 16); back = load<f32>(lanes + (k << 2), 16) < 0;
        }
      }
    }
    for (;;) {
      if (depth == stack) { if (kind == NEAREST) { triangle = found; distance = best; } return found >= 0; }
      depth -= 8;
      if (load<f32>(depth, 4) < best) break;
    }
    link = load<i32>(depth);
  }
  return false;
}

/** Finds the nearest solid thing within `reach`. `salt` decides which thin leaves the ray slips through. */
export function nearest(ox: f32, oy: f32, oz: f32, dx: f32, dy: f32, dz: f32, reach: f32, salt: i32): bool { return walk(NEAREST, nodes, packs, ox, oy, oz, dx, dy, dz, reach, salt, -2, 0); }
/**
 * Share of light that arrives from something `reach` away. A `lamp` does not stand in its own light, and neither does its shade, nor a pane, up to `own` metres
 * from it.
 */
function arrives(ox: f32, oy: f32, oz: f32, dx: f32, dy: f32, dz: f32, reach: f32, lamp: i32, own: f32): f32 {
  clear = 1;
  if (walk(BLOCKED, nodes, packs, ox, oy, oz, dx, dy, dz, reach, 0, lamp, own)) return 0;
  walk(PANES, paneNodes, panes, ox, oy, oz, dx, dy, dz, reach, 0, -2, own);
  walk(CROWNS, crownNodes, crowns, ox, oy, oz, dx, dy, dz, reach, -1, -2, 0);
  return clear;
}
/** Share of light that panes and crowns let through on the way. With a `salt` of 0 or more a crown either catches the ray, and `crown` names its point, or lets all of it pass. */
export function pass(ox: f32, oy: f32, oz: f32, dx: f32, dy: f32, dz: f32, reach: f32, salt: i32): f32 {
  clear = 1; crown = -1;
  walk(PANES, paneNodes, panes, ox, oy, oz, dx, dy, dz, reach, 0, -2, 0);
  walk(CROWNS, crownNodes, crowns, ox, oy, oz, dx, dy, dz, reach, salt, -2, 0);
  return clear;
}

/** Where the last ray that was followed ended, the share of light that comes back along it, and how far off the first thing was. */
let end: i32, share: f32, met: f32;

/** Follows a ray to the point whose light it brings. */
function follow(ox: f32, oy: f32, oz: f32, dx: f32, dy: f32, dz: f32, seed: i32): void {
  // Below zero it would mean that crowns only dim the ray.
  const salt = seed & 0x7fffffff;
  share = 1;
  for (let turns = 0; ; turns++) {
    const found = nearest(ox, oy, oz, dx, dy, dz, AWAY, salt), t = distance, hit = <usize>triangle, u = hitU, v = hitV, behind = back;
    if (turns == 0) met = t;
    share *= pass(ox, oy, oz, dx, dy, dz, t, salt);
    if (crown >= 0) { end = crown; return; }
    if (!found) { end = dy > 0 ? sky + cellOf(dx, dy, dz) : away; return; }
    const kind = <i32>load<u8>(flags + hit);
    if (behind && (kind & (THIN | CLOTH)) == 0) { end = NOWHERE; if (turns == 0) met = -1; return; }
    if ((kind & MIRROR) != 0 && turns < 4) {
      const p = packs + (hit >> 2) * PACK + ((hit & 3) << 2), ax = load<f32>(p, 48), ay = load<f32>(p, 64), az = load<f32>(p, 80), bx = load<f32>(p, 96), by = load<f32>(p, 112), bz = load<f32>(p, 128);
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const per = <f32>1 / sqrt(nx * nx + ny * ny + nz * nz);
      nx *= per; ny *= per; nz *= per;
      const turn = <f32>2 * (dx * nx + dy * ny + dz * nz);
      ox += dx * t + nx * <f32>1e-4; oy += dy * t + ny * <f32>1e-4; oz += dz * t + nz * <f32>1e-4; dx -= nx * turn; dy -= ny * turn; dz -= nz * turn;
      share *= 0.92;
      continue;
    }
    if ((kind & LAND) != 0) {
      const i = <i32>floor((ox + dx * t - gridX) / step + fraction(salt, 1)), j = <i32>floor((oz + dz * t - gridZ) / step + fraction(salt, 2));
      end = i < 0 || j < 0 || i >= columns || j >= rows ? away : ground + j * columns + i;
      return;
    }
    const o = places + hit * 24, w = <f32>1 - u - v;
    if ((kind & CHARTED) != 0) {
      const x = load<f32>(o) * w + load<f32>(o, 8) * u + load<f32>(o, 16) * v + fraction(salt, 1), y = load<f32>(o, 4) * w + load<f32>(o, 12) * u + load<f32>(o, 20) * v + fraction(salt, 2), p = load<i32>(texels + (<usize>(<i32>y * width + <i32>x) << 2));
      end = p < 0 ? NOWHERE : p;
      return;
    }
    const pick = fraction(salt, 3);
    end = <i32>load<f32>(o + (pick < u ? 8 : pick < u + v ? 16 : 0));
    return;
  }
}

/** The cell of the sky that a ray going up leaves through. */
function cellOf(x: f32, y: f32, z: f32): i32 {
  const row = <i32>(Mathf.asin(min(<f32>1, y)) * <f32>(2 / Math.PI) * <f32>up), turn = <i32>((Mathf.atan2(z, x) * <f32>(0.5 / Math.PI) + 1) * <f32>around) % around;
  return min(up - 1, row) * around + turn;
}

// Two directions across a normal.
let ax: f32, ay: f32, az: f32, bx: f32, by: f32, bz: f32;
function across(x: f32, y: f32, z: f32): void {
  const sign: f32 = z >= 0 ? 1 : -1, a = <f32>-1 / (sign + z), b = x * y * a;
  ax = 1 + sign * x * x * a; ay = sign * b; az = -sign * x; bx = b; by = sign + y * y * a; bz = -y;
}

// Where the point at hand looks from, and how its rays are turned, and shifted within their share of the view, against those of others.
let ox: f32, oy: f32, oz: f32, nx: f32, ny: f32, nz: f32, cosine: f32, sine: f32, shift: f32, both: bool;
function stood(p: i32, salt: i32): void {
  const a = at + <usize>p * 12, n = facing + <usize>p * 12, turn = fraction(p, salt) * <f32>(2 * Math.PI);
  ox = load<f32>(a); oy = load<f32>(a, 4); oz = load<f32>(a, 8); nx = load<f32>(n); ny = load<f32>(n, 4); nz = load<f32>(n, 8);
  both = (load<u8>(marks + p) & BOTH) != 0; cosine = Mathf.cos(turn); sine = Mathf.sin(turn); shift = fraction(p, salt + 4);
  across(nx, ny, nz);
}

// Windows are small and much brighter than a room, so a part of the rays is aimed at those that a point can see. Every ray counts by how likely any of the
// ways to choose it was, so it makes no difference to the mean which window is aimed at.
const WINDOW: usize = 64, AIMS: i32 = 8, SHARES: i32 = 32, VIEW: usize = 32, SPREAD: usize = 72;
/** Outdoors against a room, as a guess, and how much of the light a window must bring to be worth it. */
const BRIGHTER: f32 = 30, WORTH: f32 = 2e-4;
/** Shares of the rays that are spread over the whole view, and how many windows get the rest. */
let evenly: i32, aimed: i32;

// Rows of eight numbers each: what is needed to tell whether a direction leads through a window, and how likely it is then.
// @ts-ignore: decorator
@inline function row(k: i32, i: i32): usize { return views + <usize>k * VIEW + (<usize>i << 2); }
const PLANE: i32 = 0, OUTX: i32 = 1, OUTY: i32 = 2, OUTZ: i32 = 3, WIDEX: i32 = 4, WIDEY: i32 = 5, WIDEZ: i32 = 6, HIGHX: i32 = 7, HIGHY: i32 = 8, HIGHZ: i32 = 9, MIDX: i32 = 10, MIDY: i32 = 11, HALFX: i32 = 12, HALFY: i32 = 13, DENSE: i32 = 14;

/** Chooses windows for a point, and the share of its rays that each gets. */
function choose(p: i32): void {
  const to = aims + <usize>p * 32, guess = spreads, ids = spreads + 64;
  memory.fill(to, 0, 32);
  if (p >= ground) return;
  let many = 0;
  for (let w = 0, o = windows; w < windowCount; w++, o += WINDOW) {
    const dx = load<f32>(o) - ox, dy = load<f32>(o, 4) - oy, dz = load<f32>(o, 8) - oz, plane = dx * load<f32>(o, 12) + dy * load<f32>(o, 16) + dz * load<f32>(o, 20);
    if (plane < 0.02) continue;
    const hx = load<f32>(o, 48), hy = load<f32>(o, 52), level = dx * nx + dy * ny + dz * nz, most = (both ? abs(level) : level) + hx * abs(load<f32>(o, 24) * nx + load<f32>(o, 28) * ny + load<f32>(o, 32) * nz) + hy * abs(load<f32>(o, 36) * nx + load<f32>(o, 40) * ny + load<f32>(o, 44) * nz);
    if (most <= 0) continue;
    const square = dx * dx + dy * dy + dz * dz, near = square + hx * hy, per = <f32>1 / sqrt(near), part = <f32>(4 / Math.PI) * hx * hy * plane * per / near * min(<f32>1, (max(<f32>0, both ? abs(level) : level) + most) * <f32>0.5 * per);
    if (part < WORTH) continue;
    // The best sixteen, the best first.
    let k = many < 16 ? many++ : 16;
    for (; k > 0 && load<f32>(guess + (<usize>(k - 1) << 2)) < part; k--) if (k < 16) { store<f32>(guess + (<usize>k << 2), load<f32>(guess + (<usize>(k - 1) << 2))); store<i32>(ids + (<usize>k << 2), load<i32>(ids + (<usize>(k - 1) << 2))); }
    if (k < 16) { store<f32>(guess + (<usize>k << 2), part); store<i32>(ids + (<usize>k << 2), w); }
  }
  // Those that can be seen from here.
  let seen = 0, total: f32 = 0;
  for (let k = 0; k < many && seen < AIMS; k++) {
    const w = load<i32>(ids + (<usize>k << 2)), o = windows + <usize>w * WINDOW, part = load<f32>(guess + (<usize>k << 2));
    // The more light it could bring, the smaller the part of it that matters.
    const tests = <i32>min(<f32>48, max(<f32>8, part * 16000)), turn = fraction(p, w * 8 + 100);
    let open = 0;
    for (let i = 0; i < tests; i++) {
      let b = <f32>i * <f32>0.618034 + turn;
      b -= floor(b);
      const a = ((<f32>i + turn) / <f32>tests * 2 - 1) * load<f32>(o, 48); b = (b * 2 - 1) * load<f32>(o, 52);
      const dx = load<f32>(o) + load<f32>(o, 24) * a + load<f32>(o, 36) * b - ox, dy = load<f32>(o, 4) + load<f32>(o, 28) * a + load<f32>(o, 40) * b - oy, dz = load<f32>(o, 8) + load<f32>(o, 32) * a + load<f32>(o, 44) * b - oz, far = sqrt(dx * dx + dy * dy + dz * dz), per = <f32>1 / far;
      if ((both || dx * nx + dy * ny + dz * nz > 0) && !nearest(ox, oy, oz, dx * per, dy * per, dz * per, far, p + i & 0x7fffffff)) open++;
    }
    if (open == 0) continue;
    const worth = part * <f32>open / <f32>tests * BRIGHTER;
    store<f32>(guess + (<usize>seen << 2), worth); store<i32>(ids + (<usize>seen << 2), w); total += worth; seen++;
  }
  if (seen == 0) return;
  // One share for each at least, the rest by how much they bring.
  for (let k = 0; k < seen; k++) store<u32>(to + (<usize>k << 2), (load<i32>(ids + (<usize>k << 2)) << 8) | 1);
  for (let left = <i32>(min(<f32>0.5, total / (1 + total)) * <f32>SHARES + <f32>0.5) - seen; left > 0; left--) {
    let best = 0, most: f32 = -1;
    for (let k = 0; k < seen; k++) { const v = load<f32>(guess + (<usize>k << 2)) / (<f32>(load<u32>(to + (<usize>k << 2)) & 255) + <f32>0.5); if (v > most) { most = v; best = k; } }
    const o = to + (<usize>best << 2);
    store<u32>(o, load<u32>(o) + 1);
  }
}

/** Lays out the windows that the point at hand aims at. */
function aim(p: i32): void {
  evenly = SHARES; aimed = 0;
  for (let k = 0; k < AIMS; k++) {
    const own = load<u32>(aims + <usize>p * 32 + (<usize>k << 2));
    if (own == 0) continue;
    const i = aimed++, shares = <i32>(own & 255), o = windows + <usize>(own >>> 8) * WINDOW, dx = load<f32>(o) - ox, dy = load<f32>(o, 4) - oy, dz = load<f32>(o, 8) - oz, hx = load<f32>(o, 48), hy = load<f32>(o, 52), to = spreads + <usize>i * SPREAD;
    evenly -= shares;
    for (let c = 0; c < 9; c++) store<f32>(row(OUTX + c, i), load<f32>(o + 12 + (<usize>c << 2)));
    const z = dx * load<f32>(o, 12) + dy * load<f32>(o, 16) + dz * load<f32>(o, 20), x = dx * load<f32>(o, 24) + dy * load<f32>(o, 28) + dz * load<f32>(o, 32), y = dx * load<f32>(o, 36) + dy * load<f32>(o, 40) + dz * load<f32>(o, 44);
    store<f32>(row(PLANE, i), z); store<f32>(row(MIDX, i), x); store<f32>(row(MIDY, i), y); store<f32>(row(HALFX, i), hx); store<f32>(row(HALFY, i), hy);
    // A rectangle as seen from the point, after Urena, Fajardo and King: "An area-preserving parametrization for spherical rectangles", 2013.
    const x0 = <f64>(x - hx), x1 = <f64>(x + hx), y0 = <f64>(y - hy), y1 = <f64>(y + hy), zz = <f64>z * z, n0 = 1 / Math.sqrt(zz + y0 * y0), n1 = 1 / Math.sqrt(zz + x1 * x1), n2 = 1 / Math.sqrt(zz + y1 * y1), n3 = 1 / Math.sqrt(zz + x0 * x0);
    const b0 = -y0 * n0, b1 = y1 * n2, g0 = Math.acos(-b0 * x1 * n1), g1 = Math.acos(-b1 * x1 * n1), g2 = Math.acos(b1 * x0 * n3), g3 = Math.acos(b0 * x0 * n3), turn = 2 * Math.PI - g2 - g3, whole = g0 + g1 - turn;
    store<f64>(to, x0); store<f64>(to, x1, 8); store<f64>(to, y0, 16); store<f64>(to, y1, 24); store<f64>(to, <f64>z, 32); store<f64>(to, b0, 40); store<f64>(to, b1, 48); store<f64>(to, turn, 56); store<f64>(to, whole, 64);
    store<f32>(row(DENSE, i), <f32>(<f64>shares / <f64>SHARES * (both ? 2 * Math.PI : Math.PI) / whole));
  }
  // The rest of the rows leads nowhere.
  for (let i = aimed; i < AIMS; i++) for (let k = 0; k <= DENSE; k++) store<f32>(row(k, i), 0);
}

/** The way of the last ray that was cast, and how much it counts. */
let wayX: f32, wayY: f32, wayZ: f32, counts: f32;

/** Casts a ray, and finds out how much it counts. */
// @ts-ignore: decorator
@inline function cast(dx: f32, dy: f32, dz: f32, rise: f32, salt: i32): void {
  wayX = dx; wayY = dy; wayZ = dz; counts = 1;
  if (aimed > 0) {
    let dense: f32 = 0;
    for (let half = 0; half < (aimed > 4 ? 8 : 4); half += 4) {
      const x = all(dx), y = all(dy), z = all(dz), toward = dot(v128.load(row(OUTX, half)), v128.load(row(OUTY, half)), v128.load(row(OUTZ, half)), x, y, z), t = f32x4.div(v128.load(row(PLANE, half)), toward);
      const a = f32x4.abs(minus(times(dot(v128.load(row(WIDEX, half)), v128.load(row(WIDEY, half)), v128.load(row(WIDEZ, half)), x, y, z), t), v128.load(row(MIDX, half)))), b = f32x4.abs(minus(times(dot(v128.load(row(HIGHX, half)), v128.load(row(HIGHY, half)), v128.load(row(HIGHZ, half)), x, y, z), t), v128.load(row(MIDY, half))));
      const through = v128.and(v128.and(f32x4.gt(toward, all(0)), f32x4.le(a, v128.load(row(HALFX, half)))), f32x4.le(b, v128.load(row(HALFY, half)))), own = v128.and(through, v128.load(row(DENSE, half)));
      dense += f32x4.extract_lane(own, 0) + f32x4.extract_lane(own, 1) + f32x4.extract_lane(own, 2) + f32x4.extract_lane(own, 3);
    }
    const flat = abs(rise);
    counts = flat / (<f32>evenly / <f32>SHARES * flat + dense);
  }
  const low: f32 = rise < 0 ? 2 * LIFT : 0;
  follow(ox - nx * low, oy - ny * low, oz - nz * low, dx, dy, dz, salt);
}

/** Casts one of the rays that are spread over the whole view as level light falls. A leaf sees both ways. */
// @ts-ignore: decorator
@inline function spread(ray: usize, per: f32, salt: i32): void {
  let u = (load<f32>(ray) + shift) * per, side: f32 = 1;
  if (both) { u *= 2; if (u >= 1) { u -= 1; side = -1; } }
  const c = load<f32>(ray, 4), s = load<f32>(ray, 8), r = sqrt(u), up = sqrt(max(<f32>1e-10, <f32>1 - u)) * side, x = r * (c * cosine - s * sine), y = r * (c * sine + s * cosine);
  cast(ax * x + bx * y + nx * up, ay * x + by * y + ny * up, az * x + bz * y + nz * up, up, salt);
}

/** Casts one of the rays that are spread evenly over window `k`; false if the surface faces away from there. */
// @ts-ignore: decorator
@inline function peer(k: i32, i: i32, per: f32, salt: i32): bool {
  const o = spreads + <usize>k * SPREAD, u = (<f64>i + shift) * per, z = load<f64>(o, 32), b0 = load<f64>(o, 40), turn = load<f64>(o, 56);
  let v = <f64>i * 0.6180339887498949 + shift * 7 + sine;
  v -= Math.floor(v);
  const angle = u * load<f64>(o, 64) + turn, f = (Math.cos(angle) * b0 - load<f64>(o, 48)) / Math.sin(angle), c = Math.min(1, Math.max(-1, (f > 0 ? 1 : -1) / Math.sqrt(f * f + b0 * b0))), x = Math.min(load<f64>(o, 8), Math.max(load<f64>(o), c * z / Math.sqrt(1 - c * c))), dd = x * x + z * z;
  const y0 = load<f64>(o, 16), y1 = load<f64>(o, 24), h0 = y0 / Math.sqrt(dd + y0 * y0), h1 = y1 / Math.sqrt(dd + y1 * y1), h = h0 + v * (h1 - h0), hh = h * h, y = hh < 1 - 1e-9 ? h * Math.sqrt(dd / (1 - hh)) : y1, long = 1 / Math.sqrt(dd + y * y), fx = <f32>(x * long), fy = <f32>(y * long), fz = <f32>(z * long);
  const dx = load<f32>(row(OUTX, k)) * fz + load<f32>(row(WIDEX, k)) * fx + load<f32>(row(HIGHX, k)) * fy, dy = load<f32>(row(OUTY, k)) * fz + load<f32>(row(WIDEY, k)) * fx + load<f32>(row(HIGHY, k)) * fy, dz = load<f32>(row(OUTZ, k)) * fz + load<f32>(row(WIDEZ, k)) * fx + load<f32>(row(HIGHZ, k)) * fy, rise = dx * nx + dy * ny + dz * nz;
  if (!both && rise <= 0) return false;
  cast(dx, dy, dz, rise, salt);
  return true;
}

/** Keeps where the first rays of a point end, how much of its view is blind, and how much of it ends within reach. */
function look(p: i32): void {
  if (p >= away && p < unseen) return;
  stood(p, 7); choose(p); aim(p);
  const even = kept / SHARES * evenly, list = keptRays + (<usize>((evenly - SHARES / 2) * kept) << 4), seed = p * 0x2545f491;
  let to = ends + (<usize>(p * kept) << 2), lost = 0, within = 0;
  for (let i = 0; i < even; i++, to += 4) {
    spread(list + (<usize>i << 4), <f32>1 / <f32>even, seed + i);
    if (met < TOUCHING) lost++;
    if (met < GAP) within++;
    keep(to, seed + i);
  }
  for (let k = 0, i = even; k < aimed; k++) for (let j = 0, own = kept / SHARES * shares(p, k); j < own; j++, i++, to += 4) {
    if (peer(k, j, <f32>1 / <f32>own, seed + i)) keep(to, seed + i); else store<u32>(to, away);
  }
  store<u8>(blind + p, <u8>min(254, <i32>(<f32>lost / <f32>even * 255 + 0.5)));
  store<u8>(closed + p, <u8>(<f32>within / <f32>even * 255 + 0.5));
}
// @ts-ignore: decorator
@inline function shares(p: i32, k: i32): i32 { return load<u8>(aims + <usize>p * 32 + (<usize>k << 2)); }
/** Keeps the end of the last ray, and in the top eight bits half of how much its light counts. */
// @ts-ignore: decorator
@inline function keep(to: usize, salt: i32): void { store<u32>(to, <u32>end | <u32>min(<f32>255, share * counts * <f32>127.5 + fraction(salt, 5)) << 24); }

// Toward the spot last asked for.
let toX: f32, toY: f32, toZ: f32, far: f32;
/** Light from one spot of a lamp of one candela, if nothing stood in between. */
function beam(lamp: usize, i: i32, closest: f32, alike: bool, curve: usize): f32 {
  const s = lamp + 48 + <usize>i * 12, dx = load<f32>(s) - ox, dy = load<f32>(s, 4) - oy, dz = load<f32>(s, 8) - oz, square = dx * dx + dy * dy + dz * dz, long = max(sqrt(square), <f32>1e-6), per = <f32>1 / long, rise = (dx * nx + dy * ny + dz * nz) * per, lit = both ? abs(rise) / 2 : rise;
  if (lit <= 0) return 0;
  const turned = -(dx * load<f32>(lamp, 12) + dy * load<f32>(lamp, 16) + dz * load<f32>(lamp, 20)) * per, along = min(<f32>1, alike ? abs(turned) : max(<f32>0, turned)) * CURVE, place = floor(along), here = curve + (<usize>place << 2), a = load<f32>(here);
  toX = dx * per; toY = dy * per; toZ = dz * per; far = long;
  return (a + (load<f32>(here, 4) - a) * (along - place)) * lit / max(square, closest);
}

/** Light straight from lamps, fires and the sun. */
function shine(p: i32): void {
  if (p >= away && p < unseen) return;
  stood(p, 7);
  const o = direct + <usize>p * POINT, shaded = (load<u8>(marks + p) & SHADE) != 0, leafy = p >= crowned && p < away;
  for (let l = 0, lamp = lamps; l < lampCount; l++, lamp += LAMP) {
    const cx = load<f32>(lamp) - ox, cy = load<f32>(lamp, 4) - oy, cz = load<f32>(lamp, 8) - oz, square = cx * cx + cy * cy + cz * cz, radius = load<f32>(lamp, 28), rise = cx * nx + cy * ny + cz * nz;
    if ((!both && rise <= -radius) || (shaded && square < 0.36)) continue;
    const candela = load<f32>(lamp, 24), closest = radius * radius / 4, peak = candela / max(square, closest);
    if (peak < 0.03) continue;
    // Which way a kind of lamp shines: up and down alike, or down alone; and whether it is a fire.
    const kind = <i32>load<f32>(lamp, 32), curve = curves + (<usize>(kind * CURVES) << 2), sort = load<u8>(kinds + kind), alike = (sort & 1) != 0;
    let total: f32 = 0, seen: f32 = 0, open: f32 = 0, weighed: f32 = 0;
    const few = peak * max(abs(rise) / sqrt(square), <f32>0.1) > 4 ? 4 : 2;
    for (let round = 0; round < 2; round++) {
      for (let i = round == 0 ? 0 : few, last = round == 0 ? few : SPOTS; i < last; i++) {
        const g = beam(lamp, i, closest, alike, curve);
        if (g <= 0) continue;
        weighed += g;
        const low: f32 = both && toX * nx + toY * ny + toZ * nz < 0 ? 2 * LIFT : 0, part = arrives(ox - nx * low, oy - ny * low, oz - nz * low, toX, toY, toZ, far - <f32>1e-3, l, 0.6);
        if (part > 0) { open += g; seen += g * part; }
      }
      // The first few agree, so the rest would too.
      if (round == 0 && (open == 0 || open >= weighed * <f32>0.9999)) break;
    }
    if (seen <= 0) continue;
    for (let i = 0; i < SPOTS; i++) total += beam(lamp, i, closest, alike, curve);
    const lux = candela * total / <f32>SPOTS * seen / weighed;
    if ((sort & 2) != 0) { store<f32>(o, load<f32>(o, 24) + lux, 24); continue; }
    const r = load<f32>(lamp, 36), g = load<f32>(lamp, 40), b = load<f32>(lamp, 44), gray = lux * (<f32>0.2126 * r + <f32>0.7152 * g + <f32>0.0722 * b) / max(sqrt(square), <f32>1e-6), w = ways + <usize>p * WAY;
    store<f32>(o, load<f32>(o, 12) + lux * r, 12); store<f32>(o, load<f32>(o, 16) + lux * g, 16); store<f32>(o, load<f32>(o, 20) + lux * b, 20);
    store<f32>(w, load<f32>(w, 12) + gray * cx, 12); store<f32>(w, load<f32>(w, 16) + gray * cy, 16); store<f32>(w, load<f32>(w, 20) + gray * cz, 20);
  }
  for (let h = 0; h < HOURS; h++) {
    const s = suns + <usize>h * 12, sx = load<f32>(s), sy = load<f32>(s, 4), sz = load<f32>(s, 8), toward = sx * nx + sy * ny + sz * nz, lit = leafy ? <f32>0.5 : both ? abs(toward) / 2 : toward, low: f32 = both && toward < 0 ? 2 * LIFT : 0;
    if (lit <= 0 || sy <= 0) continue;
    store<f32>(o + (<usize>h << 2), lit * arrives(ox - nx * low, oy - ny * low, oz - nz * low, sx, sy, sz, AWAY, -2, 0), 32);
  }
}

/** One more bounce for everything: what the kept rays bring back from the light of the last round. */
function bounce(p: i32, light: usize, next: usize): void {
  const o = <usize>p * POINT, own = direct + o, to = next + o;
  if ((p >= away && p < unseen) || load<u8>(blind + p) == 255) {
    if (p >= away && p < unseen) memory.copy(to, own, POINT); else memory.fill(to, 0, POINT);
    return;
  }
  let s0 = all(0), s1 = all(0), s2 = all(0), s3 = all(0), lost = 0;
  for (let i = ends + (<usize>(p * kept) << 2), last = i + (<usize>kept << 2); i < last; i += 4) {
    const packed = load<u32>(i);
    if ((packed & NOWHERE) == NOWHERE) { lost += packed >>> 24; continue; }
    const e = <usize>load<i32>(stand + (<usize>(packed & NOWHERE) << 2)) * POINT, from = light + e, own = skin + e, part = all(<f32>(packed >>> 24) * <f32>(1.0 / 127.5)), w1 = v128.load(own, 16), gray = times(v128.shuffle<f32>(w1, w1, 3, 3, 3, 3), part);
    s0 = sum(s0, times(times(v128.load(from), v128.load(own)), part)); s1 = sum(s1, times(times(v128.load(from, 16), w1), part));
    s0 = sum(s0, times(v128.load(own, 32), part)); s1 = sum(s1, times(v128.load(own, 48), part));
    s2 = sum(s2, times(v128.load(from, 32), gray)); s3 = sum(s3, times(v128.load(from, 48), gray));
  }
  const per = all(<f32>1 / max(<f32>1, <f32>kept - <f32>lost * <f32>(1.0 / 127.5)));
  v128.store(to, sum(v128.load(own), times(s0, per))); v128.store(to, sum(v128.load(own, 16), times(s1, per)), 16); v128.store(to, sum(v128.load(own, 32), times(s2, per)), 32); v128.store(to, sum(v128.load(own, 48), times(s3, per)), 48);
}

// Sums over the rays of the last look: the light of each part, its squares, and where day and lamps shine from.
let s0: v128, s1: v128, s2: v128, s3: v128, q0: v128, q1: v128, q2: v128, dayWay: v128, lampWay: v128, lost: f32;
/** Adds what the last ray brought. */
function add(light: usize): void {
  if (end == NOWHERE) { lost += counts; return; }
  const e = <usize>load<i32>(stand + (<usize>end << 2)) * POINT, from = light + e, own = skin + e, part = all(share * counts), w1 = v128.load(own, 16), gray = times(v128.shuffle<f32>(w1, w1, 3, 3, 3, 3), part);
  const v0 = times(sum(times(v128.load(from), v128.load(own)), v128.load(own, 32)), part), v1 = times(sum(times(v128.load(from, 16), w1), v128.load(own, 48)), part), v2 = times(v128.load(from, 32), gray), v3 = times(v128.load(from, 48), gray);
  const day = <f32>0.2126 * f32x4.extract_lane(v0, 0) + <f32>0.7152 * f32x4.extract_lane(v0, 1) + <f32>0.0722 * f32x4.extract_lane(v0, 2), lamp = <f32>0.2126 * f32x4.extract_lane(v0, 3) + <f32>0.7152 * f32x4.extract_lane(v1, 0) + <f32>0.0722 * f32x4.extract_lane(v1, 1);
  const grays = f32x4(day, lamp, f32x4.extract_lane(v1, 2), f32x4.extract_lane(v1, 3)), way = f32x4(wayX, wayY, wayZ, 0);
  s0 = sum(s0, v0); s1 = sum(s1, v1); s2 = sum(s2, v2); s3 = sum(s3, v3);
  q0 = sum(q0, times(grays, grays)); q1 = sum(q1, times(v2, v2)); q2 = sum(q2, times(v3, v3));
  dayWay = sum(dayWay, times(way, all(day))); lampWay = sum(lampWay, times(way, all(lamp)));
}

// @ts-ignore: decorator
@inline function off(squares: v128, mean: v128, per: v128): v128 { return f32x4.sqrt(times(f32x4.pmax(minus(times(squares, per), times(mean, mean)), all(0)), per)); }

/** The last look around, at everything lit by all bounces. */
function gather(p: i32, light: usize): void {
  if (p >= crowned || load<u8>(blind + p) == 255) return;
  stood(p, 13); aim(p);
  const none = all(0), seed = p * 0x2545f491, even = last / SHARES * evenly, list = lastRays + (<usize>((evenly - SHARES / 2) * last) << 4);
  s0 = none; s1 = none; s2 = none; s3 = none; q0 = none; q1 = none; q2 = none; dayWay = none; lampWay = none; lost = 0;
  let i = 0;
  for (; i < even; i++) { spread(list + (<usize>i << 4), <f32>1 / <f32>even, seed ^ i + 0x5bd1); add(light); }
  for (let k = 0; k < aimed; k++) for (let j = 0, own = last / SHARES * shares(p, k); j < own; j++, i++) if (peer(k, j, <f32>1 / <f32>own, seed ^ i + 0x5bd1)) add(light);
  const per = all(<f32>1 / max(<f32>1, <f32>last - lost)), m0 = times(s0, per), m1 = times(s1, per), m2 = times(s2, per), m3 = times(s3, per);
  const grays = f32x4(<f32>0.2126 * f32x4.extract_lane(m0, 0) + <f32>0.7152 * f32x4.extract_lane(m0, 1) + <f32>0.0722 * f32x4.extract_lane(m0, 2), <f32>0.2126 * f32x4.extract_lane(m0, 3) + <f32>0.7152 * f32x4.extract_lane(m1, 0) + <f32>0.0722 * f32x4.extract_lane(m1, 1), f32x4.extract_lane(m1, 2), f32x4.extract_lane(m1, 3));
  const o = <usize>p * POINT, to = out + o, spread = noise + <usize>p * 48, w = ways + <usize>p * WAY, one = f32x4.extract_lane(per, 0);
  v128.store(to, m0); v128.store(to, m1, 16); v128.store(to, m2, 32); v128.store(to, m3, 48);
  // How far off each mean may still be.
  v128.store(spread, off(q0, grays, per)); v128.store(spread, off(q1, m2, per), 16); v128.store(spread, off(q2, m3, per), 32);
  store<f32>(w, f32x4.extract_lane(dayWay, 0) * one); store<f32>(w, f32x4.extract_lane(dayWay, 1) * one, 4); store<f32>(w, f32x4.extract_lane(dayWay, 2) * one, 8);
  store<f32>(w, load<f32>(w, 12) + f32x4.extract_lane(lampWay, 0) * one, 12); store<f32>(w, load<f32>(w, 16) + f32x4.extract_lane(lampWay, 1) * one, 16); store<f32>(w, load<f32>(w, 20) + f32x4.extract_lane(lampWay, 2) * one, 20);
}

/** Works through a range of points: 0 looks around, after the first turn only for points marked `AGAIN`, 1 takes the light that comes straight from its sources, 2 lets it bounce, 3 gathers it. */
export function run(what: i32, from: i32, to: i32, turn: i32): void {
  const light = (turn & 1) == 0 ? light0 : light1, next = (turn & 1) == 0 ? light1 : light0;
  if (what == 0) for (let p = from; p < to; p++) { if (turn == 0 || <i32>load<u8>(blind + p) == AGAIN) look(p); }
  else if (what == 1) for (let p = from; p < to; p++) shine(p);
  else if (what == 2) for (let p = from; p < to; p++) bounce(p, light, next);
  else for (let p = from; p < to; p++) gather(p, light);
}
