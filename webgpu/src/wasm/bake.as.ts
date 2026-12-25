// The bake of bake.ts in AssemblyScript, four numbers at a time. It takes the same steps in the same order and in the same precision, so both give
// the same bytes: change them together, then run `node scripts/build-wasm.mjs`. See BakeInput there for what the arrays hold.

const WORK: usize = 6 * 4, CHART: usize = 36 * 4, GROUP: usize = 24 * 4, LAMP: usize = 35 * 4, SAMPLES: i32 = 8, CURVE: f32 = 256;
const EDGE: f32 = 1.0 / 1024, SKIN: f32 = 1.0 / 2048, FAINT: f32 = 1.0 / 64, STEEP: f32 = 1048576;

/** For each set of lanes, the bytes that move them to the front. */
const PACK: usize = memory.data<u8>([
  128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 0, 1, 2, 3, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128,
  4, 5, 6, 7, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 0, 1, 2, 3, 4, 5, 6, 7, 128, 128, 128, 128, 128, 128, 128, 128,
  8, 9, 10, 11, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 0, 1, 2, 3, 8, 9, 10, 11, 128, 128, 128, 128, 128, 128, 128, 128,
  4, 5, 6, 7, 8, 9, 10, 11, 128, 128, 128, 128, 128, 128, 128, 128, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 128, 128, 128, 128,
  12, 13, 14, 15, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 0, 1, 2, 3, 12, 13, 14, 15, 128, 128, 128, 128, 128, 128, 128, 128,
  4, 5, 6, 7, 12, 13, 14, 15, 128, 128, 128, 128, 128, 128, 128, 128, 0, 1, 2, 3, 4, 5, 6, 7, 12, 13, 14, 15, 128, 128, 128, 128,
  8, 9, 10, 11, 12, 13, 14, 15, 128, 128, 128, 128, 128, 128, 128, 128, 0, 1, 2, 3, 8, 9, 10, 11, 12, 13, 14, 15, 128, 128, 128, 128,
  4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 128, 128, 128, 128, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
], 16);
/** Four numbers a lane can be read back from. */
const LANES: usize = memory.data(64, 16);

// The input, and room to work in; every list below has space for four more than it needs.
let width: i32, work: usize, charts: usize, boxes: usize, blocks: usize, blockCount: i32, rays: usize, rayCount: i32, reach: f32, lamps: usize, curves: usize, atlas: usize;
let hit: usize, open: usize, glow: usize, total: usize, light: usize, copy: usize, wayX: usize, wayY: usize, wayZ: usize, inside: usize, dark: usize;
let id: usize, left: usize, right: usize, below: usize, above: usize, low: usize, high: usize, near: i32;
// The chart being baked.
let ox: f32, oy: f32, oz: f32, ux: f32, uy: f32, uz: f32, vx: f32, vy: f32, vz: f32, nx: f32, ny: f32, nz: f32, px: f32, py: f32, pz: f32, qx: f32, qy: f32, qz: f32;
let w: i32, h: i32, stride: i32, texels: i32;

let end: usize = 0;
/** Sets aside room for `bytes`, on a 16-byte step. */
export function reserve(bytes: usize): usize {
  const at = ((end == 0 ? __heap_base : end) + 15) & ~15;
  end = at + bytes + 16;
  const pages = <i32>((end + 0xffff) >>> 16) - memory.size();
  if (pages > 0 && memory.grow(pages) < 0) unreachable();
  return at;
}

