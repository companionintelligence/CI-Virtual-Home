import type { Brush, MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { distanceToOutline, insideOutline } from '../../landscape/outline';
import type { WaterPlan } from '../../plan';
import { plantOf } from '../../foliage/species';
import { HELD } from '../../landscape/land';
import { SLAB } from '../metric';
import type { Side } from '../types';
import { OUTWARD } from '../walls';
import { blend, lightnessOf, woodFinish } from '../surfaces';
import { roofTopAt } from '../roofs';
import { num, outlineOf, type Entry, type Garden } from './garden';
import { flag } from './paving';
import type { Basin } from './raised';
import { area, blob, box, centroid, clamp, difference, disc, gap, kidney, lengthOf, mix, noisyLoop, offsetLoop, overlapping, resample, ribbon, scatter, slab, toward, wound, type Outline } from './shapes';

/** A body of water in the garden, sized before anything is cut out for it. */
export interface Water extends Basin { kind: 'pool' | 'basin' | 'rill' | 'pond' | 'hottub' | 'turtle'; entry: Entry; surface: number; /** Straight sides, so it can have steps. */ straight: boolean; /** A shore of grass and stones instead of a rim. */ natural: boolean; /** The edge that its water runs over: corner `p` to `q` of the outline, and the way out over it. */ spill?: { p: Vec2; q: Vec2; out: Vec2 } | undefined }

const RIM = 0.055;
/** How fast water takes red, green and blue out of the light, for every metre of it. */
const LOST = [0.33, 0.055, 0.03] as const;
/** The color of a surface that lies `deep` metres under water. Light passes the water twice, aslant, and less of it leaves a wet surface. */
export const sunk = (color: string, deep: number): string => { const n = Number.parseInt(color.slice(1), 16); return `#${LOST.map((lost, i) => Math.round(((n >> (16 - 8 * i)) & 255) * Math.pow(0.86 * Math.exp(-lost * 2.6 * Math.max(0, deep)), 1 / 2.2)).toString(16).padStart(2, '0')).join('')}`; };

export function planWaters(g: Garden): Water[] {
  const out: Water[] = [];
  for (const entry of g.entries) {
    const { item, i } = entry, at = item.at ?? [0, 0], rot = item.rot ?? 0;
    if (item.type === 'pool' || item.type === 'rill') {
      const rill = item.type === 'rill', shape = item.shape ?? (item.poly ? 'poly' : 'rect'), [w0, d0, deep] = rill ? [0.45, 4, 0.25] : shape === 'lap' ? [12, 2.5, 1.3] : shape === 'round' ? [4, 4, 1.2] : shape === 'basin' ? [6, 3, 0.45] : shape === 'kidney' || shape === 'free' ? [7, 4, 1.4] : [6, 4, 1.4], w = item.w ?? w0!, d = item.d ?? d0!;
      const outline = wound(item.poly && item.poly.length > 2 ? outlineOf(item) : shape === 'kidney' ? kidney(at, w, d, rot) : shape === 'free' ? blob(g.random(i), at, w, d, rot, 0.1) : shape === 'round' ? disc(at, w / 2, d / 2, g.b.segments(48, 20)) : slab(at, w, d, rot)), [cx, cz] = centroid(outline), given = rimOf(g, entry, cx, cz), want = num(item.depth) ?? deep!;
      // Nothing can be dug into a flat roof: a pool on one stands on it, with its walls in sight.
      const roof = roofTopAt(g.house, cx, cz), on = roof !== null && roof > given - want && roof < given + 0.3 ? roof + 0.02 : -9, rim = given - on > 0.25 ? given : on + Math.min(want, 0.6), depth = clamp(Math.min(want, rim - Math.max(on, roofUnder(g, outline, rim) + 0.03)), 0.12, 2.4);
      out.push({ entry, kind: rill ? 'rill' : shape === 'basin' ? 'basin' : 'pool', outline, rim, floor: rim - depth, surface: rim - (depth < 0.6 ? 0.045 : 0.06), straight: outline.length < 24, natural: false, spill: item.spill && !rill ? spillOf(outline, item.spill as Side) : undefined });
    } else if (item.type === 'pond') {
      const raw = item.poly && item.poly.length > 2 ? outlineOf(item) : disc(at, (item.w ?? 4) / 2, (item.d ?? 3) / 2, 40), natural = item.shape === 'organic' || (item.smooth !== undefined && item.smooth !== false) || !item.poly, rim = Math.min(...raw.map(([x, z]) => g.standAt(x, z, item.y))), r = box(raw);
      out.push({ entry, kind: 'pond', outline: natural ? noisyLoop(raw, g.random(i, 'shore'), clamp(Math.min(r.w, r.d) * 0.05, 0.05, 0.3), 2.6, 0.4) : wound(raw), rim, floor: rim - clamp(Math.min(r.w, r.d) * 0.16, 0.4, 0.9), surface: rim - (natural ? 0.11 : 0.07), straight: !natural, natural });
    } else if (item.type === 'hottub') {
      const r = item.r ?? 1.1, [x, z] = at, rim = g.standAt(x, z) + (item.y ?? 0) + 0.86;
      out.push({ entry, kind: 'hottub', outline: disc([x, z], r - 0.16, r - 0.16, g.b.segments(36, 16)), rim, floor: rim - 0.86, surface: rim - 0.12, straight: false, natural: false });
    } else if (item.type === 'turtle-pool') {
      const [x, z] = at, rim = g.standAt(x, z) + 0;
      out.push({ entry, kind: 'turtle', outline: wound(slab([x, z], item.w ?? 8, item.d ?? 6, rot)), rim, floor: rim - 0.79, surface: rim - 0.06, straight: true, natural: false });
    }
  }
  // The largest pool comes first: it is the one that gets a true mirror image, and light on the walls beside it.
  return out.sort((p, q) => rank(q) - rank(p));
}
/** The edge of a pool that faces a side the most. */
function spillOf(outline: Outline, side: Side): NonNullable<Water['spill']> | undefined {
  const [sx, , sz] = OUTWARD[side], ring = wound(outline), edges = ring.map((p, k) => { const q = ring[(k + 1) % ring.length]!, long = gap(p, q) || 1, out: Vec2 = [(q[1] - p[1]) / long, -(q[0] - p[0]) / long]; return { p, q, long, out }; }).filter((e) => e.long > 0.8);
  return edges.filter((e) => e.out[0] * sx + e.out[1] * sz > 0.8).sort((a, c) => c.long - a.long)[0];
}
/** The strip that a spilling edge stands on. A terrace wall leaves it out: the pool's own wall takes its place. */
export const spillStrip = ({ spill }: Water, more = 0): Outline | null => { if (!spill) return null; const { p, q, out: [ox, oz] } = spill, at = ([x, z]: Vec2, o: number): Vec2 => [x + ox * o, z + oz * o]; return [at(p, -0.1), at(q, -0.1), at(q, HELD + 0.12 + more), at(p, HELD + 0.12 + more)]; };
/** Water that runs over the edge: a wall whose top lies just under the surface, wet on its outside, and the channel at its foot that catches it. */
function spillOver(g: Garden, w: Water, zone: Zone, color: string, stone: string): void {
  const { b, house } = g, { p, q, out } = w.spill!, long = gap(p, q), thick = HELD + 0.03, foot = Math.min(...[0.1, 0.5, 0.9].map((t) => { const [x, z] = toward(p, q, t); return house.landAt(x + out[0] * (thick + 0.35), z + out[1] * (thick + 0.35)); })), top = w.surface - 0.004;
  if (top - foot < 0.15) return;
  const wet = b.batch(zone, { finish: 'gloss', color: sunk(blend(color, '#2f4f58', 0.35), 0.5) }), side = b.batch(zone, { finish: 'concrete', color: blend(stone, '#8d877b', 0.12) }), kerb = b.batch(zone, { finish: 'concrete', color: stone }), pool = b.batch(zone, { finish: 'gloss', color: sunk(color, 1.6) }, 'surface', false);
  // In its frame it runs along +x and its outside is toward +z.
  const [a, dir] = [toward(p, q, 0.5), Math.atan2(out[0], out[1]) * 180 / Math.PI];
  b.place([a[0], 0, a[1]], dir, () => {
    const x = long / 2, ends = 0.22;
    b.quad(wet, [-x, top, thick], [long, 0, 0], [0, 0, -thick - 0.001], { bake: false });
    // Tiles, dark with water, that it runs down in broad sheets and narrow threads, and pale where it falls into the channel.
    b.quad(b.batch(zone, { finish: 'squareTile', color: blend(color, '#24363a', 0.45) }), [-x, foot + 0.06, thick], [long, 0, 0], [0, top - foot - 0.06, 0]);
    const random = house.random('spill'), run = [0.06, 0.15, 0.27].map((t) => b.batch(zone, { finish: 'gloss', color: blend(blend(color, '#24363a', 0.35), '#e6f1ef', t) }, 'surface', false)), foam = b.batch(zone, { finish: 'paint', color: '#e4eeec' }, 'surface', false);
    for (let u = -x + 0.02; u < x - 0.05;) { const w = Math.min(x - u - 0.02, 0.015 + Math.pow(random(), 3) * 0.24); b.quad(run[Math.floor(random() * 3)]!, [u, foot + 0.06, thick + 0.004], [w, 0, 0], [0, top - foot - 0.06, 0], { bake: false }); b.quad(foam, [u - 0.01, foot + 0.054, thick + 0.05 + random() * 0.05], [w + 0.02, 0, 0], [0, 0, -0.06 - random() * 0.04], { bake: false }); u += w + 0.012 + random() * random() * 0.22; }
    // A pier at each end closes the coping and keeps the water on its way.
    for (const s of [-1, 1]) b.box(side, [Math.min(s * x, s * (x + ends)), foot - 0.3, -0.05], [Math.max(s * x, s * (x + ends)), w.rim + RIM, thick + 0.06], { bevel: 0.01, skip: ['B'] });
    b.quad(pool, [-x, foot + 0.05, thick + 0.42], [long, 0, 0], [0, 0, -0.42], { bake: false });
    b.box(kerb, [-x - ends, foot - 0.2, thick + 0.42], [x + ends, foot + 0.09, thick + 0.58], { bevel: 0.01, skip: ['B'] });
    for (const s of [-1, 1]) b.box(kerb, [Math.min(s * x, s * (x + ends)), foot - 0.2, thick], [Math.max(s * x, s * (x + ends)), foot + 0.09, thick + 0.42], { bevel: 0.01, bake: false, skip: ['B'] });
    b.collider([-x - ends, foot, -0.05], [x + ends, w.rim + 0.05, thick + 0.06]);
    b.occluder([-x, foot, 0.01], [x, top - 0.02, thick - 0.01]);
  });
}

/** Top of a pool's walls: as far over the paving or terrace around it as the spec puts it. */
function rimOf(g: Garden, { item }: Entry, x: number, z: number): number {
  const y = num(item.y);
  if (y === undefined) return g.standAt(x, z);
  const around = g.entries.flatMap(({ item: o }) => { const h = ['patio', 'terrace', 'deck'].includes(o.type) ? num(o.y) ?? num(o.h) : undefined; return h !== undefined && insideOutline(outlineOf(o), x, z) ? [h] : []; }).sort((p, q) => Math.abs(p - y) - Math.abs(q - y))[0];
  return around === undefined ? g.up(y) : g.up(around) + clamp(y - around, -0.3, 0.8);
}

/** Top of the roof over the rooms that a pool lies on. */
const roofUnder = (g: Garden, outline: Outline, rim: number): number => Math.max(-9, ...g.house.rooms.filter((r) => r.ceiling < rim && overlapping(r.bounds, box(outline), -0.05)).map((r) => r.ceiling + SLAB));

const rank = (w: Water): number => (w.kind === 'pond' ? 0 : 1000 + Math.abs(area(w.outline)) * (w.floor > w.rim - 0.6 ? 0.2 : 1));

/** Stones set end to end around an outline, `inner` metres over its edge and `outer` beyond it. */
export function copingStones(b: MeshBuilder, brushes: readonly Brush[], outline: readonly Vec2[], inner: number, outer: number, y0: number, y1: number, length = 0.6, random: () => number = () => 0.5): void {
  const ring = wound(outline), near = offsetLoop(ring, -inner, 3), far = offsetLoop(ring, outer, 3), n = ring.length, smooth = n > 24;
  if (smooth) {
    const total = lengthOf(ring, true), count = Math.max(8, Math.round(total / length)), per = n / count;
    const at = (loop: Outline, k: number): Vec2 => { const f = ((k % n) + n) % n, i = Math.floor(f); return toward(loop[i]!, loop[(i + 1) % n]!, f - i); };
    for (let k = 0; k < count; k++) {
      const from = k * per + per * 0.004 / Math.max(0.1, total / count), to = (k + 1) * per - per * 0.004 / Math.max(0.1, total / count), m = Math.max(1, Math.round((to - from) / 2)), piece: Outline = [];
      for (let j = 0; j <= m; j++) piece.push(at(near, mix(from, to, j / m)));
      for (let j = m; j >= 0; j--) piece.push(at(far, mix(from, to, j / m)));
      flag(b, brushes[Math.floor(random() * brushes.length)]!, piece, y0, y1, 0.012);
    }
    return;
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = near[i]!, c = near[j]!, d = far[j]!, e = far[i]!, long = Math.max(gap(a, c), gap(e, d)), count = Math.max(1, Math.round(long / length)), slit = 0.003 / Math.max(long, 0.05);
    for (let k = 0; k < count; k++) { const t0 = k / count + (k === 0 ? 0 : slit), t1 = (k + 1) / count - (k === count - 1 ? 0 : slit); flag(b, brushes[Math.floor(random() * brushes.length)]!, [toward(a, c, t0), toward(a, c, t1), toward(e, d, t1), toward(e, d, t0)], y0, y1, 0.012); }
  }
}

/** The coping of a pool on all edges but the one that it spills over. */
function copingAround(b: MeshBuilder, brushes: readonly Brush[], w: Water, wide: number, random: () => number): void {
  const ring = wound(w.outline), n = ring.length, first = ring.findIndex((p) => gap(p, w.spill!.p) < 1e-3), near = offsetLoop(ring, -0.03, 3), far = offsetLoop(ring, wide, 3);
  for (let s = 1; s < n; s++) {
    const i = (first + s) % n, j = (i + 1) % n, k = (first + 1) % n;
    // Beside the spilling edge the stones end square with it, at the piers.
    const at = (loop: Outline, c: number): Vec2 => (loop === far && (c === first || c === k) ? ((): Vec2 => { const p = ring[c]!, [ox, oz] = w.spill!.out, f = far[c]!, d = (f[0] - p[0]) * ox + (f[1] - p[1]) * oz; return [f[0] - ox * d, f[1] - oz * d]; })() : loop[c]!);
    const a = at(near, i), c = at(near, j), d = at(far, j), e = at(far, i), count = Math.max(1, Math.round(gap(e, d) / 0.62)), slit = 0.003 / Math.max(gap(e, d), 0.05);
    for (let m = 0; m < count; m++) { const t0 = m / count + (m === 0 ? 0 : slit), t1 = (m + 1) / count - (m === count - 1 ? 0 : slit); flag(b, brushes[Math.floor(random() * brushes.length)]!, [toward(a, c, t0), toward(a, c, t1), toward(e, d, t1), toward(e, d, t0)], w.rim - 0.03, w.rim + RIM, 0.012); }
  }
}

/** Three shades of one stone or wood. */
export function shades(b: MeshBuilder, zone: Zone, surface: Surface, spread = 0.08, castShadow = false): Brush[] {
  const { color } = surface;
  if (!color) return [b.batch(zone, surface, 'surface', castShadow)];
  return [0, spread, -spread].map((k) => b.batch(zone, { finish: surface.finish, color: k >= 0 ? blend(color, '#fbf6ea', k) : blend(color, '#2b2620', -k) }, 'surface', castShadow));
}

const STONE = '#d3cdc0', TILE = '#7fb3c0', DARK = '#3d4a4c';
export function buildWaters(g: Garden, waters: readonly Water[]): void {
  // Pools first, then ponds from the largest on: the first of either kind gets a true mirror image.
  const size = (w: Water): number => (w.kind === 'pond' ? 1 / (1 + Math.abs(area(w.outline))) : 0);
  for (const w of [...waters].sort((p, q) => size(p) - size(q))) {
    const { b, house } = g, zone = g.zoneOf(w.outline), { item, i } = w.entry, random = g.random(i, 'water');
    if (w.floor < Math.max(...w.outline.map(([x, z]) => house.landAt(x, z))) && !w.natural) house.cuts.push({ outline: offsetLoop(w.outline, w.kind === 'hottub' ? 0.18 : 0.04), y: w.floor - 0.4, bank: 0 });
    const plan: WaterPlan = { kind: w.kind === 'pond' ? 'pond' : 'pool', outline: w.outline.map((p): Vec2 => [p[0], p[1]]), surface: w.surface, floor: w.floor, lights: [], zone };
    if (w.kind === 'pond') { pond(g, w, plan, zone, random); house.waters.push(plan); continue; }
    if (w.kind === 'hottub') { hotTub(g, w, zone); const [x, z] = centroid(w.outline); plan.lights = [[x, w.floor + 0.35, z]]; house.waters.push(plan); continue; }
    const color = typeof item.tile === 'string' ? item.tile : w.kind === 'basin' || w.kind === 'rill' ? DARK : w.kind === 'turtle' ? '#5fa9b8' : TILE;
    shell(b, zone, w, color);
    const c = item.coping, own = typeof c === 'object' && c !== null ? c : null, wide = c === false ? 0 : own?.w ?? (w.kind === 'basin' ? 0.45 : w.kind === 'rill' ? 0.18 : 0.35), stone = own?.color ?? (w.kind === 'rill' ? '#cfc9bd' : STONE), wood = own?.material === 'timber';
    const brushes = shades(b, zone, wood ? { finish: woodFinish(stone), color: stone } : { finish: 'concrete', color: stone }, wood ? 0.07 : 0.05);
    if (w.spill) { spillOver(g, w, zone, color, stone); if (wide > 0) copingAround(b, brushes, w, wide, random); }
    else if (wide > 0) copingStones(b, brushes, w.outline, 0.03, wide, w.rim - 0.03, w.rim + RIM, wood ? 1.6 : wide < 0.2 ? 0.5 : 0.62, random);
    // One that stands above its ground shows its outside.
    const rim = offsetLoop(w.outline, w.spill ? 0.02 : Math.max(0.12, wide - 0.03)), low = Math.max(roofUnder(g, w.outline, w.rim), Math.min(...resample(rim, 1, true).map(([x, z]) => g.groundAt(x, z))));
    const inside = g.tops.some((t) => (t.kind === 'terrace' || t.kind === 'deck') && Math.abs(t.y - w.rim) < 0.2 && insideOutline(t.outline, ...centroid(w.outline)));
    if (!inside && w.rim - low > 0.08) {
      const face = b.batch(zone, wood ? { finish: 'cedar', color: stone } : { finish: 'stucco', color: blend(stone, '#8d877b', 0.12) });
      rim.forEach((p, k) => { const q = rim[(k + 1) % rim.length]!; if (gap(p, q) > 0.01) b.quad(face, [q[0], low - 0.15, q[1]], [p[0] - q[0], 0, p[1] - q[1]], [0, w.rim - 0.02 - low + 0.15, 0], { bake: rim.length < 12 }); });
      const r = box(rim); b.collider([r.x, low, r.z], [r.x + r.w, Math.max(low + 0.1, w.rim), r.z + r.d]);
    }
    if (w.kind === 'pool' && typeof item.cover === 'string') { (w.outline.length === 4 ? covered : slatted)(b, zone, w, item.cover); g.take('water', offsetLoop(w.outline, wide), i); continue; }
    if (w.kind === 'pool') { enter(g, w, zone, color); plan.lights = uplights(b, w, zone); if (item.shape === 'lap') lanes(b, w, zone, item.rot ?? 0); }
    if (w.kind === 'turtle') { turtle(b, w, zone, item.at ?? [0, 0], item.w ?? 8, item.d ?? 6, item.rot ?? 0); plan.lights = uplights(b, w, zone); }
    if (w.kind === 'basin' && item.island) island(g, w, zone, random);
    const jets = Math.min(9, Math.round(num(item.fountains) ?? 0));
    if (jets > 0) fountains(g, w, jets, num(item.jetH) ?? 0.9);
    house.waters.push(plan);
    g.take('water', offsetLoop(w.outline, wide), i);
  }
}

/** A lid of boards over a pool of any outline, in two halves that one lifts off: every board is cut to the edge, and one on top holds each half together. */
function slatted(b: MeshBuilder, zone: Zone, w: Water, color: string): void {
  const rim = wound(offsetLoop(w.outline, 0.1)), r = box(rim), y = w.rim + RIM + 0.004, n = Math.max(4, Math.round(r.d / 0.148)), step = r.d / n, slit = 0.009, mid = r.x + r.w / 2, woods = [0, 0.1, 0.2].map((k) => b.batch(zone, { finish: 'cedar', color: blend(color, '#6e6354', k) }));
  /** From where to where the outline reaches along x at a z, or along z at an x. */
  const reach = (at: number, k: 0 | 1): readonly [number, number] | null => { const hits = rim.flatMap((p, i) => { const q = rim[(i + 1) % rim.length]!; return (p[k] - at) * (q[k] - at) < 0 ? [p[1 - k]! + (q[1 - k]! - p[1 - k]!) * (at - p[k]) / (q[k] - p[k])] : []; }); return hits.length < 2 ? null : [Math.min(...hits), Math.max(...hits)]; };
  for (let i = 0; i < n; i++) {
    const z0 = r.z + i * step + slit / 2, z1 = z0 + step - slit, a = reach(Math.max(z0, r.z + 0.015), 1), c = reach(Math.min(z1, r.z + r.d - 0.015), 1);
    if (!a || !c) continue;
    for (const s of [0, 1] as const) { const e = mid + (s ? slit : -slit); if (Math.abs(a[s] - e) > 0.05 && Math.abs(c[s] - e) > 0.05) b.prism(woods[(i * 7 + s * 2) % 3]!, wound([[a[s], z0], [c[s], z1], [e, z1], [e, z0]]), y, y + 0.028, { bake: false }); }
  }
  for (const s of [-1, 1]) { const x = mid + s * r.w * 0.24, c = reach(x, 0); if (c) b.box(woods[1]!, [x - 0.04, y + 0.028, c[0] + 0.05], [x + 0.04, y + 0.05, c[1] - 0.05], { bevel: 0.004, skip: ['B'] }); }
  b.collider([r.x, w.floor, r.z], [r.x + r.w, y + 0.05, r.z + r.d]);
}

/** A pool put to bed for the winter: a sheet of canvas over its rim, slack in the middle, held by straps with springs to pins in the coping. */
function covered(b: MeshBuilder, zone: Zone, w: Water, color: string): void {
  const [p, q, , s] = wound(w.outline) as [Vec2, Vec2, Vec2, Vec2], long = gap(p, q), deep = gap(p, s), over = 0.16, y = w.rim + RIM + 0.012, u: Vec2 = [(q[0] - p[0]) / long, (q[1] - p[1]) / long], v: Vec2 = [(s[0] - p[0]) / deep, (s[1] - p[1]) / deep];
  const at = (m: number, n: number, h: number): Vec3 => [p[0] + u[0] * m + v[0] * n, h, p[1] + u[1] * m + v[1] * n], sag = (m: number, n: number): number => y - 0.05 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, m / long))), 0.5) * Math.sin(Math.PI * Math.min(1, Math.max(0, n / deep)));
  const sheet = b.batch(zone, { finish: 'canvas', color }), band = b.batch(zone, { finish: 'canvas', color: blend(color, '#d8d5cc', 0.35) }), steel = b.batch(zone, { finish: 'brushedSteel' }), turned = u[0] * v[1] - u[1] * v[0] > 0;
  b.grid(sheet, Math.max(4, Math.round(long * 1.5)), Math.max(4, Math.round(deep * 3)), (i, j) => { const m = -over + (turned ? i : 1 - i) * (long + over * 2), n = -over + (1 - j) * (deep + over * 2); return at(m, n, sag(m, n)); });
  const strap = (along: boolean, k: number): void => { const reach = along ? long : deep, points = Array.from({ length: 13 }, (_, i) => -over + i / 12 * (reach + over * 2)); for (let i = 0; i < 12; i++) { const a = points[i]!, c = points[i + 1]!, put = (t: number, side: number): Vec3 => (along ? at(t, k + side, sag(t, k) + 0.004) : at(k + side, t, sag(k, t) + 0.004)), ring = [put(a, -0.025), put(a, 0.025), put(c, 0.025), put(c, -0.025)]; b.polygon(band, along === turned ? ring.reverse() : ring, { bake: false }); } for (const e of [-1, 1]) { const from = e < 0 ? -over : reach + over, to = from + e * 0.11; b.tube(steel, [along ? at(from, k, y) : at(k, from, y), along ? at(to, k, w.rim + RIM + 0.006) : at(k, to, w.rim + RIM + 0.006)], 0.007, { segments: 5 }); } };
  for (const [reach, along] of [[deep, true], [long, false]] as const) { const n = Math.max(1, Math.round(reach / 1.1) - (along ? 1 : 0)); for (let i = 0; i < n; i++) strap(along, (i + (along ? 1 : 0.5)) / (along ? n + 1 : n) * reach); }
  const r = box(offsetLoop(w.outline, over)); b.collider([r.x, w.floor, r.z], [r.x + r.w, y + 0.02, r.z + r.d]);
}

