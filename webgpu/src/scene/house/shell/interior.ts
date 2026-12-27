import type { Rect, Side } from '../../schema/HomeSpec';
import { contains, standsOn, type House, type HouseLevel, type HouseRoom } from '../context';
import { PARTITION, WALL_IN } from '../metric';
import { capOf } from '../roofs/placed';
import { floorHoles } from '../stairs';
import { flightBox, heading, landingBox, planStairs, riserOf } from '../stairs/plan';
import type { Partition } from '../types';
import { doorsOf, volumeAt, wallTop, type WallHole } from '../walls';
import { cuts } from './regions';

/** Kitchen units that stand with their backs to a wall, and the room a door's casing needs beside them. */
const FITTED = /^(counter-run|sink-run|corner-run|dishwasher|counter-filler|range|fridge|tall-cabinet)$/, CASED = 0.1;
/** A way through a partition. `at` is its middle along the partition's axis; heights are world heights. */
export interface Doorway { screen: Screen; at: number; w: number; sill: number; head: number; /** The rooms on its N or W side and on its S or E side. */ rooms: readonly [HouseRoom, HouseRoom] }
/** A partition as built. Positions along it are x or z, whichever its axis is; its ends run into the walls they were drawn against. */
export interface Screen {
  index: number; spec: Partition; level: HouseLevel; axis: 'x' | 'z'; line: number; from: number; to: number; top: number; style: NonNullable<Partition['style']>;
  /** A wall, rather than posts, slats, glass or shelves in open space. */ solid: boolean; doors: Doorway[];
}
/** Air inside the house: over a floor, in a doorway, or over a low partition. */
export interface Cell {
  room: HouseRoom; y0: number; y1: number; /** Whether there is a floor at y0, and a ceiling of the shell's own at y1. */ floored: boolean; lidded: boolean;
  /** Under a roof whose slopes are its ceiling, and which closes its walls above y1. */ roofed: boolean; door: Doorway | null; over: Screen | null; /** Open to the storey above. */ well: boolean;
  /** The air over the wall a doorway is in, where the wall ends short of the ceiling. */ above: Cell | null;
}
/** What stands behind a face: an outside wall, a partition, the side of a raised floor, or of a ceiling or floor beside a higher space. */
export type Backing = { kind: 'outer' | 'step' | 'drop' | 'slab' } | { kind: 'screen'; screen: Screen };
/** A piece of upright surface. It looks toward `facing`; `u` runs along it. */
export interface Panel { facing: Side; at: number; u0: number; u1: number; y0: number; y1: number; cell: Cell; behind: Backing }

/** A storey from the inside, on a grid of cuts: what is air, up to where, and whose. */
export class Interior {
  readonly screens: Screen[];
  readonly xs: number[]; readonly zs: number[];
  /** Holes in this storey's floor, and in the floors right above it. */
  private readonly wells: Rect[]; private readonly above: { level: HouseLevel; wells: Rect[] }[];
  private readonly grid: (Cell | null)[][];
  private readonly rooms: HouseRoom[];

  constructor(readonly house: House, readonly level: HouseLevel, readonly attic: boolean = level.spec.knee !== undefined) {
    this.rooms = level.rooms.filter((r) => r.indoor);
    this.wells = wellsOf(house, level);
    this.above = house.levels.filter((o) => standsOn(o, level)).map((o) => ({ level: o, wells: wellsOf(house, o) }));
    this.screens = (level.spec.partitions ?? []).map((p, i) => this.screen(p, i)).filter((s) => s !== null);
    this.join(); this.close(); this.clear();
    const { footprint } = level.spec, holes = [...this.wells, ...this.above.flatMap((o) => o.wells)], rects = [...holes, ...this.rooms.map((r) => r.bounds)];
    const along = (axis: 'x' | 'z'): number[] => {
      const start = (r: Rect): number => (axis === 'x' ? r.x : r.z), size = (r: Rect): number => (axis === 'x' ? r.w : r.d);
      return cuts([
        ...footprint.flatMap((r) => [start(r), start(r) + size(r)].flatMap((v) => [v - WALL_IN, v, v + WALL_IN])), ...rects.flatMap((r) => [start(r), start(r) + size(r)]),
        ...this.screens.flatMap((s) => (s.axis === axis ? [s.from, s.to, ...s.doors.flatMap((d) => [d.at - d.w / 2, d.at + d.w / 2])] : [s.line - PARTITION, s.line + PARTITION])),
      ]);
    };
    this.xs = along('x'); this.zs = along('z');
    this.grid = this.xs.slice(1).map((x, i) => this.zs.slice(1).map((z, j) => this.measure((this.xs[i]! + x) / 2, (this.zs[j]! + z) / 2)));
  }

