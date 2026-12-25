import { add, cross, curve, dot, lerp, scale, subtract, unit, type Brush, type MeshBuilder, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { GOLDEN, sheet, type Sheet } from '../d/plants';
import { LOOSE, TAU, around, between, blend, jitter, spread } from '../d/shapes';

// What the garden's things have in common: leaves and stems of few triangles, soil, pots, markers, packets and tools.
export const variant = ({ item: { n } }: Piece): number => (typeof n === 'number' ? n : 1);
type Triangle = [number, number, number];
const SIDES = [1, -1] as const;

/** One edge of a leaf from its stalk to its tip: [share of half its width, place along it]. */
export type Edge = readonly Vec2[];
export const KITE: Edge = [[1, 0.42]], POINTED: Edge = [[1, 0.28], [0.66, 0.68]], OVAL: Edge = [[0.8, 0.2], [1, 0.46], [0.62, 0.82]], NOTCHED: Edge = [[1, 0.27], [0.54, 0.47], [0.7, 0.62]], BROAD: Edge = [[0.86, 0.26], [0.7, 0.44], [1, 0.66]];

/** A leaf folded along its middle, of as few triangles as its outline needs; phones get the outline's tips alone. */
export function leaf(b: MeshBuilder, brush: Brush, { width, edge = KITE, depth = 0.55, ...on }: Sheet & { width: number; edge?: Edge; /** How dark it is at its stalk. */ depth?: number }): void {
  const put = sheet({ fold: 0.32, droop: 0.5, ...on }), side = b.quality < 0.75 ? edge.filter(([x], i) => x > (edge[i - 1]?.[0] ?? 0) && x > (edge[i + 1]?.[0] ?? 0)) : edge, n = side.length, { batch } = brush, first = batch.vertices;
  b.mesh(brush, [put(0, 0), put(0, 1), ...SIDES.flatMap((s) => side.map(([x, v]) => put(s * x * width / 2, v)))], SIDES.flatMap((s, k) => side.map((_, i): Triangle => { const a = 2 + k * n + i, c = i + 1 < n ? a + 1 : 1; return s > 0 ? [0, c, a] : [0, a, c]; })), 25);
  for (let i = first; i < batch.vertices; i += 3) batch.charts[i] = -1 - Math.round(depth * 255);
}

/** The same leaf or stem turned back or, where that does not help, shortened, so that it and `more` past its tip stay between x = -w and w and z = -d and d. */
export function kept(on: Sheet, [w, d]: Vec2, more: number, turn = true): Sheet {
  const over = (s: Sheet): number => { const put = sheet(s); return more + Math.max(...[0.5, 0.8, 1].flatMap((v) => { const [x, , z] = put(0, v); return [Math.abs(x) - w, Math.abs(z) - d]; })); };
  const ways = turn ? [on, ...[[-1, 0], [-1, Math.PI], [1, Math.PI]].map(([s, t]): Sheet => ({ ...on, heading: t! + s! * on.heading }))] : [on];
  let best = ways.find((s) => over(s) <= 0) ?? ways.reduce((a, c) => (over(c) < over(a) ? c : a));
  for (let i = 0; i < 12 && over(best) > 0; i++) best = { ...best, length: best.length * 0.9 };
  return best;
}

/** Three leaflets on one stalk, as beans and strawberries have. */
export function trefoil(b: MeshBuilder, brush: Brush, at: Vec3, heading: number, tilt: number, size: number, edge: Edge, wide = 0.72): void {
  for (const k of [0, 1, -1]) leaf(b, brush, { at, heading: heading + k * 1.5, tilt: tilt + (k ? 0.12 : 0), length: size * (k ? 0.88 : 1), width: size * wide, edge });
}

/** Pairs of small leaflets along one bent rib. `reach` gives their length by their place along it. */
export function frond(b: MeshBuilder, brush: Brush, on: Sheet, pairs: number, reach: (t: number) => number, bare = 0.12): void {
  const put = sheet(on), points: Vec3[] = [], faces: Triangle[] = [], n = b.segments(pairs), step = (1 - bare) / n, { batch } = brush, first = batch.vertices;
  for (let i = 0; i < n; i++) for (const s of SIDES) {
    const t = (i + 0.5) / n, v = bare + step * i, l = reach(t), a = points.length;
    points.push(put(0, v), put(s * l * 0.36, v + step * 1.1, 0.05 * l), put(s * l, v + step * (0.9 + t), -0.16 * l), put(s * l * 0.42, v + step * 0.04, 0.05 * l));
    faces.push(...(s > 0 ? [[a, a + 1, a + 2], [a, a + 2, a + 3]] : [[a, a + 2, a + 1], [a, a + 3, a + 2]]) as Triangle[]);
  }
  b.mesh(brush, points, faces, 25);
  for (let i = first; i < batch.vertices; i += 3) batch.charts[i] = -1 - 150;
}

/** A thin three-sided stem or string through `points`; `tip` is its thickness at the end, against the foot. */
export function stem(b: MeshBuilder, brush: Brush, points: readonly Vec3[], r: number, tip = 0.5, closed = false): void {
  const n = points.length, at = (i: number): Vec3 => points[closed ? (i + n) % n : Math.min(n - 1, Math.max(0, i))]!, corners: Vec3[] = [], faces: Triangle[] = [];
  let side: Vec3 | null = null;
  points.forEach((p, i) => {
    const dir = unit(subtract(at(i + 1), at(i - 1))), seed: Vec3 = side ?? (Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]), k = r * (1 - (1 - tip) * i / (n - 1));
    side = unit(subtract(seed, scale(dir, dot(seed, dir))));
    for (let j = 0; j < 3; j++) corners.push(add(p, add(scale(side, Math.cos(j / 3 * TAU) * k), scale(cross(dir, side), Math.sin(j / 3 * TAU) * k))));
    if (i < n - 1 || closed) for (let j = 0; j < 3; j++) { const a = i * 3 + j, c = i * 3 + (j + 1) % 3, up = ((i + 1) % n - i) * 3; faces.push([a, c, c + up], [a, c + up, a + up]); }
  });
  b.mesh(brush, corners, faces, 180);
}
/** A stem that bends as a leaf does; returns the points it passes. */
export function shoot(b: MeshBuilder, brush: Brush, on: Sheet, r: number, spans = 3, tip = 0.5): Vec3[] {
  const put = sheet(on), n = b.segments(spans, 1), points = Array.from({ length: n + 1 }, (_, i) => put(0, i / n));
  stem(b, brush, points, r, tip);
  return points;
}

