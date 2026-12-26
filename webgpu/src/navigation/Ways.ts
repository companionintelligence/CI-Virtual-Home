import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { CELL, CLIMB, EASY, type NavGrid, type Net } from './NavGrid';
import { RADIUS, STEP } from './visitor';
import type { WalkSpace } from './WalkSpace';

/** Half widths of bodies that are told apart, in metres. Nobody slimmer than the first finds more ways. */
const WIDTHS = [RADIUS, 0.3, 0.35, 0.4, 0.45, 0.5] as const, ROOMY = 4;
/** What a metre costs where there is little room, against one in the open, and what it costs more for each metre it rises or falls on open ground: people go around a steep place when that is not much farther. */
const TIGHT = 2, STEEP = 1.2;
/** Places from which all distances are known. What remains of a way is never less than they say, so that a search looks at few places that do not lie on it. */
const MARKS = 8;
/** By how much a search trusts them over the way so far. In the open, hundreds of ways are equally short, and it would look at them all; like this none is more than so much longer than the shortest. */
const EAGER = 1.05;
/** Metres that a straight line keeps more from things than a body needs, metres between the places at which it is looked at, and how long a line in a narrow place is felt out exactly. */
const ROOM = 0.1, FEEL = 0.1, NARROW = 1.6;
/** Metres between the places at which the height of a way is kept, and before and after a corner over which one turns. */
const EVERY = 0.25, TURN = 0.3;
/** Places looked at before the page gets a turn. */
const SLICE = 400;

/** One place of a way. */
export interface Footing {
  /** The floor there: the ground as it lies, a deck, or the slope of a stair. */ at: Vec3;
  /** Which way is up from it. */ normal: Vec3;
  /** Radians that whoever walks there faces, 0 to the north and growing to the left. It turns over a stretch around each corner. */ yaw: number;
  /** On a stair, whose treads are level under each foot. */ stairs: boolean;
}

/** A way on foot, from its first to its last point. */
export class Way {
  /** Metres to its end, as seen from above. */
  readonly length: number;
  /** Metres from the start to each point. */
  private readonly ends: number[] = [0];
  /** Heights of the floor along the way, once somebody has asked for one. */
  private felt: Float32Array | null = null;

  /** `points`: the corners, to be walked to in straight lines. `reached`: it leads all the way to where it was asked to go, and not only as close as one can get. */
  constructor(private readonly space: WalkSpace, readonly points: readonly Vec3[], readonly reached: boolean) {
    for (let i = 1; i < points.length; i++) this.ends.push(this.ends[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![2] - points[i - 1]![2]));
    this.length = this.ends.at(-1)!;
  }

  /** What is underfoot so many metres from the start. */
  at(metres: number): Footing {
    const { space, length } = this, heights = this.felt ??= this.feel(), d = Math.min(length, Math.max(0, metres)), [x, z] = this.plan(d), i = Math.min(heights.length - 1, Math.floor(d / EVERY)), a = heights[i]!, b = heights[Math.min(heights.length - 1, i + 1)]!, guess = a + (b - a) * (d / EVERY - i);
    const y = space.floorAt(x, z, guess) ?? guess, normal = space.normal(x, z, y), [fx, fz] = this.plan(Math.max(0, d - TURN)), [tx, tz] = this.plan(Math.min(length, d + TURN));
    return { at: [x, y, z], normal, yaw: Math.atan2(fx - tx, fz - tz), stairs: normal[1] < 0.999 && !space.open(x, z, y) };
  }

  /** From one place to the next: only so it is known which of several storeys the way is on. */
  private feel(): Float32Array {
    const { space, points, length } = this, heights = new Float32Array(Math.ceil(length / EVERY) + 1);
    let y = points[0]![1];
    for (let i = 0; i < heights.length; i++) { const [x, z] = this.plan(i * EVERY); y = heights[i] = space.floorAt(x, z, y) ?? y; }
    return heights;
  }

  private plan(d: number): [number, number] {
    const { points, ends } = this;
    let i = 1;
    while (i < points.length - 1 && ends[i]! < d) i++;
    const a = points[i - 1]!, b = points[i] ?? a, long = (ends[i] ?? 0) - ends[i - 1]!, t = long > 0 ? Math.min(1, (d - ends[i - 1]!) / long) : 0;
    return [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t];
  }
}

/**
 * Answers how to get from one place of a home to another, for bodies of any width: through rooms, over stairs, terraces and slopes. The first question costs as much as looking
 * at every place of the home once, which `prepare` does ahead of time and in small pieces; from then on an answer takes a fraction of a millisecond.
 */
