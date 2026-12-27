import { add, cross, lerp, scale, subtract, unit, type Vec3 } from '../geometry/MeshBuilder';
import { PlaneNoise } from '../noise';
import { leafShare, type Picture } from './detail';
import { BLOOM, FIXED, SKIN } from './meshlets';
import { blend, tinted, WHITE, type Knot, type Look, type Rgb, type Sprout } from './sprout';
import { branches, leaves, TWIG, twigs, type Clump, type Leafage, type Twigs } from './trees';

const TAU = 2 * Math.PI, GOLDEN = 2.399963, UP: Vec3 = [0, 1, 0];
const STEM: Rgb = [0.13, 0.1, 0.07], GREEN: Rgb = [0.12, 0.2, 0.06];
const LEAFY: Look = { shape: 'leaf', bend: 0.45, fold: 0.34, lean: 0.45, gloss: 0.42, through: 0.55, sway: [0.006, 0.016], root: 0.8, mass: true };

/** Points spread evenly over a dome, from its rim to its top. */
export const domed = (n: number, i: number, from = 0): Vec3 => { const y = from + (1 - from) * (1 - (i + 0.5) / n), r = Math.sqrt(1 - y * y), a = i * GOLDEN; return [r * Math.cos(a), y, r * Math.sin(a)]; };

/** A shrub that branches from the ground into a mound of clumps. With `twigs` its body is made of those, and the leaves only lie over them up close. */
export function mound(s: Sprout, { height, spread, clumps: n, clump, foliage, twigs: cards, base = 0.12, stems = 5 }: { height: number; spread: number; clumps: number; clump: number; base?: number; stems?: number; foliage: Omit<Leafage, 'heart'>; twigs?: Omit<Twigs, 'heart'> }): Clump[] {
  // Sprigs stand out from their clumps, so the clumps end that much before the shrub does.
  const lump = new PlaneNoise(Math.floor(s.random() * 1e6)), out = cards ? 0.04 : foliage.length * (foliage.perSprig * 0.2 + 0.4), r = Math.max(clump * 0.7, spread / 2 - clump * 0.7 - out), top = height - clump * 0.72 - out * 0.7, clumps: Clump[] = [];
  for (let i = 0; i < n; i++) { const d = domed(n, i, -0.25), k = (0.82 + 0.36 * lump.fbm(d[0] * 1.7 + 4, d[2] * 1.7 + d[1], 2)) * (i % 5 === 4 ? 0.5 : 1); clumps.push({ at: [d[0] * r * k, base * height + Math.max(0, d[1] + 0.25) / 1.25 * (top - base * height) * (0.9 + 0.1 * k), d[2] * r * k], radius: scale([clump, clump * 0.86, clump], s.span(0.82, 1.18)) }); }
  for (let i = 0; i < stems; i++) { const a = i / stems * TAU + s.random(), foot: Vec3 = [Math.cos(a) * 0.05, -0.08, Math.sin(a) * 0.05], mine = clumps.filter((_, k) => k % stems === i); branches(s, [foot, [Math.cos(a) * 0.08, height * 0.1, Math.sin(a) * 0.08], [Math.cos(a) * 0.14, height * 0.22, Math.sin(a) * 0.14]], mine, { radius: 0.016, color: STEM, bark: 'plain', sides: 5, flare: 1.1 }); }
  const heart = (p: Vec3): Vec3 => [p[0] * 0.15, Math.min(p[1] - 0.05, height * 0.3), p[2] * 0.15];
  if (cards) { twigs(s, clumps, { ...cards, heart }); s.near(() => leaves(s, clumps.map(({ at, radius }) => ({ at, radius: scale(radius, 0.66) })), { ...foliage, twig: STEM, heart })); } else leaves(s, clumps, { ...foliage, heart });
  return clumps;
}

