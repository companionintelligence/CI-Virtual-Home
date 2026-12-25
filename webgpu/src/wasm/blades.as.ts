// The blades of blades.ts in AssemblyScript, a quad's four corners at a time. It takes the same steps in the same order and in the same precision, so both give
// the same words: change them together, then run `node scripts/build-wasm.mjs`. See BladeInput there for what the arrays hold.

const BLADE: usize = 32 * 4, QUAD: usize = 24 * 4, OUTLINE: usize = 3 * 4, VERTICES: usize = 16 * 4, GOLDEN: f64 = 0.6180339887;
const LEAST: f32 = 1e-3, FLAT: f32 = 0.3, FLATTEST: f32 = 0.75, UPRIGHT: f32 = 0.1, LEANS: f32 = 0.3, LEANEST: f32 = 0.92, STEEP: f32 = 0.8, TINY: f32 = 1e-6, STEPS: f32 = 65535.0 / 16;
const S1: f32 = -1.0 / 6, S2: f32 = 1.0 / 120, S3: f32 = -1.0 / 5040, S4: f32 = 1.0 / 362880, C2: f32 = 1.0 / 24, C3: f32 = -1.0 / 720, C4: f32 = 1.0 / 40320, C5: f32 = -1.0 / 3628800;

let blades: usize, quads: usize, outlines: usize, simple: bool, few: f64, widen: f32, many: f64, grow: f32, ordinary: i32, mass: i32, out: usize;

let end: usize = 0;
/** Sets aside room for `bytes`, on a 16-byte step. */
export function reserve(bytes: usize): usize {
  const at = ((end == 0 ? __heap_base : end) + 15) & ~15;
  end = at + bytes + 16;
  const pages = <i32>((end + 0xffff) >>> 16) - memory.size();
  if (pages > 0 && memory.grow(pages) < 0) unreachable();
  return at;
}
/** Gives back all that was set aside from `at` on. */
export function release(at: usize): void { end = at; }

/** Takes the input and what a level of detail draws; the words go to `to`. */
export function start(bladesAt: usize, quadsAt: usize, outlinesAt: usize, standIns: bool, fewShare: f64, widened: f32, manyShare: f64, grown: f32, to: usize): void {
  blades = bladesAt; quads = quadsAt; outlines = outlinesAt; simple = standIns; few = fewShare; widen = widened; many = manyShare; grow = grown; ordinary = 0; mass = 0; out = to;
}

// @ts-ignore: decorator
@inline function all(x: f32): v128 { return f32x4.splat(x); }
// @ts-ignore: decorator
@inline function times(a: v128, b: f32): v128 { return f32x4.mul(a, all(b)); }
// @ts-ignore: decorator
@inline function add(a: v128, b: v128): v128 { return f32x4.add(a, b); }
// @ts-ignore: decorator
@inline function less(a: v128, b: v128): v128 { return f32x4.sub(a, b); }
/** 0 to 1 as 0 to 255. */
// @ts-ignore: decorator
@inline function byte(v: v128): v128 { return i32x4.trunc_sat_f32x4_s(add(times(f32x4.min(f32x4.max(v, all(0)), all(1)), 255), all(0.5))); }
// @ts-ignore: decorator
@inline function steps(v: v128): v128 { return i32x4.trunc_sat_f32x4_s(f32x4.min(f32x4.max(add(times(v, STEPS), all(0.5)), all(0)), all(65535))); }
/** The sines of half angles, and their cosines. */
// @ts-ignore: decorator
@inline function sines(h: v128, q: v128): v128 { return f32x4.mul(h, add(all(1), f32x4.mul(q, add(all(S1), f32x4.mul(q, add(all(S2), f32x4.mul(q, add(all(S3), times(q, S4))))))))); }
// @ts-ignore: decorator
@inline function cosines(q: v128): v128 { return add(all(1), f32x4.mul(q, add(all(-0.5), f32x4.mul(q, add(all(C2), f32x4.mul(q, add(all(C3), f32x4.mul(q, add(all(C4), times(q, C5)))))))))); }
/** One coordinate of the corners: from the foot, along the blade, down by its curve, out to its side and up by its fold. */
// @ts-ignore: decorator
@inline function place(foot: f32, d: f32, along: v128, f: f32, drop: v128, w: f32, side: v128, n: v128, up: v128): v128 {
  return steps(add(add(add(all(foot), less(times(along, d), times(drop, f))), times(side, w)), f32x4.mul(n, up)));
}
/** A normal's place on the octahedron along one axis, folded over the diagonal for the lower half. */
// @ts-ignore: decorator
@inline function folded(own: v128, other: v128, low: v128): v128 {
  const rest = less(all(0.5), f32x4.abs(other));
  return byte(add(v128.bitselect(v128.bitselect(f32x4.neg(rest), rest, f32x4.lt(own, all(0))), own, low), all(0.5)));
}

