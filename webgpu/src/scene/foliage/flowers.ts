import { add, cross, lerp, scale, subtract, unit, type Vec3 } from '../geometry/MeshBuilder';
import { BLOOM, FIXED, LEAF } from './meshlets';
import { bell, domed, floret, open, pinnate, spike, spires } from './shrubs';
import { blend, tinted, WHITE, type Look, type Rgb, type Sprout } from './sprout';
import { cardOf } from './trees';

const TAU = 2 * Math.PI, GOLDEN = 2.399963, UP: Vec3 = [0, 1, 0];
const STEM: Rgb = [0.13, 0.22, 0.06], GOLD: Rgb = [0.72, 0.42, 0.04];
const LEAFY: Look = { shape: 'lance', bend: 0.5, fold: 0.3, lean: 0.4, gloss: 0.3, through: 0.6, sway: [0.004, 0.014], root: 0.7, mass: true };
const PETAL: Look = { shape: 'petal', role: BLOOM, bend: -0.5, lean: 0.25, gloss: 0.15, through: 0.65, sway: [0.018, 0.022], root: 0.78 };
const out = (a: number): Vec3 => [Math.cos(a), 0, Math.sin(a)];

/** Low leaves around the foot of a clump. */
export function foot(s: Sprout, n: number, radius: number, height: number, length: number, width: number, look: Look = LEAFY): void {
  const count = s.many(n), size = s.rich ** -0.4;
  for (let i = 0; i < count; i++) { const k = (i + 0.5) / count, a = i * GOLDEN, o = out(a), r = radius * Math.sqrt(k), y = height * (1 - k * 0.75) * s.span(0.25, 1), rise = 1.1 - 0.8 * k + s.span(-0.3, 0.3); s.blade([o[0] * r * 0.8, y * 0.75, o[2] * r * 0.8], unit([o[0] * Math.cos(rise) + s.span(-0.3, 0.3), Math.sin(rise), o[2] * Math.cos(rise) + s.span(-0.3, 0.3)]), unit(add(UP, scale(o, -0.4))), length * size * s.span(0.75, 1.2), width * size, look, tinted(blend([0.62, 0.68, 0.55], [1.2, 1.12, 1], y / height * s.span(0.6, 1)), s.span(0.86, 1.14)), 0.4 + 0.6 * Math.min(1, y / height + k * 0.3), unit(add(scale(o, 0.7), UP))); }
}
/** A stem from the clump to a bloom, with a slight bow. Returns the direction it ends in. */
export function stem(s: Sprout, from: Vec3, to: Vec3, thick: number, sway: number, color: Rgb = STEM): Vec3 {
  const d = subtract(to, from), mid: Vec3 = [from[0] + d[0] * 0.3, from[1] + d[1] * 0.55, from[2] + d[2] * 0.3];
  s.limb([from, mid, to], [thick * 1.15, thick, thick * 0.85], color, { sides: 4, sway, stalk: true });
  return unit(subtract(to, mid));
}