/** Takes the input and returns where the atlas will be. `most` is the number of texels in the largest chart, its rows filled up to fours. */
export function prepare(across: i32, up: i32, workAt: usize, chartsAt: usize, boxesAt: usize, blocksAt: usize, blockTotal: i32, raysAt: usize, rayTotal: i32, far: f32, lampsAt: usize, curvesAt: usize, most: i32): usize {
  width = across; work = workAt; charts = chartsAt; boxes = boxesAt; blocks = blocksAt; blockCount = blockTotal; rays = raysAt; rayCount = rayTotal; reach = far; lamps = lampsAt; curves = curvesAt;
  const list = (<usize>most + 4) * 4, solids = (<usize>blockTotal * 16 + 4) * 4;
  hit = reserve(list); open = reserve(list); glow = reserve(list); total = reserve(list); light = reserve(list); copy = reserve(list); wayX = reserve(list); wayY = reserve(list); wayZ = reserve(list); inside = reserve(list); dark = reserve(list);
  id = reserve(solids); left = reserve(solids); right = reserve(solids); below = reserve(solids); above = reserve(solids); low = reserve(solids); high = reserve(solids);
  const size = <usize>across * up * 2;
  atlas = reserve(size);
  memory.fill(atlas, 255, size);
  return atlas;
}

// @ts-ignore: decorator
@inline function all(x: f32): v128 { return f32x4.splat(x); }
// @ts-ignore: decorator
@inline function at(list: usize, i: i32): usize { return list + (<usize>i << 2); }
// @ts-ignore: decorator
@inline function fill(list: usize, value: v128, count: i32): void { for (let p = list, stop = at(list, count); p < stop; p += 16) v128.store(p, value); }
/** 1 / x, large but finite for directions that run along a face. */
// @ts-ignore: decorator
@inline function inverse(x: f32): f32 { return abs(x) < SKIN / 4 ? (x < 0 ? -STEEP : STEEP) : 1 / x; }
// @ts-ignore: decorator
@inline function inverses(x: v128): v128 {
  return v128.bitselect(v128.bitselect(all(-STEEP), all(STEEP), f32x4.lt(x, all(0))), f32x4.div(all(1), x), f32x4.lt(f32x4.abs(x), all(SKIN / 4)));
}
/** a · x + b · y + c · z, for four vectors. */
// @ts-ignore: decorator
@inline function along(a: f32, x: v128, b: f32, y: v128, c: f32, z: v128): v128 { return f32x4.add(f32x4.add(f32x4.mul(all(a), x), f32x4.mul(all(b), y)), f32x4.mul(all(c), z)); }
/** The first and last texel an outline touches, widened a little and held to the chart. */
// @ts-ignore: decorator
@inline function first(x: v128): v128 { return f32x4.ceil(f32x4.max(f32x4.sub(x, all(EDGE)), all(0))); }
// @ts-ignore: decorator
@inline function last(x: v128, stop: v128): v128 { return f32x4.floor(f32x4.min(f32x4.add(x, all(EDGE)), stop)); }
/** Which of four boxes touch a stretch of space. */
// @ts-ignore: decorator
@inline function meets(four: usize, x0: v128, y0: v128, z0: v128, x1: v128, y1: v128, z1: v128): v128 {
  return v128.and(
    v128.and(v128.and(f32x4.le(v128.load(four), x1), f32x4.le(v128.load(four, 16), y1)), v128.and(f32x4.le(v128.load(four, 32), z1), f32x4.ge(v128.load(four, 48), x0))),
    v128.and(f32x4.ge(v128.load(four, 64), y0), f32x4.ge(v128.load(four, 80), z0)));
}

