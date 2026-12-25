import type { Aabb, Vec3 } from './geometry/MeshBuilder';
import type { PlanRoom } from './plan';

/** Everything outdoors, as one place. */
export const OUTSIDE = -1;
/** The part of a zone that reaches out of its room, or from outdoors into one, and may be seen where its own place is not; see `BatchRange`. */
export const LOOSE = -1;
/** The part of the open land that is a home's own lot, with all that stands on it. */
export const LOT = 100;
/** Parts that are drawn only while the Core of a home is being set up, and only when it is not. */
export const SETUP = 101, AFTER = 102;

/**
 * A gap in the side of a room: a doorway, a window, a stairwell, or air where there is no wall. It is a flat rectangle, so its corners are the same along `axis`. Whatever is seen of `to`
 * from `room` is seen through one of these, and the other way round.
 */
export interface Portal { /** Index in `HomePlan.rooms`. */ room: number; /** The place behind it: another index, or OUTSIDE. */ to: number; axis: 0 | 1 | 2; /** 1 when that lies toward greater coordinates. */ way: 1 | -1; min: Vec3; max: Vec3 }
/** `joined`: rooms whose boxes run into each other, as those around a corner do, so nothing is known to stand between them. */
export interface PortalPlan { portals: Portal[]; joined: [number, number][] }

/** Metres a wall or a floor may be thick, how far it may reach into the room, and how far beyond a room's side the next place may begin. */
const THICK = 0.62, WITHIN = 0.2, BEYOND = 0.5;
/** Metres inside the side of a room where its roof is looked for. */
const EDGE = 0.05;
/** Metres: narrower gaps are where two boxes nearly meet, and no opening. */
const SLIT = 0.03;
/** Rooms that share more than this many metres each way have no side between them. */
const SHARED = 0.02;

type Span = [number, number];

