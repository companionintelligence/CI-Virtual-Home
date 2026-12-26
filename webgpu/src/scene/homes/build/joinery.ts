import type { Brush, MeshBuilder, Surface, Vec3 } from '../../geometry/MeshBuilder';
import type { HomeSpec } from '../../schema/HomeSpec';
import { fine, middle, OUTWARD, SHADOW, type Build } from './kit';

type Cabinet = HomeSpec['cabinetry'][number];
type Counter = Extract<Cabinet, { kind: 'run' | 'island' }>;
const KICK = 0.1, TOP = 0.04, SLAT = 0.042, STEEL: Surface = { finish: 'brushedSteel' }, BLACK: Surface = { finish: 'gloss', color: '#0f1011' };

/** Built-in cabinets, seen from their front: +X to the right, +Z toward the viewer. */
export function buildCabinet(h: Build, c: Cabinet): void {
  const { b } = h, [x, z] = middle(c.rect), zone = h.zoneAt(x, z), { turn } = OUTWARD[c.front], sideways = turn === 90 || turn === 270, w = sideways ? c.rect.d : c.rect.w, d = sideways ? c.rect.w : c.rect.d;
  b.place([x, 0, z], turn, () => {
    if (c.kind === 'tall') tall(h, zone, c, w, d); else counter(h, zone, c, w, d);
    b.collider([-w / 2, 0, -d / 2], [w / 2, c.kind === 'tall' ? c.height : c.counterHeight, d / 2]);
  });
}

/** Doors and drawers over a front from x0 to x1 and y0 to y1 at depth z, with the shadow of the joints behind them. Slats run across all of them. */
function fronts(b: MeshBuilder, zone: string, surface: Surface, x0: number, x1: number, y0: number, y1: number, z: number, { slatted, rows, wide = 0.62 }: { slatted: boolean; /** Heights of the joints between y0 and y1. */ rows: readonly number[]; wide?: number }): void {
  const body = b.batch(zone, surface), w = x1 - x0, n = Math.max(1, Math.round(w / wide)), g = 0.0016, edges = [y0, ...rows, y1];
  b.quad(b.batch(zone, SHADOW), [x0, y0, z - 0.02], [w, 0, 0], [0, y1 - y0, 0], { bake: false });
  if (!slatted) {
    for (let i = 0; i < n; i++) for (let j = 0; j + 1 < edges.length; j++) b.box(body, [x0 + w * i / n + g, edges[j]! + g, z - 0.019], [x0 + w * (i + 1) / n - g, edges[j + 1]! - g, z], { skip: ['N'], bevel: 0.0015, upright: true, occlude: false });
    return;
  }
  const count = Math.max(2, Math.round(w / SLAT)), pitch = w / count;
  for (let j = 0; j + 1 < edges.length; j++) for (let i = 0; i < count; i++) b.box(body, [x0 + i * pitch + 0.006, edges[j]! + g, z - 0.02], [x0 + (i + 1) * pitch - 0.006, edges[j + 1]! - g, z], { skip: ['N', 'T', 'B'], upright: true, bake: false, occlude: false });
}

