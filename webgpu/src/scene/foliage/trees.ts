import { add, cross, dot, length, lerp, scale, subtract, unit, type Vec3 } from '../geometry/MeshBuilder';
import { PlaneNoise } from '../noise';
import { HUB, leafShare, RIB, type Picture } from './detail';
import { BLOOM, FIXED, LEAF, SKIN, type Bark } from './meshlets';
import { tinted, type Look, type Rgb, type Sprout } from './sprout';

const TAU = 2 * Math.PI, GOLDEN = 2.399963;
/** A rounded mass of leaves at the end of a branch. */
export interface Clump { at: Vec3; radius: Vec3 }

export interface Leafage {
  /** Leaves on the whole plant, before `rich`. */ leaves: number; length: number; width: number; look: Look; perSprig: number;
  /** How far sprigs turn toward the sky; negative ones hang. */ lift: number;
  /** Middle of the crown, which its outer surface faces away from. */ heart(p: Vec3): Vec3;
  /** Color factors of the deepest and the freshest leaves. */ deep: Rgb; fresh: Rgb;
  /** Color of the sprigs' own twigs; none are drawn without it. */ twig?: Rgb;
  /** Darkest light inside a clump. */ dark?: number;
}

/**
 * Covers clumps with sprigs of leaves. Most sit in the outer shell of their clump and face the sky; a few large dark ones inside keep
 * daylight from showing through the middle.
 */
export function leaves(s: Sprout, clumps: readonly Clump[], o: Leafage): void {
  const areas = clumps.map(({ radius: [a, b, c] }) => (a * b * c) ** (2 / 3)), total = areas.reduce((sum, v) => sum + v, 0), full = o.leaves * s.rich, size = s.rich ** -0.42, dark = o.dark ?? 0.34;
  clumps.forEach(({ at, radius }, c) => {
    const n = Math.max(2, Math.round(full / o.perSprig * areas[c]! / total)), clumpTone = s.span(0.88, 1.12), warm = s.span(-0.05, 0.05), phase = s.random() * TAU, outer = unit(subtract(at, o.heart(at)));
    for (let i = 0; i < n; i++) {
      // Sprigs are spread evenly over the clump, thinner on the side that faces the trunk.
      const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = phase + i * GOLDEN, ball = unit(s.jitter([r * Math.cos(a), y, r * Math.sin(a)], 0.35)), inner = Math.max(0, -dot(ball, outer) - 0.2);
      if (s.random() < inner * 0.9) continue;
      const depth = 1 - 0.42 * s.random() ** 1.7, root: Vec3 = [at[0] + ball[0] * radius[0] * depth, at[1] + ball[1] * radius[1] * depth, at[2] + ball[2] * radius[2] * depth];
      const heading = unit(add(ball, [s.span(-0.4, 0.4), o.lift + s.span(-0.2, 0.3), s.span(-0.4, 0.4)])), side = unit(cross(heading, Math.abs(heading[1]) > 0.92 ? [1, 0, 0] : [0, 1, 0])), over = cross(side, heading);
      const canopy = unit(add(scale(unit(subtract(root, o.heart(root))), 0.8), add(scale(ball, 0.7), [0, 0.25, 0]))), lit = Math.min(1, dark + (1 - dark) * ((depth - 0.58) / 0.42) ** 1.3 * (0.74 + 0.26 * ball[1])), tone = clumpTone * s.span(0.85, 1.15), twist = s.random() * TAU, reach = o.length * size * o.perSprig * 0.26;
      if (o.twig) s.blade(subtract(root, scale(heading, reach * 0.4)), heading, side, reach * 1.5, 0.007 + reach * 0.012, TWIG, o.twig, lit * 0.8, canopy);
      for (let k = 0; k < o.perSprig; k++) {
        const t = (k + 0.5) / o.perSprig, b = twist + k * GOLDEN, out = add(scale(side, Math.cos(b)), scale(over, Math.sin(b))), from = add(root, scale(heading, t * reach)), dir = unit(add(scale(out, 1 - t * 0.6), scale(heading, 0.55 + t * 0.7)));
        const up = unit(add(add(scale(canopy, 0.55), [0, 0.75, 0]), scale(s.way(), 0.55))), mix = Math.min(1, lit * 0.75 + t * 0.35 * s.random()), color = tinted(lerp(o.deep, o.fresh, mix), tone * s.span(0.9, 1.1));
        s.blade(from, dir, up, o.length * size * s.span(0.72, 1.22), o.width * size * s.span(0.85, 1.15), o.look, [color[0] + warm, color[1], color[2] - warm * 0.5], lit, canopy);
      }
    }
    // Leaves in the dark middle of the clump, larger than the rest because only their shade shows.
    const inside = Math.max(3, Math.round(n * o.perSprig * 0.07)), big = Math.min(Math.min(...radius) * 0.62, Math.max(o.length, o.width * 2.4) * size * 1.35);
    for (let i = 0; i < inside; i++) {
      const d = scale(s.way(), 0.52 * Math.cbrt(s.random())), p = add(at, [d[0] * radius[0], d[1] * radius[1], d[2] * radius[2]]), facing = unit(add(outer, scale(s.way(), 0.9)));
      s.blade(p, unit(cross(facing, s.way())), facing, big * s.span(0.8, 1.15), big * 0.62, SHADE, tinted(o.deep, s.span(0.6, 0.85)), dark * s.span(0.55, 0.95), unit(add(outer, [0, 0.3, 0])));
    }
  });
}
export const TWIG: Look = { shape: 'spine', role: FIXED, lean: 0.4, gloss: 0.1, through: 0, sway: [0.012, 0.022], root: 1 };
const SHADE: Look = { shape: 'kite', role: LEAF, lean: 0.8, gloss: 0, through: 0.12, sway: [0.01, 0.02], root: 1, bend: 0.3, fold: 0.25, mass: true };

export interface Twigs {
  /** What each shows, and how long one of its leaves is in metres. */ picture: Exclude<Picture, 'tuft'>; leaf: number;
  /** Twigs on the whole tree, before `rich`. */ count: number;
  /** Color factors of the deepest and the freshest ones. */ deep: Rgb; fresh: Rgb; gloss?: number;
  /** How far they turn toward the sky; negative ones hang. */ lift: number;
  /** Middle of the crown, which its outer surface faces away from. */ heart(p: Vec3): Vec3;
  /** Metres the wind moves their tips. */ sway?: number; /** Light in the middle of the crown. */ dark?: number;
  /** How far they stand out from their clump or stay behind its surface, against the usual. */ loose?: number;
  /** They hang down from the surface of their clump instead of ending there. */ hangs?: boolean;
}
/** One card whose foot is at `at`. */
export function spray(s: Sprout, at: Vec3, heading: Vec3, up: Vec3, size: number, look: Look, tint: Rgb, lit: number, canopy: Vec3): void {
  const d = unit(heading);
  s.blade(add(at, scale(d, size)), scale(d, -1), up, size, size, look, tint, lit, canopy);
}
const looks = new Map<string, readonly [Look, Look]>();
/** Two ways a card may be folded, up and down, so that some of it can be seen from every side. */
export const cardOf = ({ picture, gloss = 0.35 }: Pick<Twigs, 'picture' | 'gloss'>, sway: number): readonly [Look, Look] => {
  // The needles of a conifer make one dense fur, in which no single twig stands out.
  const key = `${picture}/${gloss}/${sway}`, known = looks.get(key), fur = picture === 'plume' || picture === 'brush', look: Look = { shape: 'card', picture, bend: 0.4, fold: fur ? 0.2 : 0.3, lean: fur ? 0.78 : 0.74, gloss, sway: [sway, sway * 0.4], root: 1.35, base: [1.08, 1.06, 1], mass: true };
  if (known) return known;
  const pair = [look, { ...look, fold: fur ? -0.2 : -0.26 }] as const;
  looks.set(key, pair);
  return pair;
};