const BEAD: Vec3[] = [[0, 1, 0], ...[0.447, -0.447].flatMap((y, k) => Array.from({ length: 5 }, (_, i): Vec3 => { const a = (i + k / 2) / 5 * TAU; return [Math.cos(a) * 0.894, y, -Math.sin(a) * 0.894]; })), [0, -1, 0]];
const BEAD_FACES = Array.from({ length: 5 }, (_, i): Triangle[] => { const a = 1 + i, c = 1 + (i + 1) % 5; return [[0, a, c], [a, a + 5, c], [a + 5, c + 5, c], [11, c + 5, a + 5]]; }).flat();
const DIAMOND: Vec3[] = [[0, 1.1, 0], [1.1, 0, 0], [0, 0, -1.1], [-1.1, 0, 0], [0, 0, 1.1], [0, -1.1, 0]], DIAMOND_FACES = [1, 2, 3, 4].flatMap((i): Triangle[] => [[0, i, i % 4 + 1], [5, i % 4 + 1, i]]);
/** The rounded solids with the fewest triangles: berries, small fruit, knots. */
export function bead(b: MeshBuilder, brush: Brush, at: Vec3, r: number, tall = 1, plain = b.quality < 0.75): void {
  b.mesh(brush, (plain ? DIAMOND : BEAD).map((q) => [at[0] + q[0] * r, at[1] + q[1] * r * tall, at[2] + q[2] * r]), plain ? DIAMOND_FACES : BEAD_FACES, 180);
}

