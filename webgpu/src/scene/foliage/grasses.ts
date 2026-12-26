import { add, cross, scale, subtract, unit, type Vec2, type Vec3 } from '../geometry/MeshBuilder';
import { BLOOM, LEAF } from './meshlets';
import { pinnate, roseBloom } from './shrubs';
import { blend, tinted, WHITE, type Look, type Rgb, type Sprout } from './sprout';
import { cardOf, spray, TWIG, type Twigs } from './trees';
import { leafShare } from './detail';

const GOLDEN = 2.399963, UP: Vec3 = [0, 1, 0];
const BLADE: Look = { shape: 'strap', role: LEAF, lean: 0.45, gloss: 0.35, through: 0.62, sway: [0, 0.08], root: 0.35, base: [0.52, 0.52, 0.42], mass: true };

/** A fountain of blades from one root. `straw` is the share that has dried, `parched` its color. */
export function tuft(s: Sprout, n: number, { height, reach, width, bend, sway = 0.08, straw = 0.12, heart = 0.06, parched = [1.75, 1.3, 1.25] }: { height: number; reach: number; width: number; bend: number; sway?: number; straw?: number; heart?: number; parched?: Rgb }): void {
  const count = s.many(n), wide = width * s.rich ** -0.7;
  for (let i = 0; i < count; i++) {
    const k = (i + 0.5) / count, a = i * GOLDEN, o: Vec3 = [Math.cos(a), 0, Math.sin(a)], lean = 0.1 + reach * k ** 0.8 * s.span(0.7, 1.2), l = height * s.span(0.72, 1.1) * (1 - 0.18 * k), dry = s.random() < straw, side = s.span(-0.5, 0.5);
    s.blade([o[0] * heart * Math.sqrt(k), -0.01, o[2] * heart * Math.sqrt(k)], unit([o[0] * lean, 1, o[2] * lean]), unit([-o[0] + o[2] * side, lean + 0.25, -o[2] - o[0] * side]), l, wide * s.span(0.8, 1.2), { ...BLADE, bend: bend * (0.35 + 0.65 * k) * s.span(0.7, 1.3), sway: [0, sway] }, tinted(dry ? parched : blend([0.82, 0.9, 0.8], [1.16, 1.1, 1], s.random()), s.span(0.84, 1.14)), 0.72 + 0.28 * k, unit(add(scale(o, 0.6), UP)));
  }
}
/** A seed head: fine hairs around the end of a stalk. */
export function plume(s: Sprout, root: Vec3, tip: Vec3, { long, hair, hairs, spread, sway }: { long: number; hair: number; hairs: number; spread: number; sway: number }): void {
  const d = subtract(tip, root), mid = add(root, [d[0] * 0.28, d[1] * 0.58, d[2] * 0.28]), dir = unit(subtract(tip, mid)), droop = unit([d[0], 0, d[2]]), n = s.many(hairs), size = s.rich ** -0.5, tone = s.span(0.88, 1.12);
  s.limb([root, mid, tip], [0.0034, 0.0028, 0.0016], [0.33, 0.29, 0.14], { sides: 3, sway, stalk: true });
  for (let i = 0; i < n; i++) { const t = i / n, a = i * GOLDEN, side = unit(cross(dir, [1, 0, 0.3])), over = cross(side, dir), o = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))), p = add(add(tip, scale(dir, long * (t - 0.55))), scale(droop, long * 0.28 * t * t)); s.blade(add(p, [0, -long * 0.12 * t * t, 0]), unit(add(scale(o, spread), dir)), unit(add(o, scale(dir, -spread))), hair * (1.05 - 0.5 * Math.abs(t - 0.4)), hair * 0.13 * size, { shape: 'spine', role: BLOOM, bend: 0.4, lean: 0.35, gloss: 0.1, through: 0.8, sway: [sway, sway + 0.01], root: 0.8, mass: true }, tinted(WHITE, tone * s.span(0.86, 1.12)), 1, unit(add(o, [0, 0.5, 0]))); }
}
export function miscanthus(s: Sprout): void {
  tuft(s, 270, { height: 1.42, reach: 0.3, width: 0.0105, bend: 1.35, sway: 0.13, heart: 0.15 });
  for (let i = 0; i < 9; i++) { const a = i * GOLDEN + 0.4, r = 0.1 + 0.24 * (i / 9); plume(s, [Math.cos(a) * 0.04, 0, Math.sin(a) * 0.04], [Math.cos(a) * r, s.span(1.28, 1.48), Math.sin(a) * r], { long: 0.24, hair: 0.1, hairs: 46, spread: 0.32, sway: 0.13 }); }
}
export function fountainGrass(s: Sprout): void {
  tuft(s, 340, { height: 0.72, reach: 0.5, width: 0.0062, bend: 1.55, sway: 0.09, heart: 0.1 });
  for (let i = 0; i < 17; i++) { const a = i * GOLDEN + 0.9, k = (i + 0.5) / 17, r = 0.12 + 0.3 * k; plume(s, [Math.cos(a) * 0.04, 0, Math.sin(a) * 0.04], [Math.cos(a) * r, (0.84 - 0.24 * k) * s.span(0.92, 1.06), Math.sin(a) * r], { long: 0.12, hair: 0.032, hairs: 42, spread: 0.8, sway: 0.1 }); }
}
/** A clump that has dried where it stood, with a few open heads over it. */
export function dryGrass(s: Sprout): void {
  tuft(s, 260, { height: 0.52, reach: 0.62, width: 0.0042, bend: 1.3, sway: 0.07, straw: 0.35, heart: 0.06, parched: [1.12, 1.06, 0.94] });
  for (let i = 0; i < 9; i++) { const a = i * GOLDEN + 0.6, k = (i + 0.5) / 9, r = 0.05 + 0.17 * k; panicle(s, [Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03], [Math.cos(a) * r, (0.62 - 0.12 * k) * s.span(0.9, 1.05), Math.sin(a) * r]); }
}
/** An open seed head: short awns on both sides of the end of a stalk. */
function panicle(s: Sprout, root: Vec3, tip: Vec3): void {
  const d = subtract(tip, root), mid = add(root, [d[0] * 0.3, d[1] * 0.6, d[2] * 0.3]), dir = unit(subtract(tip, mid)), side = unit(cross(dir, [0.3, 0, 1])), over = cross(side, dir), tone = s.span(0.86, 1.12), n = s.many(20);
  s.limb([root, mid, tip], [0.0018, 0.0015, 0.0009], [0.36, 0.27, 0.13], { sides: 3, sway: 0.075, stalk: true });
  for (let i = 0; i < n; i++) { const t = i / n, a = i * GOLDEN, o = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))); s.blade(subtract(tip, scale(dir, 0.13 * (1 - t))), unit(add(dir, scale(o, 0.75 - 0.5 * t))), o, 0.034 * (1.1 - t * 0.6) * s.span(0.8, 1.15), 0.0042, { shape: 'spine', role: BLOOM, bend: 0.5, lean: 0.3, gloss: 0.1, through: 0.8, sway: [0.07, 0.08], root: 0.8, mass: true }, tinted(WHITE, tone * s.span(0.84, 1.15)), 1, unit(add(o, [0, 0.5, 0]))); }
}
export function fescue(s: Sprout): void { tuft(s, 320, { height: 0.3, reach: 1, width: 0.0042, bend: 0.6, sway: 0.03, straw: 0.05, heart: 0.055 }); }
export function reed(s: Sprout): void {
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = i * GOLDEN, r = 0.27 * Math.sqrt((i + 0.5) / n), at: Vec3 = [Math.cos(a) * r, -0.3, Math.sin(a) * r], lean: Vec3 = [s.span(-0.1, 0.1), 0, s.span(-0.1, 0.1)], h = s.span(1.35, 1.95), top = add(at, [lean[0] * h, h, lean[2] * h]);
    s.limb([at, add(at, [lean[0] * h * 0.4, h * 0.5, lean[2] * h * 0.4]), top], [0.005, 0.0045, 0.0025], [0.22, 0.27, 0.08], { sides: 4, sway: 0.12 });
    for (let j = 0; j < 4; j++) { const t = 0.12 + j * 0.2, b = j * 2.2 + a, o: Vec3 = [Math.cos(b), 0, Math.sin(b)]; s.blade(add(at, [lean[0] * h * t, h * t, lean[2] * h * t]), unit([o[0] * 0.24, 1, o[2] * 0.24]), unit([-o[0], 0.3, -o[2]]), s.span(0.6, 0.95), 0.016, { ...BLADE, shape: 'strap', bend: 0.7 * s.span(0.2, 1.7), sway: [0.11 * t, 0.14], root: 0.75 }, tinted(blend([0.85, 0.9, 0.8], [1.15, 1.1, 1], s.random()), s.span(0.85, 1.12)), 0.6 + 0.4 * t, unit(add(o, [0, 0.4, 0]))); }
    if (i % 3 === 0) { const d = unit(subtract(top, at)); s.limb([add(top, scale(d, -0.17)), add(top, scale(d, -0.15)), add(top, scale(d, -0.02)), top], [0.004, 0.012, 0.012, 0.003], WHITE, { sides: 7, role: BLOOM, sway: 0.12, gloss: 0 }); }
  }
}

