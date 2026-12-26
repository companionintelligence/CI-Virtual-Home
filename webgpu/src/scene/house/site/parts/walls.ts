import type { MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../../geometry/MeshBuilder';
import { distanceToOutline } from '../../../landscape/outline';
import type { GardenWall, WallGate } from '../../parts';
import { blend } from '../../surfaces';
import type { Entry, Garden } from '../garden';
import { along, gap, ribbon } from '../shapes';
import { bar, cutout } from '../structures';
import { alongLine, boarded, edgeOf, framed, headAt, LOOSE, mixed, pierced, voussoirs, type Cut } from './kit';

const MADE: Readonly<Record<NonNullable<GardenWall['material']>, Surface & { color: string }>> = { brick: { finish: 'brick', color: '#96604a' }, stone: { finish: 'stoneWall', color: '#a09887' }, render: { finish: 'stucco', color: '#e6e0d4' }, concrete: { finish: 'boardConcrete', color: '#a8a6a0' }, earth: { finish: 'boardConcrete', color: '#b58a63' } };
/** How deep a wall reaches into the ground. */
const ROOT = 0.2;
type Coping = NonNullable<GardenWall['coping']>;
const HIGH: Readonly<Record<Coping, number>> = { stone: 0.06, brick: 0.105, tile: 0.15, metal: 0.03, none: 0 };

export function cutOf({ at, w = 1, h = 2.05, kind = 'door', head, sill }: WallGate): Cut { return { at, w, sill: kind === 'window' ? sill ?? 1.1 : 0, head: kind === 'window' ? (sill ?? 1.1) + (head === 'moon' ? w : h) : head === 'moon' ? w * 0.94 : h, arch: head }; }

/** What lies on top of a stretch of wall and throws the rain off. */
function cope(b: MeshBuilder, zone: Zone, kind: Coping, color: string, long: number, y: number, thick: number, [start, end]: readonly [number, number], random: () => number): void {
  const x0 = -start, x1 = long + end, l = x1 - x0;
  if (kind === 'none' || l < 0.05) return;
  if (kind === 'brick') {
    // Bricks on edge across the wall, over a course of two tiles laid flat.
    const brick = mixed(b, zone, { finish: 'clay', color }, random, 0.12), n = Math.max(1, Math.round(l / 0.075)), half = Math.max(0.1, thick / 2 - 0.004);
    b.box(b.batch(zone, { finish: 'clay', color: blend(color, '#5d3324', 0.3) }), [x0, y, -half - 0.035], [x1, y + 0.018, half + 0.035], { bevel: 0.003, bake: false });
    b.box(b.batch(zone, { finish: 'concrete', color: '#b3a894' }), [x0 + 0.004, y + 0.018, -half + 0.006], [x1 - 0.004, y + 0.098, half - 0.006], { ...LOOSE, skip: ['B'] });
    for (let k = 0; k < n; k++) b.box(brick(), [x0 + l * k / n + 0.004, y + 0.018, -half], [x0 + l * (k + 1) / n - 0.004, y + 0.105 + random() * 0.003, half], { ...LOOSE, bevel: 0.004, skip: ['B'] });
    return;
  }
  if (kind === 'tile') {
    // Rounded tiles over the ridge of two slopes.
    const half = thick / 2 + 0.05, tile = mixed(b, zone, { finish: 'clay', color }, random, 0.12), n = Math.max(1, Math.round(l / 0.3)), slope = b.batch(zone, { finish: 'roofTile', color });
    for (const s of [-1, 1]) b.quad(slope, s > 0 ? [x0, y + 0.01, half] : [x1, y + 0.01, -half], [s * l, 0, 0], [0, 0.075, -s * half], { bake: false });
    b.box(slope, [x0, y - 0.004, -half], [x1, y + 0.011, half], { ...LOOSE, skip: ['T'] });
    for (const x of [x0, x1]) b.polygon(slope, (x === x0 ? [[x, y, -half], [x, y, half], [x, y + 0.085, 0]] : [[x, y, half], [x, y, -half], [x, y + 0.085, 0]]) as Vec3[], { bake: false });
    for (let k = 0; k < n; k++) b.cylinder(tile(), [x0 + l * k / n, y + 0.072, 0], [x0 + l * (k + 1) / n + 0.012, y + 0.08, 0], 0.062, { top: 0.056, segments: 10, bevel: 0.004 });
    return;
  }
  const half = thick / 2 + (kind === 'metal' ? 0.012 : 0.045), high = HIGH[kind], n = kind === 'metal' ? Math.max(1, Math.round(l / 2.4)) : Math.max(1, Math.round(l / 0.9)), stone = kind === 'metal' ? b.batch(zone, { finish: 'blackMetal', color }) : null, pick = mixed(b, zone, { finish: 'honedStone', color }, random, 0.05), body = b.batch(zone, { finish: 'concrete', color: blend(color, '#8a8172', 0.35) });
  // Weathered to both sides, with a groove under each edge that the drops cannot cross.
  const profile: Vec2[] = kind === 'metal' ? [[-half, -0.05], [-half, high - 0.008], [0, high], [half, high - 0.008], [half, -0.05]] : [[-half, 0.006], [-half, high - 0.02], [-half + 0.008, high - 0.012], [0, high], [half - 0.008, high - 0.012], [half, high - 0.02], [half, 0.006], [half - 0.012, 0], [half - 0.022, 0.008], [half - 0.032, 0], [-half + 0.032, 0], [-half + 0.022, 0.008], [-half + 0.012, 0]];
  for (let k = 0; k < n; k++) b.sweep(stone ?? pick(), profile, [[x0 + l * k / n + (k ? 0.003 : 0), y, 0], [x0 + l * (k + 1) / n - (k < n - 1 ? 0.003 : 0), y, 0]]);
  if (!stone) b.box(body, [x0 + 0.02, y - 0.01, -thick / 2 + 0.01], [x1 - 0.02, y + 0.03, thick / 2 - 0.01], { ...LOOSE, skip: ['T'] });
}

/** A leaf in a frame of the wall's opening, hinged on its left jamb, in the opening's own space: x from the hinge, z into the garden behind. */
function leaf(b: MeshBuilder, zone: Zone, gate: WallGate, cut: Cut, random: () => number): void {
  const { kind = 'door', color = kind === 'door' ? '#4d6a58' : kind === 'slats' ? '#8a6a48' : '#24282a' } = gate, wide = cut.w - 0.03, x0 = cut.at - cut.w / 2 + 0.015, low = 0.035, top = (x: number): number => headAt(cut, x0 + x) - 0.02;
  const iron = b.batch(zone, { finish: 'blackMetal', color: '#1f2224' }, 'surface', false);
  if (kind === 'iron') {
    const metal = b.batch(zone, framed(color)), n = Math.max(3, Math.round(wide / 0.115)), steps = cut.arch ? 14 : 1, rim: Vec3[] = Array.from({ length: steps + 1 }, (_, k): Vec3 => { const x = 0.012 + (wide - 0.024) * k / steps; return [x, top(x) - 0.012, 0]; });
    b.tube(metal, [[0.012, low, 0], ...rim, [wide - 0.012, low, 0]], 0.013, { segments: 6 });
    for (const y of [low + 0.05, Math.min(1.05, cut.head * 0.5), ...(cut.arch ? [cut.head - cut.w * (cut.arch === 'round' ? 0.5 : 0.16) - 0.02] : [])]) bar(b, metal, [0.02, y, 0], [wide - 0.02, y, 0], 0.012, 0.032, { caps: false });
    for (let k = 1; k < n; k++) { const x = wide * k / n; b.cylinder(metal, [x, low + 0.02, 0], [x, top(x) - 0.01, 0], 0.0075, { segments: 6, bevel: 0, caps: false }); }
    // Rings between the two lower rails.
    const y = Math.min(1.05, cut.head * 0.5) + 0.07;
    for (let k = 0; k < n; k++) { const c = wide * (k + 0.5) / n; b.tube(metal, Array.from({ length: 12 }, (_, j): Vec3 => [c + Math.cos(j / 6 * Math.PI) * 0.042, y + Math.sin(j / 6 * Math.PI) * 0.042, 0]), 0.0055, { segments: 5, closed: true }); }
    b.tube(iron, [[wide - 0.05, 1.0, 0.015], [wide - 0.05, 1.0, 0.055], [wide - 0.16, 1.0, 0.06]], 0.008, { segments: 6 });
  } else if (kind === 'slats') {
    const metal = b.batch(zone, framed('#26292b')), wood = mixed(b, zone, { ...boarded(color), color }, random, 0.1), n = Math.max(3, Math.round(wide / 0.062));
    for (const y of [low + 0.12, cut.head * 0.5, cut.head - 0.22]) bar(b, metal, [0.01, y, -0.018], [wide - 0.01, y, -0.018], 0.018, 0.04);
    for (let k = 0; k < n; k++) { const x = wide * (k + 0.5) / n; b.box(wood(), [x - 0.021, low, -0.008], [x + 0.021, top(x), 0.02], { ...LOOSE, bevel: 0.002, upright: true }); }
    bar(b, iron, [wide - 0.05, 0.85, 0.05], [wide - 0.05, 1.25, 0.05], 0.018, 0.018, { up: [0, 0, 1] });
  } else {
    const wood = mixed(b, zone, { ...boarded(color), color }, random, 0.045), n = Math.max(3, Math.round(wide / 0.135)), back = b.batch(zone, { ...boarded(color), color: blend(color, '#14110d', 0.12) });
    // Planks with a groove between them, held by three ledges and a brace behind.
    for (let k = 0; k < n; k++) {
      const p = wide * k / n + 0.0015, q = wide * (k + 1) / n - 0.0015, heads = [0, 0.25, 0.5, 0.75, 1].map((u): Vec2 => [q + (p - q) * u, top(q + (p - q) * u)]);
      cutout(b, wood(), [[p, low], [q, low], ...heads], 0.028);
    }
    const spring = cut.head - (cut.arch === 'round' ? cut.w / 2 : cut.arch ? cut.w * 0.16 : 0.2), rows = [0.26, spring * 0.52, spring - 0.12];
    for (const y of rows) b.box(back, [0.03, y - 0.065, -0.044], [wide - 0.03, y + 0.065, -0.0135], { ...LOOSE, bevel: 0.004 });
    for (const [a, c] of [[rows[0]!, rows[1]!], [rows[1]!, rows[2]!]] as const) bar(b, back, [0.06, a + 0.07, -0.029], [wide - 0.08, c - 0.07, -0.029], 0.024, 0.09, { up: [0, 0, 1], caps: false });
    // Strap hinges, a ring to pull and a latch.
    for (const y of [rows[0]!, rows[2]!]) b.box(iron, [0, y - 0.018, 0.0145], [wide * 0.62, y + 0.018, 0.019], { ...LOOSE, bevel: 0.0015 });
    b.tube(iron, Array.from({ length: 14 }, (_, j): Vec3 => [wide - 0.1 + Math.cos(j / 7 * Math.PI) * 0.042, 0.98 + Math.sin(j / 7 * Math.PI) * 0.042, 0.024]), 0.0065, { segments: 6, closed: true });
    b.box(iron, [wide - 0.125, 1.0, 0.0145], [wide - 0.075, 1.09, 0.018], { ...LOOSE, bevel: 0.002 });
  }
  if (cut.head > 0.3) b.collider([0, 0, -0.04], [wide, Math.min(cut.head, 2), 0.04]);
}

/** Upright bars before a window in a wall. */
function grille(b: MeshBuilder, zone: Zone, cut: Cut, color: string): void {
  const metal = b.batch(zone, framed(color), 'surface', false), n = Math.max(2, Math.round(cut.w / 0.12)), edge = edgeOf(cut);
  for (let k = 1; k < n; k++) { const x = cut.at - cut.w / 2 + cut.w * k / n; b.cylinder(metal, [x, lowAt(edge, x, cut), 0], [x, headAt(cut, x), 0], 0.009, { segments: 6, bevel: 0, caps: false }); }
  if (cut.arch !== 'moon') for (const v of [0.2, 0.8]) bar(b, metal, [cut.at - cut.w / 2, cut.sill + (cut.head - cut.sill) * v, 0], [cut.at + cut.w / 2, cut.sill + (cut.head - cut.sill) * v, 0], 0.012, 0.03, { caps: false });
}
const lowAt = (edge: readonly Vec2[], x: number, cut: Cut): number => { if (cut.arch !== 'moon') return cut.sill; const r = cut.w / 2, y = cut.head - r; return Math.max(cut.sill, y - Math.sqrt(Math.max(0, r * r - (x - cut.at) * (x - cut.at))), Math.min(...edge.map((p) => p[1]))); };

/** Where along a stretch its piers stand: at its ends where they are free, beside its wider gates, and evenly between. */
function piersOf(long: number, every: number, cuts: readonly Cut[], ends: readonly [boolean, boolean], half: number): number[] {
  if (every <= 0) return [];
  const fixed = [...(ends[0] ? [half] : []), ...cuts.filter((c) => c.sill === 0).flatMap((c) => [c.at - c.w / 2 - half - 0.02, c.at + c.w / 2 + half + 0.02]), ...(ends[1] ? [long - half] : [])].filter((x) => x > half - 0.01 && x < long - half + 0.01).sort((p, q) => p - q), out = [...fixed], stops = [0, ...fixed, long];
  for (let k = 0; k + 1 < stops.length; k++) { const p = stops[k]!, q = stops[k + 1]!, n = Math.round((q - p) / every); for (let j = 1; j < n; j++) { const x = p + (q - p) * j / n; if (!cuts.some((c) => Math.abs(c.at - x) < c.w / 2 + half + 0.05)) out.push(x); } }
  return out.sort((p, q) => p - q).filter((x, k, all) => k === 0 || x - all[k - 1]! > 2 * half);
}

/** How far the ground may rise or fall under one stretch of a wall before the wall steps, and the shortest stretch. */
const STEP = 0.3, SHORTEST = 1.6;
/** The line of a wall with a corner wherever it steps on a slope, never in a gate or close to one. */
function stepped(g: Garden, line: readonly Vec2[], gates: readonly { at: number; w?: number }[], y: number | undefined): Vec2[] {
  if (!g.house.land || y !== undefined || line.length < 2) return [...line];
  const out: Vec2[] = [line[0]!];
  let start = 0;
  line.slice(1).forEach((q, k) => {
    const p = line[k]!, long = gap(p, q), n = Math.min(Math.floor(long / SHORTEST), Math.ceil(Math.abs(g.standAt(...p) - g.standAt(...q)) / STEP));
    for (let j = 1; j < n; j++) { const s = long * j / n; if (gates.every((e) => Math.abs(e.at - start - s) > (e.w ?? 1) / 2 + 0.45)) out.push(along([p, q], s).at); }
    out.push(q); start += long;
  });
  return out;
}

export function buildGardenWall(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, wall = item as unknown as GardenWall, drawn = (wall.path ?? []).map((p): Vec2 => [p[0], p[1]]), line = stepped(g, drawn, wall.gates ?? [], item.y), random = g.random(i, 'wall');
  if (line.length < 2) { g.problem(`garden wall ${i} has no line`); return; }
  const { h = 2.2, material = 'brick', t = material === 'stone' ? 0.42 : material === 'earth' ? 0.4 : material === 'brick' ? 0.33 : 0.25 } = wall, made = MADE[material], surface = { ...made, color: wall.color ?? made.color };
  const coping = wall.coping ?? (material === 'brick' ? 'brick' : material === 'concrete' ? 'none' : material === 'earth' ? 'tile' : 'stone'), copingColor = wall.copingColor ?? (coping === 'brick' ? blend(surface.color, '#7a4434', 0.2) : coping === 'tile' ? '#a8694c' : coping === 'metal' ? '#4a4d4c' : '#cfc7b6'), every = wall.piers ?? (material === 'brick' || material === 'stone' ? 3.2 : 0);
  const closed = line.length > 3 && gap(line[0]!, line.at(-1)!) < 0.05, base = Math.min(...line.map(([x, z]) => g.standAt(x, z, item.y))), steps = house.land !== undefined && item.y === undefined, lengths = line.slice(1).map((q, k) => gap(line[k]!, q)), total = lengths.reduce((sum, l) => sum + l, 0), gates = wall.gates ?? [];
  for (const gate of gates) if (gate.at < 0 || gate.at > total) g.problem(`garden wall ${i} is ${total.toFixed(1)} m long and has a gate at ${gate.at}`);
  let start = 0;
  line.slice(1).forEach((q, k) => {
    const p = line[k]!, long = lengths[k]!, from = start, own = gates.filter((e) => e.at >= from && e.at < from + long).map((gate) => ({ gate, cut: cutOf({ ...gate, at: gate.at - from }) })), cuts = own.map((o) => o.cut), zone = house.yardAt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), body = b.batch(zone, surface);
    start += long;
    if (long < 0.05) return;
    // The later of two stretches runs on through the corner between them, so that it closes.
    const first = k === 0 && !closed, last = k === lengths.length - 1 && !closed, free = (at: Vec2): boolean => !g.hard.some((o) => o.i !== i && (o.kind === 'house' || o.kind === 'wall') && distanceToOutline(o.outline, at[0], at[1]) < 0.35), ends: readonly [boolean, boolean] = [first && free(p), last && free(q)], pr = Math.max(0.17, t / 2 + 0.03), out = t / 2 + 0.056;
    for (const c of cuts) if (c.at - c.w / 2 < 0.05 || c.at + c.w / 2 > long - 0.05 || c.head > h - 0.1) g.problem(`garden wall ${i}: the gate at ${(c.at + from).toFixed(2)} does not fit its stretch of the wall`);
    // On a slope each stretch stands level on the highest ground under it, or on that of its gate, and a footing closes what is left below.
    const way = own.find((o) => o.cut.sill === 0), under = steps ? [0, 0.5, 1].map((u) => g.standAt(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u)) : [], foot = !steps ? base : way ? g.standAt(...along([p, q], way.cut.at).at) : Math.max(...under), deep = steps ? foot - Math.min(...under) : 0;
    b.place([p[0], foot, p[1]], alongLine(p, q), () => {
      if (deep > 0.02) b.box(body, [first ? 0 : -t / 2, -ROOT - deep, -t / 2], [last ? long : long + t / 2, -ROOT, t / 2], { skip: ['T', 'B'] });
      const x0 = first ? 0 : -t / 2, shift = (c: Cut): Cut => ({ ...c, at: c.at - x0 }), grow = last ? 0 : t / 2;
      b.place([x0, 0, 0], 0, () => pierced(b, body, long - x0 + grow, -ROOT, h, t, cuts.map(shift), { top: coping === 'none' }));
      const piers = piersOf(long, every, cuts, ends, pr), brick = mixed(b, zone, { finish: 'clay', color: surface.color }, random, 0.14);
      for (const x of piers) {
        b.box(body, [x - pr, -ROOT, -out], [x + pr, h + HIGH[coping] + 0.03, out], { bevel: 0.006, skip: ['B', 'T'], occlude: false });
        // A cap in two steps under a low pyramid.
        const cap = b.batch(zone, { finish: 'honedStone', color: coping === 'brick' || coping === 'tile' ? '#c9beaa' : copingColor }), y = h + HIGH[coping] + 0.03, a = pr + 0.035, c = out + 0.035;
        b.box(cap, [x - a, y, -c], [x + a, y + 0.045, c], { ...LOOSE, bevel: 0.008 });
        const ring: Vec3[] = [[x - a + 0.012, y + 0.045, c - 0.012], [x + a - 0.012, y + 0.045, c - 0.012], [x + a - 0.012, y + 0.045, -c + 0.012], [x - a + 0.012, y + 0.045, -c + 0.012]];
        ring.forEach((r, n) => b.polygon(cap, [r, ring[(n + 1) % 4]!, [x, y + 0.11, 0]], { bake: false }));
      }
      // The coping lies between the piers.
      const stops: (readonly [number, number])[] = [[-Infinity, x0 - (ends[0] || !first ? 0 : 0)], ...piers.map((x) => [x - pr, x + pr] as const), [long + grow, Infinity]];
      for (let n = 0; n + 1 < stops.length; n++) { const a = stops[n]![1], c = stops[n + 1]![0]; if (c - a > 0.04) b.place([a, 0, 0], 0, () => cope(b, zone, coping, copingColor, c - a, h, t, [0, 0], random)); }
      for (const { gate, cut } of own) {
        if (material !== 'earth' && material !== 'concrete' && (cut.arch || material === 'brick')) voussoirs(b, zone, material === 'brick' ? brick : mixed(b, zone, { finish: 'honedStone', color: '#c9beaa' }, random, 0.06), cut, t, material === 'brick' ? {} : { deep: material === 'render' ? 0.15 : 0.24, wide: 0.19, proud: 0.014 });
        if (gate.kind === 'window') { grille(b, zone, cut, gate.color ?? '#24282a'); b.box(b.batch(zone, { finish: 'honedStone', color: '#c9beaa' }), [cut.at - cut.w / 2 - 0.04, cut.sill - 0.05, -t / 2 - 0.03], [cut.at + cut.w / 2 + 0.04, cut.sill + 0.004, t / 2 + 0.03], { ...LOOSE, bevel: 0.006 }); continue; }
        // A threshold worn by feet, and the leaf swung into the garden.
        b.box(b.batch(zone, { finish: 'honedStone', color: '#a89f8f' }), [cut.at - cut.w / 2, -0.06, -t / 2 - 0.06], [cut.at + cut.w / 2, 0.022, t / 2 + 0.06], { ...LOOSE, bevel: 0.008, skip: ['B'] });
        if (gate.kind === 'open' || cut.arch === 'moon') continue;
        // Its hinge stands at the back of the wall.
        const x = cut.at - cut.w / 2 + 0.015, at = Math.max(0, Math.min(110, gate.ajar ?? 78));
        b.place([x, 0, -t / 2 + 0.05], at, () => leaf(b, zone, gate, cut, random));
        b.box(b.batch(zone, { finish: 'blackMetal', color: '#1f2224' }, 'surface', false), [cut.at + cut.w / 2 - 0.012, 0.96, -t / 2 + 0.02], [cut.at + cut.w / 2, 1.06, -t / 2 + 0.07], LOOSE);
      }
    });
    // Between its ways it takes the ground, and before each a step of it stays free.
    let from0 = 0;
    for (const c of [...cuts].filter((o) => o.sill === 0).sort((m, n) => m.at - n.at)) { strip(g, i, p, q, from0, c.at - c.w / 2, t); strip(g, i, p, q, c.at - c.w / 2, c.at + c.w / 2, 1.8, 'door'); from0 = c.at + c.w / 2; }
    strip(g, i, p, q, from0, long, t);
  });
}

function strip(g: Garden, i: number, p: Vec2, q: Vec2, from: number, to: number, wide: number, kind: 'wall' | 'door' = 'wall'): void {
  if (to - from > 0.02) g.take(kind, ribbon([along([p, q], from).at, along([p, q], to).at], wide + 0.08), i);
}
