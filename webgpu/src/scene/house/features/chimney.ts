import { PART, type Surface, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import { SKY, type House, type HouseLevel } from '../context';
import { SLAB, WALL_OUT } from '../metric';
import { buildChimney } from '../roofs/chimneys';
import { roofsOf, storeyUnder, within, type RoofModel } from '../roofs/model';
import type { Kit } from '../roofs/parts';
import { skinOf } from '../shell/inside';
import { blend, claddingSurface } from '../surfaces';
import type { Chimney, Side } from '../types';
import { FACING, OUTWARD } from '../walls';
import { acrossOf } from '../stairs/edges';
import { ceilingOver } from './overhead';

/** What a hearth needs of its chimney: the middle of its back on the wall's face, and the way it looks. */
export interface Flue { level: HouseLevel; floor: number; back: Vec2; way: Vec2; side: Side; /** The outside wall behind it. */ wall: { side: Side; line: number } | null; spec: Chimney; outside: boolean }
interface Shaft { x: number; z: number; w: number; d: number; top: number; roof: RoofModel; spec: Chimney }

const SHOULDER = 0.2, STEP = 0.1;

/** The part of a chimney that shows over the roofs. */
function shaftOf(house: House, { back, way, side, wall, spec, outside, floor }: Flue): Shaft | null {
  const along = acrossOf(side), wide = spec.w ?? (outside ? 0.9 : 0.75), deep = spec.d ?? 0.6, [w, d] = along ? [wide, deep] : [deep, wide], out = outside && wall ? OUTWARD[wall.side] : null;
  const x = out && !along ? wall!.line + out[0] * (WALL_OUT + deep / 2) : back[0] + (out ? 0 : way[0] * 0.25), z = out && along ? wall!.line + out[2] * (WALL_OUT + deep / 2) : back[1] + (out ? 0 : way[1] * 0.25);
  const spots = [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, k]): Vec2 => [x + i! * w / 2, z + k! * d / 2]), over = roofsOf(house).filter((m) => m.plate > floor + 1.5).flatMap((m) => spots.filter(([px, pz]) => within(m.over, px, pz)).map(([px, pz]) => ({ m, y: m.top(px, pz) }))).sort((p, q) => q.y - p.y);
  // Beside a wall that no roof reaches over, it rises past the roof on that wall.
  const near = over[0] ?? roofsOf(house).filter((m) => m.plate > floor + 1.5 && within(m.over, x, z, 1.2)).map((m) => ({ m, y: m.top(Math.min(m.over.x1, Math.max(m.over.x0, x)), Math.min(m.over.z1, Math.max(m.over.z0, z))) })).sort((p, q) => q.y - p.y)[0];
  return near ? { x, z, w, d, top: near.y + (spec.h ?? 0.9), roof: near.m, spec } : null;
}