/**
 * Covers clumps with twigs that carry many small leaves each. Most end near the surface of their clump, bright at the tip; toward the middle
 * of the crown they are fewer and darker, so one looks into it and not at a shell.
 */
export function twigs(s: Sprout, clumps: readonly Clump[], o: Twigs): void {
  const areas = clumps.map(({ radius: [a, b, c] }) => (a * b * c) ** (2 / 3)), total = areas.reduce((sum, v) => sum + v, 0), dark = o.dark ?? 0.42, look = cardOf(o, o.sway ?? 0.036), usual = o.leaf / leafShare(o.picture) * s.rich ** -0.42 / s.big, count = o.count * s.rich * s.big ** 1.7;
  const depth = (p: Vec3): number => length(subtract(p, o.heart(p))), rim = Math.max(...clumps.map(({ at, radius }) => depth(at) + radius[0] * 0.8));
  clumps.forEach(({ at, radius }, c) => {
    const n = Math.max(3, Math.round(count * areas[c]! / total)), clumpTone = s.span(0.88, 1.12), warm = s.span(-0.05, 0.05), phase = s.random() * TAU, outer = unit(subtract(at, o.heart(at)));
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = phase + i * GOLDEN, ball = unit(s.jitter([r * Math.cos(a), y, r * Math.sin(a)], 0.4)), inner = Math.max(0, -dot(ball, outer) - 0.1);
      if (s.random() < inner * 0.8) continue;
      const out = 1.06 + (o.loose ?? 0) * 0.55 * s.random() ** 2 - 0.56 * s.random() ** 1.5, tip: Vec3 = [at[0] + ball[0] * radius[0] * out, at[1] + ball[1] * radius[1] * out, at[2] + ball[2] * radius[2] * out], canopy = unit(add(scale(unit(subtract(tip, o.heart(tip))), 0.8), add(scale(ball, 0.7), [0, 0.25, 0])));
      const heading = unit(add(ball, [s.span(-0.45, 0.45), o.lift + s.span(-0.25, 0.3), s.span(-0.45, 0.45)])), up = unit(add(add(scale(canopy, 0.6), [0, 0.5, 0]), scale(s.way(), 0.85))), open = Math.min(1, Math.max(0, (depth(tip) / rim - 0.3) / 0.6));
      const lit = (dark + (1 - dark) * open ** 0.8 * Math.max(0, (out - 0.4) / 0.66)) * (0.8 + 0.2 * ball[1]), size = usual * s.span(0.82, 1.18), color = tinted(lerp(o.deep, o.fresh, Math.min(1, lit * 0.8 + 0.3 * s.random())), clumpTone * s.span(0.88, 1.12));
      s.blade(o.hangs ? add(tip, scale(heading, size * 0.94)) : tip, scale(heading, -1), up, size, size, look[s.random() < 0.5 ? 0 : 1], [color[0] + warm, color[1], color[2] - warm * 0.5], Math.min(1, lit) * 0.74, canopy);
    }
  });
}

/** A smooth curve through the points of a branch, with one more between each two of them. It sets out as if it came `from` a point. */
export function curved(points: readonly Vec3[], widths: readonly number[], from?: Vec3): { path: Vec3[]; radii: number[] } {
  const path: Vec3[] = [points[0]!], radii = [widths[0]!];
  for (let i = 0; i + 1 < points.length; i++) {
    const a = points[i]!, b = points[i + 1]!, before = points[i - 1] ?? from ?? subtract(scale(a, 2), b), after = points[i + 2] ?? subtract(scale(b, 2), a);
    path.push(scale(subtract(scale(add(a, b), 9), add(before, after)), 1 / 16), b); radii.push((widths[i]! + widths[i + 1]!) / 2, widths[i + 1]!);
  }
  return { path, radii };
}

interface Node { p: Vec3; parent: number; load: number; first: number }
/**
 * Branches that reach every clump. Each grows from the part of the tree nearest to it and curves upward on the way; a branch is as thick as
 * what it carries, so trunk, limbs and twigs taper as they do in nature.
 */
export function branches(s: Sprout, trunk: readonly Vec3[], clumps: readonly Clump[], { radius, color, bark, sides = 9, droop = 0, flare = 1.5, sway = 0.012, gnarl = 1, crooked = 0.07 }: { radius: number; color: Rgb; bark: Bark; sides?: number; droop?: number; flare?: number; sway?: number; gnarl?: number; /** How far a branch strays from its curve at each step. */ crooked?: number }): void {
  const nodes: Node[] = trunk.map((p, i) => ({ p, parent: i - 1, load: 0, first: 0 })), chains: number[][] = [trunk.map((_, i) => i)], top = trunk.length - 1;
  const order = clumps.map((_, i) => i).sort((a, b) => length(subtract(clumps[a]!.at, trunk[top]!)) - length(subtract(clumps[b]!.at, trunk[top]!)));
  for (const c of order) {
    const { at, radius: r } = clumps[c]!, goal: Vec3 = add(at, [0, -r[1] * 0.25, 0]);
    let best = top, cost = Infinity;
    nodes.forEach((n, i) => {
      if (i < Math.min(2, top)) return;
      const to = subtract(goal, n.p), d = length(to), rise = to[1] / (d || 1), v = d * (1 + 1.6 * Math.max(0, 0.18 - rise)) + (i <= top ? 0 : 0.12);
      if (v < cost) { cost = v; best = i; }
    });
    const from = nodes[best]!, back = nodes[Math.max(0, from.parent)]!, to = subtract(goal, from.p), d = length(to), n = Math.max(2, Math.ceil(d / 0.5)), lead = best === 0 ? [0, 1, 0] as const : unit(subtract(from.p, back.p));
    const bend = add(from.p, add(scale(to, 0.42), add(scale(lead, d * 0.16), [0, d * (0.12 - droop), 0]))), chain = [best];
    for (let i = 1; i <= n; i++) {
      const t = i / n, p = add(add(scale(from.p, (1 - t) ** 2), scale(bend, 2 * t * (1 - t))), scale(goal, t * t));
      nodes.push({ p: i < n ? s.jitter(p, crooked * d / n) : p, parent: chain[chain.length - 1]!, load: 0, first: best });
      chain.push(nodes.length - 1);
    }
    nodes[nodes.length - 1]!.load = Math.max(0.2, (r[0] * r[1] * r[2]) ** (2 / 3));
    chains.push(chain);
  }
  for (let i = nodes.length - 1; i > 0; i--) nodes[nodes[i]!.parent]!.load += nodes[i]!.load;
  const whole = nodes[0]!.load, thick = (i: number): number => Math.max(0.008, radius * (nodes[i]!.load / whole) ** 0.52);
  const forks = new Set(chains.slice(1).map((chain) => chain[0]!));
  chains.forEach((chain, c) => {
    const radii = chain.map((i, k) => (c === 0 ? thick(i) * (k === 0 ? flare * 1.25 : k === 1 ? flare : 1) : k === 0 ? Math.min(thick(chain[1]!) * 1.12, thick(i) * 0.9) : k === chain.length - 1 && !forks.has(i) ? thick(i) * 0.55 : thick(i)));
    const points = chain.map((i) => nodes[i]!.p), first = nodes[chain[0]!]!, end = chain[chain.length - 1]!, tip = points[points.length - 1]!;
    // A branch comes out of the wood it grows on, and one that others leave at its tip ends in a knuckle between them.
    const back = c > 0 && first.parent >= 0 ? nodes[first.parent]!.p : undefined, far = back ? length(subtract(back, first.p)) : 0;
    if (back && far > 1e-3) points[0] = lerp(first.p, back, Math.min(0.5, thick(chain[0]!) / far));
    const { path, radii: thin } = curved(points, radii, back);
    if (forks.has(end)) { const on = unit(subtract(tip, path[path.length - 2]!)), r = thick(end); path.push(add(tip, scale(on, r * 0.6)), add(tip, scale(on, r * 0.95))); thin.push(r * 0.78, r * 0.05); }
    s.limb(path, thin, tinted(color, s.span(0.9, 1.1)), { sides: c === 0 ? sides : Math.max(4, Math.min(sides, Math.round(4 + radii[0]! * 40))), bark, gnarl, curved: true, sway: c === 0 ? 0.002 : sway });
  });
}

