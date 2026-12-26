import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { PIECES, placeItem } from '../../furniture/registry';
import { insideOutline } from '../../landscape/outline';
import { blend } from '../surfaces';
import { buildBarrier, inPool, wallTopOf } from './barriers';
import type { Entry, Garden, Hard } from './garden';
import { levelled } from './groundwork';
import { isPart } from './parts';
import { centroid, gap, slab } from './shapes';
import { clearOfWalls, withHouse } from './structures';
import { clearInPool, plinth, type Water } from './water';

/** Entries that are ground, water, walls, structures or plants, and have builders of their own. */
/** Paint and chalk on what is there: it stands on nothing of its own. */
const PAINT = new Set(['step-edges', 'chalked-dent', 'track-mark']);
const BUILT = new Set(['path', 'patio', 'driveway', 'turf', 'deck', 'terrace', 'steps', 'stair', 'pool', 'pond', 'rill', 'basin', 'hottub', 'turtle-pool', 'wall-low', 'fence', 'hedge', 'planter', 'garden-beds', 'pergola', 'gazebo', 'greenhouse', 'string-lights', 'climber', 'tree', 'cypress', 'palm', 'shrub', 'cactus', 'flowers', 'rock', 'bed', 'planting', 'grove', 'scatter']);
const ALSO: Readonly<Record<string, string>> = { bench: 'garden-bench' };
/** Room for the pushed-in chairs around a table whose size is given without them. */
const SEATS = 0.32;

/** The nearest place beside whatever path or steps a point lies on, or null where it lies on none. */
function offPath(g: Garden, [x, z]: Vec2, w: number): Vec2 | null {
  const other = (h: Hard): boolean => h.kind !== 'path' && h.kind !== 'steps', need = w / 2 + 0.06;
  if (g.free(x, z, w / 2, other)) return null;
  for (let d = 0.1; d < 2.4; d += 0.1) for (let k = 0; k < 16; k++) { const px = x + Math.cos(k / 8 * Math.PI) * d, pz = z + Math.sin(k / 8 * Math.PI) * d; if (g.onLot(px, pz, 0.15) && g.free(px, pz, need, (h) => h.kind === 'door')) return [px, pz]; }
  return null;
}