export class Ways {
  private readonly grid: NavGrid;
  private net!: Net;
  /** The widest body that fits at each place, as a place in `WIDTHS`. */
  private room = new Uint8Array(0);
  /** 1 where the floor ends beside a place though nothing stands there: at a bank, a drop or water. */
  private edge = new Uint8Array(0);
  /** First link of each place, where each leads, and what it costs. */
  private first = new Uint32Array(0);
  private links = new Uint32Array(0);
  private costs = new Float32Array(0);
  /** What the way costs from each mark to each place, or -1 where none leads. */
  private readonly marks: Float32Array[] = [];
  /** Which places are joined for a body of each width, worked out when one of that width first asks. */
  private readonly areas: (Int32Array | undefined)[] = [];
  // Of the last search. A place counts only where it carries the number of the search that is on.
  private cost = new Float32Array(0);
  private came = new Int32Array(0);
  private seen = new Uint32Array(0);
  private done = new Uint32Array(0);
  private search = 0;
  private readonly heap = new Heap();
  private readonly work: Generator<void, void>;
  private ready = false;

  constructor(private readonly space: WalkSpace) { this.grid = space.grid; this.work = this.survey(); }

  /** Gets ready for so many milliseconds. Returns whether it is. */
  prepare(ms = Infinity): boolean {
    for (const end = performance.now() + ms; !this.ready && performance.now() < end;) this.ready = this.work.next().done === true;
    return this.ready;
  }

  /** The way between two places, or null where there is nowhere to stand near the start. A goal that this body cannot get to is replaced by the closest place that it can. */
  find(from: Vec3, to: Vec3, radius = RADIUS): Way | null {
    this.prepare();
    const { space } = this, wide = widthOf(radius);
    if (wide < 0) return null;
    const area = this.areaOf(wide), start = this.closest(from, 1.2, area, -1);
    if (start < 0) return null;
    const near = this.closest(to, 1.2, area, area[start]!), goal = near < 0 ? this.closest(to, Infinity, area, area[start]!) : near, chain = this.shortest(start, goal, wide);
    if (!chain) return null;
    const last = this.place(goal), exact = space.canStand(to[0], to[2], to[1]) && !space.blocked(to[0], to[2], to[1], radius) && space.clear(last, to, radius), points = [from, ...chain.map((i) => this.place(i)), ...(exact ? [to] : [])];
    return new Way(space, this.straighten(points, wide, radius), exact || Math.hypot(last[0] - to[0], last[2] - to[2]) < CELL && Math.abs(last[1] - to[1]) < STEP);
  }

  /** The place closest to a point where a body of this width can stand, no more than `reach` metres from it, or null. */
  stand(point: Vec3, radius = RADIUS, reach = 1.2): Vec3 | null {
    this.prepare();
    const wide = widthOf(radius);
    if (wide < 0) return null;
    if (this.space.canStand(point[0], point[2], point[1]) && !this.space.blocked(point[0], point[2], point[1], radius)) return [point[0], this.space.floorAt(point[0], point[2], point[1])!, point[2]];
    const i = this.closest(point, reach, this.areaOf(wide), -1);
    return i < 0 ? null : this.place(i);
  }

  private *survey(): Generator<void, void> {
    const { grid, space } = this, net = this.net = grid.net, { places: p, roomy } = net, count = grid.count, room = this.room = new Uint8Array(count), edge = this.edge = new Uint8Array(count), first = this.first = new Uint32Array(count + 1), links: number[] = [], costs: number[] = [];
    const fits = (i: number, wide: number): boolean => !space.blocked(p[i * 3]!, p[i * 3 + 2]!, p[i * 3 + 1]!, WIDTHS[wide]!);
    for (let i = 0; i < count; i++) {
      let wide = roomy[i]! > 0 ? ROOMY : 0;
      while (wide + 1 < WIDTHS.length && fits(i, wide + 1)) wide++;
      room[i] = wide;
      if (i % SLICE === 0) yield;
    }
    const price = (i: number): number => (room[i]! >= ROOMY ? 1 : TIGHT);
    for (let i = 0; i < count; i++) {
      first[i] = links.length;
      grid.beside(i, (n) => {
        const rise = Math.abs(p[n * 3 + 1]! - p[i * 3 + 1]!), flat = Math.hypot(p[n * 3]! - p[i * 3]!, p[n * 3 + 2]! - p[i * 3 + 2]!);
        links.push(n); costs.push(flat * (price(i) + price(n)) / 2 + Math.max(0, rise - EASY) * CLIMB + (roomy[i] === 2 && roomy[n] === 2 ? rise * STEEP : 0));
      });
      if (room[i]! >= ROOMY && links.length - first[i]! < 8) edge[i] = 1;
      if (i % SLICE === 0) yield;
    }
    first[count] = links.length;
    this.links = Uint32Array.from(links); this.costs = Float32Array.from(costs);
    this.cost = new Float32Array(count); this.came = new Int32Array(count); this.seen = new Uint32Array(count); this.done = new Uint32Array(count);
    if (count === 0) return;
    // Each mark is the place farthest from all before it, within the largest area.
    const area = this.areaOf(0), sizes = new Map<number, number>();
    for (const a of area) sizes.set(a, (sizes.get(a) ?? 0) + 1);
    const main = [...sizes].reduce((most, one) => (one[1] > most[1] ? one : most))[0];
    let next = area.indexOf(main);
    const least = new Float32Array(count).fill(Infinity);
    for (let k = 0; k <= MARKS; k++) {
      const away = new Float32Array(count).fill(-1);
      yield* this.spread(next, away);
      // The first one only serves to find an end of the home.
      if (k > 0) this.marks.push(away);
      let far = -1;
      for (let i = 0; i < count; i++) if (away[i]! >= 0) { if (k > 0) least[i] = Math.min(least[i]!, away[i]!); const d = k > 0 ? least[i]! : away[i]!; if (d > far) { far = d; next = i; } }
      yield;
    }
  }

