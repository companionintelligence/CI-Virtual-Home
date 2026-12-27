import { PART, type Vec3 } from '../../geometry/MeshBuilder';
import type { Rect } from '../../schema/HomeSpec';
import { SKY, contains, type House, type HouseLevel, type HouseRoom } from '../context';
import { baysOf } from '../features/bay';
import { PARTITION, SLAB, WALL_IN, WALL_OUT } from '../metric';
import { edgeOf, roofsOf, within } from '../roofs/model';
import { lengthwise, volumeAt, wallPoint, wallTop, type WallHole, type WallRun } from '../walls';
import { SLOT_SPACE } from './ceilings';
import { OPPOSITE, skinOf } from './inside';
import type { Interior, Screen } from './interior';
import { trimOf, trimSurface } from './joinery';
import { volumes } from './outside';
import { blocks, cuts, face } from './regions';

/** A box along a partition: `u` along it, `v` across it. */
export const across = ({ axis, line }: Pick<Screen, 'axis' | 'line'>, u0: number, u1: number, v0: number, v1: number, y0: number, y1: number): [Vec3, Vec3] => (axis === 'x' ? [[u0, y0, line + v0], [u1, y1, line + v1]] : [[line + v0, y0, u0], [line + v1, y1, u1]]);

/** Hidden inside walls and floors: a sheet that throws the shadow. The faces of a wall end at its corners, where the edge of their own shadow would let a line of sun through. */
const SHEET = { finish: 'plaster' } as const;
/** A sheet across the thin side of a box, in its middle or at `at`, backs to both sides or, lying down, to the sky. */
export function shadeWithin({ b }: House, [x0, y0, z0]: Vec3, [x1, y1, z1]: Vec3, across: 'x' | 'y' | 'z', at?: number): void {
  const brush = b.batch(SKY, SHEET), x = at ?? (x0 + x1) / 2, y = at ?? (y0 + y1) / 2, z = at ?? (z0 + z1) / 2, plain = { bake: false }, { part } = b;
  b.part = PART.within;
  if (across === 'y') b.quad(brush, [x0, y, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], plain);
  else if (across === 'z') { b.quad(brush, [x0, y0, z], [x1 - x0, 0, 0], [0, y1 - y0, 0], plain); b.quad(brush, [x1, y0, z], [x0 - x1, 0, 0], [0, y1 - y0, 0], plain); }
  else { b.quad(brush, [x, y0, z0], [0, 0, z1 - z0], [0, y1 - y0, 0], plain); b.quad(brush, [x, y0, z1], [0, 0, z0 - z1], [0, y1 - y0, 0], plain); }
  b.part = part;
}

/** How high the space under the roofs over a storey reaches at a point. */
export function underRoofs(house: House, level: HouseLevel, x: number, z: number): number {
  const over = roofsOf(house).filter((m) => !m.beam && m.type !== 'flat' && m.plate > level.floor - 0.3 && within(m.over, x, z)).map((m) => m.under(x, z) - 0.1);
  return over.length > 0 ? Math.max(...over) : level.ceiling;
}

/** What partitions stop: people, sight and light. Doorways stay clear. */
export function raisePartitions(house: House, interior: Interior): void {
  const { b } = house, { level } = interior;
  for (const s of interior.screens) {
    if (!s.solid) continue;
    const at = (u: number, v: number): [number, number] => (s.axis === 'x' ? [u, s.line + v] : [s.line + v, u]), sides = (by: number): number[] => [-by, by];
    const edges = [...s.doors.flatMap((d) => [d.at - d.w / 2, d.at + d.w / 2]), ...level.spec.footprint.flatMap((r) => (s.axis === 'x' ? [r.x, r.x + r.w] : [r.z, r.z + r.d]))], steps = interior.attic ? Array.from({ length: Math.floor((s.to - s.from) / 0.4) }, (_, i) => s.from + 0.4 * (i + 1)) : [], us = cuts([s.from, ...edges, ...steps, s.to], s.from, s.to);
    // It ends at the top of the volume it stands in; between rooms with ceilings above the sheets that lie on those, and below the roof over them; under a slope at the slope.
    const topOver = (a: number, z: number): number => {
      if (interior.attic) return Math.min(level.ceiling, ...[a, z].map((u) => underRoofs(house, level, ...at(u, 0))));
      const lidded = Array.from({ length: Math.ceil((z - a) / 0.3) + 1 }, (_, i) => Math.min(z, a + i * 0.3)).every((u) => sides(0.2).every((v) => interior.cellAt(...at(u, v))?.lidded !== false));
      return Math.min(s.top, Math.max(...sides(0.1).map((v) => wallTop(level, volumeAt(level, ...at((a + z) / 2, v))))), lidded ? level.ceiling + SLAB / 2 + 0.03 : Infinity);
    };
    const pieces: { piece: number[]; top: number }[] = [];
    us.slice(1).forEach((z, i) => { const a = us[i]!, top = topOver(a, z), last = pieces.at(-1); if (last && Math.abs(last.top - top) < 1e-3) last.piece.push(z); else pieces.push({ piece: [a, z], top }); });
    for (const { piece, top } of pieces) {
      const ys = cuts([level.floor, top, ...s.doors.flatMap((d) => [d.sill, d.head])], level.floor, Math.max(top, level.floor + 0.01));
      for (const { u0, u1, v0, v1 } of blocks(piece, ys, (u, y) => !s.doors.some((d) => Math.abs(u - d.at) < d.w / 2 && y > d.sill - 1e-3 && y < d.head))) {
        const box = across(s, u0, u1, -PARTITION, PARTITION, v0, v1);
        b.occluder(...box); b.collider(...box); shadeWithin(house, ...box, s.axis === 'x' ? 'z' : 'x');
      }
    }
  }
}