export function viburnum(s: Sprout): void {
  mound(s, { height: 1.4, spread: 1.4, clumps: 30, clump: 0.27, twigs: { count: 460, picture: 'oval', leaf: 0.0458, lift: 0.3, deep: [0.6, 0.66, 0.55], fresh: [1.14, 1.12, 1.02], dark: 0.36 }, foliage: { leaves: 620, length: 0.072, width: 0.043, look: LEAFY, perSprig: 6, lift: 0.35, deep: [0.7, 0.76, 0.62], fresh: [1.2, 1.15, 1.05] } });
}
export function laurel(s: Sprout): void {
  mound(s, { height: 1.4, spread: 1.2, clumps: 28, clump: 0.25, twigs: { count: 340, picture: 'oval', leaf: 0.0611, lift: 0.7, deep: [0.55, 0.62, 0.52], fresh: [1.12, 1.12, 1], gloss: 0.9, dark: 0.34 }, foliage: { leaves: 500, length: 0.104, width: 0.042, look: { ...LEAFY, gloss: 0.95, bend: 0.3, fold: 0.25, through: 0.35 }, perSprig: 6, lift: 0.75, deep: [0.66, 0.72, 0.6], fresh: [1.25, 1.22, 1.05] } });
}
export function hydrangea(s: Sprout): void {
  mound(s, { height: 1.2, spread: 1.26, clumps: 24, clump: 0.24, twigs: { count: 260, picture: 'oval', leaf: 0.0827, lift: 0.4, deep: [0.58, 0.64, 0.53], fresh: [1.12, 1.1, 1.02], gloss: 0.3, dark: 0.36 }, foliage: { leaves: 430, length: 0.14, width: 0.092, look: { ...LEAFY, bend: 0.75, fold: 0.22, gloss: 0.3, through: 0.6 }, perSprig: 5, lift: 0.5, deep: [0.64, 0.7, 0.58], fresh: [1.18, 1.14, 1.05] } });
  const heads = 21;
  for (let i = 0; i < heads; i++) {
    const d = domed(heads, i, 0.06), k = s.span(0.96, 1.08), r = s.span(0.075, 0.1), c: Vec3 = [d[0] * (0.49 + 0.07 * d[1]) * k, 0.42 + d[1] * 0.76 * k, d[2] * (0.49 + 0.07 * d[1]) * k], tone = s.span(0.86, 1.1);
    s.limb([add(c, scale(d, -0.3)), c], [0.006, 0.005], GREEN, { sides: 4, sway: 0.02 });
    s.ball(c, r * 0.74, tinted([0.5, 0.56, 0.4], tone), { role: BLOOM, sides: 8, rings: 5, shade: 0.4, gloss: 0, sway: 0.02, until: 0 });
    const far = (cards: number) => (): void => { head(s, c, unit(add(d, [0, 0.3, 0])), r * 1.12, tinted(WHITE, tone), 0.94, cards); };
    s.far(far(3), far(2));
    s.near(() => { for (const f of SIDES) mounted(s, add(c, scale(f, r * 0.8)), f, r * 0.8, tinted([1, s.span(0.95, 1.03), s.span(0.95, 1.04)], tone * s.span(0.92, 1.07)), 0.6 + 0.4 * Math.max(0, f[1] * 0.6 + 0.4)); });
  }
}
const HEAD: Look = { shape: 'pane', picture: 'head', lean: 0.7, gloss: 0.1, sway: [0.018, 0.02], root: 1 };
/** A head as a ball of flowers: bright where it is open to the sky, dark where it sits in the leaves. The picture that faces out falls away on both sides, so that the sun has a light and a dark side to it. */
const BALL: Look = { ...HEAD, root: 1.62, base: [1.02, 1.06, 1.14] }, ROUNDED: Look = { ...BALL, shape: 'fold', fold: -0.62, lean: 0.25 };
/** Where the twelve sides of a regular solid face, tilted so that none lies level. */
const SIDES: readonly Vec3[] = [-1, 1].flatMap((p) => [-1, 1].flatMap((q): Vec3[] => { const k = 1.618034 * q; return [[0, p, k], [p, k, 0], [k, 0, p]]; })).map(([x, y, z]) => unit([x * 0.9 + y * 0.3, y * 0.95 - x * 0.3 + z * 0.1, z - y * 0.1]));
/** One cluster of small flowers of a head, seen from outside. */
export function mounted(s: Sprout, at: Vec3, face: Vec3, r: number, tint: Rgb, shade: number): void {
  const a = s.random() * TAU, side = unit(cross(face, Math.abs(face[1]) > 0.9 ? [1, 0, 0] : UP)), dir = add(scale(side, Math.cos(a)), scale(cross(side, face), Math.sin(a)));
  s.blade(subtract(at, scale(dir, r)), dir, face, r * 2, r * 2, HEAD, tint, shade, face);
}
/** A round head of small flowers from afar: up to three pictures of one that cross in its middle, the first turned the way it faces. */
export function head(s: Sprout, at: Vec3, face: Vec3, r: number, tint: Rgb, shade: number, cards = 3): void {
  const side = unit(cross(face, Math.abs(face[1]) > 0.9 ? [1, 0, 0] : UP)), over = cross(side, face);
  for (const [i, [top, up]] of ([[over, face], [face, side], [face, over]] as const).slice(0, cards).entries()) s.blade(add(at, add(scale(top, r), scale(up, i ? 0 : r * 0.3))), scale(top, -1), up, r * 2, r * 2, i ? BALL : ROUNDED, tint, shade * 0.68, face);
}
/** A slim spike of small flowers from afar: pictures of a head, drawn out along it. Several overlap by half, each a quarter turn from the one below. */
export function spike(s: Sprout, at: Vec3, dir: Vec3, long: number, wide: number, turn: number, tint: Rgb, shade: number, sway: readonly [number, number], canopy: Vec3, pieces: number): void {
  const side = unit(cross(dir, [1, 0, 0.3])), over = cross(side, dir), step = long / (pieces + 1);
  for (let i = 0; i < pieces; i++) { const a = turn + i * GOLDEN, up = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))), off = wide * 0.16 * (1 - i / pieces); s.blade(add(add(at, scale(dir, step * i)), scale(cross(dir, up), i % 2 ? off : -off)), dir, up, step * 2, wide * (1 - 0.5 * i / pieces) * s.span(0.82, 1.1), { ...HEAD, sway }, tinted(tint, s.span(0.84, 1.12)), shade * (0.88 + 0.12 * (i + 1) / pieces), canopy); }
}
/** Slim spikes of small flowers from afar, several to a picture: it stands on `at`, turned by `turn` around them. */
export function spires(s: Sprout, at: Vec3, dir: Vec3, tall: number, wide: number, turn: number, tint: Rgb, sway: readonly [number, number]): void {
  const side = unit(cross(dir, [1, 0, 0.3])), face = add(scale(side, Math.cos(turn)), scale(cross(side, dir), Math.sin(turn)));
  s.blade(at, dir, face, tall, wide, { shape: 'pane', picture: 'spire', lean: 0.6, gloss: 0.1, root: 1, sway }, tint, 0.95, unit(add(face, UP)));
}
/** An open flower from afar, as a picture of one; `r` is from its middle to the tips of its petals. */
export function open(s: Sprout, at: Vec3, face: Vec3, r: number, tint: Rgb, sway: readonly [number, number]): void {
  const side = unit(cross(face, [1, 0, 0.2]));
  s.blade(subtract(at, scale(side, r)), side, face, r * 2, r * 2, { shape: 'pane', picture: 'flower', lean: 0.4, gloss: 0.1, root: 1, sway }, tint, 0.95, face);
}
/** A small flat flower of four petals, drawn as two crossed blades. */
export function floret(s: Sprout, at: Vec3, face: Vec3, size: number, tint: Rgb, shade: number, canopy: Vec3 = face, look: Look = FLORET): void {
  const a = s.random() * TAU, side = unit(cross(face, Math.abs(face[1]) > 0.9 ? [1, 0, 0] : UP)), over = cross(side, face);
  for (const b of [a, a + Math.PI / 2]) { const d = add(scale(side, Math.cos(b)), scale(over, Math.sin(b))); s.blade(subtract(at, scale(d, size)), d, face, size * 2, size * 1.35, look, tint, shade, canopy); }
}
const FLORET: Look = { shape: 'diamond', role: BLOOM, bend: -0.5, lean: 0.6, gloss: 0.1, through: 0.6, sway: [0.018, 0.02], root: 1, mass: true };
const PETAL: Look = { shape: 'petal', role: BLOOM, bend: -0.6, lean: 0.3, gloss: 0.18, through: 0.6, sway: [0.014, 0.018], root: 0.72 };
const FUNNEL: Look = { ...PETAL, shape: 'lobe', bend: 1, lean: 0.1, root: 0.2, base: [0.72, 0.36, 0.42] }, STAMEN: Look = { ...PETAL, shape: 'spine', bend: -0.5, root: 0.8 };

