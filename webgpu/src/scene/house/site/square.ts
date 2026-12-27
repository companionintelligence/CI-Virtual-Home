import { plantOf } from '../../foliage/species';
import type { Brush, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { planTown, type Dwelling } from './dwelling';
import type { Site } from './neighbours';
import { farLamp } from './street';
import { SKY, type World } from './world';

/** A public square across the street of a home in a city, with house fronts on its other three sides. */
export interface Square { /** Along the street and away from it, between the fronts: 44 by 36 when left out. */ w?: number; d?: number; /** Metres that its middle lies to the right of the lot's, as one looks out of the front door. */ along?: number; /** Trees on its island, in two rows; 8 when left out. */ trees?: number; /** A small kiosk under the trees, there when left out. */ kiosk?: boolean }
/** The block that it takes with the houses around it, in the street's frame. */
export interface SquareBlock { x0: number; x1: number; z0: number; z1: number; cx: number; w: number; d: number; trees: number; kiosk: boolean; /** Height of the street before it. */ y: number }

/** Depth of the houses at its sides with their yards, the way out at its far corners, the walk before the fronts, the setts around the island. */
const SIDES = 20, CORNER = 5.4, WALK = 3.2, SETTS = 5.4, DEEP = 11, RAISED = 0.11;

export function planSquare(world: World, deep: number): SquareBlock | null {
  const { g, street, front } = world, { square, land } = g.house.spec.lot;
  if (!square) return null;
  const { w = 44, d = 36, along = 0, trees = 8, kiosk = true } = square;
  if (!world.city || !street) { g.problem('only a lot on a street in a city has a square before it'); return null; }
  if (w < 28 || w > 80 || d < 26 || d > 44) { g.problem(`a square of ${w} by ${d} m: it can have 28 to 80 along the street and 26 to 44 away from it`); return null; }
  if (Math.abs(along) > w / 2) { g.problem(`the square lies ${along} m aside, which is more than half its width: the home would not stand on it`); return null; }
  // The street's own x runs to the left of someone who looks out.
  const cx = -along, z0 = front + street.end, block = { x0: cx - w / 2 - SIDES, x1: cx + w / 2 + SIDES, z0, z1: z0 + deep, cx, w, d, trees, kiosk, y: land ? world.level(cx) : g.grade };
  if ([block.x0, cx, block.x1].some((x) => [z0, block.z1].some((z) => world.wet(world.at(x, z), 2)))) { g.problem('the square before the house would lie in the water'); return null; }
  if (Math.abs(land?.street?.climb ?? 0) > 0.01) { g.problem('a square lies level, and this street climbs: leave out one of the two'); return null; }
  // The lot may fall behind the street; the ground across it is made level.
  if (land) world.grade([{ rect: world.rect(block.x0, block.x1, z0, block.z1), y: block.y - 0.02, apart: true, soft: 3 }]);
  return block;
}

/** Puts its houses up: rows at both sides, one across, and one behind that which looks away. */
export function lineSquare(world: World, { x0, x1, z0, z1, cx, w, d }: SquareBlock, sites: Site[]): void {
  const random = world.g.house.random('square'), row = (from: number, to: number, place: (middle: number) => { at: Vec2; turn: number; lies: 'x' | 'z' }, facing: boolean, flank: number): void => {
    const n = Math.max(1, Math.round((to - from) / 8.4)), uneven = Array.from({ length: n }, () => 0.8 + random() * 0.4), sum = uneven.reduce((p, q) => p + q, 0);
    let s = from;
    uneven.forEach((share, k) => {
      const wide = (to - from) * share / sum, plain = planTown(random), storeys = facing ? 3 + Math.floor(random() * 1.8) : plain.storeys, shop = facing && random() < 0.55 ? ['#7c2f2b', '#2f4a3c', '#33475e', '#a8803c', '#5a5148'][Math.floor(random() * 5)]! : null, plan: Dwelling = { ...plain, w: wide, d: DEEP, storeys, h: storeys * 3.15 + 0.7, shop, door: { ...plain.door, x: plain.door.x * wide / plain.w } };
      const { at: [x, z], turn, lies } = place(s + wide / 2), [a, c] = lies === 'x' ? [wide / 2, DEEP / 2] : [DEEP / 2, wide / 2], plot = world.rect(x - a, x + a, z - c, z + c);
      world.built.push(plot); sites.push({ plan, at: world.at(x, z), turn: world.turn + turn, plot, row: 'quarter', ...(facing && { square: k === 0 ? flank : -1 }) });
      s += wide;
    });
  };
  // Those at the sides begin a little back from the street, and leave a way out before the ones across.
  row(z0 + 2.6, z0 + d - CORNER, (z) => ({ at: [cx - w / 2 - DEEP / 2, z], turn: 90, lies: 'z' }), true, 1);
  row(z0 + 2.6, z0 + d - CORNER, (z) => ({ at: [cx + w / 2 + DEEP / 2, z], turn: -90, lies: 'z' }), true, 3);
  row(x0 + 2.6, x1 - 2.6, (x) => ({ at: [x, z0 + d + DEEP / 2], turn: 180, lies: 'x' }), true, -1);
  if (z1 - z0 - d > DEEP * 2 + 8) row(x0 + 2.6, x1 - 2.6, (x) => ({ at: [x, z1 - 3.6 - DEEP / 2], turn: 0, lies: 'x' }), false, -1);
}

/** Its ground and what stands on it. */
export function buildSquare(world: World, { x0, x1, z0, z1, cx, w, d, trees, kiosk, y: grade }: SquareBlock): void {
  const { g } = world, { b, house } = g, random = house.random('on the square'), of = (surface: Surface, kind: 'surface' | 'glass' | 'lens' = 'surface'): Brush => b.batch(SKY, surface, kind, false), plain = { bake: false } as const, simple = b.quality < 1;
  const slabs = of({ finish: 'sidewalk', tint: '#d9d6d0' }), setts = of({ finish: 'cobble', color: '#8d8880' }), flags = of({ finish: 'flagstone', color: '#b3aa9a' }), granite = of({ finish: 'concrete', color: '#a39f98' }), yard = of({ finish: 'pavers', color: '#9a8f82' }), iron = of({ finish: 'blackMetal', color: '#23282a' }), soil = of({ finish: 'gravel', color: '#a08f74' }), timber = of({ finish: 'oak', color: '#7d5c3d' });
  const sheet = (to: Brush, a: number, c: number, e: number, f: number, y: number): void => { if (c - a > 0.05 && f - e > 0.05) b.quad(to, [a, y, f], [c - a, 0, 0], [0, 0, e - f], plain); };
  const kerb = (a: number, c: number, e: number, f: number, y0: number, y1: number, t = 0.16): void => { for (const [p, q, r, s] of [[a, c, e, e + t], [a, c, f - t, f], [a, a + t, e + t, f - t], [c - t, c, e + t, f - t]] as const) b.box(granite, [p, y0, r], [q, y1, s], { ...plain, occlude: false, skip: ['B'] }); };
  const [l, r, near, far] = [cx - w / 2, cx + w / 2, z0, z0 + d], isle = [l + WALK + SETTS, r - WALK - SETTS, near + WALK + 1.6, far - WALK - SETTS] as const, [i0, i1, k0, k1] = isle, top = RAISED + 0.1, low = RAISED - 0.09, mx = cx, mz = (k0 + k1) / 2;
  const clear = (x: number, z: number, radius: number): boolean => world.clearView(world.at(x, z), radius);
  b.place([0, grade, 0], world.turn, () => {
    // The edge of the block, the yards behind the houses, and the walks along the fronts.
    for (const [p, u, v] of [[[x0, -0.06, z1], [x1 - x0, 0, 0], [0, RAISED + 0.06, 0]], [[x1, -0.06, z0], [x0 - x1, 0, 0], [0, RAISED + 0.06, 0]], [[x1, -0.06, z1], [0, 0, z0 - z1], [0, RAISED + 0.06, 0]], [[x0, -0.06, z0], [0, 0, z1 - z0], [0, RAISED + 0.06, 0]]] as [Vec3, Vec3, Vec3][]) b.quad(granite, p, u, v, plain);
    sheet(yard, x0, l, near, far, RAISED - 0.004); sheet(yard, r, x1, near, far, RAISED - 0.004); sheet(yard, x0, x1, far + 0.1, z1, RAISED - 0.004);
    sheet(slabs, l, l + WALK, near, far, RAISED); sheet(slabs, r - WALK, r, near, far, RAISED); sheet(slabs, l + WALK, r - WALK, far - WALK, far + 0.1, RAISED); sheet(slabs, l + WALK, r - WALK, near, near + WALK * 0.5, RAISED);
    const [s0, s1, t0, t1] = [l + WALK, r - WALK, near + WALK * 0.5, far - WALK];
    sheet(setts, s0, i0, t0, t1, low); sheet(setts, i1, s1, t0, t1, low); sheet(setts, i0, i1, t0, k0, low); sheet(setts, i0, i1, k1, t1, low);
    // Kerbs around the setts, and a gutter of long stones beside them.
    for (const [a, c, e, f] of [[s0 - 0.16, s0, t0, t1], [s1, s1 + 0.16, t0, t1], [s0 - 0.16, s1 + 0.16, t1, t1 + 0.16], [s0 - 0.16, s1 + 0.16, t0 - 0.16, t0]] as const) b.box(granite, [a, low - 0.05, e], [c, RAISED + 0.004, f], { ...plain, occlude: false, skip: ['B'] });
    for (const [a, c, e, f] of [[s0, s0 + 0.3, t0, t1], [s1 - 0.3, s1, t0, t1], [s0 + 0.3, s1 - 0.3, t1 - 0.3, t1]] as const) sheet(granite, a, c, e, f, low + 0.004);
    kerb(i0, i1, k0, k1, low - 0.05, top + 0.004, 0.24);
    // The island: flagstones in fields, with bands of granite between the trees.
    sheet(flags, i0 + 0.24, i1 - 0.24, k0 + 0.24, k1 - 0.24, top);
    const each = Math.max(1, Math.ceil(trees / 2)), step = (i1 - i0 - 3) / each, spots = Array.from({ length: each * 2 }, (_, k): Vec2 => [i0 + 1.5 + step * (Math.floor(k / 2) + 0.5), k % 2 ? k1 - 2.9 : k0 + 2.9]).slice(0, trees);
    for (let k = 0; k <= each; k++) { const x = i0 + 1.5 + step * k; sheet(granite, x - 0.15, x + 0.15, k0 + 0.24, k1 - 0.24, top + 0.003); }
    for (const z of [mz - 2.1, mz + 2.1]) sheet(granite, i0 + 0.24, i1 - 0.24, z - 0.15, z + 0.15, top + 0.005);
    spots.forEach(([x, z], k) => {
      if (!clear(x, z, 3.2)) return;
      const p = world.at(x, z); house.plants.push(plantOf('linden', { x: p[0], z: p[1], y: grade + top - 0.04 }, random, { height: 9.2 + random() * 1.8 }));
      // An iron ring around rolled gravel; every other tree has a seat round its trunk.
      b.lathe(soil, [x, top + 0.006, z], [[0.78, 0], [0, 0.002]], simple ? 10 : 20);
      b.lathe(iron, [x, top, z], [[0.85, 0], [0.85, 0.014], [0.76, 0.014], [0.76, 0]], simple ? 12 : 24);
      if (k % 2 !== Math.floor(k / 2) % 2) return;
      const n = 8, inner = 0.62, outer = 1.06, at = (a: number, q: number): Vec2 => [x + q * Math.cos(a), z + q * Math.sin(a)];
      for (let q = 0; q < n; q++) {
        const a = (q / n) * 2 * Math.PI, c = ((q + 1) / n) * 2 * Math.PI;
        for (let s = 0; s < 3; s++) { const e = inner + (outer - inner) * (s / 3) + 0.01, f = inner + (outer - inner) * ((s + 1) / 3) - 0.01; b.prism(timber, [at(a, e), at(c, e), at(c, f), at(a, f)], top + 0.41, top + 0.45, { ...plain, bottom: true }); }
        b.box(iron, [x + 0.84 * Math.cos(a) - 0.02, top, z + 0.84 * Math.sin(a) - 0.02], [x + 0.84 * Math.cos(a) + 0.02, top + 0.41, z + 0.84 * Math.sin(a) + 0.02], { ...plain, occlude: false, skip: ['B'] });
      }
    });

    // In the middle a drinking fountain of stone, and lamps at the corners of the island and along the walks.
    if (clear(mx, mz, 1)) {
      b.lathe(granite, [mx, top, mz], [[1.15, 0], [1.15, 0.14], [0.8, 0.14], [0.8, 0.28], [0.3, 0.3], [0.24, 0.42], [0.22, 0.86], [0.3, 0.94], [0.62, 1.04], [0.64, 1.12], [0.57, 1.12], [0.42, 1.05], [0, 1.03]], simple ? 14 : 28);
      b.lathe(iron, [mx, top + 1.03, mz], [[0.075, 0], [0.06, 0.1], [0.035, 0.16], [0.035, 0.42], [0.06, 0.45], [0.05, 0.52], [0, 0.55]], 14);
      b.lathe(of({ finish: 'gloss', color: '#4d6468' }), [mx, top + 1.095, mz], [[0.56, 0], [0, 0.001]], 20);
      for (const s of [-1, 1]) b.tube(iron, [[mx + s * 0.03, top + 1.33, mz], [mx + s * 0.14, top + 1.36, mz], [mx + s * 0.2, top + 1.33, mz], [mx + s * 0.21, top + 1.27, mz]], 0.014, { segments: 6 });
    }
    for (const [x, z] of [[i0 + 0.8, k0 + 0.8], [i1 - 0.8, k0 + 0.8], [i0 + 0.8, k1 - 0.8], [i1 - 0.8, k1 - 0.8], [cx, far - WALK + 0.5]] as const) if (clear(x, z, 0.6)) farLamp(b, [x, z === far - WALK + 0.5 ? RAISED : top, z], 4.6);
    // Posts keep cars from driving in from the street; between two pairs there is room for one that delivers.
    for (let x = s0 + 0.4; x < s1; x += 1.7) if (Math.min(Math.abs(x - (s0 + i0) / 2), Math.abs(x - (i1 + s1) / 2)) > 1.8 && clear(x, near + 1.1, 0.3)) b.lathe(iron, [x, RAISED, near + 1.1], [[0.085, 0], [0.085, 0.06], [0.06, 0.09], [0.052, 0.72], [0.075, 0.76], [0.075, 0.8], [0.055, 0.87], [0, 0.91]], simple ? 8 : 14);
    if (kiosk && clear(i1 - step * 0.5 - 1.5, mz, 1.6)) stall(i0 + 1.5 + step * (each - 0.5), mz);
    // Chairs of a café before the fronts across.
    for (let k = 0; k < (simple ? 2 : 5); k++) table(cx - w * 0.22 + k * 1.75, far - 1.5);
  });

  /** An eight-sided kiosk with counters under raised shutters and a roof of zinc. */
  function stall(x: number, z: number): void {
    const green = of({ finish: 'gloss', color: '#2f4a3c' }), zinc = of({ finish: 'seamMetal', color: '#8d9698' }), glow = of({ finish: 'gloss', color: '#f4e2c0' }, 'lens'), dark = of({ finish: 'gloss', color: '#171c1c' }), R = 1.35, n = 8, ring = (q: number, r: number): Vec2 => [x + r * Math.cos((q + 0.5) / n * 2 * Math.PI), z + r * Math.sin((q + 0.5) / n * 2 * Math.PI)];
    b.lathe(granite, [x, top, z], [[R + 0.12, 0], [R + 0.12, 0.1], [0, 0.1]], 8);
    for (let q = 0; q < n; q++) {
      const [ax, az] = ring(q, R), [cx_, cz] = ring(q + 1, R), long = Math.hypot(cx_ - ax, cz - az), turn = Math.atan2(-(cz - az), cx_ - ax) * 180 / Math.PI;
      b.place([ax, top + 0.1, az], turn, () => {
        const open = q % 2 === 0;
        b.box(green, [0, 0, -0.05], [long, 0.98, 0], { ...plain, skip: ['B'] }); b.box(green, [0.1, 0.12, 0], [long - 0.1, 0.86, 0.018], { ...plain, skip: ['N'] });
        b.box(green, [0, 2.12, -0.05], [long, 2.4, 0], plain); for (const px of [0, long - 0.07]) b.box(green, [px, 0.98, -0.05], [px + 0.07, 2.12, 0.012], plain);
        b.quad(dark, [0.07, 0.98, -0.04], [long - 0.14, 0, 0], [0, 1.14, 0], plain);
        if (open) { b.box(timber, [0.03, 0.96, -0.04], [long - 0.03, 1, 0.26], plain); b.quad(glow, [0.16, 1.96, -0.03], [long - 0.32, 0, 0], [0, 0.07, 0], plain); b.place([0, 2.12, 0.01], 0, () => b.box(green, [0.06, -0.015, 0], [long - 0.06, 0.015, 0.75], plain), { pitch: -14 }); for (let s = 0; s < 6; s++) b.box(of({ finish: 'paper', color: ['#c9b48a', '#8a4a40', '#d8d3c4', '#506c86'][Math.floor(random() * 4)]! }), [0.14 + s * (long - 0.3) / 6, 1.02, -0.03], [0.14 + (s + 0.8) * (long - 0.3) / 6, 1.24 + random() * 0.08, -0.01], plain); }
        else for (let s = 1; s < 3; s++) b.box(green, [long * s / 3 - 0.014, 0.98, -0.04], [long * s / 3 + 0.014, 2.12, 0], plain);
      });
    }
    b.lathe(zinc, [x, top + 2.5, z], [[R + 0.3, 0], [R + 0.32, 0.05], [R * 0.72, 0.3], [R * 0.3, 0.62], [0.1, 0.74], [0.09, 0.84], [0.14, 0.9], [0.1, 0.98], [0, 1.06]], 8);
    b.lathe(green, [x, top + 2.4, z], [[0, 0.1], [R, 0.09], [R + 0.3, 0.1]].map(([p, q]): Vec2 => [p!, q!]), 8);
  }

  function table(x: number, z: number): void {
    const enamel = of({ finish: 'gloss', color: '#d9d2bf' }), seat = of({ finish: 'gloss', color: '#5d7a5a' });
    b.cylinder(enamel, [x, RAISED + 0.71, z], [x, RAISED + 0.735, z], 0.32, { segments: 16 }); b.cylinder(iron, [x, RAISED + 0.02, z], [x, RAISED + 0.71, z], 0.022, { segments: 8, bevel: 0 }); b.cylinder(iron, [x, RAISED, z], [x, RAISED + 0.025, z], 0.2, { segments: 12, bevel: 0.004 });
    for (const s of [-1, 1]) b.place([x + s * 0.58, RAISED, z + (random() - 0.5) * 0.2], s * -90 + (random() - 0.5) * 40, () => {
      b.box(seat, [-0.2, 0.44, -0.2], [0.2, 0.465, 0.2], { ...plain, bevel: 0.006 });
      for (const [px, pz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]] as const) b.box(iron, [px - 0.01, 0, pz - 0.01], [px + 0.01, pz < 0 ? 0.86 : 0.44, pz + 0.01], { ...plain, occlude: false, skip: ['B'] });
      for (const y of [0.62, 0.74]) b.box(seat, [-0.2, y, -0.195], [0.2, y + 0.07, -0.18], plain);
    });
  }
}
