import { add, curve, lerp, scale, subtract, unit, type Brush, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceDef } from '../../kit';
import { LOOSE, TAU, about, between, blend, slab, times } from '../c/common';
import { SHAPES, blade } from '../d/plants';
import { mirror, varied } from '../d/shapes';
import { band, cord, edge, fine, nth, picture, steps, tag } from './seats2';
import { tapeMeasure } from './seats3';

const GREEN = '#5f7f45', CLEAR = '#e3ecea';
/** Whorls of a head in head radii: petals, their foot (radius, height), their rim (radius, height), quads across one. Then the rings of the bud: radius, height, light. */
const HEADS = {
  rose: { whorls: [[5, 0.32, -0.1, 1, 0.4, 2], [5, 0.3, 0.12, 0.72, 0.78, 2]], bud: [[0.46, 0.3, 0.45], [0.37, 0.95, 1], [0, 0.66, 0.35]] },
  ranunculus: { whorls: [[6, 0.34, -0.06, 1.02, 0.26, 1], [6, 0.34, 0.06, 0.8, 0.54, 1]], bud: [[0.62, 0.2, 0.45], [0.5, 0.72, 1], [0, 0.6, 0.5]] },
} as const;
/** A flower head of cupped petals at `at`, looking `out`. */
function head(p: Piece, kind: keyof typeof HEADS, at: Vec3, out: Vec3, r: number, color: string, full = false): void {
  const { b } = p, { whorls, bud } = HEADS[kind], spin = p.random() * TAU, rich = fine(p), tone = varied(p, color, 0.05), leaf = (color: string, thin = true): Brush => p.paint({ finish: 'leaf', color }, thin ? 'thin' : undefined);
  b.along(at, add(at, out), () => {
    whorls.forEach(([n, r0, y0, r1, y1, across], k) => {
      const brush = leaf(k ? blend(tone, '#d0824f', 0.09) : tone);
      for (let i = 0; i < n; i++) b.grid(brush, steps(b, rich && (full || !k) ? across : 1), steps(b, 1), (u, v) => { const a = spin + k * 0.6 + (i + (u - 0.5) * (v ? 1.34 : 0.8)) * TAU / n, mid = u === 0.5 ? 1 : 0, q = r * (v ? r1 * (1 + mid * 0.1 - (u - 0.5) * 0.14) : r0); return [Math.cos(a) * q, r * (v ? y1 + mid * 0.05 : y0), -Math.sin(a) * q]; }, { shade: (_, v) => 0.4 + 0.6 * v });
    });
    b.grid(leaf(blend(tone, '#d0824f', 0.16), false), 5, steps(b, rich ? 2 : 1), (u, v) => { const i = Math.round(v * 2), [q, y] = bud[i]!, a = spin + u * TAU + i * 0.5; return [Math.cos(a) * q * r, y * r, -Math.sin(a) * q * r]; }, { closed: true, shade: (_, v) => bud[Math.round(v * 2)]![2] });
  });
}
/** A small open flower with five petals. */
function star(p: Piece, brush: Brush, at: Vec3, out: Vec3, r: number): void {
  const { b } = p, a = p.random() * TAU;
  b.along(at, add(at, out), () => b.polygon(brush, times(15, (i): Vec3 => { const q = r * (i % 3 ? 1 : 0.42); return [Math.cos(a + i * TAU / 15) * q, i % 3 ? r * 0.16 : 0, -Math.sin(a + i * TAU / 15) * q]; }), LOOSE));
}
/** A sweet pea that looks to `heading`: a ruffled sail behind its closed wings. */
function pea(p: Piece, at: Vec3, heading: number, r: number, color: string): void {
  const { b } = p, tone = varied(p, color, 0.07);
  b.place(at, heading, () => {
    b.grid(p.paint({ finish: 'leaf', color: tone }, 'thin'), steps(b, 5), steps(b, 1), (u, v) => { const a = (1.17 - 1.34 * u) * Math.PI, i = Math.round(u * 5) % 2, q = r * (0.12 + 0.88 * v) * (1 + (i ? 0.1 : -0.04) * v); return [Math.cos(a) * q, r * 0.3 + Math.sin(a) * q * 0.92, v * r * (i ? 0.2 : -0.16)]; }, { shade: (_, v) => 0.5 + 0.5 * v });
    b.grid(p.paint({ finish: 'leaf', color: blend(tone, '#fbf3e4', 0.38) }, 'thin'), steps(b, 2), steps(b, 1), (u, v) => [(u - 0.5) * r * (0.35 + 0.65 * v), r * (0.02 + 0.78 * v), r * (u === 0.5 ? 0.66 : 0.24) * (1 - 0.25 * v)], { shade: (_, v) => 0.65 + 0.35 * v });
  }, { pitch: between(p, -16, 22), roll: about(p, 24) });
}
const leafy = (p: Piece, at: Vec3, dir: Vec3, long: number, wide: number, color = GREEN): void => { const d = unit(dir); blade(p.b, p.paint({ finish: 'leaf', color: varied(p, color, 0.14) }, 'thin'), { at, heading: Math.atan2(d[0], d[2]), tilt: Math.acos(Math.max(-1, Math.min(1, d[1]))), length: long, width: wide, shape: SHAPES.lance, droop: 0.5, fold: 0.3, columns: 2, rows: 2, depth: 0.7 }); };
const stem = (p: Piece, path: readonly Vec3[], r = 0.0022, color = GREEN): void => p.b.tube(p.paint({ finish: 'leaf', color }), path, r, { segments: 5, caps: false });

