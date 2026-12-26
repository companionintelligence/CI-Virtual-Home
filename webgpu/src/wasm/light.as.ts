// Reads the planes of a light file and mixes light out of them: src/light/planes.ts with the reader of coder.ts, and `plainMixer` of src/light/mixer.ts, in
// AssemblyScript. The planes come out the same to the last bit, the light less than one part in 255 apart: change them together, then run
// `node scripts/build-wasm.mjs`.

const WIDE: usize = 9 * 4, MODELS: usize = 400, PLAIN: i32 = 15, MESH: i32 = 90, LEVEL: i32 = 54;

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

// ---- Reading

/** Pairs of a quick and a slow guess, 16 bits each. */
let chances: usize, next: usize, stop: usize, range: i32, code: i32, lean: usize;
let texels: i32, vertices: i32, charts: usize, chartCount: i32, columns: i32, rows: i32, ends: usize, near: usize, pull: usize, size: usize, turned: usize;
let steps: usize, busy: usize, to: usize;

export function open(bytes: usize, length: usize, texelCount: i32, vertexCount: i32, chartsAt: usize, howMany: i32, across: i32, down: i32, endsAt: usize, nearAt: usize, pullAt: usize, sizeAt: usize, turnedAt: usize): void {
  next = bytes; stop = bytes + length; texels = texelCount; vertices = vertexCount; charts = chartsAt; chartCount = howMany; columns = across; rows = down; ends = endsAt; near = nearAt; pull = pullAt; size = sizeAt; turned = turnedAt;
  const points = <usize>(texels + vertices + columns * rows);
  steps = reserve(points); busy = reserve(points); chances = reserve(MODELS * WIDE + 12);
  memory.fill(steps, 0, points); memory.fill(busy, 0, points);
  for (let i: usize = 0; i < MODELS * WIDE + 12; i += 4) store<u32>(chances + i, 0x80008000);
  range = 0x7fffffff; code = 0; lean = 0;
  for (let i = 0; i < 4; i++) code = code << 8 | byte();
}

// @ts-ignore: decorator
@inline function byte(): i32 { return next < stop ? <i32>load<u8>(next++) : 0; }
// @ts-ignore: decorator
@inline function learned(at: usize): bool {
  const quick = <i32>load<u16>(at), slow = <i32>load<u16>(at, 2), bound = (range >>> 12) * (quick + slow >>> 5);
  let set: bool;
  if (code < bound) { range = bound; store<u16>(at, quick + (65536 - quick >> 3)); store<u16>(at, slow + (65536 - slow >> 7), 2); set = true; }
  else { code -= bound; range -= bound; store<u16>(at, quick - (quick >> 3)); store<u16>(at, slow - (slow >> 7), 2); set = false; }
  while (range < 0x800000) { range <<= 8; code = code << 8 | byte(); }
  return set;
}
function even(): i32 {
  const bound = range >>> 1;
  let set = 0;
  if (code < bound) { range = bound; set = 1; } else { code -= bound; range -= bound; }
  while (range < 0x800000) { range <<= 8; code = code << 8 | byte(); }
  return set;
}

/** What follows a number that is not zero: its sign, then its size one by one, or by its number of digits. */
function rest(at: usize): i32 {
  const minus = learned(chances + MODELS * WIDE + lean);
  let long = 1;
  while (long < PLAIN && learned(at + (<usize>min(long, 7) << 2))) long++;
  if (long == PLAIN) {
    let digits = 0, low = 0;
    while (digits < 15 && learned(at + 32)) digits++;
    for (let k = digits - 1; k >= 0; k--) low |= even() << k;
    long += (1 << digits) - 1 + low;
  }
  lean = minus ? 4 : 8;
  return minus ? -long : long;
}
// @ts-ignore: decorator
@inline function number(model: i32): i32 {
  const at = chances + <usize>model * WIDE;
  if (learned(at)) return rest(at);
  lean = 0;
  return 0;
}
/** The number that follows a plane. */
export function mark(): i32 { return number(0); }

