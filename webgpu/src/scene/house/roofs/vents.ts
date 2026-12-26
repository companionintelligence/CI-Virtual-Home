import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { SKY, type House } from '../context';
import { WALL_OUT } from '../metric';
import { wallPoint } from '../walls';
import { boundsOf, edgeOf, roofTopAt, top, within, type RoofFace, type RoofModel } from './model';
import { metalOf, outwardOf, type Kit } from './parts';
import { at, holds } from './polygon';

const TURN = { S: 0, E: 90, N: 180, W: 270 } as const;

/** What a roof carries where it is out of sight from the street: the soil pipe and vents of a pitched one, and what a flat one needs, from outlets to the unit that airs a large floor. */
export function buildVents(kit: Kit): void {
  const { house, models, b } = kit, home = house.spec.lot, street = home.street === 'none' ? house.spec.entry.side : home.street ?? house.spec.entry.side;
  const sloped = models.filter((m) => m.roof.vents !== false && !m.beam && !m.roof.planted && m.finish !== 'thatch' && ['gable', 'hip', 'shed'].includes(m.type) && m.carriers.length > 0).flatMap((m) => m.faces.map((f) => ({ m, f, size: areaOf(f) * (f.side === street ? 0.2 : 1) }))).filter((p) => p.size > 12).sort((p, q) => q.size - p.size)[0];
  b.small = true;
  if (sloped) onSlope(kit, sloped.m, sloped.f);
  for (const m of models) { const size = m.type === 'flat' && !m.lidded && !m.roof.planted && !m.roof.bare && m.carriers.length > 0 ? areaOf(m.faces[0]!) : 0; if (size > 12 && !walkedOn(house, m)) onFlat(kit, m, street, size); }
  b.small = false;
}
/** Whether a door opens onto a flat roof. */
const walkedOn = (house: House, m: RoofModel): boolean => house.holes.some((h) => { const [x, , z] = wallPoint(h.run, h.at, 0, WALL_OUT + 0.3), y = m.top(x, z); return (h.kind === 'door' || h.kind === 'slider') && within(m.over, x, z) && Math.abs(h.sill - y) < 0.4; });
const areaOf = (f: RoofFace): number => f.region.shapes.reduce((sum, s) => sum + Math.abs(ring(s.outline)) - s.holes.reduce((all, h) => all + Math.abs(ring(h)), 0), 0);
const ring = (r: readonly Vec2[]): number => r.reduce((sum, p, i) => { const q = r[(i + 1) % r.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

/** Whether a roof lies open to the sky around a point, `room` metres to every side. */
function free(house: House, m: RoofModel, f: RoofFace, x: number, z: number, room: number): boolean {
  const stack = m.placed.stack, near = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, k]): Vec2 => [x + i! * room, z + k! * room]);
  if (stack && Math.abs(stack.x - x) < stack.w / 2 + room + 0.3 && Math.abs(stack.z - z) < stack.d / 2 + room + 0.3) return false;
  if (m.placed.panels?.some((p) => x > p.x0 - room && x < p.x1 + room && z > p.z0 - room && z < p.z1 + room)) return false;
  if ((house.spec.features ?? []).some((o) => 'rect' in o && o.rect && Math.abs(house.level(o.level).floor - m.plate) < 0.5 && near.some(([px, pz]) => within(boundsOf(o.rect!), px, pz)))) return false;
  return near.every(([px, pz]) => holds(f.region, px, pz)) && Math.abs((roofTopAt(house, x, z) ?? 0) - m.top(x, z)) < 0.05;
}

/** A pipe through a roof with a collar of sheet metal around it. */
function pipe(b: MeshBuilder, metal: Brush, dark: Brush, [x, y, z]: Vec3, r: number, tall: number, tan = 0): void {
  b.cylinder(metal, [x, y - 0.1, z], [x, y + tall, z], r, { segments: 10, bevel: 0.002 });
  b.cylinder(dark, [x, y + tall - 0.004, z], [x, y + tall + 0.001, z], r * 0.82, { segments: 10, bevel: 0 });
  b.lathe(metal, [x, y, z], [[r + 0.075, -0.012 - tan * 0.06], [r + 0.03, 0.05], [r + 0.006, 0.085], [r, 0.087]], 10);
}

