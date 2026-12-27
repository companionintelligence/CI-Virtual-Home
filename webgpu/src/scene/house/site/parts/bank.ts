import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { PlaneNoise } from '../../../noise';
import { LAWN_COLOR, plantOf } from '../../../foliage/species';
import type { RiverBank } from '../../parts';
import { blend } from '../../surfaces';
import type { Entry, Garden } from '../garden';
import { gap, slab, toward } from '../shapes';
import { alongLine } from './kit';

/** Metres the turf reaches back over the lawn, and how thick it is. */
const BACK = 0.55, TURF = 0.13;
/** The earth stands at least this far before the line, in front of where the land ends. */
const LEAST = 0.72;

/** A bank that the last flood has undercut. Local x runs along it, and the water is at +z. */
export function buildRiverBank(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { from, to, drop = 0.8, out = 1.25, trees = [], color = '#7a5c40' } = item as unknown as RiverBank, long = gap(from, to), mid = toward(from, to, 0.5), zone = house.yardAt(mid[0], mid[1]), y = item.y === undefined ? g.standAt(mid[0], mid[1]) : g.up(item.y), random = g.random(i, 'bank');
  if (long < 3) { g.problem(`river bank ${i} is ${long.toFixed(1)} m long, give it 3 m or more`); return; }
  if (drop < 0.4 || drop > 3.5) { g.problem(`river bank ${i} drops ${drop} m: 0.4 to 3.5 stand up by themselves`); return; }
  const noise = new PlaneNoise(Math.floor(random() * 1e6)), turn = alongLine(from, to), wave = (x: number, k: number, s: number): number => noise.fbm(x * s, k * 7.3, 3) - 0.5;
  // Bites of a metre or two, each with ragged edges; at its ends the bank runs back into the land.
  const ends = (x: number): number => Math.pow(Math.min(1, x / 1.1, (long - x) / 1.1), 0.6), lip = (x: number): number => (out + 0.62 * wave(x, 1, 0.42) + 0.2 * wave(x, 2, 2.6)) * ends(x) + 0.02, high = (x: number): number => 0.115 - 0.05 * Math.max(0, wave(x, 3, 0.8)) - 0.03 * lip(x);
  const hollow = (x: number): number => Math.max(LEAST * ends(x), lip(x) * 0.66 - 0.06 + 0.3 * wave(x, 4, 1.3)), foot = (x: number): number => lip(x) + 0.15 + 0.7 * Math.max(0, wave(x, 5, 0.7) + 0.12), low = -drop - 0.5;
  /** The face, as metres out for a share of the way down: undercut below the turf, then a slope of what has fallen. */
  const face = (x: number, t: number): number => { const f = t < 0.2 ? lip(x) - 0.05 - (lip(x) - 0.05 - hollow(x)) * Math.pow(t / 0.2, 0.7) : hollow(x) + (foot(x) - hollow(x)) * Math.pow(Math.max(0, (t - 0.42) / 0.58), 1.5); return f + (0.13 * wave(x, 20 + t * 9, 3.4) + 0.07 * wave(x, 60 + t * 30, 8)) * Math.min(1, t * 8); };
  const depth = (x: number, t: number): number => high(x) - TURF * 0.75 + (low - high(x) + TURF * 0.75) * t;
  const columns = Math.min(420, Math.ceil(long / 0.1)), topsoil = b.batch(zone, { finish: 'soil', color: blend(color, '#2b2018', 0.5) }), earth = b.batch(zone, { finish: 'soil', color }), clay = b.batch(zone, { finish: 'soil', color: blend(color, '#b79f78', 0.4) }), wet = b.batch(zone, { finish: 'soil', color: blend(color, '#241d15', 0.62) }), grass = b.batch(zone, { finish: 'lawn', color: LAWN_COLOR });
  b.place([from[0], y, from[1]], turn, () => {
    // Turf: flat behind, then over the edge and a little way under it.
    b.grid(grass, columns, 7, (u, v) => {
      const x = (1 - u) * long, o = lip(x), h = high(x), s = v * 6;
      if (s <= 3) { const t = s / 3; return [x, h * Math.min(1, 0.3 + t * 1.6) + 0.012 * wave(x, 9 + t * 4, 5) - (1 - t) * 0.03, -BACK + (o - 0.05 + BACK) * t]; }
      const t = (s - 3) / 3; return [x, h - TURF * (t < 0.67 ? t * 1.1 : 0.74 + (t - 0.67) * 0.8), o - 0.05 + 0.06 * Math.sin(Math.PI * Math.min(1, t * 1.15)) - 0.09 * Math.max(0, t - 0.4)];
    });
    // Black earth under the roots of the grass, then loam, a pale vein and what the water keeps wet.
    const vein = (x: number): number => 0.5 + 0.1 * wave(x, 12, 0.5), layers = [[topsoil, () => 0, (x: number) => 0.16 + 0.07 * wave(x, 11, 1.6)], [earth, (x: number) => 0.16 + 0.07 * wave(x, 11, 1.6), vein], [clay, vein, (x: number) => vein(x) + 0.09 + 0.07 * wave(x, 13, 0.9)], [wet, (x: number) => vein(x) + 0.09 + 0.07 * wave(x, 13, 0.9), () => 1]] as const;
    layers.forEach(([brush, top, bottom], k) => b.grid(brush, columns, [3, 6, 2, 7][k]!, (u, v) => { const x = (1 - u) * long, t = top(x) + (bottom(x) - top(x)) * v; return [x, depth(x, t), face(x, t)]; }));

    // Clods with their grass on, and stones that the river has washed out.
    const stone = b.batch(zone, { finish: 'rock', color: '#8b8578' });
    for (let k = 0, n = Math.round(long * 1.5); k < n; k++) {
      const x = 0.7 + random() * (long - 1.4), t = 0.46 + random() * 0.2, r = 0.05 + Math.pow(random(), 2) * 0.15, sod = random() < 0.22, p: Vec3 = [x, depth(x, t) + r * 0.2, face(x, t) + r * 0.35];
      b.place(p, random() * 360, () => b.ellipsoid(sod ? grass : random() < 0.55 ? stone : earth, [0, 0, 0], [r * (1.2 + random() * 0.4), r * (0.6 + random() * 0.25), r], { segments: 10 }), { roll: (random() - 0.5) * 50 });
    }

    // Fine roots hang from the turf in tufts; those of a tree are as thick as an arm, and some go down into the water.
    const fine = b.batch(zone, { finish: 'bark', color: '#8a6d4e' }, 'surface', false), thick = b.batch(zone, { finish: 'bark', color: '#75604b' }), hang = (brush: typeof fine, x: number, t0: number, length: number, r: number, swing: number, forward: number): void => {
      const n = Math.max(3, Math.round(length / 0.16)), start = depth(x, t0), a = random() * 6, side = (random() - 0.5) * swing, points: Vec3[] = [];
      for (let q = 0; q <= n; q++) { const s = q / n, px = Math.min(long - 0.1, Math.max(0.1, x + side * s + 0.05 * Math.sin(a + s * 7) * Math.min(1, length))), py = start - length * Math.pow(s, 1.12); points.push([px, py, q === 0 ? face(x, t0) - (r > 0.02 ? 0.12 : 0.02) : Math.max(face(px, Math.min(1, Math.max(0, (py - depth(px, 0)) / (low - depth(px, 0))))) + r * 1.1, face(x, t0) + forward * Math.sin(Math.PI * Math.min(1, s * 0.8 + 0.1)) + 0.04 * Math.cos(a + s * 5))]); }
      // No sharp turn where it comes out of the earth.
      for (let pass = 0; pass < 6; pass++) for (let q = 1; q < n; q++) points[q] = [points[q]![0], points[q]![1], Math.max(points[q]![2], (points[q - 1]![2] + points[q + 1]![2]) / 2)];
      b.tube(brush, points, r, { segments: r > 0.02 ? 7 : 4, caps: false, smooth: r > 0.02 ? 2 : 0, taper: (s) => 1 - 0.9 * s });
    };
    for (let k = 0, n = Math.round(long * 5); k < n; k++) { const x = 0.5 + random() * (long - 1); if (wave(x, 15, 0.9) > -0.12) hang(fine, x, 0.015 + random() * 0.14, Math.min(drop, 0.22 + Math.pow(random(), 1.6) * 0.7), 0.004 + random() * 0.005, 0.18, 0.05); }
    for (const share of trees) for (let k = 0; k < 9; k++) {
      const x = share * long + (k - 4) * 0.24 * (0.8 + random() * 0.4);
      if (x > 0.4 && x < long - 0.4) hang(thick, x, 0.05 + random() * 0.12, drop * (0.55 + random() * 0.65), 0.05 - Math.abs(k - 4) * 0.006 + random() * 0.012, (k - 4) * 0.2 + (random() - 0.5) * 0.5, 0.16 + random() * 0.14);
      for (let q = 0; q < 3; q++) hang(fine, Math.min(long - 0.3, Math.max(0.3, x + (random() - 0.5) * 0.5)), 0.05 + random() * 0.2, drop * (0.3 + random() * 0.5), 0.008 + random() * 0.006, 0.4, 0.12);
    }
    // Long grass leans over the edge.
    for (let k = 0, n = Math.round(long * 1.7); k < n; k++) { const x = 0.3 + random() * (long - 0.6), [wx, wy, wz] = b.toWorld([x, high(x) - 0.03, lip(x) - 0.12 - random() * 0.3]); house.plants.push(plantOf(random() < 0.6 ? 'dry-grass' : 'fescue', { x: wx, z: wz, y: wy }, random, { height: 0.22 + random() * 0.22 })); }
    b.occluder([0, low, -BACK], [long, -TURF, 0.05]);
  });
  const world = ([x, z]: Vec2): Vec2 => { const d = toward(from, to, x / long), n: Vec2 = [-(to[1] - from[1]) / long, (to[0] - from[0]) / long]; return [d[0] + n[0] * z, d[1] + n[1] * z]; };
  // It is mown no longer: long grass over the edge, which thins out raggedly into the lawn.
  const stops = Array.from({ length: Math.ceil(long / 0.5) + 1 }, (_, k, n = Math.ceil(long / 0.5)) => 0.15 + (long - 0.3) * k / n);
  house.grass.push({ outline: [...stops.map((x) => world([x, -BACK - 0.25 + 0.9 * wave(x, 17, 0.9)])), ...[...stops].reverse().map((x) => world([x, Math.max(-0.2, lip(x) - 0.12)]))], holes: [], y: y + 0.06, height: 0.2, density: 0.9, kind: 'meadow' });
  g.take('edge', slab(world([long / 2, 0.1]), long, 1.2, turn), i);
}