function handTied(p: Piece): void {
  const { b } = p, color = p.item.color ?? '#efe6d0', rich = fine(p), heart: Vec3 = [0.055, 0.056, -0.022], knot: Vec3 = [-0.045, 0.03, 0.022], axis = unit(subtract(heart, knot)), silk = p.paint({ finish: 'cotton', color: '#ede3cb' }, 'thin'), filler = p.paint({ finish: 'leaf', color: blend(color, '#fbf6ea', 0.6) }, 'thin');
  // Roses on the dome toward the viewer, small flowers between them, leaves behind.
  const DOME: readonly Vec3[] = [[0.32, 0.74, 0.5], [0.95, 0.4, -0.12], [-0.22, 0.5, 0.66], [0.6, 0.12, 0.8], [0.42, 0.75, -0.55], [-0.25, 0.8, -0.32]];
  for (const d of DOME.slice(0, rich ? 6 : 5)) { const out = unit(d); head(p, 'rose', add(heart, scale(out, 0.04)), out, between(p, 0.031, 0.036), color, true); }
  for (const d of ([[0.02, 0.72, 0.1], [0.72, 0.5, 0.42], [0.1, 0.35, 0.95], [0.72, 0.72, -0.35], [-0.05, 0.95, -0.02], [1, -0.05, 0.4], [-0.42, 0.42, 0.2], [0.25, 0.3, 1]] as const).slice(0, rich ? 8 : 4)) { const out = unit(d); star(p, filler, add(heart, scale(out, between(p, 0.07, 0.077))), out, between(p, 0.01, 0.0135)); }
  for (const [x, y, z] of ([[-0.5, 0.75, -0.7], [0.3, 0.5, -1], [-0.45, 0.2, 1], [0.9, 0.2, -0.75], [0.55, 0.12, 1.1], [1, 0.45, 0.35]] as const).slice(0, rich ? 6 : 4)) leafy(p, add(heart, scale([x, y, z], 0.03)), [x, y, z], between(p, 0.058, 0.07), 0.032);
  for (let i = 0; i < (rich ? 7 : 5); i++) { const a = i / 7 * TAU, side: Vec3 = [Math.sin(a) * 0.35, Math.cos(a), Math.sin(a) * 0.75]; const foot = add(add(knot, scale(axis, -between(p, 0.085, 0.104))), scale(side, -between(p, 0.012, 0.02))); stem(p, [[foot[0], Math.max(0.0028, foot[1]), foot[2]], add(knot, scale(side, 0.008))], 0.0025, i % 3 ? GREEN : '#7c9156'); if (i < 3) stem(p, [knot, add(heart, scale(side, 0.02))], 0.0028); }
  b.along(add(knot, scale(axis, -0.011)), add(knot, scale(axis, 0.013)), (long) => b.lathe(p.paint({ finish: 'cotton', color: '#ede3cb' }), [0, 0, 0], [[0.0128, 0], [0.0128, long]], 9));
  b.place(add(knot, [0.002, 0.012, 0.007]), 0, () => {
    for (const s of [-1, 1]) band(b, silk, curve([[0, 0, 0], [s * 0.026, 0.017, 0.008], [s * 0.044, 0.005, 0.014], [s * 0.026, -0.006, 0.012], [0, 0.002, 0.004]], rich ? 2 : 1), 0.018, [0, 0.35, 0.9]);
    band(b, silk, curve([[0, 0, 0.003], [0.012, -0.022, 0.027], [0.03, -0.0405, 0.044], [0.07, -0.0403, 0.05], [0.115, -0.0405, 0.066]], rich ? 2 : 1), 0.016, (t) => (t < 0.4 ? [0.9, 0, -0.3] : [0.2, 0, -1]));
    band(b, silk, curve([[0, 0, 0.003], [-0.012, -0.02, 0.024], [-0.018, -0.0405, 0.046], [-0.01, -0.0403, 0.07], [-0.034, -0.0405, 0.088]], rich ? 2 : 1), 0.016, (t) => (t < 0.4 ? [0.9, 0, 0.2] : [1, 0, 0.3]));
  });
  band(b, p.paint({ finish: 'cotton', color: '#c9b083' }, 'thin'), [add(knot, [-0.006, 0.012, 0.006]), [-0.066, 0.012, 0.045], [-0.085, 0.0014, 0.064], [-0.1, 0.0018, 0.07]], 0.0024, [0.3, 0, 1]);
  b.place([-0.1, 0.0016, 0.07], -58, () => tag(p, 0.034, 0.054, false), { pitch: -90 });
  b.occluder([0, 0, -0.07], [0.11, 0.06, 0.03]); b.occluder([-0.1, 0, 0.01], [0, 0.03, 0.05]);
}