/** Clump centers spread over a crown: each is the candidate farthest from those already there. */
export function crown(s: Sprout, count: number, size: Vec3, place: (t: number, a: number, depth: number) => Vec3): Clump[] {
  const out: Clump[] = [];
  for (let i = 0; i < count; i++) {
    let best: Vec3 = [0, 0, 0], far = -1;
    for (let k = 0; k < 14; k++) {
      const p = place(s.random(), s.random() * TAU, i < count * 0.8 ? s.span(0.72, 1) : s.span(0.1, 0.6)), d = out.reduce((near, q) => Math.min(near, Math.hypot(p[0] - q.at[0], (p[1] - q.at[1]) * 1.25, p[2] - q.at[2])), 9);
      if (d > far) { far = d; best = p; }
    }
    const k = s.span(0.78, 1.22);
    out.push({ at: best, radius: scale(size, k) });
  }
  return out;
}

interface Broadleaf {
  height: number; spread: number; /** Height of the lowest leaves. */ clear: number; /** Share of the height the trunk reaches as one stem. */ leader: number; trunk: number;
  clumps: number; clump: Vec3; /** Half width of the crown at a height, 0 at its base to 1 at its top. */ profile(t: number): number;
  bark: { color: Rgb; kind: Bark }; lean?: number; droop?: number; foliage: Omit<Twigs, 'heart'>;
}
function broadleaf(s: Sprout, o: Broadleaf): void {
  const lump = new PlaneNoise(Math.floor(s.random() * 1e6)), [rx, ry] = o.clump, low = o.clear + ry * 0.7, high = o.height - ry * 0.85, reach = o.spread / 2 - rx * 0.75, lean = s.random() * TAU, tip = o.height * o.leader, off = (o.lean ?? 0.05) * o.height;
  const stem = (y: number): Vec3 => { const t = Math.max(0, y / o.height); return [Math.cos(lean) * off * t * t + (lump.value(y * 0.9, 3) - 0.5) * 0.16 * Math.min(1, y), y, Math.sin(lean) * off * t * t + (lump.value(y * 0.9, 9) - 0.5) * 0.16 * Math.min(1, y)]; };
  const steps = Math.max(4, Math.round(tip / 0.6)), trunk: Vec3[] = [[0, -0.25, 0], ...Array.from({ length: steps }, (_, i) => stem(0.12 + (tip - 0.12) * (i / (steps - 1)) ** 1.15))];
  const clumps = crown(s, o.clumps, o.clump, (t, a, depth) => { const y = low + (high - low) * t, c = stem(y), r = reach * o.profile(t) * depth * (0.78 + 0.44 * lump.fbm(Math.cos(a) * 1.4 + 5, Math.sin(a) * 1.4 + t * 2.2, 2)); return [c[0] + Math.cos(a) * r, y, c[2] + Math.sin(a) * r]; });
  branches(s, trunk, clumps, { radius: o.trunk, color: o.bark.color, bark: o.bark.kind, ...(o.droop === undefined ? {} : { droop: o.droop }) });
  const middle = low + (high - low) * 0.36;
  twigs(s, clumps, { ...o.foliage, heart: (p) => { const c = stem(Math.min(p[1], middle)); return [c[0], Math.min(middle, p[1] - 0.05), c[2]]; } });
}

const dome = (t: number): number => Math.sqrt(Math.max(0.05, 1 - Math.abs(t * 1.5 - 0.52) ** 2.2)), egg = (t: number): number => Math.max(0.12, Math.sin(Math.PI * Math.min(1, 0.13 + t * 0.87)) ** 0.72);
export const GRAY: Rgb = [0.165, 0.14, 0.115], BROWN: Rgb = [0.12, 0.088, 0.062];

/** The twigs of a tree in winter, drawn in the color of its bark. They hide little, so there are many. */
const BARE = { picture: 'bare', leaf: 0.0134, lift: 0.35, deep: [0.72, 0.7, 0.68], fresh: [1.06, 1.02, 0.98], gloss: 0.1, dark: 0.7, sway: 0.02 } as const;