export function lavender(s: Sprout): void {
  const size = s.rich ** -0.35, shoots = s.many(330);
  // A dome of narrow gray leaves, dark inside; from afar, twigs of them.
  s.near(() => { for (let i = 0; i < shoots; i++) {
    const d = domed(shoots, i, -0.05), k = 0.72 + 0.28 * s.random(), p: Vec3 = [d[0] * 0.25 * k, 0.04 + Math.max(0, d[1]) * 0.24 * k, d[2] * 0.25 * k], dir = unit(add(d, [0, 0.75, 0])), tone = s.span(0.84, 1.16), lit = 0.35 + 0.65 * (k - 0.72) / 0.28;
    for (let j = 0; j < 4; j++) s.blade(p, unit(add(dir, scale(s.way(), 0.5))), unit(add(d, scale(s.way(), 0.4))), s.span(0.055, 0.08) * size, 0.0088 * size, { ...LEAFY, shape: 'spine', gloss: 0.15, through: 0.35, lean: 0.6, sway: [0.004, 0.01] }, tinted(blend([0.6, 0.66, 0.58], [1.16, 1.14, 1.1], lit * s.span(0.6, 1)), tone), lit, unit(add(d, [0, 0.35, 0])));
  } });
  s.far(() => {
    const look = cardOf({ picture: 'sprig', gloss: 0.15 }, 0.01), n = 30;
    for (let i = 0; i < n; i++) { const d = domed(n, i, 0), k = s.span(0.8, 1.05), lit = 0.45 + 0.55 * d[1], size = s.span(0.17, 0.22), up = unit(add([-d[0] * d[1], 1.04 - d[1] * d[1], -d[2] * d[1]], scale(s.way(), 0.4))); s.blade(add([d[0] * 0.23 * k, 0.05 + Math.max(0, d[1]) * 0.25 * k, d[2] * 0.23 * k], scale(up, size * 0.55)), scale(up, -1), unit(add(d, scale(s.way(), 0.35))), size, size, look[i % 2]!, tinted(blend([0.7, 0.76, 0.68], [1.16, 1.14, 1.1], lit), s.span(0.88, 1.12)), 0.5 + 0.5 * lit, unit(add(d, [0, 0.35, 0]))); }
  });
  const spikes = s.many(112);
  for (let i = 0; i < spikes; i++) {
    const d = domed(spikes, i, 0.12), h = s.span(0.88, 1.08), root: Vec3 = [d[0] * 0.2, 0.18, d[2] * 0.2], top: Vec3 = [d[0] * 0.35 * h, 0.2 + (0.22 + 0.18 * d[1]) * h, d[2] * 0.35 * h], dir = unit(subtract(top, [root[0], 0.1, root[2]])), tone = s.span(0.82, 1.18), long = s.span(0.055, 0.085), n = 14;
    s.slim(() => s.blade(root, subtract(top, root), d, Math.hypot(...subtract(top, root)), 0.0032, { shape: 'stalk', role: LEAF, bend: -0.12, lean: 0.5, gloss: 0.1, through: 0.2, sway: [0.004, 0.03], root: 0.7 }, [0.95, 1.05, 0.72], 0.9, d));
    // Whorls of small dark buds, open florets between them.
    const far = (pieces: number) => (): void => spike(s, add(top, scale(dir, long * -0.14)), dir, long * 1.24, pieces > 1 ? 0.0205 : 0.027, i * 2.1, tinted([0.9, 0.83, 0.92], tone), 0.95, [0.03, 0.034], unit(add(d, [0, 0.4, 0])), pieces);
    s.far(far(3), far(1));
    s.near(() => { for (let j = 0; j < n; j++) { const t = j / (n - 1), a = j * GOLDEN, side = unit(cross(dir, [1, 0, 0.3])), over = cross(side, dir), o = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))), p = add(top, scale(dir, long * t - 0.006)); s.blade(p, unit(add(o, scale(dir, 0.9))), unit(add(dir, scale(o, -0.5))), 0.0155 * size * (1.15 - 0.45 * t), 0.0125 * size, { shape: 'diamond', role: BLOOM, fold: 0.5, lean: 0.45, gloss: 0.05, through: 0.45, sway: [0.03, 0.034], root: 0.6, mass: true }, tinted(j % 3 ? [0.76, 0.7, 0.82] : [1.38, 1.28, 1.3], tone), 0.8 + 0.2 * t, unit(add(o, [0, 0.4, 0]))); } });
  }
}
/** A low clump of many slim spikes, each a stack of whorls of small two-lipped florets. */
export function salvia(s: Sprout): void {
  foot(s, 150, 0.2, 0.24, 0.07, 0.024, { ...LEAFY, mass: false });
  const spikes = s.many(30);
  for (let i = 0; i < spikes; i++) {
    const d = domed(spikes, i, 0.3), h = s.span(0.84, 1.08), root: Vec3 = [d[0] * 0.09, 0.06, d[2] * 0.09], top: Vec3 = [d[0] * 0.19 * h, (0.26 + 0.24 * d[1]) * h, d[2] * 0.19 * h], low = lerp(root, top, 0.42), dir = unit(subtract(top, low)), side = unit(cross(dir, [1, 0, 0.3])), over = cross(side, dir), tone = s.span(0.82, 1.16), whorls = 12;
    s.slim(() => s.blade(root, subtract(top, root), d, Math.hypot(...subtract(top, root)), 0.0034, { shape: 'stalk', role: LEAF, bend: -0.06, lean: 0.5, gloss: 0.1, through: 0.2, sway: [0.002, 0.028], root: 0.7 }, [0.7, 0.62, 0.8], 0.9, d));
    s.near(() => { for (let j = 0; j < whorls; j++) for (let k = 0; k < 5; k++) {
      const t = j / whorls, a = j * 0.63 + k * TAU / 5, o = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))), open = t < 0.7, size = (open ? 0.0175 : 0.0125) * (1.1 - 0.5 * t) * s.rich ** -0.3;
      s.blade(add(lerp(low, top, t), scale(o, 0.002)), unit(add(o, scale(dir, open ? 0.35 : 0.9))), unit(add(dir, scale(o, -0.35))), size, size * (open ? 0.72 : 0.5), { shape: 'kite', role: BLOOM, fold: 0.5, bend: open ? 0.7 : 0.1, lean: 0.4, gloss: 0.08, through: 0.55, sway: [0.014 + 0.014 * t, 0.016 + 0.014 * t], root: 0.62, mass: true }, tinted(open ? (k + j) % 3 ? WHITE : [1.22, 1.14, 1.16] : [0.62, 0.62, 0.72], tone * s.span(0.9, 1.1)), 0.72 + 0.28 * t, unit(add(o, [0, 0.45, 0])));
    } });
  }
  const clump = (cards: number, wide: number) => (): void => { for (let i = 0; i < cards; i++) { const d = domed(cards, i, 0.35); spires(s, [d[0] * 0.08, 0.1, d[2] * 0.08], unit([d[0] * 0.3, 1, d[2] * 0.3]), (0.3 + 0.16 * d[1]) * s.span(0.92, 1.08), wide, i * GOLDEN, tinted([0.92, 0.88, 0.95], s.span(0.84, 1.14)), [0.02, 0.03]); } };
  s.far(clump(9, 0.24), clump(4, 0.34));
}
/** Tall spires, packed with open florets that have a pale eye, with buds at the tip. */
export function delphinium(s: Sprout): void {
  foot(s, 46, 0.24, 0.55, 0.13, 0.085, { ...LEAFY, shape: 'broad', mass: false });
  for (let i = 0; i < 6; i++) {
    const a = i * GOLDEN, r = i === 0 ? 0.02 : s.span(0.08, 0.17), h = (i === 0 ? 1.4 : s.span(1, 1.3)), root: Vec3 = [Math.cos(a) * r * 0.5, 0, Math.sin(a) * r * 0.5], low: Vec3 = [Math.cos(a) * r, h * 0.42, Math.sin(a) * r], top: Vec3 = [Math.cos(a) * r * 1.35, h, Math.sin(a) * r * 1.35], tone = s.span(0.86, 1.12), n = 44, dir = unit(subtract(top, low));
    s.limb([root, low, top], [0.006, 0.005, 0.0015], STEM, { sides: 5, sway: 0.05 });
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n, b = j * GOLDEN, o = unit(add(out(b), scale(dir, 0.25 + t * 0.7))), p = add(lerp(low, top, t), scale(o, 0.012 + 0.02 * (1 - t))), size = 0.029 * (1 - t) ** 0.55 + 0.006, sway: [number, number] = [0.02 + 0.03 * t, 0.024 + 0.03 * t];
      if (t > 0.86) { s.ball(p, [size * 0.7, size, size * 0.7], [0.8, 1, 0.9], { role: BLOOM, axis: o, sides: 4, rings: 2, sway: sway[0], shade: 0.8 }); continue; }
      const own = tone * s.span(0.86, 1.12), lit = 0.7 + 0.3 * t;
      s.near(() => { bell(s, p, o, size, 5, tinted(j % 4 ? WHITE : [1.12, 1.02, 1.1], own), lit, 0.85, { ...PETAL, shape: 'petal', bend: -0.35, gloss: 0.1, root: 0.7, sway }); for (let k = 0; k < 2; k++) s.blade(add(p, scale(o, size * 0.1)), unit(add(o, scale(s.way(), 0.5))), s.way(), size * 0.42, size * 0.3, { ...PETAL, shape: 'kite', gloss: 0, sway }, [1.9, 1.85, 1.7], lit); });
    }
  }
  const clump = (cards: number) => (): void => { for (let i = 0; i < cards; i++) { const o = out(i * GOLDEN); spires(s, [o[0] * 0.07, 0.2, o[2] * 0.07], unit([o[0] * 0.09, 1, o[2] * 0.09]), 1.12, 0.62, i * Math.PI / cards, tinted(WHITE, s.span(0.86, 1.06)), [0.02, 0.05]); } };
  s.far(clump(4), clump(2));
}
export function allium(s: Sprout): void {
  for (let i = 0; i < 12; i++) { const a = i * GOLDEN, o = out(a); s.blade([o[0] * 0.03, 0, o[2] * 0.03], unit([o[0] * 0.5, 1.1, o[2] * 0.5]), unit([-o[0], 0.4, -o[2]]), s.span(0.24, 0.34), 0.022, { ...LEAFY, shape: 'strap', bend: 1.1, mass: false }, tinted(WHITE, s.span(0.86, 1.12)), 0.85, unit(add(o, UP))); }
  for (let i = 0; i < 4; i++) {
    const a = i * GOLDEN + 0.4, r = i === 0 ? 0.02 : 0.1, h = [0.8, 0.7, 0.62, 0.52][i]!, c: Vec3 = [Math.cos(a) * r, h, Math.sin(a) * r], size = 0.05 - i * 0.005, n = s.many(82);
    stem(s, [Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02], add(c, [0, -size * 0.3, 0]), 0.0032, 0.035);
    s.ball(c, size * 0.45, [0.4, 0.5, 0.3], { role: BLOOM, sides: 6, rings: 3, shade: 0.4, gloss: 0, sway: 0.035 });
    for (let j = 0; j < n; j++) { const f = domed(n, j, -1), p = add(c, scale(f, size)); s.blade(add(c, scale(f, size * 0.4)), f, s.way(), size * 0.6, 0.0012, { shape: 'spine', role: LEAF, gloss: 0, through: 0.2, sway: [0.035, 0.036], root: 0.5, mass: true }, [1, 0.9, 1], 0.6, f); floret(s, p, f, 0.0105 * s.rich ** -0.4, tinted(WHITE, s.span(0.8, 1.2)), 0.72 + 0.28 * f[1]); }
  }
}
export function daisy(s: Sprout): void {
  foot(s, 230, 0.25, 0.22, 0.062, 0.019);
  const heads = 27;
  for (let i = 0; i < heads; i++) {
    const d = domed(heads, i, 0.2), h = s.span(0.86, 1.08), top: Vec3 = [d[0] * 0.21 * h, 0.17 + 0.2 * d[1] * h, d[2] * 0.21 * h], dir = stem(s, [d[0] * 0.08, 0.04, d[2] * 0.08], top, 0.0016, 0.03), face = unit(add(add(dir, [0, 0.5, 0]), scale(d, 0.35))), size = s.span(0.024, 0.031), rays = 15, side = unit(cross(face, [1, 0, 0.2])), over = cross(side, face), tone = s.span(0.94, 1.06), sway: [number, number] = [0.03, 0.033];
    s.far(() => open(s, top, face, size * 1.12, tinted(WHITE, tone * 0.97), sway));
    s.near(() => { for (let k = 0; k < rays; k++) { const a = k / rays * TAU + s.span(-0.06, 0.06), o = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))); s.blade(add(top, scale(o, size * 0.28)), unit(add(o, scale(face, 0.12))), face, size * s.span(0.92, 1.06), size * 0.36, { shape: 'ray', role: BLOOM, bend: 0.25, lean: 0.35, gloss: 0.1, through: 0.6, sway, root: 0.82 }, tinted(WHITE, tone * s.span(0.94, 1.04)), 1, face); } });
    s.ball(top, [size * 0.36, size * 0.2, size * 0.36], GOLD, { axis: face, sides: 8, rings: 4, sway: 0.03, gloss: 0.1 });
  }
}
export function tulip(s: Sprout): void {
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = i * GOLDEN, r = 0.15 * Math.sqrt(i / n), at: Vec3 = [Math.cos(a) * r, 0, Math.sin(a) * r], h = s.span(0.33, 0.4), top: Vec3 = [at[0] * 1.35 + s.span(-0.02, 0.02), h, at[2] * 1.35 + s.span(-0.02, 0.02)], dir = stem(s, at, top, 0.0034, 0.022, [0.2, 0.3, 0.12]), size = s.span(0.046, 0.056), side = unit(cross(dir, [1, 0, 0.2])), over = cross(side, dir), tone = s.span(0.88, 1.1), b0 = s.random() * TAU;
    // Six petals in two turns make a cup.
    for (let k = 0; k < 6; k++) { const b = b0 + k * TAU / 6, o = add(scale(side, Math.cos(b)), scale(over, Math.sin(b))), inner = k % 2; s.blade(add(top, scale(o, size * 0.06)), unit(add(scale(o, 0.72 - inner * 0.1), scale(dir, 0.75))), unit(subtract(scale(dir, 0.6), o)), size * 1.12, size * 0.86, { ...PETAL, shape: 'pad', bend: -0.95, lean: 0.12, gloss: 0.4, root: 0.7, base: [1.05, 1.1, 0.9], sway: [0.022, 0.026] }, tinted(WHITE, tone * (inner ? 0.88 : 1.05)), 1, unit(add(o, scale(dir, 0.5)))); }
    s.ball(add(top, scale(dir, size * 0.2)), [0.005, 0.011, 0.005], [0.35, 0.36, 0.1], { axis: dir, sides: 5, rings: 3, sway: 0.022 });
    for (let k = 0; k < 3; k++) { const b = a + k * 2.2, o = out(b); s.blade([at[0] + o[0] * 0.008, 0, at[2] + o[2] * 0.008], unit([o[0] * 0.3, 1, o[2] * 0.3]), unit([-o[0], 0.3, -o[2]]), s.span(0.2, 0.28), 0.042, { ...LEAFY, shape: 'gutter', fold: 0.35, bend: 0.5, gloss: 0.3, through: 0.4, mass: false }, tinted(WHITE, s.span(0.86, 1.1)), 0.8, unit(add(o, UP))); }
  }
}
export function zinnia(s: Sprout): void {
  foot(s, 210, 0.25, 0.27, 0.068, 0.031);
  const heads = 19;
  for (let i = 0; i < heads; i++) {
    const d = domed(heads, i, 0.2), h = s.span(0.86, 1.08), top: Vec3 = [d[0] * 0.2 * h, 0.2 + 0.19 * d[1] * h, d[2] * 0.2 * h], dir = stem(s, [d[0] * 0.08, 0.05, d[2] * 0.08], top, 0.0022, 0.026), face = unit(add(add(dir, [0, 0.5, 0]), scale(d, 0.4))), size = s.span(0.027, 0.038), side = unit(cross(face, [1, 0, 0.2])), over = cross(side, face), tone = s.span(0.86, 1.1);
    s.far(() => open(s, top, face, size * 0.98, tinted([1, 1.05, 1], tone * 0.94), [0.026, 0.028]));
    s.near(() => { for (const [turn, reach, rise, count] of [[0, 1, -0.02, 13], [0.24, 0.82, 0.2, 11], [0.5, 0.58, 0.48, 9]] as const) for (let k = 0; k < count; k++) { const a = turn + k / count * TAU + s.span(-0.05, 0.05), o = add(scale(side, Math.cos(a)), scale(over, Math.sin(a))); s.blade(add(top, scale(face, size * (0.05 + rise * 0.22))), unit(add(o, scale(face, rise))), face, size * reach * s.span(0.94, 1.05), size * 0.46 * reach ** 0.4, { ...PETAL, shape: 'ray', bend: 0.35, lean: 0.4, root: 0.6, sway: [0.026, 0.028] }, tinted([1, 1 + rise * 0.18, 1], tone * (0.9 + rise * 0.28) * s.span(0.94, 1.05)), 1, face); } });
    s.ball(add(top, scale(face, size * 0.1)), [size * 0.24, size * 0.2, size * 0.24], [0.4, 0.2, 0.03], { axis: face, sides: 7, rings: 4, sway: 0.026, gloss: 0.05 });
  }
}
export function iris(s: Sprout): void {
  for (let i = 0; i < 24; i++) { const a = i * GOLDEN, r = 0.11 * Math.sqrt((i + 0.5) / 24), o = out(a), fan = s.span(-0.1, 0.1); s.blade([o[0] * r, -0.02, o[2] * r], unit([o[0] * 0.18 + fan, 1, o[2] * 0.18]), unit([o[2], 0.05, -o[0]]), s.span(0.42, 0.66), 0.026, { ...LEAFY, shape: 'gutter', fold: 0.12, bend: 0.08 + s.random() * 0.3, lean: 0.35, mass: false, sway: [0, 0.03] }, tinted(WHITE, s.span(0.84, 1.12)), 0.9, unit(add(o, [0, 0.5, 0]))); }
  for (let i = 0; i < 5; i++) {
    const a = i * GOLDEN + 1, r = 0.07, top: Vec3 = [Math.cos(a) * r, s.span(0.58, 0.72), Math.sin(a) * r], tone = s.span(0.88, 1.1); stem(s, [Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03], top, 0.0035, 0.03);
    for (let k = 0; k < 3; k++) { const b = a + k * TAU / 3, o = out(b), q = out(b + Math.PI / 3); s.blade(top, unit([o[0], 0.75, o[2]]), unit([-o[0] * 0.6, 1, -o[2] * 0.6]), 0.082, 0.05, { ...PETAL, shape: 'pad', bend: 2.1, lean: 0.2, base: [1.6, 1.5, 0.35], sway: [0.03, 0.034] }, tinted(WHITE, tone), 1, unit(add(o, UP))); s.blade(top, unit([q[0] * 0.35, 1, q[2] * 0.35]), unit([-q[0], 0.35, -q[2]]), 0.07, 0.042, { ...PETAL, shape: 'pad', bend: -0.7, lean: 0.2, sway: [0.03, 0.034] }, tinted([1.2, 1.18, 1.1], tone), 1, unit(add(q, UP))); }
  }
}
/** Floating round leaves and cups of petals. The water is at y = 0. */
export function waterLily(s: Sprout): void {
  const pads = 10, slices = 13;
  for (let i = 0; i < pads; i++) {
    const a = i * GOLDEN, r = 0.42 * Math.sqrt((i + 0.4) / pads), size = s.span(0.09, 0.15), slit = s.random() * TAU, tone = s.span(0.84, 1.12), c: Vec3 = [Math.cos(a) * r, 0.005 + i * 0.0015, Math.sin(a) * r], open = (TAU - 0.34) / slices;
    for (let k = 0; k < slices; k++) { const o = out(slit + 0.17 + (k + 0.5) * open); s.blade(c, unit([o[0], 0.02, o[2]]), UP, size, 2 * size * Math.tan(open / 2) * 1.02, { shape: 'wedge', lean: 0.85, gloss: 0.9, through: 0.1, sway: [0, 0], root: 0.94, base: [1.12, 1.1, 1] }, tinted(WHITE, tone), 1); }
  }
  for (let i = 0; i < 3; i++) { const a = i * GOLDEN + 0.9, c: Vec3 = [Math.cos(a) * 0.24, 0.02, Math.sin(a) * 0.24]; for (const [count, open, size] of [[9, 0.95, 0.062], [8, 0.62, 0.056], [6, 0.34, 0.045]] as const) for (let k = 0; k < count; k++) { const b = k / count * TAU + open * 3, o = out(b); s.blade(c, unit([o[0] * open, 1.02 - open * 0.75, o[2] * open]), unit([-o[0] * (1 - open), 1, -o[2] * (1 - open)]), size, size * 0.42, { ...PETAL, shape: 'lance', bend: -0.5, lean: 0.25, through: 0.7, sway: [0, 0], root: 0.85 }, tinted(WHITE, 0.95 + (1 - open) * 0.1), 1, unit(add(o, UP))); } s.ball(add(c, [0, 0.014, 0]), [0.011, 0.012, 0.011], [0.8, 0.5, 0.05], { sides: 7, rings: 4 }); }
}

