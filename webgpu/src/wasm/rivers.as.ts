// Water that runs over a land, and soil that creeps down it: src/wasm/rivers.ts in AssemblyScript. Both come out the same to the last bit: change them
// together, then run `node scripts/build-wasm.mjs`.

const STEPS: i32 = 2048, ROUND: f64 = 1.6, LEAST: f64 = 0.004;

let end: usize = 0;
/** Sets aside room for `bytes`, on a 16-byte step. */
export function reserve(bytes: usize): usize {
  const at = ((end == 0 ? __heap_base : end) + 15) & ~15;
  end = at + bytes + 16;
  const pages = <i32>((end + 0xffff) >>> 16) - memory.size();
  if (pages > 0 && memory.grow(pages) < 0) unreachable();
  return at;
}

let n: i32, count: i32;
/** What a grid is told: places along a side, half the way to the next on both sides, those places in cells of the grid before; and for each cell its height, whether it is held, what it rises, stands and how soft it is. */
let at: usize, wide: usize, cells: usize, h: usize, held: usize, rises: usize, steep: usize, soft: usize;
/** What is worked out from that, a number for each cell. */
let lift: usize, stands: usize, soil: usize, tilt: usize, along: usize, slant: usize, to: usize, away: usize, order: usize, next: usize, flow: usize;
/** The heights of the grid before. */
let before: usize, coarse: i32 = 0;

// @ts-ignore: decorator
@inline function height(o: i32): f64 { return load<f64>(h + (<usize>o << 3)); }
// @ts-ignore: decorator
@inline function long(list: usize, o: i32): f64 { return load<f64>(list + (<usize>o << 3)); }
// @ts-ignore: decorator
@inline function real(list: usize, o: i32): f64 { return <f64>load<f32>(list + (<usize>o << 2)); }
// @ts-ignore: decorator
@inline function single(list: usize, o: i32, v: f32): void { store<f32>(list + (<usize>o << 2), v); }
// @ts-ignore: decorator
@inline function whole(list: usize, o: i32): i32 { return load<i32>(list + (<usize>o << 2)); }
// @ts-ignore: decorator
@inline function put(list: usize, o: i32, v: i32): void { store<i32>(list + (<usize>o << 2), v); }

/** Makes room for a grid of so many cells along one side, `most` of them on the finest. Its lists lie where `list` says. */
export function open(side: i32, most: i32): void {
  if (end == 0) before = reserve(<usize>(most * most) << 2);
  else end = before + (<usize>(most * most) << 2) + 16;
  n = side; count = n * n;
  const row = <usize>n << 3, room = <usize>count << 2;
  at = reserve(row); wide = reserve(row); cells = reserve(row); along = reserve(row) + 8; h = reserve(room << 1); held = reserve(count); lift = reserve(room); stands = reserve(room); soil = reserve(room);
  // What a cell is told is not needed any more once its row is laid: the same room is used again for what water needs, with a row more around the lists that are asked about neighbours.
  const rim = <usize>(n + 4) << 2;
  rises = reserve(6 * room + 3 * rim); steep = rises + 2 * room; soft = steep + 2 * room;
  slant = rises + rim; tilt = slant + room; to = tilt + room + rim; away = to + room + rim; order = next = away + room; flow = order + room;
}
export function list(k: i32): usize {
  switch (k) {
    case 0: return at; case 1: return wide; case 2: return cells; case 3: return h; case 4: return held; case 5: return rises; case 6: return steep; default: return soft;
  }
}

