import { add, cross, lerp, scale, subtract, unit, type Vec3 } from '../geometry/MeshBuilder';
import { covering, hung, LOBE, lobed, outlineOf, sites, vines } from './grasses';
import { foot, stem } from './flowers';
import { BLOOM, FIXED, LEAF } from './meshlets';
import { agaves, bell, domed, head, mound, mounted, open, pinnate } from './shrubs';
import { blend, tinted, WHITE, type Look, type Rgb, type Sprout } from './sprout';
import { branches, GRAY, orchard, TWIG, twigs, type Clump } from './trees';

/** Plants of old gardens, yards and shores, each with a face of its own. */
const TAU = 2 * Math.PI, GOLDEN = 2.399963, UP: Vec3 = [0, 1, 0], CANE: Rgb = [0.42, 0.3, 0.14], GREEN: Rgb = [0.13, 0.22, 0.06];
const out = (a: number, y = 0): Vec3 => [Math.cos(a), y, Math.sin(a)];
const LEAFY: Look = { shape: 'broad', bend: 0.6, fold: 0.24, lean: 0.35, gloss: 0.28, through: 0.6, sway: [0.004, 0.014], root: 0.75 };
const PETAL: Look = { shape: 'petal', role: BLOOM, bend: -0.45, lean: 0.25, gloss: 0.12, through: 0.65, sway: [0.03, 0.034], root: 0.62 };

/** Tall stems that lean a little, open cups below and tight buds above, and large rough leaves that get smaller on the way up. */
export function hollyhock(s: Sprout): void {
  const spires = 4;
  // The foot: round lobed leaves on long stalks, some eaten and yellow.
  for (let i = 0; i < 17; i++) { const k = (i + 0.5) / 17, a = i * GOLDEN, o = out(a), r = 0.1 + 0.2 * k, y = 0.34 - 0.24 * k + s.span(-0.03, 0.04), p: Vec3 = [o[0] * r, y, o[2] * r], old = i % 6 === 5; s.limb([[o[0] * 0.03, 0, o[2] * 0.03], [o[0] * r * 0.6, y * 0.72, o[2] * r * 0.6], p], [0.0045, 0.004, 0.003], GREEN, { sides: 3, sway: 0.008, stalk: true }); lobed(s, p, unit([o[0], 0.12 - 0.5 * k, o[2]]), unit([-o[0] * 0.2, 1, -o[2] * 0.2]), s.span(0.105, 0.14), 5, { ...LEAFY, shape: 'lance', mass: false }, tinted(old ? [1.75, 1.2, 0.7] : blend([0.7, 0.76, 0.62], [1.1, 1.08, 1], 1 - k), s.span(0.88, 1.1)), 0.55 + 0.4 * (1 - k), unit(add(o, UP))); }
  for (let i = 0; i < spires; i++) {
    const a = i * GOLDEN + 0.5, h = [1.9, 1.62, 1.44, 1.2][i]!, r = i === 0 ? 0.03 : 0.12, root: Vec3 = [Math.cos(a) * r * 0.5, 0, Math.sin(a) * r * 0.5], top: Vec3 = [Math.cos(a) * (r + 0.07), h, Math.sin(a) * (r + 0.07)], mid = add(lerp(root, top, 0.5), [s.span(-0.02, 0.02), 0, s.span(-0.02, 0.02)]), at = (t: number): Vec3 => (t < 0.5 ? lerp(root, mid, t * 2) : lerp(mid, top, t * 2 - 1)), n = Math.round(h * 13), tone = s.span(0.86, 1.1);
    s.limb([root, mid, top], [0.0095, 0.0075, 0.003], [0.2, 0.26, 0.1], { sides: 5, sway: 0.05 });
    for (let j = 0; j < 6; j++) { const t = 0.1 + j * 0.13, b = a + j * GOLDEN, o = out(b), p = add(at(t), scale(o, 0.075)); s.blade(at(t), o, UP, 0.08, 0.004, { ...TWIG, sway: [0.05 * t, 0.05 * t] }, GREEN); lobed(s, p, unit([o[0], -0.35, o[2]]), unit([o[0] * 0.3, 1, o[2] * 0.3]), 0.1 * (1.1 - t * 0.7), 3, { ...LEAFY, shape: 'lance', mass: false, sway: [0.05 * t, 0.05 * t + 0.006] }, tinted([0.95, 1, 0.9], s.span(0.85, 1.1)), 0.8, unit(add(o, UP))); }
    for (let j = 0; j < n; j++) {
      const t = 0.32 + 0.67 * (j + 0.5) / n, b = j * GOLDEN + i, o = out(b, 0.22), p = add(at(t), scale(o, 0.017)), k = (t - 0.32) / 0.67, sway: [number, number] = [0.05 * t, 0.05 * t + 0.004];
      if (k > 0.64) { const q = 0.0145 * (1.35 - k); s.ball(add(p, scale(o, q * 0.4)), [q, q * 1.25, q], [0.72, 1.02, 0.6], { role: LEAF, axis: unit(add(o, [0, 0.8, 0])), sides: 5, rings: 3, sway: sway[0], gloss: 0.1 }); if (k < 0.78) s.ball(add(p, scale(o, q * 1.3)), q * 0.62, WHITE, { role: BLOOM, sides: 5, rings: 2, sway: sway[0] }); continue; }
      const size = 0.054 * (1.1 - 0.45 * k), face = unit(add(o, scale(s.way(), 0.18))), own = tone * s.span(0.92, 1.08), lit = 0.78 + 0.22 * k;
      s.far(() => { for (const w of [0, 1]) { const e = unit(cross(face, w ? [0.7, 0.7, 0.1] : [-0.7, 0.7, 0.1])); s.blade(add(add(p, scale(face, 0.022)), scale(e, -size)), e, face, size * 2, size * 1.5, { ...PETAL, shape: 'round', bend: -0.5, root: 0.9, sway }, tinted(WHITE, own * 0.97), lit, face); } });
      s.near(() => { bell(s, p, face, size, 5, tinted(WHITE, own), lit, 0.86, { ...PETAL, shape: 'pad', bend: -0.3, root: 0.42, base: [0.72, 0.5, 0.5], sway }, 8.2); s.ball(add(p, scale(face, size * 0.3)), [0.0042, 0.012, 0.0042], [0.85, 0.68, 0.22], { axis: face, sides: 5, rings: 3, sway: sway[0], gloss: 0 }); });
    }
  }
}

