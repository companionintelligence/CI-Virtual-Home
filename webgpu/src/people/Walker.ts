import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';
import type { Walkable } from '../scene/plan';
import { heightOf, type WalkSpace } from '../navigation/WalkSpace';
import { clamp, wrap } from './rig';

/** Somebody else in the home: the visitor, or another figure. */
export interface Other { at: Readonly<Vec3>; visitor: boolean; /** On a seat, whose own size keeps others away. */ sits?: boolean }
/** A gap between two rooms that lets one person through at a time. */
export interface Gap { at: Readonly<Vec3>; half: number }

/** Metres a second on the level and on a stair, and how fast that comes and goes. */
const PACE = 1.05, ON_STAIRS = 0.46, GAIN = 1.3, BRAKE = 1.1;
/** Radians a second that a body turns at most, and how far it may still look the wrong way when it sets out. */
const TURNS = 2.7, ASTRAY = 0.75;
/** Metres kept from the visitor and from each other, and from where on they go slowly. */
export const FROM_VISITOR = 1.02, FROM_OTHERS = 0.62, FROM_SEATED = 0.4, SLOW_AT = 1.3;
/** Past the knees of somebody, where there is no other way. */
const SQUEEZES = 0.24;
/** Metres between two points of a way, and how much of a corner is rounded off at most. */
const EVERY = 0.05, ROUND = 0.45;
/** Metres that shoulders like to have, where there is room. */
const EASE = 0.42;
/** Seconds that somebody waits before going around what stands in the way, and before giving up. */
const PATIENCE = 0.35, GIVES_UP = 2.2;
/** Metres of a move for which nobody turns: one steps aside, or back to a chair. */
const SHUFFLE = 0.75, SHUFFLES = 0.42;

/** Points of a way at even distances. */
interface Route { x: Float32Array; y: Float32Array; z: Float32Array; yaw: Float32Array; /** Speed that a place allows. */ most: Float32Array; count: number; /** How to stand at its end. */ turn: number | null; to: Vec3 }

/**
 * Walks somebody through a home: along the ways that visitors take too, around corners in an arc, slowly on stairs, around others and never up to the visitor. It knows nothing of bodies, so
 * that a light can use it as well. Plain numbers only.
 */
export class Walker {
  at: Vec3;
  yaw: number;
  speed = 0;
  /** Steps sideways or backward, without turning. */
  shuffling = false;
  /** Speed of a shuffle, for the feet. */
  readonly drift: [number, number] = [0, 0];
  /** What became of the last way: still on it, there, or given up because somebody stands in it. */
  state: 'going' | 'there' | 'blocked' = 'there';
  /** Where it last went around somebody: twice from one place is no way round. */
  private dodged: Vec3 | null = null;
  /** How fast it goes on the level. */
  pace = PACE;
  private route: Route | null = null;
  private done = 0;
  private waited = 0;
  private turnTo: number | null = null;
  private squeezes = false;

  constructor(private readonly space: WalkSpace, at: Readonly<Vec3>, yaw = 0, private readonly gaps: readonly Gap[] = []) { this.at = [...at]; this.yaw = yaw; }

  get moving(): boolean { return this.route !== null || this.turnTo !== null; }
  /** Metres still to go. */
  get left(): number { return this.route ? Math.max(0, (this.route.count - 1) * EVERY - this.done) : 0; }

  /** Puts somebody there. */
  place(at: Readonly<Vec3>, yaw = this.yaw): void { this.at = [...at]; this.yaw = yaw; this.speed = 0; this.route = null; this.turnTo = null; this.shuffling = false; this.state = 'there'; }

