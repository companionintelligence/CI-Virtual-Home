import type { Vec2, Vec3 } from '../geometry/MeshBuilder';

/** Columns, a bearing each, and rows, each a little farther out, in which the land around a lot is looked at. */
export const COLUMNS = 512, ROWS = 256;
/** Side of a square of them, of which each is divided by itself. */
const SQUARE = 256;
/** How much closer the bearings lie together where the view opens. */
export const TOWARD = 0.42;
/** How far past the rim it begins, as a share of the way there: between the two they are sewn together. And how many columns lie at most between two corners along the rim. */
export const GAP = 1.07; const SEAM = 4;
/** Metres from the home up to which the land lies where it is, and over which all that is farther off is drawn together. */
const TRUE_TO = 1200, WITHIN = 1500;

/** Where land `far` metres off is drawn: from the home it looks the same as if it were there, but it ends before the sky does. */
export const drawnAt = (far: number): number => { if (far <= TRUE_TO) return far; const t = (far - TRUE_TO) / WITHIN; return TRUE_TO + WITHIN * t / (1 + t); };
/** Draws a place in toward an eye over the middle of the lot. */
export function drawnIn([x, y, z]: Vec3, eye: number): Vec3 { const far = Math.hypot(x, z); if (far <= TRUE_TO) return [x, y, z]; const k = drawnAt(far) / far; return [x * k, eye + (y - eye) * k, z * k]; }

/** Sides of the ground around which the land lies: west, east, north and south of the middle, all of them positive. */
export interface Rim { west: number; east: number; north: number; south: number }

export interface FarLand {
  /** Places of its corners, first those along the rim in order of their bearing, and where each lies in `shape`, 0 to 1. */ points: Vec2[]; heights: Float32Array; at: Float32Array; rim: number;
  triangles: number[];
  /** Fall of the land toward the east and the south, share of trees, and how hollow it lies (above 0) or how it stands out, for every column and row. */ shape: Float32Array;
  /** Its height there, with what grows and stands on it. */ high: Float32Array; /** Bearing of the first column. */ start: number;
}

/** What grows at a place, from its height and its fall toward the east and the south. */
export type Growing = (x: number, z: number, y: number, east: number, south: number) => number;

/**
 * The land around a lot out to `reach`, in as many triangles as it may have. They are cut in half again and again where the land bends most,
 * as seen from the home: what lies behind a hill gets few, a ridge before the sky many. `start` is the bearing of the first column.
 */