// @ts-ignore: decorator
@inline function put(p: usize, guess: i32, step: i32, model: i32): i32 {
  const q = number(model + min(2, <i32>load<u8>(busy + p))), many = min(255, abs(q));
  store<i16>(to + (p << 1), guess + q * step);
  store<u8>(steps + p, many);
  return many;
}
// @ts-ignore: decorator
@inline function told(p: usize): i32 { return load<i16>(to + (p << 1)); }
// @ts-ignore: decorator
@inline function moved(p: usize): i32 { return load<u8>(steps + p); }
// @ts-ignore: decorator
@inline function between(p: usize, a: usize, b: usize, t: f64, step: i32, base: i32, near: i32): i32 {
  const from = told(a), til = told(b), guess = <i32>Math.floor(<f64>from + <f64>(til - from) * t + 0.5), apart = abs(til - from);
  if (step == 0) { store<i16>(to + (p << 1), guess); return 0; }
  return put(p, guess, step, base + (apart * 2 < step * 3 ? 0 : apart < step * 6 ? 18 : 36) + min(5, near) * 3);
}

function chart(first: usize, w: i32, h: i32, fine: usize): void {
  const right = w - 1, bottom = h - 1, wide = <usize>w;
  let level = 0;
  while (2 << level < max(right, bottom) && level < 5) level++;

  const net = 1 << level, told2 = load<i32>(fine + (<usize>min(3, level + 1) << 2)), broad = told2 != 0 ? told2 : load<i32>(fine, 12);
  for (let y = 0, above = -1; ; above = y, y = min(bottom, y + net)) {
    for (let x = 0, before = -1; ; before = x, x = min(right, x + net)) {
      const row = first + <usize>y * wide, over = first + <usize>above * wide, p = row + x, l = row + before, u = over + x;
      let guess = first > 0 ? told(first - 1) : 0, close = 5;
      if (before >= 0 && above >= 0) {
        const a = told(l), b = told(u), d = told(over + before), low = min(a, b), high = max(a, b);
        guess = d >= high ? low : d <= low ? high : a + b - d; close = min(4, moved(l) + moved(u) >> 1);
      } else if (before >= 0 || above >= 0) { const q = before >= 0 ? l : u; guess = told(q); close = min(4, moved(q)); }
      put(p, guess, broad, MESH + 4 * LEVEL + close * 3);
      if (x == right) break;
    }
    if (y == bottom) break;
  }

  for (level--; level >= 0; level--) {
    const s = 1 << level, step = load<i32>(fine + (<usize>min(3, level) << 2)), base = MESH + min(3, level) * LEVEL;
    for (let y = 0; ; y = min(bottom, y + s * 2)) {
      let last = 0;
      for (let x = s, row = first + <usize>y * wide; x < right; x += s * 2) { const a = row + x - s, b = row + min(right, x + s); last = between(row + x, a, b, <f64>s / <f64>(b - a), step, base, last * 2 + moved(a) + moved(b)); }
      if (y == bottom) break;
    }
    for (let y = s; y < bottom; y += s * 2) {
      const row = first + <usize>y * wide, up = row - <usize>s * wide, down = first + <usize>min(bottom, y + s) * wide, t = <f64>(<usize>s * wide) / <f64>(down - up);
      let last = 0;
      for (let x = 0; ; x = min(right, x + s * 2)) { last = between(row + x, up + x, down + x, t, step, base, last * 2 + moved(up + x) + moved(down + x)); if (x == right) break; }
      for (let x = s; x < right; x += s * 2) {
        const a = up + x, b = down + x, l = row + x - s, r = row + min(right, x + s), from = told(a), til = told(b), left = told(l), guess = <i32>Math.floor((<f64>from + <f64>(til - from) * t + <f64>left + <f64>(told(r) - left) * (<f64>s / <f64>(r - l))) / 2 + 0.5), apart = abs(til - from);
        if (step == 0) store<i16>(to + (row + x << 1), guess); else put(row + x, guess, step, base + (apart * 2 < step * 3 ? 0 : apart < step * 6 ? 18 : 36) + min(5, moved(a) + moved(b) + moved(l) + moved(r)) * 3);
      }
    }
  }
}