/** A partition drawn up to a bay runs on through it to the glass, so that each room keeps its part. */
export function divideBays(house: House, interior: Interior): void {
  const { b } = house, base = trimOf(house).base;
  for (const { hole: { run, at }, half, deep, floor, lid, inner } of baysOf(house)) for (const s of interior.screens) {
    const out = run.side === 'S' || run.side === 'E' ? 1 : -1, u = Math.abs(s.line - at), slant = half - inner[2]![0];
    if (run.level !== interior.level || !s.solid || s.axis === lengthwise(run.side) || u > half - 0.25 || Math.abs((out > 0 ? s.to : s.from) - run.line) > 0.1) continue;
    const far = run.line + out * (u < half - slant ? deep : deep * (half - u) / slant), near = run.line - out * WALL_IN, from = Math.min(near, far), to = Math.max(near, far), box = across(s, from, to, -PARTITION, PARTITION, floor, lid);
    b.occluder(...box); b.collider(...box); shadeWithin(house, ...box, s.axis === 'x' ? 'z' : 'x');
    for (const side of [-1, 1]) {
      const facing = s.axis === 'x' ? (side > 0 ? 'S' : 'N') : side > 0 ? 'E' : 'W', skip = (['N', 'S', 'E', 'W', 'T', 'B'] as const).filter((f) => f !== facing), beside = near - out * 0.1, room = interior.owner(...(s.axis === 'x' ? [beside, s.line + side * 0.3] as const : [s.line + side * 0.3, beside] as const));
      b.box(b.batch(room.zone, skinOf(house, room, facing, s.line + side * PARTITION, { kind: 'screen', screen: s })), ...box, { skip, occlude: false });
      if (base.h > 0) b.box(b.batch(room.zone, trimSurface(house)), ...across(s, from, to, side > 0 ? PARTITION : -PARTITION - base.t, side > 0 ? PARTITION + base.t : -PARTITION, floor, floor + base.h), { skip: ['B', ...(s.axis === 'x' ? ['E', 'W'] as const : ['N', 'S'] as const), facing === 'N' ? 'S' : facing === 'S' ? 'N' : facing === 'E' ? 'W' : 'E'], bevel: 0.003, occlude: false, bake: false });
    }
  }
}