  /** The room a point's air belongs to. */
  owner(x: number, z: number): HouseRoom { return this.house.airAt(this.level.id, x, z) ?? this.level.rooms[0]!; }
  /** Top of the floor a point of a room stands on. Over a tall room of the storey below, that is this storey's. */
  private floorOf(room: HouseRoom): number { return room.level === this.level ? room.floor : this.level.floor; }

  /** Top of a taller part of the storey beside a partition, where another storey stands over the part behind it. A wall that stopped at the storey's own top would leave the bare back of the storey above in view from there. */
  private stepped(axis: 'x' | 'z', line: number, from: number, to: number): number {
    const { level } = this, side = (u: number, v: number): { top: number; under: boolean } => { const [x, z] = axis === 'x' ? [u, line + v] : [line + v, u]; return { top: wallTop(level, volumeAt(level, x, z)), under: this.above.some((o) => o.level.spec.footprint.some((r) => contains(r, x, z))) }; };
    let high = -Infinity;
    for (let u = from + 0.1; u < to; u += 0.3) { const [p, q] = [side(u, -0.2), side(u, 0.2)]; if (p.under !== q.under) high = Math.max(high, p.under ? q.top : p.top); }
    return high;
  }

  private screen(spec: Partition, index: number): Screen | null {
    const { level, house } = this, [ax, az] = spec.from, [bx, bz] = spec.to, axis = Math.abs(bx - ax) >= Math.abs(bz - az) ? 'x' : 'z', off = axis === 'x' ? Math.abs(bz - az) : Math.abs(bx - ax), start = axis === 'x' ? ax : az, end = axis === 'x' ? bx : bz;
    if (Math.abs(end - start) < 0.05) return null;
    if (off > 0.05) house.problem(`partition ${index} of ${level.id} runs at an angle`);
    const style = spec.style ?? 'solid', full = this.attic ? level.ceiling + 6 : Math.max(level.ceiling, level.top, ...this.above.map((o) => o.level.floor), this.stepped(axis, axis === 'x' ? (az + bz) / 2 : (ax + bx) / 2, Math.min(start, end), Math.max(start, end))), gap = style === 'solid' || style === 'arch' ? 0.45 : 0.12, top = style === 'half' ? level.floor + (spec.height ?? 1.1) : spec.height === undefined || spec.height > level.spec.clear - gap ? full : level.floor + spec.height;
    const line = axis === 'x' ? (az + bz) / 2 : (ax + bx) / 2, from = Math.min(start, end), to = Math.max(start, end), screen: Screen = { index, spec, level, axis, line, from, to, top: Math.min(top, this.underStairs(spec, axis === 'x' ? { x: from, z: line - PARTITION, w: to - from, d: PARTITION * 2 } : { x: line - PARTITION, z: from, w: PARTITION * 2, d: to - from })), style, solid: style === 'solid' || style === 'half' || style === 'arch', doors: [] };
    for (const d of doorsOf(spec)) {
      const at = start + Math.sign(end - start) * d.at, from = Math.max(screen.from, at - d.w / 2), to = Math.min(screen.to, at + d.w / 2);
      if (to - from < 0.3) { house.problem(`partition ${index} of ${level.id} has a doorway off its end`); continue; }
      const middle = (from + to) / 2, side = (by: number): HouseRoom => (axis === 'x' ? this.owner(middle, line + by) : this.owner(line + by, middle)), rooms = [side(-0.3), side(0.3)] as const;
      const under = (by: number): number => { const v = axis === 'x' ? volumeAt(level, middle, line + by) : volumeAt(level, line + by, middle); return Math.min(level.ceiling, wallTop(level, v)); };
      const lid = Math.min(top, this.attic ? level.ceiling : Math.min(under(-0.3), under(0.3))), wanted = style === 'arch' ? Math.max(d.h, 1.95 + (to - from) / 2) : d.h;
      screen.doors.push({ screen, at: middle, w: to - from, sill: Math.min(this.floorOf(rooms[0]), this.floorOf(rooms[1])), head: style === 'half' ? top : Math.min(level.floor + wanted, lid - (style === 'arch' ? 0.15 : 0.06)), rooms });
    }
    return screen;
  }