/** Finds every gap through which the rooms of a home see each other and the garden: the sides of each room's box, less the walls, floors and roofs that stand there. */
export function findPortals(rooms: readonly PlanRoom[], occluders: readonly Aabb[]): PortalPlan {
  const inside = rooms.map((room, index) => ({ index, box: room.box })).filter(({ index }) => rooms[index]!.indoor), portals: Portal[] = [], joined: [number, number][] = [];
  inside.forEach((a, i) => inside.slice(i + 1).forEach((b) => { if ([0, 1, 2].every((k) => Math.min(a.box.max[k]!, b.box.max[k]!) - Math.max(a.box.min[k]!, b.box.min[k]!) > SHARED)) joined.push([a.index, b.index]); }));
  const sheets = [0, 1, 2].map((k) => occluders.filter((o) => o.max[k]! - o.min[k]! < THICK));
  for (const { index, box } of inside) for (const axis of [0, 1, 2] as const) for (const way of [1, -1] as const) {
    const u = axis === 0 ? 2 : 0, v = axis === 1 ? 2 : 1, at = way > 0 ? box.max[axis] : box.min[axis], us: Span = [box.min[u]!, box.max[u]!], vs: Span = [box.min[v]!, box.max[v]!];
    // How far something lies beyond the side; negative inside the room.
    const near = (o: Aabb): number => way > 0 ? o.min[axis] - at : at - o.max[axis], far = (o: Aabb): number => way > 0 ? o.max[axis] - at : at - o.min[axis];
    const over = (o: Aabb): boolean => o.min[u]! < us[1] && o.max[u]! > us[0] && o.min[v]! < vs[1] && o.max[v]! > vs[0];
    // A sloping roof meets the top of the room only at its ridge; further down it still closes it.
    const deep = axis === 1 && way > 0 ? box.max[1] - box.min[1] - 1.8 : WITHIN, walls = sheets[axis]!.filter((o) => over(o) && near(o) > -Math.max(WITHIN, deep) && near(o) < BEYOND);
    // Above the eaves of such a room there is no wall to its sides, but the roof has come down inside them. A gallery does so too, but has a ceiling over it.
    const lids = axis === 1 ? [] : sheets[1]!.filter((o) => o.min[u]! < us[1] && o.max[u]! > us[0] && o.min[1] > box.min[1] + 1.5 && near(o) < -EDGE && far(o) > -EDGE);
    const next = inside.filter((r) => r.index !== index && over(r.box) && near(r.box) > -WITHIN && near(r.box) < BEYOND);
    const lines = (k: number, [from, to]: Span): number[] => [from, to, ...[...walls, ...lids, ...next.map((r) => r.box)].flatMap((o) => [o.min[k]!, o.max[k]!])].filter((c) => c >= from && c <= to).sort((a, b) => a - b).filter((c, i, all) => i === 0 || c - all[i - 1]! > 1e-4);
    const x = lines(u, us), y = lines(v, vs), wide = x.length - 1, high = y.length - 1, place = new Int16Array(wide * high).fill(-2);
    const covers = (o: Aabb, a: number, b: number): boolean => o.min[u]! < a && o.max[u]! > a && o.min[v]! < b && o.max[v]! > b;
    for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) {
      const a = (x[i]! + x[i + 1]!) / 2, b = (y[j]! + y[j + 1]!) / 2;
      if (walls.some((o) => covers(o, a, b)) || (axis !== 1 && lids.reduce((top, o) => o.min[u]! < a && o.max[u]! > a ? Math.max(top, o.max[1]) : top, -Infinity) <= y[j]! + 0.02 && lids.some((o) => o.min[u]! < a && o.max[u]! > a))) continue;
      const beyond = next.filter((r) => covers(r.box, a, b)).sort((p, q) => near(p.box) - near(q.box))[0];
      place[j * wide + i] = beyond ? beyond.index : OUTSIDE;
    }
    // Neighboring cells that lead to the same place make one gap.
    for (let start = 0; start < place.length; start++) {
      const to = place[start]!;
      if (to < OUTSIDE) continue;
      let [i0, i1, j0, j1] = [wide, 0, high, 0];
      const open = [start];
      place[start] = -2;
      while (open.length > 0) {
        const cell = open.pop()!, i = cell % wide, j = (cell - i) / wide;
        i0 = Math.min(i0, i); i1 = Math.max(i1, i + 1); j0 = Math.min(j0, j); j1 = Math.max(j1, j + 1);
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const p = i + di, q = j + dj; if (p >= 0 && q >= 0 && p < wide && q < high && place[q * wide + p] === to) { place[q * wide + p] = -2; open.push(q * wide + p); } }
      }
      if (x[i1]! - x[i0]! < SLIT || y[j1]! - y[j0]! < SLIT) continue;
      const min: [number, number, number] = [at, at, at], max: [number, number, number] = [at, at, at];
      min[u] = x[i0]!; max[u] = x[i1]!; min[v] = y[j0]!; max[v] = y[j1]!;
      portals.push({ room: index, to, axis, way, min, max });
    }
  }
  return { portals, joined };
}

/** Metres added around every gap, for frames that stand out from the wall and for two eyes that look from beside the middle; and before and behind it, for what lies in the thickness of the wall. */
const AROUND = 0.12, DEPTH = 0.12;
/** Metres: whoever is this close to a gap may be standing in it. */
const IN_IT = 0.35;
/** The least distance before the eye that counts as ahead. */
const AHEAD = 0.01;

/** Parts of the picture kept for one place; what more gaps show of it counts as one. */
const FRAMES = 8;

/** Which places of a closed home a camera sees, and in what parts of its picture: looks through the gaps from where the camera stands, and through those beyond them, each time only as far as the last one lets it. */
export class Lookout {
  /** Up to eight parts of the picture for each place, the last of them the garden: left, bottom, right and top, from -1 to 1. */
  private readonly frames: Float64Array;
  private readonly counts: Uint8Array;
  private readonly boxes: { index: number; box: Aabb }[];
  private readonly gaps: { to: number; portal: Portal | null; way: number }[][];
  private readonly corners = new Float64Array(24);
  private readonly found = new Float64Array(4);
  private readonly eye: [number, number, number] = [0, 0, 0];
  private view: ArrayLike<number> = [];
  /** Rooms there are; also the number of the garden. */
  readonly places: number;