/** Lists the solids in a stretch of space that rise above the chart, but not one that holds the lamp at `lamp`. */
function gather(ax: f32, ay: f32, az: f32, ex: f32, ey: f32, ez: f32, lamp: usize): void {
  const x0 = all(ax), y0 = all(ay), z0 = all(az), x1 = all(ex), y1 = all(ey), z1 = all(ez), lx = v128.load32_splat(lamp), ly = v128.load32_splat(lamp, 4), lz = v128.load32_splat(lamp, 8);
  const baseX = all(ox), baseY = all(oy), baseZ = all(oz);
  let found = 0;
  for (let b = 0, bounds = blocks; b < blockCount; b += 4, bounds += GROUP) for (let some = i32x4.bitmask(meets(bounds, x0, y0, z0, x1, y1, z1)); some; some &= some - 1) {
    for (let four = boxes + <usize>(b + ctz(some)) * 4 * GROUP, stop = four + 4 * GROUP; four < stop; four += GROUP) {
      let here = meets(four, x0, y0, z0, x1, y1, z1);
      if (lamp) here = v128.andnot(here, meets(four, lx, ly, lz, lx, ly, lz));
      if (!v128.any_true(here)) continue;
      const rx = f32x4.sub(v128.load(four), baseX), ry = f32x4.sub(v128.load(four, 16), baseY), rz = f32x4.sub(v128.load(four, 32), baseZ);
      const sx = f32x4.sub(v128.load(four, 48), baseX), sy = f32x4.sub(v128.load(four, 64), baseY), sz = f32x4.sub(v128.load(four, 80), baseZ);
      let a = f32x4.mul(all(nx), rx), d = f32x4.mul(all(nx), sx), e = f32x4.mul(all(ny), ry), g = f32x4.mul(all(ny), sy), m = f32x4.mul(all(nz), rz), o = f32x4.mul(all(nz), sz);
      const top = f32x4.add(f32x4.add(f32x4.max(a, d), f32x4.max(e, g)), f32x4.max(m, o)), kept = i32x4.bitmask(v128.and(here, f32x4.gt(top, all(0))));
      if (!kept) continue;
      const pack = v128.load(PACK + (<usize>kept << 4));
      v128.store(at(id, found), v128.swizzle(i32x4.add(i32x4.splat(<i32>four), i32x4(0, 4, 8, 12)), pack));
      v128.store(at(high, found), v128.swizzle(top, pack));
      v128.store(at(low, found), v128.swizzle(f32x4.add(f32x4.add(f32x4.min(a, d), f32x4.min(e, g)), f32x4.min(m, o)), pack));
      a = f32x4.mul(all(px), rx); d = f32x4.mul(all(px), sx); e = f32x4.mul(all(py), ry); g = f32x4.mul(all(py), sy); m = f32x4.mul(all(pz), rz); o = f32x4.mul(all(pz), sz);
      v128.store(at(left, found), v128.swizzle(f32x4.add(f32x4.add(f32x4.min(a, d), f32x4.min(e, g)), f32x4.min(m, o)), pack));
      v128.store(at(right, found), v128.swizzle(f32x4.add(f32x4.add(f32x4.max(a, d), f32x4.max(e, g)), f32x4.max(m, o)), pack));
      a = f32x4.mul(all(qx), rx); d = f32x4.mul(all(qx), sx); e = f32x4.mul(all(qy), ry); g = f32x4.mul(all(qy), sy); m = f32x4.mul(all(qz), rz); o = f32x4.mul(all(qz), sz);
      v128.store(at(below, found), v128.swizzle(f32x4.add(f32x4.add(f32x4.min(a, d), f32x4.min(e, g)), f32x4.min(m, o)), pack));
      v128.store(at(above, found), v128.swizzle(f32x4.add(f32x4.add(f32x4.max(a, d), f32x4.max(e, g)), f32x4.max(m, o)), pack));
      found += popcnt(kept);
    }
  }
  // Nothing passes under 1 and over -1, which rules out the lanes after the last.
  v128.store(at(low, found), all(1)); v128.store(at(high, found), all(-1));
  near = found;
}