/** Whether a pool has lamps under water. */
/** Lamps under water, unless the file says `lamps: false`: a small pool of a small house has none. */
const hasLamps = (w: Water): boolean => (w.kind === 'pool' || w.kind === 'turtle') && w.surface - w.floor > 0.2 && (w.entry.item as { lamps?: boolean }).lamps !== false;

/** The tiled walls and floor under the water, bluer the deeper they lie, with a darker band along the waterline. */
function shell(b: MeshBuilder, zone: Zone, w: Water, color: string): void {
  const ring = wound(w.outline), kind = hasLamps(w) ? 'pool' : 'surface', deep = w.surface - w.floor, rows = Math.max(1, Math.round(deep / 0.45)), tiled = (under: number): Brush => b.batch(zone, { finish: 'poolTile', color: sunk(color, under) }, kind, false), band = b.batch(zone, { finish: 'poolTile', color: blend(color, lightnessOf(color) > 0.35 ? '#2f5f74' : '#8fa3a2', 0.45) }, kind, false), y = Math.max(w.floor + 0.02, w.surface - 0.11), bake = ring.length < 24, top = w.rim + 0.001;
  for (let k = 0; k < ring.length; k++) {
    const p = ring[k]!, q = ring[(k + 1) % ring.length]!, du: Vec3 = [q[0] - p[0], 0, q[1] - p[1]];
    if (gap(p, q) < 1e-4) continue;
    for (let r = 0; r < rows; r++) b.quad(tiled(w.surface - mix(w.floor, y, (r + 0.5) / rows)), [p[0], mix(w.floor, y, r / rows), p[1]], du, [0, (y - w.floor) / rows, 0], { bake });
    b.quad(band, [p[0], y, p[1]], du, [0, (w.spill && gap(p, w.spill.p) < 1e-3 ? w.surface - 0.004 : top) - y, 0], { bake: false });
  }
  b.polygon(tiled(deep), [...ring].reverse().map(([x, z]): Vec3 => [x, w.floor, z]));
  // Contact shade in the basin: its own walls.
  if (w.straight) ring.forEach((p, k) => { const q = ring[(k + 1) % ring.length]!; if (Math.abs(p[0] - q[0]) < 1e-3) b.occluder([p[0] - (q[1] > p[1] ? 0 : 0.2), w.floor, Math.min(p[1], q[1])], [p[0] + (q[1] > p[1] ? 0.2 : 0), w.rim, Math.max(p[1], q[1])]); else if (Math.abs(p[1] - q[1]) < 1e-3) b.occluder([Math.min(p[0], q[0]), w.floor, p[1] - (q[0] > p[0] ? 0.2 : 0)], [Math.max(p[0], q[0]), w.rim, p[1] + (q[0] > p[0] ? 0 : 0.2)]); });
}