export function rhododendron(s: Sprout): void {
  const clumps = mound(s, { height: 1.14, spread: 1.42, clumps: 30, clump: 0.25, twigs: { count: 400, picture: 'oval', leaf: 0.0547, lift: 0.35, deep: [0.55, 0.62, 0.52], fresh: [1.1, 1.1, 1], gloss: 0.75, dark: 0.34 }, foliage: { leaves: 520, length: 0.1, width: 0.034, look: { ...LEAFY, gloss: 0.8, bend: 0.55, fold: 0.15, through: 0.35 }, perSprig: 8, lift: 0.4, deep: [0.66, 0.72, 0.6], fresh: [1.18, 1.16, 1.05] } });
  // Trusses: domes of open bells with pale stamens at the tips of the branches.
  for (const { at, radius } of clumps) {
    if (at[1] < 0.38) continue;
    for (let q = 0; q < (s.random() < 0.4 ? 2 : 1); q++) {
      const d = unit(add([at[0], at[1] - 0.2, at[2]], scale(s.way(), 0.25 + q * 0.45))), nest = 0.5 + 0.34 * Math.max(0, d[1]), c: Vec3 = [at[0] + d[0] * (radius[0] * nest + 0.02), at[1] + d[1] * (radius[1] * 0.82 + 0.03), at[2] + d[2] * (radius[2] * nest + 0.02)], n = s.many(9), tone = s.span(0.86, 1.12), r = s.span(0.062, 0.086), side = unit(cross(d, [0.3, 0.1, 1])), over = cross(side, d);
      // Funnels of five lobes stand all around the tip of the shoot, each open toward its own side: a deep throat with long stamens, and a rim that turns back until it meets its neighbors'.
      const far = (cards: number) => (): void => { head(s, c, cards > 1 ? d : unit(add(d, [0, 0.2, 0])), r, tinted(WHITE, tone), 0.94, cards); };
      s.far(far(3), far(1));
      s.near(() => { for (let j = 0; j < n; j++) {
        const y = 1 - 1.1 * (j + 0.3) / n, w = Math.sqrt(1 - y * y), a = j * GOLDEN, f = unit(add(add(scale(d, y), add(scale(side, w * Math.cos(a)), scale(over, w * Math.sin(a)))), scale(s.way(), 0.16))), p = add(c, scale(f, s.span(0.036, 0.046))), lit = 0.7 + 0.3 * Math.max(0, f[1]);
        bell(s, p, f, s.span(0.036, 0.042), 5, tinted([1, s.span(0.84, 1.08), 1], tone * s.span(0.86, 1.1)), lit, 0.5, FUNNEL, 4.5);
        for (let k = 0; k < 2 + j % 2; k++) s.blade(p, unit(add(f, scale(s.way(), 0.3))), s.way(), s.span(0.036, 0.05), 0.003, STAMEN, [1.5, 1.35, 1.2], lit, f);
      } });
    }
  }
}
/** An open bell of petals around `face`; `full` is how wide all of them are together, in lengths of one. */
export function bell(s: Sprout, at: Vec3, face: Vec3, size: number, petals: number, tint: Rgb, shade: number, open = 0.75, look: Look = PETAL, full = 5.4): void {
  const side = unit(cross(face, Math.abs(face[1]) > 0.9 ? [1, 0, 0] : UP)), over = cross(side, face), a0 = s.random() * TAU;
  for (let i = 0; i < petals; i++) { const a = a0 + i / petals * TAU, out = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))); s.blade(add(at, scale(out, size * 0.03)), unit(add(scale(out, open), scale(face, 1 - open * 0.6))), unit(subtract(face, scale(out, 1 - open))), size * s.span(0.92, 1.08), size * full / petals, look, tinted(tint, s.span(0.92, 1.07)), shade, unit(add(face, scale(out, 0.4)))); }
}

/** Arms that lie low and rise toward their ends, feathered with short sprays. */
export function juniper(s: Sprout): void {
  const arms = 17, all: Clump[] = [];
  for (let i = 0; i < arms; i++) {
    const a = i * GOLDEN, k = (i + 0.5) / arms, long = (0.3 + 0.42 * Math.sqrt(k)) * s.span(0.88, 1.1), rise = 0.72 - 0.5 * k + s.span(-0.05, 0.08), out: Vec3 = [Math.cos(a), 0, Math.sin(a)], at = (t: number): Vec3 => [out[0] * long * t, 0.1 + rise * t ** 0.8, out[2] * long * t];
    s.limb([[0, -0.05, 0], at(0.35), at(0.7), at(0.92)], [0.02, 0.014, 0.008, 0.003], [0.085, 0.062, 0.045], { sides: 5, sway: 0.012 });
    for (const t of [0.34, 0.64, 0.95]) all.push({ at: at(t), radius: scale([0.23, 0.14, 0.23], s.span(0.85, 1.2) * (1.12 - t * 0.3)) });
  }
  twigs(s, all, { count: 760, picture: 'plume', leaf: 0.026, lift: 0.35, heart: (p) => [p[0] * 0.35, Math.min(0.05, p[1] - 0.1), p[2] * 0.35], deep: [0.58, 0.66, 0.62], fresh: [1.14, 1.14, 1.16], gloss: 0.25, dark: 0.34, sway: 0.02, loose: 0.5 });
}
const SCALY: Look = { shape: 'spine', bend: -0.25, lean: 0.55, gloss: 0.2, through: 0.3, sway: [0.006, 0.02], root: 0.65, mass: true };