/** Loose crumbs lying within `r` of a point. */
export function crumbs(p: Piece, brush: Brush, at: Vec3, r: number, n: number, size = 0.004): void {
  for (let i = p.b.segments(n); i > 0; i--) {
    const c = add(at, around(p.random() * TAU, r * Math.sqrt(p.random()), 0)), s = size * between(p, 0.6, 1.4), turn = p.random() * TAU;
    p.b.mesh(brush, [add(c, [0, s * 0.9, 0]), ...[0, 1, 2, 3].map((k) => add(c, around(turn + k / 4 * TAU, s * (k % 2 ? 1 : 1.4), 0)))], [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1]], 30);
  }
}

export const WET: Surface = { finish: 'soil', color: '#33261c' }, EARTH: Surface = { finish: 'soil' }, CRACK: Surface = { finish: 'soil', color: '#45372a' }, CLAY: Surface = { finish: 'clay' }, WHITE: Surface = { finish: 'plastic', color: '#ecebe5' }, WOOD: Surface = { finish: 'pine', color: '#b08a5c' }, STEEL: Surface = { finish: 'brushedSteel' };

/** A round bed or heap of soil, highest in its middle. */
export function mound(b: MeshBuilder, brush: Brush, at: Vec3, r: number, rise: number, segments = 12): void {
  const n = b.segments(segments, 5), rings = r > 0.07 ? [[0.55, rise * 0.9], [1, 0]] as const : [[1, 0]] as const;
  b.mesh(brush, [add(at, [0, rise, 0]), ...rings.flatMap(([q, y]) => Array.from({ length: n }, (_, i) => add(at, around((i / n + 0.25) * TAU, r * q, y))))], rings.flatMap((_, k) => Array.from({ length: n }, (__, i): Triangle[] => { const j = (i + 1) % n; return k === 0 ? [[0, 1 + i, 1 + j]] : [[1 + i, 1 + n + i, 1 + n + j], [1 + i, 1 + n + j, 1 + j]]; }).flat()), 180);
}
/** A flower pot with its rim, standing at `at`, filled up to `fill` of its height; returns the middle of its soil and the radius there. */
export function flowerpot(p: Piece, at: Vec3, r: number, h: number, { look = CLAY, soil = EARTH, fill = 0.88, segments = 14, rim = 0.76, lying = false }: { look?: Surface; soil?: Surface | null; fill?: number; segments?: number; /** Where its rim begins; 1 for none. */ rim?: number; /** Its underside with the drain hole shows. */ lying?: boolean } = {}): { at: Vec3; r: number } {
  const { b } = p, brush = p.paint(look), t = Math.min(0.012, r * 0.12), e = Math.min(0.0025, t / 3), inside = (y: number): number => (r - t) * (0.74 + 0.26 * y / h), top = h * fill, low = h * rim;
  const edge: Vec2[] = r > 0.05 ? [[r, h - e], [r - e, h]] : [[r, h]], within: Vec2[] = soil ? [[inside(top), top]] : [[inside(0.01), 0.01], [0, 0.01]];
  // Nobody sees the underside of the rim while the pot stands.
  if (rim < 1) b.lathe(brush, at, [...(lying ? [[0, 0] as const] : []), [r * 0.68, 0], [r * 0.9, low], ...(soil ? [] : [[r * 0.985, low - e] as const])], segments);
  b.lathe(brush, at, [rim < 1 ? [r * 0.985, low - e] : [r * 0.72, 0], ...edge, ...(r > 0.05 || !soil || b.quality > 0.75 ? [[r - t, h] as const] : []), ...within], segments, 50);
  if (lying) b.lathe(p.paint(CRACK), at, [[0, -0.0006], [r * 0.16, -0.0006]], 8);
  const middle = add(at, [0, top, 0]);
  if (soil) mound(b, p.paint(soil), middle, inside(top) + 0.001, r * 0.06, segments);
  return { at: middle, r: inside(top) };
}