/** Steps down from the shortest side that has room for them, or a steel ladder. */
function enter(g: Garden, w: Water, zone: Zone, color: string): void {
  const { b } = g, ring = wound(w.outline), deep = w.surface - w.floor;
  if (deep < 0.7) return;
  const sides = ring.map((p, k) => ({ p, q: ring[(k + 1) % ring.length]!, k })).map((s) => ({ ...s, long: gap(s.p, s.q) })).filter((s) => s.long >= 1.2), inside = (p: Vec2): boolean => insideOutline(ring, p[0], p[1]);
  for (const { p, q, long } of sides.sort((a, c) => a.long - c.long)) {
    const m = toward(p, q, 0.5), dir: Vec2 = [(q[0] - p[0]) / long, (q[1] - p[1]) / long], into: Vec2 = [-dir[1], dir[0]], wide = Math.min(long - 0.02, long < 3.2 ? long - 0.02 : 1.9), n = Math.max(2, Math.round(deep / 0.3)), run = n * 0.3;
    if (![-0.45, 0, 0.45].every((s) => inside([m[0] + dir[0] * wide * s + into[0] * (run + 1), m[1] + dir[1] * wide * s + into[1] * (run + 1)]))) continue;
    // In the steps' own frame they go down toward +Z, away from the wall.
    const turn = Math.atan2(into[0], into[1]) * 180 / Math.PI, tiled = (tone: string, y: number): Brush => b.batch(zone, { finish: 'poolTile', color: sunk(tone, w.surface - y) }, 'pool', false);
    b.place([m[0], 0, m[1]], turn, () => {
      for (let k = 0; k < n; k++) {
        const y = w.surface - deep * (k + 1) / (n + 1), z = 0.3 * (k + 1), next = w.surface - deep * (k + 2) / (n + 1), x = wide / 2, tile = tiled(blend(color, '#ffffff', 0.12), y), nose = tiled('#3b7288', y);
        b.quad(tile, [-x, y, z - 0.05], [wide, 0, 0], [0, 0, -0.25]);
        b.quad(nose, [-x, y, z], [wide, 0, 0], [0, 0, -0.05], { bake: false });
        b.quad(tile, [-x, k === n - 1 ? w.floor : next, z], [wide, 0, 0], [0, y - (k === n - 1 ? w.floor : next), 0]);
        if (wide < long - 0.1) { b.quad(tile, [x, w.floor, z], [0, 0, -0.3], [0, y - w.floor, 0], { bake: false }); b.quad(tile, [-x, w.floor, z - 0.3], [0, 0, 0.3], [0, y - w.floor, 0], { bake: false }); }
      }
    });
    return;
  }
  const k = Math.floor(ring.length * 0.3), p = ring[k]!, q = ring[(k + 1) % ring.length]!, long = gap(p, q) || 1, into: Vec2 = [-(q[1] - p[1]) / long, (q[0] - p[0]) / long];
  ladder(b, zone, toward(p, q, 0.5), into, w);
}