  /** Where a wall drawn lower than its storey ends: under the stair that climbs over it, whose planner counts on that. */
  private underStairs(spec: Partition, wall: Rect): number {
    if (spec.height === undefined || doorsOf(spec).length > 0) return Infinity;
    const meet = (r: Rect): Rect | null => { const x = Math.max(wall.x, r.x), z = Math.max(wall.z, r.z), w = Math.min(wall.x + wall.w, r.x + r.w) - x, d = Math.min(wall.z + wall.d, r.z + r.d) - z; return w > 1e-6 && d > 1e-6 ? { x, z, w, d } : null; };
    return Math.min(Infinity, ...planStairs(this.house).filter((s) => s.from === this.level).flatMap((s) => [
      ...s.flights.flatMap((f) => {
        const r = meet(flightBox(f)), [sin, cos] = heading(f.rot);
        return r ? [f.y0 + riserOf(f) * (1 + Math.floor(Math.min(...[r.x, r.x + r.w].flatMap((x) => [r.z, r.z + r.d].map((z) => (x - f.at[0]) * sin + (z - f.at[1]) * cos))) / f.going + 1e-6))] : [];
      }),
      ...s.landings.flatMap((l) => (meet(landingBox(l)) ? [l.y] : [])),
    ])) - 0.25;
  }