export function yew(s: Sprout): void {
  const lump = new PlaneNoise(Math.floor(s.random() * 1e6)), wide = (t: number): number => 0.27 * Math.min(1, 0.72 + t * 1.6) * Math.min(1, (1.04 - t) * 3.2) ** 0.55 + 0.02, steps = [0, 0.03, 0.2, 0.42, 0.64, 0.8, 0.9, 0.96], n = 34;
  s.limb([[0, -0.1, 0], [0, 0.12, 0]], [0.035, 0.03], STEM, { sides: 5 });
  s.limb(steps.map((t): Vec3 => [0, 0.05 + t * 1.68, 0]), steps.map((t, i) => (i === 0 || i === steps.length - 1 ? 0.03 : wide(t) * (0.7 - 0.9 * Math.max(0, t - 0.6)))), [0.5, 0.56, 0.46], { role: SKIN, skin: 'leafy', sides: 10, shade: 0.4, bare: 1.25 });
  // Upright shoots, laid over each other like feathers.
  twigs(s, Array.from({ length: n }, (_, i): Clump => { const t = (i + 0.5) / n, a = i * GOLDEN, r = wide(t) * (0.5 + 0.24 * lump.fbm(Math.cos(a) * 2 + 3, t * 7, 2)); return { at: [Math.cos(a) * r, 0.1 + t * 1.6, Math.sin(a) * r], radius: [0.13, 0.15, 0.13] }; }),
    { count: 560, picture: 'plume', leaf: 0.02, lift: 1.5, heart: (p) => [0, p[1] - 0.1, 0], deep: [0.6, 0.68, 0.6], fresh: [1.16, 1.14, 1.02], gloss: 0.4, dark: 0.45, sway: 0.008 });
}

/** A clipped surface: a point of it, and the way it faces there. */
interface Face { p: Vec3; n: Vec3 }
/** What lies behind the twigs of a clipped plant: its own shade. */
const DEEP: Rgb = [0.5, 0.56, 0.44];
/** Leaves in the far version of a picture against those of the near one. */
const FAR = 0.6;
/** What stands in for a picture where its leaves are no larger than a pixel: thin ones would lose most of theirs there. */
const DENSE: Exclude<Picture, 'tuft'> = 'heart';
interface Shears { /** Length of a leaf, metres. */ leaf: number; picture?: Exclude<Picture, 'tuft'>; /** How often they cover it up close. */ layers?: number; gloss?: number; /** How much they turn up. */ rise?: number; /** How far apart the outermost and the innermost end, metres. */ rough?: number; /** How much of each lies beyond the point it is set on, 0 for none. */ over?: number }
/**
 * Clipped growth: twigs of small leaves that end where the shears went. They come from the inside at every slant and lie over each other like
 * loose tiles, the outer ones in the light and those behind them in their shade, so that one looks between them at the dark of the plant.
 * Farther off they lie flat, and their pictures hold more leaves of the same size, so that a hedge stays as fine as it is. `area` is what they cover, in square metres.
 */
function shorn(s: Sprout, area: number, { leaf, picture = 'oval', layers = 5, gloss = 0.5, rise = 0.4, rough = 0.05, over: beyond = 0.5 }: Shears, surface: (i: number, n: number) => Face): void {
  const size = leaf / leafShare(picture) * s.rich ** -0.42, flat: Look = { shape: 'pane', picture, lean: 0.5, gloss, sway: [0.004, 0.001], root: 1.35, base: [1.1, 1.08, 1], mass: true }, far = { ...flat, picture: DENSE }, folded = [0.32, -0.26].map((fold): Look => ({ ...flat, shape: 'fold', fold }));
  const lay = (times: number, wide: number, steep: number, deep: number, [dark, light]: readonly [Rgb, Rgb], looks: readonly Look[]) => (): void => { for (let i = 0, n = Math.max(6, Math.round(area * times / (wide * wide))); i < n; i++) {
    const { p, n: out } = surface(i, n), k = s.random(), side = unit(cross(out, Math.abs(out[1]) > 0.9 ? [1, 0, 0] : UP)), a = s.random() * TAU, long = wide * s.span(0.86, 1.14), slant = s.span(0.08, steep) * (1 - 0.45 * Math.abs(out[1]));
    const level = unit(add(add(scale(side, Math.cos(a)), scale(cross(side, out), Math.sin(a))), [0, rise * (1 - Math.abs(out[1])), 0])), heading = unit(add(scale(level, Math.cos(slant)), scale(out, Math.sin(slant))));
    const up = unit(add(subtract(out, scale(heading, Math.sin(slant))), scale(s.way(), 0.24))), color = tinted(blend(dark, light, k * s.span(0.7, 1)), s.span(0.88, 1.12));
    // None stands out farther than the shears would have let it.
    const stand = Math.min(k * deep + 0.015 - deep, 0.028 - Math.sin(slant) * long * beyond);
    s.blade(add(p, add(scale(out, stand), scale(heading, long * beyond))), scale(heading, -1), up, long, wide, looks[i % looks.length]!, color, (0.3 + 0.7 * k ** 0.8) * 0.74, out);
  } };
  s.shorn = true;
  s.near(lay(layers, size, 0.45, rough, [[0.5, 0.56, 0.46], [1.5, 1.45, 1.22]], folded));
  const calm = [[0.74, 0.79, 0.68], [1.34, 1.3, 1.1]] as const;
  s.far(lay(3, size / FAR, 0.14, rough * 0.7, calm, folded.map((look) => ({ ...look, picture: DENSE }))), lay(3, size / FAR, 0.05, rough * 0.5, calm, [far]));
}
/** New shoots that stand out here and there, with their leaves on them, since the shears were last there. */
function shoots(s: Sprout, n: number, leaf: number, far: number, surface: (i: number, n: number) => Face): void {
  const look: Look = { shape: 'kite', bend: 0.3, fold: 0.3, lean: 0.55, gloss: 0.6, through: 0.45, sway: [0.004, 0.009], root: 0.78 }, long = leaf * s.rich ** -0.42;
  s.near(() => { for (let i = 0, count = s.many(n); i < count; i++) {
    const { p, n: out } = surface(Math.floor(s.random() * n * 16), n * 16), way = unit(add(add(out, scale(s.way(), 0.45)), [0, 0.5, 0])), reach = far * s.span(0.4, 1) * (0.4 + 0.6 * Math.max(0, out[1])), tone = s.span(0.95, 1.2), foot = add(p, scale(out, -0.05));
    s.blade(foot, way, out, reach + 0.05, 0.003, { ...TWIG, sway: [0.001, 0.008] }, [0.2, 0.26, 0.09], 0.9, out);
    for (let k = 0; k < 5; k++) { const t = 0.4 + 0.6 * (k + 1) / 5, turn = s.random() * TAU, off = unit(add(s.way(), scale(way, k === 4 ? 3 : 0.7))); s.blade(add(foot, scale(way, (reach + 0.05) * t)), off, unit(add(way, [Math.cos(turn) * 0.5, 0.4, Math.sin(turn) * 0.5])), long * s.span(0.7, 1), long * 0.55, look, tinted([1.24, 1.2, 1.02], tone), 0.95, out); }
  } });
}

