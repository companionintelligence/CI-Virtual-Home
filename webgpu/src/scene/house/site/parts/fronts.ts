import type { Brush, MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../../geometry/MeshBuilder';
import type { Area, CornerEntrance, SteppedLane } from '../../parts';
import { lidsOver } from '../../features/overhead';
import { WALL_OUT } from '../../metric';
import { blend, lightnessOf } from '../../surfaces';
import type { Entry, Garden } from '../garden';
import { facing } from '../raised';
import { area as sizeOf, cornersOf, coverWithRects, difference, gap, grownRect, mix, overlapping, slab, toward, turned, wound, type Outline } from '../shapes';
import { alongLine, framed, isWood, LOOSE, mixed } from './kit';
import { rectsOf } from './walks';

/** Takes ground away that a part digs up: the land drops to `y` there, and nobody walks over the hole. */
export function dig(g: Garden, outline: Outline, y: number): void {
  const { house } = g, hole = wound(outline);
  house.cuts.push({ outline: hole, y, bank: 0 });
  const flat = house.walkable.filter((w) => Math.abs(w.y - g.grade) < 0.02 && !('stair' in w));
  for (const w of flat) {
    const { x, z, w: wide, d } = w.rect, plot: Outline = [[x, z], [x + wide, z], [x + wide, z + d], [x, z + d]], left = difference(plot, [hole]);
    if (left.length === 1 && left[0]!.holes.length === 0 && Math.abs(Math.abs(sizeOf(left[0]!.outline)) - wide * d) < 1e-3) continue;
    house.walkable.splice(house.walkable.indexOf(w), 1, ...left.flatMap((region) => coverWithRects(region, 0.25)).filter((r) => r.w > 0.02 && r.d > 0.02).map((rect) => ({ ...w, rect })));
  }
}

const IRON: Surface = { finish: 'blackMetal', color: '#1f2426' };
/** Railings of wrought iron between two points of one height or a slope: square bars with points through a flat rail, and stouter ones that end in an urn. */
export function ironRail(b: MeshBuilder, zone: Zone, color: string, from: Vec3, to: Vec3, { tall = 1.05, ends = [true, true] }: { tall?: number; ends?: readonly [boolean, boolean] } = {}): void {
  const iron = b.batch(zone, lightnessOf(color) > 0.5 ? { finish: 'gloss', color } : { finish: 'blackMetal', color }), dx = to[0] - from[0], dz = to[2] - from[2], run = Math.hypot(dx, dz), rise = to[1] - from[1];
  if (run < 0.05) return;
  b.place(from, Math.atan2(-dz, dx) * 180 / Math.PI, () => {
    const y = (x: number): number => rise * x / run, stout = Math.max(1, Math.round(run / 1.9)), n = Math.max(2, Math.round(run / 0.115));
    for (const v of [0.1, tall - 0.14]) b.sweep(iron, [[-0.019, 0], [-0.019, 0.012], [0.019, 0.012], [0.019, 0]], [[0, y(0) + v, 0], [run, y(run) + v, 0]]);
    for (let k = 1; k < n; k++) {
      const x = run * k / n;
      if (Math.abs(x * stout / run - Math.round(x * stout / run)) * run / stout < 0.045) continue;
      b.box(iron, [x - 0.008, y(x), -0.008], [x + 0.008, y(x) + tall - 0.03, 0.008], { ...LOOSE, skip: ['B', 'T'] });
      b.lathe(iron, [x, y(x) + tall - 0.031, 0], [[0.008, 0], [0.019, 0.022], [0.012, 0.05], [0, 0.1]], 6, 20);
    }
    for (let k = ends[0] ? 0 : 1; k <= (ends[1] ? stout : stout - 1); k++) {
      const x = run * k / stout, v = y(x);
      b.box(iron, [x - 0.017, v, -0.017], [x + 0.017, v + tall - 0.02, 0.017], { ...LOOSE, skip: ['B', 'T'], bevel: 0.002 });
      b.lathe(iron, [x, v + tall - 0.021, 0], [[0.017, 0], [0.032, 0.012], [0.018, 0.03], [0.03, 0.06], [0.034, 0.085], [0.016, 0.115], [0.013, 0.13], [0, 0.155]], b.segments(12, 8), 26);
    }
  });
  const parts = rise === 0 ? 1 : Math.ceil(run / 0.6);
  for (let k = 0; k < parts; k++) { const p = [0, 1, 2].map((c) => mix(from[c]!, to[c]!, k / parts)), q = [0, 1, 2].map((c) => mix(from[c]!, to[c]!, (k + 1) / parts)); b.collider([Math.min(p[0]!, q[0]!) - 0.03, Math.min(p[1]!, q[1]!), Math.min(p[2]!, q[2]!) - 0.03], [Math.max(p[0]!, q[0]!) + 0.03, Math.max(p[1]!, q[1]!) + tall, Math.max(p[2]!, q[2]!) + 0.03]); }
}

export function buildArea(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, w, d = 1.6, deep = 2.6, bridge, steps = 'right', stair = 0.9, material = 'render', color = '#e6e2d6', rail = '#1f2426', tall = 1.05 } = item as unknown as Area, y = g.grade, half = w / 2, zone = house.yardAt(at[0], at[1]);
  const n = Math.max(2, Math.round(deep / 0.185)), going = 0.245, landing = 0.85, long = landing + (n - 1) * going, side = steps === 'left' ? -1 : 1;
  if (deep < 0.9) { g.problem(`area ${i} is only ${deep} m deep: a window well needs no part`); return; }
  if (d < (steps === 'none' ? 0.8 : stair + 0.55)) { g.problem(`area ${i} is too narrow for ${steps === 'none' ? 'light' : 'its steps'}: ${d} m`); return; }
  const free = bridge ? half - side * bridge.at - bridge.w / 2 : w;
  if (steps !== 'none' && long + 0.6 > free) { g.problem(`the steps of area ${i} need ${(long + 0.6).toFixed(1)} m along the wall and have ${free.toFixed(1)}`); return; }
  const local = (x: number, z: number): Vec2 => { const [u, v] = turned([[x, z]], rot)[0]!; return [at[0] + u, at[1] + v]; }, plot = (x0: number, x1: number, z0: number, z1: number): Outline => wound([local(x0, z0), local(x1, z0), local(x1, z1), local(x0, z1)]);
  const wall = b.batch(zone, material === 'render' ? { finish: 'paintedBrick', color } : facing(material, color)), kerb = mixed(b, zone, { finish: 'honedStone', color: '#c9c3b4' }, g.random(i, 'kerb'), 0.05), flags = b.batch(zone, { finish: 'flagstone', color: '#a9a498' }), stone = mixed(b, zone, { finish: 'honedStone', color: '#bdb7a8' }, g.random(i, 'steps'), 0.05), iron = b.batch(zone, IRON);
  const T = 0.3, CURB = 0.13, bx: Vec2 = bridge ? [bridge.at - bridge.w / 2, bridge.at + bridge.w / 2] : [0, 0], stairs = steps === 'none' ? null : { x: side * half, z0: d - stair, z1: d };
  dig(g, plot(-half, half, 0, d), y - deep - 0.12);
  // The cellar behind it is dug too, or the lawn would run on through its rooms.
  for (const level of house.levels) if (level.floor < y - 1 && !house.spec.lot.land) for (const r of level.spec.footprint) dig(g, cornersOf(grownRect(r, WALL_OUT - 0.03)), level.floor - 0.3);
  b.place([at[0], y, at[1]], rot, () => {
    // Walls on three sides; the fourth is the house's own.
    b.box(wall, [-half - T, -deep - 0.12, d], [half + T, 0, d + T], { skip: ['B', 'T', 'E', 'W', 'S'] });
    for (const s of [-1, 1]) b.box(wall, [s < 0 ? -half - T : half, -deep - 0.12, 0], [s < 0 ? -half : half + T, 0, d], { skip: ['B', 'T', 'N', 'S', s < 0 ? 'W' : 'E'] });
    b.quad(flags, [-half, -deep, d], [w, 0, 0], [0, 0, -d]);
    // The rain runs to a gully in the corner away from the steps.
    b.box(iron, [-side * (half - 0.32) - 0.13, -deep, 0.22], [-side * (half - 0.32) + 0.13, -deep + 0.006, 0.48], { ...LOOSE, skip: ['B'], bevel: 0.002 });
    const dark = b.batch(zone, { finish: 'rubber', color: '#0f0f0e' });
    for (let k = 0; k < 5; k++) b.box(dark, [-side * (half - 0.32) - 0.105 + k * 0.045, -deep + 0.0062, 0.25], [-side * (half - 0.32) - 0.08 + k * 0.045, -deep + 0.0075, 0.45], { ...LOOSE, skip: ['B'] });
    // A kerb of long stones that the railings are leaded into.
    const curb = (x0: number, z0: number, x1: number, z1: number): void => {
      const l = Math.hypot(x1 - x0, z1 - z0), m = Math.max(1, Math.round(l / 1.1)), across = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      for (let k = 0; k < m; k++) { const p = [mix(x0, x1, k / m), mix(z0, z1, k / m)] as const, q = [mix(x0, x1, (k + 1) / m), mix(z0, z1, (k + 1) / m)] as const, h = 0.1, e = 0.002; b.box(kerb(), across ? [Math.min(p[0], q[0]) + e, -0.16, z0 - h] : [x0 - h, -0.16, Math.min(p[1], q[1]) + e], across ? [Math.max(p[0], q[0]) - e, CURB, z0 + h] : [x0 + h, CURB, Math.max(p[1], q[1]) - e], { bevel: 0.012, occlude: false }); }
    };
    const guard = (x0: number, z0: number, x1: number, z1: number, ends: readonly [boolean, boolean] = [true, true]): void => { if (Math.hypot(x1 - x0, z1 - z0) < 0.12) return; curb(x0, z0, x1, z1); ironRail(b, zone, rail, [x0, CURB - 0.01, z0], [x1, CURB - 0.01, z1], { tall: tall - CURB, ends }); };
    const E = 0.1, Z = d + E, gate: Vec2 | null = stairs && (side > 0 ? [half - landing, half - 0.02] : [-half + 0.02, -half + landing]);
    // Along the pavement, open at the head of the steps and before the door.
    const gaps = [...(gate ? [gate] : []), ...(bridge ? [bx] : [])].sort((p, q) => p[0] - q[0]);
    let x = -half - E;
    for (const [from, to] of [...gaps, [half + E, half + E] as Vec2]) { if (from - x > 0.12) guard(x, Z, from, Z, [true, true]); x = to; }
    for (const s of [-1, 1]) guard(s * (half + E), 0.03, s * (half + E), Z, [true, false]);
    if (bridge) {
      // The way to the door: a slab on a small vault, with coal behind the door in its side.
      const pier = b.batch(zone, material === 'render' ? { finish: 'paintedBrick', color } : facing(material, color)), slab_ = b.batch(zone, { finish: 'honedStone', color: '#c4beb0' });
      b.box(pier, [bx[0], -deep, 0], [bx[1], -0.14, d], { skip: ['T', 'B', 'N', 'S'] });
      b.box(slab_, [bx[0] - 0.03, -0.14, 0], [bx[1] + 0.03, 0.02, d + 0.12], { bevel: 0.01, skip: ['N'], occlude: false });
      b.occluder([bx[0], -deep, 0], [bx[1], 0, d]); b.collider([bx[0], -deep, 0], [bx[1], -0.15, d]);
      const door = b.batch(zone, { finish: 'paintedWood', color: rail }), s = -side, face = s > 0 ? bx[1] : bx[0];
      if (d > 1.1) b.place([face, -deep, d / 2], s * 90, () => { b.box(kerb(), [-0.48, 1.86, -0.02], [0.48, 2.02, 0.03], { ...LOOSE, skip: ['N'], bevel: 0.006 }); b.box(door, [-0.38, 0.03, -0.02], [0.38, 1.86, 0.02], { ...LOOSE, skip: ['N'], bevel: 0.004 }); for (let k = 1; k < 6; k++) b.box(dark, [-0.38 + 0.127 * k - 0.003, 0.05, 0.0195], [-0.38 + 0.127 * k + 0.003, 1.84, 0.0208], { ...LOOSE, skip: ['N'] }); b.cylinder(iron, [0.29, 0.95, 0.02], [0.29, 0.95, 0.07], 0.018, { segments: 10 }); });
      for (const [e, v] of [[bx[0] - 0.07, -1], [bx[1] + 0.07, 1]] as const) if (Math.abs(v * half - e) > 0.25) guard(e, 0.25, e, Z, [true, false]);
    }
    if (stairs) {
      // Stone steps built into the wall under the pavement, on brick; the iron rail stands on their open side.
      const z0 = stairs.z0, X = (u: number): number => side * (half - u);
      const block = (u0: number, u1: number, v: number, brush: Brush): void => { const p = Math.min(X(u0), X(u1)), q = Math.max(X(u0), X(u1)); b.box(wall, [p, -deep, z0], [q, v - 0.06, d], { ...LOOSE, skip: ['T', 'B', 'S'] }); b.box(brush, [p - (side > 0 ? 0.025 : 0), v - 0.06, z0 - 0.02], [q + (side > 0 ? 0 : 0.025), v, d], { ...LOOSE, bevel: 0.008 }); };
      block(0, landing, 0.02, stone());
      for (let k = 1; k < n; k++) block(landing + (k - 1) * going, landing + k * going, -deep * k / n, stone());
      b.occluder([Math.min(X(0), X(long * 0.6)), -deep, z0], [Math.max(X(0), X(long * 0.6)), -deep * 0.55, d]);
      const top: Vec3 = [X(landing + 0.02), -0.0, z0 + 0.03], foot: Vec3 = [X(long - going * 0.5), -deep * (n - 1) / n, z0 + 0.03];
      ironRail(b, zone, rail, [X(0.02), 0.02, z0 + 0.03], [X(landing - 0.02), 0.02, z0 + 0.03], { tall: 1, ends: [true, false] }); ironRail(b, zone, rail, top, foot, { tall: 0.98 });
      for (let k = 0; k < 4; k++) { const u0 = long * k / 4; b.collider([Math.min(X(u0), X(u0 + long / 4)), -deep, z0], [Math.max(X(u0), X(u0 + long / 4)), Math.min(0, -deep * Math.max(0, (u0 + long / 4 - landing) / going) / n) - 0.25, z0 + 0.02]); }
      if (gate) b.place([side > 0 ? gate[1] : gate[0], CURB - 0.1, Z], side > 0 ? 100 : 80, () => ironRail(b, zone, rail, [0.02, 0, 0], [landing - 0.12, 0, 0], { tall: tall - 0.05 }));
    }
  });
  const tread = (x0: number, x1: number, z0: number, z1: number, v: number): void => { for (const rect of rectsOf(plot(x0, x1, z0, z1))) house.walkable.push({ rect, y: v }); };
  tread(-half, half, 0, d, y - deep);
  if (bridge) tread(bx[0], bx[1], 0, d + 0.12, y + 0.02);
  if (stairs) for (let k = 0; k < n; k++) { const u0 = k ? landing + (k - 1) * going : 0, u1 = landing + k * going, p = side * (half - u0), q = side * (half - u1); tread(Math.min(p, q), Math.max(p, q), stairs.z0, d, k ? y - deep * k / n : y + 0.02); }
  g.take('object', plot(-half - T, half + T, 0, d + 0.22), i);
}

