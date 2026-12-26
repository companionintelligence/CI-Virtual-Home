import type { Brush, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import type { HouseLevel, HouseRoom } from '../context';
import { WALL_IN, WALL_OUT } from '../metric';
import type { Opening } from '../types';
import { lengthwise, runAt, volumeAt, wallPoint, type WallHole, type WallRun } from '../walls';
import { DEEP, inFrame, type Fit } from './holes';
import { OPPOSITE, sidesOf, skinOf } from './inside';
import { part } from './joinery';
import type { Outside } from './outside';
import { GLASS } from './windows';

const BAR = 0.05, POST = 0.045, SEAL: Surface = { finish: 'rubber', color: '#1c1e1f' };

/** What is wrong with a window around a corner as it is written; null when it can be built. */
export function cornerTrouble({ opening: o, kind, run: { side } }: WallHole, boarded: boolean): string | null {
  const where = `the window around the corner at ${o!.at} on ${side}`;
  if (kind !== 'window' && kind !== 'glass') return `${where} is a ${kind}: only a window or a glass wall goes around a corner`;
  if (boarded) return `${where} is in a wall of boards, whose corners need a post: it takes render, brick, stone or concrete`;
  if (o!.head || o!.shutters || o!.box || o!.canopy || o!.blinds || o!.surround) return `${where} takes no arch, shutters, box, canopy, blind or surround`;
  return null;
}

/** The two holes of a window around a corner, each from its far end to the outside of the corner. */
export function aroundCorner(runs: readonly WallRun[], level: HouseLevel, o: Opening, airAt: (x: number, z: number) => HouseRoom | null, yardAt: (x: number, z: number) => Zone, problem: (message: string) => void): WallHole[] {
  const { side, w } = o.around!, where = `the window at ${o.at} on ${o.side} of ${level.id}`, run = runAt(runs, level, o.side, o.at, o.edgeZ), high = side === 'E' || side === 'S', outer = o.side === 'E' || o.side === 'S', end = run && (high ? run.to : run.from);
  const next = run && runs.find((r) => r.level === level && r.side === side && Math.abs(r.line - end!) < 0.01 && Math.abs((outer ? r.to : r.from) - run.line) < 0.01);
  if (!run || !next || lengthwise(side) === lengthwise(o.side)) { problem(`${where} goes around a corner to ${side}, and there is no outside corner at that end of its wall`); return []; }
  const sill = level.floor + (o.sill ?? (o.type === 'window' ? 0.9 : 0)), head = sill + (o.h ?? 1.4);
  return ([[run, high ? 1 : -1, o.w], [next, outer ? 1 : -1, w]] as const).map(([r, turns, wide]): WallHole => {
    const long = r.to - r.from - 0.3, corner = turns > 0 ? r.to : r.from, from = corner - turns * Math.min(wide, long), to = corner + turns * WALL_OUT, inside = wallPoint(r, (from + corner) / 2, 0, -0.3), yard = wallPoint(r, (from + corner) / 2, 0, 3);
    if (wide < 0.6 || wide > long + 0.01) problem(`${where} is ${wide} m wide on ${r.side}, where it has from 0.6 to ${long.toFixed(1)}`);
    return { kind: o.type, run: r, at: (from + to) / 2, w: Math.abs(to - from), room: airAt(inside[0], inside[2]), yard: yardAt(yard[0], yard[2]), sill, head, opening: o, entry: false, beyond: null, turns };
  });
}

/**
 * One of the two halves of a window that goes around a corner of the house without a post. Everything that runs along it, its lining, its sills and its frame, ends in a miter
 * at the corner, and there the two panes meet in a joint of silicone.
 */
export function cornerWindow(fit: Fit, outside: Outside): void {
  const { house, b, hole, w, h, out, mid, yard, zone, frame } = fit, { run, at, sill, room, turns } = hole, e = turns! * (run.side === 'S' || run.side === 'W' ? 1 : -1), far = -e * w / 2;
  const [x, , z] = wallPoint(run, at, 0, -0.1), volume = volumeAt(run.level, x, z), outer: Surface = volume ? outside.cladding({ level: run.level, volume }, run.side, run.line, at, sill + h * 0.6) : fit.board;
  const inner = room ? skinOf(house, room, OPPOSITE[run.side], run.line - (run.side === 'S' || run.side === 'E' ? 1 : -1) * WALL_IN) : fit.trim, lining = b.batch(zone, sidesOf(inner)), reveal = b.batch(yard, sidesOf(outer));
  /** Where a line at some depth meets that of the other half. */
  const corner = (depth: number): number => e * (w / 2 - WALL_OUT + depth);
  const face = (brush: Brush, points: Vec3[], bake = true): void => b.polygon(brush, e > 0 ? points : points.reverse(), { bake });
  /** Runs a section, listed as [depth, height] with its surface on the left as one comes to the corner of a right-hand end, from `from` to the corner. */
  const extrude = (brush: Brush, section: readonly Vec2[], from = far, bake = true): void => { for (let i = 0; i + 1 < section.length; i++) { const [p, q] = [section[i]!, section[i + 1]!]; face(brush, [[from, p[1], p[0]], [corner(p[0]), p[1], p[0]], [corner(q[0]), q[1], q[0]], [from, q[1], q[0]]], bake); } };
  const front = mid + DEEP, back = mid - DEEP;
  inFrame(fit, () => {
    // The sides of the hole at its far end, and the wall over it.
    face(reveal, [[far, 0, out], [far, 0, front], [far, h, front], [far, h, out]]); face(lining, [[far, 0, back], [far, 0, -WALL_IN], [far, h, -WALL_IN], [far, h, back]]);
    extrude(reveal, [[front, h], [out, h]]); extrude(lining, [[-WALL_IN, h], [back, h]]);
    // Sills: folded metal outside, a board within.
    const metal = b.batch(yard, { finish: 'paintedWood', color: frame.color! }), nose = out + 0.032, board = b.batch(zone, { finish: 'honedStone', color: '#d9d5cc' }), lip = -WALL_IN - 0.018, ear = far - e * 0.012;
    extrude(metal, [[out, 0.004], [front, 0.022]]); extrude(metal, [[out, -0.012], [nose, -0.012], [nose, 0.001], [out, 0.004]], ear);
    face(metal, [[ear, -0.012, nose], [ear, 0.001, nose], [ear, 0.004, out], [ear, -0.012, out]]);
    extrude(board, [[back + 0.01, 0.004], [lip, 0.004], [lip, -0.018], [-WALL_IN, -0.018]]);
    face(board, [[far, 0.004, lip], [far, -0.018, lip], [far, -0.018, -WALL_IN], [far, 0.004, -WALL_IN]]);
    // The frame: rails that run around the corner, a stile at the far end, posts where the panes would be too wide.
    const wood = [b.batch(yard, frame), b.batch(zone, frame)] as const, deep = DEEP - 0.012, start = far + e * BAR, long = Math.abs(corner(mid) - start), panes = Math.max(1, Math.round(long / 1.9));
    extrude(wood[0], [[front, 0], [front, BAR], [mid, BAR]], far, false); extrude(wood[1], [[mid, BAR], [back, BAR], [back, 0]], far, false);
    extrude(wood[0], [[mid, h - BAR], [front, h - BAR], [front, h]], far, false); extrude(wood[1], [[back, h], [back, h - BAR], [mid, h - BAR]], far, false);
    const upright = (p: number, q: number, d: number): void => { const [x0, x1] = [Math.min(p, q), Math.max(p, q)]; part(b, wood[0], [x0, BAR, mid], [x1, h - BAR, mid + d], { skip: ['N', 'T', 'B'], upright: true, bevel: 0.002 }); part(b, wood[1], [x0, BAR, mid - d], [x1, h - BAR, mid], { skip: ['S', 'T', 'B'], upright: true, bevel: 0.002 }); };
    upright(far, start, DEEP);
    for (let k = 1; k < panes; k++) { const c = start + e * long * k / panes; upright(c - POST / 2, c + POST / 2, deep); }
    face(b.batch(yard, GLASS, 'glass', false), [[start, BAR, mid], [corner(mid), BAR, mid], [corner(mid), h - BAR, mid], [start, h - BAR, mid]], false);
    if (e > 0) for (const [side, skip] of [[yard, ['N', 'W']], [zone, ['S', 'E']]] as const) { const c = corner(mid), s = 0.007; part(b, b.batch(side, SEAL), [c - s, BAR, mid - s], [c + s, h - BAR, mid + s], { skip: ['T', 'B', ...skip], upright: true }); }
  });
}