/** Marks the texels that lie inside a solid and returns their number. */
function hide(): i32 {
  const lastX = all(<f32>(w - 1)), lastY = all(<f32>(h - 1));
  let hidden = 0;
  fill(inside, i32x4.splat(0), texels);
  for (let n = 0; n < near; n++) {
    if (load<f32>(at(low, n)) >= 0) continue;
    const i0 = <i32>f32x4.extract_lane(first(all(load<f32>(at(left, n)))), 0), i1 = <i32>f32x4.extract_lane(last(all(load<f32>(at(right, n))), lastX), 0), j0 = <i32>f32x4.extract_lane(first(all(load<f32>(at(below, n)))), 0), j1 = <i32>f32x4.extract_lane(last(all(load<f32>(at(above, n))), lastY), 0);
    const box = <usize>load<u32>(at(id, n)), x0 = load<f32>(box) + SKIN, y0 = load<f32>(box, 16) + SKIN, z0 = load<f32>(box, 32) + SKIN, x1 = load<f32>(box, 48) - SKIN, y1 = load<f32>(box, 64) - SKIN, z1 = load<f32>(box, 80) - SKIN;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = ox + vx * <f32>j + ux * <f32>i, y = oy + vy * <f32>j + uy * <f32>i, z = oz + vz * <f32>j + uz * <f32>i, t = at(inside, j * stride + i);
      if (x > x0 && x < x1 && y > y0 && y < y1 && z > z0 && z < z1 && load<i32>(t) == 0) { store<i32>(t, -1); hidden++; }
    }
  }
  return hidden;
}

/** How far each ray gets, on average, as a share of its reach. */
function look(chart: usize): void {
  const tx = load<f32>(chart, 48), ty = load<f32>(chart, 52), tz = load<f32>(chart, 56), bx = load<f32>(chart, 60), by = load<f32>(chart, 64), bz = load<f32>(chart, 68);
  const lastX = all(<f32>(w - 1)), lastY = all(<f32>(h - 1)), zero = all(0), skin = all(SKIN), four = all(4), list = near;
  let free = rayCount;
  for (let r = 0, ray = rays; r < rayCount; r++, ray += 12) {
    const a = load<f32>(ray), b = load<f32>(ray, 4), up = load<f32>(ray, 8), top = all(reach * up), dx = tx * a + bx * b + nx * up, dy = ty * a + by * b + ny * up, dz = tz * a + bz * b + nz * up;
    const alongX = all((dx * px + dy * py + dz * pz) / up), alongY = all((dx * qx + dy * qy + dz * qz) / up), ix = inverse(dx), iy = inverse(dy), iz = inverse(dz);
    const stepX = all(ux * ix), stepY = all(uy * iy), stepZ = all(uz * iz), rowX = vx * ix, rowY = vy * iy, rowZ = vz * iz;
    const faceX: usize = dx < 0 ? 48 : 0, faceY: usize = dy < 0 ? 64 : 16, faceZ: usize = dz < 0 ? 80 : 32;
    let struck = false;
    for (let n = 0; n < list; n += 4) {
      const z0 = f32x4.max(v128.load(at(low, n)), zero), z1 = f32x4.min(v128.load(at(high, n)), top), p = f32x4.mul(z0, alongX), q = f32x4.mul(z1, alongX), s = f32x4.mul(z0, alongY), t = f32x4.mul(z1, alongY);
      const i0 = first(f32x4.sub(v128.load(at(left, n)), f32x4.max(p, q))), i1 = last(f32x4.sub(v128.load(at(right, n)), f32x4.min(p, q)), lastX);
      const j0 = first(f32x4.sub(v128.load(at(below, n)), f32x4.max(s, t))), j1 = last(f32x4.sub(v128.load(at(above, n)), f32x4.min(s, t)), lastY);
      let some = i32x4.bitmask(v128.and(v128.and(f32x4.le(z0, z1), f32x4.le(i0, i1)), f32x4.le(j0, j1)));
      if (!some) continue;
      if (!struck) { struck = true; free--; fill(hit, all(reach), texels); }
      v128.store(LANES, i0); v128.store(LANES, i1, 16); v128.store(LANES, j0, 32); v128.store(LANES, j1, 48);
      for (; some; some &= some - 1) {
        const lane = <usize>ctz(some) << 2, from = load<f32>(LANES + lane), to = all(load<f32>(LANES + lane, 16)), start = <i32>from, stop = <i32>load<f32>(LANES + lane, 16), bottom = <i32>load<f32>(LANES + lane, 32), end = <i32>load<f32>(LANES + lane, 48);
        const box = <usize>load<u32>(at(id, n) + lane), columns = f32x4.add(all(from), f32x4(0, 1, 2, 3));
        const inX = (load<f32>(box + faceX) - ox) * ix, inY = (load<f32>(box + faceY) - oy) * iy, inZ = (load<f32>(box + faceZ) - oz) * iz;
        const outX = (load<f32>(box + 48 - faceX) - ox) * ix, outY = (load<f32>(box + 80 - faceY) - oy) * iy, outZ = (load<f32>(box + 112 - faceZ) - oz) * iz;
        for (let j = bottom; j <= end; j++) {
          const y = <f32>j, x = rowX * y, m = rowY * y, o = rowZ * y, eX = all(inX - x), eY = all(inY - m), eZ = all(inZ - o), lX = all(outX - x), lY = all(outY - m), lZ = all(outZ - o);
          for (let i = start, t = at(hit, j * stride + start), column = columns; i <= stop; i += 4, t += 16, column = f32x4.add(column, four)) {
            const c = f32x4.mul(stepX, column), d = f32x4.mul(stepY, column), e = f32x4.mul(stepZ, column);
            const enter = f32x4.max(f32x4.max(f32x4.sub(eX, c), f32x4.sub(eY, d)), f32x4.sub(eZ, e)), leave = f32x4.min(f32x4.min(f32x4.sub(lX, c), f32x4.sub(lY, d)), f32x4.sub(lZ, e));
            const met = v128.and(v128.and(f32x4.le(enter, leave), f32x4.gt(leave, skin)), f32x4.le(column, to)), before = v128.load(t);
            v128.store(t, v128.bitselect(f32x4.min(before, f32x4.max(enter, zero)), before, met));
          }
        }
      }
    }
    if (struck) for (let t = 0; t < texels; t += 4) v128.store(at(open, t), f32x4.add(v128.load(at(open, t)), v128.load(at(hit, t))));
  }
  const rest = all(<f32>free * reach), norm = all(1 / (<f32>rayCount * reach)), one = all(1);
  for (let t = 0; t < texels; t += 4) v128.store(at(open, t), f32x4.min(f32x4.mul(f32x4.add(v128.load(at(open, t)), rest), norm), one));
}

