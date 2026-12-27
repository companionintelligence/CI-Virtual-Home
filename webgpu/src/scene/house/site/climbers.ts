import type { Part, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { CELL, climb, climberOver, type Paint, type Trellis } from '../../foliage/climbing';
import { speciesFor, type SpeciesName } from '../../foliage/species';
import { hashOf } from '../../furniture/registry';
import { insideOutline } from '../../landscape/outline';
import { PlaneNoise } from '../../noise';
import { porchesOf } from '../features/porch';
import { SLAB, WALL_OUT } from '../metric';
import { boundsOf, edgeOf, grown, roofsOf, volumesOf, within, type Bounds } from '../roofs/model';
import type { House } from '../context';
import type { Side } from '../types';
import { markOf } from '../shell/outside';
import { lengthwise, OUTWARD } from '../walls';
import type { Garden } from './garden';
import { foliage, leafy } from './planting';
import { disc, gap, mix, toward, turned } from './shapes';
import { pot, potFinish } from './soil';

type Random = () => number;
/** Whether a point lies in what is built. */
export type Built = (x: number, y: number, z: number) => boolean;
const outward = (side: Side): number => OUTWARD[side][0] + OUTWARD[side][2];

/** Walls with the rooms behind them, roofs with their gables, porches, balconies, terraces and the floors of decks. */
export function builtOf(g: Garden): Built {
  const { house } = g, boxes: { plan: Bounds; y0: number; y1: number }[] = [], roofs = roofsOf(house);
  // The box before a stretch of wall, `depth` metres deep from the footprint's edge.
  const before = (side: Side, line: number, from: number, to: number, depth: number, spare: number): Bounds => { const far = line + outward(side) * depth, lo = Math.min(line, far), hi = Math.max(line, far); return grown(lengthwise(side) === 'x' ? { x0: from, x1: to, z0: lo, z1: hi } : { x0: lo, x1: hi, z0: from, z1: to }, spare); };
  for (const { bounds, floor, top } of volumesOf(house)) boxes.push({ plan: grown(bounds, WALL_OUT), y0: g.above(floor, { x: bounds.x0, z: bounds.z0, w: bounds.x1 - bounds.x0, d: bounds.z1 - bounds.z0 }) < 0.9 ? -Infinity : floor - SLAB - 0.04, y1: top });
  for (const p of porchesOf(house)) if (p.roof) boxes.push({ plan: before(p.side, p.line, p.from, p.to, p.depth, 0.3), y0: p.under, y1: p.plate + 0.5 });
  for (const h of house.holes) if (h.bay) boxes.push({ plan: before(h.run.side, h.run.line, h.at - h.w / 2, h.at + h.w / 2, h.bay.depth + WALL_OUT, 0.05), y0: h.sill - 0.9, y1: h.head + 0.5 });
  for (const f of house.spec.features ?? []) if (f.type === 'balcony' || f.type === 'terrace' || f.type === 'loggia') {
    const level = house.level(f.level), run = f.side && house.runs.find((r) => r.level === level && r.side === f.side && r.from < (f.to ?? 0) && r.to > (f.from ?? 0)), plan = f.rect ? boundsOf(f.rect) : run ? before(run.side, run.line, f.from ?? 0, f.to ?? 0, f.depth ?? 1.4, 0) : null;
    if (plan) boxes.push({ plan, y0: level.floor - 0.32, y1: level.floor + 0.01 });
  }
  return (x, y, z) => boxes.some((o) => y > o.y0 && y < o.y1 && within(o.plan, x, z))
    || roofs.some((m) => { const under = m.under(x, z); return (within(m.over, x, z) && y > under - 0.04 && y < m.top(x, z) + 0.04 + (m.type === 'flat' ? m.roof.parapet ?? 0 : 0)) || (m.carriers.length > 0 && y > m.plate - 0.05 && y < under && within(m.walls, x, z)); })
    || g.tops.some((t) => t.kind !== 'floor' && y < t.y + 0.01 && (t.kind === 'terrace' || y > t.y - 0.25) && insideOutline(t.outline, x, z));
}

/** How many metres leaves go to find free wall, the share of the drawn patch that is grown, and how far its rim runs out and in: in wide tongues, and in small ones on those. */
const REACH = 1.3, FULL = 0.9, TONGUES = 0.7, RAGGED = 0.4;
/** A climber as a rectangle on an outside wall: `t` is the world's x or z along it. */
interface Patch { t0: number; t1: number; y0: number; y1: number }
interface Planting { species: SpeciesName; paint: Paint; patches: Patch[]; i: number }
interface Wall { side: Side; /** Where the outside face is: x or z. */ face: number; plantings: Planting[] }

/** Metres that leaves must stand before a wall's face at a point of it; negative where they find no wall, or something in their way. */
function standing(house: House, built: Built, side: Side, face: number): (t: number, y: number) => number {
  const sign = outward(side), level = lengthwise(side) === 'x', at = (t: number, y: number, d: number): boolean => (level ? built(t, y, face + sign * d) : built(face + sign * d, y, t)), shut: (Patch & { hem: number })[] = [], rough = new PlaneNoise(hashOf(`${house.spec.id}:hem:${side}`));
  for (const o of house.holes) if (o.run.side === side && Math.abs(o.run.line + sign * WALL_OUT - face) < 0.05) {
    // Leaves hang over the top of tall glass, here more and there less, and keep clear of shutters.
    const half = o.w / 2 + 0.1 + (o.opening?.shutters ? o.w / 2 : 0), tall = o.head - o.sill > 2 && (o.kind === 'glass' || o.kind === 'window');
    shut.push({ t0: o.at - half, t1: o.at + half, y0: o.sill - 0.08, y1: o.head + (tall ? 0.04 : 0.12), hem: tall ? 0.55 : 0 });
  }
  for (const m of roofsOf(house)) if (m.roof.gableWindow && m.ends[side] === 'gable' && Math.abs(edgeOf(m.walls, side) - face) < 0.05) {
    const [a, c] = level ? [m.walls.x0, m.walls.x1] : [m.walls.z0, m.walls.z1], height = (t: number): number => (level ? m.under(t, face) : m.under(face, t)) - m.plate, peak = Array.from({ length: 41 }, (_, k) => mix(a, c, k / 40)).reduce((p, q) => (height(q) > height(p) + 1e-6 ? q : p)), foot = m.plate + Math.max(0.42, height(peak) * 0.28);
    shut.push({ t0: peak - 0.6, t1: peak + 0.6, y0: foot - 0.12, y1: foot + Math.min(1.15, height(peak) * 0.38) + 0.12, hem: 0 });
  }
  return (t, y) => {
    if (!at(t, y, -0.1) || shut.some((s) => t > s.t0 && t < s.t1 && y > s.y0 && y < s.y1 - s.hem * rough.fbm(t * 1.1, 0.5, 2))) return -1;
    for (const d of [0, 0.05, 0.1]) if (!at(t, y, d + 0.02) && !at(t, y, d + 0.1) && !at(t, y, d + 0.2) && !at(t, y + 0.12, d + 0.12) && !at(t, y - 0.06, d + 0.12) && !at(t - 0.12, y, d + 0.12) && !at(t + 0.12, y, d + 0.12)) return d;
    return -1;
  };
}

/** The climbers of the list. Each covers the wall it is drawn on wherever that is free, or grows in the open where there is no wall. */
export function buildClimbers(g: Garden, built: Built): void {
  const walls: Wall[] = [];
  for (const { item, i } of g.entries) {
    if (item.type !== 'climber') continue;
    const name = typeof item.species === 'string' ? item.species : 'ivy', species = speciesFor(name, 'climber'), h = item.h ?? 2.4;
    if (!species || !item.from || !item.to) { g.problem(species ? `climber ${i} has no line` : `no climber is called ${name}`); continue; }
    const from: Vec2 = [item.from[0]!, item.from[1]!], to: Vec2 = [item.to[0]!, item.to[1]!], paint: Paint = item.color ? (leafy(item.color) ? { leaf: foliage(item.color) } : { bloom: item.color }) : {}, y = item.y === undefined ? g.standAt((from[0] + to[0]) / 2, (from[1] + to[1]) / 2) : g.up(item.y);
    const level = Math.abs(from[1] - to[1]) < Math.abs(from[0] - to[0]), k = level ? 0 : 1, patch: Patch = { t0: Math.min(from[k]!, to[k]!), t1: Math.max(from[k]!, to[k]!), y0: y, y1: y + h }, found = wallOf(g.house, built, patch, (from[1 - k]! + to[1 - k]!) / 2, level);
    if (!found) { standalone(g, built, { species, paint, i }, from, to, y, h); continue; }
    let wall = walls.find((w) => w.side === found.side && Math.abs(w.face - found.face) < 0.05);
    if (!wall) walls.push(wall = { ...found, plantings: [] });
    // Several of one kind drawn over each other are one plant.
    const mate = wall.plantings.find((p) => p.species === species && p.patches.some((q) => q.t0 < patch.t1 && q.t1 > patch.t0 && q.y0 < patch.y1 && q.y1 > patch.y0));
    if (mate) mate.patches.push(patch); else wall.plantings.push({ species, paint, patches: [patch], i });
  }
  for (const wall of walls) cover(g, built, wall);
}

/** The outside wall a patch is drawn on: the one next to it with the most room for leaves, or one farther out where a roof covers that. Null where it is drawn on none. */
function wallOf(house: House, built: Built, { t0, t1, y0, y1 }: Patch, across: number, level: boolean): { side: Side; face: number } | null {
  const walls = house.runs.filter((r) => (lengthwise(r.side) === 'x') === level && r.from < t1 - 0.1 && r.to > t0 + 0.1).map(({ side, line, level: { floor, top } }) => { const face = line + outward(side) * WALL_OUT, before = (face - across) * outward(side); return { side, face, before, near: Math.abs(before) < 0.8 && floor < y1 - 0.2 && top > y0 + 0.2 }; }), next = walls.filter((w) => w.near).sort((p, q) => Math.abs(p.before) - Math.abs(q.before))[0];
  if (!next) return null;
  let best = next, most = 0.04;
  for (const w of walls) {
    if (!w.near && (w.before < 0.8 || w.before > 2.5)) continue;
    const off = standing(house, built, w.side, w.face);
    let free = 0;
    for (let a = 0; a < 12; a++) for (let c = 0; c < 12; c++) if (off(mix(t0, t1, (a + 0.5) / 12), mix(y0, y1, (c + 0.5) / 12)) >= 0) free++;
    const score = free / 144 * (w.near ? 1 - Math.abs(w.before) : 0.2);
    if (score > most) { most = score; best = w; }
  }
  return best;
}

/** Grows the climbers of one wall, the smallest first, each on the free cells nearest to where it is drawn. */
function cover(g: Garden, built: Built, { side, face, plantings }: Wall): void {
  const { house } = g, sign = outward(side), level = lengthwise(side) === 'x', way = level ? sign : -sign, along: Vec2 = level ? [way, 0] : [0, way], all = plantings.flatMap((p) => p.patches), lo = Math.min(...all.map((q) => q.t0)) - REACH, hi = Math.max(...all.map((q) => q.t1)) + REACH, top = Math.max(...all.map((q) => q.y1));
  const start = way > 0 ? lo : hi, columns = Math.ceil((hi - lo) / CELL), plan = (t: number, d: number): Vec2 => (level ? [t, face + sign * d] : [face + sign * d, t]), at = (a: number): number => start + way * (a + 0.5) * CELL;
  // What one stands on before the wall: the ground, or the deck or porch that is highest below the leaves.
  const feet = Array.from({ length: columns }, (_, a) => { const [x, z] = plan(at(a), 0.25); return Math.max(g.groundAt(x, z), ...g.tops.filter((t) => t.kind !== 'floor' && t.y < top - 0.5 && insideOutline(t.outline, x, z)).map((t) => t.y)); }), y = Math.min(...feet), rows = Math.ceil((top + REACH - y) / CELL), free = standing(house, built, side, face);
  const trellis: Trellis = { at: plan(start, 0.012), along, y, cell: [CELL, CELL], columns, rows }, off = Float32Array.from({ length: columns * rows }, (_, k) => { const a = k % columns, v = y + (Math.floor(k / columns) + 0.5) * CELL; return v < feet[a]! + 0.02 ? -1 : free(at(a), v); }), taken = new Uint8Array(columns * rows);
  const area = (p: Planting): number => p.patches.reduce((sum, q) => sum + (q.t1 - q.t0) * (q.y1 - q.y0), 0);
  for (const p of [...plantings].sort((m, n) => area(m) - area(n))) {
    const random = g.random(p.i, ':climber'), rough = new PlaneNoise(hashOf(`${house.spec.id}:climber:${p.i}`)), cells: { k: number; cost: number }[] = [], wanted = new Uint8Array(columns * rows);
    let asked = 0;
    for (let k = 0; k < columns * rows; k++) {
      const t = at(k % columns), v = y + (Math.floor(k / columns) + 0.5) * CELL;
      let deep = -1, far = Infinity;
      // A shoot goes up more readily than sideways, and down least of all.
      for (const q of p.patches) { const dt = Math.max(q.t0 - t, t - q.t1), dy = Math.max(q.y0 - v, v - q.y1); if (dt < 0 && dy < 0) deep = Math.max(deep, Math.min(-dt, -dy)); else far = Math.min(far, Math.hypot(Math.max(0, dt), Math.max(0, dy) * (v > q.y1 ? 0.6 : 1.5))); }
      if (deep >= 0) asked++;
      const cost = (deep >= 0 ? -Math.min(0.3, deep) : far) + TONGUES * (rough.fbm(t * 0.9, v * 0.9, 2) - 0.5) + RAGGED * (rough.fbm(t * 2.9 + 7, v * 2.9, 2) - 0.5);
      if (off[k]! >= 0 && !taken[k] && cost < REACH) cells.push({ k, cost });
    }
    for (const { k } of cells.sort((m, n) => m.cost - n.cost || m.k - n.k).slice(0, Math.round(asked * FULL))) wanted[k] = taken[k] = 1;
    const ways = stems(trellis, wanted, off, feet), leafy = LEAFY[p.species];
    // Leaves come up along the stems too, from about knee height, now on one side and now on the other.
    if (leafy) for (const { cells: way, foot } of ways) for (const k of way) {
      const a = k % columns, c = (k - a) / columns, v = y + (c + 0.5) * CELL;
      if (v > foot + 0.3) for (let dc = -1; dc <= 1; dc++) for (let da = -3; da <= 3; da++) { const o = (c + dc) * columns + a + da; if (a + da >= 0 && a + da < columns && c + dc >= 0 && c + dc < rows && off[o]! >= 0 && !taken[o] && Math.abs(da) < 0.4 + leafy * (1.2 + 4 * rough.fbm(v * 2.3 + (da < 0 ? 40 : 0), at(a) * 0.6, 2))) wanted[o] = taken[o] = 1; }
    }
    const grown = climb(p.species, trellis, wanted, off, random, p.paint);
    if (grown.length === 0) g.problem(`climber ${p.i} finds no free wall`);
    house.plants.push(...grown);
    for (const { cells: way, foot } of ways) strand(g, p.species, p.i, trellis.at, along, markOf(house, side, face - sign * WALL_OUT, [lo + REACH, hi - REACH], y, top), way.filter((_, j) => j % 3 === 0 || j === way.length - 1).map((k) => ({ u: (k % columns + 0.5) * CELL, v: y + (Math.floor(k / columns) + 0.5) * CELL, o: off[k]! })), foot, random);
  }
}

const STEPS = [[0, 1, 1], [0, -1, 1.2], [1, 0, 1.3], [-1, 0, 1.3], [1, 1, 1.5], [-1, 1, 1.5], [1, -1, 1.8], [-1, -1, 1.8]] as const;
const THICK: Partial<Record<SpeciesName, number>> = { wisteria: 0.04, vine: 0.028, ivy: 0.018 };
/** How well its stems are hidden by leaves of their own below the rest; the others go up bare. */
const LEAFY: Partial<Record<SpeciesName, number>> = { ivy: 1, 'climbing-rose': 0.75 };
/** A stem's cells from the ground up, and what it stands on. */
interface Way { cells: number[]; foot: number }
/** The stems that bring a climber up from the ground: the shortest ways over free wall to the middle of each stretch of it. */
function stems({ y, columns, rows }: Trellis, wanted: Uint8Array, off: Float32Array, feet: readonly number[]): Way[] {
  const out: Way[] = [];
  const cells = columns * rows, far = new Float32Array(cells).fill(Infinity), open = (a: number, c: number): boolean => a >= 0 && c >= 0 && a < columns && c < rows && off[c * columns + a]! >= 0, height = (k: number): number => y + (Math.floor(k / columns) + 0.5) * CELL;
  // Next to an edge a stem is in the way of a window or a corner.
  const tight = Float32Array.from({ length: cells }, (_, k) => { const a = k % columns, c = (k - a) / columns; return open(a - 1, c) && open(a + 1, c) ? 0 : 1.5; });
  for (let k = 0; k < cells; k++) if (off[k]! >= 0 && height(k) - feet[k % columns]! < 0.2) far[k] = tight[k]!;
  for (let again = true; again;) {
    again = false;
    for (const down of [false, true]) for (let n = 0; n < cells; n++) {
      const k = down ? cells - 1 - n : n, a = k % columns, c = (k - a) / columns;
      if (off[k]! < 0) continue;
      for (const [da, dc, cost] of STEPS) if (open(a - da, c - dc)) { const d = far[(c - dc) * columns + a - da]! + cost + tight[k]!; if (d < far[k]! - 1e-4) { far[k] = d; again = true; } }
    }
  }
  const mine = Array.from({ length: cells }, (_, k) => k).filter((k) => wanted[k] && far[k]! < Infinity), sides = mine.map((k) => k % columns), lo = Math.min(...sides), hi = Math.max(...sides) + 1, n = Math.max(1, Math.round((hi - lo) * CELL / 2.4));
  for (let part = 0; part < n; part++) {
    const own = mine.filter((k) => { const t = (k % columns + 0.5 - lo) / (hi - lo) * n; return t >= part && t < part + 1; });
    if (own.length < 4) continue;
    const middle = own.reduce((s, k) => s + k % columns, 0) / own.length, tops = own.map(height).sort((p, q) => p - q), aim = tops[Math.floor(tops.length * 0.6)]!, miss = (k: number): number => Math.abs(k % columns - middle) * CELL + Math.abs(height(k) - aim);
    const way: number[] = [own.reduce((p, q) => (miss(q) < miss(p) ? q : p))];
    for (;;) {
      const k = way[way.length - 1]!, a = k % columns, c = (k - a) / columns, back = STEPS.filter(([da, dc]) => open(a - da, c - dc)).map(([da, dc]) => (c - dc) * columns + a - da).reduce((p, q) => (far[q]! < far[p]! ? q : p), k);
      if (back === k) break;
      way.push(back);
    }
    way.reverse();
    if (way.length > 4) out.push({ cells: way, foot: feet[way[0]! % columns]! });
  }
  return out;
}

/** Two stems wound round each other along the points `u` to the right, `v` up and `o` before a plane, out of a pot where the ground is paved. */
function strand(g: Garden, species: SpeciesName, i: number, at: Trellis['at'], along: Trellis['along'], /** What of the house they leave with when it is opened. */ part: Part, points: readonly { u: number; v: number; o: number }[], foot: number, random: Random): void {
  const { b, house } = g, world = (u: number, v: number, o: number): Vec3 => [at[0] + along[0] * u - along[1] * o, v, at[1] + along[1] * u + along[0] * o], first = points[0]!, [x, , z] = world(first.u, foot, first.o + 0.24), zone = house.yardAt(x, z), bark = b.batch(zone, { finish: 'bark', color: '#5b4a3c' }), r = THICK[species] ?? 0.013;
  const paved = foot - g.groundAt(x, z) > 0.05 || g.paved.some((p) => insideOutline(p.outline, x, z));
  let soil = foot;
  if (paved) { soil = pot(b, zone, [x, z], foot, 0.2, 0.36 + random() * 0.06, potFinish(house.random('pots'))[i % 2]!, random); g.take('object', disc([x, z], 0.2), i); } else g.beds.push({ outline: disc([x, z], 0.24), y: foot, tone: null });
  // Out of a pot it reaches the wall above the rim.
  const rise = points.filter((p, k) => k > 0 && p.v > soil + (paved ? 0.26 : 0.06)), stays = b.part;
  b.part = part;
  for (let k = 0; k < 2 && rise.length > 0; k++) {
    const phase = random() * 6.28 + k * Math.PI, path = rise.map(({ u, v, o }, j): Vec3 => world(u + Math.sin(j * 1.3 + phase) * (0.012 + r), v, o + 0.012 + r + (1 + Math.cos(j * 1.3 + phase)) * r * 0.7));
    b.tube(bark, [world(first.u + (k - 0.5) * 0.05, soil - 0.03, first.o + (paved ? 0.24 : 0.13)), ...(paved ? [world(first.u, soil + 0.16, first.o + 0.13)] : []), ...path], r * (k ? 0.65 : 1), { segments: 6, smooth: 2, caps: false, taper: (t) => 1 - 0.6 * t });
  }
  b.part = stays;
}

/** A climber with no wall behind it: round a post, over a fence, or hanging from what is above it. */
function standalone(g: Garden, built: Built, { species, paint, i }: Pick<Planting, 'species' | 'paint' | 'i'>, from: Vec2, to: Vec2, y: number, h: number): void {
  const { house } = g, long = gap(from, to) || 1, [mx, mz] = toward(from, to, 0.5), dir: Vec2 = [(to[0] - from[0]) / long, (to[1] - from[1]) / long], inside = (s: number): boolean => house.rooms.some(({ bounds: r }) => { const x = mx + dir[1] * s, z = mz - dir[0] * s; return x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d; });
  // It grows on the left of the way it is given, but away from the rooms, and stays wide enough for whole leaves.
  const s = inside(0.5) || inside(1) ? -1 : 1, half = Math.max(0.3, long / 2) * s, a: Vec2 = [mx - dir[0] * half, mz - dir[1] * half], c: Vec2 = [mx + dir[0] * half, mz + dir[1] * half], out: Vec2 = [dir[1] * s, -dir[0] * s], foot = g.standAt(mx, mz), hangs = y - foot > 0.9, hem = new PlaneNoise(hashOf(`${house.spec.id}:hem:${i}`));
  let top = y + h;
  for (let v = 0; hangs && v < 0.7; v += 0.04) if (built(mx, y + h + v, mz)) { top += v - 0.04; break; }
  // Hanging shoots end at heights of their own.
  const open: Built = (x, v, z) => !built(x, v, z) && !built(x + out[0] * 0.1, v, z + out[1] * 0.1) && !built(x + out[0] * 0.2, v, z + out[1] * 0.2) && (!hangs || v > y + 0.8 * hem.fbm(((x - mx) * dir[0] + (z - mz) * dir[1]) * 2.2, 0.5, 2) - 0.1);
  const grown = climberOver(species, a, c, { y, height: top - y, seed: hashOf(`${house.spec.id}:climber:${i}`), open, ...paint });
  if (grown.length === 0) g.problem(`climber ${i} has no free place`);
  house.plants.push(...grown);
  if (!hangs && y - foot > 0.25) { const along: Vec2 = [-dir[0] * s, -dir[1] * s]; strand(g, species, i, c, along, g.b.part, [0, 0.25, 0.5, 0.75, 1].map((t) => ({ u: Math.abs(half) * (1 + 0.2 * Math.sin(t * 5)), v: mix(foot, y + 0.4, t), o: 0 })), foot, g.random(i, ':climber')); }
}

/** A climber up two posts of a pergola and over its top, wherever the house leaves it room. */
export function overgrow(g: Garden, built: Built, species: SpeciesName, i: number, at: Vec2, turn: number, y: number, h: number, [x0, x1, z0, z1]: readonly [number, number, number, number], p: number, zone: Zone, random: Random): void {
  const { b, house } = g, seed = hashOf(`${house.spec.id}:pergola:${i}`), bark = b.batch(zone, { finish: 'bark', color: '#5b4a3c' }), world = ([x, z]: Vec2): Vec2 => { const [u, v] = turned([[x, z]], turn)[0]!; return [at[0] + u, at[1] + v]; };
  let n = 0;
  // Leaves stand out on the left of the way.
  const hang = (from: Vec2, to: Vec2, low: number, tall: number): void => {
    const a = world(from), c = world(to), long = gap(a, c), ox = (c[1] - a[1]) / long, oz = (a[0] - c[0]) / long;
    house.plants.push(...climberOver(species, a, c, { y: y + low, height: tall, seed: seed + n++, open: (x, v, z) => [0, 0.12, 0.24].every((d) => !built(x + ox * d, v, z + oz * d)) }));
  };
  for (const [x, z] of [[x0, z0], [x1, z1]] as const) {
    const s = p / 2 + 0.02;
    for (let k = 0; k < 2; k++) {
      const phase = random() * 6.28 + k * Math.PI, path = Array.from({ length: 9 }, (_, j): Vec3 => { const t = j / 8, a = phase + t * 5.4, r = (p / 2) * 1.35 + 0.02, [px, pz] = world([x + Math.cos(a) * r, z + Math.sin(a) * r]); return [px, y - 0.04 + t * (h + 0.05), pz]; });
      b.tube(bark, path, 0.021 - k * 0.006, { segments: 6, smooth: 3, caps: false, taper: (t) => 1 - 0.55 * t });
    }
    hang([x - 0.26, z - s], [x + 0.26, z - s], 0.35, h - 0.7);
    hang([x + 0.26, z + s], [x - 0.26, z + s], 0.35, h - 0.7);
  }
  // Curtains of leaves along the beams and across the rafters close into a roof.
  hang([x0 - 0.25, z0], [x1 + 0.25, z0], h - 0.36, 0.72); hang([x1 + 0.25, z1], [x0 - 0.25, z1], h - 0.36, 0.72);
  hang([x0, z1 + 0.25], [x0, z0 - 0.25], h - 0.36, 0.72); hang([x1, z0 - 0.25], [x1, z1 + 0.25], h - 0.36, 0.72);
  for (let k = 0, rows = Math.max(2, Math.round((z1 - z0) / 0.55)); k <= rows; k++) { const z = mix(z0, z1, k / rows); if (k % 2) hang([x0 - 0.1, z], [x1 + 0.1, z], h - 0.1, 0.5); else hang([x1 + 0.1, z], [x0 - 0.1, z], h - 0.06, 0.5); }
}
