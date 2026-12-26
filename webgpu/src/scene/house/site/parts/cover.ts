import type { Brush, MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../../geometry/MeshBuilder';
import { plantOf } from '../../../foliage/species';
import type { Canopy } from '../../parts';
import type { House } from '../../context';
import { blend, roofSurface, woodFinish } from '../../surfaces';
import { mix } from '../shapes';
import { bar } from '../structures';
import { framed, LOOSE } from './kit';

export type Covering = NonNullable<Canopy['finish']>;
export interface Cover {
  /** Its underside from back to front as [z, y]. */ line: readonly Vec2[]; x0: number; x1: number; thick: number; finish: Covering; color?: string | undefined; soffit?: string | undefined; /** Of its edges, gutters and rafters. */ frame: string; /** Of its rafters, where they differ. */ rafter?: string;
  /** A gutter along the front, the back, or in the valley where the line is lowest. */ gutter?: 'front' | 'both' | 'valley' | 'none';
}
const TONE: Readonly<Record<Covering, string>> = { seam: '#565d63', tile: '#a9694a', shingle: '#5c5a57', membrane: '#7c7f80', glass: '#e4efea', planted: '#6f7f4a', slats: '#8a6a48' };

/** A thin roof in local space with its edges, rafters or boards, and gutters. Its length runs along x. */
export function buildCover(house: House, zone: Zone, { line, x0, x1, thick, finish, color = TONE[finish], soffit, frame, rafter = frame, gutter = 'front' }: Cover, random: () => number): void {
  const { b } = house, edge = b.batch(zone, framed(frame)), ribs = b.batch(zone, framed(rafter)), long = x1 - x0, clear = finish === 'glass' || finish === 'slats', top = line.map(([z, y]): Vec2 => [z, y + thick]);
  const roof = finish === 'glass' ? b.batch(zone, { finish: 'gloss', color }, 'glass', false) : finish === 'planted' ? b.batch(zone, { finish: 'moss', color }) : finish === 'slats' ? b.batch(zone, framed(color)) : b.batch(zone, roofSurface(finish, color)), first = line[0]!, last = line.at(-1)!;
  // Rafters show where nothing is boarded under them.
  const rafters = (every: number, wide: number, tall: number, drop: number): void => { for (let k = 0, n = Math.max(1, Math.round(long / every)); k <= n; k++) for (let j = 0; j + 1 < line.length; j++) { const x = mix(x0 + wide / 2 + 0.01, x1 - wide / 2 - 0.01, k / n), [z, y] = line[j]!, [u, v] = line[j + 1]!; bar(b, ribs, [x, y + drop, z], [x, v + drop, u], wide, tall, { ease: 0.003, caps: false }); } };
  for (let j = 0; j + 1 < line.length; j++) {
    const [z, y] = line[j]!, [u, v] = line[j + 1]!, lift = finish === 'glass' ? thick * 0.8 : thick;
    if (finish === 'slats') { const l = Math.hypot(u - z, v - y), n = Math.max(1, Math.round(l / 0.09)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; bar(b, roof, [x0, mix(y, v, t) + thick - 0.02, mix(z, u, t)], [x1, mix(y, v, t) + thick - 0.02, mix(z, u, t)], 0.045, 0.045, { ease: 0.003 }); } }
    else b.quad(roof, [x0, v + lift, u], [long, 0, 0], [0, y - v, z - u], { bake: false, upright: finish !== 'seam' ? false : true });
    if (finish === 'glass') for (let k = 0, n = Math.max(1, Math.round(long / 0.7)); k <= n; k++) { const x = mix(x0 + 0.02, x1 - 0.02, k / n); bar(b, edge, [x, y + lift + 0.012, z], [x, v + lift + 0.012, u], 0.04, 0.022, { ease: 0.003, caps: false }); }
    if (!clear) {
      const under = soffit ? b.batch(zone, { finish: woodFinish(soffit), color: soffit }) : b.batch(zone, { finish: 'plywood', color: blend(color, '#b9a582', 0.7) });
      b.quad(under, [x0, y + 0.02, z], [long, 0, 0], [0, v - y, u - z], { bake: true });
      if (soffit) { const l = Math.hypot(u - z, v - y), dark = b.batch(zone, { finish: 'plastic', color: blend(soffit, '#120d08', 0.75) }, 'surface', false); for (let k = 1, n = Math.max(1, Math.round(l / 0.12)); k < n; k++) { const t = k / n; b.quad(dark, [x0, mix(y, v, t) + 0.0185, mix(z, u, t) - 0.003], [long, 0, 0], [0, 0, 0.006], LOOSE); } }
      b.occluder([x0, Math.min(y, v), z], [x1, Math.max(y, v) + thick, u]);
    }
  }
  if (!soffit) rafters(clear ? 0.7 : 0.6, 0.045, clear ? thick * 0.75 : 0.1, clear ? thick * 0.38 : -0.03);
  // Boards or metal along its edges.
  const lip = finish === 'planted' ? 0.05 : 0.012, ends: Vec3[] = [];
  for (const [x, way] of [[x0, -1], [x1, 1]] as const) {
    const face: Vec3[] = [...line.map(([z, y]): Vec3 => [x + way * 0.012, y - 0.012, z]), ...[...top].reverse().map(([z, y]): Vec3 => [x + way * 0.012, y + lip, z])], back = face.map(([p, q, r]): Vec3 => [p - way * 0.03, q, r]);
    b.polygon(edge, way > 0 ? [...face].reverse() : face, { bake: false }); b.polygon(edge, way > 0 ? back : [...back].reverse(), { bake: false });
    face.forEach((p, k) => { const q = face[(k + 1) % face.length]!, r = back[(k + 1) % back.length]!, s = back[k]!; b.polygon(edge, way > 0 ? [p, q, r, s] : [q, p, s, r], { bake: false }); });
    ends.push(...face);
  }
  for (const [[z, y], way] of [[first, -1], [last, 1]] as const) b.box(edge, [x0 - 0.012, y - 0.012, way < 0 ? z - 0.02 : z], [x1 + 0.012, y + thick + lip, way < 0 ? z : z + 0.02], { ...LOOSE, bevel: 0.003 });
  const trough: Vec2[] = [[-0.055, 0.05], [-0.055, -0.03], [-0.045, -0.045], [0.045, -0.045], [0.055, -0.03], [0.055, 0.05], [0.047, 0.05], [0.047, -0.026], [0.04, -0.036], [-0.04, -0.036], [-0.047, -0.026], [-0.047, 0.05]];
  if (gutter === 'front' || gutter === 'both') for (const [[z, y], way] of [[last, 1], ...(gutter === 'both' ? [[first, -1] as const] : [])] as const) b.sweep(edge, trough, [[x0, y + thick - 0.035, z + way * 0.075], [x1, y + thick - 0.045, z + way * 0.075]]);
  if (gutter === 'valley') { const low = line.reduce((p, q) => (q[1] < p[1] ? q : p)); b.box(b.batch(zone, { finish: 'brushedSteel', color: '#8b8f90' }), [x0, low[1] + thick - 0.01, low[0] - 0.11], [x1, low[1] + thick + 0.03, low[0] + 0.11], { ...LOOSE, bevel: 0.004 }); }
  if (finish !== 'planted') return;
  for (let j = 0; j + 1 < line.length; j++) {
    const [z, y] = top[j]!, [u, v] = top[j + 1]!;
    for (let x = x0 + 0.2; x < x1 - 0.15; x += 0.3) for (let s = 0.18; s < Math.hypot(u - z, v - y) - 0.12; s += 0.3) {
      const t = (s + (random() - 0.5) * 0.12) / Math.hypot(u - z, v - y), kind = random(), [px, py, pz] = b.toWorld([x + (random() - 0.5) * 0.14, mix(y, v, t) - 0.02, mix(z, u, t)]);
      house.plants.push(plantOf(kind < 0.62 ? 'sedum' : kind < 0.84 ? 'fescue' : kind < 0.93 ? 'daisy' : 'allium', { x: px, z: pz, y: py }, random, { height: kind < 0.62 ? 0.12 : 0.2 + random() * 0.12, radius: 0.16 + random() * 0.08 }));
    }
  }
}

/** Cups on a chain between two heights at a point. */
export function chainOf(b: MeshBuilder, brush: Brush, x: number, z: number, top: number, low: number): void {
  const n = Math.max(2, Math.round((top - low) / 0.11));
  b.cylinder(brush, [x, low, z], [x, top, z], 0.0035, { segments: 4, bevel: 0, caps: false });
  for (let k = 0; k < n; k++) b.cylinder(brush, [x, low + (top - low) * (k + 0.35) / n, z], [x, low + (top - low) * (k + 0.9) / n, z], 0.013, { top: 0.034, segments: 8, bevel: 0, caps: false });
}
/** A shallow bowl of pebbles where a chain ends. */
export function basin(b: MeshBuilder, zone: Zone, x: number, z: number, random: () => number, surface: Surface = { finish: 'honedStone', color: '#8f8a80' }, r = 0.26): void {
  b.lathe(b.batch(zone, surface), [x, 0, z], [[r * 0.8, -0.05], [r, 0.02], [r, 0.1], [r - 0.03, 0.115], [r - 0.05, 0.1], [r - 0.07, 0.05], [0, 0.045]], 28);
  const stone = [0, 1, 2].map((k) => b.batch(zone, { finish: 'honedStone', color: ['#b8b2a6', '#8d8a84', '#a3937e'][k]! }, 'surface', false));
  for (let k = 0; k < 26; k++) { const a = random() * 7, d = Math.sqrt(random()) * (r - 0.09), s = 0.02 + random() * 0.02; b.ellipsoid(stone[k % 3]!, [x + Math.cos(a) * d, 0.06 + random() * 0.015, z + Math.sin(a) * d], [s * 1.3, s * 0.7, s], { segments: 7 }); }
}