  /** Sets out for a place, and turns there. False: no way leads there. */
  go(to: Readonly<Vec3>, turn: number | null = null): boolean {
    const way = this.space.path(this.at, [...to]);
    if (!way) return false;
    const last = way.at(-1)!;
    // The net ends within a step of the place; the rest is walked straight where that is free.
    if (Math.hypot(last[0] - to[0], last[2] - to[2]) > 0.02 && this.space.clear(last, [...to], 0.2)) way.push([...to]);
    this.follow(way, turn);
    return true;
  }
  /** Goes straight to a place close by, whatever stands there: up to a chair or a counter. `keep`: without turning. */
  dock(to: Readonly<Vec3>, turn: number, keep = Math.hypot(to[0] - this.at[0], to[2] - this.at[2]) < SHUFFLE): void {
    this.follow([[...this.at], [...to]], turn);
    this.shuffling = keep;
  }
  /** Turns there, or on its way will turn there at its end. */
  face(turn: number): void { if (this.route) { this.route.turn = turn; return; } this.turnTo = turn; this.state = 'going'; }
  stop(): void { if (!this.route) return; const far = this.speed ** 2 / 2 / BRAKE, end = Math.min(this.route.count, Math.ceil((this.done + far) / EVERY) + 1); this.route.count = Math.max(1, end); this.route.turn = null; }

  /** Where it will be after so many more metres of its way, how it is turned there, and how much is left then. */
  ahead(metres: number): { at: Vec3; yaw: number; left: number } {
    const { route } = this;
    if (!route) return { at: this.at, yaw: this.turnTo ?? this.yaw, left: 0 };
    const { at, yaw } = this.on(route, this.done + metres), left = Math.max(0, this.left - metres);
    return { at, yaw: this.shuffling ? this.yaw : left < 0.05 && route.turn !== null ? route.turn : yaw, left };
  }
  /** Where the way ends, or where it stands. */
  get goal(): Readonly<Vec3> { return this.route?.to ?? this.at; }
  /** Whether the way goes over a stair within so many metres. */
  climbs(metres = 0.3): boolean { const { route } = this; return route !== null && Math.abs(this.on(route, this.done + metres).at[1] - this.at[1]) > 0.09; }

  /** Goes on for so many seconds. Returns whether anything moved. */
  update(seconds: number, others: readonly Other[] = []): boolean {
    const { route } = this, before = this.yaw;
    if (!route) return this.turn(seconds, this.turnTo);
    const here = this.on(route, this.done), end = (route.count - 1) * EVERY, left = Math.max(0, end - this.done);
    let want = this.shuffling ? SHUFFLES : Math.min(this.pace, this.mostUpTo(route, 0.55));
    want = Math.min(want, Math.sqrt(2 * BRAKE * left) + 0.02);
    if (this.shuffling) this.steer(seconds, route.turn ?? this.yaw, 1.6);
    else {
      const ahead = this.on(route, this.done + 0.18 + this.speed * 0.12).yaw, off = Math.abs(wrap(ahead - this.yaw));
      this.steer(seconds, ahead, TURNS);
      want *= off > ASTRAY && this.speed < 0.3 ? 0 : clamp(1.15 - off * 0.6, 0.25, 1);
    }
    want = Math.min(want, this.room(route, others));
    if (want < 0.02 && left > 0.1 && this.room(route, others) < 0.02) {
      this.waited += seconds;
      if (this.waited > PATIENCE && (!this.dodged || Math.hypot(this.dodged[0] - this.at[0], this.dodged[2] - this.at[2]) > 0.2) && this.around(route, others)) { this.waited = 0; this.dodged = [...this.at]; return true; }
      if (this.waited > PATIENCE && !this.squeezes && others.some((o) => o.sits)) { this.squeezes = true; return true; }
      if (this.waited > GIVES_UP) { this.route = null; this.speed = 0; this.waited = 0; this.shuffling = false; this.state = 'blocked'; return true; }
    } else this.waited = 0;
    this.speed += clamp(want - this.speed, -BRAKE * 2.2 * seconds, GAIN * seconds);
    this.speed = Math.max(0, this.speed);
    this.done = Math.min(end, this.done + this.speed * seconds);
    const now = this.on(route, this.done);
    this.drift[0] = (now.at[0] - here.at[0]) / Math.max(1e-4, seconds); this.drift[1] = (now.at[2] - here.at[2]) / Math.max(1e-4, seconds);
    this.at = now.at;
    if (end - this.done < 0.004) { this.route = null; this.speed = 0; this.drift[0] = this.drift[1] = 0; this.shuffling = false; this.turnTo = route.turn; if (route.turn === null) this.state = 'there'; }
    return this.speed > 0 || before !== this.yaw;
  }