/** Two bent steel tubes with treads between them, over the coping and down into the water. */
function ladder(b: MeshBuilder, zone: Zone, [x, z]: Vec2, into: Vec2, w: Water): void {
  const steel = b.batch(zone, { finish: 'brushedSteel' });
  b.place([x, w.rim, z], Math.atan2(into[0], into[1]) * 180 / Math.PI, () => {
    for (const s of [-0.24, 0.24]) b.tube(steel, [[s, 0.05, -0.42], [s, 0.55, -0.42], [s, 0.78, -0.28], [s, 0.78, -0.06], [s, 0.5, 0.07], [s, -0.2, 0.08], [s, -1.05, 0.08]], 0.021, { segments: 8, smooth: 4 });
    for (let k = 0; k < 3; k++) b.box(steel, [-0.23, -0.34 - k * 0.27, 0.05], [0.23, -0.31 - k * 0.27, 0.12], { bevel: 0.006, bake: false, occlude: false });
  });
}

/** Lamps in the walls, half way down, about every three metres and a half. */
function uplights(b: MeshBuilder, w: Water, zone: Zone): Vec3[] {
  const ring = wound(w.outline), total = lengthOf(ring, true), n = clamp(Math.round(total / 5), 2, 8), out: Vec3[] = [], deep = w.surface - w.floor, y = Math.max(w.floor + Math.min(0.12, deep / 2), w.surface - 0.5), k0 = Math.min(1, deep / 0.4), lens = b.batch(zone, { finish: 'gloss' }, 'lens', false), trim = b.batch(zone, { finish: 'brushedSteel' }, 'surface', false);
  if (!hasLamps(w)) return out;
  let s = total / n / 2;
  for (let k = 0, i = 0, before = 0; k < n && i < ring.length;) {
    const p = ring[i]!, q = ring[(i + 1) % ring.length]!, long = gap(p, q);
    if (before + long < s) { before += long; i++; continue; }
    const [x, z] = toward(p, q, clamp((s - before) / (long || 1), 0.1, 0.9)), into: Vec2 = [-(q[1] - p[1]) / (long || 1), (q[0] - p[0]) / (long || 1)];
    b.along([x, y, z], [x + into[0], y, z + into[1]], () => { b.lathe(trim, [0, 0, 0], [[0.11 * k0, 0], [0.108 * k0, 0.012], [0.085 * k0, 0.014]], 18); b.lathe(lens, [0, 0, 0], [[0.086 * k0, 0.011], [0, 0.016]], 16); });
    out.push([x + into[0] * 0.25, y, z + into[1] * 0.25]);
    s += total / n; k++;
  }
  return out;
}