  /** What the way costs from a place to all others. */
  private *spread(start: number, away: Float32Array): Generator<void, void> {
    const { first, links, costs, heap } = this, now = ++this.search, { done } = this;
    heap.clear(); heap.push(start, 0); away[start] = 0;
    for (let i = heap.pop(), n = 1; i >= 0; i = heap.pop(), n++) {
      if (done[i] === now) continue;
      done[i] = now;
      for (let l = first[i]!; l < first[i + 1]!; l++) { const to = links[l]!, d = away[i]! + costs[l]!; if (away[to]! < 0 || d < away[to]!) { away[to] = d; heap.push(to, d); } }
      if (n % (SLICE * 4) === 0) yield;
    }
  }

  private areaOf(wide: number): Int32Array {
    const known = this.areas[wide];
    if (known) return known;
    const { room, first, links } = this, area = this.areas[wide] = new Int32Array(room.length).fill(-1), queue = new Uint32Array(room.length);
    let id = 0;
    for (let start = 0; start < room.length; start++) {
      if (area[start]! >= 0 || room[start]! < wide) continue;
      let end = 1;
      queue[0] = start; area[start] = id;
      for (let head = 0; head < end; head++) for (let i = queue[head]!, l = first[i]!; l < first[i + 1]!; l++) { const n = links[l]!; if (area[n]! < 0 && room[n]! >= wide) { area[n] = id; queue[end++] = n; } }
      id++;
    }
    return area;
  }

  private place(i: number): Vec3 { const { places: p } = this.net; return [p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!]; }

  /** The closest place of an area, or of any with -1. Other storeys count as far away. */
  private closest([x, y, z]: Vec3, reach: number, area: Int32Array, own: number): number {
    const { places: p, first, wide, deep, x0, z0 } = this.net, from = (v: number): number => Math.max(0, Math.floor((v - reach) / CELL)), to = (v: number, end: number): number => Math.min(end, Math.floor((v + reach) / CELL) + 1), i0 = from(x - x0), i1 = to(x - x0, wide), j1 = to(z - z0, deep);
    let best = -1, least = Infinity;
    if (i0 < i1) for (let j = from(z - z0); j < j1; j++) for (let i = first[j * wide + i0]!, end = first[j * wide + i1]!, o = i * 3; i < end; i++, o += 3) {
      if (own < 0 ? area[i]! < 0 : area[i] !== own) continue;
      const dx = p[o]! - x, dy = (p[o + 1]! - y) * 3, dz = p[o + 2]! - z, d = dx * dx + dy * dy + dz * dz;
      if (d < least) { least = d; best = i; }
    }
    return Math.sqrt(least) < reach ? best : -1;
  }