/** The light a lamp gives each texel when nothing is in the way. Returns the most of it. */
function shine(lamp: usize, cx: f32, cy: f32, cz: f32, rise: f32): f32 {
  const fx = load<f32>(lamp, 12), fy = load<f32>(lamp, 16), fz = load<f32>(lamp, 20), candela = all(load<f32>(lamp, 24)), fade = all(load<f32>(lamp, 28)), soft = all(load<f32>(lamp, 32)), curve = curves + (<usize>load<f32>(lamp, 36) << 2);
  const stepX = all(ux), stepY = all(uy), stepZ = all(uz), height = all(rise), zero = all(0), one = all(1), edgeX = all(<f32>(w - 1));
  let most = zero;
  for (let j = 0, t = 0; j < h; j++) {
    const row = <f32>j, jx = all(cx - vx * row), jy = all(cy - vy * row), jz = all(cz - vz * row);
    for (let i = 0, column = f32x4(0, 1, 2, 3); i < w; i += 4, t += 4, column = f32x4.add(column, all(4))) {
      const x = f32x4.sub(jx, f32x4.mul(stepX, column)), y = f32x4.sub(jy, f32x4.mul(stepY, column)), z = f32x4.sub(jz, f32x4.mul(stepZ, column));
      const square = f32x4.add(f32x4.add(f32x4.mul(x, x), f32x4.mul(y, y)), f32x4.mul(z, z)), per = f32x4.div(one, f32x4.sqrt(square)), cosine = f32x4.neg(f32x4.mul(along(fx, x, fy, y, fz, z), per));
      const place = f32x4.mul(f32x4.min(f32x4.max(cosine, zero), one), all(CURVE)), step = f32x4.floor(place), entry = i32x4.shl(i32x4.trunc_sat_f32x4_s(step), 2);
      const p0 = curve + i32x4.extract_lane(entry, 0), p1 = curve + i32x4.extract_lane(entry, 1), p2 = curve + i32x4.extract_lane(entry, 2), p3 = curve + i32x4.extract_lane(entry, 3);
      const here = f32x4(load<f32>(p0), load<f32>(p1), load<f32>(p2), load<f32>(p3)), next = f32x4(load<f32>(p0, 4), load<f32>(p1, 4), load<f32>(p2, 4), load<f32>(p3, 4));
      const beam = f32x4.add(here, f32x4.mul(f32x4.sub(next, here), f32x4.sub(place, step))), edge = f32x4.mul(square, fade), window = f32x4.max(f32x4.sub(one, f32x4.mul(edge, edge)), zero);
      const lux = f32x4.div(f32x4.mul(f32x4.mul(f32x4.mul(candela, beam), f32x4.mul(window, window)), f32x4.mul(height, per)), f32x4.add(square, soft));
      v128.store(at(light, t), lux);
      v128.store(at(total, t), f32x4.add(v128.load(at(total, t)), lux));
      most = f32x4.max(most, v128.and(lux, f32x4.le(column, edgeX)));
    }
  }
  return max(max(f32x4.extract_lane(most, 0), f32x4.extract_lane(most, 1)), max(f32x4.extract_lane(most, 2), f32x4.extract_lane(most, 3)));
}