let state: u32 = 0;
/** The next number of the generator `seeded` in src/scene/noise.ts. */
// @ts-ignore: decorator
@inline function random(): f64 {
  state += 0x6d2b79f5;
  let t = (state ^ (state >>> 15)) * (1 | state);
  t = (t + (t ^ (t >>> 7)) * (61 | t)) ^ t;
  return <f64>(t ^ (t >>> 14)) / 4294967296;
}
// @ts-ignore: decorator
@inline function shuffled(v: i32): f64 { const k = <u32>(v ^ <i32>(<u32>v >>> 13)) * 1103515245; return <f64>(k ^ (k >>> 16)) / 4294967296; }
// @ts-ignore: decorator
@inline function eased(v: f64): f64 { return v * v * (3 - 2 * v); }
/** `PlaneNoise` in src/scene/noise.ts at one place. */
function value(salt: i32, x: f64, y: f64): f64 {
  const cx = floor<f64>(x), cy = floor<f64>(y), sx = eased(x - cx), sy = eased(y - cy), west = <i32>cx * 374761393, east = (<i32>cx + 1) * 374761393, north = (<i32>cy * 668265263) ^ salt, south = ((<i32>cy + 1) * 668265263) ^ salt;
  const a = shuffled(west ^ north), b = shuffled(east ^ north), c = shuffled(west ^ south), d = shuffled(east ^ south);
  return a + (b - a) * sx + (c - a + (a - b - c + d) * sx) * sy;
}
function fbm(salt: i32, x: f64, y: f64, octaves: i32): f64 {
  let sum: f64 = 0, amplitude: f64 = 0.5, total: f64 = 0, k: f64 = 1;
  for (let o = 0; o < octaves; o++, k *= 2) { sum += value(salt, x * k + <f64>o * 17.3, y * k - <f64>o * 9.1) * amplitude; total += amplitude; amplitude *= 0.5; }
  return sum / total;
}

let salt: i32 = 0, any: bool = false;
/** What a column brings in, the same in every row: where its places lie in both noises and on the grid before. And the grid before, drawn out to the columns of this one. */
let columns: usize = 0, drawn: usize = 0;
const COLUMN: usize = 72;

/** Begins a land: `mix` is the salt of its noise, `seed` begins its row of chance. */
export function anew(mix: i32, seed: u32): void { salt = mix; state = seed; coarse = 0; }

/** To be called once a grid has been told what it is made of, before its first row is laid. */
export function ready(): void {
  any = false;
  columns = reserve(<usize>n * COLUMN); drawn = coarse > 0 ? reserve(<usize>(coarse * n) << 3) : 0;
  for (let i = 0; i < n; i++) {
    const c = columns + <usize>i * COLUMN, a = long(at, i), broad = a / 610 + 3, fine = a / 170;
    store<i32>(c, <i32>floor<f64>(broad)); store<i32>(c, <i32>floor<f64>(fine), 4); store<f64>(c, eased(broad - floor<f64>(broad)), 8); store<f64>(c, eased(fine - floor<f64>(fine)), 16);
    if (coarse == 0) continue;
    const u = long(cells, i), k = min(coarse - 3, max(1, <i32>floor<f64>(u))), s = min<f64>(1, max<f64>(0, u - <f64>k));
    store<i32>(c, k, 24); store<f64>(c, ((2 - s) * s - 1) * s / 2, 32); store<f64>(c, ((3 * s - 5) * s * s + 2) / 2, 40); store<f64>(c, ((4 - 3 * s) * s + 1) * s / 2, 48); store<f64>(c, (s - 1) * s * s / 2, 56);
  }
  for (let q = 0; q < coarse; q++) for (let i = 0; i < n; i++) {
    const c = columns + <usize>i * COLUMN, o = before + (<usize>(q * coarse + load<i32>(c, 24)) << 2);
    store<f64>(drawn + (<usize>(q * n + i) << 3), <f64>load<f32>(o - 4) * load<f64>(c, 32) + <f64>load<f32>(o) * load<f64>(c, 40) + <f64>load<f32>(o + 4) * load<f64>(c, 48) + <f64>load<f32>(o + 8) * load<f64>(c, 56));
  }
}