/** A glass seen through its near side: the far inside of it in `color`, or only streaks of it, its rim, and what its outside mirrors. The profile runs up the outside. */
function blown(p: Piece, at: Vec3, profile: readonly Vec2[], n: number, color: string, rim = 0.0022, streaks = false): void {
  const { b } = p, m = profile.length - 1, [r, h] = profile[m]!, inside = p.paint({ finish: 'gloss', color });
  for (let i = 0; i < (streaks ? 4 : 1); i++) b.grid(inside, streaks ? steps(b, 1) : n, steps(b, m), (u, v) => { const [q, y] = profile[m - Math.round(v * m)]!, r = Math.max(0, q - 0.0008), a = streaks ? 0.5 + (i + u * 0.42) * TAU / 4 : u * TAU; return add(at, [Math.cos(a) * r, y, -Math.sin(a) * r]); }, { closed: !streaks, shade: (_, v) => 1 - (streaks ? 0.15 : 0.5) * v });
  b.lathe(p.paint({ finish: 'gloss', color: blend(color, '#f4f6f0', 0.45) }), at, [[r + 0.0004, h - rim * 0.3], [r - rim, h]], n); b.lathe(p.paint({ finish: 'gloss', color: CLEAR }, 'glass'), at, profile, n, 60);
}
/** A drinking glass with water in it, and sweet peas that lean on its rim: how far each leans out, where to, and how high. */
function glassOf(p: Piece, [x, z]: Vec2, r: number, h: number, stems: readonly (readonly [lean: number, turn: number, tall: number])[], size: number, color: string): void {
  const { b } = p, at: Vec3 = [x, 0, z], n = 10;
  blown(p, at, [[0, 0.0025], [r * 0.84, 0.0012], [r, h]], n, '#c3cdc7');
  b.lathe(p.paint({ finish: 'gloss', color: '#b9cfce' }, 'glass'), at, [[r * 0.93, h * 0.6], [0, h * 0.6]], n);
  for (const [lean, turn, tall] of stems) {
    const out: Vec3 = [Math.cos(turn), 0, -Math.sin(turn)], on = (k: number, y: number): Vec3 => add(at, [out[0] * k, y, out[2] * k]), top = on(r * 0.8 + lean, tall), rim = on(r * 0.8, h);
    stem(p, [on(-r * 0.5, 0.006), rim, top], 0.0018);
    for (let i = 0; i < (fine(p) ? 3 : 2); i++) { const s = i % 2 ? 1 : -1, y = tall - i * size * 1.15, q = lerp(rim, top, (y - h) / (tall - h)); pea(p, add(q, [out[2] * s * size * 0.3 + 0.002, -size * 0.2, -out[0] * s * size * 0.3 + size * 0.15]), Math.atan2(out[0], out[2] + 0.9) * 180 / Math.PI + s * between(p, 14, 40), size * between(p, 0.85, 1.08), color); }
  }
  b.occluder([x - r * 0.7, 0, z - r * 0.7], [x + r * 0.7, h * 0.7, z + r * 0.7]);
}
function loose(p: Piece): void {
  const color = p.item.color ?? '#e6a48f';
  glassOf(p, [-0.045, -0.022], 0.036, 0.1, ([[0.05, 2.9, 0.2], [0.01, 5, 0.214], [0.048, 0.35, 0.206], [0.022, 1.7, 0.238], [0.04, 4.1, 0.172], [0.036, 5.8, 0.18]] as const).slice(0, fine(p) ? 6 : 4), 0.0225, color);
  glassOf(p, [0.094, 0.045], 0.026, 0.072, [[0.018, 0.2, 0.142], [0.02, 3, 0.126]], 0.0205, color);
  for (const [x, y, z] of [[-0.7, 0.9, 0.5], [0.6, 1, 0.6]] as const) leafy(p, [-0.045 + x * 0.045, 0.102, -0.022 + z * 0.045], [x, y, z], 0.07, 0.016);
}