/** A large loose shrub, arching stems of cork, under flat plates of cream flowers. */
export function elder(s: Sprout): void {
  const clumps = mound(s, { height: 2.75, spread: 2.5, clumps: 34, clump: 0.42, stems: 6, base: 0.16, twigs: { count: 560, picture: 'oval', leaf: 0.066, lift: 0.1, deep: [0.55, 0.62, 0.48], fresh: [1.1, 1.08, 0.94], gloss: 0.3, dark: 0.36, sway: 0.03 }, foliage: { leaves: 420, length: 0.118, width: 0.043, look: { ...LEAFY, shape: 'leaf', mass: true }, perSprig: 7, lift: 0.15, deep: [0.64, 0.7, 0.56], fresh: [1.18, 1.12, 0.98] } });
  for (const [i, { at, radius }] of clumps.entries()) {
    if (at[1] < 0.55) continue;
    for (let q = 0; q < (i % 3 ? 1 : 2); q++) {
      const d = unit(add([at[0] * 0.8, 0.55, at[2] * 0.8], scale(s.way(), 0.3 + q * 0.5))), c: Vec3 = [at[0] + d[0] * (radius[0] + 0.05), at[1] + d[1] * (radius[1] + 0.07) + 0.03, at[2] + d[2] * (radius[2] + 0.05)], face = unit(add(scale([d[0], 0, d[2]], 0.95), UP)), side = unit(cross(face, [1, 0, 0.2])), over = cross(side, face), r = s.span(0.085, 0.13), n = s.many(27), tone = s.span(0.92, 1.06);
      // Five rays carry it; the plate is a shallow dish of tiny stars.
      s.near(() => { mounted(s, subtract(c, scale(face, 0.004)), face, r * 1.05, tinted([1.0, 1.0, 0.9], tone), 0.9); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + i, e = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))), foot = add(c, scale(face, -0.055)); s.blade(foot, subtract(add(c, scale(e, r * 0.62)), foot), face, 0.07, 0.0022, { ...TWIG, sway: [0.025, 0.028] }, [0.26, 0.32, 0.12]); }
        for (let k = 0; k < n; k++) { const t = Math.sqrt((k + 0.5) / n), a = k * GOLDEN, e = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))), p = add(add(c, scale(e, r * t * (1 + 0.1 * Math.sin(a * 5)))), scale(face, 0.012 * (1 - t * t) + s.span(-0.003, 0.003))), z = 0.0175 * s.rich ** -0.4, w = s.way(); s.blade(subtract(p, scale(e, z * 0.5)), unit(add(e, scale(w, 0.5))), face, z, z * 0.86, { shape: 'round', role: BLOOM, lean: 0.4, gloss: 0, through: 0.6, sway: [0.026, 0.028], root: 0.92, mass: true }, tinted(k % 6 ? WHITE : [0.95, 0.98, 0.72], tone * s.span(0.9, 1.06)), 0.9 + 0.1 * t, unit(add(face, scale(e, 0.3)))); } });
      s.far(() => mounted(s, c, face, r * 1.08, tinted([1.04, 1.04, 0.94], tone), 0.96));
    }
  }
}