const OAK: Broadleaf = {
  height: 9, spread: 8, clear: 2.1, leader: 0.52, trunk: 0.27, clumps: 58, clump: [1.12, 0.8, 1.12], profile: dome, bark: { color: GRAY, kind: 'fissured' },
  foliage: { count: 2800, picture: 'lobed', leaf: 0.0814, lift: 0.3, deep: [0.5, 0.56, 0.45], fresh: [1, 1, 0.92] },
}, LINDEN: Broadleaf = {
  height: 8, spread: 5.4, clear: 1.9, leader: 0.8, trunk: 0.17, clumps: 52, clump: [0.86, 0.7, 0.86], profile: egg, bark: { color: GRAY, kind: 'fissured' },
  foliage: { count: 2000, picture: 'heart', leaf: 0.0661, lift: 0.15, deep: [0.5, 0.57, 0.45], fresh: [1, 1, 0.92] },
};
export const oak = (s: Sprout): void => broadleaf(s, OAK);
/** An oak of three hundred years in a wood: a bare stem as high as a house, and a wide crown over it. */
export const oldOak = (s: Sprout): void => broadleaf(s, { ...OAK, height: 13, spread: 12.5, clear: 6, leader: 0.6, trunk: 0.5, clumps: 60, clump: [1.6, 1.12, 1.6], foliage: { ...OAK.foliage, count: 3600, leaf: 0.092 } });
/** The leafy end of an oak's limb, which grows toward its own +X. */
export function oakBough(s: Sprout): void {
  const stem: Vec3[] = [[-0.3, -0.03, 0], [0, 0, 0], [0.5, 0.08, 0.07], [1.05, 0.24, -0.04], [1.6, 0.36, 0.05]], clumps: Clump[] = [];
  for (let i = 0; i < 13; i++) { const t = (i + 0.5) / 13, a = i * GOLDEN, r = 0.75 * Math.sin(Math.PI * (0.2 + t * 0.62)); clumps.push({ at: [0.35 + t * 1.65, 0.1 + 0.28 * t + Math.sin(a) * r * 0.55, Math.cos(a) * r], radius: scale([0.5, 0.34, 0.5], s.span(0.8, 1.2)) }); }
  branches(s, stem, clumps, { radius: 0.055, color: GRAY, bark: 'fissured', sides: 7, flare: 1 });
  twigs(s, clumps, { ...OAK.foliage, count: 330, heart: (p) => [p[0] * 0.7, p[1] - 0.35, p[2] * 0.4] });
}
export const linden = (s: Sprout): void => broadleaf(s, LINDEN);
export const bareOak = (s: Sprout): void => broadleaf(s, { ...OAK, foliage: { ...BARE, count: 2300 } });
export const bareLinden = (s: Sprout): void => broadleaf(s, { ...LINDEN, foliage: { ...BARE, leaf: 0.0116, count: 1900 } });
/** A small ornamental tree in flat tiers: Japanese maple, dogwood. */
export function maple(s: Sprout): void {
  const stems = 3, bark = { radius: 0.075, color: [0.13, 0.1, 0.075] as Rgb, bark: 'plain' as const, sides: 7, flare: 1.35 }, all: Clump[] = [], PLATES = 15;
  for (let i = 0; i < stems; i++) {
    const a = i / stems * TAU + s.span(-0.3, 0.3), foot: Vec3 = [Math.cos(a) * 0.09, -0.2, Math.sin(a) * 0.09], out = s.span(0.35, 0.6), stem: Vec3[] = [foot, ...[0.15, 0.7, 1.3, 1.9].map((y): Vec3 => [Math.cos(a) * (0.09 + out * (y / 1.9) ** 1.4), y, Math.sin(a) * (0.09 + out * (y / 1.9) ** 1.4)])], mine: Clump[] = [];
    // Flat plates of leaves overlap from the lowest, wide ones to the top.
    for (let k = 0; k < PLATES; k++) { const t = (k + 0.5) / PLATES, b = a + (k * 0.6180339887 % 1 - 0.5) * 3.4, r = (0.25 + 1.5 * Math.sqrt(1 - t * t * 0.86)) * s.span(0.5, 1.02); mine.push({ at: [Math.cos(b) * r + Math.cos(a) * 0.15, 1.45 + 2.75 * t - r * 0.14 + s.span(-0.1, 0.1), Math.sin(b) * r + Math.sin(a) * 0.15], radius: scale([0.66, 0.34, 0.66], s.span(0.85, 1.2)) }); }
    branches(s, stem, mine, bark);
    all.push(...mine);
  }
  twigs(s, all, { count: 2000, picture: 'palmate', leaf: 0.0562, lift: 0.1, heart: (p) => [p[0] * 0.55, p[1] - 0.7, p[2] * 0.55], deep: [0.56, 0.54, 0.5], fresh: [1.04, 1, 0.95] });
}
export const birch = (s: Sprout): void => birches(s, { count: 2300, picture: 'heart', leaf: 0.0467, lift: -0.75, deep: [0.54, 0.58, 0.45], fresh: [1.02, 1, 0.92], sway: 0.055 });
export const bareBirch = (s: Sprout): void => birches(s, { ...BARE, count: 2100, leaf: 0.0106, lift: -0.75, sway: 0.045 });
function birches(s: Sprout, foliage: Omit<Twigs, 'heart'>): void {
  // Two or three white stems from one root, with fine hanging twigs.
  const stems = s.random() < 0.5 ? 2 : 3, all: Clump[] = [];
  for (let i = 0; i < stems; i++) {
    const a = i / stems * TAU + s.span(-0.4, 0.4), h = 7.4 - i * 0.9, out = s.span(0.3, 0.55), at = (y: number): Vec3 => [Math.cos(a) * (0.08 + out * (y / h) ** 1.3 + Math.sin(y * 1.1 + i) * 0.05), y, Math.sin(a) * (0.08 + out * (y / h) ** 1.3 + Math.cos(y * 1.3 + i) * 0.05)];
    const stem: Vec3[] = [[Math.cos(a) * 0.06, -0.2, Math.sin(a) * 0.06], ...Array.from({ length: 11 }, (_, k) => at(0.1 + (h - 0.1) * k / 10))], mine: Clump[] = [];
    for (let k = 0; k < 22; k++) { const t = (k + 0.5) / 22, y = 2 + (h - 1.75) * t, b = k * GOLDEN + a, r = (0.3 + 1.25 * Math.sin(Math.PI * (0.18 + t * 0.78))) * s.span(0.35, 1) * 0.8, c = at(Math.min(y, h)); mine.push({ at: [c[0] + Math.cos(b) * r, y - 0.18, c[2] + Math.sin(b) * r], radius: scale([0.52, 0.72, 0.52], s.span(0.75, 1.2)) }); }
    branches(s, stem, mine, { radius: 0.085, color: [0.62, 0.6, 0.55], bark: 'banded', sides: 8, droop: -0.05, flare: 1.4, sway: 0.03 });
    // With age the bark at the foot turns dark and rough.
    const foot = [-0.2, 0.06, 0.22, 0.4, 0.62], rough = [0.165, 0.138, 0.122, 0.106, 0.07];
    s.limb(foot.map((y) => at(Math.max(y, 0.02))).map((p, k): Vec3 => [p[0], foot[k]!, p[2]]), rough, [0.13, 0.115, 0.1], { sides: 9, bark: 'fissured', gnarl: 1.8 });
    all.push(...mine);
  }
  twigs(s, all, { ...foliage, heart: (p) => [p[0] * 0.25, p[1] - 0.25, p[2] * 0.25] });
}
interface Weeping {
  color: Rgb; bark: Bark; crown: Omit<Twigs, 'heart' | 'sway'>;
  /** How many boughs its strands hang from, how wide each cascade is against the usual, and metres above the ground where the lowest end, with how much that varies. */ boughs: number; wide: number; foot: readonly [number, number];
  /** What its curtains are made of. */ hung: Pick<Twigs, 'picture' | 'leaf' | 'deep' | 'fresh'>; strands: number;
  /** Leafy twigs that come out along so many of the pieces of a strand. */ young?: { share: number; size: number; look: Look; deep: Rgb; fresh: Rgb };
}
/** A tree whose twigs hang. */
function weeping(s: Sprout, { color, bark, crown: over, boughs: many, wide: broad, foot: [lowest, varied], hung, strands: count, young }: Weeping): void {
  const fork: Vec3 = [0.1, 2, 0.05], trunk: Vec3[] = [[0, -0.25, 0], [0.02, 0.15, 0], [0.08, 0.8, 0.04], [0.05, 1.4, 0.02], fork, [0.16, 2.9, 0], [0.1, 3.9, 0.06]];
  const tops = crown(s, 26, [0.75, 0.5, 0.75], (t, a, depth) => { const r = 2.75 * Math.sqrt(1 - (t * 0.93) ** 2) * depth; return [Math.cos(a) * r + 0.1, 4.6 + t * 2.3 - r * 0.12, Math.sin(a) * r]; });
  branches(s, trunk, tops, { radius: 0.3, color, bark, sides: 10 });
  twigs(s, tops, { ...over, heart: () => [0.1, 4, 0], sway: 0.07 });
  // Curtains of strands hang from the boughs almost to the ground, longest at the rim of the crown: each a cascade of its own, bright outside, with a dark gap to the next.
  const strands = s.many(count), size = hung.leaf / leafShare(hung.picture) * s.rich ** -0.42, boughs = Array.from({ length: many }, (_, i) => { const k = Math.sqrt((i + 0.5) / many), a = i * GOLDEN + s.span(-0.2, 0.2); return { k, out: [Math.cos(a), 0, Math.sin(a)] as Vec3, r: 0.35 + 2.66 * k * s.span(0.9, 1.05), wide: (0.4 + 0.22 * k) * broad, top: 6.6 - 1.5 * k * k + s.span(-0.3, 0.2), foot: lowest + (1 - k) * 2.4 + s.span(-0.15, varied), tone: s.span(0.86, 1.14) }; });
  for (let i = 0; i < strands; i++) {
    const { k, out, r, wide, top, foot: low, tone: own } = boughs[i % boughs.length]!, a = i * GOLDEN, q = Math.sqrt(s.random()), off: Vec3 = [Math.cos(a) * q, 0, Math.sin(a) * q], ahead = off[0] * out[0] + off[2] * out[2], round = unit(add(out, scale(off, 1.5))), swing = s.span(0.12, 0.38);
    const y0 = top - 0.35 * q * q + s.span(-0.1, 0.1), foot = low + 0.5 * q * q + s.span(-0.15, 0.4), tone = own * s.span(0.92, 1.08), n = Math.max(1, Math.round((y0 - foot) / (size * 0.78))), lit = 0.34 + 0.66 * (0.3 * k + 0.7 * (0.5 + 0.5 * ahead)) * s.span(0.8, 1), x = 0.1 + out[0] * r + off[0] * wide, z = out[2] * r + off[2] * wide;
    const at = (t: number): Vec3 => { const go = swing * (1 - (1 - t) ** 3) - 0.1 * t; return [x + round[0] * go, y0 + 0.22 * Math.sin(Math.min(1, t * 6) * Math.PI) * (1 - t) - (y0 - foot) * t, z + round[2] * go]; };
    for (let q = 0; q < n; q++) {
      const t = (q + 1) / n, up = subtract(at(t - 1 / n), at(t)), facing = unit(add(round, [s.span(-0.9, 0.9), 0, s.span(-0.9, 0.9)])), move = 0.05 + 0.1 * t, look: Look = { shape: 'card', picture: hung.picture, bend: 0.1, fold: 0.35, lean: 0.5, sway: [move, move * 0.8], root: 1.1, mass: true };
      s.blade(at(t), up, facing, size * s.span(0.95, 1.1), size * s.span(0.8, 1.05), look, tinted(lerp(hung.deep, hung.fresh, s.random()), tone), lit * s.span(0.75, 0.95), unit(add(round, [0, 0.35, 0])));
      if (!young || t > 0.66 || s.random() > young.share) continue;
      const long = young.size * s.rich ** -0.42 * s.span(0.85, 1.2), side = unit(add(facing, scale(s.way(), 0.8)));
      s.blade(add(at(t - s.random() / n), add(scale(side, long * 0.6), [0, -long * 0.75, 0])), unit(add(scale(side, -0.6), [0, 0.75, 0])), unit(add(side, [0, 0.7, 0])), long, long, young.look, tinted(lerp(young.deep, young.fresh, s.random()), tone), Math.min(1, lit * 1.1), unit(add(round, [0, 0.35, 0])));
    }
  }
}
export function willow(s: Sprout): void {
  weeping(s, { color: GRAY, bark: 'fissured', crown: { count: 900, picture: 'strand', leaf: 0.12, lift: -0.35, deep: [0.62, 0.68, 0.5], fresh: [1.12, 1.1, 1] }, boughs: 19, wide: 1, foot: [0.65, 0.95], hung: { picture: 'strand', leaf: 0.1, deep: [0.75, 0.8, 0.6], fresh: [1.14, 1.12, 1] }, strands: 250 });
}
const CHERRY_BARK: Rgb = [0.115, 0.075, 0.062];
/** Blossoms hang in garlands from every twig, and fresh leaves come out between them. */
export function weepingCherry(s: Sprout): void {
  const look = cardOf({ picture: 'oval' }, 0.08)[0];
  weeping(s, { color: [0.135, 0.104, 0.088], bark: 'fissured', crown: { count: 560, picture: 'garland', leaf: 0.042, lift: -1.6, hangs: true, deep: [0.66, 0.5, 0.7], fresh: [1.06, 1, 1.03], dark: 0.36 }, boughs: 27, wide: 0.62, foot: [1.25, 1.9], hung: { picture: 'garland', leaf: 0.042, deep: [0.74, 0.6, 0.8], fresh: [1.1, 1.06, 1.06] }, strands: 190, young: { share: 0.55, size: 0.3, look, deep: [0.72, 0.78, 0.5], fresh: [1.2, 1.12, 0.84] } });
}
export function cherry(s: Sprout): void {
  const angle = s.random() * TAU, vase = (t: number): number => 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.85));
  const trunk: Vec3[] = [[0, -0.2, 0], [0.01, 0.12, 0], [Math.cos(angle) * 0.05, 0.6, Math.sin(angle) * 0.05], [0.03, 1.15, 0.02]], clumps = crown(s, 54, [0.48, 0.34, 0.48], (t, a, depth) => { const r = 2.05 * vase(t) * depth; return [Math.cos(a) * r, 2.1 + t * 2.55 - r * 0.05, Math.sin(a) * r]; });
  branches(s, trunk, clumps, { radius: 0.13, color: CHERRY_BARK, bark: 'fissured', sides: 9 });
  twigs(s, clumps, { count: 2300, picture: 'blossom', leaf: 0.053, lift: 0.35, heart: () => [0, 2.3, 0], deep: [0.62, 0.4, 0.5], fresh: [1.08, 1, 1.03], dark: 0.32 });
  // Young leaves come out among the flowers.
  twigs(s, clumps.filter((_, i) => i % 3 === 0), { count: 300, picture: 'oval', leaf: 0.0496, lift: 0.3, heart: () => [0, 2.3, 0], deep: [0.6, 0.62, 0.46], fresh: [1.15, 1.06, 0.8], dark: 0.4 });
}
export function orchard(s: Sprout, height: number, spread: number, clear: number, count: number, foliage: Omit<Twigs, 'heart'>, fruit: { count: number; radius: number; long: number }, bark: Rgb): void {
  const lump = new PlaneNoise(Math.floor(s.random() * 1e6)), trunk: Vec3[] = [[0, -0.2, 0], [0, 0.1, 0], [s.span(-0.05, 0.05), clear * 0.55, s.span(-0.05, 0.05)], [s.span(-0.06, 0.06), clear, s.span(-0.06, 0.06)]], mid = (clear + height) / 2, tall = (height - clear) / 2, size = spread * 0.17;
  const clumps = crown(s, count, [size, size * 0.85, size], (t, a, depth) => { const y = t * 2 - 1, r = (spread / 2 - size * 0.7) * Math.sqrt(Math.max(0.03, 1 - y * y * 0.96)) * depth * (0.82 + 0.36 * lump.fbm(Math.cos(a) * 1.6 + 4, Math.sin(a) * 1.6 + t, 2)); return [Math.cos(a) * r, mid + y * (tall - size * 0.6), Math.sin(a) * r]; });
  branches(s, trunk, clumps, { radius: spread * 0.024, color: bark, bark: 'plain', sides: 8 });
  twigs(s, clumps, { ...foliage, heart: () => [0, mid - tall * 0.25, 0] });
  for (let i = 0; i < fruit.count; i++) {
    const { at, radius } = clumps[Math.floor(s.random() * clumps.length)]!, d = unit(add(unit([at[0], (at[1] - mid) * 0.5, at[2]]), scale(s.way(), 0.8))), r = fruit.radius * s.span(0.85, 1.12), p = add(at, [d[0] * radius[0] * 0.84, d[1] * radius[1] * 0.75 - 0.06, d[2] * radius[2] * 0.84]);
    s.ball(p, [r, r * fruit.long, r], tinted([1, 1, 1], s.span(0.82, 1.1)), { role: BLOOM, sides: 8, rings: 5, gloss: 0.75, sway: 0.03, axis: s.jitter([0, 1, 0], 0.4) });
  }
}
export const apple = (s: Sprout): void => orchard(s, 4, 3.8, 1.15, 34, { count: 1450, picture: 'oval', leaf: 0.056, lift: 0.25, deep: [0.52, 0.58, 0.45], fresh: [1, 1, 0.92] }, { count: 46, radius: 0.043, long: 0.92 }, GRAY);
export const bareApple = (s: Sprout): void => orchard(s, 4, 3.8, 1.15, 34, { ...BARE, count: 1200, leaf: 0.0098 }, { count: 0, radius: 0, long: 1 }, GRAY);
/** A shrub that has shed its leaves: many thin stems out of one root. */
export function bareShrub(s: Sprout): void {
  const clumps = crown(s, 16, [0.26, 0.24, 0.26], (t, a, depth) => { const r = 0.5 * Math.sqrt(1 - (t * 0.85) ** 2) * depth; return [Math.cos(a) * r, 0.45 + t * 0.68, Math.sin(a) * r]; });
  for (const [i, { at }] of clumps.entries()) { const a = i * GOLDEN, foot: Vec3 = [Math.cos(a) * 0.09, -0.05, Math.sin(a) * 0.09], { path, radii } = curved([foot, [at[0] * 0.45 + foot[0] * 0.5, at[1] * 0.5, at[2] * 0.45 + foot[2] * 0.5], at], [0.011, 0.008, 0.004]); s.limb(path, radii, tinted(GRAY, s.span(0.8, 1.15)), { sides: 5, bark: 'plain', curved: true, sway: 0.01 }); }
  twigs(s, clumps, { ...BARE, count: 210, leaf: 0.0094, heart: () => [0, 0.2, 0] });
}
export const citrus = (s: Sprout): void => orchard(s, 3, 2.4, 0.85, 26, { count: 920, picture: 'oval', leaf: 0.0598, lift: 0.2, deep: [0.54, 0.6, 0.48], fresh: [1.08, 1.06, 0.95], gloss: 0.85 }, { count: 42, radius: 0.045, long: 1.04 }, GRAY);