  /** Runs the ends of partitions into the walls and partitions they were drawn against, so no gap or notch is left. */
  private join(): void {
    const { footprint } = this.level.spec, air = (x: number, z: number): boolean => footprint.some((r) => contains(r, x, z));
    for (const s of this.screens) for (const end of ['from', 'to'] as const) {
      const out = end === 'from' ? -1 : 1, tip = s[end], place = (d: number, v: number): [number, number] => (s.axis === 'x' ? [tip + out * d, s.line + v] : [s.line + v, tip + out * d]), beside = (d: number): [number, number][] => [place(d, -0.1), place(d, 0.1)];
      const run = (first: number, last: number, stops: (d: number) => boolean): boolean => {
        for (let d = first; d <= last; d += 0.02) {
          const u = tip + out * d, other = this.screens.find((o) => o !== s && o.axis !== s.axis && (o.solid || !s.solid) && Math.abs(o.line - u) <= PARTITION && s.line > o.from - PARTITION - 1e-6 && s.line < o.to + PARTITION + 1e-6), wall = !air(...place(d, 0)) || stops(d);
          if (wall || other) { s[end] = wall ? u : other!.line + (this.corner(s, other!) ? out * PARTITION : 0); return true; }
        }
        return false;
      };
      // What is left open between two rooms and too narrow to walk through is closed, up to where an outside wall begins on either side.
      const [left, right] = beside(0.15).map((at) => (air(...at) ? this.owner(...at) : undefined)), open = (d: number): boolean => beside(d).every((at) => air(...at)), goes = this.screens.some((o) => o !== s && o.axis === s.axis && Math.abs(o.line - s.line) < 0.1 && tip + out * 0.15 > o.from && tip + out * 0.15 < o.to);
      if (s.solid && !this.attic && !goes && left && right && left !== right && run(0.1, 0.7, (d) => !open(d))) continue;
      // Under a roof the low space behind the rooms is theirs too, and is divided as they are, up to where an outside wall begins on either side.
      const [p, q] = beside(0.15).map(([x, z]) => this.rooms.find((r) => contains(r.bounds, x, z)));
      // It ends where one side of it is outdoors, for there the outside wall has its line, with its windows; and where another partition goes on, with its doors.
      const far = this.attic && s.solid && !goes && (p === undefined || p !== q);
      run(0, far ? 20 : 0.26, far ? (d) => !open(d) : () => false);
    }
  }
  /** Closes with a short wall across what is open between the end of a partition and an outside wall beside it, where that steps back or forth. */
  private close(): void {
    const { footprint } = this.level.spec, air = (at: [number, number]): boolean => footprint.some((r) => contains(r, ...at));
    for (const s of [...this.screens]) if (s.solid && s.style !== 'half') for (const end of ['from', 'to'] as const) for (const side of [-1, 1]) for (const way of [-0.15, 0.15]) {
      const tip = s[end], place = (d: number, v: number): [number, number] => (s.axis === 'x' ? [tip + d, s.line + side * v] : [s.line + side * v, tip + d]), beside = PARTITION + 0.05;
      if (!air(place(end === 'from' ? -0.15 : 0.15, 0)) || !air(place(way, beside)) || !air(place(-way, beside)) || this.owner(...place(way, beside)) === this.owner(...place(-way, beside))) continue;
      let far = beside;
      while (far < 0.7 && air(place(way, far))) far += 0.01;
      const line = tip, near = s.line - side * PARTITION, wall = s.line + side * far, from = Math.min(near, wall), to = Math.max(near, wall), axis = s.axis === 'x' ? 'z' : 'x';
      if (far >= 0.7 || this.screens.some((o) => o.axis === axis && Math.abs(o.line - line) < 0.15 && o.from < s.line + side * far / 2 && o.to > s.line + side * far / 2)) continue;
      this.screens.push({ index: s.index, spec: { from: axis === 'x' ? [from, line] : [line, from], to: axis === 'x' ? [to, line] : [line, to], door: null, color: s.spec.color }, level: this.level, axis, line, from, to, top: s.top, style: 'solid', solid: true, doors: [] });
    }
  }
  /** Moves doorways off the walls that meet theirs, so that their frames have a place on either side; one with no space left gets narrower. */
  private clear(): void {
    const rim = 0.03;
    for (const s of this.screens) for (const d of s.doors) {
      const outside = (u: number): boolean => !(s.axis === 'x' ? this.inside(u, s.line) : this.inside(s.line, u)), others = s.doors.filter((o) => o !== d);
      const walls = this.screens.filter((o) => o !== s && o.solid && o.axis !== s.axis && s.line > o.from - PARTITION - 0.01 && s.line < o.to + PARTITION + 0.01).map((o) => o.line);
      // A kitchen unit that reaches into the opening keeps its place, and the casing ends beside it.
      const units = this.fitted(s).filter(([a, z]) => Math.min(z, d.at + d.w / 2) - Math.max(a, d.at - d.w / 2) > 0.01);
      const low = Math.max(outside(s.from + 0.01) ? s.from + WALL_IN + rim : s.from, ...units.filter(([a, z]) => a + z < d.at * 2).map(([, z]) => z + CASED), ...walls.filter((u) => u < d.at).map((u) => u + PARTITION + rim), ...others.filter((o) => o.at < d.at).map((o) => o.at + o.w / 2 + 0.1));
      const high = Math.min(outside(s.to - 0.01) ? s.to - WALL_IN - rim : s.to, ...units.filter(([a, z]) => a + z >= d.at * 2).map(([a]) => a - CASED), ...walls.filter((u) => u >= d.at).map((u) => u - PARTITION - rim), ...others.filter((o) => o.at > d.at).map((o) => o.at - o.w / 2 - 0.1));
      const from = Math.max(low, Math.min(d.at - d.w / 2, high - d.w)), to = Math.min(high, from + d.w);
      if (to - from > 0.4) { d.at = (from + to) / 2; d.w = to - from; }
    }
  }
  /** Where along a partition kitchen units stand with their backs to it. */
  private fitted({ axis, line }: Screen): [number, number][] {
    return this.rooms.flatMap((r) => r.spec.items ?? []).flatMap(({ type, at, rot = 0, w = 0.6, d = 0.6 }): [number, number][] => {
      if (!FITTED.test(type) || !at || (Math.abs(rot % 180) < 1) !== (axis === 'x')) return [];
      const [u, v] = axis === 'x' ? at : [at[1], at[0]];
      return Math.abs(v - line) - d / 2 < 0.2 ? [[u - w / 2, u + w / 2]] : [];
    });
  }
  /** Whether two partitions meet at both their ends, and so have an outside corner to fill. */
  private corner(s: Screen, o: Screen): boolean { return Math.min(Math.abs(s.line - o.from), Math.abs(s.line - o.to)) < 0.12; }