/** Twining stems over a metre of wall, leaves in pairs, and whorls of long trumpets: pink outside in bud, cream when open, yellow when old. */
export function honeysuckle(s: Sprout): void {
  const edge = outlineOf(s); vines(s, 5, [0.21, 0.15, 0.1]);
  s.near(() => covering(s, 250, 0.17, edge, (p, dir, up, lit, tone, k) => { const side = unit(cross(dir, up)), l = k * 0.056 * s.rich ** -0.35, look: Look = { ...LOBE, shape: 'broad', bend: 0.35, gloss: 0.4, through: 0.55 }; for (const q of [1, -1]) s.blade(p, unit(add(scale(dir, 0.35), scale(side, q))), up, l, l * 0.62, look, tinted(blend([0.6, 0.68, 0.58], [1.14, 1.12, 1.02], lit), tone), lit, unit([p[0] * 0.08, 0.5, 1])); }, { shoots: 9 }));
  hung(s, 230, 0.13, edge, { picture: 'oval', leaf: 0.056, gloss: 0.4, deep: [0.34, 0.41, 0.33], fresh: [0.74, 0.78, 0.68] });
  for (const [i, [x, y]] of sites(edge, 30, 0.03).entries()) {
    const c: Vec3 = [x, y, 0.155 + s.random() * 0.05], face = unit([s.span(-0.4, 0.4), s.span(0.05, 0.6), 1]), side = unit(cross(face, UP)), over = cross(side, face), tone = s.span(0.92, 1.08), n = 11, bud = i % 4 === 3;
    s.near(() => { for (let k = 0; k < n; k++) {
      const a = k / n * TAU + s.span(-0.12, 0.12), rise = 0.35 + 0.5 * (k % 2), o = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))), dir = unit(add(o, scale(face, rise))), l = s.span(0.036, 0.047), age = bud ? 0 : s.random(), tube: Rgb = age < 0.35 ? [1.0, 0.56, 0.52] : age < 0.75 ? [1.04, 0.98, 0.86] : [1.06, 0.82, 0.42], up = unit(subtract(face, scale(o, 0.4))), look: Look = { ...PETAL, shape: 'ray', bend: 0.35, lean: 0.2, root: 0.8, base: [0.95, 0.6, 0.55], sway: [0.012, 0.016] };
      s.blade(c, dir, up, l, 0.0075, look, tinted(tube, tone), 0.95, face);
      if (!bud && age >= 0.35) { const tip = add(c, add(scale(dir, l * 0.93), scale(up, -l * 0.17))); s.blade(tip, unit(add(dir, scale(up, 0.9))), unit(subtract(up, dir)), 0.017, 0.012, { ...look, bend: 1.2, shape: 'lobe' }, tinted(tube, tone * 1.05), 1, face); s.blade(tip, unit(add(dir, scale(up, -1.2))), up, 0.014, 0.0045, { ...look, bend: 1 }, tinted(tube, tone), 1, face); for (const q of [-0.2, 0.2]) s.blade(tip, unit(add(dir, scale(cross(dir, up), q))), up, 0.02, 0.0012, { ...look, shape: 'spine', bend: -0.3, fine: true }, [1.05, 0.95, 0.5], 1, face); }
    } });
    s.far(() => open(s, add(c, scale(face, 0.012)), face, 0.045, tinted(bud ? [1, 0.58, 0.52] : [1.02, 0.8, 0.66], tone), [0.012, 0.016]));
  }
}

/** Grey limbs from the foot, like arms with elbows, and leaves as large as hands. Its figs sit close to the wood. */
export function fig(s: Sprout): void {
  const clumps = mound(s, { height: 2.7, spread: 2.7, clumps: 27, clump: 0.44, stems: 0, base: 0.2, twigs: { count: 250, picture: 'heart', leaf: 0.1, lift: 0.25, deep: [0.52, 0.58, 0.44], fresh: [0.9, 0.92, 0.82], gloss: 0.3, dark: 0.32, sway: 0.03 }, foliage: { leaves: 3, length: 0.05, width: 0.03, look: LEAFY, perSprig: 1, lift: 0, deep: WHITE, fresh: WHITE } });
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4, o = out(a), mine = clumps.filter((_, k) => k % 4 === i); branches(s, [[o[0] * 0.05, -0.15, o[2] * 0.05], [o[0] * 0.14, 0.2, o[2] * 0.14], [o[0] * 0.34, 0.52, o[2] * 0.34], [o[0] * 0.38, 0.85, o[2] * 0.38]], mine, { radius: 0.05, color: [0.31, 0.29, 0.255], bark: 'plain', sides: 7, flare: 1.15, crooked: 0.16 }); }
  s.near(() => { for (const { at, radius } of clumps) { const n = s.many(11), phase = s.random() * TAU; for (let i = 0; i < n; i++) {
    const y = 1 - 1.75 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = phase + i * GOLDEN, d: Vec3 = [Math.cos(a) * r, y, Math.sin(a) * r], away = unit([at[0] + d[0] * 0.3, 0.25 + d[1], at[2] + d[2] * 0.3]), p = add(at, [d[0] * radius[0] * 0.9, d[1] * radius[1] * 0.9, d[2] * radius[2] * 0.9]), lit = Math.min(1, 0.5 + 0.35 * y + 0.2 * s.random()), dir = unit(add([away[0], -0.3, away[2]], scale(s.way(), 0.45))), up = unit(add(add(UP, scale(away, 0.5)), scale(s.way(), 0.3)));
    lobed(s, p, dir, up, s.span(0.145, 0.205) * s.rich ** -0.35, 5, { ...LEAFY, shape: 'leaf', gloss: 0.38, fold: 0.12, bend: 0.35, mass: true }, tinted(blend([0.66, 0.72, 0.56], [1.16, 1.12, 0.98], lit), s.span(0.88, 1.12)), lit, away);
  } } });
  for (let i = 0; i < 24; i++) { const { at, radius } = clumps[(i * 7) % clumps.length]!, d = s.way(), p = add(at, [d[0] * radius[0] * 0.8, Math.abs(d[1]) * radius[1] * 0.35 - 0.05, d[2] * radius[2] * 0.8]), r = s.span(0.017, 0.026), ripe = i % 3 === 0; s.ball(p, [r, r * 1.2, r], ripe ? WHITE : [0.9, 2.2, 1.0], { role: BLOOM, sides: 8, rings: 5, gloss: 0.2, sway: 0.02 }); s.ball(add(p, [0, r * 1.15, 0]), [r * 0.42, r * 0.5, r * 0.42], ripe ? WHITE : [0.9, 2.2, 1.0], { role: BLOOM, sides: 6, rings: 2, gloss: 0.2, sway: 0.02 }); }
}