/** Two dark lines along a lap pool's floor. */
function lanes(b: MeshBuilder, w: Water, zone: Zone, rot: number): void {
  const [cx, cz] = centroid(w.outline), W = w.entry.item.w ?? 12, D = w.entry.item.d ?? 2.5, dark = b.batch(zone, { finish: 'poolTile', color: sunk('#2b4a54', w.surface - w.floor) }, 'pool', false), long = W >= D;
  if (Math.min(W, D) < 1.4) return;
  b.place([cx, w.floor + 0.002, cz], rot + (long ? 0 : 90), () => { const l = Math.max(W, D) - 1.6, half = Math.min(W, D); for (const z of half > 2.2 ? [-half / 4, half / 4] : [0]) b.quad(dark, [-l / 2, 0, z + 0.06], [l, 0, 0], [0, 0, -0.12], { bake: false }); });
}

/** A mosaic of a sea turtle laid into the floor. */
function turtle(b: MeshBuilder, w: Water, zone: Zone, [x, z]: Vec2, width: number, depth: number, rot: number): void {
  const k = Math.min(width, depth) / 5, tile = (color: string): Brush => b.batch(zone, { finish: 'poolTile', color: sunk(color, w.surface - w.floor) }, 'pool', false), lay = (brush: Brush, points: Outline, y: number): void => { b.polygon(brush, wound(points).reverse().map(([px, pz]): Vec3 => [px * k, y, pz * k]), { bake: false }); };
  b.place([x, w.floor, z], rot + 24, () => {
    const skin = tile('#8a9a4e'), edge = tile('#2f4a3a'), shellTone = tile('#7a5a2e'), plate = [tile('#b07c3a'), tile('#9c6a34'), tile('#c08e48')], sand = tile('#d8c79a');
    lay(sand, disc([0, 0], 2.15, 1.95, 40), 0.002);
    const fin = (points: Outline): void => { lay(edge, offsetLoop(points, 0.05, 2), 0.004); lay(skin, points, 0.006); };
    for (const s of [-1, 1]) {
      fin([[s * 0.62, -0.62], [s * 1.1, -0.98], [s * 1.62, -0.92], [s * 1.95, -0.5], [s * 1.62, -0.56], [s * 1.2, -0.42], [s * 0.78, -0.2]]);
      fin([[s * 0.5, 0.86], [s * 0.86, 1.02], [s * 1.08, 1.4], [s * 0.76, 1.42], [s * 0.42, 1.12]]);
    }
    fin(disc([0, -1.42], 0.27, 0.36, 18));
    lay(edge, disc([0, 0], 0.98, 1.18, 36), 0.008); lay(shellTone, disc([0, 0], 0.92, 1.12, 36), 0.01);
    const hex = (cx: number, cz: number, r: number, c: number): void => lay(plate[c % 3]!, Array.from({ length: 6 }, (_, j): Vec2 => [cx + Math.cos((j + 0.5) / 6 * 2 * Math.PI) * r, cz + Math.sin((j + 0.5) / 6 * 2 * Math.PI) * r]), 0.012);
    [-0.66, -0.22, 0.22, 0.66].forEach((cz, j) => hex(0, cz, 0.24, j));
    for (const s of [-1, 1]) [-0.44, 0, 0.44].forEach((cz, j) => hex(s * 0.42, cz, 0.24, j + 1));
    for (const s of [-1, 1]) lay(edge, disc([s * 0.11, -1.56], 0.035, 0.045, 8), 0.008);
  });
}