/** An open box of mitred boards: trays, crates and beds. Its boards stand between `y0` and `y1`. */
export function framed(b: MeshBuilder, brush: Brush, w: number, d: number, y0: number, y1: number, t: number, ease = 0.002): void {
  const x = w / 2, z = d / 2;
  b.sweep(brush, [[-t, y0], [-t, y1 - ease], [ease - t, y1], [-ease, y1], [0, y1 - ease], [0, y0 + ease], [-ease, y0]], [[-x, 0, z], [x, 0, z], [x, 0, -z], [-x, 0, -z]], { closed: true });
}

/** A flat stake stuck into soil at `at`, its face toward +z and `lean` degrees back; without `t` it is a single card. `draw` paints on its face, at `z`. */
export function stake(p: Piece, at: Vec3, turn: number, w: number, h: number, look: Surface, { lean = 6, t = 0.0024, draw }: { lean?: number; t?: number; draw?: (z: number) => void } = {}): void {
  // On a phone a thin one is a single card.
  const { b } = p, x = w / 2, card = t < (b.quality < 0.75 ? 0.005 : 0.0001), brush = p.paint(look, card ? 'thin' : 'surface'), outline: Vec2[] = [[-x, 0], [x, 0], [x, h - x * 0.55], [x * 0.5, h], [-x * 0.5, h], [-x, h - x * 0.55]];
  b.place(at, turn, () => {
    b.polygon(brush, outline.map(([a, y]) => [a, y, t / 2]), { bake: false });
    if (!card) b.polygon(brush, [...outline].reverse().map(([a, y]) => [a, y, -t / 2]), { bake: false });
    for (let i = 1; i < 6 && !card; i++) { const [a, y] = outline[i]!, [c, q] = outline[(i + 1) % 6]!; if (y > 0 || q > 0) b.quad(brush, [a, y, t / 2], [0, 0, -t], [c - a, q - y, 0], { bake: false }); }
    draw?.(t / 2);
  }, { pitch: -lean });
}

