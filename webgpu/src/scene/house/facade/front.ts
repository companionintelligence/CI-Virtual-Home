import type { Brush, MeshBuilder, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { House } from '../context';
import { roofsOf, within } from '../roofs/model';
import { DEEP, fitOf, onFace, type Fit } from '../shell/holes';
import { headPoints } from '../shell/joinery';
import { courseAt, markOf, type Outside } from '../shell/outside';
import { framing } from '../stairs/looks';
import { OUTWARD, underGable, volumeAt, wallPoint, type WallHole } from '../walls';

/** Trim laps over the edge of its hole by this much, so that no strip of wall shows between it and the frame. */
export const LAP = 0.004;

/** A hole as the garden sees it. Its frame has its origin at the middle of the sill on the wall's outer face, +X to the right and +Z out. */
export class Front {
  readonly b: MeshBuilder; readonly fit: Fit; readonly half: number; readonly h: number;
  /** Where the parts beside it start: at the sill or the floor, or on the stone at the foot of the wall. */ readonly foot: number;
  /** Trimmed thin and square, as newer houses are. */ readonly sleek: boolean;
  /** Wall to either side and over it that nothing else claims. */ readonly room: { readonly left: number; readonly right: number; readonly above: number };
  /** How far what has been built reaches from its edges, and out of the wall. */ readonly reach = { left: 0, right: 0, above: 0, below: 0, out: 0 };
  /** The cladding over its head. */ readonly wall: Surface;
  /** Middles of the lamps beside it. */ readonly lamps: Vec3[] = [];
  /** Uprights on the wall under a canopy: their middles and feet. */ readonly braces: { readonly x: number; readonly foot: number }[] = [];
  readonly random: () => number;
  private readonly way: 1 | -1;

  constructor(readonly house: House, readonly outside: Outside, readonly hole: WallHole) {
    const { run, sill, head, w } = hole, { key } = house.palette.style, course = courseAt(house, hole);
    this.b = house.b; this.fit = fitOf(house, hole); this.half = w / 2; this.h = head - sill; this.way = run.side === 'S' || run.side === 'W' ? 1 : -1;
    this.foot = course ? course.top - sill : 0; this.sleek = key === 'modern' || key === 'scandi' || key === 'mid-century' || key === 'industrial' || /modern/i.test(house.spec.style ?? '');
    this.random = house.random(`front ${run.level.id} ${run.side} ${hole.at.toFixed(2)}`);
    const [x, , z] = this.point(0, 0, -0.3), [left, right] = [this.beside(-1), this.beside(1)];
    this.wall = outside.cladding({ level: run.level, volume: volumeAt(run.level, x, z) ?? run.level.spec.footprint[0]! }, run.side, run.line, hole.at, head + 0.15);
    this.room = { left, right, above: this.over() };
  }

  /** World position of a point in the frame. */
  point(x: number, y: number, z: number): Vec3 { const { run, at, sill } = this.hole; return wallPoint(run, at + this.way * x, sill + y, this.fit.out + z); }
  build(parts: () => void): void {
    const { b, house, half, hole: { run, at, sill, head } } = this, { part } = b;
    b.part = markOf(house, run.side, run.line, [at - half, at + half], sill, head);
    onFace(this.fit, 'out', parts);
    b.part = part;
  }
  brush(surface: Surface): Brush { return this.b.batch(this.fit.yard, surface); }
  /** Notes how far a part reaches. */
  claim(by: Partial<Record<keyof Front['reach'], number>>): void { for (const [k, v] of Object.entries(by) as [keyof Front['reach'], number][]) this.reach[k] = Math.max(this.reach[k], v); }

  /** Free wall past a distance `from` its middle: up to what stands there, or half way to the next hole. */
  private beside(way: 1 | -1, from = this.half): number {
    const { h, foot, outside } = this, heights = [0.08, 0.5, 0.92].map((k) => foot + (h - foot) * k), next = this.next(way, from), most = Math.min(1.6, next ? (next.gap - from) / 2 : 1.6);
    for (let d = 0; d < most; d += 0.02) {
      const x = way * (from + d + 0.01);
      if (heights.some((y) => outside.solid(this.point(x, y, 0.03)))) return Math.max(0, d - 0.02);
      if (heights.some((y) => !outside.solid(this.point(x, y, -0.05)) && !this.inGable(x, y))) return Math.max(0, d - (this.fit.boarded ? 0.13 : 0.015));
    }
    return Math.max(0, most);
  }
  /** Whether the wall goes on there under the gable of its roof, over the storey's own walls. */
  private inGable(x: number, y: number): boolean { const { house, hole: { run, at, sill } } = this, high = underGable(house.spec.roofs ?? [], run.level, run.side, run.line, at + this.way * x); return high !== null && sill + y < run.level.floor + high; }
  /** The nearest hole in the same wall that starts past `from`, with the distances of its edges from the middle of this one. */
  private next(way: 1 | -1, from: number): { hole: WallHole; gap: number; end: number } | undefined {
    const { hole, house } = this, along = way * this.way;
    return house.holes.filter((o) => o !== hole && o.run.side === hole.run.side && Math.abs(o.run.line - hole.run.line) < 0.3 && o.sill < hole.head + 0.12 && o.head > hole.sill - 0.12).map((o) => ({ hole: o, gap: along * (o.at - hole.at) - o.w / 2, end: along * (o.at - hole.at) + o.w / 2 })).filter((o) => o.end > from + 0.05).sort((p, q) => p.gap - q.gap)[0];
  }
  /** Wall beside it for a lamp or a number `wide` metres across, past the sidelights when they stand close: where it starts, and how much there is. */
  flank(side: 'left' | 'right', wide: number): { side: 'left' | 'right'; way: 1 | -1; from: number; free: number } | null {
    const way = side === 'left' ? -1 : 1;
    let from = this.half + this.reach[side], free = this.room[side] - this.reach[side];
    for (let i = 0; i < 2 && free < wide; i++) {
      const next = this.next(way, this.half + 0.01 + (i > 0 ? from : 0));
      if (!next || next.gap > from + 0.5 || next.hole.kind === 'door' || next.hole.kind === 'garage') return null;
      from = next.end; free = this.beside(way, from) - 0.12; from += 0.12;
    }
    return free < wide ? null : { side, way, from, free };
  }
  /** A stretch of wall that faces the same way a little behind, for a lamp by a way in with no wall of its own. */
  aside(wide: number, y: number): Vec3 | null {
    const { hole, house, outside, half } = this, { side, line, level } = hole.run, out = OUTWARD[side][0] + OUTWARD[side][2];
    for (let d = half + 0.35; d < half + 2; d += 0.1) for (const way of [1, -1] as const) for (const run of house.runs) {
      const x = way * d, u = hole.at + this.way * x, z = (run.line - line) * out;
      if (run.side !== side || run.level !== level || z > 0.01 || z < -1.6 || u - run.from < wide || run.to - u < wide || house.holes.some((o) => o.run.side === side && Math.abs(o.run.line - run.line) < 0.05 && Math.abs(o.at - u) < o.w / 2 + wide / 2 + 0.12 && o.head > hole.sill + 1)) continue;
      if ([-0.6, 0, 0.3].every((dy) => [-1, 1].every((s) => outside.solid(this.point(x + s * wide / 2, y + dy, z - 0.05)) && ![0.03, 0.2].some((off) => outside.solid(this.point(x + s * wide / 2, y + dy, z + off)))))) return [x, y, z];
    }
    return null;
  }
  /** Whether one cladding covers an area around a point of the wall. */
  plain(x: number, y: number, wide: number, tall: number): boolean {
    const { run, at, sill } = this.hole, of = (dx: number, dy: number): string => { const u = at + this.way * (x + dx), [px, , pz] = wallPoint(run, u, 0, -0.1), { finish, color } = this.outside.cladding({ level: run.level, volume: volumeAt(run.level, px, pz) ?? run.level.spec.footprint[0]! }, run.side, run.line, u, sill + y + dy); return `${finish} ${color}`; }, first = of(0, 0);
    return [-wide / 2, wide / 2].every((dx) => [-tall / 2, tall / 2].every((dy) => of(dx, dy) === first));
  }
  private over(): number {
    const { hole, half, h, outside, house } = this, [x, , z] = this.point(0, 0, 0.12);
    const holes = house.holes.filter((o) => o !== hole && o.run.side === hole.run.side && Math.abs(o.run.line - hole.run.line) < 0.3 && o.sill > hole.head - 0.05 && Math.abs(o.at - hole.at) < o.w / 2 + half + 0.1).map((o) => o.sill - hole.head - 0.06);
    const eaves = roofsOf(house).filter((m) => !m.beam && within(m.over, x, z)).map((m) => (m.type === 'flat' ? m.faces[0]!.under.c : m.under(x, z)) - hole.head - 0.02).filter((d) => d > -0.1), most = Math.max(0, Math.min(1.8, ...holes, ...eaves));
    for (let d = 0; d < most; d += 0.02) if (!outside.solid(this.point(0, h + d + 0.01, -0.05)) || outside.solid(this.point(0, h + d + 0.01, 0.03))) return d;
    return most;
  }
}

const dressed = new WeakMap<House, readonly Front[]>();
/** The openings of the outside walls with what was built around them; none before the facade is there. */
export const frontsOf = (house: House): readonly Front[] => dressed.get(house) ?? [];
export const keepFronts = (house: House, fronts: readonly Front[]): void => { dressed.set(house, fronts); };

/** Paint, or the wood or metal a color stands for. */
export const joinery = (color: string): Surface => framing(color, false);

/** Lines the sides and the top of a hole from its frame out to the wall's face, in the material of what stands around it. */
export function lineReveal(f: Front, brush: Brush): void {
  const { b, half, foot, fit: { head, out, mid } } = f, back = mid + DEEP - out, x = half - LAP, inner = head.inset(LAP), spring = inner.at(x), plain = { bake: false };
  b.quad(brush, [-x, foot, 0], [0, 0, back], [0, spring - foot, 0], plain);
  b.quad(brush, [x, foot, back], [0, 0, -back], [0, spring - foot, 0], plain);
  const arc = headPoints(b, inner, -x, x, 26);
  arc.slice(1).forEach(([qx, qy], i) => { const [px, py] = arc[i]!; b.polygon(brush, [[px, py, back], [qx, qy, back], [qx, qy, 0], [px, py, 0]], plain); });
}

/** A moulding along a line on the wall with its ends returned to it: x of the section points away from the wall, y up. */
export function cornice(b: MeshBuilder, brush: Brush, section: readonly Vec2[], x0: number, x1: number, y: number, base = 0): void {
  b.sweep(brush, section, [[x0, y, -0.002], [x0, y, base], [x1, y, base], [x1, y, -0.002]], { caps: false });
}
