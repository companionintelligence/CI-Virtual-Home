import type { Vec3 } from '../../../geometry/MeshBuilder';
import type { HighBridge, StarterBars, StringLine } from '../../parts';
import type { Entry, Garden } from '../garden';
import { gap, mix, toward } from '../shapes';
import { SKY } from '../world';
import { alongLine, LOOSE } from './kit';

const FAR = { bake: false, occlude: false } as const;

/** A road over the water on two pylons and a fan of cables, for the far part of a view: few triangles, and nobody walks on it. */
export function buildHighBridge(g: Garden, { item, i }: Entry, lake: { at(x: number, z: number): number | null }): void {
  const { b } = g, { from, to, h = 11, tall = 27, w = 9, pylons = [0.32, 0.68], piers = 21, color = '#c4c1b8', cable = '#e6e3da' } = item as unknown as HighBridge, long = gap(from, to), middle = toward(from, to, 0.5);
  if (long < 40) { g.problem(`high-bridge ${i} is ${long.toFixed(0)} m long; it is a part of the far view, from 40 m on`); return; }
  const level = lake.at(middle[0], middle[1]);
  if (level === null) { g.problem(`high-bridge ${i} crosses no water`); return; }
  const stone = b.batch(SKY, { finish: 'concrete', color }, 'surface', false), pale = b.batch(SKY, { finish: 'paint', color: cable }, 'surface', false), tar = b.batch(SKY, { finish: 'asphalt' }, 'surface', false), half = w / 2;
  b.place([from[0], level, from[1]], alongLine(from, to), () => {
    /** The road is a little higher in the middle than at its ends. */
    const road = (x: number): number => h + 2.2 * 4 * (x / long) * (1 - x / long), n = Math.max(4, Math.ceil(long / 11)), section: readonly (readonly [number, number])[] = [[-half, 0.9], [-half, -0.45], [-half * 0.55, -1.5], [half * 0.55, -1.5], [half, -0.45], [half, 0.9]];
    for (let k = 0; k < n; k++) {
      const x0 = long * k / n, x1 = long * (k + 1) / n, y0 = road(x0), y1 = road(x1);
      for (let s = 0; s + 1 < section.length; s++) { const [z, y] = section[s]!, [q, v] = section[s + 1]!; b.polygon(stone, [[x0, y0 + y, z], [x0, y0 + v, q], [x1, y1 + v, q], [x1, y1 + y, z]].reverse() as unknown as Vec3[], { bake: false }); }
      b.polygon(tar, [[x0, y0, -half], [x0, y0, half], [x1, y1, half], [x1, y1, -half]], { bake: false });
      for (const s of [-1, 1]) b.polygon(stone, (s < 0 ? [[x0, y0, s * half], [x1, y1, s * half], [x1, y1 + 0.9, s * half], [x0, y0 + 0.9, s * half]] : [[x1, y1, s * half], [x0, y0, s * half], [x0, y0 + 0.9, s * half], [x1, y1 + 0.9, s * half]]).map(([x, y, z]): Vec3 => [x!, y!, z! - s * 0.01]), { bake: false });
    }
    // Both ends run into the bank.
    for (const [x0, x1] of [[-9, 0.4], [long - 0.4, long + 9]] as const) b.box(stone, [x0, -9, -half], [x1, h - 0.02, half], { ...FAR, skip: ['B'] });
    /** One leg between two heights, square and thinner toward its top. */
    const leg = (x: number, z0: number, y0: number, z1: number, y1: number, a: number, c: number): void => {
      const ring = (y: number, z: number, r: number): Vec3[] => [[x - r, y, z - r], [x + r, y, z - r], [x + r, y, z + r], [x - r, y, z + r]], low = ring(y0, z0, a), high = ring(y1, z1, c);
      for (let k = 0; k < 4; k++) b.polygon(stone, [low[(k + 1) % 4]!, low[k]!, high[k]!, high[(k + 1) % 4]!], { bake: false });
      b.polygon(stone, [...high].reverse(), { bake: false });
    };
    const feet = pylons.map((t) => t * long);
    for (const x of feet) {
      for (const s of [-1, 1]) { leg(x, s * (half + 2.2), -9, s * (half + 1.1), road(x) - 1, 1.25, 1); leg(x, s * (half + 1.1), road(x) - 1, s * 0.75, tall, 1, 0.62); }
      b.box(stone, [x - 0.85, road(x) - 2.6, -half - 1.6], [x + 0.85, road(x) - 1.5, half + 1.6], FAR);
      b.box(stone, [x - 0.62, tall - 7, -1.7], [x + 0.62, tall - 6.2, 1.7], FAR);
      // Cables, to both sides and in two planes, from high up near the head to every eighth metre of the road.
      const reach = Math.min(x, long - x, (feet.length > 1 ? Math.abs(feet[1]! - feet[0]!) / 2 : long)) - 3, m = Math.max(3, Math.round(reach / 8));
      for (const way of [-1, 1]) for (let k = 1; k <= m; k++) for (const s of [-1, 1]) { const q = x + way * reach * k / m; b.tube(pale, [[x, tall - 6 + 5.2 * k / m, s * mix(1.5, 0.9, k / m)], [q, road(q) + 0.7, s * (half - 0.1)]], 0.075, { segments: 4, caps: false }); }
    }
    for (let x = piers; x < long - piers / 2; x += piers) if (feet.every((f) => Math.abs(f - x) > piers * 0.6) && (feet.length < 2 || x < feet[0]! || x > feet[1]!)) b.box(stone, [x - 0.7, -9, -half * 0.45], [x + 0.7, road(x) - 1.45, half * 0.45], { ...FAR, skip: ['B', 'T'] });
  });
}

