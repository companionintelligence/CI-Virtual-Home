import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { Walkable } from '../scene/plan';
import { RADIUS, STEP } from './visitor';
import type { WalkSpace } from './WalkSpace';

type Rect = Walkable['rect'];

export const CELL = 0.2;
/** Pockets smaller than this, such as the middle of a kitchen island, are not places to go, in square metres. */
const POCKET = 1.5;
/** Corners no larger than this may be shut off by furniture: a place this many metres further away that one can leave on foot is better. */
const CORNER = 6, DETOUR = 1.2;
/** Gaps between furniture hold fewer places than this. */
const GAP = 10;
/** Steps up to this height are taken in passing; for one metre of height above it people would rather walk this many metres more, as to the foot of a stair. */
export const EASY = 0.3, CLIMB = 8;

function around(rects: readonly Rect[]): Rect {
  const x = Math.min(...rects.map((r) => r.x), Infinity), z = Math.min(...rects.map((r) => r.z), Infinity);
  return rects.length === 0 ? { x: 0, z: 0, w: 0, d: 0 } : { x, z, w: Math.max(...rects.map((r) => r.x + r.w)) - x, d: Math.max(...rects.map((r) => r.z + r.d)) - z };
}

/** The places of a net as flat arrays, for whoever goes over all of them: x, y and z of each, its cell, and the first place of each cell, row after row from the north-west corner. */
export interface Net { places: Float32Array; cellOf: Uint32Array; first: Uint32Array; roomy: Uint8Array; wide: number; deep: number; x0: number; z0: number }

/** Every place in a home where a visitor can stand, about 0.2 m apart on each storey, and how they connect on foot. */
export class NavGrid {
  /** x, y, z of each place. */
  private places = new Float32Array(0);
  private cellOf = new Uint32Array(0);
  /** First place of each cell; the last entry is the total. */
  private readonly first: Uint32Array;
  /** 1 where nothing solid is near, so neighbors at the same height need no further check; 2 where that is open ground, at any height. */
  private roomy = new Uint8Array(0);
  /** Which connected area each place belongs to, and how many places that has. */
  private area = new Int32Array(0);
  private readonly sizes: number[] = [];
  /** How much closer than any other a place of each area has to be. */
  private shut: readonly number[] = [];
  private readonly wide: number; private readonly deep: number;
  private readonly x0: number; private readonly z0: number;

  /** Ready to use, or with `later` once `build` has run to its end. */
  constructor(private readonly space: WalkSpace, { x, z, w, d }: Rect = around(space.floors.map((f) => f.rect)), later = false) {
    this.x0 = x; this.z0 = z;
    this.wide = Math.max(1, Math.ceil(w / CELL)); this.deep = Math.max(1, Math.ceil(d / CELL));
    this.first = new Uint32Array(this.wide * this.deep + 1);
    if (!later) for (const work = this.build(); !work.next().done;);
  }

  get count(): number { return this.places.length / 3; }
  get net(): Net { const { places, cellOf, first, roomy, wide, deep, x0, z0 } = this; return { places, cellOf, first, roomy, wide, deep, x0, z0 }; }
  /** Visits every place that can be walked to straight from this one. */
  beside(i: number, visit: (place: number, diagonal: boolean) => void): void { this.around(i, (n, diagonal) => { if (this.linked(i, n)) visit(n, diagonal); }); }

  /** Finds the places and joins them, in pieces of less than a millisecond or so. */
  *build(): Generator<void, void> {
    const { space, wide, deep, first } = this, places: number[] = [], cellOf: number[] = [], roomy: number[] = [];
    for (let j = 0, cell = 0; j < deep; j++) {
      for (let i = 0; i < wide; i++, cell++) {
        first[cell] = cellOf.length;
        const x = this.x0 + (i + 0.5) * CELL, z = this.z0 + (j + 0.5) * CELL;
        for (const y of space.floorsAt(x, z)) {
          if (!space.blocked(x, z, y)) { places.push(x, y, z); cellOf.push(cell); roomy.push(space.blocked(x, z, y, RADIUS + 0.2) ? 0 : space.open(x, z, y) ? 2 : 1); continue; }
          // A narrow doorway can fall between two cell centers; the free spot is then a little to the side.
          const [px, pz] = space.beside(x, z, y), floor = space.floorAt(px, pz, y);
          if (floor === null || Math.abs(px - x) > CELL / 2 || Math.abs(pz - z) > CELL / 2 || space.blocked(px, pz, floor)) continue;
          places.push(px, floor, pz); cellOf.push(cell); roomy.push(0);
        }
      }
      yield;
    }
    first[wide * deep] = cellOf.length;
    this.places = Float32Array.from(places);
    this.cellOf = Uint32Array.from(cellOf);
    this.roomy = Uint8Array.from(roomy);
    const area = this.area = new Int32Array(this.count).fill(-1);
    for (let start = 0; start < area.length; start++) {
      if (area[start]! >= 0) continue;
      const id = this.sizes.length, queue = [start];
      area[start] = id;
      for (let head = 0; head < queue.length; head++) {
        this.around(queue[head]!, (n) => { if (area[n]! < 0 && this.linked(queue[head]!, n)) { area[n] = id; queue.push(n); } });
        if (head % 256 === 255) yield;
      }
      this.sizes.push(queue.length);
    }
    this.shut = this.sizes.map((n) => (n * CELL * CELL < POCKET ? Infinity : n * CELL * CELL < CORNER ? DETOUR : 0));
  }

