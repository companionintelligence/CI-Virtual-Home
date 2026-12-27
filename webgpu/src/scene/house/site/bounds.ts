import type { MeshBuilder, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { distanceToOutline } from '../../landscape/outline';
import { raiseBarrier, closes } from './barriers';
import type { Garden, Item } from './garden';
import type { RiverBank } from '../parts';
import { plainStyle } from './paving';
import { along, gap, lengthOf, resample, toward, type Outline } from './shapes';
import type { Site } from './neighbours';
import { REACH, SKY, type Shore, type World } from './world';

type Random = () => number;
/** Numbers of the barriers that no spec lists. */
const OWN = 9000;
/** Width of the way left open between the wall of the house and the fence that turns in to it. */
const GATEWAY = 1.25;
/** One side of the house as seen from the street: which it is, how far out its wall stands and where the fence beside it starts. */
interface Flank { s: number; wall: number; from: number }

/** What stands on the line between two plots where the spec draws nothing. */
function closure(g: Garden, { context }: World, random: Random): Partial<Item> & { type: string } {
  const plain = plainStyle(g), hedge = { type: 'hedge', h: 1.7 + random() * 0.3, w: 0.7 } as const;
  switch (context) {
    case 'city': return { type: 'wall-low', h: 1.9, t: 0.24, surface: 'brick', ...(plain ? { cap: '#8f8c86', color: '#958a7f' } : { cap: '#b9b1a2' }) };
    case 'rural': case 'forest': return { type: 'fence', style: 'post-rail', h: 1.15, color: '#75624d' };
    case 'hillside': return { type: 'wall-low', h: 0.85, t: 0.42, surface: 'stone', cap: '#b3a78f' };
    case 'desert': return { type: 'wall-low', h: 1.25, t: 0.3, surface: 'stucco', color: '#c6a07c', cap: '#b98f6c' };
    default: return random() < 0.4 ? hedge : plain ? { type: 'fence', style: 'slat-h', h: 1.7, color: '#80715f' } : { type: 'fence', style: 'privacy', h: 1.75, color: '#8b7d6b' };
  }
}

/** Closes the back garden along the lot line wherever nothing in the spec does, leaving gaps for ways out and the water. */
export function closeLot(world: World): void {
  if (world.g.house.spec.lot.open) return;
  const { g, half, front } = world, { house } = g, random = house.random('bounds'), near = Math.max(...house.levels[0]!.spec.footprint.flatMap((r) => [world.local([r.x, r.z])[1], world.local([r.x + r.w, r.z + r.d])[1]])) - 0.6;
  const walls = g.hard.filter((h) => h.kind === 'wall' && g.entries.some(({ item, i }) => i === h.i && closes(item))), ways = g.hard.filter((h) => h.kind === 'path' || h.kind === 'steps' || (h.kind === 'paving' && g.entries.some(({ item, i }) => i === h.i && item.type === 'driveway')));
  const open = (p: Vec2): boolean => !walls.some((h) => distanceToOutline(h.outline, p[0], p[1]) < 1.5) && !ways.some((h) => distanceToOutline(h.outline, p[0], p[1]) < 0.4) && !world.wet(p, 2.4 + world.strays) && !g.hard.some((h) => h.kind === 'house' && distanceToOutline(h.outline, p[0], p[1]) < 0.7);
  // It ends at the shore of a lake that the country has.
  const sea = house.land ? world.country?.level ?? null : null, dry = ([x, z]: Vec2): boolean => sea === null || house.landAt(x, z) > sea + 0.12;
  // Beside the house the fence starts at the front of its outermost wing and turns in to the wall there, but for a gateway.
  const rects = house.levels.filter((l) => l.floor - g.grade < 2.1).flatMap((l) => l.spec.footprint).map((r) => { const [a, c] = [world.local([r.x, r.z]), world.local([r.x + r.w, r.z + r.d])]; return { x0: Math.min(a[0], c[0]), x1: Math.max(a[0], c[0]), z0: Math.min(a[1], c[1]), z1: Math.max(a[1], c[1]) }; }).filter((r) => r.z1 - r.z0 > 1.5);
  const [west, east] = [-1, 1].map((s) => { const reach = (r: typeof rects[number]): number => (s > 0 ? r.x1 : -r.x0), wing = [...rects].sort((a, c) => reach(c) - reach(a) || c.z1 - a.z1)[0]; return { s, wall: wing ? reach(wing) : Infinity, from: wing ? Math.min(near, wing.z1 - 0.6) : near }; }) as [Flank, Flank];
  const gateway = ({ s, wall, from }: Flank, x: number): Vec2 | null => {
    if (x - wall - GATEWAY < 0.8) return null;
    const line = resample([world.at(s * (wall + 0.6), from), world.at(s * x, from)], 0.3).slice(0, -2);
    return line.every((p) => !world.wet(p, 2.4 + world.strays) && !g.hard.some((h) => h.kind !== 'door' && distanceToOutline(h.outline, p[0], p[1]) < (h.kind === 'house' ? 0.15 : 0.35))) ? world.at(s * (wall + GATEWAY), from) : null;
  };
  // Toward a view stands what one sees through.
  const view = house.land && world.country && world.country.made.kind !== 'plain' ? world.country.to : null, toward = (side: number): boolean => { if (!view) return false; const [o, p] = [world.at(0, 0), world.at(side === 1 ? 0 : side === 0 ? -1 : 1, side === 1 ? -1 : 0)]; return (p[0] - o[0]) * view[0] + (p[1] - o[1]) * view[1] > 0.75; };
  for (const side of [0, 1, 2]) {
    const usual = closure(g, world, random), kind = toward(side) ? { type: 'fence', style: 'post-rail', h: 1.05, color: '#75624d' } as const : usual, off = kind.type === 'hedge' ? 0.3 : 0.14, x = half + off, z = -front - off, [from, to] = ([[[-x, west.from], [-x, z]], [[-x, z], [x, z]], [[x, z], [x, east.from]]] as const)[side]!;
    if (gap(from, to) < 1.5) continue;
    const points = resample([world.at(...from), world.at(...to)], 0.4);
    for (let k = 0, n = 0; k < points.length; k++) {
      if (!open(points[k]!) || !dry(points[k]!)) continue;
      let end = k;
      while (end + 1 < points.length && open(points[end + 1]!) && dry(points[end + 1]!)) end++;
      if (gap(points[k]!, points[end]!) > 1.4) {
        const turn = side === 1 || (side === 0 ? k > 0 : end < points.length - 1) ? null : gateway(side === 0 ? west : east, x), line = [points[k]!, points[end]!];
        raiseBarrier(g, { item: { ...kind, path: turn ? (side === 0 ? [turn, ...line] : [...line, turn]) : line } as unknown as Item, i: OWN + side * 100 + n++ });
      }
      k = end;
    }
  }
}

/** Long grass and sedge down a natural bank along the lot, in stretches between which the lawn runs out to the water. */
function fringe({ g: { house }, half, front }: World, { line }: Shore): void {
  const random = house.random(`fringe:${line.length}`), long = lengthOf(line);
  for (let s = random() * 2; s < long;) {
    const length = 3 + random() * 6.5, n = Math.ceil(length / 0.55), from = s, high: Outline = [], low: Outline = [];
    for (let k = 0; k <= n; k++) {
      // Thickest in the middle of a stretch, and ragged all along.
      const { at: [x, z], dir } = along(line, from + length * k / n), full = Math.sqrt(Math.sin(Math.PI * (0.04 + k / n * 0.92))), up = (0.05 + random() * 0.6) * full, down = (0.8 + random() * 0.85) * full;
      high.push([x - dir[1] * up, z + dir[0] * up]); low.push([x + dir[1] * down, z - dir[0] * down]);
    }
    if ([high[0]!, high[n]!].every(([x, z]) => Math.abs(x) < half + 2.5 && Math.abs(z) < front + 2.5)) house.grass.push({ outline: [...high, ...low.reverse()], holes: [], height: 0.3 + random() * 0.2, density: 0.85, kind: 'meadow' });
    s += length + 0.4 + Math.pow(random(), 2) * 3.2;
  }
}

/** What is left of a line of masonry where the river has broken it: a `river-bank` lies there instead. */
function unbroken(g: World['g'], path: readonly Vec3[]): Vec3[][] {
  const banks = g.entries.flatMap(({ item }) => (item.type as string) === 'river-bank' ? [item as unknown as RiverBank] : []);
  let left: Vec3[][] = [[...path]];
  for (const { from, to } of banks) {
    const long = gap(from, to), d: Vec2 = [(to[0] - from[0]) / long, (to[1] - from[1]) / long], along_ = (p: Vec3): number => (p[0] - from[0]) * d[0] + (p[2] - from[1]) * d[1], off = (p: Vec3): number => Math.abs((p[0] - from[0]) * -d[1] + (p[2] - from[1]) * d[0]), low = 0.6, high = long - 0.6;
    left = left.flatMap((line) => {
      const out: Vec3[][] = [];
      let now: Vec3[] = [];
      line.forEach((q, k) => {
        const p = line[k - 1], a = p && along_(p), c = along_(q), near = off(q) < 2;
        // Where a section crosses an end of the bank it stops there, or starts again.
        if (p && near) for (const v of a! < c ? [low, high] : [high, low]) if ((a! - v) * (c - v) < 0) { const t = (v - a!) / (c - a!), m: Vec3 = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], enters = (a! < c) === (v === low); if (enters) { now.push(m); out.push(now); now = []; } else now = [m]; }
        if (!near || c <= low || c >= high) now.push(q);
      });
      out.push(now);
      return out.filter((l) => l.length > 1);
    });
  }
  return left;
}