export function buildFlue(house: House, flue: Flue): void {
  const { b } = house, s = shaftOf(house, flue), { level, floor, side } = flue;
  if (!s) { house.problem(`fireplace at ${flue.back.map((v) => v.toFixed(1))}: no roof for its chimney`); return; }
  const { x, z, w, d, top, roof } = s, spec: Chimney = { ...s.spec, material: s.spec.material ?? 'brick', color: s.spec.color ?? (s.spec.material === 'stucco' ? house.palette.wall : s.spec.material === 'stone' ? '#a39d92' : '#8a4a38') }, kit: Kit = { house, b, models: [], outside: null as never, free: [] };
  if (flue.outside && flue.wall) {
    const skin = claddingSurface(spec.material === 'metal' ? 'stucco' : spec.material!, spec.color), [ox, , oz] = OUTWARD[flue.wall.side], deep = acrossOf(flue.wall.side) ? d : w, wide = acrossOf(flue.wall.side) ? w : d, low = floor + 1.75, high = low + 0.5;
    b.place([x - ox * deep / 2, 0, z - oz * deep / 2], FACING[flue.wall.side], () => shoulders(house, skin, wide, deep, house.landAround({ x: x - w / 2, z: z - d / 2, w, d }, SHOULDER).low - (house.land ? 0.15 : 0.05), low, high));
    // Its flashing would lie inside the shoulders.
    const model: RoofModel = { ...roof, type: 'flat', top: () => low - 0.4 };
    const eaves = Math.min(top - 0.5, Math.max(high + 0.1, (storeyUnder(house, roof) ?? level).top));
    lifted(house, () => buildChimney(kit, { ...model, placed: { ...roof.placed, stack: { x, z, w, d, base: high - 0.02, top, spec, eaves } } }));
    return;
  }
  // Inside, it climbs through the rooms above in the finish of their walls, or as its own bricks where somebody likes them.
  for (const l of house.levels) {
    if (l.floor < floor + 0.5 || !house.covers(l.id, x, z)) continue;
    const room = house.roomAt(l.id, x, z), y0 = l.floor - 0.01;
    if (!room?.indoor) continue;
    const brush = b.batch(room.zone, spec.bare?.includes(l.id) ? claddingSurface(spec.material === 'metal' ? 'stucco' : spec.material!, spec.color) : skinOf(house, room, side, acrossOf(side) ? flue.back[1] : flue.back[0])), corner = (i: number, k: number): Vec3 => { const px = x + i * w / 2, pz = z + k * d / 2; return [px, ceilingOver(house, room, x + i * (w / 2 - 0.01), z + k * (d / 2 - 0.01)) + 0.01, pz]; };
    const ring = [corner(-1, 1), corner(1, 1), corner(1, -1), corner(-1, -1)];
    ring.forEach((p, i) => { const q = ring[(i + 1) % 4]!; b.polygon(brush, [[p[0], y0, p[2]], [q[0], y0, q[2]], q, p]); });
    const h = Math.min(...ring.map((p) => p[1]));
    b.occluder([x - w / 2, y0, z - d / 2], [x + w / 2, h, z + d / 2]); b.collider([x - w / 2, y0, z - d / 2], [x + w / 2, h, z + d / 2]);
  }
  // Before a gable it comes out of the low roof there, not out of the eaves far above it.
  const free = !house.levels.some((l) => l.floor > floor + 0.5 && house.covers(l.id, x, z)), under = free ? roofsOf(house).filter((m) => m !== roof && m.plate > floor + 1.5 && m.plate < roof.plate - 0.5 && within(m.over, x, z)).sort((m, n) => m.plate - n.plate)[0] ?? roof : roof;
  const foot = Math.min(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, k]) => under.top(x + i! * w / 2, z + k! * d / 2))) - 0.25;
  lifted(house, () => buildChimney(kit, { ...under, placed: { ...under.placed, stack: { x, z, w, d, base: Math.max(foot, level.top - SLAB), top, spec } } }));
}

/** Builds what comes off with the roof when the home is opened. */
function lifted({ b }: House, build: () => void): void {
  const { part } = b;
  b.part = PART.lid;
  build();
  b.part = part;
}

/** The foot of a chimney on an outside wall at z = 0: wide around the fire, drawn in over two sloping shoulders. */
function shoulders(house: House, skin: Surface, w: number, d: number, y0: number, low: number, high: number): void {
  const { b } = house, brush = b.batch(SKY, skin), x = w / 2 + SHOULDER, z = d + STEP, xt = w / 2, zt = d, cap = b.batch(SKY, skin.finish === 'stucco' ? { finish: 'stucco', color: blend(skin.color ?? '#cccccc', '#8d877f', 0.2) } : { finish: 'concrete', color: '#8d877f' });
  b.quad(brush, [-x, y0, z], [2 * x, 0, 0], [0, low - y0, 0]); b.quad(brush, [x, y0, z], [0, 0, -z], [0, low - y0, 0]); b.quad(brush, [-x, y0, 0], [0, 0, z], [0, low - y0, 0]);
  // Weathered tops: sheets of stone that throw the rain clear of the wall under them.
  const o = 0.03, t = 0.035, slope = (q: readonly [Vec3, Vec3, Vec3, Vec3]): void => { b.polygon(cap, q, { bake: false }); };
  const a: Vec3 = [-x - o, low, z + o], c: Vec3 = [x + o, low, z + o], e: Vec3 = [xt, high, zt], f: Vec3 = [-xt, high, zt], g: Vec3 = [x + o, low, 0], h: Vec3 = [xt, high, 0], i: Vec3 = [-x - o, low, 0], j: Vec3 = [-xt, high, 0];
  slope([a, c, e, f]); slope([c, g, h, e]); slope([i, a, f, j]);
  const drop = (p: Vec3): Vec3 => [p[0], p[1] - t, p[2]], skirt = (p: Vec3, q: Vec3): void => b.polygon(cap, [drop(p), drop(q), q, p], { bake: false });
  skirt(a, c); skirt(c, g); skirt(i, a);
  b.polygon(cap, [drop(i), drop(g), drop(c), drop(a)], { bake: false });
  b.occluder([-x, y0, 0], [x, low, z]); b.occluder([-xt, low, 0], [xt, high, zt]); b.collider([-x, y0, 0], [x, low, z]);
}