/** A drawing of flat patches: each its color and its outline, counter-clockwise, on a sheet two units wide. */
type Drawing = readonly (readonly [string, readonly Vec2[]])[];
const dab = (x: number, y: number, rx: number, ry = rx, turn = 0, n = 7): Vec2[] => Array.from({ length: n }, (_, i): Vec2 => { const a = i / n * TAU + 0.3, u = Math.cos(a) * rx, v = Math.sin(a) * ry; return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)]; });
const stroke = (x0: number, y0: number, x1: number, y1: number, w: number): Vec2[] => { const l = Math.hypot(x1 - x0, y1 - y0), u = -(y1 - y0) / l * w / 2, v = (x1 - x0) / l * w / 2; return [[x0 - u, y0 - v], [x1 - u, y1 - v], [x1 + u, y1 + v], [x0 + u, y0 + v]]; };
const GREEN = '#5c8a45', DARK = '#3f6b3a';
/** A leaf with two pointed ends. */
const blade = (x: number, y: number, long: number, wide: number, turn: number): Vec2[] => ([[0, 0], [0.45, -0.5], [1, 0], [0.45, 0.5]] as const).map(([a, c]): Vec2 => [x + a * long * Math.cos(turn) - c * wide * Math.sin(turn), y + a * long * Math.sin(turn) + c * wide * Math.cos(turn)]);
const bloom = (x: number, y: number, s: number): Vec2[] => ([[0, -0.6], [0.55, -0.35], [1, 0.3], [0.6, 0.85], [0, 0.5], [-0.6, 0.85], [-1, 0.3], [-0.55, -0.35]] as const).map(([a, c]): Vec2 => [x + a * s, y + c * s]);
const pod = (x: number, y: number, s: number, turn: number): Vec2[] => ([[-1, 0.2], [-0.5, -0.12], [0.3, -0.16], [1, 0.25], [0.35, 0.16], [-0.45, 0.2]] as const).map(([a, c]): Vec2 => [x + (a * Math.cos(turn) - c * Math.sin(turn)) * s, y + (a * Math.sin(turn) + c * Math.cos(turn)) * s]);
const pea = (color: string): Drawing => [[GREEN, stroke(-0.1, -0.85, 0.05, 0.75, 0.07)], [GREEN, blade(-0.05, -0.5, 0.6, 0.3, 0.6)], [GREEN, blade(-0.05, -0.45, 0.55, 0.3, 2.6)], [color, bloom(-0.28, 0.16, 0.4)], [color, bloom(0.34, 0.42, 0.36)], [color, bloom(-0.05, 0.82, 0.3)]];
export const DRAWN = {
  tomato: [['#c63b27', dab(0, -0.1, 0.62, 0.56, 0, 9)], [DARK, [[0, 0.3], [0.45, 0.42], [0.12, 0.5], [0, 0.8], [-0.12, 0.5], [-0.45, 0.42]]]],
  pepper: [['#d98324', [[0.1, -0.95], [0.5, -0.1], [0.45, 0.35], [-0.45, 0.35], [-0.42, -0.2]]], [DARK, [[-0.45, 0.3], [0.45, 0.3], [0.12, 0.5], [0.16, 0.85], [-0.04, 0.85], [-0.12, 0.5]]]],
  kale: [[DARK, [[0, -0.6], [0.42, -0.4], [0.4, -0.05], [0.68, 0.15], [0.46, 0.4], [0.5, 0.75], [0, 0.95], [-0.5, 0.75], [-0.46, 0.4], [-0.68, 0.15], [-0.4, -0.05], [-0.42, -0.4]]], ['#c3d3a6', stroke(0, -1, 0, 0.6, 0.13)]],
  bean: [[GREEN, pod(0, 0, 0.95, 1.1)]],
  pods: [[GREEN, pod(-0.1, 0.45, 0.72, 0.5)], ['#79a356', pod(0.05, 0.02, 0.78, 0.35)], [GREEN, pod(0, -0.42, 0.66, 0.6)]],
  'red bean': [[GREEN, stroke(0.02, -0.85, 0, 0.8, 0.07)], [GREEN, blade(0, -0.55, 0.62, 0.42, 0.35)], [GREEN, blade(0, -0.55, 0.62, 0.42, 2.8)], ['#c5301f', bloom(-0.2, 0.02, 0.32)], ['#c5301f', bloom(0.26, 0.3, 0.3)], ['#d1452c', bloom(-0.12, 0.62, 0.26)]],
  pink: pea('#d98aa6'), violet: pea('#7f5da0'), coral: pea('#dc7f62'),
  basil: [[GREEN, stroke(0, -0.9, 0, 0.5, 0.08)], ...([[-0.35, 0.35], [-0.35, 2.8], [0.1, 0.55], [0.1, 2.6], [0.45, 1.57]] as const).map(([y, a]) => [DARK, blade(0, y, 0.7, 0.55, a)] as const)],
  thyme: [[GREEN, stroke(0, -0.9, 0.1, 0.8, 0.07)], ...spread(-0.5, 0.7, 5).flatMap((y) => [0.4, 2.7].map((a) => ['#7d9a6a', blade(0.05, y, 0.42, 0.2, a)] as const))],
  chives: [...([[-0.35, 0.35], [-0.05, 0.65], [0.3, 0.45]] as const).flatMap(([x, y]) => [[GREEN, stroke(x * 0.3, -0.9, x, y, 0.09)], ['#a678b8', dab(x, y + 0.12, 0.2, 0.18, 0, 6)]] as const)],
  parsley: [[GREEN, stroke(0, -0.9, 0, 0.2, 0.08)], ...([[-0.4, 0.05], [0.4, 0.05], [0, 0.5]] as const).flatMap(([x, y]) => [[GREEN, stroke(0, -0.45, x, y, 0.07)], ['#4c8b3c', bloom(x, y, 0.36)]] as const)],
} satisfies Record<string, Drawing>;
export type DrawnName = keyof typeof DRAWN;