  /** Whether a point is inside the outside walls. */
  inside(x: number, z: number): boolean {
    const { footprint } = this.level.spec, d = WALL_IN - 1e-4;
    return [-d, d].every((i) => [-d, d].every((j) => footprint.some((r) => contains(r, x + i, z + j))));
  }

  private measure(x: number, z: number): Cell | null {
    if (!this.inside(x, z)) return null;
    const { level } = this, room = this.owner(x, z), base = contains(room.bounds, x, z, 1e-6) ? this.floorOf(room) : level.floor, kind = room.spec.ceiling?.kind, over = this.above.find((o) => o.level.spec.footprint.some((r) => contains(r, x, z))), well = over?.wells.some((r) => contains(r, x, z)) ?? false;
    const walls = wallTop(level, volumeAt(level, x, z)), tall = kind === 'double' && room.level === level && !over;
    const roofed = !well && (this.attic || kind === 'vault' || kind === 'glass');
    const cell: Cell = { room, y0: base, y1: well ? over!.level.floor : tall || (roofed && !this.attic && !over) ? walls : this.attic ? level.ceiling : Math.min(level.ceiling, walls), floored: !this.wells.some((r) => contains(r, x, z)), lidded: !well && !roofed, roofed, door: null, over: null, well, above: null };
    let low: Screen | null = null;
    for (const s of this.screens) {
      if (!s.solid) continue;
      const u = s.axis === 'x' ? x : z, v = s.axis === 'x' ? z : x;
      if (Math.abs(v - s.line) > PARTITION || u < s.from || u > s.to) continue;
      const door = s.doors.find((d) => Math.abs(u - d.at) < d.w / 2);
      // A gap in a low wall is as open as the room.
      if (door) { if (s.style !== 'half') cell.door ??= door; continue; }
      if (s.top >= cell.y1 - 0.02) return null;
      if (!low || s.top > low.top) low = s;
    }
    if (low) return { ...cell, y0: low.top, floored: false, door: null, over: low };
    if (!cell.door) return cell;
    const { sill, head, screen } = cell.door, above = screen.top < cell.y1 - 0.02 ? { ...cell, y0: screen.top, floored: false, door: null, over: screen } : null;
    return { ...cell, y0: sill, y1: head, floored: true, lidded: false, well: false, above };
  }