/** Bud vases of blown glass, fifteen in their rows and one apart: a slim neck, and a belly one looks into from in front. */
function vases(p: Piece): void {
  const { b } = p, color = p.item.color ?? '#9fc0b4', tint = (k: number): string => blend(color, '#f4f2ea', k), neck = p.paint({ finish: 'gloss', color: tint(0.16) }, 'thin'), inside = p.paint({ finish: 'plastic', color: tint(0.08) }), base = p.paint({ finish: 'plastic', color: blend(color, '#2b2a24', 0.25) }), glass = p.paint({ finish: 'gloss', color: CLEAR }, 'glass'), rich = fine(p), n = rich ? 6 : 5;
  for (let i = 0; i < 16; i++) {
    const last = i === 15, at: Vec3 = [last ? 0.13 : -0.135 + (i % 4) * 0.049 + about(p, 0.0025), 0, last ? 0.075 : -0.078 + Math.floor(i / 4) * 0.049 + about(p, 0.0025)], tall = 1 + about(p, 0.06), up = ([r, y]: Vec2): Vec2 => [r, y * tall], low = rich ? 0.0145 : 0.0175;
    b.lathe(neck, at, ([[0.0062, 0.05], [0.0074, 0.09]] as const).map(up), 5); b.lathe(inside, at, (rich ? [[0.0064, 0.052], [0.0198, 0.026], [low, 0.0012]] as const : [[0.0068, 0.052], [low, 0.0012]] as const).map(up), n, 80);
    b.polygon(base, times(n, (k): Vec3 => add(at, [Math.cos(k / n * TAU) * low, 0.0012, -Math.sin(k / n * TAU) * low])), LOOSE);
    if (rich && i > 8) b.lathe(glass, at, ([[0.0204, 0.026], [0.007, 0.052]] as const).map(up), n, 80);
  }
  b.occluder([-0.15, 0, -0.09], [0.028, 0.05, 0.085]);
}

function bowls(p: Piece): void {
  const { b } = p, color = p.item.color ?? '#eab4ae', rich = fine(p), m = b.segments(12, 5);
  for (const s of [-1, 1]) b.place([s * 0.0765, 0, s * -0.012], s * 40, () => {
    b.lathe(p.paint({ finish: 'porcelain', color: '#e9e6de' }), [0, 0, 0], [[0.034, 0], [0.06, 0.018], [0.0745, 0.05], [0.0715, 0.0515]], 12);
    b.polygon(p.paint({ finish: 'leaf', color: '#48603a' }), times(m, (i): Vec3 => [Math.cos(i / m * TAU) * 0.0715, 0.0508, -Math.sin(i / m * TAU) * 0.0715]), LOOSE);
    // Heads in a ring lean over the rim, one stands in the middle.
    const n = rich ? 5 : 4;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + about(p, 0.12), out = unit([Math.cos(a) * 0.7, 0.85, Math.sin(a) * 0.7]); head(p, i % 2 ? 'ranunculus' : 'rose', [Math.cos(a) * 0.045, 0.048 + about(p, 0.003), Math.sin(a) * 0.045], out, between(p, 0.029, 0.033), color); }
    head(p, 'rose', [0.002, 0.062, 0], unit([about(p, 0.2), 1, 0.15]), 0.032, color);
    for (let i = s > 0 ? 0 : 1; i < 3; i++) { const a = (i * 1.4 + 0.5) / 5 * TAU; leafy(p, [Math.cos(a) * 0.05, 0.05, Math.sin(a) * 0.05], [Math.cos(a), 0.9, Math.sin(a)], 0.038, 0.023); }
    b.occluder([-0.05, 0, -0.05], [0.05, 0.045, 0.05]);
  });
}

