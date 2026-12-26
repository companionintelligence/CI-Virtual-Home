// What lies around a home: the way to its door, a terrace, beds, a kitchen garden, a place to play, the drive, bins and bicycles. Points are taken from the walls of the house, so the garden moves with it.
import type { Side, SiteItem } from '../../house/types';
import type { LandSpec, Pad } from '../../landscape/land';
import { inItsForm } from '../../furniture/household';
import { PIECES } from '../../furniture/registry';
import { type Extra, type Hole, type Home, num, type Room, WALL_OUT } from './home';
import { ahead, around, type Box, boxOf, type Corners, corners, cross, lengthwise, lineOf, mm, outline, type P, rectOf, STEP, TOWARD } from './measure';

/** Ground that rises evenly behind the street: heights over the floor of the lowest storey at the street, at the front and the back of the house, and at the end of the lot. `across` is how much higher the east side lies than the west (the south than the north, where the street is E or W). */
export function slope(lot: { w: number; d: number; street?: Side | 'none' }, [street, front, back, end]: readonly [number, number, number, number], { house = [-4, 4], across = 0, uneven = 0.08 }: { /** Where the house begins and ends between street and garden, measured from the middle of the lot toward the street: `[back, front]`. */ house?: readonly [number, number]; across?: number; uneven?: number } = {}): Pick<LandSpec, 'heights' | 'uneven'> {
  const side = lot.street && lot.street !== 'none' ? lot.street : 'S', [dx, dz] = STEP[side], long = lengthwise(side) ? lot.d : lot.w, wide = lengthwise(side) ? lot.w : lot.d;
  const rows: [number, number][] = [[long / 2, street], [house[1], front], [house[0], back], [-long / 2, end]];
  return { uneven, heights: rows.flatMap(([out, y]) => [-1, 0, 1].map((k): readonly [number, number, number] => (lengthwise(side) ? [mm(k * wide / 2), mm(dz * out), mm(y + k * across / 2)] : [mm(dx * out), mm(k * wide / 2), mm(y + k * across / 2)]))) };
}
/** Level ground cut into a slope or heaped on it, with a wall that holds it where one is given. */
export const pad = (box: Corners, y: number, look: Omit<Pad, 'rect' | 'poly' | 'y'> = {}): Pad => ({ rect: rectOf(boxOf(box)), y, ...look });

/** Depth of a garden step. */
const TREAD = 0.32;