/** A planted block standing out of a basin. */
function island(g: Garden, w: Water, zone: Zone, random: () => number): void {
  const { b, house } = g, spec = w.entry.item.island!, [x, z] = spec.at ?? centroid(w.outline), W = spec.w ?? 1.4, D = spec.d ?? 1.4, h = spec.h ?? 0.35, y = w.surface + h, color = spec.color ?? '#cfc9bd', body = b.batch(zone, { finish: 'concrete', color });
  b.place([x, 0, z], w.entry.item.rot ?? 0, () => {
    for (const [x0, z0, x1, z1] of [[-W / 2, D / 2 - 0.08, W / 2, D / 2], [-W / 2, -D / 2, W / 2, -D / 2 + 0.08], [-W / 2, -D / 2 + 0.08, -W / 2 + 0.08, D / 2 - 0.08], [W / 2 - 0.08, -D / 2 + 0.08, W / 2, D / 2 - 0.08]] as const) b.box(body, [x0, w.floor, z0], [x1, y, z1], { bevel: 0.01, bake: false, skip: ['B'] });
    b.quad(b.batch(zone, { finish: 'soil' }, 'surface', false), [-W / 2 + 0.08, y - 0.05, D / 2 - 0.08], [W - 0.16, 0, 0], [0, 0, -(D - 0.16)], { bake: false });
  });
  const kind = spec.plants ?? 'lavender', species = kind === 'topiary-ball' ? 'topiary-ball' : kind === 'agave' ? 'agave' : kind === 'tree' ? 'olive' : 'lavender', r = kind === 'agave' ? 0.38 : kind === 'topiary-ball' ? 0.34 : kind === 'tree' ? 1.3 : 0.26, spots = kind === 'tree' ? [[x, z] as Vec2] : scatter(random, { x: x - W / 2 + 0.18, z: z - D / 2 + 0.18, w: W - 0.36, d: D - 0.36 }, r * 1.5, () => true, { max: 14, blockers: [...g.entries.flatMap(({ item }) => (item !== w.entry.item && item.at && Math.abs(item.at[0] - x) < W / 2 && Math.abs(item.at[1] - z) < D / 2 ? [{ x: item.at[0], z: item.at[1], r: item.r ?? 0.4 }] : [])), ...blocksIn(g, w).map((o) => { const [bx, bz] = centroid(o); return { x: bx, z: bz, r: Math.sqrt(Math.abs(area(o)) / 2) }; })] });
  for (const [px, pz] of spots) house.plants.push(plantOf(species, { x: px, z: pz, y: y - 0.05 }, random, { radius: r * (0.85 + random() * 0.3) }));
}