export function topiaryBall(s: Sprout): void {
  const face = (i: number, n: number): Face => { const d = domed(n, i, -1); return { p: [d[0] * 0.38, 0.4 + d[1] * 0.375, d[2] * 0.38], n: d }; };
  s.limb([[0, -0.1, 0], [0, 0.12, 0]], [0.022, 0.018], STEM, { sides: 6 });
  s.ball([0, 0.4, 0], [0.325, 0.32, 0.325], DEEP, { sides: 11, rings: 6, shade: 0.45, gloss: 0, core: true, afar: 0.04 });
  shorn(s, 2.1, { leaf: 0.0216 }, face);
  shoots(s, 26, 0.026, 0.03, face);
}
export function topiaryCone(s: Sprout): void {
  const r = (y: number): number => 0.365 * (1 - y / 1.62) ** 0.92, face = (i: number, n: number): Face => { const t = 1 - Math.sqrt(1 - (i + 0.5) / n), y = 0.05 + t * 1.5, a = i * GOLDEN; return { p: [Math.cos(a) * r(y), y, Math.sin(a) * r(y)], n: unit([Math.cos(a), 0.25, Math.sin(a)]) }; };
  s.limb([[0, -0.1, 0], [0, 0.1, 0]], [0.025, 0.02], STEM, { sides: 6 });
  s.limb([[0, 0.03, 0], [0, 0.08, 0], [0, 0.8, 0], [0, 1.3, 0], [0, 1.55, 0]], [0.02, r(0.08) * 0.8, r(0.8) * 0.74, r(1.3) * 0.7, 0.012], DEEP, { sides: 12, role: SKIN, skin: 'leafy', shade: 0.45, gloss: 0, bare: 1.12 });
  shorn(s, 2, { leaf: 0.0216, over: 0.1 }, face);
  shoots(s, 26, 0.026, 0.03, face);
}
export function boxwood(s: Sprout): void {
  const lump = new PlaneNoise(Math.floor(s.random() * 1e6)), at = (d: Vec3, k: number): Vec3 => { const r = k * (0.86 + 0.28 * lump.fbm(d[0] * 2.4 + 5, d[2] * 2.4 + d[1] * 1.7, 2)); return [d[0] * 0.425 * r, 0.29 + d[1] * 0.4 * r, d[2] * 0.425 * r]; };
  const rings = 7, sides = 12, face = (i: number, n: number): Face => { const d = domed(n, i, -0.6); return { p: at(d, 0.92), n: unit([d[0], d[1] + 0.1, d[2]]) }; };
  s.sheet(Array.from({ length: rings }, (_, j) => Array.from({ length: sides + 1 }, (_, i): Knot => { const b = -0.8 + 2.37 * j / (rings - 1), a = i % sides / sides * TAU, d: Vec3 = [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; return { p: at(d, 0.76), n: d, u: 2.5 * i / sides, v: b * 0.4 }; })), DEEP, 0.45, 0.04);
  shorn(s, 1.5, { leaf: 0.0229, rough: 0.07 }, face);
  shoots(s, 40, 0.028, 0.03, face);
}
/** Hedges are grown at three heights, so that neither a low border nor a tall screen is made of stretched leaves. */
export const HEDGE_HEIGHTS = [0.6, 1.2, 2.4] as const;
const hedgeHeight = (variant: number): number => HEDGE_HEIGHTS[variant % 3]!;
/** Half a metre of clipped hedge along x, and a little that reaches into the next section, which closes its open end. */
export function hedge(s: Sprout, variant: number): void {
  const w = 0.35, h = hedgeHeight(variant), long = 0.5, side = h - 0.12, top = 2 * w - 0.14, all = 2 * side + top, walk = (t: number): { p: [number, number]; n: [number, number] } => {
    // Up one face, over the rounded top and down the other.
    const d = t * all;
    if (d < side) return { p: [w, d], n: [1, 0.06] };
    if (d < side + top) { const u = (d - side) / top * 2 - 1, k = Math.abs(u) ** 6; return { p: [-u * w, h - 0.02 - 0.09 * k], n: [-u * k, 1 - 0.5 * k] }; }
    return { p: [-w, all - d], n: [-1, 0.06] };
  };
  const edge = side / all, stops = [0, 0.5, 0.97].map((k) => k * edge), over = [0.06, 0.5, 0.94].map((k) => edge + k * top / all), rows = [...stops, ...over, ...stops.map((t) => 1 - t).reverse()], IN = 0.075;
  s.piece = true;
  // The picture runs up both faces and meets itself in the middle of the top: `v` holds four metres.
  s.sheet(rows.map((t) => [-0.52, 0.52].map((q): Knot => { const { p, n } = walk(t); return { p: [q * long, Math.max(p[1] - n[1] * 0.045, 0), p[0] - n[0] * IN], n: [0, n[1], n[0]], u: q * long, v: Math.min(t, 1 - t) * all }; })), DEEP, 0.45, 0.04);
  const lump = new PlaneNoise(Math.floor(s.random() * 1e6)), face = (i: number, n: number): Face => { const t = (i + 0.5) / n, x = (i * 0.6180339887 % 1 - 0.5) * long, { p, n: out } = walk(t), k = (lump.fbm(x * 5 + 3, t * all * 4, 2) - 0.5) * 0.06; return { p: [x, p[1] + out[1] * k, p[0] + out[0] * k], n: unit([0, out[1], out[0]]) }; };
  shorn(s, all * long, { leaf: 0.028 }, face);
  shoots(s, 7 * all, 0.036, 0.06, face);
}
/** The closed end of a hedge, facing +x. */
export function hedgeEnd(s: Sprout, variant: number): void {
  const h = hedgeHeight(variant), out = (y: number, z: number): number => 0.07 - 0.05 * (Math.abs(z) / 0.35) ** 6 - 0.05 * (y / (h - 0.02)) ** 14, face = (i: number, n: number): Face => { const y = 0.02 + (h - 0.12) * (i + 0.5) / n, z = (i * 0.6180339887 % 1 - 0.5) * 0.7; return { p: [out(y, z), y, z], n: unit([1, y > h - 0.12 ? 0.6 : 0.05, z * 0.5]) }; };
  s.sheet([0, 0.5, 0.95, 1].map((t) => [-1, 0, 1].map((q): Knot => { const y = t * (h - 0.06), z = q * 0.27; return { p: [out(y, z) - 0.075, y, z], n: unit([1, t > 0.9 ? 0.6 : 0.05, q ** 5 * 0.7]), u: z, v: y }; })), DEEP, 0.45, 0.04);
  shorn(s, h * 0.7, { leaf: 0.028 }, face);
  shoots(s, 6 * h, 0.036, 0.06, face);
}

export function rosemary(s: Sprout): void {
  const stems = 26, size = s.rich ** -0.3, all: Clump[] = [];
  for (let i = 0; i < stems; i++) {
    const k = (i + 0.5) / stems, a = i * GOLDEN, r = 0.06 + 0.32 * Math.sqrt(k), h = (1.08 - 0.42 * k) * s.span(0.82, 1.05), out: Vec3 = [Math.cos(a), 0, Math.sin(a)], at = (t: number): Vec3 => [out[0] * (0.04 + r * t ** 0.7), h * t, out[2] * (0.04 + r * t ** 0.7)], tone = s.span(0.85, 1.15);
    s.limb([at(0), at(0.5), at(0.9)], [0.008, 0.006, 0.003], STEM, { sides: 4, sway: 0.03 });
    for (const t of [0.32, 0.6, 0.88]) all.push({ at: at(t), radius: [0.1, 0.13, 0.1] });
    // Needles all the way up its last part, and a few flowers among them.
    s.near(() => { const n = Math.round(24 / size); for (let j = 0; j < n; j++) { const t = 0.55 + 0.45 * (j + s.random()) / n, b = j * GOLDEN, d: Vec3 = [Math.cos(b), 0.95, Math.sin(b)]; s.blade(at(t), d, unit([d[0], 0.5, d[2]]), s.span(0.03, 0.046) * size, 0.009 * size, { ...SCALY, sway: [0.03 * t, 0.034 * t], root: 0.75 }, tinted(blend([0.7, 0.76, 0.66], [1.16, 1.18, 1.1], t * s.span(0.7, 1)), tone), (0.3 + 0.7 * t) * s.span(0.85, 1), unit(add(out, [0, 0.5, 0]))); } });
    for (let j = 0; j < 5; j++) { const b = s.random() * TAU, d: Vec3 = [Math.cos(b), 0.6, Math.sin(b)]; floret(s, add(at(s.span(0.66, 0.96)), scale(d, 0.02)), unit(d), 0.0095 * size, tinted(WHITE, s.span(0.85, 1.15)), 1); }
  }
  twigs(s, all, { count: 520, picture: 'plume', leaf: 0.028, lift: 1.7, heart: (p) => [p[0] * 0.2, Math.max(0, p[1] - 0.35), p[2] * 0.2], deep: [0.55, 0.62, 0.52], fresh: [1.1, 1.12, 1.05], gloss: 0.25, dark: 0.32, sway: 0.03 });
}

/** A full rose: petals wrap a closed heart and open outward in turns. */
export function roseBloom(s: Sprout, at: Vec3, face: Vec3, size: number, tint: Rgb, shade = 1): void {
  const side = unit(cross(face, Math.abs(face[1]) > 0.9 ? [1, 0, 0] : UP)), over = cross(side, face);
  s.ball(add(at, scale(face, size * 0.42)), [size * 0.3, size * 0.4, size * 0.3], tinted(tint, 0.82), { role: BLOOM, axis: face, sides: 6, rings: 3, shade: 0.62 * shade, gloss: 0.1, sway: 0.016, until: 1 });
  s.far(() => open(s, add(at, scale(face, size * 0.5)), face, size * 1.2, tint, [0.016, 0.02]));
  s.near(() => { for (let i = 0; i < 17; i++) { const k = i / 16, a = i * GOLDEN, out = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))), open = 0.14 + 0.68 * k ** 1.25; s.blade(add(at, add(scale(out, size * (0.1 + 0.14 * k)), scale(face, size * 0.12 * (1 - k)))), unit(add(scale(out, open), scale(face, 1.05 - open * 0.9))), unit(subtract(face, scale(out, 0.9 - k * 0.8))), size * (0.72 + 0.4 * k), size * (0.8 + 0.46 * k), { ...PETAL, bend: 0.72 * k - 0.6, root: 0.42, base: [0.9, 0.86, 0.72] }, tinted(tint, 0.84 + 0.22 * k), shade * (0.72 + 0.28 * k), unit(add(face, scale(out, 0.7 * k)))); } });
}
/** Five leaflets on one stalk. */
export function pinnate(s: Sprout, at: Vec3, dir: Vec3, up: Vec3, size: number, pairs: number, look: Look, tint: Rgb, shade: number, canopy: Vec3): void {
  const d = unit(dir), side = unit(cross(d, up)), long = size * (0.75 + pairs * 0.42);
  s.blade(at, d, up, long, size * 0.035, { ...TWIG, sway: look.sway ?? [0.01, 0.02] }, GREEN, shade, canopy);
  for (let i = 0; i <= pairs; i++) { const p = add(at, scale(d, long * (0.4 + 0.6 * i / pairs))); if (i === pairs) s.blade(p, d, up, size, size * 0.62, look, tint, shade, canopy); else for (const q of [1, -1]) s.blade(p, unit(add(scale(d, 0.45), scale(side, q))), up, size * 0.88, size * 0.55, look, tint, shade * 0.95, canopy); }
}
export function rose(s: Sprout): void {
  const canes = 13, buds = 22, all: Clump[] = [], leaflets: Look = { ...LEAFY, shape: 'lance', gloss: 0.55 };
  for (let i = 0; i < canes; i++) {
    const a = i * GOLDEN, k = (i + 0.5) / canes, r = 0.08 + 0.25 * Math.sqrt(k), h = (0.74 - 0.24 * k) * s.span(0.85, 1.05), out: Vec3 = [Math.cos(a), 0, Math.sin(a)], at = (t: number): Vec3 => [out[0] * (0.03 + r * t), h * t, out[2] * (0.03 + r * t)], n = s.many(9);
    s.limb([at(0), at(0.4), at(0.75), at(1)], [0.007, 0.006, 0.005, 0.003], [0.1, 0.13, 0.05], { sides: 4, sway: 0.02 });
    for (const t of [0.42, 0.72, 0.98]) all.push({ at: at(t), radius: [0.13, 0.11, 0.13] });
    s.near(() => { for (let j = 0; j < n; j++) { const t = 0.35 + 0.63 * (j + s.random()) / n, b = j * GOLDEN + i, d: Vec3 = [Math.cos(b), s.span(0, 0.5), Math.sin(b)]; pinnate(s, at(t), d, unit([d[0] * -0.3, 1, d[2] * -0.3]), s.span(0.036, 0.05), 2, leaflets, tinted(blend([0.7, 0.74, 0.62], [1.2, 1.1, 1], t * s.random()), s.span(0.86, 1.14)), 0.4 + 0.6 * t, unit(add(out, [0, 0.6, 0]))); } });
  }
  twigs(s, all, { count: 360, picture: 'oval', leaf: 0.0293, lift: 0.4, heart: (p) => [p[0] * 0.2, Math.min(0.2, p[1] - 0.05), p[2] * 0.2], deep: [0.6, 0.66, 0.55], fresh: [1.12, 1.08, 1], gloss: 0.5, dark: 0.36, sway: 0.016 });
  for (let i = 0; i < buds; i++) { const d = domed(buds, i, 0.05), p: Vec3 = [d[0] * 0.38, 0.36 + d[1] * 0.46, d[2] * 0.38], f = unit([d[0], d[1] + 0.45, d[2]]); s.limb([add(p, scale(f, -0.18)), p], [0.004, 0.0035], [0.1, 0.15, 0.05], { sides: 3, sway: 0.02 }); roseBloom(s, p, f, s.span(0.03, 0.045), tinted(WHITE, s.span(0.88, 1.1)), 0.85 + 0.15 * d[1]); }
}