export function farLand(ground: (x: number, z: number) => number, { rim, start, reach, eye, budget, growing, crowns, stands }: { rim: Rim; start: number; reach: number; eye: number; budget: number; growing: Growing; crowns(x: number, z: number, wood: number): number; /** Rock with a mesh of its own, null without any. */ stands: ((x: number, z: number) => number) | null }): FarLand {
  const wide = COLUMNS + 1, count = wide * (ROWS + 1), xs = new Float32Array(count), zs = new Float32Array(count), far = new Float32Array(count), bare = new Float32Array(count);
  for (let i = 0; i < wide; i++) {
    const t = i / COLUMNS, a = start + 2 * Math.PI * t + TOWARD * Math.sin(2 * Math.PI * t), c = Math.cos(a), s = Math.sin(a), near = GAP * Math.min(c > 0 ? rim.east / c : c < 0 ? rim.west / -c : Infinity, s > 0 ? rim.south / s : s < 0 ? rim.north / -s : Infinity);
    for (let j = 0, o = i; j <= ROWS; j++, o += wide) { const r = near * Math.pow(reach / near, j / ROWS); far[o] = r; xs[o] = c * r; zs[o] = s * r; bare[o] = i === COLUMNS ? bare[o - COLUMNS]! : ground(c * r, s * r); }
  }
  const shape = shaped(xs, zs, bare, growing), heights = new Float32Array(count);
  for (let o = 0; o < count; o++) heights[o] = bare[o]! + crowns(xs[o]!, zs[o]!, shape[o * 4 + 2]!);
  // How far wrong the land would lie, as an angle seen from the home, were a triangle not cut at the middle of its long side.
  const weigh = new Float32Array(count), wrong = new Float32Array(count);
  for (let i = 0; i < wide; i++) { let highest = -Infinity; for (let j = 0, o = i; j <= ROWS; j++, o += wide) { const up = (heights[o]! - eye) / far[o]!; weigh[o] = (up < highest - 0.012 ? 0.25 : 1) / far[o]!; highest = Math.max(highest, up); } }
  for (let i = SEAM; i < COLUMNS; i += SEAM) wrong[i] = Infinity;
  const squares = COLUMNS / SQUARE, all = SQUARE * SQUARE * 2 - 2, parents = all - SQUARE * SQUARE;
  for (let id = all - 1; id >= 0; id--) {
    const [ax, ay, bx, by, cx, cy] = cornersIn(id + 2);
    for (let q = 0; q < squares; q++) {
      const x = q * SQUARE, a = ay * wide + ax + x, b = by * wide + bx + x, m = ((ay + by) >> 1) * wide + ((ax + bx) >> 1) + x;
      let e = Math.max(wrong[m]!, Math.abs(heights[m]! - (heights[a]! + heights[b]!) / 2) * weigh[m]!);
      if (id < parents) e = Math.max(e, wrong[((ay + cy) >> 1) * wide + ((ax + cx) >> 1) + x]!, wrong[((by + cy) >> 1) * wide + ((bx + cx) >> 1) + x]!);
      wrong[m] = e;
      // The first column and the last are the same.
      const i = m % wide;
      if (i === 0) wrong[m + COLUMNS] = Math.max(e, wrong[m + COLUMNS]!); else if (i === COLUMNS) wrong[m - COLUMNS] = Math.max(e, wrong[m - COLUMNS]!);
    }
  }
  /** Goes down through the triangles until each is right enough. */
  const cut = (most: number, take: (a: number, b: number, c: number) => void): void => {
    const go = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number): void => {
      const mx = (ax + bx) >> 1, my = (ay + by) >> 1;
      if (Math.abs(ax - cx) + Math.abs(ay - cy) > 1 && wrong[my * wide + mx]! > most) { go(cx, cy, ax, ay, mx, my); go(bx, by, cx, cy, mx, my); } else take(ay * wide + ax, by * wide + bx, cy * wide + cx);
    };
    for (let q = 0; q < squares; q++) { const x = q * SQUARE; go(x, 0, x + SQUARE, SQUARE, x + SQUARE, 0); go(x + SQUARE, SQUARE, x, 0, x, SQUARE); }
  };
  let low = 0, high = 0.2;
  for (let k = 0; k < 13; k++) { const mid = k < 4 ? high / 6 : (low + high) / 2; let n = 0; cut(mid, () => { n++; }); if (n > budget) low = mid; else high = mid; }
  const used = new Int32Array(count).fill(-1), order: number[] = [], triangles: number[] = [];
  const raw: number[] = [];
  cut(high, (a, b, c) => { const turn = (b % wide - a % wide) * (Math.floor(c / wide) - Math.floor(a / wide)) - (Math.floor(b / wide) - Math.floor(a / wide)) * (c % wide - a % wide); if (turn > 0) raw.push(a, b, c); else raw.push(a, c, b); used[a] = used[b] = used[c] = 0; });
  for (let o = 0; o < count; o++) if (used[o] === 0) { used[o] = order.length; order.push(o); }
  for (const o of raw) triangles.push(used[o]!);
  return {
    high: stands ? heights.map((y, o) => y + stands(xs[o]!, zs[o]!)) : heights, start, points: order.map((o) => [xs[o]!, zs[o]!]), heights: Float32Array.from(order, (o) => heights[o]!), at: Float32Array.from(order.flatMap((o) => [(o % wide) / COLUMNS, Math.floor(o / wide) / ROWS])), rim: order.findIndex((o) => o >= wide), triangles, shape,
  };
}