/** An old tree: a short lumpy trunk, a few crooked limbs that show between the leaves, and silvery sprays with sky in between. */
export function olive(s: Sprout): void {
  const a0 = s.random() * TAU, bark = { color: [0.19, 0.17, 0.145] as Rgb, bark: 'fissured' as const }, limbs = 5, all: Clump[] = [], fork: Vec3 = [s.span(-0.1, 0.1), s.span(0.8, 1.05), s.span(-0.1, 0.1)];
  s.limb([[0, -0.25, 0], [0.02, 0.02, 0.01], [0.06, 0.2, -0.03], [0.05, 0.4, 0.02], [0.0, 0.58, 0.04], lerp([0, 0.58, 0.04], fork, 0.6), fork, add(fork, [0, 0.12, 0])], [0.33, 0.27, 0.2, 0.17, 0.16, 0.165, 0.17, 0.1], bark.color, { sides: 14, bark: 'fissured', gnarl: 2.1 });
  for (let i = 0; i < limbs; i++) {
    const leader = i === 0, a = a0 + (i + s.span(-0.22, 0.22)) / (limbs - 1) * TAU, tall = leader ? 2.5 : s.span(1.15, 2), out = leader ? 0.25 : s.span(0.95, 1.4), swing = s.span(-0.6, 0.6), n = 7;
    // Limbs lean out, then turn up, with a kink here and there.
    const path = Array.from({ length: n }, (_, k): Vec3 => { const t = k / (n - 1), b = a + swing * t + (k > 0 && k < n - 1 ? s.span(-0.24, 0.24) : 0), r = 0.05 + out * t ** 0.8; return [fork[0] + Math.cos(b) * r, fork[1] - 0.06 + tall * t ** 1.3, fork[2] + Math.sin(b) * r]; }), tip = path[n - 1]!, mine: Clump[] = [], sprays = 13;
    for (let k = 0; k < sprays; k++) {
      // Sprays fill a cloud around the end of their limb, each in its own direction, with holes left between the clouds.
      const y = 1 - 2 * (k + 0.5) / sprays, r = Math.sqrt(1 - y * y), b = a + k * GOLDEN, reach = s.span(0.55, 1.12);
      mine.push({ at: [tip[0] + Math.cos(b) * r * reach, Math.max(1.65, tip[1] + 0.05 + y * reach * 0.78), tip[2] + Math.sin(b) * r * reach], radius: scale([0.4, 0.27, 0.4], s.span(0.6, 1.45)) });
    }
    branches(s, path, mine, { ...bark, radius: leader ? 0.075 : s.span(0.06, 0.085), sides: 9, flare: 1.1, gnarl: 1.7, crooked: 0.22, droop: 0.04 });
    all.push(...mine);
  }
  twigs(s, all, { count: 2500, picture: 'sprig', leaf: 0.058, lift: 0.05, heart: () => [fork[0], 2, fork[2]], deep: [0.62, 0.68, 0.56], fresh: [1.02, 1.03, 1.03], gloss: 0.4, dark: 0.5, loose: 1.1 });
}
export function cypress(s: Sprout): void {
  const lump = new PlaneNoise(Math.floor(s.random() * 1e6)), wide = (t: number): number => 0.78 * Math.sin(Math.PI * Math.min(1, 0.17 + t * 0.85)) ** 0.75 + 0.03, steps = [0, 0.04, 0.16, 0.32, 0.5, 0.68, 0.84, 0.95, 1], n = 76;
  s.limb([[0, -0.25, 0], [0, 0.35, 0], [0, 1, 0]], [0.2, 0.15, 0.12], BROWN, { sides: 8, bark: 'fissured' });
  s.limb(steps.map((t): Vec3 => [0, 0.42 + t * 8, 0]), steps.map((t, i) => (i === 0 || i === steps.length - 1 ? 0.03 : wide(t) * 0.62)), [0.42, 0.48, 0.42], { role: SKIN, skin: 'leafy', sides: 10, shade: 0.3, gloss: 0, bare: 1.25 });
  // Upright sprays, laid over each other like feathers; the plume has no visible branches.
  twigs(s, Array.from({ length: n }, (_, i): Clump => { const t = (i + 0.5) / n, a = i * GOLDEN, r = Math.max(0, wide(t) * (0.62 + 0.42 * lump.fbm(Math.cos(a) * 1.8 + 3, Math.sin(a) * 1.8 + t * 9, 2)) - 0.2); const slim = 0.3 * Math.min(1, 0.22 + (1 - t) * 4); return { at: [Math.cos(a) * r, 0.55 + t * 7.95, Math.sin(a) * r], radius: [slim, 0.46, slim] }; }),
    { count: 2100, picture: 'plume', leaf: 0.041, lift: 2.1, heart: (p) => [0, p[1] - 0.15, 0], deep: [0.6, 0.67, 0.58], fresh: [1.2, 1.16, 1.02], gloss: 0.25, dark: 0.36, sway: 0.03 });
}