function onSlope({ b, house }: Kit, m: RoofModel, f: RoofFace): void {
  const s = f.side!, along = s === 'N' || s === 'S', across = along ? 0 : 1, points = f.whole.points, us = points.map((p) => p[across]), height = top(m, f), [ox, oz] = outwardOf(s), random = house.random(`vents ${m.index}`);
  const low = edgeOf(m.over, s), tops = points.map((p) => Math.abs(p[1 - across]! - low)), run = Math.max(...tops), u0 = Math.min(...us), u1 = Math.max(...us), spot = (u: number, d: number): Vec2 => { const v = low - (along ? oz : ox) * d; return along ? [u, v] : [v, u]; };
  const metal = b.batch(SKY, metalOf(m)), dark = b.batch(SKY, { finish: 'paint', color: '#17181a' }), taken: Vec2[] = [];
  const find = (share: number, below: number, room: number): Vec2 | null => {
    for (let k = 0; k < 24; k++) { const u = u0 + (u1 - u0) * ((share + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.04 + 1) % 1), p = spot(u, run - below); if (free(house, m, f, ...p, room) && taken.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 1.2)) { taken.push(p); return p; } }
    return null;
  };
  const soil = find(0.24 + random() * 0.12, Math.min(1.5, run * 0.4), 0.3);
  if (soil) pipe(b, metal, dark, [soil[0], at(height, ...soil), soil[1]], 0.045, 0.36, f.tan);
  if (m.finish !== 'shingle' && m.finish !== 'shake' && m.finish !== 'slate') return;
  // Low hoods close under the ridge let the warm air of the attic out.
  const lean = Math.atan(f.tan) * 180 / Math.PI, n = Math.max(1, Math.min(3, Math.round((u1 - u0) / 5)));
  for (let i = 0; i < n; i++) {
    const p = find((i + 0.62) / n, Math.min(0.75, run * 0.25), 0.32);
    if (p) b.place([p[0], at(height, ...p), p[1]], TURN[s], () => {
      b.box(metal, [-0.24, 0, -0.26], [0.24, 0.006, 0.24], { skip: ['B'], occlude: false, bake: false });
      b.box(metal, [-0.17, 0.03, -0.17], [0.17, 0.11, 0.19], { bevel: 0.012, occlude: false, bake: false });
      b.box(dark, [-0.15, 0.004, -0.15], [0.15, 0.032, 0.16], { skip: ['T', 'B'], occlude: false, bake: false });
    }, { pitch: lean });
  }
}