/** Lays out row `j`: its heights come from the grid before, and no two places are of the same rock. */
export function lay(j: i32): void {
  const slight: f64 = coarse > 0 ? 0.07 : 0.3, b = long(at, j), deep = long(wide, j), y1 = b / 610, y2 = b / 170 + 40, c1 = floor<f64>(y1), c2 = floor<f64>(y2), v1 = eased(y1 - c1), v2 = eased(y2 - c2);
  const north1 = (<i32>c1 * 668265263) ^ salt, south1 = ((<i32>c1 + 1) * 668265263) ^ salt, north2 = (<i32>c2 * 668265263) ^ salt, south2 = ((<i32>c2 + 1) * 668265263) ^ salt;
  // The four corners of the cell of each noise that the place before lay in.
  let k1 = i32.MIN_VALUE, k2 = i32.MIN_VALUE, p1: f64 = 0, q1: f64 = 0, r1: f64 = 0, s1: f64 = 0, p2: f64 = 0, q2: f64 = 0, r2: f64 = 0, s2: f64 = 0;
  let t: f64 = 0, ta: f64 = 0, tb: f64 = 0, tc: f64 = 0, td: f64 = 0, line: usize = 0;
  const per = <usize>n << 3;
  if (coarse > 0) { const v = long(cells, j), k = min(coarse - 3, max(1, <i32>floor<f64>(v))); t = min<f64>(1, max<f64>(0, v - <f64>k)); ta = (2 - t) * t - 1; tb = (3 * t - 5) * t * t + 2; tc = (4 - 3 * t) * t + 1; td = t - 1; line = drawn + <usize>k * per; }
  for (let i = 0, o = j * n; i < n; i++, o++) {
    if (load<u8>(held + o)) { any = true; single(lift, o, 0); single(stands, o, 0); single(soil, o, 0); continue; }
    const c = columns + <usize>i * COLUMN, x1 = load<i32>(c), x2 = load<i32>(c, 4), u1 = load<f64>(c, 8), u2 = load<f64>(c, 16);
    if (x1 != k1) { k1 = x1; const west = x1 * 374761393, east = (x1 + 1) * 374761393; p1 = shuffled(west ^ north1); q1 = shuffled(east ^ north1); r1 = shuffled(west ^ south1); s1 = shuffled(east ^ south1); }
    if (x2 != k2) { k2 = x2; const west = x2 * 374761393, east = (x2 + 1) * 374761393; p2 = shuffled(west ^ north2); q2 = shuffled(east ^ north2); r2 = shuffled(west ^ south2); s2 = shuffled(east ^ south2); }
    single(lift, o, <f32>(long(rises, o) * (0.5 + (p1 + (q1 - p1) * u1 + (r1 - p1 + (p1 - q1 - r1 + s1) * u1) * v1) * 0.65 + (p2 + (q2 - p2) * u2 + (r2 - p2 + (p2 - q2 - r2 + s2) * u2) * v2) * 0.35)));
    single(stands, o, <f32>(long(steep, o) * (0.8 + random() * 0.4)));
    single(soil, o, <f32>(long(soft, o) * 0.5));
    const w = line + (<usize>i << 3), y = coarse > 0 ? load<f64>(w - per) * ta * t / 2 + load<f64>(w) * tb / 2 + load<f64>(w + per) * tc * t / 2 + load<f64>(w + 2 * per) * td * t * t / 2 : 60 * fbm(salt, long(at, i) / 1400, b / 1400 + 9, 3);
    store<f64>(h + (<usize>o << 3), y + random() * min<f64>(long(wide, i), deep) * slight);
  }
}
/** Holds a cell at 0. */
function shut(o: i32): void { store<u8>(held + o, 1); store<f64>(h + (<usize>o << 3), 0); }