  /** Whether areas that are cut off from each other come together in a window, now that something in it no longer counts. */
  opens(window: Rect): boolean {
    const near = new Set<number>(), met = new Map<number, number>();
    for (let z = window.z; z <= window.z + window.d; z += CELL) for (let x = window.x; x <= window.x + window.w; x += CELL) for (const a of this.areasAt(x, z)) near.add(a.area);
    if (near.size < 2) return false;
    const local = new NavGrid(this.space, window);
    for (let i = 0; i < local.count; i++) {
      const [x, y, z] = local.place(i), own = local.area[i]!, area = this.areasAt(x, z).find((a) => Math.abs(a.y - y) <= STEP)?.area;
      if (area === undefined) continue;
      if ((met.get(own) ?? area) !== area) return true;
      met.set(own, area);
    }
    return false;
  }

  /** The areas at a point of the plan, storey by storey, but for gaps between furniture. */
  private areasAt(x: number, z: number): { y: number; area: number }[] {
    const i = Math.floor((x - this.x0) / CELL), j = Math.floor((z - this.z0) / CELL), cell = j * this.wide + i, out: { y: number; area: number }[] = [];
    if (i < 0 || i >= this.wide || j < 0 || cell >= this.first.length - 1) return out;
    for (let n = this.first[cell]!; n < this.first[cell + 1]!; n++) if (this.sizes[this.area[n]!]! >= GAP) out.push({ y: this.places[n * 3 + 1]!, area: this.area[n]! });
    return out;
  }

  place(i: number): Vec3 { return [this.places[i * 3]!, this.places[i * 3 + 1]!, this.places[i * 3 + 2]!]; }

  /** The closest place to stand, other storeys counting as far away. `from` leaves only places that can be walked to from there. */
  nearest(point: Vec3, reach = Infinity, from?: Vec3): Vec3 | null {
    const start = from ? this.closest(from, 1) : -1;
    if (from && start < 0) return null;
    const i = this.closest(point, reach, from && ((n) => this.area[n] === this.area[start]));
    return i < 0 ? null : this.place(i);
  }

  /** The first place met when walking outward from a start, nearest first, that is acceptable. Only one place in every square metre or so is asked about. */
  seek(from: Vec3, accept: (place: Vec3) => boolean): Vec3 | null {
    const start = this.closest(from, 1), found = start < 0 ? null : this.search(start, (i) => { const c = this.cellOf[i]!; return (c % this.wide) % 4 === 0 && Math.floor(c / this.wide) % 4 === 0 && accept(this.place(i)); }, () => 0);
    return found && this.place(found[found.length - 1]!);
  }

  /** The way on foot, as few corners as it takes. A goal nobody can stand on is replaced by the closest place that can be reached. */
  path(from: Vec3, to: Vec3): Vec3[] | null {
    const start = this.closest(from, 1);
    if (start < 0) return null;
    const goal = this.closest(to, Infinity, (n) => this.area[n] === this.area[start]);
    if (goal < 0) return null;
    const p = this.places, chain = this.search(start, (i) => i === goal, (i) => Math.hypot(p[i * 3]! - p[goal * 3]!, p[i * 3 + 2]! - p[goal * 3 + 2]!));
    if (!chain) return null;
    const exact = this.space.canStand(to[0], to[2], to[1]) && this.space.clear(this.place(goal), to);
    return this.straighten(this.straighten([from, ...chain.map((i) => this.place(i)), ...(exact ? [to] : [])]));
  }

  /** The number of the place that `nearest` finds, or -1. */
  closest([x, y, z]: Vec3, reach: number, accept?: (place: number) => boolean): number {
    let best = -1, least = Infinity;
    const { places: p, area, shut, first, wide, deep } = this, from = (v: number): number => Math.max(0, Math.floor((v - reach) / CELL)), to = (v: number, end: number): number => Math.min(end, Math.floor((v + reach) / CELL) + 1);
    const i0 = from(x - this.x0), i1 = to(x - this.x0, wide), j1 = to(z - this.z0, deep);
    if (i0 < i1) for (let j = from(z - this.z0); j < j1; j++) for (let i = first[j * wide + i0]!, end = first[j * wide + i1]!, o = i * 3; i < end; i++, o += 3) {
      const dy = (p[o + 1]! - y) * 3, d = Math.sqrt((p[o]! - x) ** 2 + (p[o + 2]! - z) ** 2 + dy * dy);
      if (d < reach && d + shut[area[i]!]! < least && (!accept || accept(i))) { least = d + shut[area[i]!]!; best = i; }
    }
    return best;
  }