/** Puts a drawing on a sheet that faces +z in front of `at`; `size` is half its width. */
export function drawn(p: Piece, name: DrawnName, [x, y, z]: Vec3, size: number): void {
  (DRAWN[name] as Drawing).forEach(([color, outline], i) => p.b.polygon(p.paint({ finish: 'paper', color }), outline.map(([a, c]) => [x + a * size, y + c * size, z + 0.0004 * (i + 1)]), { bake: false }));
}
/** A paper seed packet standing on y = 0 and facing +z. */
export function packet(p: Piece, name: DrawnName, band: string): void {
  const { b } = p, w = 0.072, h = 0.106, line = p.paint({ finish: 'paper', color: '#a5a199' });
  b.box(p.paint({ finish: 'paper', color: '#ece4d1' }), [-w / 2, 0, -0.0025], [w / 2, h, 0.0025], { ...LOOSE, skip: ['B'] });
  b.quad(p.paint({ finish: 'paper', color: band }), [-w / 2, h - 0.017, 0.003], [w, 0, 0], [0, 0.012, 0], { bake: false });
  for (const [y, l] of [[0.013, 0.036], [0.007, 0.024]] as const) b.quad(line, [-l / 2, y, 0.003], [l, 0, 0], [0, 0.0022, 0], { bake: false });
  drawn(p, name, [0, 0.052, 0.0026], 0.029);
}

/** A ball of string: strands side by side in threes, wound every way round it, and the loose end. */
export function twine(p: Piece, at: Vec3, r: number, color: string): void {
  const { b } = p, string = p.paint({ finish: 'linen', color }), n = b.segments(11, 8), c = add(at, [0, r, 0]);
  b.ellipsoid(p.paint({ finish: 'linen', color: blend(color, '#000000', 0.3) }), c, [r * 0.93, r * 0.93, r * 0.93], { segments: b.quality < 0.75 ? 14 : 9 });
  for (let i = b.segments(13); i > 0; i--) {
    const way = Math.floor(i / 3), up = unit([Math.sin(way * GOLDEN), [0.1, 0.9, -0.5, 0.5, 0][way % 5]!, Math.cos(way * GOLDEN)]), u = unit(cross(up, [0, 1, 0.13])), v = cross(up, u), off = ((i % 3) - 1) * 0.0075 + jitter(p, 0.002), k = Math.sqrt(r * r - off * off), points: Vec3[] = [], faces: Triangle[] = [];
    // Two sides of each strand show; its underside lies on the ball.
    for (let j = 0; j < n; j++) {
      const q = j / n * TAU + i, d = add(scale(u, Math.cos(q)), scale(v, Math.sin(q))), a = j * 3, e = (j + 1) % n * 3;
      for (const [w, o] of [[-0.0032, -0.003], [0, 0.0006], [0.0032, -0.003]] as const) points.push(add(add(c, scale(up, off + w)), scale(d, k + o)));
      faces.push([a, e, e + 1], [a, e + 1, a + 1], [a + 1, e + 1, e + 2], [a + 1, e + 2, a + 2]);
    }
    b.mesh(string, points, faces, 100);
  }
  stem(b, string, curve([add(c, [r * 0.8, -r * 0.4, r * 0.4]), add(at, [r * 1.15, 0.002, r * 0.75]), add(at, [r * 1.5, 0.002, r * 1.2]), add(at, [r * 1.2, 0.002, r * 1.7])], b.segments(3, 1)), 0.0016, 1);
}