/** A block of cut stones in a pool, with water that runs from a bowl in its top over a lip into the pool, on the side where that lies open, the street's first. */
function spill(g: Garden, { item, i }: Entry, [x, z]: Vec2, pool: Water): void {
  const { b } = g, { island, rot } = pool.entry.item, random = g.random(i, 'spill'), [p, q] = (item.path ?? [item.from!, item.to!]).map(([px, pz]): Vec2 => [px!, pz!]) as [Vec2, Vec2], long = gap(p, q), across = item.t ?? 0.25, base = g.standAt(x, z, item.y), top = wallTopOf(g, item, base), way = Math.atan2(-(q[1] - p[1]), q[0] - p[0]);
  const edge = island ? slab(island.at ?? centroid(pool.outline), island.w ?? 1.4, island.d ?? 1.4, rot ?? 0) : null, open = (at: Vec2): boolean => insideOutline(pool.outline, ...at) && !(edge && insideOutline(edge, ...at));
  // Local z points out of the side it runs from.
  const sides = [0, 1, 2, 3].map((k) => { const a = way + k * Math.PI / 2, dir: Vec2 = [Math.sin(a), Math.cos(a)], half = (k % 2 ? long : across) / 2, reach = [0.1, 0.16, 0.22, 0.28].find((r) => open([x + dir[0] * (half + r), z + dir[1] * (half + r)])); return { a, half, wide: k % 2 ? across : long, reach, dir }; }).sort((c, e) => e.dir[1] - c.dir[1]), side = sides.find((s) => s.reach !== undefined);
  const zone = g.zoneOf(pool.outline), { a, half, wide } = side ?? sides[0]!, w = wide / 2, tone = blend(item.color ?? '#b8b2a7', '#a8977d', 0.4), cut = [0, 0.1, 0.2].map((t) => b.batch(zone, { finish: 'concrete', color: blend(tone, '#6d6252', t) })), wet = b.batch(zone, { finish: 'gloss', color: blend(tone, '#4a453c', 0.55) }), water = b.batch(zone, { finish: 'gloss', color: '#dcebea' }, 'glass', false), white = b.batch(zone, { finish: 'gloss', color: '#e6efee' }, 'surface', false);
  b.place([x, 0, z], a * 180 / Math.PI, () => {
    const cap = 0.07, low = base - 0.12, n = Math.max(2, Math.round((top - cap - low) / 0.22)), tall = (top - cap - low) / n;
    b.box(b.batch(zone, { finish: 'concrete', color: '#5d564c' }), [-w + 0.012, low, -half + 0.012], [w - 0.012, top - cap, half - 0.012], { bake: false, skip: ['T', 'B'], collide: true });
    for (let k = 0; k < n; k++) {
      const y0 = low + k * tall, cuts = wide > 0.4 ? [-w, -w + wide * (k % 2 ? 0.36 : 0.63) + (random() - 0.5) * 0.04, w] : [-w, w];
      for (let c = 0; c + 1 < cuts.length; c++) b.box(cut[Math.floor(random() * 3)]!, [cuts[c]! + (c ? 0.003 : 0), y0 + 0.003, -half], [cuts[c + 1]! - (c + 2 < cuts.length ? 0.003 : 0), y0 + tall - 0.003, half], { bevel: 0.007, occlude: false, skip: ['B'] });
    }
    const rim = Math.min(0.09, w * 0.4, half * 0.4), frame = (o: number): Vec2[] => [[-w - o, -half - o], [w + o, -half - o], [w + o, half + o], [-w - o, half + o]];
    b.prism(cut[0]!, frame(0.025), top - cap + 0.003, top, { holes: [frame(-rim)] });
    b.quad(wet, [-w + rim, top - 0.045, half - rim], [wide - 2 * rim, 0, 0], [0, 0, -2 * (half - rim)], { bake: false }); b.quad(water, [-w + rim, top - 0.012, half - rim], [wide - 2 * rim, 0, 0], [0, 0, -2 * (half - rim)], { bake: false });
    if (!side) return;
    const lip = side.reach! - 0.05, m = Math.min(0.15, w * 0.62), from = top + 0.004, out = half + side.reach! + 0.03, fall = (u: number, v: number): Vec3 => [(0.5 - u) * 2 * m * (1 - 0.28 * v) + 0.006 * Math.sin(v * 9 + u * 5), from - (from - pool.surface) * v * v, half + lip + (out - half - lip) * v];
    b.box(cut[2]!, [-m - 0.025, top - 0.045, half + 0.0], [m + 0.025, top - 0.004, half + lip], { bevel: 0.005, bake: false, occlude: false, skip: ['N'] });
    b.quad(water, [-m, from, half + lip], [2 * m, 0, 0], [0, 0, -lip - rim], { bake: false }); b.grid(water, 4, 5, fall);
    for (let s = 0; s < 5; s++) { const u = (s + 0.2 + random() * 0.6) / 5; b.tube(white, [0.1, 0.45, 0.75, 1].map((v) => fall(u, v)), 0.0065, { segments: 5, caps: false, taper: (t) => 0.5 + 0.9 * t }); }
    for (const [dx, r] of [[-m * 0.45, 0.07], [m * 0.4, 0.085]] as const) b.lathe(white, [dx, pool.surface + 0.002, out], [[r, 0], [r * 0.6, 0.012], [r * 0.25, 0.004], [0, 0.01]], 9, 70);
  });
  g.take('wall', slab([x, z], long + 0.08, across + 0.08, way * 180 / Math.PI), i);
}

/** What lies as the ground lies: nobody lays a stone plate under a heap, a stack of pallets or a lorry. */
const LIES: ReadonlySet<string> = new Set(['car', 'track-mark', 'lorry', 'work-van', 'heap', 'pallets', 'crates', 'wood-pile', 'concrete-mixer', 'cable-drum', 'rubble-skip', 'hen-house', 'duck-house', 'cold-frame', 'trial-rails', 'horse-trough', 'rain-post', 'ladder', 'wheelbarrow', 'pot-pyramid', 'washing-line', 'rotary-line', 'log-store', 'compost-bin', 'hive', 'goal', 'scaffold']);

