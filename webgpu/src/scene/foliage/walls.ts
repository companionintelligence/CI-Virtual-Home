import type { Aabb } from '../geometry/MeshBuilder';

/** Metres a wall, floor or roof is thick at most: what is thicker is furniture, or stands at an angle and fills its box only in part. */
const THICK = 0.45;
/** Metres it measures at least the other two ways: anything smaller hides next to nothing. */
const WIDE = 0.9;
/** Pieces that are this close touch, metres. */
const SEAM = 0.002;
/** Radians across a gap between two walls through which a plant may go unseen. */
const GAP = 0.005;
/** Parts of a plant that are looked at one by one at most. One that takes more is drawn, hidden or not. */
const PARTS = 24;
/** Metres that count as gone for every radian the viewer turns, as walls beside the view do not hide. */
const TURN = 0.4;
/** Metres the viewer goes before the walls are sorted anew, before a plant in sight is looked at again, and before one that several walls hide together is. */
const PATIENCE = { walls: 0.2, shown: 0.12, hidden: 0.03 } as const;

type Box = [x0: number, y0: number, z0: number, x1: number, y1: number, z1: number];
const covers = (a: Readonly<Box>, b: Readonly<Box>, k: number): boolean => a[k]! <= b[k]! + SEAM && a[k + 3]! >= b[k + 3]! - SEAM;

/** Lets the pieces of a wall reach into each other as far as there is wall, so that no seam between them looks like a gap, and leaves out what lies inside another. */
function merged(solid: readonly Aabb[]): Box[] {
  const boxes = solid.filter(({ min, max }) => Math.min(max[0] - min[0], max[1] - min[1], max[2] - min[2]) <= THICK).map(({ min, max }): Box => [...min, ...max]);
  for (let round = 0, grown = true; grown && round < 8; round++) {
    grown = false;
    for (const box of boxes) for (const other of boxes) for (let k = 0; k < 3; k++) {
      if (other === box || !covers(other, box, (k + 1) % 3) || !covers(other, box, (k + 2) % 3) || other[k]! > box[k + 3]! + SEAM || other[k + 3]! < box[k]! - SEAM) continue;
      if (other[k]! < box[k]! - SEAM) { box[k] = other[k]!; grown = true; }
      if (other[k + 3]! > box[k + 3]! + SEAM) { box[k + 3] = other[k + 3]!; grown = true; }
    }
  }
  const area = (b: Readonly<Box>): number => { const [, wide, long] = [b[3] - b[0], b[4] - b[1], b[5] - b[2]].sort((p, q) => p - q); return wide! < WIDE ? 0 : wide! * long!; };
  const large = boxes.filter((b) => area(b) > 0).sort((a, b) => area(b) - area(a));
  return large.filter((b, i) => !large.some((a, j) => j < i && covers(a, b, 0) && covers(a, b, 1) && covers(a, b, 2)));
}

/** The walls and floors of a closed home: they hide the garden from whoever is indoors, and what grows behind the home from whoever stands before it. */
export class Walls {
  /** Two corners each. */
  private readonly boxes: Float64Array;
  /** Those that no other hides, from the nearest on, and for each the one that hides it, or itself. */
  private readonly bare: number[] = [];
  private readonly cover: Int32Array;
  /** Those of them in the view: how far they are, their corners as seen from the eye, and which they are. */
  private readonly near: Float64Array;
  private readonly seen: Float64Array;
  private readonly from: Int32Array;
  private count = 0;
  /** Where each box is among these, or -1. */
  private readonly place: Int32Array;
  private readonly eye = { x: 0, y: 0, z: 0 };
  private readonly side = { x: 0, y: 0, z: 0 };
  /** Metres the viewer has gone, and where the walls are sorted anew. */
  private gone = 0;
  private stale = 0;
  /** The box that hid each plant last, which most likely still does; up to where the last answer for it holds, and whether that was that it is hidden. */
  private readonly last: Int32Array;
  private readonly until: Float64Array;
  private readonly hidden: Uint8Array;
  /** The upright plane on which a plant is looked at: the way to it, and how far it is. */
  private fx = 0; private fz = 0; private away = 0;
  private parts = 0;

  constructor(solid: readonly Aabb[], plants: number) {
    this.boxes = Float64Array.from(merged(solid).flat());
    const boxes = this.boxes.length / 6;
    this.seen = new Float64Array(this.boxes.length);
    this.near = new Float64Array(boxes);
    this.cover = new Int32Array(boxes);
    this.from = new Int32Array(boxes);
    this.place = new Int32Array(boxes);
    this.last = new Int32Array(plants);
    this.until = new Float64Array(plants);
    this.hidden = new Uint8Array(plants);
  }