function measured(p: Piece): void {
  const { b } = p, tape = p.paint({ finish: 'paint', color: '#e3bd3d' });
  blown(p, [-0.085, 0, -0.03], [[0.034, 0.001], [0.0068, 0.012], [0.0066, 0.045], [0.0165, 0.1], [0.0205, 0.17], [0.027, 0.2585]], 10, '#ccd3cc', 0.0022, true); b.lathe(p.paint({ finish: 'gloss', color: '#dbe1da' }), [-0.085, 0, -0.03], [[0.0345, 0.0012], [0.0318, 0.0028]], 12);
  blown(p, [0.062, 0, -0.035], [[0, 0.003], [0.036, 0.001], [0.066, 0.024], [0.071, 0.046], [0.058, 0.0745]], 12, p.item.color ?? '#b36b1c', 0.0042);
  b.place([-0.1, 0, 0.085], -4, () => tapeMeasure(p, 0.058, 0.054, 0.03, true));
  b.place([-0.072, 0.0022, 0.0835], 0, () => {
    b.grid(tape, 4, steps(b, 2), (u, v) => [u * 0.212, 0.0022 * Math.abs(v * 2 - 1), 0.0095 - v * 0.019]);
    b.box(p.paint({ finish: 'steel' }), [0.211, -0.0018, -0.0095], [0.2125, 0.006, 0.0095], LOOSE);
    picture(p, (x, y, lift) => [x, 0.0016 + lift, -y], times(fine(p) ? 15 : 7, (i) => { const x = 8 + i * (fine(p) ? 13.6 : 28); return `l 3a3428 1.5 ${x} 9 ${x} ${i % 5 === 4 ? -5 : 2}`; }).join('|'));
  });
  b.occluder([0.02, 0, -0.075], [0.105, 0.05, 0.005]);
}

export const posy: PieceDef = { size: [0.32, 0.26, 0.24], mount: 'top', build: (p) => nth(p, [handTied, loose, vases, bowls, measured]) };