/** Pegs with a cord drawn tight between them: where somebody means to build. */
export function buildStringLine(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { path, closed = true, h = 0.36, color = '#e9dfc4', pegs = '#a98556' } = item as unknown as StringLine;
  if (path.length < 2) { g.problem(`string-line ${i} needs two pegs at least`); return; }
  const random = g.random(i, 'pegs'), heads = path.map(([x, z]): Vec3 => {
    const y = g.standAt(x, z), top = y + h * (0.92 + random() * 0.16), zone = house.yardAt(x, z);
    b.box(b.batch(zone, { finish: 'pine', color: pegs }), [x - 0.017, y - 0.12, z - 0.017], [x + 0.017, top, z + 0.017], { ...LOOSE, bevel: 0.003 });
    return [x, top - 0.05, z];
  });
  for (let k = 0; k + (closed ? 0 : 1) < heads.length; k++) { const p = heads[k]!, q = heads[(k + 1) % heads.length]!, zone = house.yardAt((p[0] + q[0]) / 2, (p[2] + q[2]) / 2); b.tube(b.batch(zone, { finish: 'cotton', color }), [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.012, (p[2] + q[2]) / 2], q], 0.0035, { segments: 4, caps: false }); }
}

/** Steel that stands out of a flat roof, because a column was meant to go on there. */
export function buildStarterBars(g: Garden, { item }: Entry): void {
  const { b, house } = g, { at, y, n = 4, h = 1.1, w = 0.34, color = '#7d4a33' } = item as unknown as StarterBars, zone = house.yardAt(at[0], at[1]), rust = b.batch(zone, { finish: 'blackMetal', color }), base = y ?? g.standAt(at[0], at[1]), random = g.random(0, 'bars');
  b.place([at[0], base, at[1]], 0, () => {
    b.box(b.batch(zone, { finish: 'concrete', color: '#a5a196' }), [-w / 2 - 0.09, -0.02, -w / 2 - 0.09], [w / 2 + 0.09, 0.09, w / 2 + 0.09], { bevel: 0.012, skip: ['B'] });
    for (let k = 0; k < n; k++) { const a = Math.PI * (0.25 + 2 * k / n), x = Math.cos(a) * w * 0.7, z = Math.sin(a) * w * 0.7, up = h * (0.94 + random() * 0.12), lean = (random() - 0.5) * 0.06; b.tube(rust, [[x, 0.07, z], [x + lean * 0.3, up * 0.55, z], [x + lean, up, z + lean * 0.6]], 0.0135, { segments: b.segments(8, 5) }); }
    b.collider([-w / 2, 0, -w / 2], [w / 2, h, w / 2]);
  });
}