  /** A free place near here that is farther from `from`: to let somebody by. */
  aside(from: Readonly<Vec3>, others: readonly Other[] = [], least = 1.3): Vec3 | null {
    const { at, space } = this;
    let best: Vec3 | null = null, cheapest = Infinity;
    for (const away of [0.5, 0.8, 1.2, 1.7, 2.4]) for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, x = at[0] + Math.sin(a) * away, z = at[2] + Math.cos(a) * away, floor = space.floorAt(x, z, at[1]);
      if (floor === null || space.blocked(x, z, floor)) continue;
      const to: Vec3 = [x, floor, z], gain = Math.hypot(x - from[0], z - from[2]);
      if (gain < least || others.some((o) => Math.hypot(o.at[0] - x, o.at[2] - z) < this.apart(o) && Math.abs(o.at[1] - floor) < 1) || this.gaps.some((g) => Math.hypot(g.at[0] - x, g.at[2] - z) < g.half + 0.35 && Math.abs(g.at[1] - floor) < 1.5)) continue;
      const cost = away + Math.max(0, 1.5 - gain);
      if (cost < cheapest && space.clear(at, to) && !passes(at, to, from, Math.min(0.7, Math.hypot(at[0] - from[0], at[2] - from[2]) - 0.05))) { cheapest = cost; best = to; }
    }
    return best;
  }

  private apart({ visitor, sits }: Other): number { return visitor ? FROM_VISITOR : sits ? (this.squeezes ? SQUEEZES : FROM_SEATED) : FROM_OTHERS; }
  private steer(seconds: number, to: number, most: number): void { const off = wrap(to - this.yaw), rate = clamp(off * 6, -most, most); this.yaw = wrap(this.yaw + (Math.abs(rate * seconds) > Math.abs(off) ? off : rate * seconds)); }
  private turn(seconds: number, to: number | null): boolean {
    if (to === null) return false;
    this.steer(seconds, to, TURNS * 0.8);
    if (Math.abs(wrap(to - this.yaw)) < 0.01) { this.turnTo = null; this.state = 'there'; }
    return true;
  }

  /** Speed at which nobody ahead is run into: 0 where one has to wait. */
  private room(route: Route, others: readonly Other[]): number {
    let most = Infinity;
    const reach = Math.min(this.left, 1.1 + this.speed * 0.5);
    for (const other of others) {
      const { at } = other;
      if (Math.abs(at[1] - this.at[1]) > 1.6) continue;
      const near = this.apart(other), now = Math.hypot(at[0] - this.at[0], at[2] - this.at[2]);
      if (now > reach + near + 0.5) continue;
      for (let s = EVERY; s <= reach + 1e-6; s += EVERY * 2) {
        const { at: p } = this.on(route, this.done + s), d = Math.hypot(at[0] - p[0], at[2] - p[2]);
        // Whoever is too close already may still go away.
        if (d >= near || d > now - 0.01) continue;
        most = Math.min(most, s < 0.14 ? 0 : Math.sqrt(2 * BRAKE * (s - 0.14)));
        break;
      }
      // One at a time through a doorway; whoever is in it, or nearer to it, goes first.
      for (const gap of this.gaps) {
        const theirs = Math.hypot(gap.at[0] - at[0], gap.at[2] - at[2]), own = Math.hypot(gap.at[0] - this.at[0], gap.at[2] - this.at[2]);
        if (theirs > gap.half + 0.55 || own < 0.75 || own > 2.4 || own < theirs || Math.abs(gap.at[1] - at[1]) > 1.6) continue;
        for (let s = 0; s <= reach + 0.8; s += EVERY * 2) { const { at: p } = this.on(route, this.done + s); if (Math.hypot(gap.at[0] - p[0], gap.at[2] - p[2]) < 0.3) { most = Math.min(most, Math.sqrt(2 * BRAKE * Math.max(0, s - 0.95))); break; } }
      }
    }
    return most;
  }

  /** Whether the first metre of the way is one that nobody has to wait on, as things stand. */
  private passable(others: readonly Other[]): boolean {
    const route = this.route!;
    return others.every((o) => {
      const { at } = o, near = this.apart(o), now = Math.hypot(at[0] - this.at[0], at[2] - this.at[2]);
      if (Math.abs(at[1] - this.at[1]) > 1.6) return true;
      for (let s = EVERY; s <= Math.min(this.left, 1); s += EVERY) { const { at: p } = this.on(route, s), d = Math.hypot(at[0] - p[0], at[2] - p[2]); if (d < near && d <= now - 0.01) return false; }
      return true;
    });
  }

  /** Leads the way around whoever stands in it. */
  private around(route: Route, others: readonly Other[]): boolean {
    let first: Route | null = null;
    for (const other of others) {
      const { at: o } = other, near = this.apart(other) + 0.06;
      if (Math.abs(o[1] - this.at[1]) > 1.2) continue;
      let s = 0;
      while (s < 1.8 && Math.hypot(o[0] - this.on(route, this.done + s).at[0], o[2] - this.on(route, this.done + s).at[2]) > near) s += EVERY;
      if (s >= 1.8) continue;
      // Back on its way at the first place behind them that is far enough again.
      let past = s + EVERY;
      while (this.done + past < (route.count - 1) * EVERY && past < 4 && Math.hypot(o[0] - this.on(route, this.done + past).at[0], o[2] - this.on(route, this.done + past).at[2]) < near + 0.12) past += EVERY;
      const join = this.on(route, this.done + past).at, rest = Math.ceil((this.done + past) / EVERY), from = Math.atan2(this.at[0] - o[0], this.at[2] - o[2]), to = Math.atan2(join[0] - o[0], join[2] - o[2]), here = Math.hypot(this.at[0] - o[0], this.at[2] - o[2]);
      if (Math.hypot(join[0] - o[0], join[2] - o[2]) < near) continue;
      // Whoever has come closer than one goes to anybody is left first, and only not come closer to.
      const free = (a: Vec3, b: Vec3, first: boolean): boolean => this.space.clear(a, b) && others.every((p) => Math.abs(p.at[1] - a[1]) > 1.2 || !passes(a, b, p.at, Math.min(this.apart(p) - 0.03, first ? Math.hypot(p.at[0] - a[0], p.at[2] - a[2]) - 0.06 : Infinity)));
      // Along an arc, which a straight way past them would cut too close; the shorter side first.
      const sides = [wrap(to - from), wrap(to - from) - Math.sign(wrap(to - from) || 1) * Math.PI * 2];
      for (const turn of sides) for (const wide of [near, near + 0.2, near + 0.45]) {
        const n = Math.ceil(Math.abs(turn) / 0.42), way: Vec3[] = [[...this.at]];
        for (let i = 1; i < n; i++) {
          const a = from + turn * i / n, r = i === 1 ? Math.max(near, (here + wide) / 2) : wide, x = o[0] + Math.sin(a) * r, z = o[2] + Math.cos(a) * r, floor = this.space.floorAt(x, z, this.at[1]);
          if (floor === null || this.space.blocked(x, z, floor)) break;
          way.push([x, floor, z]);
        }
        if (way.length < n) continue;
        way.push(join);
        if (!way.every((p, i) => i === 0 || free(way[i - 1]!, p, i === 1))) continue;
        const { count } = route, end: Vec3 = [route.x[count - 1]!, route.y[count - 1]!, route.z[count - 1]!];
        // From there on by its corners: by many points close together it would weave. Where a rounded corner leads back to them, by the old way.
        const by = (list: readonly Vec3[]): void => this.follow(rest < count ? [...way, ...list, end] : way, route.turn), old: Vec3[] = [];
        for (let i = rest + 6; i < count - 1; i += 6) old.push([route.x[i]!, route.y[i]!, route.z[i]!]);
        by((this.space.path(join, end) ?? []).filter((p) => Math.hypot(p[0] - join[0], p[2] - join[2]) > 0.3 && Math.hypot(p[0] - end[0], p[2] - end[2]) > 0.05));
        const now = this.route!, least = this.apart(other);
        for (let i = Math.ceil(0.5 / EVERY); i < now.count; i++) if (Math.hypot(now.x[i]! - o[0], now.z[i]! - o[2]) < least && Math.abs(now.y[i]! - o[1]) < 1.2) { by(old); break; }
        // Rounding its corners may have brought its first steps nearer than anybody goes: there one would stand still. Then the next way is tried, and this one only if none is better.
        if (this.passable(others)) return true;
        first ??= this.route;
      }
    }
    if (!first) { this.route = route; return false; }
    this.route = first; this.done = 0;
    return true;
  }

  private mostUpTo(route: Route, metres: number): number { let most = Infinity; for (let i = Math.floor(this.done / EVERY); i <= Math.min(route.count - 1, Math.ceil((this.done + metres) / EVERY)); i++) most = Math.min(most, route.most[i]!); return most; }
  private on({ x, y, z, yaw, count }: Route, metres: number): { at: Vec3; yaw: number } {
    const at = clamp(metres / EVERY, 0, count - 1), i = Math.min(Math.max(0, count - 2), Math.floor(at)), k = Math.min(count - 1, i + 1), t = at - i, mix = (a: Float32Array): number => a[i]! + (a[k]! - a[i]!) * t;
    return { at: [mix(x), mix(y), mix(z)], yaw: wrap(yaw[i]! + wrap(yaw[k]! - yaw[i]!) * t) };
  }

  /** Makes a way of corners one to walk: away from walls where there is room, in arcs, at even distances. */
  private follow(corners: Vec3[], turn: number | null): void {
    this.squeezes = false;
    const { space } = this, level = (p: Vec3): boolean => !space.floors.some((f) => f.rise && Math.abs(heightOf(f, p[0], p[2]) - p[1]) < 0.3 && p[0] >= f.rect.x - 0.3 && p[0] <= f.rect.x + f.rect.w + 0.3 && p[2] >= f.rect.z - 0.3 && p[2] <= f.rect.z + f.rect.d + 0.3), way = corners.filter((p, i) => i === 0 || Math.hypot(p[0] - corners[i - 1]![0], p[2] - corners[i - 1]![2]) > 0.02 || i === corners.length - 1), flat = way.map(level);
    for (let i = 1; i < way.length - 1; i++) if (flat[i]) way[i] = this.easy(way[i - 1]!, way[i]!, way[i + 1]!);
    const points: Vec3[] = [way[0]!];
    const line = (to: Vec3): void => { const from = points.at(-1)!, n = Math.ceil(Math.hypot(to[0] - from[0], to[2] - from[2]) / EVERY); for (let i = 1; i <= n; i++) points.push([from[0] + (to[0] - from[0]) * i / n, from[1] + (to[1] - from[1]) * i / n, from[2] + (to[2] - from[2]) * i / n]); };
    for (let i = 1; i < way.length; i++) {
      const p = way[i]!, next = way[i + 1], before = way[i - 1]!;
      if (!next || !flat[i]) { line(p); continue; }
      const a = Math.hypot(p[0] - before[0], p[2] - before[2]), b = Math.hypot(next[0] - p[0], next[2] - p[2]);
      let cut = Math.min(ROUND, a / 2, b / 2);
      for (; cut > 0.06; cut /= 2) {
        const from: Vec3 = [p[0] + (before[0] - p[0]) * cut / a, p[1], p[2] + (before[2] - p[2]) * cut / a], to: Vec3 = [p[0] + (next[0] - p[0]) * cut / b, p[1], p[2] + (next[2] - p[2]) * cut / b], arc = [1, 2, 3, 4, 5, 6, 7, 8].map((k) => k / 8).map((t): Vec3 => [(1 - t) ** 2 * from[0] + 2 * t * (1 - t) * p[0] + t * t * to[0], p[1], (1 - t) ** 2 * from[2] + 2 * t * (1 - t) * p[2] + t * t * to[2]]);
        if (!arc.every((q) => space.canStand(q[0], q[2], q[1]))) continue;
        line(from);
        for (let k = 1; k <= 8; k++) { const t = k / 8; points.push([(1 - t) ** 2 * from[0] + 2 * t * (1 - t) * p[0] + t * t * to[0], p[1], (1 - t) ** 2 * from[2] + 2 * t * (1 - t) * p[2] + t * t * to[2]]); }
        break;
      }
      if (cut <= 0.06) line(p);
    }
    this.route = this.even(points, turn, way.at(-1)!);
    this.done = 0; this.waited = 0; this.shuffling = false; this.turnTo = null; this.state = 'going';
  }

  /** Moves a corner away from the wall it was drawn around, as far as shoulders like it. */
  private easy(before: Vec3, p: Vec3, next: Vec3): Vec3 {
    const { space } = this, ux = p[0] - before[0], uz = p[2] - before[2], vx = next[0] - p[0], vz = next[2] - p[2], a = Math.hypot(ux, uz) || 1, b = Math.hypot(vx, vz) || 1, ox = ux / a - vx / b, oz = uz / a - vz / b, o = Math.hypot(ox, oz);
    if (o < 0.05) return p;
    for (const by of [0.2, 0.13, 0.07]) {
      const x = p[0] + ox / o * by, z = p[2] + oz / o * by, floor = space.floorAt(x, z, p[1]), to: Vec3 = [x, floor ?? 0, z];
      if (floor !== null && !space.blocked(x, z, floor, EASE - 0.02) && space.clear(before, to) && space.clear(to, next)) return to;
    }
    return p;
  }

  private even(points: readonly Vec3[], turn: number | null, to: Vec3): Route {
    const lengths = [0];
    for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![2] - points[i - 1]![2]));
    const total = lengths.at(-1)!, count = total > 1e-3 ? Math.max(2, Math.round(total / EVERY) + 1) : 1, route: Route = { x: new Float32Array(count), y: new Float32Array(count), z: new Float32Array(count), yaw: new Float32Array(count), most: new Float32Array(count).fill(9), count, turn, to };
    let k = 0, y = this.at[1];
    for (let i = 0; i < count; i++) {
      const s = count === 1 ? 0 : total * i / (count - 1);
      while (k < points.length - 2 && lengths[k + 1]! < s) k++;
      const a = points[k]!, b = points[Math.min(points.length - 1, k + 1)]!, t = clamp((s - lengths[k]!) / Math.max(1e-6, (lengths[k + 1] ?? s) - lengths[k]!), 0, 1), x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t;
      y = this.space.floorAt(x, z, y) ?? a[1] + (b[1] - a[1]) * t;
      route.x[i] = x; route.y[i] = y; route.z[i] = z;
    }
    for (let i = 0; i < count; i++) {
      const a = Math.max(0, i - 1), b = Math.min(count - 1, i + 1), dx = route.x[b]! - route.x[a]!, dz = route.z[b]! - route.z[a]!;
      route.yaw[i] = Math.hypot(dx, dz) < 1e-5 ? (i > 0 ? route.yaw[i - 1]! : this.yaw) : Math.atan2(dx, dz);
    }
    for (let i = 0; i < count; i++) {
      const a = Math.max(0, i - 2), b = Math.min(count - 1, i + 2), c = Math.max(0, i - 6), d = Math.min(count - 1, i + 6), run = (d - c) * EVERY, climb = Math.abs(route.y[d]! - route.y[c]!), bend = Math.abs(wrap(route.yaw[b]! - route.yaw[a]!)) / (4 * EVERY);
      if (climb > 0.12 && climb / Math.max(run, 0.01) > 0.25) route.most[i] = ON_STAIRS;
      else if (bend > 1) route.most[i] = clamp(1.25 / Math.sqrt(bend), 0.35, 9);
    }
    // A step at the edge of a stair is no jump of the whole body.
    const { y: heights } = route, soft = heights.slice();
    for (let i = 0; i < count; i++) { let sum = 0, n = 0; for (let j = -4; j <= 4; j++) { const v = heights[i + j]; if (v !== undefined) { sum += v; n++; } } soft[i] = i < 4 || i > count - 5 ? heights[i]! : sum / n; }
    route.y = soft;
    return route;
  }
}