  /** What fills the middle of a grid cell. */
  at(i: number, j: number): Cell | null { return this.grid[i]?.[j] ?? null; }
  /** What fills a point. */
  cellAt(x: number, z: number): Cell | null {
    const find = (list: readonly number[], v: number): number => { let lo = 0, hi = list.length - 1; if (v < list[0]! || v > list[hi]!) return -1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (list[m]! <= v) lo = m; else hi = m; } return lo; };
    return this.at(find(this.xs, x), find(this.zs, z));
  }
  /** What a face that runs along an axis stands on: in a corner, the partition it is a side of rather than the one that ends there. */
  private solidAt(x: number, z: number, axis: 'x' | 'z'): Backing {
    const here = this.screens.filter((s) => s.solid && Math.abs((s.axis === 'x' ? z : x) - s.line) <= PARTITION + 1e-6 && (s.axis === 'x' ? x : z) >= s.from - 1e-6 && (s.axis === 'x' ? x : z) <= s.to + 1e-6), screen = here.find((s) => s.axis === axis) ?? here[0];
    return screen && this.inside(x, z) ? { kind: 'screen', screen } : { kind: 'outer' };
  }

  /** Every upright surface of the storey, piece by piece. Doorways are lined by their frames, and bring none. */
  *panels(): Generator<Panel> {
    const { xs, zs } = this;
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
      const cell = this.at(i, j);
      if (!cell || cell.door) continue;
      for (const [facing, a, b] of [['W', i + 1, j], ['E', i - 1, j], ['N', i, j + 1], ['S', i, j - 1]] as const) {
        const other = this.at(a, b), across = facing === 'E' || facing === 'W', at = facing === 'W' ? xs[i + 1]! : facing === 'E' ? xs[i]! : facing === 'N' ? zs[j + 1]! : zs[j]!, [u0, u1] = across ? [zs[j]!, zs[j + 1]!] : [xs[i]!, xs[i + 1]!];
        const panel = { facing, at, u0, u1, cell };
        if (!other) {
          if (this.level.spec.lookout) continue;
          const beyond = at + (facing === 'W' || facing === 'N' ? 1e-3 : -1e-3), middle = (u0 + u1) / 2, behind = across ? this.solidAt(beyond, middle, 'z') : this.solidAt(middle, beyond, 'x');
          const [x, z] = across ? [at, middle] : [middle, at], top = this.attic && behind.kind === 'outer' ? Math.min(Math.max(cell.y1, capOf(cell.room)), wallTop(this.level, volumeAt(this.level, x, z))) : cell.y1;
          if (top > cell.y0 + 1e-4) yield { ...panel, y0: cell.y0, y1: top, behind };
          continue;
        }
        if (other.y0 > cell.y0 + 1e-4) yield { ...panel, y0: cell.y0, y1: Math.min(other.y0, cell.y1), behind: other.over ? { kind: 'screen', screen: other.over } : { kind: 'step' } };
        const lid = other.above ? other.above.y0 : cell.y1;
        // Over a doorway or a lower ceiling beside it, the wall up to the roof comes with the roof.
        if (cell.roofed && (other.door || !other.roofed)) continue;
        if (other.y1 < lid - 1e-4) yield { ...panel, y0: Math.max(other.y1, cell.y0), y1: lid, behind: other.door ? { kind: 'screen', screen: other.door.screen } : { kind: cell.well ? 'slab' : 'drop' } };
      }
    }
  }

  /** Calls `visit` with every cell of air and its rectangle. */
  each(visit: (cell: Cell, rect: Rect) => void): void {
    for (let i = 0; i < this.xs.length - 1; i++) for (let j = 0; j < this.zs.length - 1; j++) { const cell = this.at(i, j); if (cell) visit(cell, { x: this.xs[i]!, z: this.zs[j]!, w: this.xs[i + 1]! - this.xs[i]!, d: this.zs[j + 1]! - this.zs[j]! }); }
  }

  /** The holes in the outside walls this storey's rooms look through, its own and those of a storey beside it. */
  holes(): WallHole[] { return this.house.holes.filter((h) => h.run.level === this.level || h.beyond?.level === this.level || h.also === this.level); }
}

/** Where a storey's floor is open: over stairs, and over rooms of double height. */
export const wellsOf = (house: House, level: HouseLevel): Rect[] => [...floorHoles(house, level)];