/** Sets everything that stands in the garden as an object: cars, seats, grills, fountains, play sets. */
export function placeObjects(g: Garden, waters: readonly Water[]): void {
  const { b, house, palette } = g, bicycles = g.entries.filter(({ item }) => item.type === 'bicycle' && item.at);
  // Bicycles listed nose to tail, closer than they are long, stand side by side instead.
  const jammed = ({ item }: Entry): boolean => { const a = (item.rot ?? 0) * Math.PI / 180; return bicycles.some(({ item: o }) => { const dx = o.at![0] - item.at![0], dz = o.at![1] - item.at![1], far = Math.hypot(dx, dz); return o !== item && far < 1.75 && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) > far * 0.8; }); };
  for (const entry of g.entries) {
    const at = inPool(g, entry.item), pool = at && waters.find((o) => o.kind !== 'pond' && insideOutline(o.outline, ...at));
    if (at) withHouse(g, entry.item, () => (pool ? spill(g, entry, at, pool) : buildBarrier(g, entry)));
  }
  for (const entry of g.entries) {
    const { item, i } = entry;
    if (BUILT.has(item.type) || isPart(item.type)) continue;
    const type = ALSO[item.type] ?? item.type, def = PIECES[type], [x, z] = item.at ?? [0, 0], turn = (item.rot ?? 0) + (item.type === 'bicycle' && item.at && jammed(entry) ? 90 : 0), pool = waters.find((o) => o.kind !== 'pond' && insideOutline(o.outline, x, z));
    if (!def) { g.problem(`nothing is called ${item.type}`); continue; }
    const w = item.w ?? (item.r ? item.r * 2 : def.size[0]), d = item.d ?? (item.r ? item.r * 2 : def.size[2]), h = item.h ?? def.size[1], y = pool ? Math.max(g.standAt(x, z, item.y), pool.surface + 0.04) : g.standAt(x, z, item.y), seats = type === 'patio-set' && item.r ? 2 * SEATS : 0, [dx, dz] = clearOfWalls(g, [x, z], w + seats, d + seats, turn, y, h), aside = item.type === 'mailbox' ? offPath(g, [x + dx, z + dz], w) : null, stand = pool ? clearInPool(g, pool, [x, z], w / 2) : null, at: Vec2 = stand?.at ?? aside ?? [x + dx, z + dz];
    const level = [...house.levels].sort((p, q) => Math.abs(p.floor - y) - Math.abs(q.floor - y))[0]!.id, { y: _, at: __, rot: ___, ...rest } = item;
    if (pool) plinth(g, pool, at, y, type === 'garden-fountain' ? stand!.r : Math.min(w, d) * 0.38);
    // A car stands as its drive slopes, chalk lies as its path does, and what people put down in a yard lies as the ground does, its uprights still upright; anything else gets a level base.
    const drives = LIES.has(type) && g.slopes(at[0], at[1], g.house.landAt(at[0], at[1])) && y - house.landAt(at[0], at[1]) < 0.2, floor = pool || drives || PAINT.has(type) ? y : levelled(g, at, w, d, turn, y), place = (floor: number): unknown => placeItem({ b, zone: house.covers(level, at[0], at[1]) ? house.zoneAt(level, at[0], at[1]) : house.yardAt(at[0], at[1]), level, item: { ...rest, type, ...(stand && stand.r < w / 2 ? { r: stand.r } : {}) }, at, floor, turn, palette, ceiling: 3, seed: `${house.spec.id}:site:${i}`, luminaires: house.luminaires, items: house.items });
    if (drives) { const e = Math.max(1.2, Math.min(2.4, Math.max(w, d) * 0.36)), fx = (house.landAt(at[0] + e, at[1]) - house.landAt(at[0] - e, at[1])) / (2 * e), fz = (house.landAt(at[0], at[1] + e) - house.landAt(at[0], at[1] - e)) / (2 * e); if (Math.hypot(fx, fz) < 0.004) place(floor); else b.drape((px, pz) => (px - at[0]) * fx + (pz - at[1]) * fz, () => place(floor), Infinity); } else place(floor);
    if (y - g.groundAt(at[0], at[1]) < 0.4) g.take('object', slab(at, w, d, turn), i);
  }
}