/** Whether the straight way between two places leads closer than `near` metres past a third. */
export function passes(a: Readonly<Vec3>, b: Readonly<Vec3>, p: Readonly<Vec3>, near: number): boolean {
  const dx = b[0] - a[0], dz = b[2] - a[2], t = clamp(((p[0] - a[0]) * dx + (p[2] - a[2]) * dz) / Math.max(1e-9, dx * dx + dz * dz), 0, 1);
  return Math.hypot(a[0] + dx * t - p[0], a[2] + dz * t - p[2]) < near;
}

/** Where feet go on a stair: on its treads, and with the heel on them. */
export class Footing {
  /** The treads of each stair, from its foreground up: from where to where along it, and how high. */
  private readonly treads: { stair: Walkable; steps: { a: number; b: number; y: number }[] }[];
  constructor(private readonly space: WalkSpace, colliders: readonly Aabb[]) {
    this.treads = space.floors.filter((f) => f.rise && Math.abs(f.rise.y1 - f.y) > 0.3).map((stair) => {
      const { rect: { x, z, w, d }, y, rise } = stair, along = rise!.axis === 'x' ? 0 : 2, start = along === 0 ? x : z, run = along === 0 ? w : d, steps: { a: number; b: number; y: number }[] = [];
      for (const { min, max } of colliders) {
        const mx = (min[0] + max[0]) / 2, mz = (min[2] + max[2]) / 2, deep = max[along]! - min[along]!;
        if (mx < x || mx > x + w || mz < z || mz > z + d || deep > 0.5 || deep < 0.15 || (along === 0 ? max[2] - min[2] : max[0] - min[0]) < 0.5 || Math.abs(max[1] - heightOf(stair, mx, mz)) > 0.2) continue;
        steps.push({ a: min[along]!, b: max[along]!, y: max[1] });
      }
      if (steps.length < 2) { const n = Math.max(1, Math.round(Math.abs(rise!.y1 - y) / 0.18)); steps.length = 0; for (let i = 0; i < n; i++) steps.push({ a: start + run * i / n, b: start + run * (i + 1) / n, y: y + (rise!.y1 - y) * (rise!.y1 > y ? i + 1 : i) / n }); }
      return { stair, steps: steps.sort((p, q) => p.a - q.a) };
    });
  }