/** To be called once every row is laid: works out how far cells lie apart, and finds a way out for the water of each. */
export function start(): void {
  // With nothing to hold it, the land is held along its edge.
  if (!any) for (let i = 0; i < n; i++) { shut(i); shut(count - 1 - i); shut(i * n); shut(i * n + n - 1); }
  for (let o = 0; o < count; o++) single(tilt, o, <f32>(0.7 + random() * 0.6));
  // Where a cell has no neighbour, one over the metres to it is 0: then nothing falls that way.
  for (let i = -1; i < n; i++) single(along, i, i >= 0 && i + 1 < n ? <f32>(1 / (long(at, i + 1) - long(at, i))) : 0);
  memory.fill(slant - (<usize>(n + 4) << 2), 0, <usize>(count + n + 4) << 2);
  for (let j = 0; j + 1 < n; j++) {
    const dz = long(at, j + 1) - long(at, j), zz = f64x2.splat(dz * dz), row = slant + (<usize>(j * n) << 2);
    for (let i = 0; i + 1 < n; i += 2) {
      const k = <usize>min(i, n - 3), dx = f64x2.sub(v128.load(at + (k << 3), 8), v128.load(at + (k << 3)));
      v128.store64_lane(row + (k << 2), f32x4.demote_f64x2_zero(f64x2.div(f64x2.splat(1), f64x2.sqrt(f64x2.add(f64x2.mul(dx, dx), zz)))), 0);
    }
  }
  flood();
  for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o++) {
    const step = whole(to, o) - o;
    if (step == 0) { single(away, o, 0); continue; }
    // By how many rows and columns the way out of the cell leads on.
    const q = i32(step > 1) - i32(step < -1), p = step - q * n, west = i + min(0, p), north = j + min(0, q);
    single(away, o, load<f32>(q == 0 ? along + (<usize>west << 2) : p == 0 ? along + (<usize>north << 2) : slant + (<usize>(north * n + west) << 2)));
  }
}

function flood(): void {
  // Around the land everything counts as seen, and drains nowhere.
  const mark = end, heads = reserve(STEPS << 2), rim = <usize>(n + 4), most = <usize>count, seen = reserve(most + 2 * rim) + rim;
  memory.fill(heads, 0xff, STEPS << 2); memory.fill(seen - rim, 1, most + 2 * rim); memory.fill(seen, 0, most);
  memory.fill(to - (rim << 2), 0xff, rim << 2); memory.fill(to + (most << 2), 0xff, rim << 2);
  let least = Infinity, top = -Infinity;
  for (let o = 0; o < count; o++) { const y = height(o); if (y < least) least = y; if (y > top) top = y; }
  const per = <f64>(STEPS - 1) / max(1e-6, top - least);
  for (let o = 0; o < count; o++) if (load<u8>(held + o)) { const k = <i32>((height(o) - least) * per); store<u8>(seen + o, 1); put(to, o, o); put(next, o, whole(heads, k)); put(heads, k, o); }
  for (let s = 0; s < STEPS; s++) for (let o = whole(heads, s); o >= 0; o = whole(heads, s)) {
    put(heads, s, whole(next, o));
    const here = seen + <usize>o - 1, over = here - <usize>n, under = here + <usize>n;
    // Of every other cell all neighbours have been seen before.
    if ((load<u32>(over) & load<u32>(here) & load<u32>(under) & 0x010101) == 0x010101) continue;
    // One bit for each neighbour that has not, four for a row of them.
    const i = o % n;
    let b = i8x16.bitmask(i8x16.eq(v128.load32_lane(under, v128.load32_lane(here, v128.load32_zero(over), 1), 2), i8x16.splat(0))) & (i == 0 ? 0x666 : i == n - 1 ? 0x333 : 0x777);
    for (; b; b &= b - 1) {
      const c = ctz(b), k = around(o, c), step = max(s, <i32>((height(k) - least) * per));
      store<u8>(seen + k, 1); put(to, k, o); put(next, k, whole(heads, step)); put(heads, step, k);
    }
  }
  end = mark;
}
/** The neighbour of a cell that stands for bit `c`: 0 to 2 above it, 4 to 6 beside it, 8 to 10 below it. */
// @ts-ignore: decorator
@inline function around(o: i32, c: i32): i32 { return o + ((c >> 2) - 1) * n + (c & 3) - 1; }