/** Taller and narrower than an apple tree, on a straight stem with bark in small squares; the pears hang on long stalks. */
export function pear(s: Sprout): void {
  orchard(s, 5.6, 3.4, 1.6, 40, { count: 1650, picture: 'oval', leaf: 0.05, lift: 0.4, deep: [0.5, 0.57, 0.45], fresh: [1.02, 1.02, 0.94], gloss: 0.6 }, { count: 0, radius: 0, long: 1 }, GRAY);
  for (let i = 0; i < 44; i++) {
    const a = i * GOLDEN, t = (i + 0.5) / 44, y = 1.95 + t * 2.9, r = 1.38 * Math.sqrt(Math.max(0.05, 1 - ((y - 3.6) / 2.05) ** 2)) * s.span(0.82, 1), q = s.span(0.029, 0.037), p: Vec3 = [Math.cos(a) * r, y, Math.sin(a) * r], tone = tinted(i % 4 ? WHITE : [1.12, 0.78, 0.6], s.span(0.86, 1.1)), axis = s.jitter(UP, 0.3);
    s.ball(p, [q, q * 1.02, q], tone, { role: BLOOM, sides: 8, rings: 5, gloss: 0.45, sway: 0.03, axis }); s.ball(add(p, scale(unit(axis), q * 0.95)), [q * 0.56, q * 0.86, q * 0.56], tone, { role: BLOOM, sides: 7, rings: 4, gloss: 0.45, sway: 0.03, axis }); s.near(() => s.blade(add(p, scale(unit(axis), q * 1.7)), axis, [1, 0, 0], 0.045, 0.003, { ...TWIG, sway: [0.03, 0.03] }, [0.16, 0.11, 0.06]));
  }
}

/** A vegetable that climbs one cane: its stem goes round it, leaves in threes. */
function onCane(s: Sprout, tall: number, wind: number, leaf: (p: Vec3, o: Vec3, t: number) => void, n: number): (t: number) => Vec3 {
  s.limb([[0, -0.2, 0], [0.006, tall * 0.5, 0.004], [0.012, tall, 0.008]], [0.0085, 0.0075, 0.006], CANE, { sides: 5, bark: 'ringed' });
  const at = (t: number): Vec3 => [0.012 * t + Math.cos(t * wind) * 0.014, tall * 0.965 * t, 0.008 * t + Math.sin(t * wind) * 0.014], turns = Array.from({ length: 25 }, (_, i) => at(i / 24));
  s.limb(turns, turns.map((_, i) => 0.0052 - 0.0036 * i / 24), GREEN, { sides: 4, sway: 0.006, stalk: true });
  for (let i = 0; i < n; i++) { const t = 0.04 + 0.95 * (i + 0.5) / n; leaf(at(t), out(i * GOLDEN), t); }
  return at;
}
/** Beans on their pole: hearts in threes, sprays of scarlet flowers, pods as long as a hand. */
export function runnerBean(s: Sprout): void {
  const look: Look = { ...LEAFY, shape: 'heart', bend: 0.45, fold: 0.14, through: 0.68, sway: [0.008, 0.018] }, at = onCane(s, 2.2, 23, (p, o, t) => {
    const wide = 1.12 - 0.62 * t, reach = s.span(0.06, 0.13) * wide, hub = add(p, [o[0] * reach, s.span(-0.01, 0.05), o[2] * reach]), size = s.span(0.075, 0.1) * wide, side: Vec3 = [-o[2], 0, o[0]], up = unit([o[0] * 0.55, 1, o[2] * 0.55]), tint = tinted(blend([0.7, 0.77, 0.6], [1.16, 1.12, 0.95], 0.3 + 0.7 * t), s.span(0.86, 1.12)), lit = 0.62 + 0.38 * t;
    s.blade(p, subtract(hub, p), UP, Math.hypot(...subtract(hub, p)), 0.003, { ...TWIG, sway: [0.006, 0.008] }, GREEN);
    for (const [q, k] of [[0, 1], [1, 0.9], [-1, 0.9]] as const) s.blade(add(hub, scale(q ? side : o, q ? q * 0.004 : size * 0.22)), unit(add(scale(o, q ? 0.45 : 1), add(scale(side, q * 0.95), [0, -0.55, 0]))), up, size * k, size * k * 0.82, look, tint, lit, unit(add(o, [0, 0.5, 0])));
  }, s.many(62));
  for (let i = 0; i < 15; i++) {
    const t = 0.3 + 0.62 * (i + 0.5) / 15, o = out(i * 2.1 + 0.6), p = add(at(t), scale(o, 0.075)), end = add(p, [o[0] * 0.09, 0.03, o[2] * 0.09]);
    if (i % 2) { for (let k = 0; k < 2; k++) { const l = s.span(0.12, 0.2), from = add(p, [o[2] * 0.014 * (k ? 1 : -1), 0, -o[0] * 0.014 * (k ? 1 : -1)]); s.blade(from, [o[0] * 0.12, -1, o[2] * 0.12], o, l, 0.0165, { shape: 'strap', role: LEAF, bend: 0.25, fold: 0, lean: 0.2, gloss: 0.35, through: 0.35, sway: [0.01, 0.02], root: 0.95 }, tinted([1.12, 1.16, 0.82], s.span(0.9, 1.08)), 0.92, o); } continue; }
    s.blade(at(t), subtract(end, at(t)), UP, 0.16, 0.0026, { ...TWIG, sway: [0.008, 0.012] }, GREEN);
    for (let k = 0; k < 7; k++) { const f = 0.35 + 0.65 * k / 6, q = add(lerp(at(t), end, f), [0, 0.006, 0]), w = out(k * GOLDEN, 0.5); s.blade(q, w, unit([-w[0], 1, -w[2]]), 0.017, 0.016, { ...PETAL, shape: 'round', bend: 0.7, sway: [0.01, 0.014] }, tinted(WHITE, s.span(0.84, 1.12)), 0.95, unit(add(o, UP))); }
  }
}
/** A tomato as tall as a man on its cane: soft ties, trusses that are red below, orange in the middle and green on top. */
export function caneTomato(s: Sprout): void {
  const look: Look = { ...LEAFY, shape: 'leaf', bend: 0.8, fold: 0.3, sway: [0.006, 0.016] }, at = onCane(s, 1.75, 7, (p, o, t) => {
    const size = 0.088 * (1.12 - 0.5 * t), low = t < 0.13; if (low && s.random() < 0.6) return; pinnate(s, p, unit([o[0], s.span(-0.1, 0.42), o[2]]), UP, size, 2, look, tinted(low ? [1.5, 1.15, 0.6] : blend([0.68, 0.74, 0.62], [1.16, 1.1, 0.98], t), s.span(0.88, 1.12)), 0.56 + 0.44 * t, unit(add(o, [0, 0.6, 0]))); }, s.many(58));
  for (const t of [0.22, 0.48, 0.74]) s.near(() => { const p = at(t); for (let k = 0; k < 4; k++) { const o = out(k / 4 * TAU); s.blade(add(p, [o[0] * 0.012, 0, o[2] * 0.012]), [-o[2], 0.15, o[0]], o, 0.024, 0.005, { shape: 'strap', role: FIXED, bend: 1.3, lean: 0.2, gloss: 0, through: 0, sway: [0.004, 0.004], root: 1 }, [0.5, 0.4, 0.22]); } });
  for (let i = 0; i < 5; i++) {
    const t = 0.18 + i * 0.145, a = i * 2.5 + 0.7, o = out(a), side: Vec3 = [-o[2], 0, o[0]], p = add(at(t), scale(o, 0.02)), n = 6, long = 0.115; s.limb([p, add(p, [o[0] * 0.05, 0.004, o[2] * 0.05]), add(p, [o[0] * 0.075, -long, o[2] * 0.075])], [0.003, 0.0028, 0.0018], GREEN, { sides: 3, sway: 0.01, stalk: true });
    for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, r = (0.029 - 0.007 * f) * s.span(0.86, 1.1) * (1.1 - 0.09 * i), q = add(p, add(scale(o, 0.058 + 0.02 * f), add(scale(side, (k % 2 ? 1 : -1) * r * 0.95), [0, -0.012 - long * f, 0]))), ripe = 1.25 - i * 0.24 - f * 0.4 + s.span(-0.08, 0.08), [color, role]: [Rgb, typeof BLOOM | typeof LEAF | typeof FIXED] = ripe > 0.75 ? [WHITE, BLOOM] : ripe > 0.5 ? [[0.66, 0.17, 0.02], FIXED] : [[1.9, 1.5, 1.1], LEAF]; s.ball(q, [r, r * 0.88, r], tinted(color, s.span(0.9, 1.06)), { role, sides: 9, rings: 6, gloss: 0.9, sway: 0.01 }); s.near(() => { for (let m = 0; m < 4; m++) { const e = out(m / 4 * TAU + k); s.blade(add(q, [0, r * 0.86, 0]), unit([e[0], -0.12, e[2]]), UP, 0.015, 0.005, { shape: 'kite', role: FIXED, bend: 0.4, through: 0.2, sway: [0.01, 0.01] }, GREEN); } }); }
  }
}