  /** Visits the places in the eight cells around one, at a height within one step. */
  private around(i: number, visit: (place: number, diagonal: boolean) => void): void {
    const cell = this.cellOf[i]!, column = cell % this.wide, y = this.places[i * 3 + 1]!;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const c = cell + dj * this.wide + di;
      if ((di === 0 && dj === 0) || column + di < 0 || column + di >= this.wide || c < 0 || c >= this.first.length - 1) continue;
      for (let n = this.first[c]!; n < this.first[c + 1]!; n++) if (Math.abs(this.places[n * 3 + 1]! - y) <= STEP) visit(n, di !== 0 && dj !== 0);
    }
  }

  private linked(a: number, b: number): boolean {
    const near = this.roomy[a]! > 0 && this.roomy[b]! > 0 && (this.roomy[a]! + this.roomy[b]! === 4 || Math.abs(this.places[a * 3 + 1]! - this.places[b * 3 + 1]!) < 0.05);
    return (near && !(this.space.relief && this.corner(a, b))) || this.space.clear(this.place(a), this.place(b));
  }

  /** Whether the way between two places leads across the corner of something nobody can stand on, such as the end of a bank. */
  private corner(a: number, b: number): boolean {
    const { cellOf, first, wide } = this, p = cellOf[a]!, q = cellOf[b]!, i = p % wide, k = q % wide, bare = (cell: number): boolean => first[cell] === first[cell + 1];
    return i !== k && p - i !== q - k && (bare(p - i + k) || bare(q - k + i));
  }

  /** A* over the places, a little wary of squeezing past things. `left` is at most what remains to the goal, in metres. */
  private search(start: number, isGoal: (place: number) => boolean, left: (place: number) => number): number[] | null {
    const cost = new Float32Array(this.count).fill(Infinity), came = new Int32Array(this.count).fill(-1), done = new Uint8Array(this.count), p = this.places, heap = new Heap();
    cost[start] = 0;
    heap.push(start, left(start));
    for (let i = heap.pop(); i >= 0; i = heap.pop()) {
      if (done[i] === 1) continue;
      done[i] = 1;
      if (isGoal(i)) {
        const chain = [i];
        for (let c = came[i]!; c >= 0; c = came[c]!) chain.push(c);
        return chain.reverse();
      }
      this.around(i, (n) => {
        if (done[n] === 1) return;
        const next = cost[i]! + Math.hypot(p[n * 3]! - p[i * 3]!, p[n * 3 + 2]! - p[i * 3 + 2]!) * (this.roomy[n]! > 0 ? 1 : 2) + Math.max(0, Math.abs(p[n * 3 + 1]! - p[i * 3 + 1]!) - EASY) * CLIMB;
        if (next >= cost[n]! - 1e-6 || !this.linked(i, n)) return;
        cost[n] = next; came[n] = i;
        heap.push(n, next + left(n));
      });
    }
    return null;
  }

  /** Drops the corners a straight walk can do without, keeping a hand's width from walls where there is room. */
  private straighten(points: Vec3[]): Vec3[] {
    const out = [points[0]!];
    for (let i = 0; i < points.length - 1;) {
      let j = points.length - 1;
      while (j > i + 1 && !this.space.clear(points[i]!, points[j]!, RADIUS + 0.08, EASY) && !(j === i + 2 && this.space.clear(points[i]!, points[j]!, RADIUS, EASY))) j = i + Math.max(1, (j - i) >> 1);
      out.push(points[j]!);
      i = j;
    }
    return out;
  }
}

/** A binary heap of places by priority. */
class Heap {
  private readonly items: number[] = [];
  private readonly keys: number[] = [];

  push(item: number, key: number): void {
    const { items, keys } = this;
    let i = items.length;
    items.push(item); keys.push(key);
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (keys[up]! <= key) break;
      items[i] = items[up]!; keys[i] = keys[up]!;
      i = up;
    }
    items[i] = item; keys[i] = key;
  }

  /** The item with the lowest key, or -1 when empty. */
  pop(): number {
    const { items, keys } = this, top = items[0];
    if (top === undefined) return -1;
    const item = items.pop()!, key = keys.pop()!, n = items.length;
    if (n === 0) return top;
    let i = 0;
    for (;;) {
      let down = i * 2 + 1;
      if (down >= n) break;
      if (down + 1 < n && keys[down + 1]! < keys[down]!) down++;
      if (keys[down]! >= key) break;
      items[i] = items[down]!; keys[i] = keys[down]!;
      i = down;
    }
    items[i] = item; keys[i] = key;
    return top;
  }
}