/** Masonry along the banks of a canal or a walled river, with a coping, ladders down to the water and, in a town, bollards. */
export function buildQuays(world: World): void {
  const { g, half } = world, { b, house } = g, stone: Surface = { finish: 'stoneWall', color: '#8f877a' }, cap: Surface = { finish: 'concrete', color: '#aaa296' };
  for (const shore of world.shores) {
    const { line, far, edge, level, width } = shore;
    if (edge === 'bank') fringe(world, shore);
    if (edge !== 'wall') continue;
    for (const [bank, mine] of [[line, true], [[...far].reverse(), false]] as const) {
      const points = resample(bank, 5).filter(([x, z]) => Math.hypot(x, z) < 250), tops = points.map((p, k) => { const [l] = lefts(points, k); return Math.max(level + 0.45, world.ground(p[0] - l[0] * 0.7, p[1] - l[1] * 0.7)) + 0.05; });
      // The stretch along the lot belongs to the garden's own light.
      const beside = (p: Vec2): boolean => mine && Math.abs(world.local(p)[0]) < half + 3 && Math.hypot(...p) < half + world.front + 4;
      for (let k = 0; k + 1 < points.length;) {
        const own = beside(points[k]!) && beside(points[k + 1]!);
        let end = k + 1;
        while (end + 1 < points.length && (beside(points[end]!) && beside(points[end + 1]!)) === own) end++;
        const zone = own ? house.yardAt(...points[k]!) : SKY, whole = points.slice(k, end + 1).map(([x, z], n): Vec3 => [x, tops[k + n]!, z]);
        for (const path of mine ? unbroken(g, whole) : [whole]) {
          b.sweep(b.batch(zone, stone, 'surface', own), [[-0.36, level - world.g.grade - 1.4], [-0.33, -0.16]], path, { occlude: false });
          b.sweep(b.batch(zone, cap, 'surface', own), [[-0.33, -0.2], [-0.43, -0.2], [-0.43, -0.025], [-0.405, 0], [0.17, 0], [0.19, -0.02], [0.19, -0.3]], path, { occlude: false });
        }
        k = end;
      }
      const long = lengthOf(points), spots = mine ? [0.5 - half * 0.7 / long, 0.5 + half * 0.7 / long] : width < 40 ? [0.5 - 24 / long, 0.5 + 31 / long] : [];
      for (const t of spots) {
        const { at, dir } = along(points, long * t);
        if (mine && unbroken(g, [[at[0] - dir[0] * 0.3, 0, at[1] - dir[1] * 0.3], [at[0] + dir[0] * 0.3, 0, at[1] + dir[1] * 0.3]]).length === 0) continue;
        const y = Math.max(level + 0.45, world.ground(at[0] - dir[1] * 0.7, at[1] + dir[0] * 0.7)) + 0.05, iron = b.batch(mine ? house.yardAt(...at) : SKY, { finish: 'blackMetal', color: '#2b2a28' }, 'surface', false);
        // Local z points over the water.
        b.place([at[0], y, at[1]], Math.atan2(dir[1], -dir[0]) * 180 / Math.PI, () => {
          for (const s of [-1, 1]) b.tube(iron, [[s * 0.2, level - y - 0.7, 0.5], [s * 0.2, -0.12, 0.5], [s * 0.2, 0.04, 0.42], [s * 0.2, 0.05, 0.1]], 0.016, { segments: 6 });
          for (let h = -0.22; h > level - y - 0.6; h -= 0.28) b.cylinder(iron, [-0.2, h, 0.5], [0.2, h, 0.5], 0.011, { segments: 6, caps: false });
          if (world.city) for (const s of [-1, 1]) b.lathe(iron, [s * 2.4, 0, -0.05], [[0.13, 0], [0.135, 0.03], [0.095, 0.05], [0.085, 0.26], [0.12, 0.3], [0.13, 0.35], [0.1, 0.4], [0, 0.415]], 14);
        });
      }
    }
  }
}
/** To the left of travel at a point of a line. */
const lefts = (line: Outline, k: number): [Vec2] => { const a = line[Math.max(0, k - 1)]!, c = line[Math.min(line.length - 1, k + 1)]!, l = gap(a, c) || 1; return [[(c[1] - a[1]) / l, -(c[0] - a[0]) / l]]; };