function counter(h: Build, zone: string, c: Counter, w: number, d: number): void {
  const { b, spec } = h, island = c.kind === 'island', end = island ? 0.04 : 0, high = c.counterHeight, under = high - TOP, x0 = -w / 2 + end, x1 = w / 2 - end, face = d / 2 - 0.022, back = island ? -d / 2 + 0.3 : -d / 2, body = b.batch(zone, c.body), stone = b.batch(zone, c.counter), kick = b.batch(zone, SHADOW);
  const sinks = c.fittings.filter((f) => f.kind === 'sink'), hobs = c.fittings.filter((f) => f.kind === 'hob');
  b.box(kick, [x0, 0, back + (island ? 0.05 : 0)], [x1, KICK, face - 0.06], { skip: ['T', 'B'], bake: false, occlude: false });
  b.box(body, [x0, KICK, back + 0.02], [x1, under - 0.018, face - 0.02], { skip: ['S', 'T'], upright: true });
  b.quad(kick, [x0, under - 0.02, face - 0.024], [w - 2 * end, 0, 0], [0, 0.02, 0], { bake: false });
  fronts(b, zone, c.body, x0, x1, KICK, under - 0.02, face, { slatted: c.slatted && !island, rows: [under - 0.02 - 0.2], wide: 0.9 });
  // Guests sit at the back of an island, under its overhang.
  if (island) b.place([0, 0, 0], 180, () => fronts(b, zone, c.body, -x1, -x0, KICK, under - 0.02, -back, { slatted: c.slatted, rows: [] }));
  const z0 = -d / 2, z1 = d / 2, cut = sinks.map((f) => ({ x: f.at, w: 0.76, z0: island ? face - 0.56 : -0.17, d: 0.42 }));
  b.box(stone, [-w / 2, under, z0], [w / 2, high, z1], { skip: ['T'], bevel: 0, occlude: true });
  const flat = (a: number, c0: number, e: number, f: number): Vec3[] => [[a, high, f], [e, high, f], [e, high, c0], [a, high, c0]];
  b.polygon(stone, flat(-w / 2, z0, w / 2, z1), { holes: cut.map((s) => flat(s.x - s.w / 2, s.z0, s.x + s.w / 2, s.z0 + s.d)) });
  if (island) for (const s of [-1, 1]) b.box(stone, [s < 0 ? -w / 2 : w / 2 - end, 0, z0], [s < 0 ? -w / 2 + end : w / 2, under, z1], { skip: ['T', 'B'], upright: true });
  else b.box(stone, [-w / 2, high, z0], [w / 2, high + 0.43, z0 + 0.02], { skip: ['B', 'N'], bevel: 0.002 });
  for (const s of cut) sink(b, zone, s.x, high, s.z0, s.w, s.d, b.batch(zone, spec.palette.metal), island ? -1 : 1);
  for (const f of hobs) hob(b, zone, f.at, high, island ? face - 0.33 : 0.01);
}

/** A steel basin under the stone, with its tap. `way` is the side the tap stands on: behind the basin, or before it. */
function sink(b: MeshBuilder, zone: string, x: number, y: number, z0: number, w: number, d: number, metal: Brush, way: 1 | -1): void {
  const steel = b.batch(zone, STEEL), low = y - 0.23, x0 = x - w / 2, z1 = z0 + d;
  b.quad(steel, [x0, low, z1], [w, 0, 0], [0, 0, -d]);
  b.quad(steel, [x0, low, z0], [w, 0, 0], [0, 0.23, 0]); b.quad(steel, [x0 + w, low, z1], [-w, 0, 0], [0, 0.23, 0]); b.quad(steel, [x0, low, z1], [0, 0, -d], [0, 0.23, 0]); b.quad(steel, [x0 + w, low, z0], [0, 0, d], [0, 0.23, 0]);
  b.lathe(steel, [x, low + 0.001, z0 + d / 2], [[0.046, 0], [0.044, 0.004], [0.03, 0.002], [0, 0.001]], 16);
  const at = way > 0 ? z0 - 0.055 : z1 + 0.055, s = way;
  b.cylinder(metal, [x, y, at], [x, y + 0.05, at], 0.024, { segments: 16, bevel: 0.002 });
  b.tube(metal, [[x, y + 0.04, at], [x, y + 0.27, at], [x, y + 0.36, at + s * 0.05], [x, y + 0.385, at + s * 0.11], [x, y + 0.36, at + s * 0.17], [x, y + 0.29, at + s * 0.195]], 0.0115, { segments: 10, smooth: 4 });
  b.tube(metal, [[x + 0.02, y + 0.075, at], [x + 0.05, y + 0.08, at], [x + 0.115, y + 0.1, at]], 0.006, { segments: 6 });
}

/** Black glass with four faint rings. */
function hob(b: MeshBuilder, zone: string, x: number, y: number, z: number): void {
  b.box(b.batch(zone, BLACK), [x - 0.4, y + 0.0004, z - 0.26], [x + 0.4, y + 0.006, z + 0.26], { skip: ['B'], bevel: 0.002, bake: false, occlude: false });
  const line = b.batch(zone, { finish: 'gloss', color: '#7c7f82' }, 'surface', false);
  fine(b, () => {
    for (const [u, v, r] of [[-0.22, -0.11, 0.1], [-0.22, 0.13, 0.08], [0.2, -0.1, 0.08], [0.2, 0.12, 0.105]] as const) b.lathe(line, [x + u, y + 0.0066, z + v], [[r, 0], [r - 0.0025, 0.0001]], 28);
    b.quad(line, [x - 0.09, y + 0.0066, z + 0.235], [0.18, 0, 0], [0, 0, -0.004], { bake: false });
  });
}