/** Where the corner of a column and a row lies. */
export function placeOf(i: number, j: number, { rim, start, reach }: { rim: Rim; start: number; reach: number }): Vec2 {
  const t = i / COLUMNS, a = start + 2 * Math.PI * t + TOWARD * Math.sin(2 * Math.PI * t), c = Math.cos(a), s = Math.sin(a), near = GAP * Math.min(c > 0 ? rim.east / c : c < 0 ? rim.west / -c : Infinity, s > 0 ? rim.south / s : s < 0 ? rim.north / -s : Infinity), r = near * Math.pow(reach / near, j / ROWS);
  return [c * r, s * r];
}

/** The column and the row of a place, 0 to 1 as in `FarLand.at`. */
export function lieOf(x: number, z: number, { rim, start, reach }: { rim: Rim; start: number; reach: number }): Vec2 {
  const far = Math.hypot(x, z), c = x / far, s = z / far, near = GAP * Math.min(c > 0 ? rim.east / c : c < 0 ? rim.west / -c : Infinity, s > 0 ? rim.south / s : s < 0 ? rim.north / -s : Infinity), full = 2 * Math.PI, bearing = (((Math.atan2(s, c) - start) % full) + full) % full;
  let t = bearing - TOWARD * 0.75 * Math.sin(bearing);
  for (let k = 0; k < 4; k++) t -= (t + TOWARD * Math.sin(t) - bearing) / (1 + TOWARD * Math.cos(t));
  return [Math.min(1, Math.max(0, t / full)), Math.min(1, Math.max(0, Math.log(far / near) / Math.log(reach / near)))];
}

/** Corners of a triangle within a square, by its number: 2 and 3 are the halves of the square, and each has twice its own number, and that and one, for its halves. */
function cornersIn(id: number): [number, number, number, number, number, number] {
  let ax = 0, ay = 0, bx = 0, by = 0, cx = 0, cy = 0;
  if (id & 1) { bx = by = cx = SQUARE; } else { ax = ay = cy = SQUARE; }
  while ((id >>= 1) > 1) {
    const mx = (ax + bx) >> 1, my = (ay + by) >> 1;
    if (id & 1) { bx = ax; by = ay; ax = cx; ay = cy; } else { ax = bx; ay = by; bx = cx; by = cy; }
    cx = mx; cy = my;
  }
  return [ax, ay, bx, by, cx, cy];
}

/** The lie of the land at every place, from its neighbours. */
function shaped(xs: Float32Array, zs: Float32Array, y: Float32Array, growing: Growing): Float32Array {
  const wide = COLUMNS + 1, shape = new Float32Array(xs.length * 4);
  for (let j = 0, o = 0; j <= ROWS; j++) for (let i = 0; i < wide; i++, o++) {
    const w = i > 0 ? o - 1 : o + COLUMNS - 1, e = i < COLUMNS ? o + 1 : o - COLUMNS + 1, n = j > 0 ? o - wide : o, s = j < ROWS ? o + wide : o, ux = xs[e]! - xs[w]!, uz = zs[e]! - zs[w]!, uy = y[e]! - y[w]!, vx = xs[s]! - xs[n]!, vz = zs[s]! - zs[n]!, vy = y[s]! - y[n]!, by = ux * vz - uz * vx, east = (uy * vz - uz * vy) / by, south = (ux * vy - uy * vx) / by;
    // Against what lies three steps off on each side, as a slope.
    const k = 3, iw = i >= k ? o - k : o + COLUMNS - k, ie = i + k <= COLUMNS ? o + k : o + k - COLUMNS, jn = j >= k ? o - k * wide : o, js = j + k <= ROWS ? o + k * wide : o, hollow = (y[iw]! + y[ie]! + y[jn]! + y[js]! - 4 * y[o]!) / Math.max(1, Math.hypot(xs[ie]! - xs[iw]!, zs[ie]! - zs[iw]!) + Math.hypot(xs[js]! - xs[jn]!, zs[js]! - zs[jn]!));
    shape.set([east, south, growing(xs[o]!, zs[o]!, y[o]!, east, south), hollow], o * 4);
  }
  return shape;
}