/** A hand trowel along +x, its handle toward -x, its hollow up. `soil` clings to the blade. */
export function trowel(p: Piece, handle: Surface, metal: Surface, soil = false): void {
  const { b } = p, steel = p.paint(metal), half = (v: number): number => 0.033 * (v < 0.3 ? 0.72 + v * 0.93 : Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.3) / 0.7, 2.2)))), on = (s: number, v: number, over: number, k = 1): Vec3 => [0.012 + v * 0.135, 0.003 + over + 0.017 * s * s * (1 - v * v) + 0.006 * Math.pow(1 - v, 2), s * half(v) * k];
  // The blade's two sides meet at its edge; the lower one swaps its axes, so that both fold alike.
  const over = (u: number, v: number, t: number): number => (u > 0 && u < 1 && v > 0 && v < 1 ? t : 0);
  b.grid(steel, 4, 4, (u, v) => on(2 * u - 1, v, over(u, v, 0.0012))); b.grid(steel, 4, 4, (u, v) => on(2 * v - 1, u, over(v, u, -0.0012)));
  if (soil) {
    // The soil lies on the blade as it is folded, not on the curve that its corners follow.
    const dirt = p.paint(WET), n = b.segments(4, 1), cell = (t: number): number => Math.min(n - 1, Math.floor(t * n));
    const lie = (u: number, v: number, up: number): Vec3 => { const i = cell(u), j = cell(v), row = (k: number): Vec3 => lerp(on(2 * i / n - 1, k / n, up), on(2 * (i + 1) / n - 1, k / n, up), u * n - i); return lerp(row(j), row(j + 1), v * n - j); };
    b.grid(dirt, 4, 3, (u, v) => lie(0.06 + u * 0.88, 0.36 + v * 0.6 - 0.08 * Math.sin(u * 7) * (1 - v), over(u, v, 0.004 + 0.004 * Math.pow(Math.sin(u * 9 + v * 7), 2)))); crumbs(p, dirt, [0.085, 0.0095, 0], 0.012, 5, 0.005);
  }
  b.tube(steel, [[0.018, 0.009, 0], [0, 0.02, 0], [-0.024, 0.017, 0]], 0.0042, { segments: 5, caps: false });
  b.along([-0.02, 0.0165, 0], [-0.135, 0.0135, 0], () => b.lathe(p.paint(handle), [0, 0, 0], [[0, 0], [0.009, 0.001], [0.0115, 0.02], [0.0135, 0.07], [0.0115, 0.104], [0.006, 0.113], [0, 0.114]], 8, 60));
}

/** Upright or limp stems from one foot, a pair of leaves at each of their joints. */
export function herb(p: Piece, at: Vec3, greens: readonly Brush[], { stems, tall, lean = 0.3, droop = 0.3, pairs, size, wide = 0.6, edge = KITE, r = 0.0016, foot = 0.012, spans = 2, space }: { stems: number; tall: number; lean?: number; droop?: number; pairs: number; size: number; wide?: number; edge?: Edge; r?: number; /** How far apart the stems come up. */ foot?: number; spans?: number; /** What its tips keep inside, about the origin. */ space?: Vec2 }): void {
  const { b } = p, turn = p.random() * TAU;
  for (let i = 0; i < stems; i++) {
    const heading = turn + i * GOLDEN, k = stems > 1 ? i / (stems - 1) : 0, grows = { at: add(at, around(heading, foot * (0.3 + 0.7 * k), -0.003)), heading, tilt: lean * (0.2 + 0.8 * k), droop: droop * between(p, 0.75, 1.2), length: tall * between(p, 0.78, 1.05) }, on = space ? kept(grows, space, size * 0.75) : grows, put = sheet(on), bend = (v: number): number => on.tilt + grows.droop * v;
    shoot(b, greens[0]!, on, r, spans);
    for (let j = 0; j < pairs; j++) {
      const v = 1 - (pairs - 1 - j) * 0.72 / pairs, turned = on.heading + j * 1.57 + 0.6, grown = size * (0.72 + 0.28 * Math.sin(Math.PI * (j + 1) / (pairs + 1)));
      for (const s of [0, Math.PI]) leaf(b, greens[(i + j) % greens.length]!, { at: put(0, v), heading: turned + s, tilt: Math.min(2.6, bend(v) * 0.7 + (j === pairs - 1 ? 0.55 : 1)), length: grown * between(p, 0.85, 1.1), width: grown * wide, droop: 0.4 + droop * 0.4, edge });
    }
  }
}