/** Cupboards up to the ceiling, with an oven or a refrigerator behind the same doors. */
function tall(h: Build, zone: string, c: Extract<Cabinet, { kind: 'tall' }>, w: number, d: number): void {
  const { b, spec } = h, body = b.batch(zone, c.body), face = d / 2 - 0.004, high = c.height, metal = b.batch(zone, spec.palette.metal), oven = c.fittings.find((f) => f.kind === 'oven'), fridge = c.fittings.some((f) => f.kind === 'fridge');
  b.box(b.batch(zone, SHADOW), [-w / 2, 0, -d / 2], [w / 2, KICK, face - 0.06], { skip: ['T', 'B'], bake: false, occlude: false });
  b.box(body, [-w / 2, KICK, -d / 2], [w / 2, high, face - 0.02], { skip: ['S'], upright: true });
  if (!oven) {
    fronts(b, zone, c.body, -w / 2, w / 2, KICK, high - 0.012, face, { slatted: c.slatted, rows: fridge ? [0.86, 2.14] : [2.14], wide: fridge ? 0.9 : 0.6 });
    const pull = (x: number, y0: number, y1: number): void => { b.box(metal, [x - 0.009, y0, face + 0.028], [x + 0.009, y1, face + 0.04], { bevel: 0.003, bake: false, occlude: false }); for (const y of [y0 + 0.08, y1 - 0.08]) b.box(metal, [x - 0.006, y - 0.006, face - 0.006], [x + 0.006, y + 0.006, face + 0.03], { skip: ['N', 'S'], bake: false, occlude: false }); };
    if (fridge) for (const s of [-1, 1]) { pull(s * 0.05, 1, 1.9); pull(s * 0.05, 0.42, 0.8); } else pull(w / 2 - 0.06, 0.95, 1.45);
    return;
  }
  const half = 0.3, y0 = 0.74, glass = b.batch(zone, BLACK), steel = b.batch(zone, STEEL);
  fronts(b, zone, c.body, -w / 2, w / 2, KICK, y0, face, { slatted: c.slatted, rows: [0.42], wide: w }); fronts(b, zone, c.body, -w / 2, w / 2, y0 + 1.07, high - 0.012, face, { slatted: c.slatted, rows: [], wide: w / 2 });
  for (const s of [-1, 1]) if (w / 2 - half > 0.01) b.box(body, [s < 0 ? -w / 2 : half + 0.002, y0 + 0.002, face - 0.02], [s < 0 ? -half - 0.002 : w / 2, y0 + 1.068, face], { skip: ['N'], bevel: 0.0015, upright: true, occlude: false });
  for (const [a, e, bar] of [[y0, y0 + 0.6, true], [y0 + 0.604, y0 + 1.066, true]] as const) {
    b.box(glass, [-half + 0.002, a + 0.002, face - 0.02], [half - 0.002, e - 0.09, face + 0.006], { skip: ['N'], bevel: 0.002, bake: false, occlude: false }); b.box(steel, [-half + 0.002, e - 0.088, face - 0.02], [half - 0.002, e - 0.002, face + 0.006], { skip: ['N'], bevel: 0.002, bake: false, occlude: false });
    if (bar) { b.cylinder(steel, [-half + 0.05, e - 0.13, face + 0.05], [half - 0.05, e - 0.13, face + 0.05], 0.008, { segments: 10 }); for (const s of [-1, 1]) b.cylinder(steel, [s * (half - 0.08), e - 0.13, face], [s * (half - 0.08), e - 0.13, face + 0.05], 0.006, { segments: 6, caps: false }); }
    fine(b, () => { b.quad(b.batch(zone, { finish: 'gloss', color: '#cfe3ea' }, 'led', false), [-0.035, e - 0.052, face + 0.0066], [0.07, 0, 0], [0, 0.016, 0], { bake: false }); for (const s of [-1, 1]) b.cylinder(b.batch(zone, BLACK), [s * 0.17, e - 0.045, face + 0.005], [s * 0.17, e - 0.045, face + 0.024], 0.016, { segments: 14, bevel: 0.002 }); });
  }
}