export function spruce(s: Sprout): void {
  const h = 8, whorls = 27, size = 0.42 * s.rich ** -0.42 / s.big, look = cardOf({ picture: 'plume', gloss: 0.3 }, 0.024);
  s.limb([[0, -0.25, 0], [0, 0.3, 0], [0.02, 2.5, 0], [0, 5.5, 0.02], [0, h - 0.1, 0]], [0.17, 0.13, 0.1, 0.055, 0.012], BROWN, { sides: 8, bark: 'fissured' });
  for (let w = 0; w < whorls; w++) {
    const t = w / (whorls - 1), y = 0.45 + (h - 0.65) * t ** 0.92, reach = 1.42 * (1 - t) ** 0.86 + 0.06, n = Math.max(4, Math.round(9 - t * 4)), turn = w * 1.1;
    for (let b = 0; b < n; b++) {
      const a = turn + (b + s.span(-0.25, 0.25)) / n * TAU, out: Vec3 = [Math.cos(a), 0, Math.sin(a)], long = reach * s.span(0.7, 1.14), sag = 0.24 * (1 - t) + s.span(-0.04, 0.1), foot = y + s.span(-0.15, 0.15) * (1 - t), at = (k: number): Vec3 => [out[0] * long * k, foot - long * sag * Math.sin(k * 2.2) + long * 0.12 * k * k + t * long * 0.35 * k, out[2] * long * k], side = cross(out, [0, 1, 0]), tone = s.span(0.86, 1.12), m = Math.max(5, Math.round(long / (size * 0.13)));
      const wood = [0, 0.1, 0.24, 0.42, 0.62, 0.86];
      s.limb(wood.map(at), wood.map((k) => (0.016 * (1 - t) + 0.005) * (1 - k * 0.8)), [0.095, 0.075, 0.055], { sides: 4, sway: 0.03, curved: true });
      // Side sprays lie flat, longest a third of the way out. Every fourth hangs down from the branch like a curtain, and every fourth stands along it, so the wood only shows near the trunk.
      for (let k = 0; k < m; k++) {
        const f = (k + s.span(0.2, 0.8)) / m, q = k % 4 < 2 ? 1 : -1, along = k % 4 === 3, l = size * (0.52 + 0.46 * Math.sin(Math.PI * (0.18 + f * 0.7)) * Math.min(1, long)) * s.span(0.85, 1.12), lit = (0.36 + 0.64 * f) * s.span(0.82, 1), shade = tinted(lerp([0.62, 0.68, 0.64], [1.22, 1.2, 1.08], f * s.random()), tone);
        const hangs = k % 4 === 1, heading = along ? add(subtract(at(f + 0.1), at(f)), [0, 0.02 * long, 0]) : hangs ? add(scale(out, 0.3 + f * 0.35), add([0, -0.85, 0], scale(side, s.span(-0.3, 0.3)))) : add(add(scale(side, q * (1.05 - f * 0.45)), scale(out, 0.62 + f * 0.5)), [0, s.span(-0.4, 0.06), 0]);
        spray(s, at(f * 0.94), unit(heading), unit(add(hangs || along ? scale(side, q) : [0, 1, 0], scale(s.way(), along ? 0.25 : 0.45))), l * (hangs ? 0.85 : 1), look[k % 8 < 4 ? 0 : 1], shade, lit * 0.9, unit(add(scale(out, 0.7), [0, 0.75, 0])));
      }
      spray(s, at(0.8), unit(subtract(at(1), at(0.8))), [0, 1, 0], size * 0.8, look[0], tinted([1.2, 1.18, 1.08], tone), 0.95, unit(add(scale(out, 0.7), [0, 0.75, 0])));
    }
  }
  for (let k = 0; k < 5; k++) { const a = k * GOLDEN; spray(s, [0, h - 0.45 + k * 0.05, 0], [Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35], [Math.cos(a), 0.3, Math.sin(a)], size * 1.05, look[0], [1.15, 1.14, 1.05], 0.95, [0, 1, 0]); }
  for (let i = 0; i < 9; i++) { const t = i / 9, r = 0.13 * (1 - t) + 0.03; s.ball([0, 0.95 + t * 6.2, 0], [r, 0.7, r], [0.4, 0.44, 0.38], { role: LEAF, sides: 7, rings: 3, shade: 0.12, gloss: 0, core: true }); }
}