/** Below this a flat roof carries no more than an outlet and a pipe; from LARGE on a unit for the whole floor below. */
const SMALL = 40, LARGE = 95;
function onFlat({ b, house }: Kit, m: RoofModel, street: 'N' | 'E' | 'S' | 'W', size: number): void {
  const f = m.faces[0]!, y = top(m, f).c, random = house.random(`flat roof ${m.index}`), [ox, oz] = outwardOf(street), { x0, x1, z0, z1 } = m.over, taken: { p: Vec2; r: number }[] = [];
  const clear = (p: Vec2, room: number, apart: number): boolean => free(house, m, f, ...p, room + 0.35) && taken.every((o) => Math.hypot(o.p[0] - p[0], o.p[1] - p[1]) > o.r + room + apart);
  const find = (room: number, edge: number): Vec2 | null => {
    let best: Vec2 | null = null, score = -Infinity;
    for (let k = 0; k < 60; k++) {
      const p: Vec2 = [x0 + edge + (x1 - x0 - 2 * edge) * random(), z0 + edge + (z1 - z0 - 2 * edge) * random()], far = -(p[0] * ox + p[1] * oz) + random() * 2.5;
      if (far > score && clear(p, room, 0.7)) { best = p; score = far; }
    }
    if (best) taken.push({ p: best, r: room });
    return best;
  };
  const zinc = b.batch(SKY, { finish: 'aluminium', color: '#a9adad' }), dark = b.batch(SKY, { finish: 'paint', color: '#1b1c1e' }), curb = b.batch(SKY, metalOf(m)), along = x1 - x0 > z1 - z0, turn = along ? 0 : 90;
  const big = size > LARGE, unit = size > SMALL ? find(big ? 1.45 : 0.6, big ? 1.9 : 1) : null, hatch = size > SMALL ? find(0.6, 1) : null, hood = size > SMALL ? find(0.2, 0.8) : null, pipes = Array.from({ length: size > SMALL ? 2 : 1 }, () => find(0.1, 0.7));
  if (unit) b.place([unit[0], y, unit[1]], turn, () => { if (big) rooftopUnit(b, zinc, dark, curb); else condenser(b, zinc, dark, curb); });
  if (hatch) b.place([hatch[0], y, hatch[1]], random() < 0.5 ? 0 : 90, () => {
    // An insulated lid with turned-down edges on a curb that the roofing runs up.
    b.box(curb, [-0.5, 0, -0.42], [0.5, 0.05, 0.42], { skip: ['B'], bevel: 0.02, occlude: false });
    b.box(curb, [-0.44, 0, -0.36], [0.44, 0.27, 0.36], { skip: ['B', 'T'] });
    b.box(zinc, [-0.485, 0.25, -0.405], [0.485, 0.335, 0.405], { bevel: 0.012, occlude: false });
    for (const u of [-0.28, 0.28]) b.box(zinc, [u - 0.045, 0.26, -0.43], [u + 0.045, 0.3, -0.4], { bevel: 0.004, occlude: false, bake: false });
    b.tube(dark, [[-0.09, 0.2, 0.362], [-0.09, 0.2, 0.42], [0.09, 0.2, 0.42], [0.09, 0.2, 0.362]], 0.007, { segments: 5, caps: false });
  });
  if (hood) {
    const [x, z] = hood;
    b.lathe(curb, [x, y, z], [[0.24, 0], [0.13, 0.05], [0.115, 0.06], [0.115, 0.3]], 16);
    b.lathe(dark, [x, y + 0.3, z], [[0.1, 0], [0.1, 0.06]], 12);
    b.lathe(zinc, [x, y + 0.33, z], [[0.1, 0], [0.2, -0.05], [0.215, -0.045], [0.215, -0.03], [0.17, 0.045], [0.09, 0.085], [0, 0.095]], 16);
  }
  for (const p of pipes) if (p) pipe(b, zinc, dark, [p[0], y, p[1]], 0.05, 0.3 + random() * 0.12);
  // Rain runs off through a strainer near an edge at either end.
  const ends = along ? [[x0, 1, 0], [x1, -1, 0]] as const : [[z0, 0, 1], [z1, 0, -1]] as const;
  for (const [i, [end, dx, dz]] of (size > SMALL ? ends : ends.slice(0, 1)).entries()) for (let k = 0; k < 12; k++) {
    const share = (0.3 + i * 0.36 + k * 0.083) % 1, p: Vec2 = [dx ? end + dx * 0.85 : x0 + (x1 - x0) * share, dz ? end + dz * 0.85 : z0 + (z1 - z0) * share];
    if (!clear(p, 0.15, 0.2)) continue;
    taken.push({ p, r: 0.15 });
    b.lathe(curb, [p[0], y, p[1]], [[0.24, 0.001], [0.2, 0.012], [0.12, 0.014]], 12);
    b.lathe(dark, [p[0], y, p[1]], [[0.125, 0.012], [0.12, 0.05], [0.075, 0.095], [0, 0.105]], 10);
    break;
  }
  if (hatch && unit) walkway(b, [hatch, unit], y, (p) => clear(p, 0, -0.06), random);
}

/** Concrete slabs laid from one place to another, round one corner. Where something stands in the way there is none. */
function walkway(b: MeshBuilder, [from, to]: readonly [Vec2, Vec2], y: number, clear: (p: Vec2) => boolean, random: () => number): void {
  const stone = b.batch(SKY, { finish: 'concrete', color: '#aeaaa0' }), STEP = 0.52, half = 0.25, corner: Vec2 = [to[0], from[1]], seen: Vec2[] = [];
  for (const [p, q] of [[from, corner], [corner, to]] as const) {
    const long = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor(long / STEP);
    for (let i = 0; i <= n; i++) {
      const c: Vec2 = [p[0] + (q[0] - p[0]) * i * STEP / (long || 1), p[1] + (q[1] - p[1]) * i * STEP / (long || 1)];
      if (!clear(c) || seen.some((o) => Math.abs(o[0] - c[0]) < STEP - 0.03 && Math.abs(o[1] - c[1]) < STEP - 0.03)) continue;
      seen.push(c);
      b.place([c[0], y + 0.004, c[1]], (random() - 0.5) * 2, () => b.box(stone, [-half, 0, -half], [half, 0.045 + random() * 0.006, half], { skip: ['B'], occlude: false }));
    }
  }
}

