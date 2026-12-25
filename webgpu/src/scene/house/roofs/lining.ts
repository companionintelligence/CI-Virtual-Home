import { PART, type Brush, type MeshBuilder, type Surface, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import type { HouseLevel, HouseRoom } from '../context';
import { PARTITION, WALL_IN, WALL_OUT } from '../metric';
import { lengthwise } from '../walls';
import type { Side } from '../types';
import { lookOf } from '../shell/inside';
import { Interior, type Backing, type Cell } from '../shell/interior';
import { blocks } from '../shell/regions';
import { blend, wallSurface, woodFinish } from '../surfaces';
import { OPPOSITE, SIDES, edgeOf, planOf, top, volumesOf, within, type Bounds, type EdgeKind, type RoofModel } from './model';
import { facingZone, raised, sheet, type Kit } from './parts';
import { capOf, loftOf, underRoof, wellOf, type Dormer, type Skylight } from './placed';
import { at, inside, keep, minus, overlap, rectangle, without, type Convex, type Linear } from './polygon';

/** From the top of the roofing down to the boards under the rafters. */
export const dropOf = (m: RoofModel): number => (m.type === 'glass' ? m.deck + m.cover : m.deck + m.cover + (m.type === 'flat' ? 0.1 : 0.09 * Math.hypot(1, m.faces[0]?.tan ?? 0)));

const bare = (r: Bounds): Convex<EdgeKind> => rectangle(r.x0, r.z0, r.x1, r.z1, ['', '', '', '']);

/** The ceiling that roofs make over a room: the highest of them at every point, cut off flat at a height. */
class Vault {
  constructor(readonly models: readonly RoofModel[], readonly cap: number, private readonly bareHeight: number) {}

  static over(models: readonly RoofModel[], room: HouseRoom): Vault {
    const r = room.bounds, attic = room.level.spec.knee !== undefined;
    return new Vault(models.filter((m) => !m.beam && m.over.x0 < r.x + r.w && m.over.x1 > r.x && m.over.z0 < r.z + r.d && m.over.z1 > r.z
      // The roof a storey with knee walls stands in rests on the floor of that storey.
      && (m.plate > room.floor + 0.3 || (attic && m.type !== 'flat' && m.plate > room.floor - 0.3 && !m.rising.some((v) => v.level === room.level)))), capOf(room), room.ceiling);
  }

  height(x: number, z: number): number {
    const high = (list: readonly RoofModel[]): number => list.reduce((best, m) => Math.max(best, m.top(x, z) - dropOf(m)), -Infinity), own = this.models.filter((m) => within(planOf(m), x, z, 1e-6)), best = high(own.length > 0 ? own : this.models.filter((m) => within(m.over, x, z, 1e-6)));
    return best === -Infinity ? this.bareHeight : Math.min(best, this.cap);
  }

  /** The pieces of a block of ceiling, each under one face of one roof. Past its own walls a roof is a ceiling only where no other one is. */
  *pieces(block: Convex<EdgeKind>): Generator<{ model: RoofModel; patch: Convex<EdgeKind>; height: Linear; cuts: Convex<EdgeKind>[] }> {
    const { models } = this, own = models.map((m) => bare(planOf(m))), covered = own.some((o) => block.points.every(([x, z]) => inside(o, x, z, 1e-6)));
    for (const past of covered ? [false] : [false, true]) for (const [i, model] of models.entries()) for (const f of model.faces) {
      const area = past ? f.whole : overlap(f.whole, own[i]!), patch = area && overlap(area, block), height = raised(top(model, f), -dropOf(model));
      if (!patch) continue;
      const higher = models.flatMap((o, k) => (o === model ? [] : o.faces.flatMap((g) => { const part = past ? g.whole : overlap(g.whole, own[k]!), above = part && keep(part, minus(raised(top(o, g), -dropOf(o)), height, k < i ? 1e-4 : -1e-4), ''); return above ? [above] : []; })));
      yield { model, patch, height, cuts: past ? [...own, ...higher] : higher };
    }
  }

  /** The upper edge of a wall along a line, from u0 to u1, as [along, height]: it follows the ceiling. */
  profile(u0: number, u1: number, point: (u: number) => Vec2): Vec2[] {
    const { models, cap } = this, axis = Math.abs(point(1)[0] - point(0)[0]) > 0.5 ? 0 : 1, stops = new Set([u0, u1]), add = (u: number): void => { if (u > u0 + 1e-3 && u < u1 - 1e-3) stops.add(u); };
    const lines = models.flatMap((m) => m.faces.map((f): [number, number] => { const t = raised(top(m, f), -dropOf(m)), a = at(t, ...point(0)), z = at(t, ...point(1)); return [z - a, a]; }));
    if (Number.isFinite(cap)) lines.push([0, cap]);
    for (const [i, [k, c]] of lines.entries()) for (const [l, d] of lines.slice(i + 1)) if (Math.abs(k - l) > 1e-6) add((d - c) / (k - l));
    for (const m of models) for (const r of [planOf(m), m.over]) for (const u of axis === 0 ? [r.x0, r.x1] : [r.z0, r.z1]) add(u);
    const us = [...stops].sort((p, q) => p - q), all = us.slice(1).flatMap((z, i): Vec2[] => { const a = us[i]!, e = Math.min(1e-5, (z - a) / 4); return [[a, this.height(...point(a + e))], [z, this.height(...point(z - e))]]; });
    const apart = all.filter((p, i) => { const q = all[i - 1]; return !q || Math.abs(q[0] - p[0]) > 1e-5 || Math.abs(q[1] - p[1]) > 1e-3; });
    // Points on a straight stretch say nothing.
    return apart.filter((p, i) => { const a = apart[i - 1], z = apart[i + 1]; return !a || !z || z[0] - a[0] < 1e-5 || Math.abs(a[1] + (z[1] - a[1]) * (p[0] - a[0]) / (z[0] - a[0]) - p[1]) > 1e-3; });
  }

  /** Lines, as x or z, along which the ceiling may step from one roof to another. */
  breaks(axis: 'x' | 'z'): number[] { return [...new Set(this.models.flatMap((m) => [planOf(m), m.over].flatMap((r) => (axis === 'x' ? [r.x0, r.x1] : [r.z0, r.z1]))).map((v) => Math.round(v * 1e4) / 1e4))]; }
}

/** The ceiling line across a dormer, seen from the room, as [across, height over the foot of its front], and how far in a height meets the ceiling under the slope. */
export function insideOf(m: RoofModel, d: Dormer): { tops: Vec2[]; reach(y: number): number } {
  const x = d.w / 2 - 0.09, flat = d.eave - d.base - 0.03, lid = d.room ? capOf(d.room) - d.base : Infinity, peak = flat + (d.style === 'gable' || d.style === 'glazed' ? (d.w / 2) * d.tan : 0), low = Math.min(flat, lid), drop = dropOf(m);
  const cut = peak > lid && flat < lid ? x * (peak - lid) / (peak - flat) : 0;
  return { tops: [[-x, low], ...(peak > low + 0.01 && lid > flat ? (cut > 0 ? [[-cut, lid], [cut, lid]] : [[0, peak]]) as Vec2[] : []), [x, low]], reach: (y) => (y + drop) / d.face.tan };
}
/** The outline of the hole a dormer leaves in the ceiling under it. */
export function dormerMouth(m: RoofModel, d: Dormer): Convex<EdgeKind> {
  const { side, u, line, front } = d, { tops, reach } = insideOf(m, d), near = front + 0.075, way = side === 'S' || side === 'E' ? -1 : 1, along = lengthwise(side) === 'x', first = tops[0]!, last = tops[tops.length - 1]!;
  const points = [[first[0], near], ...tops.map(([p, y]) => [p, front + reach(y)]), [last[0], near]].map(([p, t]): Vec2 => (along ? [u + p!, line + way * t!] : [line + way * t!, u + p!])), area = points.reduce((sum, p, i) => { const q = points[(i + 1) % points.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0);
  if (area < 0) points.reverse();
  return { points, tags: points.map((): EdgeKind => 'curb') };
}
const mouthOf = (s: Skylight): Convex<EdgeKind> => { const r = wellOf(s); return rectangle(r.x, r.z, r.x + r.w, r.z + r.d, ['curb', 'curb', 'curb', 'curb']); };

/** Ceilings that follow the roof, and the walls that reach up to them. */
export function buildLinings(kit: Kit): void {
  for (const level of kit.house.levels) if (level.rooms.some((r) => r.indoor && underRoof(r))) new Lining(kit, level).build();
  for (const m of kit.models) { const glazed = loftOf(kit.house, m); if (glazed) loft(kit, m, glazed); }
}

/** What an end of glass shows over rooms with ceilings of their own: a floor, the slopes, and walls on the other sides. */
function loft({ b, house, models }: Kit, m: RoofModel, glazed: Side): void {
  const { walls, plate } = m, inset = (s: Side): number => (s === glazed ? 0.17 : m.outside[s] ? WALL_IN + WALL_OUT : WALL_OUT + 0.02), x0 = walls.x0 + inset('W'), x1 = walls.x1 - inset('E'), z0 = walls.z0 + inset('N'), z1 = walls.z1 - inset('S'), zone = facingZone(house, glazed, (x0 + x1) / 2, (z0 + z1) / 2), wood = house.palette.style.wood[0]!;
  const over = new Vault(models.filter((o) => !o.beam && Math.abs(o.plate - plate) < 1.2 && o.over.x0 < x1 && o.over.x1 > x0 && o.over.z0 < z1 && o.over.z1 > z0), Infinity, plate), area = bare({ x0, z0, x1, z1 }), paint = b.batch(zone, { finish: 'paint', color: house.palette.ceiling });
  // Over the lid of the rooms below.
  const y = Math.max(plate + 0.003, ...house.levels.filter((l) => l.floor < plate && l.ceiling < plate + 0.05).map((l) => l.ceiling + 0.075));
  sheet(b, b.batch(zone, { finish: 'hardwood', color: wood }), without(area, []), { a: 0, b: 0, c: y }, true);
  for (const { patch, height, cuts } of over.pieces(area)) sheet(b, paint, without(patch, cuts), height, false);
  for (const s of SIDES) if (s !== glazed) {
    const across = lengthwise(s) === 'z', line = s === 'N' ? z0 : s === 'S' ? z1 : s === 'E' ? x1 : x0, inwards = s === 'N' || s === 'W' ? 1e-4 : -1e-4, [u0, u1] = across ? [z0, z1] : [x0, x1], upper = over.profile(u0, u1, (u) => (across ? [line + inwards, u] : [u, line + inwards]));
    upright(b, paint, OPPOSITE[s], line, [[u0, y], [u1, y], ...upper.reverse()]);
  }
}

/** An upright face from its outline as [along, height], counter-clockwise with `along` to the right. */
function upright(b: MeshBuilder, brush: Brush, facing: Side, line: number, outline: readonly Vec2[]): void {
  const ring = outline.filter((p, i) => { const q = outline[(i + 1) % outline.length]!; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 2e-3; }), size = ring.reduce((sum, p, i) => { const q = ring[(i + 1) % ring.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  if (ring.length < 3 || size < 2e-4) return;
  const points = ring.map(([u, y]): Vec3 => (lengthwise(facing) === 'x' ? [u, y, line] : [line, y, u]));
  b.polygon(brush, facing === 'N' || facing === 'E' ? points.reverse() : points);
}

interface Run { facing: Side; at: number; base: number; /** Where the room's own walls end; over a doorway that is above its base. */ top: number; surface: Surface; glazed: RoofModel | null; spans: [number, number][] }

class Lining {
  private readonly interior: Interior;
  constructor(private readonly kit: Kit, private readonly level: HouseLevel) { this.interior = new Interior(kit.house, level); }

  /** Whether a cell of air is open to the roof. */
  private open(c: Cell | null): boolean { return c !== null && !c.lidded && !c.door && !c.well && underRoof(c.room); }

  build(): void {
    const { interior, level } = this, { xs, zs } = interior;
    for (const room of level.rooms) {
      if (!room.indoor || !underRoof(room)) continue;
      const vault = Vault.over(this.kit.models, room);
      if (vault.models.length === 0) { if (interior.xs.length > 1) this.kit.house.problem(`${room.name} has no roof over it`); continue; }
      const own = (x: number, z: number): boolean => { const c = interior.cellAt(x, z); return this.open(c) && c?.room === room; };
      if (room.spec.ceiling?.kind !== 'glass') { for (const r of blocks(xs, zs, own)) this.ceiling(room, vault, bare({ x0: r.u0, z0: r.v0, x1: r.u1, z1: r.v1 })); this.steps(room, vault, own); this.beams(room, vault); }
      // They stay with their storey where the roof comes off.
      const { b } = this.kit, was = b.part;
      b.part = PART.wall;
      this.walls(room, vault);
      b.part = was;
    }
  }

  private paint(room: HouseRoom): Surface { return { finish: 'paint', color: room.spec.ceiling?.color ?? this.kit.house.palette.ceiling }; }

  private ceiling(room: HouseRoom, vault: Vault, block: Convex<EdgeKind>): void {
    const { b } = this.kit, { cap } = vault, boards = b.batch(room.zone, this.paint(room));
    for (const { model: m, patch, height, cuts } of vault.pieces(block)) {
      const holes = [...m.placed.dormers.filter((d) => d.room).map((d) => dormerMouth(m, d)), ...m.placed.skylights.filter((s) => s.room && !s.through).map(mouthOf), ...cuts];
      const slope = keep(patch, { a: -height.a, b: -height.b, c: cap - height.c }, 'curb'), flat = keep(patch, { a: height.a, b: height.b, c: height.c - cap - 1e-5 }, 'curb');
      if (slope) sheet(b, boards, without(slope, holes), height, false);
      if (flat) sheet(b, boards, without(flat, holes), { a: 0, b: 0, c: cap }, false);
    }
    for (const m of vault.models) for (const s of m.placed.skylights) if (s.room === room && !s.through && inside(block, s.x, s.z, 0)) lightWell(this.kit, m, s, raised(top(m, s.face), -dropOf(m)), room, cap);
  }

  /** Upright pieces where the ceiling steps from one roof to the next. */
  private steps(room: HouseRoom, vault: Vault, own: (x: number, z: number) => boolean): void {
    const { b } = this.kit, brush = b.batch(room.zone, this.paint(room));
    for (const axis of ['x', 'z'] as const) for (const c of vault.breaks(axis)) {
      const point = (u: number, v: number): Vec2 => (axis === 'x' ? [v, u] : [u, v]), across = axis === 'x' ? this.interior.zs : this.interior.xs, high = (u: number, s: 1 | -1): number => vault.height(...point(u, c + s * 1e-4));
      for (let i = 0; i + 1 < across.length; i++) {
        const u0 = across[i]!, u1 = across[i + 1]!, middle = (u0 + u1) / 2;
        if (!own(...point(middle, c - 2e-3)) || !own(...point(middle, c + 2e-3))) continue;
        const us = [...new Set([-1, 1].flatMap((s) => vault.profile(u0, u1, (u) => point(u, c + s * 1e-4)).map((p) => p[0])))].sort((p, q) => p - q);
        us.slice(1).forEach((z, k) => {
          const a = us[k]!;
          if (z - a < 1e-3) return;
          const e = (z - a) * 1e-3, d0 = high(a + e, -1) - high(a + e, 1), d1 = high(z - e, -1) - high(z - e, 1), turn = d0 * d1 < 0 ? a + (z - a) * d0 / (d0 - d1) : null;
          for (const [p, q] of turn === null ? [[a, z]] : [[a, turn], [turn, z]] as const) {
            const s = high((p! + q!) / 2, -1) > high((p! + q!) / 2, 1) ? -1 : 1, t = (q! - p!) * 1e-3, ring: Vec2[] = [[p!, high(p! + t, -s as 1 | -1)], [q!, high(q! - t, -s as 1 | -1)], [q!, high(q! - t, s)], [p!, high(p! + t, s)]];
            upright(b, brush, axis === 'x' ? (s < 0 ? 'W' : 'E') : s < 0 ? 'N' : 'S', c, ring);
          }
        });
      }
    }
  }

  /** A ridge beam and rafters under the slopes, where the style shows its timber. */
  private beams(room: HouseRoom, vault: Vault): void {
    const { b, house } = this.kit, style = house.palette.style, m = vault.models.find((o) => o.type === 'gable' && within(o.walls, room.bounds.x + room.bounds.w / 2, room.bounds.z + room.bounds.d / 2));
    if (!m || room.level.spec.knee !== undefined || !['craftsman', 'cottage', 'farmhouse', 'tropical', 'mediterranean', 'scandi'].includes(style.key)) return;
    const r = room.bounds, alongX = m.ridge === 'x', lo = alongX ? r.x : r.z, hi = alongX ? r.x + r.w : r.z + r.d, side0 = alongX ? r.z : r.x, side1 = alongX ? r.z + r.d : r.x + r.w, wood = style.wood[0]!, brush = b.batch(room.zone, { finish: woodFinish(wood), color: wood });
    const count = Math.max(1, Math.round((hi - lo) / 1.5));
    for (let i = 0; i < count; i++) {
      const u = lo + (hi - lo) * (i + 0.5) / count, line = vault.profile(side0 + WALL_IN, side1 - WALL_IN, (v) => (alongX ? [u, v] : [v, u])), runs: Vec2[][] = [];
      // One beam from step to step of the ceiling.
      line.forEach((p, k) => { if (k === 0 || p[0] - line[k - 1]![0] < 1e-3) runs.push([]); runs.at(-1)!.push(p); });
      for (const run of runs) {
        const end = run.at(-1)!, path = run.filter((p, k) => k === 0 || p === end || (p[0] - run[k - 1]![0] > 0.1 && end[0] - p[0] > 0.1));
        if (end[0] - path[0]![0] < 0.1) continue;
        // Its ends go on into the walls, which hide where they are cut square.
        const on = (p: Vec2, q: Vec2): Vec2 => { const rise = (p[1] - q[1]) / Math.abs(p[0] - q[0]), far = Math.min(0.12, 0.13 * Math.abs(rise)); return [p[0] + Math.sign(p[0] - q[0]) * far, p[1] + rise * far]; };
        b.sweep(brush, [[-0.045, 0.01], [0.045, 0.01], [0.045, -0.13], [-0.045, -0.13]], [on(path[0]!, path[1]!), ...path.slice(1, -1), on(end, path.at(-2)!)].map(([v, y]): Vec3 => (alongX ? [u, y, v] : [v, y, u])), { occlude: false });
      }
    }
  }

  /** From the top of the shell's walls, or from the floor for partitions under the slopes, up to the ceiling. */
  private walls(room: HouseRoom, vault: Vault): void {
    const { interior, level } = this, { house } = this.kit, { xs, zs } = interior, { knee } = level.spec, runs = new Map<string, Run>();
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
      const cell = interior.at(i, j);
      if (!cell || !this.open(cell) || cell.room !== room) continue;
      for (const [facing, a, c] of [['W', i + 1, j], ['E', i - 1, j], ['N', i, j + 1], ['S', i, j - 1]] as const) {
        const other = interior.at(a, c);
        if (this.open(other)) continue;
        const across = facing === 'E' || facing === 'W', line = facing === 'W' ? xs[i + 1]! : facing === 'E' ? xs[i]! : facing === 'N' ? zs[j + 1]! : zs[j]!, span: [number, number] = across ? [zs[j]!, zs[j + 1]!] : [xs[i]!, xs[i + 1]!], middle = (span[0] + span[1]) / 2, step = facing === 'W' || facing === 'N' ? 0.01 : -0.01;
        const [bx, bz] = across ? [line + step, middle] : [middle, line + step], screen = interior.screens.find((s) => s.solid && Math.abs((s.axis === 'x' ? bz : bx) - s.line) <= PARTITION + 1e-6 && (s.axis === 'x' ? bx : bz) >= s.from - 1e-6 && (s.axis === 'x' ? bx : bz) <= s.to + 1e-6 && interior.inside(bx, bz));
        const behind: Backing = other === null && !screen ? { kind: 'outer' } : screen ? { kind: 'screen', screen } : { kind: 'drop' }, base = other ? other.y1 : screen && knee !== undefined ? cell.y0 : knee !== undefined ? level.floor + knee : cell.y1;
        const look = lookOf(house, { cell, facing, at: line, behind }), plain = look.kind === 'wainscot' || look.kind === 'board-and-batten' || look.kind === 'wallpaper', surface = plain ? { finish: 'paint', color: look.color } as Surface : wallSurface(look.kind, look.color);
        const glazed = behind.kind === 'outer' ? vault.models.find((m) => glazedAt(m, facing, bx, bz)) ?? null : null, top = Math.max(base, cell.y1), key = `${facing}${line}|${base}|${top}|${surface.finish}${surface.color}|${glazed?.index}`, run = runs.get(key), last = run?.spans[run.spans.length - 1];
        if (!run) runs.set(key, { facing, at: line, base, top, surface, glazed, spans: [span] }); else if (Math.abs(last![1] - span[0]) < 1e-4) last![1] = span[1]; else run.spans.push(span);
      }
    }
    for (const run of runs.values()) for (const [u0, u1] of run.spans) {
      let left: [number, number][] = [[u0, u1]];
      if (room.spec.ceiling?.kind === 'glass') for (const v of this.taller(room, run)) {
        const across = lengthwise(run.facing) === 'z', from = (across ? v.bounds.z0 : v.bounds.x0) - WALL_OUT, to = (across ? v.bounds.z1 : v.bounds.x1) + WALL_OUT;
        for (const [p, q] of left) if (Math.min(q, to) - Math.max(p, from) > 0.01) this.houseWall(room, vault, run, v, Math.max(p, from), Math.min(q, to));
        left = left.flatMap(([p, q]): [number, number][] => [[p, Math.min(q, from)], [Math.max(p, to), q]]).filter(([p, q]) => q - p > 0.01);
      }
      for (const [p, q] of left) if (run.glazed) this.reveal(room, vault, run, run.glazed, p, q); else this.wall(room, vault, run, p, q);
    }
  }

  /** Outside walls of taller storeys that stand proud of a room's own wall under a glass roof. */
  private taller(room: HouseRoom, { facing, at: line, base }: Run) { const sign = facing === 'S' || facing === 'E' ? 1 : -1; return volumesOf(this.kit.house).filter((v) => { const out = sign * (edgeOf(v.bounds, facing) - line) + WALL_OUT; return v.level.index > room.level.index && v.top > base + 0.1 && out > 0.005 && out < 0.6; }); }
  /** Such a wall, seen from under the glass, and the ledge below it. */
  private houseWall(room: HouseRoom, vault: Vault, run: Run, v: ReturnType<typeof volumesOf>[number], u0: number, u1: number): void {
    const { b, outside } = this.kit, { facing, top: base } = run, sign = facing === 'S' || facing === 'E' ? 1 : -1, edge = edgeOf(v.bounds, facing), line = edge + sign * (WALL_OUT + 0.004), across = lengthwise(facing) === 'z', surface = outside.cladding({ level: v.level, volume: v.rect }, facing, edge, (u0 + u1) / 2, v.floor + 0.5);
    upright(b, b.batch(room.zone, run.surface), facing, run.at, [[u0, run.base], [u1, run.base], [u1, base], [u0, base]]);
    this.wall(room, vault, { ...run, base, at: line, surface }, u0, u1);
    const lo = Math.min(run.at, line), size = Math.abs(line - run.at);
    b.quad(b.batch(room.zone, surface), across ? [lo, base, u0] : [u0, base, lo], across ? [size, 0, 0] : [u1 - u0, 0, 0], across ? [0, 0, u1 - u0] : [0, 0, size]);
  }

  private wall(room: HouseRoom, vault: Vault, { facing, at: line, base, surface }: Run, u0: number, u1: number): void {
    const { b } = this.kit, across = lengthwise(facing) === 'z', inwards = facing === 'W' || facing === 'N' ? -1e-4 : 1e-4, upper = vault.profile(u0, u1, (u) => (across ? [line + inwards, u] : [u, line + inwards])), glass = room.spec.ceiling?.kind === 'glass';
    // Clipped to what stands over the base.
    const above: Vec2[] = [];
    upper.forEach((p, i) => { const q = upper[i - 1]; if (q && (q[1] > base) !== (p[1] > base)) above.push([q[0] + (p[0] - q[0]) * (base - q[1]) / (p[1] - q[1]), base]); if (p[1] > base) above.push([p[0], glass ? p[1] : p[1] + 0.004]); });
    if (above.length < 2 || Math.max(...above.map((p) => p[1])) - base < 0.006) return;
    upright(b, b.batch(room.zone, surface), facing, line, [[above[0]![0], base], [above[above.length - 1]![0], base], ...above.reverse()]);
  }

  /** The strip of ceiling between a room and a gable end of glass, over the thickness of the wall. */
  private reveal(room: HouseRoom, vault: Vault, { facing, at: line, base }: Run, m: RoofModel, u0: number, u1: number): void {
    const { b } = this.kit, across = lengthwise(facing) === 'z', out = OPPOSITE[facing], sign = out === 'S' || out === 'E' ? 1 : -1, far = edgeOf(m.walls, out) - sign * 0.17, inwards = -sign * 1e-4, upper = vault.profile(u0, u1, (u) => (across ? [line + inwards, u] : [u, line + inwards]));
    if (sign * (far - line) < 0.004) return;
    const brush = b.batch(room.zone, this.paint(room)), place = (u: number, y: number, v: number): Vec3 => (across ? [v, y, u] : [u, y, v]), lo = Math.min(line, far), hi = Math.max(line, far);
    upper.slice(1).forEach((q, i) => {
      const p = upper[i]!;
      if (q[0] - p[0] < 0.01 || Math.max(p[1], q[1]) < base + 0.004) return;
      const ring = [place(p[0], p[1], lo), place(q[0], q[1], lo), place(q[0], q[1], hi), place(p[0], p[1], hi)];
      b.polygon(brush, across ? ring.reverse() : ring);
    });
  }
}

/** Whether a roof's end over a point of an outside wall is glass. */
function glazedAt(m: RoofModel, facing: Side, x: number, z: number): boolean {
  const side = OPPOSITE[facing], beside = lengthwise(side) === 'x' ? x < m.over.x0 || x > m.over.x1 : z < m.over.z0 || z > m.over.z1;
  return ((m.roof.gableGlass ?? []).includes(side) || m.type === 'glass') && !beside && within(m.over, x, z, 0.3) && Math.abs(edgeOf(m.walls, side) - (lengthwise(side) === 'x' ? z : x)) < WALL_OUT + 0.2 && (m.type !== 'glass' || m.ends[side] !== 'abut');
}

/** The four plumb sides of a light well between the glass and the ceiling, whose height is a linear function of plan, or flat where that is lower. */
export function lightWell({ b, house }: Kit, m: RoofModel, s: Skylight, low: Linear, room: HouseRoom | null, cap = Infinity): void {
  const r = wellOf(s), high = top(m, s.face), x0 = r.x, x1 = r.x + r.w, z0 = r.z, z1 = r.z + r.d, white = b.batch(room?.zone ?? 'sky', { finish: 'paint', color: blend(house.palette.ceiling, '#ffffff', 0.5) });
  const side = (p: Vec2, q: Vec2): void => {
    const a = at(low, ...p), c = at(low, ...q), foot: Vec3[] = [[p[0], Math.min(a, cap), p[1]]];
    if ((a - cap) * (c - cap) < 0) { const t = (cap - a) / (c - a); foot.push([p[0] + (q[0] - p[0]) * t, cap, p[1] + (q[1] - p[1]) * t]); }
    b.polygon(white, [...foot, [q[0], Math.min(c, cap), q[1]], [q[0], at(high, ...q) + 0.02, q[1]], [p[0], at(high, ...p) + 0.02, p[1]]], { bake: false });
  };
  // Each side looks into the well.
  side([x0, z0], [x1, z0]); side([x1, z0], [x1, z1]); side([x1, z1], [x0, z1]); side([x0, z1], [x0, z0]);
}