/** Points up one side of a round arch, over the top and down the other. */
const roundArch = (half: number, straight: number, legs: number, bow: number): { at: Vec3; out: Vec3 }[] => {
  const leg = (s: number) => times(legs, (i): { at: Vec3; out: Vec3 } => ({ at: [s * half, straight * (s < 0 ? i : legs - 1 - i) / legs, 0], out: [s, 0, 0] }));
  return [...leg(-1), ...times(bow + 1, (_, t): { at: Vec3; out: Vec3 } => { const x = -Math.cos(t * Math.PI), y = Math.sin(t * Math.PI); return { at: [x * half, straight + y * half, 0], out: [x, y, 0] }; }), ...leg(1)];
};
function weddingArches(p: Piece): void {
  const { b } = p, copper = p.paint({ finish: 'copper' }), x = 0.52, top = 2.03, r = 0.0145, rich = fine(p);
  b.place([0, 0, 0.17], 0, () => {
    b.cylinder(copper, [-x, top, 0], [x, top, 0], r, { segments: 9, bevel: 0, caps: false });
    mirror((s) => {
      b.cylinder(copper, [s * x, 0.016, 0], [s * x, top, 0], r, { segments: 9, bevel: 0, caps: false }); b.cylinder(copper, [s * x, 0.0185, -0.115], [s * x, 0.0185, 0.115], r, { segments: 8, bevel: 0 });
      b.tube(copper, [[s * x, top - 0.045, 0], [s * x, top, 0], [s * (x - 0.045), top, 0]], 0.0185, { segments: 8 }); b.cylinder(copper, [s * x, 0.004, 0], [s * x, 0.06, 0], 0.0185, { segments: 8, bevel: 0 });
      for (const z of [-0.1, 0.1]) b.cylinder(copper, [s * x, 0.0185, z - 0.014], [s * x, 0.0185, z + 0.014], 0.0184, { segments: 8, bevel: 0 });
    });
    hung(p, [-0.31, top - r, 0], 0.16);
  });
  b.place([0, 0, -0.17], 0, () => {
    const path = rich ? roundArch(0.5, 1.46, 5, 12) : roundArch(0.5, 1.46, 2, 6), n = path.length, rod = p.paint({ finish: 'wicker', color: '#8d6a45' }), twig = ['#7a5836', '#9c7a52', '#6b4d31'].map((color) => p.paint({ finish: 'bark', color }));
    b.tube(rod, path.filter((q, i) => !i || i === n - 1 || q.at[1] >= 1.46).map((q) => q.at), 0.025, { segments: 5, caps: false });
    twig.forEach((brush, k) => b.tube(brush, path.map(({ at, out }, i): Vec3 => { const a = i * 1.08 + k * TAU / 3, q = 0.029 + 0.009 * Math.sin(i * 1.7 + k * 2); return add(add(at, scale(out, Math.cos(a) * q)), [0, i === 0 || i === n - 1 ? 0.004 : 0, Math.sin(a) * q]); }), 0.0105, { segments: 5, caps: false }));
    // Ends of rods that stand out of the weave.
    for (let i = 0; i < (rich ? 9 : 5); i++) { const q = path[2 + Math.floor((i + p.random() * 0.8) * (n - 5) / 9)]!, side = i % 2 ? 1 : -1, along = unit(add(scale(q.out, 0.45), [q.out[1] * side * 0.8, Math.abs(q.out[0]) * 0.9, about(p, 0.4)])); b.tube(twig[i % 3]!, [add(q.at, scale(q.out, 0.02)), add(q.at, scale(along, between(p, 0.055, 0.075)))], 0.0052, { segments: 5, caps: false, taper: (t) => 1 - 0.6 * t }); }
    hung(p, [0.35, 1.46 + Math.sqrt(0.25 - Math.pow(0.35, 2)) - 0.02, 0.026], 0.15);
  });
}
/** A blank tag on a loop of string. */
function hung(p: Piece, at: Vec3, long: number): void {
  cord(p, [add(at, [-0.012, 0.03, 0]), add(at, [0, -long * 0.5, 0.012]), add(at, [0.002, -long, 0.006])], 0.0022);
  cord(p, [add(at, [0.012, 0.03, 0]), add(at, [0.004, -long * 0.5, 0.013]), add(at, [0.002, -long, 0.006])], 0.0022);
  p.b.place(add(at, [0.002, -long, 0.004]), 9, () => tag(p, 0.075, 0.13, fine(p)), { roll: 3 });
}