/** Arching fronds of paired leaflets, longest a third of the way out. */
export function fern(s: Sprout): void {
  const fronds = 15;
  for (let i = 0; i < fronds; i++) {
    const k = (i + 0.5) / fronds, a = i * GOLDEN, o = out(a), side: Vec3 = [-o[2], 0, o[0]], rise = 1.4 - 0.62 * k, long = s.span(0.64, 0.8) * (0.9 + 0.1 * k), sag = 0.4 + 0.5 * k, at = (t: number): Vec3 => [o[0] * long * Math.cos(rise) * t * (0.9 + 0.2 * t), 0.03 + long * Math.sin(rise) * t - sag * long * 0.5 * t ** 2.2, o[2] * long * Math.cos(rise) * t * (0.9 + 0.2 * t)], n = s.many(21), tone = s.span(0.86, 1.14), size = s.rich ** -0.7;
    s.limb([at(0), at(0.33), at(0.67), at(1)], [0.0035, 0.0028, 0.002, 0.0008], [0.16, 0.2, 0.06], { sides: 3, sway: 0.03 });
    for (let j = 0; j < n; j++) { const t = 0.12 + 0.88 * (j + 0.5) / n, p = at(t), along = unit(subtract(at(Math.min(1, t + 0.04)), at(t - 0.04))), up = cross(side, along)[1] > 0 ? cross(side, along) : scale(cross(side, along), -1), w = 0.135 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)) ** 0.8 + 0.008, move: [number, number] = [0.03 * t, 0.03 * t + 0.006];
      for (const q of [1, -1]) {
        const d = unit(add(add(scale(side, q), scale(along, 0.35)), scale(up, 0.06))), color = tinted(blend([0.78, 0.82, 0.7], [1.2, 1.14, 1], t), tone * s.span(0.94, 1.06)), lit = (0.45 + 0.55 * t) * (0.8 + 0.2 * (1 - k));
        s.blade(p, d, up, w, 0.031 * size, { shape: 'kite', bend: 0.45, fold: 0.12, lean: 0.35, gloss: 0.3, through: 0.72, sway: move, root: 0.85 }, color, lit, unit(add(up, scale(o, 0.3))));
        // Each leaflet is cut into lobes; one diamond makes the two that face each other.
        for (let g = 0; g < 4; g++) { const f = 0.2 + g * 0.2, l = 0.04 * (1.1 - f * 0.7) * size; s.blade(add(p, add(scale(d, w * f), scale(along, -l / 2))), unit(add(along, scale(d, 0.12))), up, l, 0.0125 * size, { shape: 'diamond', bend: 0.3, lean: 0.35, gloss: 0.3, through: 0.72, sway: move, root: 0.95, fine: true }, color, lit, up); }
      }
    }
  }
}
export function hosta(s: Sprout): void {
  const n = 34;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, a = i * GOLDEN, o = out(a), h = 0.32 * (1 - k) ** 0.6 + 0.06, r = 0.05 + 0.2 * k ** 0.8, hub: Vec3 = [o[0] * r, h, o[2] * r], size = s.span(0.16, 0.21) * (0.82 + 0.18 * k), rise = 0.6 - 0.75 * k, dir = unit([o[0] * Math.cos(rise), Math.sin(rise), o[2] * Math.cos(rise)]);
    s.limb([[o[0] * 0.02, 0, o[2] * 0.02], add(lerp([0, 0, 0], hub, 0.55), [0, 0.03, 0]), hub], [0.005, 0.004, 0.0035], [0.2, 0.3, 0.09], { sides: 4, sway: 0.006 });
    s.blade(hub, dir, unit([-o[0] * Math.sin(rise), Math.cos(rise), -o[2] * Math.sin(rise)]), size, size * 0.72, { shape: 'heart', bend: 0.85, fold: 0.3, lean: 0.22, gloss: 0.5, through: 0.55, sway: [0.004, 0.012], root: 0.78 }, tinted(blend([0.86, 0.9, 0.85], [1.12, 1.08, 1], 1 - k), s.span(0.9, 1.1)), 0.55 + 0.45 * (1 - k * 0.5), unit(add(UP, scale(o, 0.4))));
  }
  for (let i = 0; i < 2; i++) { const a = i * 2.6 + 0.5, top: Vec3 = [Math.cos(a) * 0.12, 0.52, Math.sin(a) * 0.12]; stem(s, [0, 0.05, 0], top, 0.0025, 0.03); for (let j = 0; j < 8; j++) { const o = out(j * GOLDEN); bell(s, add(top, [o[0] * 0.012, -0.018 * j, o[2] * 0.012]), unit([o[0], -0.55, o[2]]), 0.026, 5, WHITE, 0.95, 0.32); } }
}
export function vinca(s: Sprout): void {
  const n = s.many(430), size = s.rich ** -0.45;
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, a = i * GOLDEN, r = 0.32 * Math.sqrt(k), lift = s.random(), y = 0.02 + (0.17 - 0.09 * k) * lift, o = out(a + s.span(-0.8, 0.8)), rise = s.span(-0.1, 0.75); s.blade([Math.cos(a) * r, y, Math.sin(a) * r], unit([o[0] * Math.cos(rise), Math.sin(rise), o[2] * Math.cos(rise)]), unit([-o[0] * rise * 0.5, 1, -o[2] * rise * 0.5]), s.span(0.034, 0.048) * size, 0.022 * size, { ...LEAFY, gloss: 0.75, through: 0.4, lean: 0.45, sway: [0.001, 0.005] }, tinted(blend([0.58, 0.64, 0.55], [1.22, 1.18, 1], lift), s.span(0.86, 1.14)), 0.38 + 0.62 * lift, unit([Math.cos(a) * k * 0.6, 1, Math.sin(a) * k * 0.6])); }
  for (let i = 0; i < 11; i++) { const a = i * GOLDEN + 0.7, r = 0.27 * Math.sqrt((i + 0.5) / 11), p: Vec3 = [Math.cos(a) * r, 0.17 - 0.1 * (r / 0.27) ** 2 + 0.02, Math.sin(a) * r]; const face = unit([Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35]), tint = tinted(WHITE, s.span(0.9, 1.12)); s.far(() => open(s, p, face, 0.0155, tint, [0.004, 0.005])); s.near(() => bell(s, p, face, 0.0145, 5, tint, 1, 0.95, { ...PETAL, sway: [0.004, 0.005] })); }
}
export function sedum(s: Sprout): void {
  const shoots = s.many(120), size = s.rich ** -0.45;
  for (let i = 0; i < shoots; i++) { const k = (i + 0.5) / shoots, a = i * GOLDEN, r = 0.24 * Math.sqrt(k), h = (0.11 - 0.05 * k) * s.span(0.7, 1.1), c: Vec3 = [Math.cos(a) * r, h, Math.sin(a) * r], tone = s.span(0.84, 1.16), color: Rgb = s.random() < 0.22 ? [1.7, 0.92, 0.9] : WHITE; for (let j = 0; j < 7; j++) { const b = j * GOLDEN, o = out(b), t = j / 7; s.blade(add(c, [0, -0.018 * (1 - t), 0]), unit([o[0], 0.3 + t * 1.6, o[2]]), unit([-o[0] * 0.5, 1, -o[2] * 0.5]), 0.02 * size * (1.15 - t * 0.4), 0.0105 * size, { shape: 'kite', bend: -0.5, fold: 0.35, lean: 0.4, gloss: 0.45, through: 0.2, sway: [0, 0.001], root: 0.62, mass: true }, tinted(blend(color, [1.15, 1.12, 1], t), tone), 0.5 + 0.5 * t, unit(add(UP, scale(o, 0.4)))); } }
  for (let i = 0; i < 7; i++) { const a = i * GOLDEN + 0.3, r = 0.19 * Math.sqrt((i + 0.5) / 7), top: Vec3 = [Math.cos(a) * r, 0.155, Math.sin(a) * r]; stem(s, [top[0], 0.05, top[2]], top, 0.0022, 0.005, [0.24, 0.24, 0.1]); for (let j = 0; j < 12; j++) { const b = j * GOLDEN, q = 0.019 * Math.sqrt((j + 0.5) / 12); floret(s, add(top, [Math.cos(b) * q, 0.004 - q * 0.15, Math.sin(b) * q]), unit([Math.cos(b) * q * 14, 1, Math.sin(b) * q * 14]), 0.0055, tinted(WHITE, s.span(0.86, 1.14)), 1); } }
}
export function echeveria(s: Sprout): void {
  const rosette = (c: Vec3, size: number): void => { const n = 30, tone = s.span(0.9, 1.1); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = i * GOLDEN, o = out(a), rise = 0.12 + 1.25 * t ** 1.1, dir = unit([o[0] * Math.cos(rise), Math.sin(rise), o[2] * Math.cos(rise)]); s.blade(add(c, [0, size * (0.06 + 0.12 * t), 0]), dir, unit([-o[0] * Math.sin(rise), Math.cos(rise), -o[2] * Math.sin(rise)]), size * (1.02 - 0.55 * t), size * (0.58 - 0.24 * t), { shape: 'pad', bend: -0.55, lean: 0.2, gloss: 0.35, through: 0.12, sway: [0, 0], root: 0.5 }, tinted(t < 0.4 ? [1.12, 0.98, 1] : WHITE, tone * s.span(0.95, 1.05)), 0.6 + 0.4 * (1 - t * 0.4), unit(add(UP, scale(o, 0.5)))); } };
  rosette([0, 0.02, 0], 0.115); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; rosette([Math.cos(a) * 0.155, 0, Math.sin(a) * 0.155], s.span(0.055, 0.082)); }
}
export function artemisia(s: Sprout): void {
  const n = s.many(300), size = s.rich ** -0.45;
  for (let i = 0; i < n; i++) { const d = domed(n, i, -0.1), p: Vec3 = [d[0] * 0.22, 0.03 + Math.max(0, d[1]) * 0.17, d[2] * 0.22], dir = unit(add(d, [0, 0.45, 0])), lit = s.random(); for (let k = 0; k < 3; k++) s.blade(p, unit(add(dir, scale(s.way(), 0.55))), unit(add(UP, scale(s.way(), 0.5))), s.span(0.05, 0.075) * size, 0.013 * size, { shape: 'kite', bend: 0.4, fold: 0.3, lean: 0.5, gloss: 0.1, through: 0.35, sway: [0.004, 0.012], root: 0.55, mass: true }, tinted(blend([0.68, 0.72, 0.66], [1.1, 1.1, 1.1], lit), s.span(0.9, 1.1)), 0.5 + 0.5 * lit, unit(add(d, [0, 0.4, 0]))); }
}
export function lettuce(s: Sprout): void {
  for (let i = 0; i < 24; i++) { const t = (i + 0.5) / 24, a = i * GOLDEN, o = out(a), rise = 0.3 + 1.05 * t; for (const q of [-0.28, 0.28]) s.blade([o[0] * 0.02, 0.01 + 0.04 * t, o[2] * 0.02], unit(add([o[0] * Math.cos(rise), Math.sin(rise), o[2] * Math.cos(rise)], scale([-o[2], 0, o[0]], q))), unit([-o[0] * Math.sin(rise), Math.cos(rise), -o[2] * Math.sin(rise)]), s.span(0.14, 0.17) * (1.05 - 0.35 * t), 0.1 * (1.05 - 0.4 * t), { shape: 'round', bend: 0.75 - 1.1 * t, lean: 0.25, gloss: 0.35, through: 0.7, sway: [0, 0.002], root: 0.62, base: [1.25, 1.2, 1.3] }, tinted(blend([0.9, 0.94, 0.8], [1.18, 1.1, 1.05], t), s.span(0.9, 1.1)), 0.7 + 0.3 * t, unit(add(UP, scale(o, 0.4)))); }
}
/** A staked tomato in fruit. */
export function tomato(s: Sprout): void {
  s.limb([[0.02, -0.1, 0], [0.02, 1.0, 0]], [0.007, 0.007], [0.3, 0.21, 0.12], { sides: 5 });
  const at = (t: number): Vec3 => [Math.sin(t * 9) * 0.035, 0.95 * t, Math.cos(t * 9) * 0.035];
  s.limb([0, 0.2, 0.4, 0.6, 0.8, 1].map(at), [0.008, 0.007, 0.006, 0.005, 0.004, 0.002], STEM, { sides: 5, sway: 0.01 });
  for (let i = 0; i < 46; i++) { const t = 0.08 + 0.92 * (i + 0.5) / 46, a = i * GOLDEN, o = out(a); pinnate(s, at(t), unit([o[0], s.span(0.1, 0.6), o[2]]), UP, 0.078 * (1.15 - t * 0.5), 2, { ...LEAFY, bend: 0.8 }, tinted(blend([0.7, 0.75, 0.65], [1.18, 1.1, 1], t), s.span(0.88, 1.12)), 0.5 + 0.5 * t, unit(add(o, [0, 0.6, 0]))); }
  for (let i = 0; i < 11; i++) { const t = 0.18 + 0.55 * i / 11, a = i * 1.9, r = s.span(0.021, 0.032), p = add(at(t), [Math.cos(a) * 0.075, -0.03, Math.sin(a) * 0.075]); s.ball(p, [r, r * 0.88, r], i % 4 === 3 ? [0.55, 2.6, 0.9] : tinted(WHITE, s.span(0.85, 1.1)), { role: BLOOM, sides: 9, rings: 6, gloss: 0.9, sway: 0.008 }); s.blade(add(p, [0, r * 0.85, 0]), [Math.cos(a), 0.1, Math.sin(a)], UP, 0.02, 0.012, { shape: 'kite', role: FIXED, through: 0.2, sway: [0.008, 0.008] }, STEM); }
}