  constructor({ portals, joined }: PortalPlan, rooms: readonly PlanRoom[]) {
    this.places = rooms.length;
    this.frames = new Float64Array((rooms.length + 1) * FRAMES * 4);
    this.counts = new Uint8Array(rooms.length + 1);
    this.boxes = rooms.map((room, index) => ({ index, box: room.box })).filter(({ index }) => rooms[index]!.indoor);
    this.gaps = Array.from({ length: rooms.length + 1 }, () => []);
    for (const portal of portals) {
      this.gaps[portal.room]!.push({ to: this.at(portal.to), portal, way: portal.way });
      // Rooms list the gaps between them from both sides; the garden has no list of its own.
      if (portal.to === OUTSIDE) this.gaps[rooms.length]!.push({ to: portal.room, portal, way: -portal.way });
    }
    for (const [a, b] of joined) { this.gaps[this.at(a)]!.push({ to: this.at(b), portal: null, way: 0 }); this.gaps[this.at(b)]!.push({ to: this.at(a), portal: null, way: 0 }); }
  }

  /** `view`: the camera's projection times its view matrix, column by column. `above`: for the image in a floor or on water, what the camera over it sees; that image is turned sideways. */
  look(view: ArrayLike<number>, x: number, y: number, z: number, above: Lookout | null = null): void {
    const { eye, places } = this;
    this.view = view;
    eye[0] = x; eye[1] = y; eye[2] = z;
    this.counts.fill(0);
    if (above) {
      for (let place = 0; place <= places; place++) for (let i = 0, o = place * FRAMES * 4; i < above.counts[place]!; i++, o += 4) this.visit(place, -above.frames[o + 2]!, above.frames[o + 1]!, -above.frames[o]!, above.frames[o + 3]!);
      return;
    }
    let some = false;
    for (const margin of [0.02, 0.3]) {
      for (const { index, box: { min, max } } of this.boxes) if (x > min[0] - margin && x < max[0] + margin && y > min[1] - margin && y < max[1] + margin && z > min[2] - margin && z < max[2] + margin) { some = true; this.visit(index, -1, -1, 1, 1); }
      if (some) return;
    }
    this.visit(places, -1, -1, 1, 1);
  }

  /** Whether a room, or with `places` the garden, shows at all. */
  sees(place: number): boolean { return this.counts[place]! > 0; }

  /** Whether anything in a box can show in the parts of the picture that its place takes up. */
  shows(place: number, min: ArrayLike<number>, max: ArrayLike<number>): boolean {
    const { frames, corners, view: m } = this, count = this.counts[place]!;
    if (count === 0) return false;
    let ahead = false;
    for (let i = 0; i < 8; i++) {
      const x = (i & 1 ? max : min)[0]!, y = (i & 2 ? max : min)[1]!, z = (i & 4 ? max : min)[2]!, w = corners[i * 3 + 2] = m[3]! * x + m[7]! * y + m[11]! * z + m[15]!;
      corners[i * 3] = m[0]! * x + m[4]! * y + m[8]! * z + m[12]!; corners[i * 3 + 1] = m[1]! * x + m[5]! * y + m[9]! * z + m[13]!;
      ahead ||= w > 0;
    }
    if (ahead) for (let n = 0, o = place * FRAMES * 4; n < count; n++, o += 4) {
      // Each side of a frame is a plane through the eye, so points behind the camera are told apart too.
      let left = true, right = true, below = true, over = true;
      for (let i = 0; i < 24; i += 3) { const u = corners[i]!, v = corners[i + 1]!, w = corners[i + 2]!; left &&= u < frames[o]! * w; right &&= u > frames[o + 2]! * w; below &&= v < frames[o + 1]! * w; over &&= v > frames[o + 3]! * w; }
      if (!(left || right || below || over)) return true;
    }
    return false;
  }