/** Draws the blades from one number up to another and returns where the words end. */
export function draw(from: i32, to: i32): usize {
  let words = out;
  for (let b = blades + <usize>from * BLADE, stop = blades + <usize>to * BLADE; b < stop; b += BLADE) {
    const what = <i32>load<f32>(b, 124), massed = (what & 1) != 0;
    if (simple && (what & 2)) continue;
    const turn = <f64>(massed ? mass++ : ordinary++) * GOLDEN, size = massed ? grow : widen;
    if (turn - floor<f64>(turn) >= (massed ? many : few)) continue;
    const dx = load<f32>(b, 12), dy = load<f32>(b, 16), dz = load<f32>(b, 20), ux = load<f32>(b, 24), uy = load<f32>(b, 28), uz = load<f32>(b, 32), cx = load<f32>(b, 36), cy = load<f32>(b, 40), cz = load<f32>(b, 44);
    let wx = dy * uz - dz * uy, wy = dz * ux - dx * uz, wz = dx * uy - dy * ux, l = sqrt<f32>(wx * wx + wy * wy + wz * wz);
    if (l <= LEAST) {
      if (abs(dx) < STEEP) { wx = 0; wy = dz; wz = -dy; } else { wx = dy; wy = -dx; wz = 0; }
      l = sqrt<f32>(wx * wx + wy * wy + wz * wz);
    }
    l = 1 / l; wx *= l; wy *= l; wz *= l;
    const flat: f32 = simple ? min<f32>((size - 1) * FLAT, FLATTEST) : 0;
    if (flat > 0) {
      const own: f32 = 1 - flat, ox = (wy * dz - wz * dy) * own + cx * flat, oy = (wz * dx - wx * dz) * own + cy * flat, oz = (wx * dy - wy * dx) * own + cz * flat;
      const tx = dy * oz - dz * oy, ty = dz * ox - dx * oz, tz = dx * oy - dy * ox, m = sqrt<f32>(tx * tx + ty * ty + tz * tz);
      if (m > sqrt<f32>(ox * ox + oy * oy + oz * oz) * UPRIGHT) { l = 1 / m; wx = tx * l; wy = ty * l; wz = tz * l; }
    }
    const fx = wy * dz - wz * dy, fy = wz * dx - wx * dz, fz = wx * dy - wy * dx;
    const outline = outlines + <usize>(simple ? load<f32>(b, 116) : load<f32>(b, 112)) * OUTLINE, long = load<i32>(outline, 8) == 1, first = quads + <usize>load<i32>(outline) * QUAD, last = first + <usize>load<i32>(outline, 4) * QUAD;
    const length = long ? load<f32>(b, 60) : load<f32>(b, 60) * size, width = load<f32>(b, 64) * 0.5 * (long ? min<f32>(size * size, 3) : size);
    const lean = min<f32>(load<f32>(b, 72) + flat * LEANS, LEANEST), rest: f32 = 1 - lean, own = fx * cx + fy * cy + fz * cz < -LEAST ? -rest : rest, crownX = all(cx * lean), crownY = all(cy * lean), crownZ = all(cz * lean);
    const halfFold = all(load<f32>(b, 100) * 0.5), foldSquare = f32x4.mul(halfFold, halfFold), foldSine = sines(halfFold, foldSquare), foldTwice = f32x4.extract_lane(add(foldSine, foldSine), 0);
    const foldSin = foldTwice * f32x4.extract_lane(cosines(foldSquare), 0), foldCos: f32 = 1 - foldTwice * f32x4.extract_lane(foldSine, 0), across = width * foldCos, raised = width * foldSin;
    const bend = load<f32>(b, 96), straight = abs(bend) <= LEAST, per: f32 = straight ? 0 : 1 / bend;
    const shade = load<f32>(b, 68), dim = shade * load<f32>(b, 76), lift = shade - dim, scale = load<f32>(b, 92), red = load<f32>(b, 48) * scale, green = load<f32>(b, 52) * scale, blue = load<f32>(b, 56) * scale;
    const red0 = red * load<f32>(b, 80), green0 = green * load<f32>(b, 84), blue0 = blue * load<f32>(b, 88), red1 = red - red0, green1 = green - green0, blue1 = blue - blue0, sway = load<f32>(b, 104), swing = load<f32>(b, 108) - sway, kind = i32x4.splat(<i32>load<f32>(b, 120));
    const ax = load<f32>(b) + 8, ay = load<f32>(b, 4) + 2, az = load<f32>(b, 8) + 8;
    for (let quad = first; quad < last; quad += QUAD, words += VERTICES) {
      const t = v128.load(quad), k = v128.load(quad, 16), half = v128.load(quad, 64);
      let sine = all(0), sagitta = all(0), along = t;
      if (!straight) {
        const h = f32x4.mul(times(t, bend), all(0.5)), q = f32x4.mul(h, h), s = sines(h, q), twice = add(s, s);
        sine = f32x4.mul(twice, cosines(q)); sagitta = f32x4.mul(twice, s); along = times(sine, per);
      }
      const cos = less(all(1), sagitta), reach = times(along, length), drop = times(times(sagitta, per), length), side = times(v128.load(quad, 32), across), up = times(v128.load(quad, 48), raised), part = times(half, foldSin);
      const nx = add(times(cos, fx), times(sine, dx)), ny = add(times(cos, fy), times(sine, dy)), nz = add(times(cos, fz), times(sine, dz));
      const x = place(ax, dx, reach, fx, drop, wx, side, nx, up), y = place(ay, dy, reach, fy, drop, wy, side, ny, up), z = place(az, dz, reach, fz, drop, wz, side, nz, up);
      const hx = add(times(less(times(nx, foldCos), times(part, wx)), own), crownX), hy = add(times(less(times(ny, foldCos), times(part, wy)), own), crownY), hz = add(times(less(times(nz, foldCos), times(part, wz)), own), crownZ);
      const sum = f32x4.div(all(0.5), f32x4.max(add(add(f32x4.abs(hx), f32x4.abs(hy)), f32x4.abs(hz)), all(TINY))), px = f32x4.mul(hx, sum), pz = f32x4.mul(hz, sum), low = f32x4.lt(hy, all(0));
      const place0 = v128.or(x, i32x4.shl(y, 16)), place1 = v128.or(z, v128.or(i32x4.shl(folded(px, pz, low), 16), i32x4.shl(folded(pz, px, low), 24)));
      const r = byte(f32x4.sqrt(f32x4.max(add(all(red0), times(k, red1)), all(0)))), g = byte(f32x4.sqrt(f32x4.max(add(all(green0), times(k, green1)), all(0)))), bl = byte(f32x4.sqrt(f32x4.max(add(all(blue0), times(k, blue1)), all(0))));
      const place2 = v128.or(v128.or(r, i32x4.shl(g, 8)), v128.or(i32x4.shl(bl, 16), i32x4.shl(byte(add(all(sway), times(f32x4.mul(k, k), swing))), 24)));
      const place3 = v128.or(v128.or(kind, i32x4.shl(byte(add(all(dim), times(k, lift))), 8)), i32x4.shl(i32x4.trunc_sat_f32x4_s(v128.load(quad, 80)), 16));
      // Four lists of one word each become four vertices.
      const a = v128.shuffle<i32>(place0, place1, 0, 4, 1, 5), c = v128.shuffle<i32>(place0, place1, 2, 6, 3, 7), d = v128.shuffle<i32>(place2, place3, 0, 4, 1, 5), e = v128.shuffle<i32>(place2, place3, 2, 6, 3, 7);
      v128.store(words, v128.shuffle<i64>(a, d, 0, 2)); v128.store(words, v128.shuffle<i64>(a, d, 1, 3), 16); v128.store(words, v128.shuffle<i64>(c, e, 0, 2), 32); v128.store(words, v128.shuffle<i64>(c, e, 1, 3), 48);
    }
  }
  return out = words;
}