/** Marks with `bit` the texels that cannot see the point (sx, sy, sz) of a lamp. */
function shade(sx: f32, sy: f32, sz: f32, bit: v128): void {
  const gx = sx - ox, gy = sy - oy, gz = sz - oz, top = gx * nx + gy * ny + gz * nz;
  // Part of a lamp can be below the surface's own horizon.
  if (top <= SKIN) { for (let t = 0; t < texels; t += 4) v128.store(at(dark, t), v128.or(v128.load(at(dark, t)), bit)); return; }
  const lx = all(gx * px + gy * py + gz * pz), ly = all(gx * qx + gy * qy + gz * qz), height = all(top), limit = all(top * 0.9990234375), lastX = all(<f32>(w - 1)), lastY = all(<f32>(h - 1)), zero = all(0), list = near;
  let ready = false;
  for (let n = 0; n < list; n += 4) {
    const z0 = f32x4.max(v128.load(at(low, n)), zero), z1 = f32x4.min(v128.load(at(high, n)), limit), above0 = f32x4.le(z0, z1);
    if (!v128.any_true(above0)) continue;
    const p = f32x4.div(height, f32x4.sub(height, z0)), q = f32x4.div(height, f32x4.sub(height, z1));
    const x0 = f32x4.sub(v128.load(at(left, n)), lx), x1 = f32x4.sub(v128.load(at(right, n)), lx), y0 = f32x4.sub(v128.load(at(below, n)), ly), y1 = f32x4.sub(v128.load(at(above, n)), ly);
    const i0 = first(f32x4.add(lx, f32x4.min(f32x4.mul(x0, p), f32x4.mul(x0, q)))), i1 = last(f32x4.add(lx, f32x4.max(f32x4.mul(x1, p), f32x4.mul(x1, q))), lastX);
    const j0 = first(f32x4.add(ly, f32x4.min(f32x4.mul(y0, p), f32x4.mul(y0, q)))), j1 = last(f32x4.add(ly, f32x4.max(f32x4.mul(y1, p), f32x4.mul(y1, q))), lastY);
    let some = i32x4.bitmask(v128.and(v128.and(above0, f32x4.le(i0, i1)), f32x4.le(j0, j1)));
    if (!some) continue;
    if (!ready) {
      ready = true;
      const stepX = all(ux), stepY = all(uy), stepZ = all(uz);
      for (let j = 0, t = 0; j < h; j++) {
        const row = <f32>j, jx = all(gx - vx * row), jy = all(gy - vy * row), jz = all(gz - vz * row);
        for (let i = 0, column = f32x4(0, 1, 2, 3); i < w; i += 4, t += 4, column = f32x4.add(column, all(4))) {
          v128.store(at(wayX, t), inverses(f32x4.sub(jx, f32x4.mul(stepX, column)))); v128.store(at(wayY, t), inverses(f32x4.sub(jy, f32x4.mul(stepY, column)))); v128.store(at(wayZ, t), inverses(f32x4.sub(jz, f32x4.mul(stepZ, column))));
        }
      }
    }
    v128.store(LANES, i0); v128.store(LANES, i1, 16); v128.store(LANES, j0, 32); v128.store(LANES, j1, 48);
    for (; some; some &= some - 1) {
      const lane = <usize>ctz(some) << 2, from = load<f32>(LANES + lane), to = all(load<f32>(LANES + lane, 16)), start = <i32>from, stop = <i32>load<f32>(LANES + lane, 16), end = <i32>load<f32>(LANES + lane, 48);
      const box = <usize>load<u32>(at(id, n) + lane), columns = f32x4.add(all(from), f32x4(0, 1, 2, 3));
      const ax = all(load<f32>(box) - sx), ay = all(load<f32>(box, 16) - sy), az = all(load<f32>(box, 32) - sz), ex = all(load<f32>(box, 48) - sx), ey = all(load<f32>(box, 64) - sy), ez = all(load<f32>(box, 80) - sz);
      for (let j = <i32>load<f32>(LANES + lane, 32); j <= end; j++) for (let i = start, t = j * stride + start, column = columns; i <= stop; i += 4, t += 4, column = f32x4.add(column, all(4))) {
        // Along the way from the texel (-1) to the lamp (0).
        const x = v128.load(at(wayX, t)), y = v128.load(at(wayY, t)), z = v128.load(at(wayZ, t)), a = f32x4.mul(ax, x), b = f32x4.mul(ex, x), d = f32x4.mul(ay, y), e = f32x4.mul(ey, y), m = f32x4.mul(az, z), o = f32x4.mul(ez, z);
        const enter = f32x4.max(f32x4.max(f32x4.min(a, b), f32x4.min(d, e)), f32x4.min(m, o)), leave = f32x4.min(f32x4.min(f32x4.max(a, b), f32x4.max(d, e)), f32x4.max(m, o));
        const met = v128.and(v128.and(f32x4.le(enter, leave), f32x4.gt(leave, all(SKIN - 1))), v128.and(f32x4.lt(enter, all(-SKIN)), f32x4.le(column, to)));
        v128.store(at(dark, t), v128.or(v128.load(at(dark, t)), v128.and(met, bit)));
      }
    }
  }
}