  private at(place: number): number { return place === OUTSIDE ? this.places : place; }

  protected visit(place: number, x0: number, y0: number, x1: number, y1: number): void {
    const { frames, counts, eye } = this, from = place * FRAMES * 4, all = counts[place]!;
    for (let o = from; o < from + all * 4; o += 4) if (x0 >= frames[o]! && y0 >= frames[o + 1]! && x1 <= frames[o + 2]! && y1 <= frames[o + 3]!) return;
    if (all === FRAMES) {
      for (let o = from; o < from + all * 4; o += 4) { x0 = Math.min(x0, frames[o]!); y0 = Math.min(y0, frames[o + 1]!); x1 = Math.max(x1, frames[o + 2]!); y1 = Math.max(y1, frames[o + 3]!); }
      counts[place] = 0;
    }
    const last = from + counts[place]!++ * 4;
    frames[last] = x0; frames[last + 1] = y0; frames[last + 2] = x1; frames[last + 3] = y1;
    for (const { to, portal, way } of this.gaps[place]!) {
      if (portal === null) { this.visit(to, x0, y0, x1, y1); continue; }
      const { axis, min, max } = portal, ahead = way * (min[axis] - eye[axis]), u = axis === 0 ? 2 : 0, v = axis === 1 ? 2 : 1;
      if (ahead < -IN_IT) continue;
      if (ahead < IN_IT && eye[u] > min[u] - IN_IT && eye[u] < max[u] + IN_IT && eye[v] > min[v] - IN_IT && eye[v] < max[v] + IN_IT) { this.visit(to, x0, y0, x1, y1); continue; }
      const f = this.frame(portal, u, v);
      if (!f) continue;
      const a = Math.max(x0, f[0]!), b = Math.max(y0, f[1]!), c = Math.min(x1, f[2]!), d = Math.min(y1, f[3]!);
      if (a < c && b < d) this.visit(to, a, b, c, d);
    }
  }

  /** The part of the picture a gap takes up, or null when it is behind the camera. */
  private frame({ axis, min, max }: Portal, u: 0 | 2, v: 1 | 2): Float64Array | null {
    const { view: m, corners, found } = this;
    for (let i = 0; i < 8; i++) {
      const at = min[axis] + (i & 4 ? DEPTH : -DEPTH), p = i & 1 ? max[u] + AROUND : min[u] - AROUND, q = i & 2 ? max[v] + AROUND : min[v] - AROUND;
      for (let k = 0; k < 3; k++) { const row = k === 2 ? 3 : k; corners[i * 3 + k] = m[axis * 4 + row]! * at + m[u * 4 + row]! * p + m[v * 4 + row]! * q + m[12 + row]!; }
    }
    found[0] = found[1] = Infinity; found[2] = found[3] = -Infinity;
    for (let i = 0; i < 8; i++) {
      const o = i * 3, x = corners[o]!, y = corners[o + 1]!, w = corners[o + 2]!;
      if (w >= AHEAD) this.widen(x / w, y / w);
      // Edges that run through the plane of the camera are cut off just before it.
      for (let bit = 1; bit < 8; bit <<= 1) if (!(i & bit)) {
        const n = (i | bit) * 3, w1 = corners[n + 2]!;
        if (w >= AHEAD !== w1 >= AHEAD) { const t = (AHEAD - w) / (w1 - w); this.widen((x + (corners[n]! - x) * t) / AHEAD, (y + (corners[n + 1]! - y) * t) / AHEAD); }
      }
    }
    return found[0]! < found[2]! ? found : null;
  }
  private widen(x: number, y: number): void {
    const { found } = this;
    found[0] = Math.min(found[0]!, x); found[1] = Math.min(found[1]!, y); found[2] = Math.max(found[2]!, x); found[3] = Math.max(found[3]!, y);
  }
}