/** A dark leafy bush as high as the hip under heads as large as fists, every petal rolled into a quill. */
export function dahlia(s: Sprout): void {
  foot(s, 90, 0.27, 0.42, 0.125, 0.06, { ...LEAFY, shape: 'leaf', mass: true });
  // The bush itself: leaves in threes all the way up to the heads.
  { const n = s.many(150); for (let i = 0; i < n; i++) { const d = domed(n, i, 0), k = 0.62 + 0.42 * s.random(), p: Vec3 = [d[0] * 0.3 * k, 0.16 + 0.58 * d[1] * k, d[2] * 0.3 * k], o = unit([d[0], 0.25 + s.span(-0.4, 0.5), d[2]]), lit = (k - 0.62) / 0.42; s.blade(p, unit(add(o, scale(s.way(), 0.45))), unit(add(UP, scale(d, 0.3))), s.span(0.085, 0.125) * s.rich ** -0.3, 0.054 * s.rich ** -0.3, { ...LEAFY, shape: 'leaf', mass: true, sway: [0.008, 0.02] }, tinted(blend([0.6, 0.66, 0.55], [1.14, 1.1, 1], lit), s.span(0.86, 1.14)), 0.42 + 0.58 * lit, unit(add(d, [0, 0.4, 0]))); } }
  const heads = 13;
  for (let i = 0; i < heads; i++) {
    const d = domed(heads, i, 0.12), h = s.span(0.9, 1.06), top: Vec3 = [d[0] * 0.33 * h, 0.52 + 0.43 * d[1] * h, d[2] * 0.33 * h], dir = stem(s, [d[0] * 0.09, 0.1, d[2] * 0.09], top, 0.0042, 0.03, [0.19, 0.17, 0.09]), face = unit(add(add(dir, scale(d, 0.75)), [0, 0.15, 0])), size = i % 5 === 4 ? 0.026 : s.span(0.052, 0.068), side = unit(cross(face, [0.2, 1, 0.1])), over = cross(side, face), tone = s.span(0.88, 1.08), c = add(top, scale(face, size * 0.2));
    if (i % 5 === 4) { s.ball(c, size * 0.62, tinted([0.8, 0.86, 0.7], tone), { role: BLOOM, sides: 7, rings: 4, sway: 0.03, gloss: 0.3 }); s.near(() => { for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, o = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))); s.blade(subtract(c, scale(face, size * 0.45)), unit(add(o, scale(face, 0.7))), subtract(face, o), size * 0.8, size * 0.5, { ...LEAFY, shape: 'kite', bend: -0.6, sway: [0.03, 0.03] }, [0.9, 1, 0.8], 0.9, face); } }); continue; }
    s.ball(c, size * 0.5, tinted([0.62, 0.55, 0.6], tone), { role: BLOOM, sides: 8, rings: 5, shade: 0.45, gloss: 0, sway: 0.03, until: 0 });
    s.far(() => head(s, c, face, size * 1.08, tinted(WHITE, tone), 0.98, 2));
    s.near(() => { const n = s.many(62); for (let k = 0; k < n; k++) { const y = 1 - 1.42 * (k + 0.5) / n, r = Math.sqrt(Math.max(0, 1 - y * y)), a = k * GOLDEN, o = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))), f = unit(add(scale(face, y), scale(o, r))), t = k / n; s.blade(add(c, scale(f, size * 0.36)), unit(add(f, scale(o, 0.22))), unit(subtract(face, scale(f, 0.4))), size * (0.42 + 0.34 * t), size * (0.2 + 0.2 * t) * s.rich ** -0.35, { ...PETAL, shape: 'pad', bend: -0.65, fold: 0.5, lean: 0.35, root: 0.5, gloss: 0.15 }, tinted(blend([0.86, 0.8, 0.84], [1.08, 1.06, 1.05], t), tone * s.span(0.93, 1.06)), 0.72 + 0.28 * t, f); } });
  }
}