/** Every cell drains into the neighbour that lies steepest below it. */
export function look(): void {
  for (let j = 0; j < n; j++) {
    const up = f64x2.splat(real(along, j - 1)), down = f64x2.splat(real(along, j));
    for (let i = 0; i < n; i += 2) { const k = min(i, n - 2); pair(j * n + k, k, up, down); }
  }
}
// @ts-ignore: decorator
@inline function two(list: usize, o: i32): v128 { return f64x2.promote_low_f32x4(v128.load64_zero(list + (<usize>o << 2))); }
// @ts-ignore: decorator
@inline function fall(y: v128, k: i32, per: v128): v128 { return f64x2.mul(f64x2.mul(f64x2.sub(y, v128.load(h + (<usize>k << 3))), per), two(tilt, k)); }
// @ts-ignore: decorator
@inline function pick(a: v128, b: v128, which: v128): v128 { return v128.bitselect(a, b, which); }
/** Looks for the way of two cells beside each other. */
function pair(o: i32, i: i32, up: v128, down: v128): void {
  const keeps = load<u16>(held + o);
  if (keeps == 0x0101) return;
  let y = v128.load(h + (<usize>o << 3));
  // One whose height is held looks for no way: to it nothing lies below.
  if (keeps & 0xff) y = f64x2.replace_lane(y, 0, -Infinity);
  if (keeps >> 8) y = f64x2.replace_lane(y, 1, -Infinity);
  let most: v128 = f64x2.splat(0), step: v128 = i64x2.sub(v128.load32x2_s(to + (<usize>o << 2)), i64x2(o, o + 1)), far = two(away, o), per = two(along, i - 1), s = fall(y, o - 1, per), more = f64x2.gt(s, most);
  most = pick(s, most, more); step = pick(i64x2.splat(-1), step, more); far = pick(per, far, more);
  per = two(along, i); s = fall(y, o + 1, per); more = f64x2.gt(s, most); most = pick(s, most, more); step = pick(i64x2.splat(1), step, more); far = pick(per, far, more);
  s = fall(y, o - n, up); more = f64x2.gt(s, most); most = pick(s, most, more); step = pick(i64x2.splat(-n), step, more); far = pick(up, far, more);
  per = two(slant, o - n - 1); s = fall(y, o - n - 1, per); more = f64x2.gt(s, most); most = pick(s, most, more); step = pick(i64x2.splat(-n - 1), step, more); far = pick(per, far, more);
  per = two(slant, o - n); s = fall(y, o - n + 1, per); more = f64x2.gt(s, most); most = pick(s, most, more); step = pick(i64x2.splat(-n + 1), step, more); far = pick(per, far, more);
  s = fall(y, o + n, down); more = f64x2.gt(s, most); most = pick(s, most, more); step = pick(i64x2.splat(n), step, more); far = pick(down, far, more);
  per = two(slant, o - 1); s = fall(y, o + n - 1, per); more = f64x2.gt(s, most); most = pick(s, most, more); step = pick(i64x2.splat(n - 1), step, more); far = pick(per, far, more);
  per = two(slant, o); s = fall(y, o + n + 1, per); more = f64x2.gt(s, most); step = pick(i64x2.splat(n + 1), step, more); far = pick(per, far, more);
  const found = i64x2.add(step, i64x2(o, o + 1));
  v128.store64_lane(to + (<usize>o << 2), i32x4.shuffle(found, found, 0, 2, 0, 2), 0);
  v128.store64_lane(away + (<usize>o << 2), f32x4.demote_f64x2_zero(far), 0);
}