/** A fan under a guard of bars, facing up. */
function fan(b: MeshBuilder, metal: Brush, dark: Brush, center: Vec3, r: number): void {
  b.lathe(metal, center, [[r + 0.035, 0], [r + 0.03, 0.05], [r, 0.055], [r, 0.012]], 16);
  b.lathe(dark, center, [[r, 0.012], [0, 0.012]], 16);
  b.lathe(metal, [center[0], center[1] + 0.034, center[2]], [[r * 0.24, 0], [0, 0.012]], 10);
  for (let i = 0; i < 3; i++) b.place([center[0], center[1] + 0.05, center[2]], i * 60, () => { b.box(metal, [-r, -0.004, -0.008], [r, 0.004, 0.008], { skip: ['B', 'E', 'W'], occlude: false, bake: false }); });
}
/** Air for the whole floor below: a housing on a curb with louvers, two fans, a hood over its intake and a duct that turns down through the roof. */
function rooftopUnit(b: MeshBuilder, metal: Brush, dark: Brush, curb: Brush): void {
  b.box(curb, [-0.88, 0, -0.5], [0.88, 0.2, 0.5], { skip: ['B', 'T'] });
  b.box(metal, [-0.97, 0.2, -0.58], [0.97, 1.16, 0.58], { bevel: 0.014 });
  for (const s of [1, -1] as const) {
    b.box(dark, [-0.86, 0.34, s > 0 ? 0.58 : -0.583], [-0.02, 1.02, s > 0 ? 0.583 : -0.58], { skip: [s > 0 ? 'N' : 'S'], occlude: false, bake: false });
    for (let i = 0; i < 7; i++) b.box(metal, [-0.86, 0.36 + i * 0.095, s > 0 ? 0.582 : -0.605], [-0.02, 0.412 + i * 0.095, s > 0 ? 0.605 : -0.582], { skip: ['E', 'W', s > 0 ? 'N' : 'S'], occlude: false, bake: false });
    b.box(metal, [0.08, 0.3, s > 0 ? 0.58 : -0.59], [0.86, 1.06, s > 0 ? 0.59 : -0.58], { skip: [s > 0 ? 'N' : 'S'], occlude: false, bake: false });
    b.box(dark, [0.12, 0.64, s > 0 ? 0.59 : -0.604], [0.15, 0.74, s > 0 ? 0.604 : -0.59], { skip: [s > 0 ? 'N' : 'S'], occlude: false, bake: false });
  }
  for (const x of [-0.46, 0.46]) fan(b, metal, dark, [x, 1.16, 0], 0.36);
  b.mesh(metal, [[-0.97, 1.02, -0.4], [-0.97, 1.02, 0.4], [-1.3, 0.72, 0.4], [-1.3, 0.72, -0.4], [-0.97, 0.52, 0.4], [-0.97, 0.52, -0.4], [-1.3, 0.6, 0.4], [-1.3, 0.6, -0.4]], [[0, 3, 2], [0, 2, 1], [1, 2, 6], [1, 6, 4], [0, 5, 7], [0, 7, 3], [3, 7, 6], [3, 6, 2]], 20);
  b.box(metal, [0.97, 0.42, -0.27], [1.5, 0.94, 0.27], { skip: ['W'], occlude: false }); b.box(metal, [0.98, 0.02, -0.27], [1.5, 0.42, 0.27], { skip: ['B', 'T'], occlude: false });
  for (const x of [1.0, 1.24]) b.box(metal, [x, 0.4, -0.29], [x + 0.03, 0.96, 0.29], { occlude: false, bake: false });
  b.box(curb, [0.93, 0, -0.33], [1.56, 0.12, 0.33], { skip: ['B'], bevel: 0.015, occlude: false });
}
/** The outdoor half of an air conditioner on two sleepers. */
function condenser(b: MeshBuilder, metal: Brush, dark: Brush, curb: Brush): void {
  for (const x of [-0.31, 0.31]) b.box(curb, [x - 0.05, 0, -0.3], [x + 0.05, 0.09, 0.3], { skip: ['B'], bevel: 0.006, occlude: false });
  b.box(metal, [-0.45, 0.1, -0.17], [0.45, 0.86, 0.17], { bevel: 0.016 });
  b.along([-0.12, 0.49, 0.17], [-0.12, 0.49, 0.3], () => fan(b, metal, dark, [0, 0, 0], 0.27));
  b.box(metal, [0.24, 0.2, 0.17], [0.4, 0.76, 0.178], { skip: ['N'], occlude: false, bake: false });
  b.tube(dark, [[0.45, 0.3, -0.05], [0.56, 0.3, -0.05], [0.56, 0.02, -0.05], [0.56, 0.02, -0.7]], 0.016, { segments: 5 });
}