/** Arched jets along the middle of a basin. */
function fountains(g: Garden, w: Water, n: number, high: number): void {
  const { b } = g, zone = g.zoneOf(w.outline), r = box(w.outline), long = r.w >= r.d, water = b.batch(zone, { finish: 'gloss', color: '#eaf3f5' }, 'glass', false), nozzle = b.batch(zone, { finish: 'bronze' });
  for (let k = 0; k < n; k++) {
    const t = n === 1 ? 0.5 : 0.15 + 0.7 * k / (n - 1), x = long ? r.x + r.w * t : r.x + r.w / 2, z = long ? r.z + r.d / 2 : r.z + r.d * t;
    b.cylinder(nozzle, [x, w.surface - 0.1, z], [x, w.surface + 0.03, z], 0.022, { segments: 8 });
    b.lathe(water, [x, w.surface, z], [[0.012, 0.03], [0.016, high * 0.6], [0.03, high * 0.92], [0.05, high], [0, high + 0.02]], 8);
  }
}

/** A tub of staves on a steel band, with a seat under the water. */
function hotTub(g: Garden, w: Water, zone: Zone): void {
  const { b } = g, { item, i } = w.entry, r = item.r ?? 1.1, [x, z] = item.at ?? [0, 0], color = item.color ?? '#8a5a38', low = w.rim - 0.86, wood: Surface = { finish: woodFinish(color), color }, body = b.batch(zone, wood), n = Math.round(2 * Math.PI * r / 0.13), inner = r - 0.13;
  const staves = (radius: number, out: 1 | -1, y0: number, y1: number, brush: Brush): void => {
    // Each stave is flat, with a fine groove on either side.
    b.grid(brush, n * 2, 1, (u, v) => { const a = u * 2 * Math.PI * out, k = Math.round(u * n * 2), q = radius - (k % 2 === 0 ? 0.006 * out : 0); return [x + Math.cos(a) * q, mix(y0, y1, v), z - Math.sin(a) * q]; }, { closed: true, shade: () => 1 });
  };
  staves(r, 1, low, w.rim - 0.03, body);
  b.lathe(b.batch(zone, wood, 'surface', false), [x, w.rim, z], [[r + 0.02, -0.035], [r + 0.022, -0.006], [r + 0.014, 0.004], [inner + 0.004, 0.004], [inner - 0.004, -0.004], [inner - 0.004, -0.05]], 40);
  const lining = b.batch(zone, { finish: 'gloss', color: sunk('#cfe0de', 0.6) }, 'pool', false);
  b.lathe(lining, [x, w.rim, z], [[inner - 0.42, -0.86], [inner - 0.42, -0.46], [inner, -0.44], [inner, -0.03]].reverse().map(([p, q]): Vec2 => [p!, q!]), 40);
  b.lathe(lining, [x, w.rim, z], [[inner - 0.41, -0.85], [0, -0.85]], 32);
  const steel = b.batch(zone, { finish: 'brushedSteel' }, 'surface', false);
  for (const y of [0.16, 0.6]) b.lathe(steel, [x, low + y, z], [[r + 0.001, 0], [r + 0.005, 0.002], [r + 0.005, 0.034], [r + 0.001, 0.036]], 40);
  for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * Math.PI; b.along([x + Math.cos(a) * inner, w.rim - 0.26, z + Math.sin(a) * inner], [x, w.rim - 0.26, z], () => b.lathe(steel, [0, 0, 0], [[0.035, 0], [0.03, 0.008], [0, 0.008]], 10)); }
  b.occluder([x - r * 0.7, low, z - r * 0.7], [x + r * 0.7, w.rim, z + r * 0.7]);
  if (w.rim - g.groundAt(x, z) > 0.2) b.collider([x - r * 0.86, low, z - r * 0.86], [x + r * 0.86, w.rim, z + r * 0.86]);
  g.take('object', disc([x, z], r + 0.05, r + 0.05, 20), i);
}

const ROCK = ['#8b867c', '#9a948a', '#7c776d', '#a39b8d'];
/** A boulder: a rounded lump, squashed and knocked about, a third of it in the ground. */
export function boulder(b: MeshBuilder, zone: Zone, [x, z]: Vec2, y: number, r: number, random: () => number, color = ROCK[Math.floor(random() * 4)]!, detail = 1): void {
  const cols = b.segments(r > 0.35 ? 18 * detail : 9 * detail, r < 0.09 ? 5 : 6), rows = b.segments(r > 0.35 ? 10 * detail : 5 * detail, r < 0.09 ? 3 : 4), squash = 0.55 + random() * 0.3, long = 1 + random() * 0.45, turn = random() * Math.PI * 2, waves = Array.from({ length: 7 }, () => ({ x: (random() - 0.5) * 5, y: (random() - 0.5) * 4, z: (random() - 0.5) * 5, p: random() * 6.28, a: 0.05 + random() * 0.07 }));
  // Flat cuts make it read as split stone and not as a ball.
  const cuts = Array.from({ length: 5 }, () => { const a = random() * Math.PI * 2, t = 0.08 + random() * 0.8, h = Math.sqrt(1 - t * t); return { x: Math.cos(a) * h, y: t, z: Math.sin(a) * h, d: 0.62 + random() * 0.24 }; }), ct = Math.cos(turn), st = Math.sin(turn);
  cuts.push(...cuts.slice(0, 2).map((q) => ({ ...q, x: -q.x, z: -q.z, d: q.d + 0.05 })));
  b.grid(b.batch(zone, { finish: 'rock', color }, 'surface', r > 0.3), cols, rows, (u, v) => {
    const a = u * 2 * Math.PI, e = -0.35 + v * (Math.PI / 2 + 0.35), c = Math.cos(e), dx = Math.cos(a) * c, dy = Math.sin(e), dz = -Math.sin(a) * c;
    let k = 1 + waves.reduce((s, w) => s + w.a * Math.sin(dx * w.x + dy * w.y + dz * w.z + w.p), 0);
    for (const q of cuts) { const d = dx * q.x + dy * q.y + dz * q.z; if (d > 0.05) k = Math.min(k, q.d / d); }
    const px = dx * k * long, pz = dz * k;
    return [x + (px * ct + pz * st) * r, y + (dy * k * squash - 0.06) * r, z + (-px * st + pz * ct) * r];
  }, { closed: true });
  if (r > 0.45) { b.collider([x - r * 0.7, y, z - r * 0.7], [x + r * 0.7, y + r * squash, z + r * 0.7]); b.occluder([x - r * 0.6, y, z - r * 0.6], [x + r * 0.6, y + r * squash * 0.8, z + r * 0.6]); }
}