  private shortest(start: number, goal: number, wide: number): number[] | null {
    const { net: { places: p }, first, links, costs, room, marks, cost, came, seen, done, heap } = this, now = ++this.search, gx = p[goal * 3]!, gz = p[goal * 3 + 2]!;
    const left = (i: number): number => {
      // On the net one goes straight or across corners, so that is what an open way takes.
      const dx = Math.abs(p[i * 3]! - gx), dz = Math.abs(p[i * 3 + 2]! - gz);
      let most = Math.max(dx, dz) + Math.min(dx, dz) * (Math.SQRT2 - 1);
      for (const away of marks) { const a = away[i]!, b = away[goal]!; if (a >= 0 && b >= 0) { const d = a > b ? a - b : b - a; if (d > most) most = d; } }
      return most * EAGER;
    };
    heap.clear();
    cost[start] = 0; came[start] = -1; seen[start] = now;
    heap.push(start, left(start));
    for (let i = heap.pop(); i >= 0; i = heap.pop()) {
      if (done[i] === now) continue;
      done[i] = now;
      if (i === goal) { const chain = [i]; for (let c = came[i]!; c >= 0; c = came[c]!) chain.push(c); return chain.reverse(); }
      for (let l = first[i]!; l < first[i + 1]!; l++) {
        const n = links[l]!;
        if (done[n] === now || room[n]! < wide) continue;
        const next = cost[i]! + costs[l]!;
        if (seen[n] === now && next >= cost[n]! - 1e-6) continue;
        seen[n] = now; cost[n] = next; came[n] = i;
        heap.push(n, next + left(n));
      }
    }
    return null;
  }

  /** Drops the corners that a straight walk can do without. */
  private straighten(points: readonly Vec3[], wide: number, radius: number): Vec3[] {
    const out = [points[0]!], end = points.length - 1;
    for (let i = 0; i < end;) {
      // Doubling and halving finds the farthest place in sight without looking at each of them.
      let good = i + 1, bad = end + 1;
      for (let jump = 2; good < end && good === i + jump / 2; jump *= 2) { const j = Math.min(end, i + jump); if (this.straight(points[i]!, points[j]!, wide, radius)) good = j; else bad = j; if (bad <= end) break; }
      while (good < end && bad - good > 1) { const j = (good + bad) >> 1; if (j > end) break; if (this.straight(points[i]!, points[j]!, wide, radius)) good = j; else bad = j; }
      out.push(points[good]!);
      i = good;
    }
    return out;
  }

  /** Whether one can walk straight from one place to another. The net itself says so where there is room; in a narrow place it is felt out. */
  private straight(a: Vec3, b: Vec3, wide: number, radius: number): boolean {
    const { net: { places: p, first, wide: across, deep, x0, z0 }, room, edge } = this, run = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(run / FEEL)), needs = Math.min(WIDTHS.length - 1, wide + Math.round(ROOM / 0.05));
    let y = a[1], open = true;
    for (let k = 1; k < n && open; k++) {
      const i = Math.floor((a[0] + (b[0] - a[0]) * k / n - x0) / CELL), j = Math.floor((a[2] + (b[2] - a[2]) * k / n - z0) / CELL);
      let best = -1, least = EASY;
      if (i >= 0 && j >= 0 && i < across && j < deep) for (let c = j * across + i, m = first[c]!; m < first[c + 1]!; m++) { const d = Math.abs(p[m * 3 + 1]! - y); if (d <= least && room[m]! >= needs && edge[m] === 0) { least = d; best = m; } }
      if (best < 0) open = false; else y = p[best * 3 + 1]!;
    }
    return (open && Math.abs(y - b[1]) <= EASY) || (run <= NARROW && this.space.clear(a, b, radius, EASY));
  }
}

/** The narrowest width that a body of this half width fits into, or -1 for one that is wider than any. */
const widthOf = (radius: number): number => WIDTHS.findIndex((w) => w >= radius - 1e-6);

/** A binary heap of places by priority, in memory that is used again. */
class Heap {
  private items = new Uint32Array(1024);
  private keys = new Float32Array(1024);
  private size = 0;

  clear(): void { this.size = 0; }

  push(item: number, key: number): void {
    if (this.size === this.items.length) { const items = new Uint32Array(this.size * 2), keys = new Float32Array(this.size * 2); items.set(this.items); keys.set(this.keys); this.items = items; this.keys = keys; }
    const { items, keys } = this;
    let i = this.size++;
    while (i > 0) { const up = (i - 1) >> 1; if (keys[up]! <= key) break; items[i] = items[up]!; keys[i] = keys[up]!; i = up; }
    items[i] = item; keys[i] = key;
  }

  /** The item with the lowest key, or -1 when empty. */
  pop(): number {
    if (this.size === 0) return -1;
    const { items, keys } = this, top = items[0]!, n = --this.size, item = items[n]!, key = keys[n]!;
    let i = 0;
    for (let down = 1; down < n; down = i * 2 + 1) { if (down + 1 < n && keys[down + 1]! < keys[down]!) down++; if (keys[down]! >= key) break; items[i] = items[down]!; keys[i] = keys[down]!; i = down; }
    items[i] = item; keys[i] = key;
    return top;
  }
}