/** Fences between the plots around the lot and along the fields, far enough away to be simple. */
export function fencePlots(world: World, sites: readonly Site[]): void {
  const { g, context, half, front, street } = world, { b, house } = g, random = house.random('plots');
  const run = (from: Vec2, to: Vec2, draw: (b: MeshBuilder, l: number) => void, bay: number): void => {
    const points = resample([world.at(...from), world.at(...to)], bay);
    for (let k = 0; k + 1 < points.length; k++) {
      const p = points[k]!, q = points[k + 1]!, m = toward(p, q, 0.5), l = gap(p, q);
      if (world.wet(p, 1 + world.strays) || world.wet(q, 1 + world.strays) || !clear(m, l / 2)) continue;
      if (g.house.land) {
        // Posts stay upright on a slope, and what is between them follows it.
        world.drape(() => b.place([p[0], 0, p[1]], Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI, () => draw(b, l)));
        continue;
      }
      const y0 = world.ground(...p), y1 = world.ground(...q);
      b.place([p[0], y0, p[1]], Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI, () => b.place([0, 0, 0], 0, () => draw(b, l), { roll: Math.atan2(y1 - y0, l) * 180 / Math.PI }));
    }
  };
  const lot = g.lot, clear = ([x, z]: Vec2, r: number): boolean => (Math.max(lot.x - x, x - lot.x - lot.w) > r * 0.5 || Math.max(lot.z - z, z - lot.z - lot.d) > 0.05) && !sites.some(({ plan, at }) => gap(at, [x, z]) < Math.min(plan.w, plan.d) * 0.5 + 0.4) && world.clearView([x, z], 0.6);
  if (context === 'suburb' || context === 'waterfront') {
    const shades = ['#8b7d6b', '#7c7061', '#988974', '#98938a'], boards = (color: string) => (at: MeshBuilder, l: number): void => {
      const wood = at.batch(SKY, { finish: 'boardAndBatten', color }, 'surface', false);
      at.box(wood, [0, 0.04, -0.012], [l, 1.72, 0.012], { bake: false, occlude: false, upright: true, skip: ['B', 'E', 'W'] });
      at.box(wood, [-0.045, 0, -0.045], [0.045, 1.8, 0.045], { bake: false, occlude: false, upright: true, skip: ['B'] });
    };
    for (const side of [-1, 1] as const) {
      const row = sites.filter((s) => s.row === 'near' && s.plan.kind === 'house' && Math.sign(world.local(s.at)[0]) === side), edges = row.map(({ plot }) => { const xs = [world.local([plot.x, plot.z])[0], world.local([plot.x + plot.w, plot.z + plot.d])[0]]; return side * Math.max(...xs.map(Math.abs)) + side * 1.3; }).sort((a, c) => Math.abs(a) - Math.abs(c));
      let last = side * (half + 0.14);
      for (const x of edges.slice(0, 5)) {
        const draw = boards(shades[Math.floor(random() * shades.length)]!);
        run([last, -front - 0.14], [x, -front - 0.14], draw, 2.4);
        run([x, -front - 0.14], [x, front - 13], draw, 2.4);
        last = x;
      }
    }
  } else if (context === 'rural' && street) {
    // Rails keep the cattle off the lane.
    const rails = (at: MeshBuilder, l: number): void => {
      const wood = at.batch(SKY, { finish: 'oak', color: '#75624d' }, 'surface', false);
      at.box(wood, [-0.055, -0.1, -0.055], [0.055, 1.2, 0.055], { bake: false, occlude: false, upright: true, skip: ['B'] });
      for (const y of [0.42, 0.74, 1.06]) at.box(wood, [0, y, 0.03], [l, y + 0.09, 0.06], { bake: false, occlude: false, skip: ['E', 'W'] });
    };
    for (const side of [-1, 1] as const) run([side * (half + 0.2), front - 0.1], [side * (half + 130), front - 0.1], rails, 2.9);
    run([-150, front + street.end + 0.3], [150, front + street.end + 0.3], rails, 2.9);
  }
}