  /** The place for an ankle near `at`, for somebody who faces `yaw`. `heel` and `tip`: metres from the ankle to the ends of the shoe. */
  find(at: Readonly<Vec3>, yaw: number, heel: number, tip: number): Vec3 {
    const [x, y, z] = at;
    for (const { stair, steps } of this.treads) {
      const { rect: r, rise } = stair, along = rise!.axis === 'x' ? 0 : 2, p = along === 0 ? x : z;
      if (x < r.x - 0.02 || x > r.x + r.w + 0.02 || z < r.z - 0.02 || z > r.z + r.d + 0.02 || Math.abs(heightOf(stair, x, z) - y) > 0.5) continue;
      const way = along === 0 ? Math.sin(yaw) : Math.cos(yaw), step = steps.reduce((best, s) => (Math.abs((s.a + s.b) / 2 - p) < Math.abs((best.a + best.b) / 2 - p) ? s : best)), deep = step.b - step.a;
      if (Math.abs(way) < 0.5) return [x, step.y, z];
      // The whole shoe fits on few treads: the heel stands on it, and what is left hangs over in front or touches the next riser.
      const slack = Math.max(0, deep - (tip - heel)) / 2, edge = way > 0 ? step.a - heel + 0.015 + slack : step.b + heel - 0.015 - slack;
      return along === 0 ? [edge, step.y, z] : [x, step.y, edge];
    }
    return [x, this.space.floorAt(x, z, y) ?? y, z];
  }
  /** Highest edge between two places on a stair, which a foot has to clear. */
  over(a: Readonly<Vec3>, b: Readonly<Vec3>): number {
    let high = Math.max(a[1], b[1]);
    for (let i = 1; i < 6; i++) { const t = i / 6, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t; for (const { stair: { rect: r, rise }, steps } of this.treads) if (x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d) { const p = rise!.axis === 'x' ? x : z; for (const s of steps) if (p >= s.a && p <= s.b && s.y < high + 0.3 && s.y > Math.min(a[1], b[1]) - 0.05) high = Math.max(high, s.y); } }
    return high;
  }
}