function mesh(sizes: usize): void {
  const first = <usize>texels;
  for (let v: usize = 0, i: usize = 0; v < <usize>vertices; v++) {
    const step = load<i32>(sizes + (<usize>load<u8>(size + v) << 2)), away = <i32>load<u8>(turned + v), stopAt = <usize>load<u32>(ends + (v << 2));
    let guess: f64 = 0, rough: f64 = 0, low = 1 << 30, high = -(1 << 30);
    for (; i < stopAt; i++) {
      const q = <usize>load<u32>(near + (i << 2)), own = told(first + q), weight = <f64>load<f32>(pull + (i << 2));
      guess += <f64>own * weight; rough += <f64>(moved(first + q) * load<i32>(sizes + (<usize>load<u8>(size + q) << 2))) * weight;
      low = min(low, own); high = max(high, own);
    }
    if (away < 2 && <f64>high - <f64>low > rough * 2) rough = (<f64>high - <f64>low) / 2;
    rough /= <f64>step;
    put(first + v, <i32>Math.floor(guess + 0.5), step, ((rough < 0.15 ? 0 : rough < 0.4 ? 1 : rough < 0.8 ? 2 : rough < 1.6 ? 3 : rough < 3 ? 4 : 5) * 5 + away) * 3);
  }
}

/** Reads the next plane, `fine` and `sizes` pointing to its steps, and returns where it lies. Without `sizes` it holds the charts alone. */
export function plane(fine: usize, sizes: usize): usize {
  const count = <usize>(sizes != 0 ? texels + vertices + columns * rows : texels);
  to = reserve(count << 1);
  for (let c = charts, last = charts + (<usize>chartCount << 4); c < last; c += 16) chart(load<i32>(c), load<i32>(c, 4), load<i32>(c, 8), fine);
  if (sizes != 0) { mesh(sizes); chart(texels + vertices, columns, rows, fine); }
  for (let p: usize = 0; p < count; p++) store<u8>(busy + p, max(<i32>load<u8>(busy + p) >> 1, moved(p)));
  return to;
}

// ---- Mixing

// @ts-ignore: decorator
@inline function all(x: f32): v128 { return f32x4.splat(x); }
// @ts-ignore: decorator
@inline function sum(a: v128, b: v128): v128 { return f32x4.add(a, b); }
// @ts-ignore: decorator
@inline function times(a: v128, b: v128): v128 { return f32x4.mul(a, b); }
// @ts-ignore: decorator
@inline function gray(r: v128, g: v128, b: v128): v128 { return sum(sum(times(r, all(0.2126)), times(g, all(0.7152))), times(b, all(0.0722))); }
/** Two to the power of whole numbers of steps, 256 of them an octave. */
// @ts-ignore: decorator
@inline function grown(n: v128): v128 {
  const octave = i32x4.shr_s(i32x4.add(n, i32x4.splat(128)), 8), f = times(f32x4.convert_i32x4_s(i32x4.sub(n, i32x4.shl(octave, 8))), all(1.0 / 256));
  let curve = sum(times(all(1.54035304e-4), f), all(0.00133908634));
  curve = sum(times(curve, f), all(0.0096181725)); curve = sum(times(curve, f), all(0.0555032929)); curve = sum(times(curve, f), all(0.240226462)); curve = sum(times(curve, f), all(0.693147182)); curve = sum(times(curve, f), all(1));
  return times(curve, i32x4.shl(i32x4.add(octave, i32x4.splat(127)), 23));
}
// @ts-ignore: decorator
@inline function half(v: v128): v128 {
  const held = f32x4.min(v, all(65504)), bits = i32x4.sub(i32x4.shr_u(i32x4.add(held, i32x4.splat(0x1000)), 13), i32x4.splat(0x1c000));
  return v128.and(bits, f32x4.gt(v, all(6.2e-5)));
}