/** Gathers the water, downstream first, and lets it wear the land down. */
export function wear(): void {
  // Whoever drains into a cell comes after it: first all that drain nowhere, then those that drain into them, each in the order of their numbers.
  let last = 0, k = 0;
  for (let o = 0; o < count; o++) if (whole(to, o) == o) put(order, last++, o);
  const roots = last;
  for (; k < last; k++) {
    // One bit for each neighbour that drains into the cell. Beyond the first and the last row stands a number that no cell has.
    const o = whole(order, k), self = i32x4.splat(o), here = to + (<usize>o << 2) - 4, row = <usize>n << 2;
    let b = i8x16.bitmask(i8x16.narrow_i16x8_s(i16x8.narrow_i32x4_s(i32x4.eq(v128.load(here - row), self), i32x4.eq(v128.load(here), self)), i16x8.narrow_i32x4_s(i32x4.eq(v128.load(here + row), self), i32x4.splat(0))));
    if (k < roots) b &= ~32;
    // Most have none, one or two: those are written down without asking how many there are.
    put(order, last, around(o, ctz(b))); last += i32(b != 0); b &= b - 1;
    put(order, last, around(o, ctz(b))); last += i32(b != 0); b &= b - 1;
    for (; b; b &= b - 1) put(order, last++, around(o, ctz(b)));
  }
  // To begin with there is as much water in each as it has square metres.
  for (let j = 0; j < n; j++) {
    const deep = f64x2.splat(long(wide, j)), row = flow + (<usize>(j * n) << 2);
    for (let i = 0; i < n; i += 2) { const c = <usize>min(i, n - 2); v128.store64_lane(row + (c << 2), f32x4.demote_f64x2_zero(f64x2.mul(v128.load(wide + (c << 3)), deep)), 0); }
  }
  for (k = last - 1; k >= roots; k--) { const o = whole(order, k), r = whole(to, o); single(flow, r, load<f32>(flow + (<usize>r << 2)) + load<f32>(flow + (<usize>o << 2))); }
  // Two at a time, unless the second drains into the first.
  for (k = roots; k + 1 < last; k += 2) {
    const o = whole(order, k), p = whole(order, k + 1);
    if (whole(to, p) == o) { worn(o, o); worn(p, p); } else worn(o, p);
  }
  if (k < last) worn(whole(order, k), whole(order, k));
}
// @ts-ignore: decorator
@inline function both(list: usize, o: i32, p: i32): v128 { return f64x2.promote_low_f32x4(v128.load32_lane(list + (<usize>p << 2), v128.load32_zero(list + (<usize>o << 2)), 1)); }
// @ts-ignore: decorator
@inline function heights(o: i32, p: i32): v128 { return v128.load64_lane(h + (<usize>p << 3), v128.load64_zero(h + (<usize>o << 3)), 1); }
/** Brings two cells nearer to the balance between what lifts them and the water that takes away. Neither may drain into the other. */
function worn(o: i32, p: i32): void {
  const near = both(away, o, p), round = f64x2.splat(ROUND), f = f64x2.mul(f64x2.mul(round, f64x2.sqrt(both(flow, o, p))), near), low = heights(whole(to, o), whole(to, p));
  const y = f64x2.div(f64x2.add(f64x2.add(heights(o, p), f64x2.mul(round, both(lift, o, p))), f64x2.mul(f, low)), f64x2.add(f64x2.splat(1), f));
  const v = f64x2.min(f64x2.max(y, f64x2.add(low, f64x2.div(f64x2.splat(LEAST), near))), f64x2.add(low, f64x2.div(both(stands, o, p), near)));
  v128.store64_lane(h + (<usize>o << 3), v, 0); v128.store64_lane(h + (<usize>p << 3), v, 1);
}

/** Every cell moves toward the mean of its neighbours, as far as its soil lets it. */
export function creep(): void {
  // What the last row and this one were before they moved.
  const mark = end, row = <usize>n << 3, one = f64x2.splat(1), quarter = f64x2.splat(0.25);
  let above = reserve(row), here = reserve(row);
  memory.copy(above, h, row);
  for (let j = 1; j < n - 1; j++) {
    const line = h + <usize>j * row;
    memory.copy(here, line, row);
    // Two at a time. The last of an odd row goes with the one before it, which comes out the same a second time.
    for (let i = 1; i < n - 1; i += 2) {
      const c = min(i, n - 3), x = <usize>c << 3, k = two(soil, j * n + c), y = v128.load(here + x);
      const mean = f64x2.mul(f64x2.mul(f64x2.add(f64x2.add(f64x2.add(v128.load(here + x - 8), v128.load(here + x + 8)), v128.load(above + x)), v128.load(line + row + x)), quarter), k), moved = f64x2.add(f64x2.mul(y, f64x2.sub(one, k)), mean);
      v128.store(line + x, v128.bitselect(moved, y, f64x2.gt(k, f64x2.splat(0))));
    }
    const last = above; above = here; here = last;
  }
  end = mark;
}

/** Keeps the heights for the next grid in single precision, and returns where they lie. */
export function keep(): usize {
  for (let o = 0; o < count; o++) single(before, o, <f32>height(o));
  coarse = n;
  return before;
}