/** An agave in the one summer in which it flowers: over the blue leaves a stalk like a mast, and on its arms yellow brushes. */
export function agaveBloom(s: Sprout): void {
  agaves(s, 1.45);
  const tall = 5, lean = s.span(-0.05, 0.05), at = (t: number): Vec3 => [lean * tall * t * t, 0.2 + (tall - 0.2) * t, 0.03 * Math.sin(t * 5)], stops = [0, 0.15, 0.32, 0.5, 0.68, 0.84, 1];
  s.limb(stops.map(at), stops.map((t) => 0.062 * (1 - t) ** 0.8 + 0.009), [0.33, 0.33, 0.17], { sides: 9, sway: 0.03, bark: 'ringed' });
  // Dry bracts that cling to it all the way up.
  for (let i = 0; i < 17; i++) { const t = 0.04 + 0.56 * i / 17, o = out(i * GOLDEN), r = 0.06 * (1 - t) ** 0.8; s.blade(add(at(t), scale(o, r * 0.85)), unit([o[0] * 0.3, 1, o[2] * 0.3]), o, 0.2 * (1 - t * 0.6), 0.055 * (1 - t * 0.5), { shape: 'kite', role: FIXED, bend: -0.2, fold: 0.3, lean: 0.2, gloss: 0.1, through: 0.1, sway: [0.01 * t, 0.01 * t], root: 0.8 }, i % 3 ? [0.38, 0.3, 0.17] : [0.3, 0.33, 0.18], 0.9, o); }
  const arms = 19;
  for (let i = 0; i < arms; i++) {
    const k = i / (arms - 1), t = 0.56 + 0.43 * k, o = out(i * GOLDEN + 0.4), long = (0.56 * (1 - k) ** 0.7 + 0.07) * s.span(0.86, 1.1), from = at(t), elbow = add(from, [o[0] * long * 0.62, long * 0.1, o[2] * long * 0.62]), end = add(from, [o[0] * long, long * 0.34, o[2] * long]), r = 0.085 * (1 - k * 0.45), move = 0.03 * t;
    s.limb([from, elbow, end], [0.016 - 0.008 * k, 0.012 - 0.006 * k, 0.008 - 0.004 * k], [0.36, 0.36, 0.17], { sides: 5, sway: move });
    const c = add(end, [0, r * 0.3, 0]), n = s.many(34), tone = s.span(0.9, 1.08);
    s.near(() => { for (let j = 0; j < n; j++) { const q = Math.sqrt((j + 0.5) / n), a = j * GOLDEN, foot: Vec3 = [c[0] + Math.cos(a) * q * r, c[1] - 0.012 * q, c[2] + Math.sin(a) * q * r], d = unit([Math.cos(a) * q * 0.65, 1, Math.sin(a) * q * 0.65]); s.blade(foot, d, out(a), 0.05, 0.011, { shape: 'kite', role: LEAF, bend: 0.1, fold: 0.5, lean: 0.4, gloss: 0.2, through: 0.3, sway: [move, move], root: 0.8, mass: true }, [1.0, 1.08, 0.62], 0.8, d); for (const w of [-0.16, 0.16]) s.blade(add(foot, scale(d, 0.045)), unit(add(d, [w, 0, w * 0.6])), out(a), 0.046, 0.0062, { shape: 'spine', role: BLOOM, lean: 0.4, gloss: 0, through: 0.6, sway: [move, move + 0.003], root: 0.85, mass: true }, tinted(WHITE, tone * s.span(0.88, 1.1)), 1, d); } });
    s.far(() => { mounted(s, add(c, [0, 0.055, 0]), UP, r * 1.12, tinted([1, 1.02, 0.9], tone), 0.96); const f = out(i * 1.3); s.blade(add(c, [0, -0.03, 0]), UP, f, 0.14, r * 2.1, { shape: 'pane', picture: 'spire', lean: 0.6, gloss: 0.1, root: 1, sway: [move, move] }, tinted([1, 1.02, 0.88], tone), 0.94, unit(add(f, UP))); });
  }
}