export function buildSteppedLane(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { from, to, drop = 2.8, w = 2.4, rail = 'middle', railColor = '#24292b', lamps = 9, walls = 'both', wallColor = '#9b9d98', color = '#a8a59b' } = item as unknown as SteppedLane, long = gap(from, to), mid = toward(from, to, 0.5), zone = house.yardAt(mid[0], mid[1]), y = item.y === undefined ? g.standAt(from[0], from[1]) : g.up(item.y), half = w / 2, turn = alongLine(from, to), random = g.random(i, 'lane');
  const n = Math.round(drop / 0.155), going = 0.34, flights = Math.max(1, Math.ceil(n / 7)), each = Array.from({ length: flights }, (_, k) => Math.floor(n * (k + 1) / flights) - Math.floor(n * k / flights)), run = each.reduce((sum, m) => sum + (m - 1) * going, 0), rest = (long - run) / (flights + 1);
  if (drop <= 0 || n < 2) { g.problem(`stepped-lane ${i} has no drop: use a path`); return; }
  if (rest < 0.9) { g.problem(`stepped-lane ${i} is too short: ${n} steps need ${(run + 0.9 * (flights + 1)).toFixed(1)} m, it has ${long.toFixed(1)}`); return; }
  const c = Math.cos(turn * Math.PI / 180), s = Math.sin(turn * Math.PI / 180), local = (u: number, v: number): Vec2 => [from[0] + u * c + v * s, from[1] - u * s + v * c], strip = (u0: number, u1: number, v0 = -half, v1 = half): Outline => wound([local(u0, v0), local(u1, v0), local(u1, v1), local(u0, v1)]);
  // Its stretches: long ones to rest on, and steps. The landings fall a little too, to shed water.
  const treads: { u0: number; u1: number; y0: number; y1: number }[] = [], riser = drop / n;
  let u = 0, v = 0;
  each.forEach((m) => { treads.push({ u0: u, u1: u + rest, y0: v, y1: v - 0.012 }); u += rest; v -= riser; for (let k = 1; k < m; k++) { treads.push({ u0: u, u1: u + going, y0: v, y1: v - 0.004 }); u += going; v -= riser; } });
  treads.push({ u0: u, u1: long, y0: v, y1: v });
  const setts = b.batch(zone, { finish: 'cobble', color }), nose = mixed(b, zone, { finish: 'honedStone', color: blend(color, '#e2ddd0', 0.35) }, random, 0.06), gutter = b.batch(zone, { finish: 'honedStone', color: blend(color, '#5c5a52', 0.35) }), face = b.batch(zone, facing('stone', wallColor)), cap = mixed(b, zone, { finish: 'honedStone', color: blend(wallColor, '#e6e2d6', 0.3) }, random, 0.05);
  const heightAt = (d: number): number => { const t = treads.find((q) => d < q.u1 + 1e-6) ?? treads.at(-1)!; return mix(t.y0, t.y1, (d - t.u0) / (t.u1 - t.u0)); };
  dig(g, strip(0, long), y - drop - 0.35);
  b.place([from[0], y, from[1]], turn, () => {
    for (const [k, t] of treads.entries()) {
      const l = t.u1 - t.u0, q = 0.34, first = k === 0, under = treads[k + 1]?.y0 ?? t.y1;
      // A row of stones holds the edge of every step; between them setts, and a gutter down one side.
      b.quad(setts, [t.u0, t.y0 + 0.004, half - 0.24], [l, t.y1 - t.y0, 0], [0, 0, -w + 0.24], { bake: true });
      b.quad(gutter, [t.u0, t.y0 - 0.016, half], [l, t.y1 - t.y0, 0], [0, 0, -0.24]);
      b.quad(gutter, [t.u0, t.y0 + 0.004, half - 0.24], [0, -0.02, 0], [l, 0, 0], LOOSE);
      if (k === treads.length - 1) continue;
      const m = Math.max(2, Math.round((w - 0.24) / 0.85)), cuts = Array.from({ length: m + 1 }, (_, a) => -half + (w - 0.24) * a / m + (a > 0 && a < m ? (random() - 0.5) * 0.2 : 0));
      for (let a = 0; a < m; a++) b.box(nose(), [t.u1 - Math.min(q, l * 0.9), under - 0.03, cuts[a]! + 0.003], [t.u1 + 0.012, t.y1 + 0.008, cuts[a + 1]! - 0.003], { ...LOOSE, bevel: 0.01, skip: ['B', 'W'] });
      b.box(gutter, [t.u1 - 0.1, under - 0.05, half - 0.24], [t.u1, t.y1 - 0.0155, half], { ...LOOSE, skip: ['B', 'W'], bevel: 0.006 });
      if (first) b.occluder([0, -drop, -half], [long * 0.02, -0.1, half]);
    }
    // The ground on either side stays up: walls of stone hold it, a coping on top.
    for (const e of [-1, 1]) if (walls === 'both' || walls === (e < 0 ? 'left' : 'right')) {
      const z = e * half, low = -drop - 0.3;
      b.box(face, [0, low, e < 0 ? z - 0.3 : z], [long, 0.02, e < 0 ? z : z + 0.3], { skip: ['B', 'T', e < 0 ? 'N' : 'S'] });
      for (let k = 0, m = Math.max(1, Math.round(long / 1.05)); k < m; k++) b.box(cap(), [long * k / m + 0.003, 0.02, e < 0 ? z - 0.36 : z - 0.05], [long * (k + 1) / m - 0.003, 0.11, e < 0 ? z + 0.05 : z + 0.36], { bevel: 0.012, occlude: false });
      b.collider([0, low, e < 0 ? z - 0.3 : z], [long, 0.11, e < 0 ? z : z + 0.3]);
    }
    if (rail !== 'none') {
      // One tube to hold from top to bottom, on posts let into the stones.
      const z = rail === 'middle' ? 0 : (rail === 'left' ? -1 : 1) * (half - 0.09), iron = b.batch(zone, lightnessOf(railColor) > 0.5 ? { finish: 'gloss', color: railColor } : { finish: 'blackMetal', color: railColor }), H = 0.92, line: Vec3[] = [], turns = [0.35, ...treads.flatMap((t, k) => (t.u1 - t.u0 > going + 0.1 && k > 0 ? [t.u0 + 0.02] : [])), ...treads.flatMap((t) => (t.u1 - t.u0 > going + 0.1 && t.u1 < long - 0.1 ? [t.u1 - 0.12] : [])), long - 0.35].sort((p, q) => p - q);
      for (const d of turns) line.push([d, heightAt(d) + H, z]);
      const first = line[0]!, last = line.at(-1)!, loop = (d: number, h: number, way: number): Vec3[] => [[d + way * 0.16, h + H - 0.03, z], [d + way * 0.24, h + H - 0.12, z], [d + way * 0.22, h + H - 0.23, z], [d + way * 0.12, h + H - 0.28, z], [d, h + H - 0.29, z]];
      b.tube(iron, [...loop(first[0], first[1] - H, -1).reverse(), ...line, ...loop(last[0], last[1] - H, 1)], 0.022, { segments: b.segments(10, 7) });
      const m = Math.max(2, Math.round((long - 0.7) / 1.5));
      for (let k = 0; k <= m; k++) {
        const d = mix(0.35, long - 0.35, k / m), at = line.findIndex((p) => p[0] >= d - 1e-6), p = line[Math.max(0, at - 1)]!, q = line[Math.max(at, 0)]!, h = q[0] - p[0] > 1e-6 ? mix(p[1], q[1], (d - p[0]) / (q[0] - p[0])) : q[1];
        b.cylinder(iron, [d, heightAt(d) - 0.05, z], [d, h, z], 0.017, { segments: 8, bevel: 0 }); b.lathe(iron, [d, heightAt(d), z], [[0.045, 0], [0.045, 0.012], [0.018, 0.03]], 10, 30);
      }
      for (let k = 0, parts = Math.ceil(long / 0.8); k < parts; k++) { const d0 = Math.max(0.2, long * k / parts), d1 = Math.min(long - 0.2, long * (k + 1) / parts); if (d1 > d0) b.collider([d0, heightAt(d1), z - 0.03], [d1, heightAt(d0) + H, z + 0.03]); }
    }
    if (lamps > 0) for (let k = 0, m = Math.max(1, Math.round(long / lamps)); k < m; k++) {
      // On an arm from the wall, high enough for a ladder on a shoulder.
      const d = long * (k + 0.5) / m, e = walls === 'left' ? -1 : 1; laneLamp(house, zone, [d, Math.max(heightAt(d) + 0.02, walls === 'none' ? -Infinity : 0.1), e * (half + (walls === 'none' ? -0.16 : 0.12))]);
    }
  });
  for (const t of treads) for (const rect of rectsOf(strip(t.u0, t.u1))) house.walkable.push({ rect, y: y + (t.y0 + t.y1) / 2 });
  g.take('steps', strip(0, long, -half - 0.3, half + 0.3), i);
}