/** Water lying in the ground itself, with stones, reeds and lilies, or in a stone rim when it is laid out by a rule. */
function pond(g: Garden, w: Water, plan: WaterPlan, zone: Zone, random: () => number): void {
  const { b, house } = g, { item, i } = w.entry, r = box(w.outline), across = Math.min(r.w, r.d);
  if (!w.natural) {
    shell(b, zone, w, '#4a5650');
    copingStones(b, shades(b, zone, { finish: 'concrete', color: item.color ?? '#b9b2a4' }), w.outline, 0.03, 0.34, w.rim - 0.03, w.rim + RIM, 0.62, random);
    g.take('water', offsetLoop(w.outline, 0.34), i);
  } else {
    // The ground slopes in from the rim, so water meets it wherever the slope passes the surface.
    const bank = clamp(across * 0.32, 0.5, 1.5), under = g.hard.filter((h) => h.kind !== 'door' && h.i !== i);
    house.cuts.push({ outline: w.outline, y: w.floor, bank: -bank });
    g.take('water', w.outline, i);
    const shore = resample(w.outline, 0.45, true);
    let s = random() * 1.2;
    for (const [k, p] of shore.entries()) {
      s -= 0.45;
      if (s > 0) continue;
      const size = 0.13 + Math.pow(random(), 2) * 0.36, q = shore[(k + 1) % shore.length]!, l = gap(p, q) || 1, into = (random() - 0.35) * 0.3, x = p[0] - (q[1] - p[1]) / l * into, z = p[1] + (q[0] - p[0]) / l * into;
      s = 0.35 + random() * (random() < 0.35 ? 3.4 : 0.6);
      if (under.some((h) => insideOutline(h.outline, x, z))) continue;
      // A drain in a fen has a bank of peat: no stones, and more reed.
      const bare = item.stones === false; if (!bare) boulder(b, zone, [x, z], w.rim - 0.09, size, random);
      if (random() < (bare ? 0.85 : 0.4)) house.plants.push(plantOf(random() < 0.6 ? 'reed' : 'iris', { x: x - (q[1] - p[1]) / l * 0.3, z: z + (q[0] - p[0]) / l * 0.3, y: w.surface - 0.22 }, random, { height: 0.7 + random() * 0.5 }));
    }
  }
  const lily = across > 2 ? Math.round(clamp(Math.abs(area(w.outline)) * 0.12, 2, 26)) : 1, inner = offsetLoop(w.outline, -Math.min(0.8, across * 0.25)), pads = scatter(random, r, 0.62, (x, z) => insideOutline(inner, x, z) && Math.sin(x * 1.3 + i) + Math.cos(z * 1.1 - i) > -0.2 && g.free(x, z, 0.5, (h) => h.i === i || h.kind === 'door'), { max: lily });
  for (const [x, z] of pads) house.plants.push(plantOf('water-lily', { x, z, y: w.surface }, random, { radius: 0.32 + random() * 0.24 }));
  // What stands in the water is cut out of it.
  const holes = g.hard.filter((h) => (h.kind === 'house' || h.kind === 'terrace') && h.outline.every(([x, z]) => insideOutline(w.outline, x, z))).map((h) => h.outline);
  if (holes.length > 0) { const [first] = difference(w.outline, holes); if (first) { plan.outline = first.outline; plan.holes = first.holes; } }
}

/** Blocks of masonry standing in a pool. */
const blocksIn = (g: Garden, w: Water): Outline[] => g.entries.flatMap(({ item: { type, path, t } }) => (type === 'wall-low' && path?.length === 2 && insideOutline(w.outline, (path[0]![0]! + path[1]![0]!) / 2, (path[0]![1]! + path[1]![1]!) / 2) ? [ribbon(path.map(([px, pz]): Vec2 => [px!, pz!]), t ?? 0.3)] : []));

/** Where a round thing stands clear of the blocks in the same pool and of the edges of its island, near the place given, and how wide it can be there. */
export function clearInPool(g: Garden, w: Water, at: Vec2, r: number): { at: Vec2; r: number } {
  const blocks = blocksIn(g, w), { island, rot } = w.entry.item, middle = centroid(w.outline), edge = island ? slab(island.at ?? middle, island.w ?? 1.4, island.d ?? 1.4, rot ?? 0) : null;
  if (blocks.length === 0) return { at, r };
  const room = ([x, z]: Vec2): number => Math.min(r, ...blocks.map((o) => distanceToOutline(o, x, z)), edge ? Math.abs(distanceToOutline(edge, x, z)) - 0.06 : r);
  let best = { at, r: room(at) }, score = best.r;
  for (let d = 0.08; d < 0.6; d += 0.08) for (let k = 0; k < 16; k++) {
    const p: Vec2 = [at[0] + Math.cos(k * Math.PI / 8) * d, at[1] + Math.sin(k * Math.PI / 8) * d], wide = room(p);
    if (wide - d * 0.15 > score) { best = { at: p, r: wide }; score = wide - d * 0.15; }
  }
  return best;
}

/** A drum of stone from the floor of a pool up to the foot of what stands in it. */
export function plinth(g: Garden, w: Water, [x, z]: Vec2, y: number, r: number): void {
  const c = w.entry.item.coping, color = (typeof c === 'object' && c !== null && c.material !== 'timber' ? c.color : undefined) ?? STONE, top = y - w.floor;
  g.b.lathe(g.b.batch(g.zoneOf(w.outline), { finish: 'concrete', color }), [x, w.floor, z], [[r, 0], [r, top - 0.066], [r + 0.022, top - 0.058], [r + 0.03, top - 0.05], [r + 0.03, top - 0.008], [r + 0.022, top], [0, top]], 36, 40);
}