/** How far from the middle of its square metre a climber reaches in a direction: tongues and bays of several sizes, up to a hand's breadth deep, so that the squares do not show in a wall of them. */
export function outlineOf(s: Sprout): (a: number) => number {
  const p = s.span(0, 6.28), q = s.span(0, 6.28);
  return (a) => (0.448 + 0.04 * Math.sin(a * 3 + p) + 0.036 * Math.sin(a * 5 + q) + 0.026 * Math.sin(a * 11 + p * 2)) / (Math.abs(Math.cos(a)) ** 3.6 + Math.abs(Math.sin(a)) ** 3.6) ** (1 / 3.6);
}
export type Leaf = (p: Vec3, dir: Vec3, up: Vec3, lit: number, tone: number, size: number) => void;
/** Leaves shingled over a meter of wall that faces +z, tips hanging. The cover is as deep at its rim as in its middle, so that neighbors grow into one another. It ends `inset` meters before the outline; `shoots` run out past it. */
export function covering(s: Sprout, n: number, depth: number, edge: (a: number) => number, draw: Leaf, { inset = 0, shoots = 0 }: { inset?: number; shoots?: number } = {}): void {
  const count = s.many(n), dir = (): Vec3 => unit([s.span(-0.75, 0.75), -1, s.span(0.1, 0.6)]), up = (): Vec3 => unit([s.span(-0.35, 0.35), s.span(0.15, 0.6), 1]);
  for (let i = 0; i < count; i++) {
    const x = (i * 0.7548776662 % 1 - 0.5) * 1.06, y = (i * 0.569840291 % 1 - 0.5) * 1.06, in0 = edge(Math.atan2(y, x)) - Math.hypot(x, y) - inset;
    if (in0 < 0) continue;
    const k = s.random(), z = depth * k * (0.72 + 0.28 * Math.sin(x * 9 + y * 5) * Math.cos(y * 8 - x * 4));
    draw([x, y + 0.5, 0.015 + Math.max(0, z)], dir(), up(), 0.36 + 0.64 * k, s.span(0.84, 1.16), s.span(0.8, 1.1));
  }
  for (let i = 0; i < shoots; i++) {
    const a = (i + s.span(0.1, 0.9)) / shoots * 2 * Math.PI, bow = s.span(-0.9, 0.9);
    for (let j = 0, r = edge(a) - 0.05, t = a; j < 9; j++, r += 0.026, t += bow * 0.03) {
      const x = Math.cos(t) * r + (j % 2 ? 0.02 : -0.02) * Math.sin(t), y = Math.sin(t) * r + (j % 2 ? -0.02 : 0.02) * Math.cos(t);
      if (Math.abs(x) > 0.53 || Math.abs(y) > 0.53) break;
      draw([x, y + 0.5, 0.014 + s.random() * 0.012], unit([Math.cos(t) * 0.7 + s.span(-0.4, 0.4), Math.sin(t) * 0.5 - 0.7, 0.2]), up(), s.span(0.75, 1), s.span(0.95, 1.2), 0.82 - j * 0.05);
    }
  }
}
/** The same cover from farther off: twigs that hang down the wall, one over the other. */
export function hung(s: Sprout, n: number, depth: number, edge: (a: number) => number, { picture, leaf, gloss = 0.35, deep, fresh }: Pick<Twigs, 'picture' | 'leaf' | 'gloss' | 'deep' | 'fresh'>): void {
  const look = cardOf({ picture, gloss }, 0.012), size = leaf / leafShare(picture);
  s.far(() => covering(s, n, depth, edge, (p, dir, up, lit, tone, k) => spray(s, [p[0], p[1] + size * 0.5, p[2]], dir, up, size * k * 1.05, look[lit > 0.7 ? 0 : 1], tinted(blend(deep, fresh, lit * s.span(0.6, 1)), tone), lit * 0.9, unit([p[0] * 0.08, 0.45, 1])), { inset: size * 0.24 }));
}
export function vines(s: Sprout, n: number, color: Rgb): void {
  for (let i = 0; i < n; i++) { const x0 = ((i + 0.5) / n - 0.5) * 0.9, bow = s.span(-0.14, 0.14), at = (t: number): Vec3 => [x0 + bow * Math.sin(t * Math.PI) + Math.sin(t * 11 + i) * 0.025, 0.12 + t * 0.76, 0.016]; s.limb([0, 0.25, 0.5, 0.75, 1].map(at), [0.009, 0.0085, 0.008, 0.0078, 0.006], color, { sides: 4 }); }
}
export const LOBE: Look = { shape: 'kite', bend: 0.3, fold: 0.22, lean: 0.25, gloss: 0.2, through: 0.34, sway: [0.002, 0.008], root: 0.86, mass: true };
/** A leaf of three or five lobes that meet at the stalk. */
export function lobed(s: Sprout, p: Vec3, dir: Vec3, up: Vec3, size: number, lobes: 3 | 5, look: Look, tint: Rgb, lit: number, canopy: Vec3): void {
  const side = unit(cross(dir, up)), at = add(p, scale(dir, -size * 0.12));
  for (const [a, k] of lobes === 5 ? [[0, 1], [0.78, 0.84], [-0.78, 0.84], [1.65, 0.56], [-1.65, 0.56]] as const : [[0, 1], [0.95, 0.74], [-0.95, 0.74]] as const) s.blade(at, add(scale(dir, Math.cos(a)), scale(side, Math.sin(a))), up, size * k, size * 0.56 * k ** 0.5, look, tinted(tint, 1 - Math.abs(a) * 0.04), lit, canopy);
}
export function ivy(s: Sprout): void {
  const edge = outlineOf(s);
  vines(s, 3, [0.12, 0.09, 0.06]);
  // Leaves cover the wall completely: twigs that lie close to it, in the shade of the others, end under the last ones.
  const behind: Look = { shape: 'pane', picture: 'palmate', lean: 0.6, gloss: 0.3, sway: [0.003, 0.001], root: 1 }, back = 0.36;
  covering(s, 34 / s.rich, 0.03, edge, (p, dir, up, _, tone) => { s.blade([p[0], p[1] + back * 0.5, p[2]], unit([dir[0], dir[1], dir[2] * 0.1]), up, back, back, behind, tinted([0.56, 0.64, 0.5], tone), 0.42, unit([p[0] * 0.08, 0.3, 1])); }, { inset: back * 0.3 });
  s.near(() => covering(s, 330, 0.09, edge, (p, dir, up, lit, tone, k) => lobed(s, p, dir, up, k * 0.073 * s.rich ** -0.4, 3, LOBE, tinted(blend([0.62, 0.68, 0.55], [1.2, 1.18, 1], lit * s.random()), tone), lit, unit([p[0] * 0.08, 0.45, 1])), { shoots: 9 }));
  hung(s, 150, 0.07, edge, { picture: 'palmate', leaf: 0.05, gloss: 0.6, deep: [0.62, 0.68, 0.55], fresh: [1.15, 1.12, 1] });
}
export function vine(s: Sprout): void {
  const edge = outlineOf(s);
  vines(s, 3, [0.14, 0.1, 0.07]);
  s.near(() => covering(s, 140, 0.17, edge, (p, dir, up, lit, tone, k) => lobed(s, p, dir, up, k * 0.12 * s.rich ** -0.4, 5, { ...LOBE, gloss: 0.4, through: 0.65 }, tinted(blend([0.66, 0.72, 0.55], [1.18, 1.14, 1], lit), tone), lit, unit([p[0] * 0.08, 0.45, 1])), { shoots: 7 }));
  hung(s, 190, 0.12, edge, { picture: 'palmate', leaf: 0.0625, deep: [0.5, 0.56, 0.44], fresh: [1.02, 1, 0.94] });
  for (let i = 0; i < 4; i++) { const x = (i * 0.618 % 1 - 0.5) * 0.7, y = 0.35 + i * 0.17 % 0.5; for (let j = 0; j < 22; j++) { const t = j / 22, r = 0.034 * (1 - t) ** 0.6, a = j * GOLDEN; s.ball([x + Math.cos(a) * r, y - t * 0.13, 0.12 + Math.sin(a) * r], 0.0105, tinted(WHITE, s.span(0.8, 1.2)), { role: BLOOM, sides: 6, rings: 4, gloss: 0.6, sway: 0.004 }); } }
}
/** Vines on a wire: ragged twigs on both sides of a row and over its top, no more than fill one cluster, for a hill holds hundreds of these. */
export function vineRow(s: Sprout): void {
  const cards = 27, half = 2.72;
  for (let i = 0; i < 5; i++) { const x = ((i + 0.5) / 5 - 0.5) * 2 * half; s.blade([x, -0.1, 0], [s.span(-0.12, 0.12), 1, 0], [0, 0, 1], 0.85, 0.055, { ...TWIG, sway: [0, 0] }, [0.13, 0.1, 0.075], 0.7); }
  for (let i = 0; i < cards; i++) {
    const side = i % 2 ? 1 : -1, over = i % 5 === 4, size = s.span(0.66, 0.92), x = ((i * 0.6180339887 + 0.3) % 1 - 0.5) * 2 * (half - 0.2), heading = unit([s.span(-0.9, 0.9), s.span(0.25, 1) + (over ? 0.6 : 0), side * s.span(0.05, 0.4)]), lit = over ? 0.86 : s.span(0.5, 0.78);
    spray(s, [Math.max(-half, Math.min(half, x - heading[0] * size * 0.5)), over ? s.span(0.74, 0.92) : s.span(0.4, 0.66), side * 0.08], heading, [0, over ? 0.8 : 0.3, side], size, { shape: 'pane', picture: 'palmate', lean: 0.6, gloss: 0.3, sway: [0.03, 0.01], root: 1.25 }, tinted(blend([0.72, 0.78, 0.62], [1.2, 1.16, 1], lit * s.span(0.6, 1.2)), s.span(0.84, 1.14)), lit, unit([heading[0] * 0.3, 0.6, side]));
  }
}
/** Spots for its flowers all over a climber, none past its outline. */
export function sites(edge: (a: number) => number, n: number, inset: number, low = -0.5): Vec2[] {
  return Array.from({ length: n }, (_, i): Vec2 => [(i * 0.7548776662 % 1 - 0.5) * 1.04, low + (i * 0.569840291 % 1) * (0.5 - low)]).filter(([x, y]) => Math.hypot(x, y) < edge(Math.atan2(y, x)) - inset).map(([x, y]): Vec2 => [x, y + 0.5]);
}
export function climbingRose(s: Sprout): void {
  const edge = outlineOf(s);
  vines(s, 4, [0.1, 0.11, 0.05]);
  s.near(() => covering(s, 260, 0.15, edge, (p, dir, up, lit, tone, k) => pinnate(s, p, dir, up, k * 0.05 * s.rich ** -0.35, 2, { ...LOBE, gloss: 0.5 }, tinted(blend([0.64, 0.7, 0.55], [1.18, 1.12, 1], lit), tone), lit, unit([p[0] * 0.08, 0.5, 1])), { shoots: 7 }));
  hung(s, 290, 0.12, edge, { picture: 'oval', leaf: 0.0407, gloss: 0.5, deep: [0.5, 0.56, 0.45], fresh: [1.06, 1.04, 0.96] });
  for (const [x, y] of sites(edge, 26, 0.02)) roseBloom(s, [x, y, 0.15 + s.random() * 0.04], unit([s.span(-0.4, 0.4), s.span(0, 0.5), 1]), s.span(0.026, 0.038), tinted(WHITE, s.span(0.88, 1.1)));
}
export function wisteria(s: Sprout): void {
  const edge = outlineOf(s), way = s.random() < 0.5 ? -1 : 1, low = s.span(0.2, 0.42);
  s.limb([[-0.36 * way, low, 0.02], [-0.18 * way, low + 0.2, 0.07], [0.1 * way, 0.62, 0.06], [0.38 * way, 0.8, 0.02]], [0.014, 0.019, 0.018, 0.01], [0.2, 0.16, 0.12], { sides: 6, bark: 'fissured' });
  s.near(() => covering(s, 140, 0.2, edge, (p, dir, up, lit, tone, k) => pinnate(s, p, dir, up, k * 0.053 * s.rich ** -0.35, 5, { ...LOBE, shape: 'kite', gloss: 0.3, through: 0.7 }, tinted(blend([0.72, 0.78, 0.6], [1.18, 1.12, 1], lit), tone), lit, unit([p[0] * 0.08, 0.6, 1])), { shoots: 5 }));
  hung(s, 260, 0.16, edge, { picture: 'oval', leaf: 0.0458, deep: [0.54, 0.6, 0.46], fresh: [1.04, 1.02, 0.94] });
  for (const [x, y] of sites(edge, 24, 0.05, -0.08)) {
    const z = 0.17 + s.random() * 0.09, long = s.span(0.24, 0.38), n = s.many(58), size = s.rich ** -0.4, tone = s.span(0.88, 1.1);
    s.blade([x, y, z], [0, -1, 0], [0, 0, 1], long, 0.003, { ...TWIG, sway: [0.01, 0.045] }, [0.2, 0.22, 0.1]);
    // Pea flowers, wide open at the top of the chain and still in bud at its end.
    for (let j = 0; j < n; j++) { const t = j / n, a = j * GOLDEN, o: Vec3 = [Math.cos(a), 0, Math.sin(a)], r = 0.032 * (1 - t) ** 0.7 + 0.005, move = 0.01 + 0.035 * t; s.blade([x + o[0] * r * 0.35, y - long * t, z + o[2] * r * 0.35], unit([o[0], -0.35, o[2]]), unit([-o[0] * 0.2, 1, -o[2] * 0.2]), (0.024 * (1 - t) + 0.009) * size, (0.02 * (1 - t) + 0.007) * size, { shape: 'round', role: BLOOM, bend: 0.8, lean: 0.4, gloss: 0.1, through: 0.7, sway: [move, move], root: 0.75, mass: true }, tinted(blend([1.28, 1.24, 1.12], [0.72, 0.68, 0.86], t), tone * s.span(0.9, 1.1)), 0.85, unit(add(o, [0, 0.3, 0.5]))); }
  }
}