/** A cast lamp post with a lantern of four panes, as old towns light their stairs. It lights at night. */
export function laneLamp(house: Garden['house'], zone: Zone, [x, y, z]: Vec3, tall = 2.9): void {
  const { b } = house, iron = b.batch(zone, IRON), glow = b.batch(zone, { finish: 'gloss', color: '#f6e6c6' }, 'lens', false);
  b.place([x, y, z], 0, () => {
    b.lathe(iron, [0, 0, 0], [[0.13, 0], [0.13, 0.05], [0.095, 0.08], [0.085, 0.46], [0.1, 0.5], [0.06, 0.56], [0.045, 0.62], [0.036, tall - 0.4], [0.055, tall - 0.37], [0.055, tall - 0.33], [0.03, tall - 0.28], [0.03, tall - 0.06], [0.1, tall]], b.segments(18, 10), 28);
    b.cylinder(iron, [-0.26, tall - 0.42, 0], [0.26, tall - 0.42, 0], 0.012, { segments: 7 });
    // The lantern widens toward its roof.
    const lo = 0.105, hi = 0.17, y0 = tall + 0.01, y1 = tall + 0.4;
    for (let k = 0; k < 4; k++) b.place([0, 0, 0], k * 90, () => { b.tube(iron, [[lo, y0, lo], [hi, y1, hi]], 0.009, { segments: 5 }); b.polygon(glow, [[-lo + 0.006, y0, lo - 0.006], [lo - 0.006, y0, lo - 0.006], [hi - 0.006, y1, hi - 0.006], [-hi + 0.006, y1, hi - 0.006]], LOOSE); });
    b.box(iron, [-lo - 0.012, y0 - 0.02, -lo - 0.012], [lo + 0.012, y0, lo + 0.012], LOOSE); b.box(iron, [-hi - 0.015, y1, -hi - 0.015], [hi + 0.015, y1 + 0.02, hi + 0.015], LOOSE);
    const o = hi + 0.02, top: Vec3 = [0, y1 + 0.17, 0];
    for (const [p, q] of [[[-o, o], [o, o]], [[o, o], [o, -o]], [[o, -o], [-o, -o]], [[-o, -o], [-o, o]]] as const) b.polygon(iron, [[p[0], y1 + 0.02, p[1]], [q[0], y1 + 0.02, q[1]], top], LOOSE);
    b.lathe(iron, [0, y1 + 0.15, 0], [[0.035, 0], [0.035, 0.03], [0.015, 0.05], [0.022, 0.075], [0, 0.1]], 10, 30);
    b.collider([-0.1, 0, -0.1], [0.1, tall, 0.1]);
    house.luminaires.push({ zone, kind: 'pendant', position: b.toWorld([0, y0 + 0.2, 0]), lumens: 480, facing: [0, -1, 0] });
  });
}