export class Garden {
  private readonly solids: { type: string; shape: P[]; item: SiteItem; h: number }[] = [];
  readonly half: P;
  constructor(readonly home: Home) { const { w, d } = home.look.lot; this.half = [w / 2, d / 2]; home.gardens.push(this); }
  private add(item: Extra & { type: string }): SiteItem { const it = item as unknown as SiteItem; this.home.site.push(it); return it; }
  /** The point `out` metres before a door, a window or the middle of a wall of a room, `side` metres to the left of one who looks out. */
  before(it: Hole | { room: Room; side: Side }, out: number, side = 0): P {
    const hole = 'at' in it ? it : null, b = it.room.box, line = lineOf(b, it.side) + (STEP[it.side][0] + STEP[it.side][1]) * WALL_OUT, v = hole ? hole.at : lengthwise(it.side) ? (b.x0 + b.x1) / 2 : (b.z0 + b.z1) / 2;
    return ahead(lengthwise(it.side) ? [v, line] : [line, v], TOWARD[it.side], out, side);
  }
  /** Any piece of furniture for outdoors, or a plant or structure of the garden, at a point. */
  put(type: string, p: P, rot = 0, given: Extra = {}): SiteItem {
    const extra = inItsForm(type, given), def = PIECES[type === 'bench' ? 'garden-bench' : type], r = num(extra.r, 0), item = this.add({ type, at: [mm(p[0]), mm(p[1])], ...(rot && { rot: ((rot % 360) + 360) % 360 }), ...extra });
    if (def) this.solids.push({ type, item, h: num(extra.h, def.size[1]), shape: outline(p, rot, num(extra.w, r ? r * 2 : def.size[0]), num(extra.d, r ? r * 2 : def.size[2])) });
    return item;
  }
  /** A path along points, 1.2 m wide or as wide as you say. */
  path(points: readonly P[], { w = 1.2, surface = 'flagstone', ...look }: Extra = {}): SiteItem { return this.add({ type: 'path', path: points.map((p) => [mm(p[0]), mm(p[1])]), w, surface, ...look }); }
  /** The way from the street to the front door: straight, or by the points given, from the door outward. */
  way({ w = 1.4, via = [], ...look }: Extra & { w?: number; via?: readonly P[] } = {}): SiteItem | null {
    const door = this.home.front, street = this.home.look.lot.street ?? door?.side;
    if (!door || !street || street === 'none') return null;
    if (w < 1.2) this.home.problem(`the way to the front door is ${w} m wide; two people side by side need 1.2 m`);
    const stoop = this.home.entry?.stoop, from = this.before(door, (stoop ? (stoop.depth ?? 1.2) + 0.3 : 0.1)), last = via[via.length - 1] ?? from, edge = lengthwise(street) ? [last[0], STEP[street][1] * this.half[1]] as const : [STEP[street][0] * this.half[0], last[1]] as const;
    return this.path([from, ...via, edge], { w, ...look });
  }
  /** Steps up a slope or through a wall that holds ground: from the middle of the lowest, climbing toward a side, `n` of them (17 cm each). */
  steps(foot: P, climbs: Side, n: number, { w = 1.3, ...look }: Extra = {}): SiteItem {
    const rot = TOWARD[climbs] + 180, it = this.put('steps', foot, rot, { w, n, ...look });
    // On a slope the ground says how high they climb, and a wall opens where they pass from one side of it to the other.
    if (this.home.look.lot.land) Object.assign(it, { from: [mm(foot[0]), mm(foot[1])], to: ahead(foot, rot + 180, n * TREAD + 0.35) });
    return it;
  }
  /** A way without steps up to a door, for a pram, a wheelchair or a bicycle: points with their heights, `[x, z, y]`, from the ground up. It climbs 1 in 12 or less, has a level place at each turn, and walls with a rail where it stands over the ground. */
  ramp(points: readonly (readonly [x: number, z: number, y: number])[], { w = 1.3, surface = 'concrete', wall = {}, ...look }: Extra & { w?: number; surface?: string; wall?: NonNullable<Pad['wall']> } = {}): void {
    if (!this.home.look.lot.land) { this.home.problem('garden: a ramp needs ground that can be shaped: give lot.land its heights'); return; }
    if (w < 1.2) this.home.problem(`garden: a ramp of ${w} m is too narrow; a wheelchair needs 1.2 m`);
    const half = w / 2;
    points.slice(1).forEach((q, i) => {
      const p = points[i]!, run = Math.hypot(q[0] - p[0], q[1] - p[1]), rise = Math.abs(q[2] - p[2]), dx = (q[0] - p[0]) / run, dz = (q[1] - p[1]) / run;
      if (rise > 0.02 && run / rise < 11.8) this.home.problem(`garden: the ramp climbs ${mm(rise)} m over ${mm(run)} m, 1 in ${mm(run / rise)}; make it ${mm(rise * 12)} m long, or let it turn`);
      if (run > 9.5 && rise > 0.02) this.home.problem(`garden: ${mm(run)} m of ramp without a level place; put a point with the same height on both sides of one after 9 m`);
      const at = (t: number, s: number): P => [mm(p[0] + dx * t - dz * s), mm(p[1] + dz * t + dx * s)];
      this.home.pads.push({ poly: [at(0, -half), at(run, -half), at(run, half), at(0, half)], y: p[2], along: [[...p], [...q]], soft: 0.8, graded: true, wall: { kind: 'render', rail: 'metal', ...wall } });
    });
    for (const [x, z, y] of points.slice(1, -1)) this.home.pads.push({ rect: { x: mm(x - half), z: mm(z - half), w, d: w }, y, soft: 0.8, graded: true, wall: { kind: 'render', rail: 'metal', ...wall } });
    this.path(points.map(([x, z]): P => [x, z]), { w, surface, ...look });
  }
  /** Paved ground at the house or in the garden; `y` for one that lies higher than the ground, with `edge` as the format has it. */
  terrace(box: Corners, { y, surface = 'stone', color, ...look }: Extra & { y?: number } = {}): SiteItem {
    const { x, z, w, d } = rectOf(boxOf(box));
    return y === undefined ? this.add({ type: 'patio', at: [mm(x + w / 2), mm(z + d / 2)], w, d, surface, ...(color !== undefined && { color }), ...look }) : this.add({ type: 'terrace', poly: [[x, z], [mm(x + w), z], [mm(x + w), mm(z + d)], [x, mm(z + d)]], y, surface, edge: { kind: 'retaining', material: 'stone' }, ...(color !== undefined && { color }), ...look });
  }
  /** Raised beds of boards with vegetables in rows, 0.5 m and more between them, a compost corner and a barrow. */
  kitchenGarden(box: Corners, { tools = true, ground = 'gravel' }: { tools?: boolean; ground?: string | false } = {}): void {
    const { x0, z0, x1, z1 } = boxOf(box), nx = Math.floor((x1 - x0 + 0.1) / 1.95), nz = Math.floor((z1 - z0 + 0.1) / 1.55);
    if (nx < 1 || nz < 1) { this.home.problem(`a kitchen garden of ${mm(x1 - x0)} by ${mm(z1 - z0)} m has no room for a bed of 1.4 by 1 m with a way beside it`); return; }
    if (ground) this.terrace(box, { surface: ground });
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const p: P = [mm(x0 + (x1 - x0) * (i + 0.5) / nx), mm(z0 + (z1 - z0) * (k + 0.5) / nz)], last = tools && nx * nz > 2 && i === nx - 1 && k === nz - 1;
      if (last) this.put('wheelbarrow', p, 24); else { this.add({ type: 'garden-beds', at: [p[0] + 1, p[1] + 1], count: 1 }); this.solids.push({ type: 'garden-beds', shape: outline(p, 0, 1.42, 1.02), item: {} as SiteItem, h: 0.45 }); }
    }
  }
  /** Ground for a car, with the car. */
  drive(box: Corners, { surface = 'gravel', car = true, rot, color, ...look }: Extra & { car?: boolean | string; rot?: number } = {}): void {
    const b = boxOf(box), { x, z, w, d } = rectOf(b);
    if (Math.min(w, d) < 2.5 || Math.max(w, d) < 5) this.home.problem(`a car needs 2.5 by 5 m; the drive has ${w} by ${d}`);
    this.add({ type: 'driveway', at: [mm(x + w / 2), mm(z + d / 2)], w, d, surface, ...(color !== undefined && { color }), ...look });
    if (car) this.put('car', [x + w / 2, z + d / 2], rot ?? (d > w ? 0 : 90), typeof car === 'string' ? { color: car } : {});
  }
  /** Bins side by side, their backs to `rot` + 180, behind a screen of boards where one would see them. */
  bins(p: P, n = 2, rot = 0, { screen = true, color }: { screen?: boolean; color?: string } = {}): void {
    for (let i = 0; i < n; i++) this.put('bin', ahead(p, rot, 0, (i - (n - 1) / 2) * 0.68), rot);
    if (screen) { const a = ahead(p, rot, -0.5, n * 0.34 + 0.12), b = ahead(p, rot, -0.5, -n * 0.34 - 0.12), c = ahead(p, rot, 0.35, n * 0.34 + 0.12); this.add({ type: 'fence', style: 'slat-h', h: 1.2, path: [c, a, b], ...(color && { color }) }); }
  }
  bicycles(p: P, n = 2, rot = 0, colors: readonly string[] = ['#2f5d50', '#b8472f', '#3a4a66', '#d9a441']): void { for (let i = 0; i < n; i++) this.put('bicycle', ahead(p, rot, 0, (i - (n - 1) / 2) * 0.62), rot + (i % 2 ? 180 : 0), { color: colors[i % colors.length]! }); }
  /** A fence along points; a gate is a gap: `gates: [[x, z], ...]`, one metre wide or `gate` metres. */
  fence(points: readonly P[], { gates = [], gate = 1, style = 'picket', ...look }: Extra & { gates?: readonly P[]; gate?: number } = {}): void {
    let run: P[] = [points[0]!];
    const close = (): void => { if (run.length > 1) this.add({ type: 'fence', style, path: run.map((p) => [mm(p[0]), mm(p[1])]), ...look }); };
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1]!, [bx, bz] = points[i]!, len = Math.hypot(bx - ax, bz - az), on = (t: number): P => [ax + (bx - ax) * t / len, az + (bz - az) * t / len];
      const here = gates.map((g) => ({ t: ((g[0] - ax) * (bx - ax) + (g[1] - az) * (bz - az)) / len, off: Math.abs((g[0] - ax) * (bz - az) - (g[1] - az) * (bx - ax)) / len })).filter(({ t, off }) => off < 0.4 && t > 0.1 && t < len - 0.1).sort((p, q) => p.t - q.t);
      for (const { t } of here) { run.push(on(t - gate / 2)); close(); run = [on(t + gate / 2)]; }
      run.push([bx, bz]);
    }
    close();
  }
  hedge(points: readonly P[], h = 1.2, w = 0.5, look: Extra = {}): SiteItem { return this.add({ type: 'hedge', path: points, h, w, ...look }); }
  /** A low wall of `stone`, `brick`, `stucco`, `concrete` or `timber`. */
  wall(points: readonly P[], h = 0.6, { surface = 'stone', color = '#8d897f', cap = '#a5a198', t = 0.3, ...look }: Extra = {}): SiteItem { return this.add({ type: 'wall-low', path: points, h, t, surface, color, cap, ...look }); }
  tree(species: string, p: P, h = 5, look: Extra = {}): SiteItem { return this.add({ type: 'tree', at: p, species, h, ...look }); }
  /** A planted bed inside corners or an outline, `mix` as the format names them: cottage, modern, mediterranean, desert, woodland, tropical, formal, meadow. */
  bed(shape: Corners | readonly P[], { mix = 'cottage', depth, ...look }: Extra = {}): SiteItem {
    const poly = typeof shape[0] === 'number' ? corners(boxOf(shape as Corners)) : shape as readonly P[], b: Box = around(poly);
    return this.add({ type: 'planting', kind: 'border', poly, mix, layers: 2, depth: depth ?? mm(Math.min(b.x1 - b.x0, b.z1 - b.z0)), ...look });
  }
  /** Plants along a stretch of a line, on its left side: at the foot of a wall, along a path. */
  border(points: readonly P[], depth = 0.9, { mix = 'cottage', side = 'left', ...look }: Extra = {}): SiteItem { return this.add({ type: 'planting', kind: 'border', along: points, depth, mix, side, layers: 2, ...look }); }

  /** Names a point for the stories told out here: `y` metres over the ground or the water, best seen from the side it is `seen` from. */
  place(id: string, p: P, { y = 1, seen = 'S' }: { y?: number; seen?: Side | number } = {}): void { this.home.places.push({ id, level: this.home.storeys[0]!.id, room: 'Garden', at: [mm(p[0]), mm(p[1])], y: mm(y), turn: typeof seen === 'number' ? seen : TOWARD[seen] }); }
  /** What the garden may not do. */
  check(): void {
    const say = (text: string): void => this.home.problem(`garden: ${text}`), door = this.home.front, house = this.home.storeys.find((q) => q.rooms.some((r) => door && r.holes.includes(door))) ?? this.home.storeys[0]!, [hx, hz] = this.half, jetties = this.home.site.filter((i) => i.type === 'jetty').map((i) => { const { from, to } = i as unknown as { from: P; to: P }; return [from, to] as const; }), lake = (this.home.look.lot as { water?: { y?: number } }).water?.y;
    for (const s of this.solids) {
      const b = around(s.shape), name = `${s.type} at ${mm((b.x0 + b.x1) / 2)}, ${mm((b.z0 + b.z1) / 2)}`;
      // What a jetty carries stands over the lake, which has no lot lines, and what swims there keeps to none.
      const afloat = (lake !== undefined && typeof s.item.y === 'number' && s.item.y <= lake) || jetties.some(([a, c]) => { const [x, z] = [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2], long = Math.hypot(c[0] - a[0], c[1] - a[1]), t = Math.min(1, Math.max(0, ((x - a[0]) * (c[0] - a[0]) + (z - a[1]) * (c[1] - a[1])) / Math.pow(long, 2))); return Math.hypot(x - a[0] - t * (c[0] - a[0]), z - a[1] - t * (c[1] - a[1])) < 1.2; });
      if (!afloat && (b.x0 < -hx - 0.05 || b.x1 > hx + 0.05 || b.z0 < -hz - 0.05 || b.z1 > hz + 0.05)) say(`${name} stands outside the lot`);
      for (const o of house.boxes) if (typeof s.item.y !== 'number' && cross(s.shape, corners({ x0: o.x0 - WALL_OUT, x1: o.x1 + WALL_OUT, z0: o.z0 - WALL_OUT, z1: o.z1 + WALL_OUT }), 0.02)) { say(`${name} stands in the house`); break; }
      for (const r of this.home.storeys.flatMap((q) => (q === house ? q.rooms : []))) for (const h of r.holes) if (h.opening.type !== 'window' && h.opening.type !== 'glass' && typeof s.item.y !== 'number') { const c = outline(this.before(h, 0.55), TOWARD[h.side], h.w * 0.9, 1.1); if (cross(s.shape, c, 0.03) && s.type !== 'car') say(`${name} stands before the door of ${r.name}`); }
      // What has a height of its own may stand on the other, or hang over it.
      for (const o of this.solids) {
        if (o === s) break;
        const [a, c] = [s, o].map((q) => num(q.item.y, 0)) as [number, number], own = [s, o].filter((q) => typeof q.item.y === 'number').length;
        // Where the ground slopes nobody here knows how high the other one stands.
        if (own > 0 && (own === 1 && this.home.look.lot.land ? true : Math.min(a + s.h, c + o.h) - Math.max(a, c) < 0.06)) continue;
        if (cross(s.shape, o.shape, 0.06)) say(`${name} and ${o.type} stand in each other`);
      }
    }
    for (const t of this.home.site) if (t.type === 'tree' && t.at) {
      const p = t.at as unknown as P, near = Math.min(...house.boxes.map((b) => Math.hypot(Math.max(b.x0 - p[0], 0, p[0] - b.x1), Math.max(b.z0 - p[1], 0, p[1] - b.z1))));
      if (near < 1.8) say(`the ${String(t.species)} at ${p.join(', ')} stands ${mm(near)} m from the house; leave 2 m and more`);
      if (door) { const [dx, dz] = STEP[door.side], line = this.before(door, 0), out = (p[0] - line[0]) * dx + (p[1] - line[1]) * dz, off = Math.abs((p[0] - line[0]) * dz + (p[1] - line[1]) * dx); if (out > 0 && out < 9 && off < 1.6) say(`the ${String(t.species)} at ${p.join(', ')} stands before the front door`); }
    }
  }
}
/** Begins the garden of a home. */
export const garden = (home: Home): Garden => new Garden(home);