/** Red, green and blue of light, each color in a row of its own, out of its brightness, half of its red against its blue, and both together against its green. */
export function colored(grays: usize, warms: usize, pinks: usize, count: usize, least: f32, to: usize): void {
  const row = (count + 3 & ~3) << 2;
  for (let i: usize = 0; i < count; i += 4) {
    const warm = v128.load16x4_s(warms + (i << 1)), pink = v128.load16x4_s(pinks + (i << 1)), r = grown(i32x4.add(pink, warm)), b = grown(i32x4.sub(pink, warm)), g = f32x4.div(times(grown(v128.load16x4_s(grays + (i << 1))), all(least)), sum(sum(times(r, all(0.2126)), all(0.7152)), times(b, all(0.0722)))), at = to + (i << 2);
    v128.store(at, times(r, g)); v128.store(at + row, g); v128.store(at + row * 2, times(b, g));
  }
}
export function lone(grays: usize, count: usize, least: f32, to: usize): void {
  for (let i: usize = 0; i < count; i += 4) v128.store64_lane(to + (i << 1), i16x8.narrow_i32x4_u(half(times(sum(grown(v128.load16x4_s(grays + (i << 1))), all(-1)), all(least))), i32x4.splat(0)), 0);
}
export function paired(a: usize, b: usize, count: usize, to: usize): void {
  for (let i: usize = 0; i < count; i += 4) v128.store(to + (i << 2), i8x16.shuffle(v128.load64_zero(a + (i << 1)), v128.load64_zero(b + (i << 1)), 0, 1, 16, 17, 2, 3, 18, 19, 4, 5, 20, 21, 6, 7, 22, 23));
}