export function pine(s: Sprout): void {
  const a0 = s.random() * TAU, stem = (y: number): Vec3 => [Math.cos(a0) * 0.05 * y + Math.sin(y * 0.8) * 0.1, y, Math.sin(a0) * 0.05 * y + Math.cos(y * 0.7) * 0.08 - 0.08];
  const trunk: Vec3[] = [[0, -0.25, 0], ...[0.12, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4, 6.3].map(stem)], clumps: Clump[] = [];
  // Flat plates of needles at the ends of long bare limbs, with sky between them.
  for (let i = 0; i < 30; i++) { const t = i / 29, y = 3.7 + 3.7 * t, a = i * GOLDEN + a0, r = (0.5 + 2.1 * Math.sin(Math.PI * (0.16 + t * 0.76))) * s.span(0.55, 1), c = stem(Math.min(6.3, y)); clumps.push({ at: [c[0] + Math.cos(a) * r, y + r * 0.12, c[2] + Math.sin(a) * r], radius: scale([0.72, 0.34, 0.72], s.span(0.8, 1.25)) }); }
  branches(s, trunk, clumps, { radius: 0.19, color: [0.2, 0.115, 0.07], bark: 'fissured', sides: 9 });
  twigs(s, clumps, { count: 1500, picture: 'brush', leaf: 0.125, lift: 0.85, heart: (p) => [p[0] * 0.6, p[1] - 0.8, p[2] * 0.6], deep: [0.6, 0.66, 0.58], fresh: [1.18, 1.16, 1.04], gloss: 0.3, dark: 0.4, sway: 0.03 });
}