/** Reeds after a winter: bleached to straw, half of the leaves gone, some stems broken, their plumes blown thin. */
export function dryReed(s: Sprout): void {
  const n = 34, STRAW: Rgb = [0.6, 0.47, 0.27];
  for (let i = 0; i < n; i++) {
    const a = i * GOLDEN, r = 0.31 * Math.sqrt((i + 0.5) / n), at: Vec3 = [Math.cos(a) * r, -0.3, Math.sin(a) * r], broken = i % 6 === 4, h = broken ? s.span(0.8, 1.2) : s.span(1.5, 2.15), lean: Vec3 = [0.07 + s.span(-0.09, 0.09), 0, s.span(-0.1, 0.1)], top = add(at, [lean[0] * h, h, lean[2] * h]), tone = s.span(0.82, 1.14);
    s.limb([at, add(at, [lean[0] * h * 0.4, h * 0.5, lean[2] * h * 0.4]), top], [0.0046, 0.0042, 0.0026], tinted(STRAW, tone), { sides: 4, sway: broken ? 0.06 : 0.12 });
    if (broken) { const o = out(a * 1.7), end = add(top, [o[0] * 0.5, -0.34, o[2] * 0.5]); s.limb([top, lerp(top, end, 0.5), end], [0.003, 0.0026, 0.0016], tinted(STRAW, tone * 0.92), { sides: 3, sway: 0.07 }); continue; }
    for (let j = 0; j < 2 + i % 2; j++) { const t = 0.3 + j * 0.2, b = 0.5 + s.span(-1.3, 1.3), o = out(b); s.blade(add(at, [lean[0] * h * t, h * t, lean[2] * h * t]), unit([o[0] * 0.6, s.span(0.2, 1), o[2] * 0.6]), unit([-o[0], 0.4, -o[2]]), s.span(0.3, 0.55), 0.0125, { shape: 'strap', role: LEAF, bend: s.span(1.1, 2.3), lean: 0.4, gloss: 0.15, through: 0.6, sway: [0.11 * t, 0.15], root: 0.85 }, tinted(blend([0.86, 0.84, 0.8], [1.12, 1.12, 1.08], s.random()), s.span(0.85, 1.12)), 0.75 + 0.25 * t, unit(add(o, [0, 0.4, 0]))); }
    if (i % 5 === 2) continue;
    // The plume leans away from the wind, thin enough to see the sky through.
    const dir = unit(add(subtract(top, at), [0.24, 0, 0.05])), hairs = s.many(24); for (let k = 0; k < hairs; k++) { const t = k / hairs, b = k * GOLDEN, o = out(b), p = add(add(top, scale(dir, 0.2 * (t - 0.35))), [0.05 * t * t, 0, 0]); s.blade(p, unit(add(scale(dir, 0.95), add(scale(o, 0.55 * (1.1 - t)), [0.25, -0.1, 0]))), o, 0.074 * (1.1 - 0.5 * t), 0.0085, { shape: 'spine', role: BLOOM, bend: 0.5, lean: 0.3, gloss: 0, through: 0.8, sway: [0.12, 0.13], root: 0.85, mass: true }, tinted(WHITE, tone * s.span(0.85, 1.12)), 1, unit(add(o, [0, 0.5, 0]))); }
  }
}