/** See `Blend`: four pairs of shares for the sun's parts and what is added to them, then light by color, how clear the sky is, and what else is taken off where lamps always burn. */
export function mix(blend: usize, count: usize, leaning: usize, days: usize, lamps: usize, fires: usize, decks: usize, suns: usize, ways: usize, to: usize, bent: usize): void {
  const row = (count + 3 & ~3) << 2, long = (leaning + 7 & ~7) << 1;
  const w0 = v128.load32_splat(blend), w1 = v128.load32_splat(blend, 4), w2 = v128.load32_splat(blend, 8), w3 = v128.load32_splat(blend, 12), usual = v128.load32_splat(blend, 16);
  const sr = v128.load32_splat(blend, 20), sg = v128.load32_splat(blend, 24), sb = v128.load32_splat(blend, 28), tr = v128.load32_splat(blend, 32), tg = v128.load32_splat(blend, 36), tb = v128.load32_splat(blend, 40), level = v128.load32_splat(blend, 44), dr = v128.load32_splat(blend, 48), dg = v128.load32_splat(blend, 52), db = v128.load32_splat(blend, 56), extra = v128.load32_splat(blend, 64), clear = load<f32>(blend, 60), open = all(clear), shut = all(1 - clear);
  for (let i: usize = 0; i < count; i += 4) {
    const s = suns + (i << 2), d = days + (i << 2), l = lamps + (i << 2);
    const parts = i32x4.add(i32x4.add(i32x4.dot_i16x8_s(v128.load(s), w0), i32x4.dot_i16x8_s(v128.load(s + row), w1)), i32x4.add(i32x4.dot_i16x8_s(v128.load(s + row * 2), w2), i32x4.dot_i16x8_s(v128.load(s + row * 3), w3)));
    const more = sum(grown(i32x4.min_s(i32x4.max_s(i32x4.shr_s(i32x4.add(parts, usual), 14), i32x4.splat(-1024)), i32x4.splat(4095))), all(-1)), veil = clear < 1 ? sum(open, times(shut, grown(v128.load16x4_s(decks + (i << 1))))) : open;
    const red = times(v128.load(d), sum(times(sr, veil), times(tr, more))), green = times(v128.load(d + row), sum(times(sg, veil), times(tg, more))), blue = times(v128.load(d + row * 2), sum(times(sb, veil), times(tb, more)));
    // Light of lamps that always burn is kept below zero.
    const glow = v128.load(l), always = f32x4.lt(glow, all(0)), burning = v128.bitselect(all(-1), level, always), off = v128.and(extra, always), lr = times(glow, burning), lg = times(v128.load(l + row), burning), lb = times(v128.load(l + row * 2), burning);
    const rg = v128.or(half(f32x4.sub(sum(red, lr), sum(dr, off))), i32x4.shl(half(f32x4.sub(sum(green, lg), sum(dg, off))), 16)), ba = v128.or(half(f32x4.sub(sum(blue, lb), sum(db, off))), i32x4.shl(v128.load16x4_u(fires + (i << 1)), 16)), at = to + (i << 3);
    v128.store(at, i8x16.shuffle(rg, ba, 0, 1, 2, 3, 16, 17, 18, 19, 4, 5, 6, 7, 20, 21, 22, 23)); v128.store(at, i8x16.shuffle(rg, ba, 8, 9, 10, 11, 24, 25, 26, 27, 12, 13, 14, 15, 28, 29, 30, 31), 16);
    if (i >= leaning) continue;
    const w = ways + (i << 1), outdoors = gray(red, green, blue), lit = gray(lr, lg, lb);
    const x = sum(times(f32x4.convert_i32x4_s(v128.load16x4_s(w)), outdoors), times(f32x4.convert_i32x4_s(v128.load16x4_s(w + long * 3)), lit)), y = sum(times(f32x4.convert_i32x4_s(v128.load16x4_s(w + long)), outdoors), times(f32x4.convert_i32x4_s(v128.load16x4_s(w + long * 4)), lit)), z = sum(times(f32x4.convert_i32x4_s(v128.load16x4_s(w + long * 2)), outdoors), times(f32x4.convert_i32x4_s(v128.load16x4_s(w + long * 5)), lit));
    const far = f32x4.sqrt(sum(sum(times(x, x), times(y, y)), times(z, z))), some = f32x4.gt(far, all(0)), per = v128.and(f32x4.div(all(127.5), far), some), shining = sum(outdoors, lit), share = v128.and(f32x4.min(all(1), f32x4.div(times(far, all(1.0 / 127)), shining)), some);
    const bx = i32x4.trunc_sat_f32x4_s(sum(times(x, per), all(128))), by = i32x4.trunc_sat_f32x4_s(sum(times(y, per), all(128))), bz = i32x4.trunc_sat_f32x4_s(sum(times(z, per), all(128))), bs = i32x4.trunc_sat_f32x4_s(sum(times(share, all(255)), all(0.5)));
    v128.store(bent + (i << 2), v128.or(v128.or(bx, i32x4.shl(by, 8)), v128.or(i32x4.shl(bz, 16), i32x4.shl(bs, 24))));
  }
}

/** Puts the rows of all charts at their places on the atlas: the light, and the ways it comes from. */
export function laid(list: usize, many: i32, width: usize, from: usize, bent: usize, map: usize, ways: usize): void {
  for (let c = list, last = list + (<usize>many << 4); c < last; c += 16) {
    const w = <usize>load<i32>(c, 4), h = load<i32>(c, 8);
    let a = <usize>load<i32>(c), b = <usize>load<i32>(c, 12);
    for (let y = 0; y < h; y++, a += w, b += width) for (let x: usize = 0; x < w; x++) { store<u64>(map + (b + x << 3), load<u64>(from + (a + x << 3))); store<u32>(ways + (b + x << 2), load<u32>(bent + (a + x << 2))); }
  }
}
/** Gives each vertex the light of its point. */
export function shared(points: usize, count: usize, from: usize, to: usize): void {
  for (let v: usize = 0; v < count; v++) { const p = load<i32>(points + (v << 2)); if (p >= 0) store<u64>(to + (v << 3), load<u64>(from + (<usize>p << 3))); }
}