/** Light that arrives past every solid, against all that would arrive in an empty room. */
function illuminate(chart: usize, from: i32, count: i32): void {
  fill(total, all(0), texels);
  for (let l = 0, lamp = lamps + <usize>from * LAMP; l < count; l++, lamp += LAMP) {
    const x = load<f32>(lamp), y = load<f32>(lamp, 4), z = load<f32>(lamp, 8), cx = x - ox, cy = y - oy, cz = z - oz, rise = cx * nx + cy * ny + cz * nz;
    if (rise <= SKIN) continue;
    if (shine(lamp, cx, cy, cz, rise) <= FAINT) { for (let t = 0; t < texels; t += 4) v128.store(at(glow, t), f32x4.add(v128.load(at(glow, t)), v128.load(at(light, t)))); continue; }
    fill(dark, i32x4.splat(0), texels);
    const spread = load<f32>(lamp, 40);
    gather(min(load<f32>(chart, 96), x - spread), min(load<f32>(chart, 100), y - spread), min(load<f32>(chart, 104), z - spread), max(load<f32>(chart, 108), x + spread), max(load<f32>(chart, 112), y + spread), max(load<f32>(chart, 116), z + spread), lamp);
    for (let s = 0, point = lamp + 44; s < SAMPLES; s++, point += 12) shade(load<f32>(point), load<f32>(point, 4), load<f32>(point, 8), i32x4.splat(1 << s));
    for (let t = 0; t < texels; t += 4) {
      const seen = f32x4.sub(all(1), f32x4.mul(f32x4.convert_i32x4_s(i8x16.popcnt(v128.load(at(dark, t)))), all(1.0 / <f32>SAMPLES)));
      v128.store(at(glow, t), f32x4.add(v128.load(at(glow, t)), f32x4.mul(v128.load(at(light, t)), seen)));
    }
  }
  for (let t = 0; t < texels; t += 4) {
    const sum = v128.load(at(total, t));
    v128.store(at(glow, t), v128.bitselect(f32x4.min(f32x4.div(v128.load(at(glow, t)), sum), all(1)), all(1), f32x4.gt(sum, all(FAINT))));
  }
}