  /** Puts the viewer somewhere. `sides`: the planes around the view, as normal and distance each; only what grows between them can be asked for then. */
  stand({ x, y, z }: { x: number; y: number; z: number }, sides: ArrayLike<number> = []): void {
    const { boxes, bare, cover, eye, side, place, from } = this, [sx = 0, sy = 0, sz = 0] = [sides[0], sides[1], sides[2]];
    this.gone += Math.hypot(x - eye.x, y - eye.y, z - eye.z) + Math.hypot(sx - side.x, sy - side.y, sz - side.z) * TURN;
    eye.x = x; eye.y = y; eye.z = z; side.x = sx; side.y = sy; side.z = sz;
    if (this.gone >= this.stale) {
      this.stale = this.gone + PATIENCE.walls;
      const all = Array.from(cover, (_, n) => ({ n, far: this.reach(n) })).sort((a, b) => a.far - b.far);
      this.count = bare.length = 0;
      for (const { n } of all) {
        const o = this.list(n), by = this.find(Infinity, this.seen[o]!, this.seen[o + 3]!, this.seen[o + 1]!, this.seen[o + 4]!, this.seen[o + 2]!, this.seen[o + 5]!);
        cover[n] = by < 0 ? n : from[by]!;
        if (by < 0) { bare.push(n); this.count++; }
      }
    }
    this.count = 0;
    place.fill(-1);
    for (const n of bare) {
      const i = n * 6;
      let within = true;
      for (let k = 0; k < sides.length && within; k += 4) within = Math.max(sides[k]! * boxes[i]!, sides[k]! * boxes[i + 3]!) + Math.max(sides[k + 1]! * boxes[i + 1]!, sides[k + 1]! * boxes[i + 4]!) + Math.max(sides[k + 2]! * boxes[i + 2]!, sides[k + 2]! * boxes[i + 5]!) + sides[k + 3]! > 0;
      if (within) { this.list(n); place[n] = this.count++; }
    }
  }

  /** Puts box `n` at the end of those in the view, and says where its corners are. */
  private list(n: number): number {
    const { boxes, seen, eye, count } = this, i = n * 6, o = count * 6;
    for (let k = 0; k < 6; k += 3) { seen[o + k] = boxes[i + k]! - eye.x; seen[o + k + 1] = boxes[i + k + 1]! - eye.y; seen[o + k + 2] = boxes[i + k + 2]! - eye.z; }
    this.near[count] = this.reach(n); this.from[count] = n;
    return o;
  }
  private reach(n: number): number {
    const { boxes, eye: { x, y, z } } = this, i = n * 6;
    return Math.hypot(Math.max(0, boxes[i]! - x, x - boxes[i + 3]!), Math.max(0, boxes[i + 1]! - y, y - boxes[i + 4]!), Math.max(0, boxes[i + 2]! - z, z - boxes[i + 5]!));
  }

  /** Whether the viewer sees nothing of plant number `plant`, which stands `tall` metres high on `foot`. */
  hide(plant: number, x: number, foot: number, z: number, radius: number, tall: number): boolean {
    if (this.gone < this.until[plant]!) return this.hidden[plant] === 1;
    const dx = x - this.eye.x, dz = z - this.eye.z, low = foot - this.eye.y, high = low + tall, known = this.place[this.cover[this.last[plant]!]!]!;
    if (known >= 0 && this.holds(known, dx - radius, dx + radius, low, high, dz - radius, dz + radius)) return true;
    let hidden = !this.open(dx, low + tall / 2, dz);
    if (hidden) {
      const one = this.find(Math.hypot(dx, dz, tall) + Math.abs(low) + radius, dx - radius, dx + radius, low, high, dz - radius, dz + radius);
      if (one >= 0) { this.last[plant] = this.from[one]!; return true; }
      hidden = this.together(dx, dz, low, high, radius);
    }
    // Not all of them are looked at again in the same frame.
    this.until[plant] = this.gone + (hidden ? PATIENCE.hidden : PATIENCE.shown) * (0.6 + (plant * 0.618) % 0.8);
    this.hidden[plant] = hidden ? 1 : 0;
    return hidden;
  }

  /** Whether several boxes hide a plant that no single one does: its outline on a plane right before it, taken apart until each part is behind one. */
  private together(dx: number, dz: number, low: number, high: number, radius: number): boolean {
    const flat = Math.hypot(dx, dz), near = flat - radius, far = flat + radius, side = near * radius / Math.sqrt(near * far);
    if (near < radius * 0.01) return false;
    this.fx = dx / flat; this.fz = dz / flat; this.away = near; this.parts = PARTS;
    return this.behind(-side, side, low * (low < 0 ? 1 : near / far), high * (high > 0 ? 1 : near / far));
  }

  /** The nearest box that hides all of another, up to `far` metres away, or -1. */
  private find(far: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): number {
    for (let n = 0; n < this.count && this.near[n]! < far; n++) if (this.holds(n, x0, x1, y0, y1, z0, z1)) return n;
    return -1;
  }