/** What an entrance needs that is cut out of the corner of a storey: the storey above stands on a column, over a lined ceiling with a lamp, on a floor of stone. */
export function buildCornerEntrance(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { corner, out = 'SE', w, d, column = 'stone', color = '#d8d0bf', soffit = color, floor = '#b9b2a2', lamp = true } = item as unknown as CornerEntrance, sx = out.includes('E') ? 1 : -1, sz = out.includes('S') ? 1 : -1;
  const [cx, cz] = corner, middle: Vec2 = [cx - sx * w / 2, cz - sz * d / 2], y = g.standAt(middle[0], middle[1], item.y), top = lidsOver(house, middle[0], middle[1], y + 1.5)[0];
  if (top === undefined || top > y + 7) { g.problem(`corner-entrance ${i} has no storey over it: leave the corner out of the footprint of the storey under it only`); return; }
  if (house.levels.some((l) => l.floor < y + 1 && l.floor > y - 1 && l.spec.footprint.some((r) => overlapping(r, { x: middle[0] - 0.1, z: middle[1] - 0.1, w: 0.2, d: 0.2 }, 0)))) { g.problem(`corner-entrance ${i} stands inside a room: leave that corner out of the footprint`); return; }
  const zone = house.yardAt(middle[0], middle[1]), face = WALL_OUT, box = (y0: number, y1: number, over: number, inset: number): readonly [Vec3, Vec3] => {
    // From the two walls of the notch out to the faces of the storey above.
    const xs = [cx + sx * (face + over), cx - sx * (w - face - inset)], zs = [cz + sz * (face + over), cz - sz * (d - face - inset)];
    return [[Math.min(...xs), y0, Math.min(...zs)], [Math.max(...xs), y1, Math.max(...zs)]];
  };
  const stone = b.batch(zone, { finish: 'honedStone', color: floor }), lining = b.batch(zone, isWood(soffit) ? framed(soffit) : { finish: 'paint', color: soffit }), [f0, f1] = box(y - 0.1, y + 0.03, -0.02, 0.002);
  b.box(stone, f0, f1, { bevel: 0.008, skip: ['B'] });
  const [s0, s1] = box(top - 0.045, top - 0.001, -0.03, 0.002); b.box(lining, s0, s1, { bevel: 0.006, skip: ['T'] });
  const [r0, r1] = box(top - 0.075, top - 0.045, -0.03, 0.002), edge = 0.09;
  for (const [p, q] of [[r0, [r1[0], r1[1], r0[2] + edge]], [[r0[0], r0[1], r1[2] - edge], r1], [[r0[0], r0[1], r0[2] + edge], [r0[0] + edge, r1[1], r1[2] - edge]], [[r1[0] - edge, r0[1], r0[2] + edge], [r1[0], r1[1], r1[2] - edge]]] as [Vec3, Vec3][]) b.box(lining, p, q, { ...LOOSE, bevel: 0.004 });
  const foot = y + 0.03, tall = top - 0.045 - foot, px = cx + sx * (face - 0.24), pz = cz + sz * (face - 0.24);
  if (column !== 'none') {
    const shaft = b.batch(zone, column === 'iron' ? { finish: 'gloss', color } : { finish: 'honedStone', color }), r = column === 'iron' ? 0.085 : 0.17;
    b.lathe(shaft, [px, foot, pz], [[r + 0.055, 0], [r + 0.055, 0.1], [r + 0.03, 0.12], [r + 0.045, 0.16], [r + 0.02, 0.2], [r, 0.24], [r * 0.9, tall - 0.26], [r + 0.02, tall - 0.24], [r, tall - 0.21], [r + 0.04, tall - 0.12], [r + 0.06, tall - 0.08], [r + 0.06, tall]], b.segments(32, 14), 28);
    b.collider([px - r, y, pz - r], [px + r, top, pz + r]); b.occluder([px - r * 0.7, y, pz - r * 0.7], [px + r * 0.7, top, pz + r * 0.7]);
  }
  if (lamp) {
    const x = middle[0], z = middle[1], brass = b.batch(zone, { finish: 'brass' }), glow = b.batch(zone, { finish: 'porcelain', color: '#fff4df' }, 'shade'), n = b.segments(28, 14);
    b.lathe(glow, [x, top - 0.18, z], [[0, 0], [0.08, 0.008], [0.14, 0.03], [0.175, 0.075], [0.18, 0.1]], n, 40); b.lathe(brass, [x, top - 0.085, z], [[0.185, 0], [0.2, 0.004], [0.2, 0.03], [0.17, 0.042]], n, 30);
    house.luminaires.push({ zone, kind: 'pendant', position: [x, top - 0.2, z], lumens: 700, facing: [0, -1, 0] });
  }
  house.walkable.push({ rect: { x: f0[0], z: f0[2], w: f1[0] - f0[0], d: f1[2] - f0[2] }, y: y + 0.03 });
  g.take('object', slab([px, pz], 0.46, 0.46), i);
}