/** What outside walls stop. Doors to the garden can be walked through; everything else, glass included, cannot. `lit` are the rooms with light hidden in slots over their ceilings. */
export function closeOutside(house: House, lit: readonly HouseRoom[]): void {
  const { b } = house;
  for (const run of house.runs) {
    if (run.level.spec.lookout) continue;
    const { level } = run, along = lengthwise(run.side), holes = house.holes.filter((h) => h.run === run || ((h.beyond?.level === level || h.also === level) && lengthwise(h.run.side) === along && Math.abs(h.run.line - run.line) < 0.02)), spans = (rects: readonly Rect[]): number[] => rects.flatMap((r) => (along === 'x' ? [r.x, r.x + r.w] : [r.z, r.z + r.d])).filter((u) => u > run.from + 0.01 && u < run.to - 0.01);
    const edges = spans(level.spec.footprint), tops = [run.from, ...edges, run.to].flatMap((u) => [topAt(run, u - 0.005), topAt(run, u + 0.005)]), foot = level.floor - SLAB, top = Math.max(...tops), [before, after] = ends(house, run, 0, WALL_OUT);
    // Over a room below with such slots, the wall begins above them.
    const under = lit.filter((r) => Math.abs(r.ceiling - foot) < 1e-3).map((r) => r.bounds), over = (u: number): boolean => { const [x, , z] = wallPoint(run, u, 0); return under.some((r) => contains(r, x, z, 0.02)); };
    const us = cuts([before, after, ...edges, ...spans(under), ...holes.flatMap((h) => [h.at - h.w / 2, h.at + h.w / 2])], before, after), ys = cuts([foot, ...(house.land ? [level.floor] : []), ...(under.length > 0 ? [foot + SLOT_SPACE] : []), ...tops, ...holes.flatMap((h) => [h.sill, h.head])], foot, top);
    const open = (u: number, y: number, walk: boolean): boolean => y > topAt(run, u) || holes.some((h) => Math.abs(u - h.at) < h.w / 2 && y > h.sill && y < h.head && (!walk || h.kind === 'door' || h.kind === 'slider' || h.kind === 'bay'));
    const box = (u0: number, u1: number, y0: number, y1: number, inner = WALL_IN, outer = WALL_OUT): [Vec3, Vec3] => { const p = wallPoint(run, u0, y0, -inner), q = wallPoint(run, u1, y1, holes.some((h) => h.beyond) ? WALL_IN : outer); return [p.map((v, k) => Math.min(v, q[k]!)) as unknown as Vec3, p.map((v, k) => Math.max(v, q[k]!)) as unknown as Vec3]; };
    // Under a gable of glass a low strip of wall stays clear of the room, where it would pass for the end of a ceiling with nothing to see over it.
    const [face0, , face1] = wallPoint(run, 0, 0, WALL_OUT), glazed = roofsOf(house).some((m) => m.roof.gableGlass?.includes(run.side) && m.carriers.some((v) => v.level === level) && Math.abs(edgeOf(m.walls, run.side) - (along === 'x' ? face1 : face0)) < 0.05);
    // The sheet stands on the wall's line, where those of its neighbors meet it and neither this storey's rooms nor those beside it reach.
    for (const { u0, u1, v0, v1 } of blocks(us, ys, (u, y) => !open(u, y, false) && !(y < foot + SLOT_SPACE && over(u)))) {
      const a = Math.max(u0, run.from), z = Math.min(u1, run.to);
      // The base of a wall lies a little behind its face. On a slope one sees much of it, and a box before it would keep all light away.
      b.occluder(...box(u0, u1, v0, v1, glazed ? WALL_IN - 0.03 : WALL_IN, house.land && v1 < level.floor + 0.01 ? WALL_OUT - 0.03 : WALL_OUT));
      if (z - a > 1e-3) shadeWithin(house, ...box(a, z, v0, v1), lengthwise(run.side) === 'x' ? 'z' : 'x', run.line);
    }
    for (const { u0, u1, v0, v1 } of blocks(us, ys, (u, y) => !open(u, y, true))) b.collider(...box(u0, u1, v0, v1));
    closeFoot(house, run, holes);
  }
  for (const level of house.levels) stepUp(house, level);
}
/** Heights over its floor: up to which a wall still stands where a home is shown opened, and of its bottom there, above sills and grass. */
const STUB = 0.34, BOTTOM = 0.06;
/** The hollow foot of an outside wall, closed along the bottom and right behind the rooms' face of it. In an opened home one looks down into it, and what turns its back shows as the solid inside of the wall. */
function closeFoot(house: House, run: WallRun, holes: readonly WallHole[]): void {
  const { b, levels } = house, { level, side } = run, foot = level.floor + BOTTOM, high = level.floor + STUB, inner = WALL_IN - 5e-3, outer = WALL_OUT - 0.02, brush = b.batch(SKY, SHEET), plain = { bake: false }, near = 3e-3;
  const [from, to] = ends(house, run, inner, -inner), [first, last] = ends(house, run, inner, outer), [start, size, ahead] = lengthwise(side) === 'x' ? ['x', 'w', 2] as const : ['z', 'd', 0] as const, edges = (by: number): number[] => holes.flatMap((h) => [h.at - h.w / 2 - by, h.at + h.w / 2 + by]);
  if (to - from > near) {
    const us = cuts([from, to, ...edges(near)], from, to), ys = cuts([foot, high, ...holes.map((h) => h.sill - near)], foot, high), plane = { facing: OPPOSITE[side], at: wallPoint(run, 0, 0, -inner)[ahead] };
    for (const { u0, u1, v0, v1 } of blocks(us, ys, (u, y) => !holes.some((h) => Math.abs(u - h.at) < h.w / 2 + near && y > h.sill - near && y < h.head))) face(b, brush, plane, { outline: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], holes: [] }, plain);
  }
  // It ends short of the rooms another storey has at this height, on the other side or around the corner.
  const beside = (u: number, v: number): boolean => { const [x, , z] = wallPoint(run, u, 0, v); return levels.some((l) => l !== level && l.floor < high && l.ceiling > level.floor - 0.5 && house.covers(l.id, x, z)); }, around = (u: number): boolean => beside(u, 0.15) && beside(u, -0.15);
  const left = around(first) ? run.from - inner : first, right = around(last) ? run.to + inner : last, us = cuts([left, right, ...edges(0), ...levels.flatMap((l) => (l === level ? [] : l.spec.footprint.flatMap((r) => [r[start], r[start] + r[size]])))], left, right);
  us.slice(1).forEach((z, i) => {
    // It passes under doors.
    const a = us[i]!, u = (a + z) / 2, y = holes.some((h) => Math.abs(u - h.at) < h.w / 2 && h.sill < foot + 0.02) ? level.floor - 0.02 : foot, p = wallPoint(run, a, y, -inner), q = wallPoint(run, z, y, beside(u, 0.15) ? inner : outer), x0 = Math.min(p[0], q[0]), z0 = Math.min(p[2], q[2]);
    b.quad(brush, [x0, y, z0], [Math.abs(q[0] - p[0]), 0, 0], [0, 0, Math.abs(q[2] - p[2])], plain);
  });
}
/** Where a volume of a storey stands higher than the one beside it, its wall goes on over the lower one's roof. That roof ends at the outer face, so the outer part of the wall is closed all around. */
function stepUp(house: House, level: HouseLevel): void {
  const { b } = house, all = volumes(level).map(({ volume, plan }) => ({ plan, top: wallTop(level, volume) }));
  for (const { plan: p, top } of all) for (const { plan: q, top: low } of all) {
    if (top - low < 0.05) continue;
    for (const axis of ['x', 'z'] as const) {
      const [near, size, start, length] = axis === 'x' ? ['z', 'd', 'x', 'w'] as const : ['x', 'w', 'z', 'd'] as const, ahead = Math.abs(p[near] + p[size] - q[near]) < 0.02, behind = Math.abs(q[near] + q[size] - p[near]) < 0.02;
      const u0 = Math.max(p[start], q[start]), u1 = Math.min(p[start] + p[length], q[start] + q[length]), line = ahead ? q[near] : p[near], sign = ahead ? 1 : -1, back = sign * 0.02, face = sign * (WALL_OUT - 0.012), lid = top - 0.012, wall = { axis, line }, over = axis === 'x' ? 'z' : 'x';
      if (!(ahead || behind) || u1 - u0 < 0.02) continue;
      // What is under the lower roof, or in a storey over it, belongs to the rooms.
      const foot = (u: number, v: number): number => { const [x, z] = axis === 'x' ? [u, line + v] : [line + v, u]; return house.levels.some((o) => o !== level && o.floor < top && o.top > low + 0.1 && house.covers(o.id, x, z)) ? Infinity : Math.max(low, ...roofsOf(house).filter((m) => !m.beam && m.plate < top - 0.05 && within(m.over, x, z)).map((m) => m.under(x, z) + 0.02)); };
      const steps = cuts([u0, ...Array.from({ length: Math.floor((u1 - u0) / 0.3) }, (_, i) => u0 + 0.3 * (i + 1)), u1], u0, u1);
      steps.slice(1).forEach((z, i) => {
        const a = steps[i]!, high = (v: number): number => Math.max(foot(a, v), foot(z, v));
        for (const v of [back, face]) if (lid - high(v) > 0.02) shadeWithin(house, ...across(wall, a, z, v - 0.01, v + 0.01, high(v), lid), over);
        const y = Math.max(high(back), high(face));
        if (top - y > 0.02) { b.occluder(...across(wall, a, z, sign > 0 ? -WALL_IN : -WALL_OUT, sign > 0 ? WALL_OUT : WALL_IN, y, top)); shadeWithin(house, ...across(wall, a, z, Math.min(back, face), Math.max(back, face), lid - 0.01, lid + 0.01), 'y'); }
      });
      for (const u of [u0, u1]) { const y = Math.max(foot(u, back), foot(u, face)); if (lid - y > 0.02) shadeWithin(house, ...across(wall, u - 0.01, u + 0.01, Math.min(back, face), Math.max(back, face), y, lid), axis); }
    }
  }
}
/** Where a wall ends above a place on it: volumes of one storey may stand in line and differ in height. */
const topAt = (run: WallRun, u: number): number => { const [x, , z] = wallPoint(run, Math.max(run.from + 0.005, Math.min(run.to - 0.005, u)), 0, -0.1); return wallTop(run.level, volumeAt(run.level, x, z)); };
/** Where something along a wall ends: `on` past the wall's own end where the home goes on around the corner, `out` past it where it does not. */
function ends(house: House, run: WallRun, on: number, out: number): [number, number] {
  const past = (u: number): number => { const [x, , z] = wallPoint(run, u, 0, 0.05); return house.covers(run.level.id, x, z) ? on : out; };
  return [run.from - past(run.from - 0.05), run.to + past(run.to + 0.05)];
}