/** Barns out in the fields. */
export function buildBarns(world: World): void {
  const { g, front, street } = world, { b, house } = g, random = house.random('barns');
  if (world.context !== 'rural') return;
  for (let k = 0, stood = 0; k < 24 && stood < 2; k++) {
    const w = 9 + random() * 2, d = 14 + random() * 5, h = 3.9 + random() * 0.7, out = stood === 0 && street ? front + street.end + 42 + random() * 40 : -front - 60 - random() * 60, x = (random() < 0.5 ? -1 : 1) * (26 + random() * 60), at = world.at(x, out), turn = world.turn + 90 * Math.round(random() * 3) + (random() - 0.5) * 24, r = Math.hypot(w, d) / 2, plot = { x: at[0] - r, z: at[1] - r, w: 2 * r, d: 2 * r };
    if (Math.abs(x) > REACH || !world.open(plot, 4) || !world.clearView(at, r)) continue;
    world.built.push(plot);
    barn(b, [at[0], Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => world.ground(at[0] + i! * w * 0.45, at[1] + j! * w * 0.45))), at[1]], turn, w, d, h, ['#6d2f27', '#77695a', '#5c4536'][Math.floor(random() * 3)]!);
    stood++;
  }
}
function barn(b: MeshBuilder, at: Vec3, turn: number, w: number, d: number, h: number, color: string): void {
  const walls = b.batch(SKY, { finish: 'boardAndBatten', color }, 'surface', false), base = b.batch(SKY, { finish: 'fieldstone', color: '#8d857a' }, 'surface', false), trim = b.batch(SKY, { finish: 'paintedWood', color: '#cfcabd' }, 'surface', false), metal = b.batch(SKY, { finish: 'seamMetal', color: '#767c7e' }, 'surface', false), dark = b.batch(SKY, { finish: 'paintedWood', color: '#26231f' }, 'surface', false);
  const x = w / 2, z = d / 2, knee = h + w * 0.27, ridge = h + w * 0.42, plain = { bake: false, occlude: false } as const, slope: Vec2[] = [[x + 0.35, h - 0.45], [x * 0.58, knee], [0, ridge], [-x * 0.58, knee], [-x - 0.35, h - 0.45]];
  b.place(at, turn, () => {
    b.box(base, [-x - 0.04, -1.5, -z - 0.04], [x + 0.04, 0.55, z + 0.04], { ...plain, skip: ['B'] });
    b.box(walls, [-x, 0.55, -z], [x, h, z], { ...plain, upright: true, skip: ['B', 'T'] });
    for (const s of [1, -1]) {
      const end: Vec3[] = [[-x, h, s * z], [x, h, s * z], [x * 0.58, knee - 0.08, s * z], [0, ridge - 0.08, s * z], [-x * 0.58, knee - 0.08, s * z]];
      b.polygon(walls, s > 0 ? end : end.reverse(), { bake: false, upright: true });
      // Sliding doors with their braces, and a hatch to the loft.
      b.box(dark, [-1.7, 0, s > 0 ? z : -z - 0.03], [1.7, 3.1, s > 0 ? z + 0.03 : -z], { ...plain, skip: ['B'] });
      for (const q of [-1, 1]) {
        const face = s * (z + 0.05), bars: [Vec2, Vec2][] = [[[q * 0.06, 0.1], [q * 1.62, 3]], [[q * 0.06, 0.12], [q * 1.62, 0.12]], [[q * 0.06, 2.98], [q * 1.62, 2.98]], [[q * 0.1, 0.1], [q * 0.1, 3]], [[q * 1.6, 0.1], [q * 1.6, 3]]];
        b.box(walls, [Math.min(q * 0.04, q * 1.66), 0.06, Math.min(face, face - s * 0.04)], [Math.max(q * 0.04, q * 1.66), 3.04, Math.max(face, face - s * 0.04)], { ...plain, upright: true, skip: ['B'] });
        for (const [p, t] of bars) b.along([p[0], p[1], face], [t[0], t[1], face], (l) => b.box(trim, [-0.07, 0, -0.03], [0.07, l, 0.03], { ...plain, skip: ['T', 'B'] }));
      }
      b.box(dark, [-0.55, h + 0.1, s > 0 ? z : -z - 0.05], [0.55, h + 1.2, s > 0 ? z + 0.05 : -z], plain);
    }
    for (let k = 0; k + 1 < slope.length; k++) {
      const [x0, y0] = slope[k]!, [x1, y1] = slope[k + 1]!, long = d + 0.9;
      b.quad(metal, [x0, y0, long / 2], [0, 0, -long], [x1 - x0, y1 - y0, 0], { bake: false });
      b.quad(metal, [x0, y0 - 0.09, -long / 2], [0, 0, long], [x1 - x0, y1 - y0, 0], { bake: false });
      for (const s of [1, -1]) {
        const face = s * (long / 2 + 0.005), board: Vec3[] = [[x1, y1 - 0.12, face], [x0, y0 - 0.12, face], [x0, y0 + 0.04, face], [x1, y1 + 0.04, face]];
        b.polygon(trim, s > 0 ? board : board.reverse(), { bake: false });
      }
    }
  });
}