const FROND: Look = { shape: 'lance', bend: 0.75, fold: 0.3, lean: 0.35, gloss: 0.6, through: 0.45, sway: [0.03, 0.06], root: 0.85 };
/** Where the pieces begin that a frond is made of from afar, a card each, and where the last one ends. */
const PIECES = [0.1, 0.36, 0.64, 0.94] as const;
export const palm = (s: Sprout): void => palmIn(s, 0);
/** One that has stood in a wind from the sea all its life. It leans toward its own +X, turns up again toward the light, and its fronds stream that way. */
export const windPalm = (s: Sprout): void => palmIn(s, 1);
function palmIn(s: Sprout, wind: number): void {
  const h = wind ? s.span(3.7, 4.1) : 4.35, a0 = wind ? s.span(-0.16, 0.16) : s.random() * TAU, bow = wind ? s.span(1.5, 2.1) : s.span(0.15, 0.5), out0 = (t: number): number => bow * (wind ? 1.75 * t - 0.75 * t * t : t * t), at = (t: number): Vec3 => [Math.cos(a0) * out0(t), h * t, Math.sin(a0) * out0(t)], n = 12, top = at(1);
  s.limb([[0, -0.25, 0], ...Array.from({ length: n + 1 }, (_, i) => at(i / n))], [0.27, 0.23, ...Array.from({ length: n }, (_, i) => 0.165 - 0.035 * i / n)], [0.205, 0.177, 0.138], { sides: 11, bark: 'ringed' });
  s.ball(add(top, [0, 0.05, 0]), [0.17, 0.3, 0.17], [0.2, 0.15, 0.08], { sides: 8, rings: 5 });
  const fronds = 26;
  for (let i = 0; i < fronds; i++) {
    const t = (i + 0.5) / fronds, a = i * GOLDEN, rise = 1.25 - 1.75 * t, dry = t > 0.93, long = s.span(2, 2.35) * (dry ? 0.8 : 1), out: Vec3 = [Math.cos(a), 0, Math.sin(a)], d0 = unit([out[0], Math.tan(Math.max(-1.1, Math.min(1.2, rise))), out[2]]), sag = 1.15 + 0.3 * t, root = add(top, [out[0] * 0.1, 0.16 - t * 0.22, out[2] * 0.1]);
    // The wind takes hold of a frond more the farther out: those that grew against it fold over the crown.
    const p = (k: number): Vec3 => add(root, [d0[0] * long * k + wind * long * 0.62 * k * k * (1 - 0.45 * out[0]), d0[1] * long * k - sag * long * 0.36 * k * k * (1 - wind * 0.3), d0[2] * long * k * (1 - wind * 0.3 * k)]), way = wind ? subtract(p(0.7), p(0.1)) : out, side: Vec3 = wind ? unit([-way[2], 0, way[0]]) : [-out[2], 0, out[0]], tone = s.span(0.86, 1.12), color: Rgb = dry ? [2.3, 1.35, 1.6] : [1, 1, 1];
    s.limb([p(0), p(0.25), p(0.5), p(0.75), p(1)], [0.028, 0.02, 0.014, 0.009, 0.004], dry ? [0.24, 0.17, 0.09] : [0.2, 0.26, 0.08], { sides: 4, sway: 0.09 });
    const m = s.many(48), apart = 0.88 * long / m, onward = (f: number): Vec3 => unit(subtract(p(Math.min(1, f + 0.03)), p(f - 0.03))), above = (along: Vec3): Vec3 => { const n = cross(side, along); return n[1] > 0 ? n : scale(n, -1); }, reach = (f: number): number => 0.16 + 0.42 * Math.sin(Math.PI * Math.min(1, 0.16 + f * 0.8)), light = (f: number): number => (0.55 + 0.45 * f) * (t > 0.6 ? 0.8 : 1);
    s.near(() => {
      for (let k = 0; k < m; k++) for (const q of [1, -1]) {
        const f = 0.12 + 0.88 * (k + 0.5 + q * 0.14) / m, along = onward(f), over = above(along);
        // Narrow leaflets stand up from the rib in a V, not all at the same angle, and droop at their tips. Between any two there is more air than leaf.
        s.blade(p(f), unit(add(add(scale(side, q), scale(along, 0.55 + f * 0.5 + s.span(-0.1, 0.1))), add(scale(over, s.span(0.05, 0.7)), [wind * 0.7, 0, 0]))), unit(add(over, scale(side, -q * 0.3))), reach(f) * s.span(0.86, 1.12), apart * s.span(0.38, 0.5), { ...FROND, bend: dry ? 1.5 : s.span(0.6, 1.05), sway: [0.03 + 0.07 * f, 0.05 + 0.08 * f] }, tinted([color[0] * s.span(0.9, 1.15), color[1], color[2]], tone * s.span(0.8, 1.16)), light(f), unit(add(over, scale(out, 0.3))));
      }
    });
    s.far(() => {
      for (let k = 0; k + 1 < PIECES.length; k++) {
        const from = p(PIECES[k]!), to = p(PIECES[k + 1]!), f = (PIECES[k]! + PIECES[k + 1]!) / 2, along = unit(subtract(to, from)), over = above(along), size = length(subtract(to, from)) / RIB;
        s.blade(add(from, scale(along, size)), scale(along, -1), over, size, reach(f) * 2.1, { shape: 'fold', picture: 'frond', fold: dry ? -0.5 : 0.36, lean: 0.35, gloss: 0.6, sway: [0.05 + 0.08 * f, 0.03 + 0.07 * f], root: 1.1 }, tinted(color, tone * 1.04), light(f), unit(add(over, scale(out, 0.3))));
      }
    });
  }
}
export function fanPalm(s: Sprout): void {
  const h = 4.25, wander = s.random() * TAU, at = (t: number): Vec3 => [Math.cos(wander) * 0.12 * Math.sin(t * 2.4), h * t, Math.sin(wander) * 0.12 * Math.sin(t * 2)], top = at(1), fronds = 30;
  s.limb([[0, -0.25, 0], ...Array.from({ length: 11 }, (_, i) => at(i / 10))], [0.25, 0.2, ...Array.from({ length: 10 }, (_, i) => 0.135 + 0.012 * i / 10)], [0.185, 0.15, 0.112], { sides: 11, bark: 'ringed' });
  // Stubs of old leaf stalks under the crown.
  for (let i = 0; i < 44; i++) { const t = 0.72 + 0.28 * i / 44, a = i * GOLDEN, p = at(t); s.blade([p[0] + Math.cos(a) * 0.12, p[1], p[2] + Math.sin(a) * 0.12], [Math.cos(a) * 0.55, 1, Math.sin(a) * 0.55], [Math.cos(a), -0.3, Math.sin(a)], 0.24, 0.06, { shape: 'stalk', role: FIXED, through: 0, gloss: 0.1, lean: 0.2, root: 0.8 }, [0.22, 0.16, 0.1], 0.85); }
  for (let i = 0; i < fronds; i++) {
    const t = (i + 0.5) / fronds, a = i * GOLDEN, rise = 1.3 - 2.15 * t, dry = t > 0.86, out: Vec3 = [Math.cos(a), 0, Math.sin(a)], dir = unit([out[0], Math.tan(Math.max(-1.05, Math.min(1.25, rise))), out[2]]), stalk = s.span(0.62, 0.8), root = add(top, [out[0] * 0.08, 0.1 - t * 0.35, out[2] * 0.08]), hub = add(root, add(scale(dir, stalk), [0, -0.08 * t, 0])), side: Vec3 = [-out[2], 0, out[0]], over = cross(side, dir)[1] > 0 ? cross(side, dir) : scale(cross(side, dir), -1);
    s.limb([root, add(lerp(root, hub, 0.5), [0, 0.03, 0]), hub], [0.02, 0.014, 0.011], dry ? [0.25, 0.18, 0.1] : [0.2, 0.25, 0.09], { sides: 4, sway: 0.03 });
    const n = s.many(24), tone = s.span(0.86, 1.12), size = s.span(0.56, 0.68), color: Rgb = dry ? [2.3, 1.4, 1.7] : [1, 1, 1], light = 0.62 + 0.38 * (1 - t);
    // Folded segments radiate from the end of the stalk. They are split from their middle on, and their tips hang.
    s.near(() => { for (let k = 0; k < n; k++) { const f = (k + 0.5) / n * 2 - 1, b = f * 2.15, ray = unit(add(add(scale(dir, Math.cos(b)), scale(side, Math.sin(b))), scale(over, 0.12 * Math.cos(b)))), l = size * (0.72 + 0.28 * Math.cos(b * 0.8)) * s.span(0.94, 1.05); s.blade(hub, ray, unit(add(over, scale(dir, -0.15))), l, 0.064 * 24 / n, { ...FROND, shape: 'gutter', fold: 0.55, bend: dry ? 1.6 : s.span(0.8, 1.15), sway: [0.03, 0.08], root: 0.72 }, tinted(color, tone * s.span(0.86, 1.1)), light, unit(add(over, scale(out, 0.25)))); } });
    s.far(() => { const whole = size / leafShare('fan'); s.blade(add(hub, scale(dir, whole * (1 - HUB))), scale(dir, -1), over, whole, whole, { shape: 'fold', picture: 'fan', fold: 0.3, lean: 0.35, gloss: 0.6, sway: [0.08, 0.03], root: 0.95 }, tinted(color, tone), light, unit(add(over, scale(out, 0.25)))); });
  }
}
