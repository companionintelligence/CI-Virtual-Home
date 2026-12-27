import type { Brush, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { SquareBlock } from './square';
import { LAWN_COLOR, plantOf, type SpeciesName } from '../../foliage/species';
import { CAR_COLORS, distantCar } from '../../furniture/parts/d/car';
import { DOCK_ROW } from './docks';
import { planBlock, planTown, type Dwelling } from './dwelling';
import type { Site } from './neighbours';
import { along, gap, lengthOf } from './shapes';
import { farLamp } from './street';
import { SKY, type World } from './world';

type Random = () => number;
/** A block of the city between four streets with its pavement, in the frame of the home's street. */
export interface Quarter { x0: number; x1: number; z0: number; z1: number; use: 'terraces' | 'towers' | 'park'; /** Side on which the street toward the home runs: 1 is +z. */ side: 1 | -1; /** A part of it given to parked cars. */ court: { x0: number; x1: number } | null }

/** Ground that the houses behind the home take with their front gardens, and those across its street with their yards. */
export const BACK_ROW = 26.8, FAR_ROW = 22.8, PAVEMENT = 2.6;
/** The same for the houses on the far bank of a walled river: a promenade, the houses, their yards. */
const SHORE_ROW = 28, PROMENADE = 3.4;
export const LANE = 8.6, DEEP = 37;
const WIDE = 52;
/** Past this the land itself shows the city, metres from the middle of the lot. */
const LAID = 124;
/** Houses line the home's street this far, and a little more. */
const ROW_END = 118;
/** Ground of a quarter over the streets around it. */
const RAISED = 0.11;

/** Lays the blocks of the city out: a grid behind the houses at the home's back, and another behind those across its street. */
export function planQuarters(world: World, random: Random, square: SquareBlock | null = null): Quarter[] {
  const { front, street, shores } = world, out: Quarter[] = [], across = front + (street?.end ?? 0);
  const lay = (x0: number, x1: number, z0: number, z1: number, side: 1 | -1): void => {
    if (Math.hypot(Math.max(x0, -x1, 0), Math.max(z0, -z1, 0)) > LAID) return;
    // Only its stretch on dry land.
    const n = 6, dry = Array.from({ length: n + 1 }, (_, i) => [0, 0.33, 0.67, 1].every((v) => !world.wet(world.at(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * v), 3) && !shores.some((s) => s.edge === 'bank' && bankOf(world, s.far, x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * v) < 17)));
    let from = 0, best: [number, number] = [0, 0];
    for (let i = 0; i <= n; i++) { if (!dry[i]) { from = i + 1; continue; } if (i - from > best[1] - best[0]) best = [from, i]; }
    const a = x0 + (x1 - x0) * best[0] / n, c = x0 + (x1 - x0) * best[1] / n;
    if (c - a < 20) return;
    const r = random(), middle = Math.hypot((a + c) / 2, (z0 + z1) / 2), /** Behind a dock the town is as low as its sheds. */ low = side > 0 && shores.some((s) => s.farBank === 'docks'), use = low ? 'terraces' : r < 0.14 ? 'park' : z1 - z0 < 30 || c - a < 30 || r < (middle > 95 ? 0.66 : 0.42) ? 'towers' : 'terraces';
    const court = use === 'towers' && c - a > 36 && random() < 0.55 ? 16.4 : 0;
    out.push({ x0: a, x1: c, z0, z1, use, side, court: court === 0 ? null : random() < 0.5 ? { x0: a + PAVEMENT, x1: a + PAVEMENT + court } : { x0: c - PAVEMENT - court, x1: c - PAVEMENT } });
  };
  const row = (z0: number, z1: number, side: 1 | -1, phase: number): void => { for (let x = -3 * (WIDE + LANE) + phase; x < LAID; x += WIDE + LANE) lay(x, x + WIDE, z0, z1, side); };
  const back = backLine(world), phases = [0, 1].map(() => (random() - 0.5) * WIDE) as [number, number];
  if (back !== null) for (let z = back - LANE; z > -LAID; z -= DEEP + LANE) row(z - DEEP, z, 1, phases[0]);
  for (let z = across + FAR_ROW + LANE; z < LAID; z += DEEP + LANE) {
    if (!square || z > square.z1 - 1) { row(z, z + DEEP, -1, phases[1]); continue; }
    // What a square leaves of the blocks beside it.
    for (let x = -3 * (WIDE + LANE) + phases[1]; x < LAID; x += WIDE + LANE) for (const [x0, x1] of [[x, Math.min(x + WIDE, square.x0 - LANE)], [Math.max(x, square.x1 + LANE), x + WIDE]] as const) if (x1 - x0 > 20) lay(x0, x1, z, z + DEEP, -1);
  }
  // Beyond the last houses of the home's own street.
  for (const s of [-1, 1]) for (const [z0, z1] of [[-front - BACK_ROW, front], [across, across + FAR_ROW]] as const) lay(Math.min(s * ROW_END, s * (ROW_END + WIDE)), Math.max(s * ROW_END, s * (ROW_END + WIDE)), z0, z1, 1);
  return out;
}

/** Where the first street behind the home begins, in the frame of its own; null where water or a park closes the view. */
function backLine(world: World): number | null {
  const at = (z: number): boolean => world.wet(world.at(0, z));
  if (!at(-world.front - 8)) return -world.front - BACK_ROW;
  let z = -world.front - 8;
  while (at(z) && z > -LAID) z -= 0.5;
  if (z <= -LAID) return null;
  return z - (world.shores.some((s) => s.farBank === 'houses') ? SHORE_ROW : world.shores.some((s) => s.farBank === 'docks') ? DOCK_ROW : 17);
}

/** Metres from a point of the street's frame to a bank. */
function bankOf(world: World, line: readonly Vec2[], x: number, z: number): number {
  const p = world.at(x, z);
  let best = Infinity;
  for (const q of line) best = Math.min(best, gap(p, q));
  return best;
}

/** Puts houses and taller blocks into the quarters. */
export function fillQuarters(world: World, quarters: readonly Quarter[], sites: Site[], random: Random): void {
  const put = (plan: Dwelling, x: number, z: number, facing: 1 | -1): void => {
    const plot = world.rect(x - plan.w / 2, x + plan.w / 2, z - plan.d / 2, z + plan.d / 2);
    if (!world.open(plot, -0.05)) return;
    world.built.push(plot);
    sites.push({ plan, at: world.at(x, z), turn: world.turn + (facing > 0 ? 0 : 180), plot, row: 'quarter' });
  };
  for (const { x0, x1, z0, z1, use, court } of quarters) {
    if (use === 'terraces') for (const facing of [1, -1] as const) {
      // Two rows back to back, wall to wall from corner to corner.
      const from = x0 + PAVEMENT + 0.5, to = x1 - PAVEMENT - 0.5, n = Math.round((to - from) / 8.7), uneven = Array.from({ length: n }, () => 0.78 + random() * 0.44), sum = uneven.reduce((p, q) => p + q, 0);
      let x = from;
      for (const share of uneven) {
        const plan = planTown(random), w = (to - from) * share / sum, d = Math.min(plan.d, 12);
        put({ ...plan, w, d, door: { ...plan.door, x: plan.door.x * w / plan.w } }, x + w / 2, facing > 0 ? z1 - PAVEMENT - 1 - d / 2 : z0 + PAVEMENT + 1 + d / 2, facing);
        x += w;
      }
    }
    if (use !== 'towers') continue;
    const from = court && court.x0 < x0 + 5 ? court.x1 : x0 + PAVEMENT, to = court && court.x1 > x1 - 5 ? court.x0 : x1 - PAVEMENT, n = to - from > 40 && random() < 0.6 ? 2 : 1, deep = z1 - z0 - 2 * PAVEMENT - 5, middle = Math.hypot((x0 + x1) / 2, (z0 + z1) / 2);
    for (let k = 0; k < n; k++) {
      const plan = planBlock(random), w = Math.min(plan.w, (to - from) / n - 5), d = Math.min(plan.d, deep), storeys = middle < 72 ? Math.min(plan.storeys, 7) : plan.storeys, spare = (deep - d) / 2;
      put({ ...plan, w, d, storeys, h: storeys * 3.1 + 1 }, from + (to - from) * (k + 0.5) / n, (z0 + z1) / 2 + (random() - 0.5) * 1.6 * spare, random() < 0.5 ? 1 : -1);
    }
  }
}

const TREES: readonly SpeciesName[] = ['linden', 'maple', 'birch', 'linden'];

/** The ground of the quarters: pavements, yards, lawns, places for cars, with trees along the streets and cars at their curbs. */
export function buildQuarters(world: World, quarters: readonly Quarter[], sites: readonly Site[], random: Random): void {
  const { g } = world, { b, house, grade } = g, of = (surface: Surface): Brush => b.batch(SKY, surface, 'surface', false), plain = { bake: false } as const, simple = b.quality < 1;
  const lawn = of({ finish: 'lawn', color: LAWN_COLOR }), slabs = of({ finish: 'sidewalk', tint: '#d9d6d0' }), pavers = of({ finish: 'pavers', color: '#9a8f82' }), gravel = of({ finish: 'gravel', color: '#a99c86' }), stone = of({ finish: 'concrete', color: '#a5a29b' }), paint = of({ finish: 'paint', color: '#c9c7c0' }), tar = of({ finish: 'asphalt' });
  const sheet = (to: Brush, x0: number, x1: number, z0: number, z1: number, y = RAISED): void => { if (x1 - x0 > 0.05 && z1 - z0 > 0.05) b.quad(to, [x0, y, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1], plain); };
  const tree = (x: number, z: number, kinds: readonly SpeciesName[], tall: number): void => {
    const p = world.at(x, z);
    if (Math.hypot(...p) > 150 || sites.some(({ plot: q }) => p[0] > q.x - 1.4 && p[0] < q.x + q.w + 1.4 && p[1] > q.z - 1.4 && p[1] < q.z + q.d + 1.4)) return;
    house.plants.push(plantOf(kinds[Math.floor(random() * kinds.length)]!, { x: p[0], z: p[1], y: grade + RAISED - 0.03 }, random, { height: tall * (0.75 + random() * 0.5) }));
  };
  const car = (x: number, z: number, turn: number): void => { if (Math.hypot(x, z) < (simple ? 70 : 104)) b.place([x, 0, z], turn + (random() < 0.5 ? 180 : 0), () => distantCar(b, SKY, Math.floor(random() * 3), CAR_COLORS[Math.floor(random() * CAR_COLORS.length)]!, Math.hypot(x, z))); };
  const draw = ({ x0, x1, z0, z1, use, side, court }: Quarter): void => {
    const walk = use === 'terraces' ? PAVEMENT + 1 : PAVEMENT, w = x1 - x0, d = z1 - z0, near = Math.hypot(Math.max(x0, -x1, 0), Math.max(z0, -z1, 0)), roll = random();
    for (const [a, c, e, f] of [[x0, x1, z0, z0 + walk], [x0, x1, z1 - walk, z1], [x0, x0 + PAVEMENT, z0 + walk, z1 - walk], [x1 - PAVEMENT, x1, z0 + walk, z1 - walk]] as const) sheet(slabs, a, c, e, f);
    const y = -0.06, h = RAISED - y;
    b.quad(stone, [x0, y, z1], [w, 0, 0], [0, h, 0], plain); b.quad(stone, [x1, y, z0], [-w, 0, 0], [0, h, 0], plain); b.quad(stone, [x1, y, z1], [0, 0, -d], [0, h, 0], plain); b.quad(stone, [x0, y, z0], [0, 0, d], [0, h, 0], plain);
    const [i0, i1, k0, k1] = [court && court.x0 < x0 + 5 ? court.x1 : x0 + PAVEMENT, court && court.x1 > x1 - 5 ? court.x0 : x1 - PAVEMENT, z0 + walk, z1 - walk];
    sheet(use === 'terraces' ? (roll < 0.7 ? lawn : pavers) : use === 'park' || roll < 0.72 ? lawn : slabs, i0, i1, k0, k1, RAISED - 0.006);
    if (court) {
      // Two rows of bays with a way between them.
      sheet(tar, court.x0, court.x1, k0, k1, RAISED - 0.01);
      for (let z = k0 + 1.2; z < k1 - 2.6; z += 2.6) for (const s of [0, 1]) {
        const x = s === 0 ? court.x0 : court.x1 - 4.9;
        if (near < 90) sheet(paint, x, x + 4.9, z - 0.05, z + 0.05, RAISED + 0.008);
        if (random() < 0.6) car(x + 2.45, z + 1.3, 90);
      }
    }
    if (use === 'park') {
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      sheet(gravel, i0, i1, cz - 1.1, cz + 1.1, RAISED + 0.004); sheet(gravel, cx - 1.1, cx + 1.1, k0, k1, RAISED + 0.008);
      for (let k = 0; k < (simple ? 7 : 12); k++) { const x = i0 + 2 + random() * (i1 - i0 - 4), z = k0 + 2 + random() * (k1 - k0 - 4); if (Math.abs(x - cx) > 2.4 && Math.abs(z - cz) > 2.4) tree(x, z, [...TREES, 'oak'], 9); }
    } else {
      if (use === 'towers') sheet(slabs, (i0 + i1) / 2 - 1.3, (i0 + i1) / 2 + 1.3, k0, k1, RAISED);
      for (let k = 0; k < (use === 'towers' ? 5 : 4); k++) tree(i0 + 2 + random() * (i1 - i0 - 4), use === 'towers' ? k0 + 1.5 + random() * (k1 - k0 - 3) : (z0 + z1) / 2 + (random() - 0.5) * 2.5, use === 'towers' ? TREES : ['birch', 'cherry', 'apple', 'maple'], use === 'towers' ? 8 : 5);
    }
    // Trees and cars along the curbs, and the line down the middle of the streets nearest the home.
    for (const z of [z0 + 0.9, z1 - 0.9]) for (let x = x0 + 5 + random() * 4; x < x1 - 4; x += 10 + random() * 4) if (random() < 0.62) tree(x, z, TREES, 7.5);
    for (const z of [z0 - 1.05, z1 + 1.05]) for (let x = x0 + 5; x < x1 - 4; x += 5.7) if (random() < 0.34) car(x, z, 90);
    // Lamps on both pavements of the nearest streets, one side set against the other.
    if (near < 58) for (const [z, from] of [[z0 + 0.5, 6], [z1 - 0.5, 17]] as const) for (let x = x0 + from; x < x1 - 2; x += 23) farLamp(b, [x, RAISED, z]);
    const m = side > 0 ? z1 + LANE / 2 : z0 - LANE / 2;
    if (near < 100) { for (let x = x0; x < x1 - 2; x += 7) sheet(paint, x, x + 2.6, m - 0.05, m + 0.05, 0.03); for (let z = z0 + 2; z < z1 - 2; z += 7) sheet(paint, x1 + LANE / 2 - 0.05, x1 + LANE / 2 + 0.05, z, z + 2.6, 0.03); }
  };
  b.place([0, grade, 0], world.turn, () => {
    quarters.forEach(draw);
    // The pavement of the first street behind the home.
    const back = -world.front - BACK_ROW;
    if (backLine(world) === back) { sheet(slabs, -ROW_END + 4, ROW_END - 4, back, back + PAVEMENT); b.quad(stone, [ROW_END - 4, -0.06, back], [8 - 2 * ROW_END, 0, 0], [0, RAISED + 0.06, 0], plain); }
  });
  promenades(world, sites, slabs, lawn, of({ finish: 'brick', color: '#8d5b48' }), tree);
}

/** A walk along the far bank of a walled river, the gardens of the houses behind it, and the pavement at their back. */
function promenades(world: World, sites: readonly Site[], slabs: Brush, lawn: Brush, stone: Brush, tree: (x: number, z: number, kinds: readonly SpeciesName[], tall: number) => void): void {
  const { b, grade } = world.g, plain = { bake: false } as const;
  for (const { far, farBank } of world.shores) if (farBank === 'houses') {
    const long = lengthOf(far), from = Math.max(0, long / 2 - 140), n = Math.ceil((Math.min(long, long / 2 + 140) - from) / 7), edge = (s: number, by: number, y: number): Vec3 => { const { at, dir } = along(far, s); return [at[0] + dir[1] * by, y, at[1] - dir[0] * by]; };
    for (const [to, near, away, y] of [[slabs, 0.3, PROMENADE, 0.05], [lawn, PROMENADE, SHORE_ROW - PAVEMENT, 0.03], [slabs, SHORE_ROW - PAVEMENT, SHORE_ROW, 0.05]] as const) for (let k = 0; k < n; k++) {
      const s = from + k * 7, e = Math.min(long, s + 7), quad = [edge(s, near, grade + y), edge(e, near, grade + y), edge(e, away, grade + y), edge(s, away, grade + y)];
      b.polygon(to, quad, plain);
    }
  }
  for (const { row, plan, at, turn, ahead = 0 } of sites) {
    if (row !== 'shore' || plan.kind !== 'town') continue;
    const front = plan.d / 2, x = plan.door.x, w = plan.w / 2 + 0.15, behind = SHORE_ROW - PAVEMENT - ahead - plan.d, a = turn * Math.PI / 180, spot = (u: number, v: number): Vec2 => world.local([at[0] + u * Math.cos(a) + v * Math.sin(a), at[1] - u * Math.sin(a) + v * Math.cos(a)]);
    b.place([at[0], grade, at[1]], turn, () => {
      b.quad(slabs, [x - 0.7, 0.045, front + ahead - PROMENADE], [1.4, 0, 0], [0, 0, PROMENADE - ahead], plain);
      if (behind > 2) b.box(stone, [w - 0.11, -0.1, -front - behind], [w + 0.11, 1.5, -front], { bake: false, occlude: false, skip: ['B'] });
    });
    tree(...spot(-Math.sign(x || 1) * plan.w * 0.3, front + ahead - PROMENADE + 0.9), TREES, 7);
    if (behind > 4) tree(...spot(0, -front - behind * 0.6), ['birch', 'cherry', 'maple'], 5);
  }
}