/** Fleshy pointed leaves in a rosette. */
export function agave(s: Sprout): void { agaves(s, 1); }
export function agaves(s: Sprout, big: number): void {
  const n = 34;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, a = i * GOLDEN, rise = 0.12 + 1.28 * t ** 0.8, out: Vec3 = [Math.cos(a), 0, Math.sin(a)], dir = unit([out[0] * Math.cos(rise), Math.sin(rise), out[2] * Math.cos(rise)]), up = unit([-out[0] * Math.sin(rise), Math.cos(rise), -out[2] * Math.sin(rise)]), l = big * (0.56 + 0.1 * t) * s.span(0.92, 1.06), w = big * (0.13 - 0.045 * t), at: Vec3 = [big * out[0] * 0.05 * (1 - t), big * (0.05 + 0.1 * t), big * out[2] * 0.05 * (1 - t)], tone = s.span(0.9, 1.08), bend = 0.45 - 0.6 * (1 - t);
    s.blade(at, dir, up, l, w, { shape: 'fleshy', bend, fold: 0.5, lean: 0.12, gloss: 0.42, through: 0.06, sway: [0, 0.002], root: 0.6, base: [1.1, 1.08, 0.95] }, tinted(WHITE, tone), 0.72 + 0.28 * t, dir);
    s.blade(add(at, scale(up, -0.02 * big)), dir, scale(up, -1), l * 0.985, w * 0.9, { shape: 'fleshy', bend: -bend, fold: 0.2, lean: 0.12, gloss: 0.35, through: 0, sway: [0, 0.002], root: 0.35 }, tinted([0.86, 0.9, 0.92], tone), 0.6, scale(up, -1));
    const c = Math.cos(bend), sn = Math.sin(bend), tip = Math.abs(bend) > 1e-3 ? add(at, add(scale(dir, l * sn / bend), scale(up, -l * (1 - c) / bend))) : add(at, scale(dir, l)), end = unit(subtract(scale(dir, c), scale(up, sn)));
    s.limb([add(tip, scale(end, -0.012)), add(tip, scale(end, 0.028))], [0.0035, 0.0006], [0.05, 0.025, 0.018], { sides: 4 });
    // Teeth along both margins.
    for (let k = 0; k < 9; k++) for (const q of [1, -1]) { const f = 0.18 + 0.72 * k / 9, side = cross(dir, up), wide = w * 0.5 * (f < 0.5 ? 0.78 + 0.44 * f : 1 - (f - 0.5) * 1.35), b = bend * f, p = add(at, add(scale(dir, l * (Math.abs(bend) > 1e-3 ? Math.sin(b) / bend : f)), add(scale(up, -l * (Math.abs(bend) > 1e-3 ? (1 - Math.cos(b)) / bend : 0) + wide * 0.48), scale(side, q * wide * 0.88)))); s.blade(p, add(scale(side, q), scale(dir, 0.6)), up, 0.011 * big, 0.007 * big, { shape: 'spine', role: FIXED, through: 0, lean: 0.2, sway: [0, 0], fine: true }, [0.09, 0.045, 0.03]); }
  }
}
export function yucca(s: Sprout): void {
  const rosette = (at: Vec3, n: number, long: number): void => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = i * GOLDEN, rise = -0.75 + 2.2 * t ** 0.8, out: Vec3 = [Math.cos(a), 0, Math.sin(a)], dir = unit([out[0] * Math.cos(rise), Math.sin(rise), out[2] * Math.cos(rise)]), dry = t < 0.12; s.blade(add(at, [out[0] * 0.02, 0.1 * t, out[2] * 0.02]), dir, unit([-out[0] * Math.sin(rise), Math.cos(rise), -out[2] * Math.sin(rise)]), long * s.span(0.88, 1.08), 0.034, { shape: 'gutter', bend: 0.12 + 0.35 * (1 - t), fold: 0.42, lean: 0.2, gloss: 0.45, through: 0.25, sway: [0.002, 0.016], root: 0.55 }, tinted(dry ? [2.1, 1.35, 1.7] : blend([0.8, 0.84, 0.75], [1.14, 1.1, 1.05], t), s.span(0.88, 1.1)), 0.55 + 0.45 * t, dir); } };
  s.limb([[0, -0.1, 0], [0.01, 0.1, 0], [0.02, 0.4, 0.01], [0, 0.88, 0]], [0.08, 0.066, 0.055, 0.05], [0.19, 0.145, 0.1], { sides: 9, bark: 'ringed' });
  rosette([0, 0.86, 0], 92, 0.5);
  s.limb([[0.02, 0.3, 0], [0.14, 0.42, 0.06], [0.19, 0.56, 0.08]], [0.045, 0.04, 0.036], [0.19, 0.145, 0.1], { sides: 7, bark: 'ringed' });
  rosette([0.19, 0.55, 0.08], 58, 0.36);
}
const SPINE: Look = { shape: 'spine', role: FIXED, lean: 0.3, gloss: 0.2, through: 0.3, sway: [0, 0], root: 1, fine: true };
/** A ribbed column, with bunches of spines down each rib. */
function column(s: Sprout, path: readonly Vec3[], radius: number, ribs: number): void {
  const dome = [...path], last = path[path.length - 1]!, along = unit(subtract(last, path[path.length - 2]!)), radii = path.map((_, i) => radius * (i === 0 ? 0.8 : i === 1 ? 0.93 : 1 + 0.035 * Math.sin(i * 2.3 + ribs)));
  for (const [d, r] of [[0.5, 0.88], [0.85, 0.58], [1.02, 0.06]] as const) { dome.push(add(last, scale(along, radius * d))); radii.push(radius * r); }
  s.limb(dome, radii, WHITE, { sides: ribs * 2, ribs, depth: 0.14, role: SKIN, gloss: 0.18 });
  const run = path.slice(1).reduce((sum, p, i) => sum + Math.hypot(...subtract(p, path[i]!)), 0), rows = Math.round(run / 0.07);
  let frame: Vec3 = Math.abs(path[1]![0] - path[0]![0]) > Math.abs(path[1]![1] - path[0]![1]) ? [0, 0, 1] : [1, 0, 0];
  for (let j = 1; j < rows; j++) {
    const f = j / rows * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)), p = lerp(path[i]!, path[i + 1]!, f - i), d = unit(subtract(path[i + 1]!, path[i]!));
    frame = unit(subtract(frame, scale(d, frame[0] * d[0] + frame[1] * d[1] + frame[2] * d[2])));
    const over = cross(d, frame);
    for (let k = 0; k < ribs; k++) { const a = k / ribs * TAU, out = add(scale(frame, Math.cos(a)), scale(over, Math.sin(a))), at = add(p, scale(out, radius * 1.1)); for (let q = 0; q < 4; q++) s.blade(at, unit(add(out, scale(s.way(), 0.85))), out, 0.026, 0.0016, SPINE, [0.55, 0.47, 0.34], 1, out); }
  }
}
export function saguaro(s: Sprout): void {
  column(s, [[0, -0.12, 0], [0, 0.2, 0], [0, 0.9, 0], [0.01, 1.6, 0], [0, 2.4, 0]], 0.17, 15);
  const a0 = s.random() * TAU;
  for (const [a, y, out, up] of [[a0, 0.95, 0.53, 0.98], [a0 + 2.7, 1.25, 0.47, 0.7]] as const) { const d: Vec3 = [Math.cos(a), 0, Math.sin(a)], at = (r: number, h: number): Vec3 => [d[0] * r, y + h, d[2] * r]; column(s, [at(0.12, -0.02), at(out * 0.62, 0.01), at(out * 0.9, 0.1), at(out, 0.27), at(out * 1.02, 0.5), at(out, up)], 0.095, 11); }
}
export function pricklyPear(s: Sprout): void {
  const pad = (at: Vec3, dir: Vec3, face: Vec3, size: number, depth: number): void => {
    const side = unit(cross(dir, face)), n = cross(side, dir), wide = size * 0.76, tone = s.span(0.88, 1.1), c = add(at, scale(dir, size * 0.5));
    s.ball(c, [wide / 2, size / 2, size * 0.075], tinted([1.2, 1.2, 1.15], tone), { role: SKIN, axis: dir, sides: 12, rings: 7, gloss: 0.3, shade: 0.95 });
    for (let i = 0; i < 18; i++) { const r = Math.sqrt((i + 0.5) / 18) * 0.92, a = i * GOLDEN, x = Math.cos(a) * r, y = Math.sin(a) * r, q = i % 2 ? 1 : -1, p = add(c, add(add(scale(side, x * wide / 2), scale(dir, y * size / 2)), scale(n, q * size * 0.075 * Math.sqrt(Math.max(0, 1 - r * r))))); for (let k = 0; k < 2; k++) s.blade(p, unit(add(scale(n, q), scale(s.way(), 0.7))), n, 0.022, 0.0016, SPINE, [0.62, 0.55, 0.42], 1, scale(n, q)); }
    if (depth < 2) for (let i = 0; i < (depth === 0 ? 3 : s.random() < 0.6 ? 2 : 1); i++) { const a = s.span(-0.85, 0.85), top = add(c, add(scale(side, Math.sin(a) * wide * 0.46), scale(dir, Math.cos(a) * size * 0.48))); pad(top, unit(add(add(scale(dir, Math.cos(a) * 0.8), scale(side, Math.sin(a) * 1.1)), [0, 0.35, 0])), unit(add(n, scale(s.way(), 0.7))), size * s.span(0.78, 0.95), depth + 1); }
    else for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.5, top = add(c, add(scale(side, Math.sin(a) * wide * 0.46), scale(dir, Math.cos(a) * size * 0.49))), f = unit(add(dir, scale(side, Math.sin(a)))); s.ball(add(top, scale(f, 0.012)), [0.012, 0.02, 0.012], [0.28, 0.09, 0.1], { axis: f, sides: 5, rings: 3 }); if (s.random() < 0.6) bell(s, add(top, scale(f, 0.026)), f, 0.032, 8, WHITE, 1, 0.55); }
  };
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + s.span(-0.4, 0.4); pad([Math.cos(a) * 0.1, -0.03, Math.sin(a) * 0.1], unit([Math.cos(a) * 0.24, 1, Math.sin(a) * 0.24]), [Math.sin(a + 0.4), 0, Math.cos(a + 0.4)], s.span(0.34, 0.4), 0); }
}