  /** Whether box `n` hides all of another, of which it is enough to look at the corners: what a box hides is convex. */
  private holds(n: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): boolean {
    const { seen } = this, o = n * 6;
    // Along the lines to the corners, where each enters and leaves the box: on every axis the later way in and the earlier way out of the two sides.
    let a = seen[o]!, b = seen[o + 3]!, i = 1 / x0, j = 1 / x1, p = Math.min(a * i, b * i), q = Math.min(a * j, b * j);
    const lx = Math.max(p, q), hx = Math.min(Math.max(a * i, b * i), Math.max(a * j, b * j));
    if (!(lx <= 1)) return false;
    let front = p > 0 && q > 0;
    a = seen[o + 2]!; b = seen[o + 5]!; i = 1 / z0; j = 1 / z1; p = Math.min(a * i, b * i); q = Math.min(a * j, b * j);
    const lz = Math.max(p, q), hz = Math.min(Math.max(a * i, b * i), Math.max(a * j, b * j));
    if (!(lz <= 1 && lx <= hz && lz <= hx)) return false;
    front ||= p > 0 && q > 0;
    a = seen[o + 1]!; b = seen[o + 4]!; i = 1 / y0; j = 1 / y1; p = Math.min(a * i, b * i); q = Math.min(a * j, b * j);
    const ly = Math.max(p, q), hy = Math.min(Math.max(a * i, b * i), Math.max(a * j, b * j));
    return (front || (p > 0 && q > 0)) && ly <= 1 && lx <= hy && lz <= hy && ly <= hx && ly <= hz;
  }

  /** Whether nothing stands on the way to a point. */
  private open(dx: number, dy: number, dz: number): boolean {
    const { seen, near, count } = this, ix = 1 / dx, iy = 1 / dy, iz = 1 / dz, far = Math.hypot(dx, dy, dz);
    for (let n = 0, o = 0; n < count && near[n]! < far; n++, o += 6) {
      const ax = seen[o]! * ix, bx = seen[o + 3]! * ix, ay = seen[o + 1]! * iy, by = seen[o + 4]! * iy, az = seen[o + 2]! * iz, bz = seen[o + 5]! * iz, from = Math.max(Math.min(ax, bx), Math.min(ay, by), Math.min(az, bz));
      if (from > 0 && from <= 1 && from <= Math.min(Math.max(ax, bx), Math.max(ay, by), Math.max(az, bz))) return false;
    }
    return true;
  }

  /** Whether a part of the plane before the plant is behind the walls, from `u0` to `u1` metres to the side and from `v0` to `v1` up. */
  private behind(u0: number, u1: number, v0: number, v1: number): boolean {
    if (--this.parts < 0) return false;
    const { seen, near, count, fx, fz, away } = this, far = Math.hypot(away, Math.max(-u0, u1), Math.max(-v0, v1)), ax = 1 / (fx * away - fz * u0), az = 1 / (fz * away + fx * u0), bx = 1 / (fx * away - fz * u1), bz = 1 / (fz * away + fx * u1), a = 1 / v0, b = 1 / v1;
    for (let n = 0, o = 0; n < count && near[n]! < far; n++, o += 6) {
      const x0 = seen[o]!, x1 = seen[o + 3]!, z0 = seen[o + 2]!, z1 = seen[o + 5]!, p = Math.max(Math.min(x0 * ax, x1 * ax), Math.min(z0 * az, z1 * az)), pe = Math.min(Math.max(x0 * ax, x1 * ax), Math.max(z0 * az, z1 * az));
      if (!(p <= pe && p <= 1)) continue;
      const q = Math.max(Math.min(x0 * bx, x1 * bx), Math.min(z0 * bz, z1 * bz)), qe = Math.min(Math.max(x0 * bx, x1 * bx), Math.max(z0 * bz, z1 * bz));
      if (!(q <= qe && q <= 1)) continue;
      const y0 = seen[o + 1]!, y1 = seen[o + 4]!, r = Math.min(y0 * a, y1 * a), s = Math.min(y0 * b, y1 * b), out = Math.min(Math.max(y0 * a, y1 * a), Math.max(y0 * b, y1 * b)), up = Math.max(r, s);
      if (up <= 1 && Math.max(p, q) <= out && up <= Math.min(pe, qe) && ((p > 0 && q > 0) || (r > 0 && s > 0))) return true;
    }
    const u = (u0 + u1) / 2, v = (v0 + v1) / 2, wide = u1 - u0, high = v1 - v0;
    if (this.open(fx * away - fz * u, v, fz * away + fx * u)) return false;
    if (Math.max(wide, high) < GAP * away) return true;
    return wide > high ? this.behind(u0, u, v0, v1) && this.behind(u, u1, v0, v1) : this.behind(u0, u1, v, v1) && this.behind(u0, u1, v0, v);
  }
}