/** Points inside a solid are never seen, but filtering would pull their value into view, so they copy a visible neighbor. */
function reveal(values: usize): void {
  for (let t = 0; t < texels; t += 4) v128.store(at(values, t), v128.bitselect(all(-1), v128.load(at(values, t)), v128.load(at(inside, t))));
  const up = <usize>stride << 2;
  for (let pass = 0; pass < 3; pass++) {
    memory.copy(copy, values, <usize>texels << 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const t = j * stride + i, p = at(copy, t);
      if (load<f32>(p) >= 0) continue;
      let sum: f32 = 0, around = 0;
      if (i > 0 && load<f32>(p - 4) >= 0) { sum += load<f32>(p - 4); around++; }
      if (i < w - 1 && load<f32>(p + 4) >= 0) { sum += load<f32>(p + 4); around++; }
      if (j > 0 && load<f32>(p - up) >= 0) { sum += load<f32>(p - up); around++; }
      if (j < h - 1 && load<f32>(p + up) >= 0) { sum += load<f32>(p + up); around++; }
      if (around > 0) store<f32>(at(values, t), sum / <f32>around);
    }
  }
  for (let t = 0; t < texels; t += 4) { const v = v128.load(at(values, t)); v128.store(at(values, t), v128.bitselect(all(0.5), v, f32x4.lt(v, all(0)))); }
}

/** Bakes one chart into the atlas. */
export function bake(c: i32): void {
  const job = work + <usize>c * WORK, chart = charts + <usize>c * CHART;
  w = load<i32>(job, 8); h = load<i32>(job, 12); stride = (w + 3) & ~3; texels = stride * h;
  ox = load<f32>(chart); oy = load<f32>(chart, 4); oz = load<f32>(chart, 8); ux = load<f32>(chart, 12); uy = load<f32>(chart, 16); uz = load<f32>(chart, 20); vx = load<f32>(chart, 24); vy = load<f32>(chart, 28); vz = load<f32>(chart, 32);
  nx = load<f32>(chart, 36); ny = load<f32>(chart, 40); nz = load<f32>(chart, 44); px = load<f32>(chart, 72); py = load<f32>(chart, 76); pz = load<f32>(chart, 80); qx = load<f32>(chart, 84); qy = load<f32>(chart, 88); qz = load<f32>(chart, 92);
  gather(load<f32>(chart, 120), load<f32>(chart, 124), load<f32>(chart, 128), load<f32>(chart, 132), load<f32>(chart, 136), load<f32>(chart, 140), 0);
  const hidden = hide(), seen = hidden < w * h;
  fill(open, all(0), texels); fill(glow, all(0), texels);
  if (seen) { look(chart); illuminate(chart, load<i32>(job, 16), load<i32>(job, 20)); }
  for (let channel = 0; channel < 2; channel++) {
    const values = channel == 0 ? open : glow;
    if (hidden) reveal(values);
    for (let j = 0, row = atlas + (<usize>load<i32>(job, 4) * width + load<i32>(job)) * 2 + channel, from = values; j < h; j++, row += <usize>width * 2, from += <usize>stride << 2) {
      for (let i = 0; i < w; i++) store<u8>(row + <usize>i * 2, <u8><i32>floor(load<f32>(at(from, i)) * 255 + 0.5));
    }
  }
}