/** A black camera on its back, its lens up. */
function camera(p: Piece): void {
  const { b } = p, body = p.paint({ finish: 'plastic', color: '#1d1f21' }), grip = p.paint({ finish: 'rubber', color: '#2a2b2d' });
  b.box(body, [-0.068, 0, -0.045], [0.068, 0.038, 0.04], { ...LOOSE, bevel: edge(p, 0.005) }); b.box(body, [-0.026, 0, -0.06], [0.026, 0.034, -0.044], { ...LOOSE, bevel: edge(p, 0.004) }); b.box(grip, [0.042, 0.006, -0.04], [0.072, 0.052, 0.038], { ...LOOSE, bevel: edge(p, 0.007) });
  b.lathe(body, [-0.008, 0, 0], [[0.034, 0.038], [0.034, 0.046], [0.031, 0.05], [0.031, 0.07], [0.034, 0.074], [0.034, 0.092], [0.031, 0.093], [0.026, 0.085]], 18, 40); b.lathe(p.paint({ finish: 'gloss', color: '#141b2c' }), [-0.008, 0, 0], [[0.027, 0.0855], [0.015, 0.089], [0, 0.09]], 16);
  b.lathe(p.paint({ finish: 'aluminium', color: '#7d8186' }), [-0.008, 0, 0], [[0.0318, 0.058], [0.0322, 0.0625]], 18); b.cylinder(p.paint({ finish: 'aluminium', color: '#8d9196' }), [0.05, 0.02, -0.0445], [0.05, 0.02, -0.052], 0.009, { segments: 10, bevel: 0.001 });
}
function photoArch(p: Piece): void {
  const { b } = p, paint = p.paint(p.own('paint', '#c46f52')), ply = p.paint({ finish: 'plywood', color: '#cfa873' }), out = 0.41, inn = 0.245, thick = 0.075, foot = 0.105, straight = 0.56, n = b.segments(18, 9);
  // One shallow step.
  b.box(p.paint({ finish: 'plywood', color: '#d3ae7a' }), [-0.57, 0.0, -0.3], [0.57, foot - 0.019, 0.075], { skip: ['B', 'T'], occlude: false }); b.box(ply, [-0.585, foot - 0.019, -0.3], [0.585, foot, 0.09], { bevel: 0.002, occlude: false });
  // Its shade in squares, which stay under it however it is turned.
  for (const x of [-0.4, -0.13, 0.13, 0.4]) b.occluder([x - 0.12, 0, -0.225], [x + 0.12, foot - 0.01, 0.015]);
  b.place([0, foot, -0.115], 0, () => {
    const bow = (r: number, m: number): Vec2[] => times(m, (_, t): Vec2 => [Math.cos(t * Math.PI) * r, straight + Math.sin(t * Math.PI) * r]), outer: Vec2[] = [[out, 0], ...bow(out, n + 1), [-out, 0]], inner: Vec2[] = [[inn, 0], ...bow(inn, n + 1), [-inn, 0]], ring = [...outer, ...[...inner].reverse()];
    for (const s of [1, -1]) b.polygon(paint, (s > 0 ? ring : [...ring].reverse()).map(([x, y]): Vec3 => [x, y, s * thick]), LOOSE);
    const edge = (list: readonly Vec2[], dir: number): void => { const m = list.length - 1; b.grid(ply, steps(b, m), steps(b, 1), (u, v) => { const [x, y] = list[Math.round((dir > 0 ? u : 1 - u) * m)]!; return [x, y, thick - v * thick * 2]; }); };
    edge(outer, -1); edge(inner, 1);
    mirror((s) => b.occluder([s > 0 ? inn : -out, 0, -thick], [s > 0 ? out : -inn, straight, thick]));
  });
  // The padded case: a tray of foam and its lid, thrown open.
  b.place([0.33, 0, 0.19], -8, () => {
    const shell = p.paint({ finish: 'canvas', color: '#2f3236' }), foam = p.paint({ finish: 'velvet', color: '#6d7176' }), w = 0.15, d = 0.088, h = 0.075;
    slab(b, shell, [0, 0], 2 * w, 2 * d, 0.022, 0, 0.02, { ease: 0.004 });
    for (const s of [-1, 1]) { b.box(shell, [-w, 0.01, s * (d - 0.007) - 0.007], [w, h, s * (d - 0.007) + 0.007], { ...LOOSE, bevel: edge(p, 0.004) }); b.box(shell, [s * (w - 0.007) - 0.007, 0.01, -d], [s * (w - 0.007) + 0.007, h, d], { ...LOOSE, bevel: edge(p, 0.004) }); }
    b.quad(foam, [-w + 0.012, 0.03, d - 0.012], [2 * w - 0.024, 0, 0], [0, 0, -2 * d + 0.024], { bake: false });
    b.box(foam, [0.066, 0.02, -d + 0.012], [0.08, h - 0.012, d - 0.012], { ...LOOSE, bevel: edge(p, 0.003) }); b.box(foam, [0.08, 0.02, -0.008], [w - 0.012, h - 0.016, 0.006], { ...LOOSE, bevel: edge(p, 0.003) });
    b.place([-0.044, 0.031, 0.004], 6, () => camera(p), { scale: 0.92 });
    b.cylinder(p.paint({ finish: 'plastic', color: '#1d1f21' }), [0.11, 0.03, 0.044], [0.11, 0.088, 0.044], 0.026, { segments: 14, bevel: 0.003 });
    b.place([0, h - 0.004, -d + 0.004], 0, () => { slab(b, shell, [0, -0.09], 2 * w, 0.176, 0.022, -0.028, 0, { ease: 0.005, bottom: true }); slab(b, foam, [0, -0.09], 2 * w - 0.03, 0.146, 0.014, 0, 0.006, { ease: 0.004 }); }, { pitch: 74 });
    b.occluder([-w, 0, -d], [w, 0.03, d]);
  });
}
export const arch: PieceDef = { size: [1.2, 2.1, 0.6], solid: ({ w, h, d }) => [-1, 1].map((s) => ({ min: [s > 0 ? w * 0.4 : -w / 2, 0, -d / 2] as Vec3, max: [s > 0 ? w / 2 : -w * 0.4, h, d / 2] as Vec3 })), build: (p) => nth(p, [weddingArches, photoArch]) };