/** A pine of a hundred years: a bare stem, grey plates below and the red of a fox above, stubs of lost branches, and a flat crown far up. */
export function oldPine(s: Sprout): void {
  const a0 = s.random() * TAU, stem = (y: number): Vec3 => [Math.cos(a0) * 0.0045 * y * y + Math.sin(y * 0.55) * 0.13, y, Math.sin(a0) * 0.0045 * y * y + Math.cos(y * 0.5) * 0.1 - 0.1], lower = [0.12, 1, 2, 3].map(stem), upper = [4.9, 6.2, 7.6, 9, 10.2, 11.2].map(stem), clumps: Clump[] = [];
  s.limb([[0, -0.3, 0], ...lower], [0.42, 0.29, 0.248, 0.232, 0.22], [0.19, 0.145, 0.115], { sides: 11, bark: 'fissured', gnarl: 1.3 });
  // Where the plates end the bark turns red, a little more with every metre.
  ([[3, 3.7, [0.225, 0.155, 0.115]], [3.7, 4.35, [0.265, 0.163, 0.108]], [4.35, 4.95, [0.31, 0.17, 0.1]]] as const).forEach(([from, to, color], i) => s.limb([stem(from - 0.05), stem((from + to) / 2), stem(to)], [0.221 - i * 0.007, 0.217 - i * 0.007, 0.213 - i * 0.007], color, { sides: 11, bark: 'fissured', gnarl: 1.2 }));
  for (let i = 0; i < 34; i++) { const t = i / 33, y = 7.9 + 4.1 * t, a = i * GOLDEN + a0, r = (0.6 + 2.35 * Math.sin(Math.PI * (0.2 + t * 0.7))) * s.span(0.5, 1), c = stem(Math.min(11.2, y)); clumps.push({ at: [c[0] + Math.cos(a) * r, y + r * 0.1, c[2] + Math.sin(a) * r], radius: scale([0.86, 0.36, 0.86], s.span(0.78, 1.25)) }); }
  branches(s, upper, clumps, { radius: 0.196, color: [0.35, 0.178, 0.092], bark: 'fissured', sides: 9, flare: 1, crooked: 0.13 });
  for (let i = 0; i < 9; i++) { const y = 3.1 + i * 0.52, c = stem(y), o = out(i * GOLDEN + a0, 0.18), long = i % 4 === 1 ? s.span(0.7, 1.3) : s.span(0.16, 0.45); s.limb([c, add(c, scale(o, 0.24)), add(c, add(scale(o, 0.24 + long * 0.6), [0, -0.05 * long, 0])), add(c, add(scale(o, 0.24 + long), [0, 0.02, 0]))], [0.045, 0.034, 0.024, 0.012], [0.2, 0.165, 0.14], { sides: 5, bark: 'plain' }); }
  twigs(s, clumps, { count: 1750, picture: 'brush', leaf: 0.115, lift: 0.8, heart: (p) => [p[0] * 0.6, p[1] - 0.9, p[2] * 0.6], deep: [0.58, 0.65, 0.58], fresh: [1.15, 1.14, 1.04], gloss: 0.3, dark: 0.4, sway: 0.04 });
}

/** A leek as it stands in its row: a white shank, leaves in one plane like a fan, folded along the middle, their ends hanging. */
export function leek(s: Sprout): void {
  const a = s.random() * TAU, fan = out(a), side: Vec3 = [-fan[2], 0, fan[0]];
  s.limb([[0, -0.06, 0], [0, 0.05, 0], [0, 0.17, 0]], [0.018, 0.017, 0.019], [0.62, 0.66, 0.42], { sides: 8, gloss: 0.4 });
  for (let i = 0; i < 11; i++) { const q = i % 2 ? 1 : -1, k = i / 10, rise = 0.5 + 0.95 * k, p: Vec3 = [fan[0] * q * 0.01, 0.1 + 0.075 * k, fan[2] * q * 0.01], dir = unit(add(scale(fan, q * Math.cos(rise)), add([0, Math.sin(rise), 0], scale(side, s.span(-0.12, 0.12))))), up = unit(add(scale(fan, -q * Math.sin(rise)), [0, Math.cos(rise), 0])); s.blade(p, dir, up, s.span(0.34, 0.46) * (1.02 - 0.22 * k), 0.036 - 0.01 * k, { shape: 'gutter', bend: 1.5 - 0.95 * k, fold: 0.55, lean: 0.15, gloss: 0.32, through: 0.3, sway: [0.002, 0.014], root: 0.85, base: [1.3, 1.24, 0.85] }, tinted(i === 0 ? [1.8, 1.35, 0.75] : blend([0.84, 0.88, 0.86], [1.1, 1.08, 1.04], k), s.span(0.9, 1.08)), 0.72 + 0.28 * k, unit(add(up, [0, 0.4, 0]))); }
}

/** A short side shoot of a tree trained on a wall: a rosette of leaves on old knobbly wood. */
export function spur(s: Sprout): void { shoot(s, 40, (p, dir, up, tint, lit, canopy) => s.blade(p, dir, up, s.span(0.07, 0.1) * s.rich ** -0.3, 0.05 * s.rich ** -0.3, { ...LEAFY, shape: 'leaf', gloss: 0.6, bend: 0.4, mass: true, sway: [0.002, 0.008] }, tint, lit, canopy)); }
export function figSpur(s: Sprout): void { shoot(s, 13, (p, dir, up, tint, lit, canopy) => lobed(s, p, dir, up, s.span(0.1, 0.15) * s.rich ** -0.3, 5, { ...LEAFY, shape: 'leaf', gloss: 0.38, fold: 0.12, bend: 0.35, mass: true, sway: [0.002, 0.01] }, tint, lit, canopy)); }
function shoot(s: Sprout, leaves: number, draw: (p: Vec3, dir: Vec3, up: Vec3, tint: Rgb, lit: number, canopy: Vec3) => void): void {
  for (let k = 0; k < 3; k++) { const o = out(k * 2.1 + s.random()); s.limb([[0, 0.02, 0], [o[0] * 0.05, 0.07, o[2] * 0.05], [o[0] * 0.075, 0.17, o[2] * 0.075]], [0.009, 0.007, 0.003], [0.2, 0.155, 0.12], { sides: 4, bark: 'plain' }); }
  const n = s.many(leaves); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, o = out(i * GOLDEN, s.span(-0.35, 0.5)), k = s.random(), p: Vec3 = [o[0] * (0.035 + 0.07 * k), 0.03 + 0.2 * t, o[2] * (0.035 + 0.07 * k)]; draw(p, unit(add(o, [0, s.span(-0.75, 0.05), 0])), unit(add([0, 0.75, 0], scale([o[0], 0, o[2]], 1))), tinted(blend([0.6, 0.67, 0.54], [1.15, 1.12, 0.98], 0.4 * k + 0.6 * t), s.span(0.86, 1.13)), 0.5 + 0.3 * k + 0.2 * t, unit(add(o, [0, 0.6, 0]))); }
}
