import type { Brush, Surface, Vec2, Vec3 } from '../geometry/MeshBuilder';
import { blend, lightnessOf } from '../house/surfaces';
import type { Piece, PieceDef, PieceSet } from './kit';
import { chairs } from './parts/a/chairs';
import { basket, BOWL, candle, picture, pile, pot, tumbler } from './parts/a/fillers';
import { planks, pull, pullFor, slab, spun, squareLeg, stained, timber, turnedLeg } from './parts/a/joinery';
import { level, made, oval, roundRect, spread, type Shop } from './parts/a/shape';
import { corners, number } from './parts/a/upholstery';

/** Three boxes that fill a round plan. */
const disc: PieceDef['solid'] = ({ w, h, d }) => ([[0.5, 0.2], [0.2, 0.5], [0.36, 0.36]] as const).map(([x, z]) => ({ min: [-w * x, 0, -d * z] as Vec3, max: [w * x, h, d * z] as Vec3 }));
const round = (k: Shop, brush: Brush, r: number, y0: number, y1: number, edge = 0.006, segments = 36, rz = r): void => slab(k, brush, oval(r, rz, k.b.segments(segments, 16)), y0, y1, { edge, under: edge * 0.8, bottom: true, room: true });
const steel = (p: Piece): Surface => (p.palette.metal.finish === 'chrome' || p.palette.metal.finish === 'brushedSteel' ? p.palette.metal : { finish: 'blackMetal' });
/** Pale and gray tops are stone; the rest is wood. */
const topOf = (p: Piece, fallback: Surface): Surface => { const c = p.item.color; if (!c) return fallback; const n = Number.parseInt(c.slice(1), 16), warm = (n >> 16) - (n & 255); return warm < 26 ? { finish: lightnessOf(c) > 0.7 ? 'marble' : 'honedStone', color: c } : stained(c); };
/** A strip of flat bar bent through points in the plane X = `x`. */
const loop = (k: Shop, brush: Brush, x: number, path: readonly Vec2[], w: number, t: number, closed = false): void => k.bar(brush, path.map(([z, y]): Vec3 => [x, y, z]), t, w, { up: [1, 0, 0], bevel: 0.0012, closed });

const coffee = made((k, p) => {
  const { w, d, h, palette } = p, wooden = ['farmhouse', 'cottage', 'craftsman', 'tropical'].includes(palette.style), top = k.paint(topOf(p, wooden ? palette.wood : { finish: 'honedStone', color: '#d6d3d1' })), t = 0.032;
  slab(k, top, roundRect(w, d, 0.03, 3), h - t, h, { edge: 0.005, under: 0.006, room: true, bottom: true });
  if (wooden) {
    const wood = k.paint(palette.wood); for (const [x, z] of corners(w, d, 0.055)) squareLeg(k, wood, x, z, h - t, 0.052, 0.016);
    for (const s of [-1, 1]) { k.brick(wood, [-w / 2 + 0.08, h - t - 0.062, s * (d / 2 - 0.05) - 0.01], [w / 2 - 0.08, h - t, s * (d / 2 - 0.05) + 0.01], { skip: 'TEW' }); k.brick(wood, [s * (w / 2 - 0.05) - 0.01, h - t - 0.062, -d / 2 + 0.08], [s * (w / 2 - 0.05) + 0.01, h - t, d / 2 - 0.08], { skip: 'TNS' }); }
    slab(k, wood, roundRect(w - 0.12, d - 0.12, 0.004, 1), 0.1, 0.122, { edge: 0.003, room: true, bottom: true });
    if (p.random() < 0.7) pile(k, p, -w * 0.2, 0.122, 0, 3, 0.24);
    return;
  }
  const metal = k.paint(steel(p)), x = w / 2 - 0.07, z = d / 2 - 0.06;
  for (const s of [-1, 1]) { loop(k, metal, s * x, [[-z, h - t - 0.003], [-z, 0.006], [z, 0.006], [z, h - t - 0.003]], 0.018, 0.012); k.brick(metal, [-x, h - t - 0.018, s * (z - 0.09) - 0.008], [x, h - t, s * (z - 0.09) + 0.008], { bevel: 0.001, skip: 'TEW' }); k.brick(metal, [s * x - 0.006, h - t - 0.012, -z], [s * x + 0.006, h - t, z], { bevel: 0.001, skip: 'TNS' }); }
});

const roundCoffee = made((k, p) => {
  const { h } = p, r = p.w / 2, wood = k.paint(timber(p)), t = 0.03;
  round(k, wood, r, h - t, h, 0.008, 40);
  round(k, wood, r * 0.74, 0.115, 0.135, 0.005, 32);
  for (const a of [90, 210, 330]) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); spun(k, wood, [c * r * 0.86, 0, s * r * 0.86], [c * r * 0.68, h - t + 0.002, s * r * 0.68], [[0.0125, 0], [0.0165, 0.15], [0.0205, 0.75], [0.019, 1]], 10); }
  if (r > 0.36 && p.random() < 0.6) { if (p.random() < 0.5) pile(k, p, 0, 0.135, 0, 2 + Math.floor(p.random() * 2), 0.23); else basket(k, p, [-0.16, 0.135, -0.13], [0.16, 0.28, 0.13], { round: 0.11 }); }
});

/** A traveling trunk: canvas sides, slats, iron corners, a hasp and leather handles. */
const trunk = made((k, p) => {
  const { w, d, h } = p, color = p.item.color ?? blend(p.palette.wood.color ?? '#6b4a34', '#3a2a20', 0.35), body = k.paint({ finish: 'leather', color }), slats = k.paint(stained(blend(color, '#c79a62', 0.5))), iron = k.paint({ finish: 'bronze' }), brass = k.paint({ finish: 'brass' }), low = 0.045, seam = h * 0.72;
  k.board(body, [-w / 2 + 0.006, low, -d / 2 + 0.006], [w / 2 - 0.006, seam - 0.002, d / 2 - 0.006], { bevel: 0.004, room: true }); k.board(body, [-w / 2 + 0.006, seam + 0.002, -d / 2 + 0.006], [w / 2 - 0.006, h - 0.006, d / 2 - 0.006], { bevel: 0.006 });
  for (const y of [low, seam - 0.024, seam + 0.004, h - 0.026]) { for (const s of [-1, 1]) { k.brick(iron, [-w / 2, y, s > 0 ? d / 2 - 0.007 : -d / 2], [w / 2, y + 0.02, s > 0 ? d / 2 : -d / 2 + 0.007], { bevel: 0.001 }); k.brick(iron, [s > 0 ? w / 2 - 0.007 : -w / 2, y, -d / 2 + 0.007], [s > 0 ? w / 2 : -w / 2 + 0.007, y + 0.02, d / 2 - 0.007], { bevel: 0.001, skip: 'NS' }); } }
  const n = Math.max(2, Math.round(w / 0.4)), xs = spread(n, -w / 2 + w / (n * 2), w / 2 - w / (n * 2));
  for (const x of xs) { k.brick(slats, [x - 0.028, h - 0.008, -d / 2], [x + 0.028, h + 0.004, d / 2], { bevel: 0.003 }); for (const [a, c] of [[low + 0.02, seam - 0.024], [seam + 0.024, h - 0.026]] as const) k.brick(slats, [x - 0.028, a, d / 2 - 0.008], [x + 0.028, c, d / 2 + 0.004], { bevel: 0.003, skip: 'NTB' }); }
  for (const z of [-d / 6, d / 6]) k.brick(slats, [-w / 2 + 0.002, h - 0.008, z - 0.024], [w / 2 - 0.002, h + 0.001, z + 0.024], { bevel: 0.003 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [low, h - 0.05]) { const x = sx * w / 2, z = sz * d / 2; k.brick(brass, [Math.min(x, x - sx * 0.055), y - 0.001, Math.min(z + sz * 0.002, z - sz * 0.003)], [Math.max(x + sx * 0.002, x - sx * 0.055), y + 0.052, Math.max(z + sz * 0.002, z - sz * 0.003)], { bevel: 0.0008 }); k.brick(brass, [Math.min(x + sx * 0.002, x - sx * 0.003), y - 0.001, Math.min(z, z - sz * 0.055)], [Math.max(x + sx * 0.002, x - sx * 0.003), y + 0.052, Math.max(z, z - sz * 0.055)], { bevel: 0.0008 }); }
  k.brick(brass, [-0.032, seam - 0.06, d / 2], [0.032, seam + 0.035, d / 2 + 0.006], { bevel: 0.0015 }); k.at([0, seam - 0.03, d / 2 + 0.006], () => k.turned(brass, [0, 0, 0], [[0.012, 0], [0.011, 0.005], [0.004, 0.006]], { segments: 10 }), { pitch: 90 });
  const hide = k.paint({ finish: 'leather', color: '#6a4127' });
  for (const s of [-1, 1]) { k.bar(hide, [[s * (w / 2 + 0.003), h * 0.52, -0.075], [s * (w / 2 + 0.022), h * 0.49, -0.045], [s * (w / 2 + 0.022), h * 0.49, 0.045], [s * (w / 2 + 0.003), h * 0.52, 0.075]], 0.024, 0.006, { up: [1, 0.001, 0], smooth: 1 }); for (const z of [-0.08, 0.08]) k.brick(brass, [s > 0 ? w / 2 : -w / 2 - 0.008, h * 0.49, z - 0.012], [s > 0 ? w / 2 + 0.008 : -w / 2, h * 0.56, z + 0.012], { bevel: 0.001 }); }
  for (const [x, z] of corners(w, d, 0.05)) k.turned(iron, [x, 0, z], [[0.014, 0], [0.017, 0.008], [0.017, 0.03], [0.022, low + 0.002]], { segments: 8, last: null });
});

const nesting = made((k, p) => {
  const { palette } = p, color = p.item.color ?? palette.wood.color ?? '#8a6a48', graded = p.random() < 0.5, metal = k.paint(palette.metal), t = 0.024;
  ([[0.6, 0.45, p.h, -0.1], [0.5, 0.4, p.h - 0.06, 0.025], [0.4, 0.35, p.h - 0.12, 0.15]] as const).forEach(([w, d, h, z], i) => k.at([0, 0, z], () => {
    slab(k, k.paint(stained(graded ? blend(color, '#ffffff', i * 0.1) : color)), roundRect(w, d, 0.02, 2), h - t, h, { edge: 0.004, under: 0.005, bottom: true, room: i === 0 });
    for (const s of [-1, 1]) loop(k, metal, s * (w / 2 - 0.012), [[-d / 2 + 0.02, h - t], [-d / 2 + 0.02, 0.006], [d / 2 - 0.02, 0.006], [d / 2 - 0.02, h - t]], 0.02, 0.012);
    k.brick(metal, [-w / 2 + 0.018, h - t - 0.012, -d / 2 + 0.012], [w / 2 - 0.018, h - t, -d / 2 + 0.024], { bevel: 0.001, skip: 'TEW' });
  }));
});

const side = made((k, p) => {
  const { w, h, palette } = p, d = p.item.d ?? w, wood = k.paint(timber(p)), metal = k.paint(palette.metal), t = 0.026;
  slab(k, wood, roundRect(w, d, 0.018, 2), h - t, h, { edge: 0.004, under: 0.006, bottom: true, room: true });
  for (const [x, z] of corners(w, d, 0.045)) k.brick(metal, [x - 0.008, 0, z - 0.008], [x + 0.008, h - t, z + 0.008], { bevel: 0.0015, skip: 'T' });
  for (const s of [-1, 1]) { k.brick(metal, [-w / 2 + 0.053, h - t - 0.014, s * (d / 2 - 0.045) - 0.006], [w / 2 - 0.053, h - t, s * (d / 2 - 0.045) + 0.006], { bevel: 0.001, skip: 'TEW' }); k.brick(metal, [s * (w / 2 - 0.045) - 0.006, 0.14, -d / 2 + 0.053], [s * (w / 2 - 0.045) + 0.006, 0.152, d / 2 - 0.053], { bevel: 0.001, skip: 'NS' }); }
  slab(k, wood, roundRect(w - 0.1, d - 0.076, 0.004, 1), 0.152, 0.168, { edge: 0.003, bottom: true, room: true });
  if (p.random() < 0.55) pile(k, p, 0, 0.168, 0, 2 + Math.floor(p.random() * 3), 0.2);
});

/** A few things set down on a small table: a book, a coaster with a glass, a dish. */
const sideSet = made((k, p) => {
  const variant = number(p.item.variant) ?? 0;
  if (variant === 0) { pile(k, p, -0.045, 0, 0, 2, 0.15); coaster(k, p, 0.092, 0.02); tumbler(k, [0.092, 0.006, 0.02], 0.55); }
  else if (variant === 1) { pot(k, k.paint({ finish: 'ceramic', color: '#d8cfc0' }), [-0.05, 0, -0.01], BOWL.map(([r, y]): Vec2 => [r * 0.72, y * 0.7]), 18); coaster(k, p, 0.085, 0.03); mug(k, k.paint({ finish: 'ceramic', color: p.palette.accent }), [0.085, 0.006, 0.03]); }
  else { const top = pile(k, p, -0.03, 0, 0, 1, 0.16); candle(k, [-0.03, top, 0], 0.034, 0.075); coaster(k, p, 0.092, 0.03); tumbler(k, [0.092, 0.006, 0.03], 0.4); }
});
const coaster = (k: Shop, p: Piece, x: number, z: number): void => k.turned(k.paint(p.random() < 0.5 ? { finish: 'cork' } : { finish: 'marble' }), [x, 0, z], [[0.044, 0], [0.046, 0.002], [0.046, 0.005], [0.044, 0.006]], { segments: 18, along: false, last: 'hard' });
function mug(k: Shop, glaze: Brush, [x, y, z]: Vec3): void {
  pot(k, glaze, [x, y, z], [[0.03, 0], [0.036, 0.006], [0.039, 0.045], [0.04, 0.088]], 16);
  k.rod(glaze, [[x + 0.037, y + 0.07, z], [x + 0.062, y + 0.066, z], [x + 0.064, y + 0.036, z], [x + 0.036, y + 0.024, z]], 0.0045, { segments: 6, smooth: 2, ends: null });
  k.loft(k.paint({ finish: 'gloss', color: '#3a2417' }), [level(oval(0.0355, 0.0355, 14), y + 0.074), level(oval(0.012, 0.012, 14), y + 0.074)].map((r) => r.map(([a, b, c]): Vec3 => [a + x, b, c + z])), { flat: 0, last: 'soft' });
}

const cTable = made((k, p) => {
  const { w, d, h, palette } = p, metal = k.paint(p.item.color ? { finish: 'steel', color: p.item.color } : palette.metal), wood = k.paint(palette.wood);
  slab(k, wood, roundRect(w - 0.02, d, 0.018, 2).map(([x, z]): Vec2 => [x + 0.01, z]), h - 0.024, h, { edge: 0.004, bottom: true, room: true });
  for (const s of [-1, 1]) k.bar(metal, [[w / 2 - 0.03, h - 0.028, s * 0.11], [-w / 2 + 0.03, h - 0.028, s * 0.11], [-w / 2 + 0.03, 0.008, s * 0.11], [w / 2 - 0.02, 0.008, s * 0.11]], 0.022, 0.01, { up: [-0.7, 0.7, 0], bevel: 0.001 });
  for (const x of [-w / 2 + 0.03, w / 2 - 0.03]) k.brick(metal, [x - 0.011, 0.002, -0.1], [x + 0.011, 0.012, 0.1], { bevel: 0.001, skip: 'NS' });
});

const console_ = made((k, p) => {
  const { w, d, h, palette, random } = p, wood = k.paint(timber(p)), t = 0.028, metal = k.paint(palette.metal), bays = Math.max(1, Math.round(w / 1.3)), shelf = 0.17, xs = spread(bays + 1, -w / 2 + 0.026, w / 2 - 0.026), drawers = h > 0.7 && ['farmhouse', 'cottage', 'craftsman', 'mediterranean'].includes(palette.style);
  slab(k, wood, roundRect(w, d, 0.008, 2), h - t, h, { edge: 0.004, under: 0.004, bottom: true, room: true });
  for (const x of xs) for (const s of [-1, 1]) { const z = s * (d / 2 - 0.026); if (Math.abs(x) > w / 2 - 0.05) squareLeg(k, wood, x, z, h - t, 0.04, 0.012); else k.brick(wood, [x - 0.02, 0, z - 0.02], [x + 0.02, h - t, z + 0.02], { skip: 'T' }); }
  const deep = drawers ? 0.115 : 0.055;
  for (const x of [-w / 2 + 0.026, w / 2 - 0.026]) k.brick(wood, [x - 0.009, h - t - deep, -d / 2 + 0.046], [x + 0.009, h - t, d / 2 - 0.046], { skip: 'NST' });
  k.brick(wood, [-w / 2 + 0.046, h - t - deep, -d / 2 + 0.02], [w / 2 - 0.046, h - t, -d / 2 + 0.036], { skip: 'TEW' });
  for (let i = 0; i < bays; i++) {
    const a = xs[i]! + 0.02, c = xs[i + 1]! - 0.02;
    if (!drawers) { k.brick(wood, [a, h - t - deep, d / 2 - 0.036], [c, h - t, d / 2 - 0.02], { skip: 'TEW' }); continue; }
    k.b.quad(k.paint({ finish: 'paintedWood', color: '#191512' }), [a, h - t - deep, d / 2 - 0.04], [c - a, 0, 0], [0, deep, 0], { bake: false });
    const n = Math.max(1, Math.round((c - a) / 0.5)), step = (c - a) / n;
    for (let j = 0; j < n; j++) { k.brick(wood, [a + step * j + 0.003, h - t - deep + 0.003, d / 2 - 0.036], [a + step * (j + 1) - 0.003, h - t - 0.003, d / 2 - 0.017], { bevel: 0.003, skip: 'N' }); pull(k, metal, pullFor(palette.style), a + step * (j + 0.5), h - t - deep / 2, d / 2 - 0.017, { width: 0.1 }); }
  }
  slab(k, wood, roundRect(w - 0.05, d - 0.05, 0.003, 1), shelf - 0.02, shelf, { edge: 0.002, bottom: true, room: true });
  if (d < 0.27) return;
  for (let i = 0; i < bays; i++) {
    const a = xs[i]! + 0.05, c = xs[i + 1]! - 0.05, roll = random();
    if (roll < 0.62) { const bw = Math.min(0.36, (c - a) / 2 - 0.03), x = a + bw / 2 + random() * 0.05; basket(k, p, [x - bw / 2, shelf, -d / 2 + 0.05], [x + bw / 2, shelf + 0.22, d / 2 - 0.04]); if (random() < 0.6) { const q = c - bw / 2 - random() * 0.04; basket(k, p, [q - bw / 2, shelf, -d / 2 + 0.05], [q + bw / 2, shelf + 0.22, d / 2 - 0.04]); } else pile(k, p, c - 0.18, shelf, 0, 4, Math.min(0.22, d * 0.7)); }
    else if (roll < 0.85) { pile(k, p, a + 0.16, shelf, 0, 3, Math.min(0.22, d * 0.7)); pot(k, k.paint({ finish: 'ceramic', color: palette.accent }), [c - 0.14, shelf, 0], [[0.05, 0], [0.09, 0.05], [0.1, 0.13], [0.07, 0.21], [0.045, 0.25], [0.05, 0.27]], 18); }
  }
});

const consoleSet = made((k, p) => {
  const variant = number(p.item.variant) ?? 0, metal = k.paint(p.palette.metal);
  pot(k, k.paint({ finish: variant === 1 ? 'copper' : 'ceramic', ...(variant === 1 ? {} : { color: '#cfc6b6' }) }), [-0.2, 0, 0.01], BOWL.map(([r, y]): Vec2 => [r * 0.78, y * 0.7]), 20);
  for (const [dx, dz, turn] of [[-0.215, 0.012, 20], [-0.19, 0.03, 70]] as const) k.at([dx, 0.014, dz], () => { k.brick(metal, [-0.018, 0, -0.003], [0.02, 0.0025, 0.003], { bevel: 0.0006 }); k.rod(metal, Array.from({ length: 9 }, (_, i): Vec3 => { const a = i / 9 * 6.283; return [-0.027 + 0.01 * Math.cos(a), 0.0015, 0.01 * Math.sin(a)]; }), 0.0016, { segments: 5, closed: true }); }, { turn });
  picture(k, p, 0.02, 0, -0.03, 0.13, 0.18, 10); picture(k, p, 0.13, 0, 0.01, 0.1, 0.13, -14);
  k.turned(metal, [0.26, 0, 0], [[0.042, 0], [0.043, 0.004], [0.016, 0.014], [0.008, 0.026], [0.009, 0.08], [0.014, 0.088], [0.008, 0.096], [0.017, 0.112], [0.017, 0.118]], { segments: 14 }); k.turned(k.paint({ finish: 'wax', color: '#f3ead8' }), [0.26, 0.117, 0], [[0.0105, 0], [0.0105, 0.09], [0.008, 0.094]], { segments: 10 });
});

const sofaTable = made((k, p) => {
  const { w, d, h, palette } = p, wood = k.paint(timber(p)), metal = k.paint(palette.metal), t = 0.028, deep = 0.12;
  slab(k, wood, roundRect(w, d, 0.02, 2), h - t, h, { edge: 0.009, under: 0.006, bottom: true, room: true });
  for (const [x, z] of corners(w, d, 0.055, 0.045)) { k.brick(wood, [x - 0.021, h - t - deep, z - 0.021], [x + 0.021, h - t, z + 0.021], { skip: 'T' }); turnedLeg(k, wood, x, z, h - t - deep, 0.021); }
  k.board(wood, [-w / 2 + 0.076, h - t - deep, -d / 2 + 0.03], [w / 2 - 0.076, h - t, d / 2 - 0.034], { skip: ['T'] });
  const wide = Math.min(0.5, w * 0.36); k.b.quad(k.paint({ finish: 'paintedWood', color: '#1a1511' }), [-wide / 2 - 0.003, h - t - deep + 0.017, d / 2 - 0.0335], [wide + 0.006, 0, 0], [0, deep - 0.029, 0], { bake: false });
  k.brick(wood, [-wide / 2, h - t - deep + 0.02, d / 2 - 0.036], [wide / 2, h - t - 0.015, d / 2 - 0.02], { bevel: 0.003, skip: 'N', shift: 0.7 }); for (const s of [-1, 1]) pull(k, metal, pullFor(palette.style) === 'edge' ? 'knob' : pullFor(palette.style), s * wide * 0.26, h - t - deep / 2, d / 2 - 0.02, { width: 0.09 });
  for (const s of [-1, 1]) k.brick(wood, [s > 0 ? w / 2 - 0.064 : -w / 2 + 0.046, h - t - deep, -d / 2 + 0.066], [s > 0 ? w / 2 - 0.046 : -w / 2 + 0.064, h - t, d / 2 - 0.066], { skip: 'NST' });
  slab(k, wood, roundRect(w - 0.08, d - 0.07, 0.01, 1), 0.185, 0.205, { edge: 0.004, bottom: true, room: true });
  if (d > 0.27) { basket(k, p, [-w * 0.34, 0.205, -d / 2 + 0.055], [-w * 0.34 + Math.min(0.4, w * 0.3), 0.41, d / 2 - 0.05]); pile(k, p, w * 0.22, 0.205, 0, 4, Math.min(0.23, d * 0.7)); }
});

const demilune = made((k, p) => {
  const { w, d, h, palette } = p, wood = k.paint(timber(p)), n = k.b.segments(18, 10), half = (rx: number, rz: number): Vec2[] => spread(n + 1, 0, Math.PI).map((a): Vec2 => [rx * Math.cos(a), -d / 2 + 0.012 + rz * Math.sin(a)]).reverse();
  slab(k, wood, half(w / 2, d - 0.012), h - 0.028, h, { edge: 0.008, under: 0.006, bottom: true, room: true });
  slab(k, wood, half(w / 2 - 0.045, d - 0.06), h - 0.11, h - 0.028, { edge: 0.002, bottom: true });
  slab(k, wood, half(w * 0.45, d * 0.888), 0.2, 0.218, { edge: 0.004, bottom: true, room: true });
  for (const [x, z] of [[-w / 2 + 0.075, -d / 2 + 0.04], [w / 2 - 0.075, -d / 2 + 0.04], [-w * 0.2, d / 2 - 0.085], [w * 0.2, d / 2 - 0.085]] as const) spun(k, wood, [x * 1.04, 0, z + 0.012], [x, h - 0.03, z], [[0.0095, 0], [0.012, 0.03], [0.0115, 0.05], [0.019, 0.8], [0.021, 0.86], [0.021, 1]], 9);
  k.at([0, h - 0.068, d / 2 - 0.0475], () => pull(k, k.paint(palette.metal), 'knob', 0, 0, 0)); pot(k, k.paint({ finish: 'ceramic', color: '#b9ab95' }), [0, 0.218, -d / 2 + 0.13], [[0.05, 0], [0.075, 0.04], [0.082, 0.1], [0.06, 0.16], [0.04, 0.18], [0.045, 0.2]], 18);
});

const octagon = (r: number, turn = 22.5): Vec2[] => Array.from({ length: 8 }, (_, i) => { const a = (i * 45 + turn) * Math.PI / 180, q = r / Math.cos(Math.PI / 8); return [q * Math.cos(a), -q * Math.sin(a)]; });
/** Eight-sided, with turned posts at the corners and lattice between them. */
const octagonal = made((k, p) => {
  const { w, h } = p, r = w / 2, white = k.paint(p.own('paintedWood', '#f0ece2')), brass = k.paint({ finish: 'brass' }), y0 = 0.09, y1 = h - 0.07;
  slab(k, white, octagon(r), h - 0.035, h, { edge: 0.008, under: 0.01, bottom: true, room: true }); slab(k, white, octagon(r - 0.05), h - 0.07, h - 0.035, { edge: 0.003, bottom: true });
  slab(k, white, octagon(r - 0.045), 0, 0.065, { edge: 0.003 }); slab(k, white, octagon(r - 0.07), 0.065, y0, { edge: 0.008, room: true });
  const posts = octagon(r - 0.115);
  posts.forEach(([x, z], i) => {
    spun(k, white, [x, y0, z], [x, y1, z], [[0.03, 0], [0.03, 0.06], [0.018, 0.1], [0.03, 0.46], [0.018, 0.88], [0.03, 0.92], [0.03, 1]], 8);
    const [u, v] = posts[(i + 1) % 8]!, wide = Math.hypot(u - x, v - z), turn = Math.atan2(x + u, z + v) * 180 / Math.PI;
    k.at([(x + u) / 2 * 0.985, y0, (z + v) / 2 * 0.985], () => {
      const a = wide / 2 - 0.02, c = y1 - y0; for (const y of [0.0, c - 0.03]) k.brick(white, [-a, y, -0.01], [a, y + 0.03, 0.01], { skip: 'EW' });
      for (const s of [-1, 1]) for (const o of [-0.5, 0, 0.5]) { const p0: Vec2 = [Math.max(-a, Math.min(a, o * wide - s * c * 0.5)), 0.03], p1: Vec2 = [Math.max(-a, Math.min(a, o * wide + s * c * 0.5)), c - 0.03], run = s * c; const lift = (x0: number): number => 0.03 + Math.abs(x0 - (o * wide - s * c * 0.5)) / Math.abs(run) * (c - 0.06), up = lift(p1[0]) - lift(p0[0]), long = Math.hypot(p1[0] - p0[0], up) / 2; k.at([(p0[0] + p1[0]) / 2, (lift(p0[0]) + lift(p1[0])) / 2, s * 0.003], () => k.brick(white, [-0.008, -long, -0.003], [0.008, long, 0.003], { bevel: 0, skip: 'TB' }), { roll: Math.atan2(p1[0] - p0[0], up) * -180 / Math.PI }); }
      k.at([0, c / 2, 0.006], () => k.turned(brass, [0, 0, 0], [[0.013, 0], [0.011, 0.005], [0.004, 0.008]], { segments: 8 }), { pitch: 90 });
    }, { turn });
  });
  k.block([-r * 0.86, y1, -r * 0.86], [r * 0.86, h - 0.004, r * 0.86]); p.b.occluder([-r * 0.62, y0, -r * 0.62], [r * 0.62, y1, r * 0.62]);
});

/** Turned like a drum, its side reeded, on a metal foot. */
const drum = made((k, p) => {
  const { w, h, palette } = p, r = w / 2, wood = k.paint(timber(p)), reeds = 26, n = k.b.quality > 0.7 ? reeds * 3 : reeds * 2, ring = (y: number): Vec3[] => Array.from({ length: n }, (_, i): Vec3 => { const a = i / n * 2 * Math.PI, q = r * 0.74 - (i % (n / reeds) === 0 ? 0.0075 : 0); return [q * Math.cos(a), y, -q * Math.sin(a)]; });
  k.turned(k.paint(palette.metal), [0, 0, 0], [[r * 0.92, 0], [r * 0.93, 0.003], [r * 0.93, 0.012], [r * 0.9, 0.015], [r * 0.6, 0.017], [r * 0.6, 0.03]], { segments: 30, along: false, last: null });
  const shade = (x: number, z: number): number => (Math.hypot(x, z) < r * 0.74 - 0.004 ? 0.6 : 1);
  k.loft(wood, [ring(0.028), ring(h - 0.03)], { along: true, dim: ([x, , z]) => shade(x, z) });
  round(k, wood, r, h - 0.03, h, 0.009, 34); k.block([-r * 0.55, 0.03, -r * 0.55], [r * 0.55, h - 0.03, r * 0.55], true);
});

/** Boards on two braced frames that a wedged stretcher holds together. */
const trestle = made((k, p) => {
  const { w, d, h } = p, wood = k.paint(timber(p)), t = 0.042, x = w / 2 - Math.min(0.42, w * 0.2), foot = d * 0.4;
  planks(k, wood, w, d, h - t, h, Math.max(4, Math.round(d / 0.16)));
  for (const s of [-1, 1]) {
    k.loft(wood, [-0.032, 0.032].map((o) => ([[-foot, 0.012], [foot, 0.012], [foot, 0.044], [foot * 0.55, 0.078], [-foot * 0.55, 0.078], [-foot, 0.044]] as Vec2[]).map(([z, y]): Vec3 => [s * x + o, y, z])), { first: 'hard', last: 'hard' });
    for (const z of [-1, 1]) k.brick(wood, [s * x - 0.034, 0, z * (foot - 0.06) - 0.06], [s * x + 0.034, 0.014, z * (foot - 0.06) + 0.06], { bevel: 0.002, skip: 'T' });
    k.board(wood, [s * x - 0.026, 0.07, -0.085], [s * x + 0.026, h - t - 0.05, 0.085], { upright: true, bevel: 0.004 });
    k.brick(wood, [s * x - 0.032, h - t - 0.052, -d / 2 + 0.07], [s * x + 0.032, h - t, d / 2 - 0.07], { bevel: 0.006, skip: 'T' });
    for (const z of [-1, 1]) k.bar(wood, [[s * x, 0.3, z * 0.08], [s * x, h - t - 0.05, z * (d / 2 - 0.16)]], 0.04, 0.034, { up: [1, 0, 0], bevel: 0.003 });
    k.brick(wood, [s * (x + 0.045) - 0.007, 0.2, -0.018], [s * (x + 0.045) + 0.007, 0.32, 0.018], { bevel: 0.002 });
  }
  k.brick(wood, [-x - 0.075, 0.22, -0.021], [x + 0.075, 0.3, 0.021], { bevel: 0.004 });
});

const farmhouse = made((k, p) => {
  const { w, d, h, random } = p, wood = k.paint(timber(p)), legs = random() < 0.5 ? k.paint({ finish: 'paintedWood', color: '#ece6d8' }) : wood, t = 0.04, deep = 0.11;
  planks(k, wood, w, d, h - t, h, Math.max(4, Math.round(d / 0.17)), 0.13);
  for (const [x, z] of corners(w, d, 0.09)) { k.brick(legs, [x - 0.045, h - t - deep - 0.02, z - 0.045], [x + 0.045, h - t, z + 0.045], { skip: 'T', bevel: 0.003 }); spun(k, legs, [x, 0, z], [x, h - t - deep - 0.018, z], [[0.028, 0], [0.034, 0.04], [0.024, 0.1], [0.036, 0.17], [0.043, 0.42], [0.036, 0.72], [0.025, 0.82], [0.042, 0.87], [0.042, 0.91], [0.03, 0.95], [0.043, 1]], 12); }
  for (const s of [-1, 1]) { k.brick(legs, [-w / 2 + 0.135, h - t - deep, s * (d / 2 - 0.075) - 0.012], [w / 2 - 0.135, h - t, s * (d / 2 - 0.075) + 0.012], { skip: 'TEW' }); k.brick(legs, [s * (w / 2 - 0.075) - 0.012, h - t - deep, -d / 2 + 0.135], [s * (w / 2 - 0.075) + 0.012, h - t, d / 2 - 0.135], { skip: 'TNS' }); }
});

const glassDining = made((k, p) => {
  const { w, d, h } = p, metal = k.paint(p.item.color ? { finish: 'blackMetal', color: p.item.color } : steel(p)), glass = k.paint({ finish: 'gloss', color: '#dcebe6' }, 'glass'), edge = k.paint({ finish: 'gloss', color: '#8fb8a8' }), t = 0.012, plan = roundRect(w, d, 0.05, 4), x = w / 2 - Math.min(0.36, w * 0.19), z = d / 2 - 0.1;
  const flat = (y: number): Vec3[] => level(plan, y); k.loft(glass, [flat(h - 0.0005), level(roundRect(w * 0.6, d * 0.4, 0.05, 4), h - 0.0005)], { flat: 0, last: 'soft' });
  k.loft(edge, [level(roundRect(w - 0.004, d - 0.004, 0.05, 4), h - t), flat(h - t + 0.002), flat(h - 0.002), level(roundRect(w - 0.004, d - 0.004, 0.05, 4), h)]); k.loft(edge, [h - t + 0.001, h - 0.001].map((y) => level(roundRect(w - 0.003, d - 0.003, 0.05, 4), y)), { inside: true, tone: [0.8, 0.8] });
  for (const s of [-1, 1]) { loop(k, metal, s * x, [[-z, h - t - 0.028], [-z, 0.025], [z, 0.025], [z, h - t - 0.028]], 0.028, 0.05, true); for (const a of [-1, 1]) k.turned(k.paint({ finish: 'rubber', color: '#1c1c1c' }), [s * x, h - t - 0.004, a * (z - 0.05)], [[0.014, 0], [0.014, 0.004]], { segments: 8 }); }
  k.brick(metal, [-x, h - 0.056, -0.014], [x, h - 0.028, 0.014], { bevel: 0.002, skip: 'EW' });
});

const ovalDining = made((k, p) => {
  const { w, d, h } = p, wood = k.paint(timber(p)), n = k.b.segments(44, 20), plan = oval(1, 1, n).map(([x, z]): Vec2 => [Math.sign(x) * Math.pow(Math.abs(x), 0.82) * w / 2, Math.sign(z) * Math.pow(Math.abs(z), 0.82) * d / 2]);
  slab(k, wood, plan, h - 0.032, h, { edge: 0.007, under: 0.02, bottom: true, room: true });
  for (const [x, z] of corners(w * 0.74, d * 0.74, 0)) spun(k, wood, [x * 1.08, 0, z * 1.12], [x * 0.88, h - 0.03, z * 0.8], [[0.0135, 0], [0.019, 0.2], [0.027, 0.85], [0.024, 1]], 10);
  k.brick(wood, [-w * 0.33, h - 0.085, -0.022], [w * 0.33, h - 0.03, 0.022], { bevel: 0.004 }); for (const s of [-1, 1]) k.brick(wood, [s * w * 0.32 - 0.02, h - 0.085, -d * 0.31], [s * w * 0.32 + 0.02, h - 0.03, d * 0.31], { bevel: 0.004 });
});

/** A turned column on four swept feet. */
function pedestal(k: Shop, wood: Brush, h: number, r: number, reach: number): void {
  k.turned(wood, [0, 0.1, 0], ([[0.62, 0], [0.7, 0.03], [0.5, 0.07], [0.86, 0.2], [1, 0.3], [0.9, 0.42], [0.55, 0.55], [0.5, 0.7], [0.72, 0.78], [0.5, 0.82], [0.62, 0.92], [1.3, 1]] as const).map(([a, y]): Vec2 => [a * r, y * (h - 0.1)]), { segments: 18, last: null });
  for (const a of [45, 135, 225, 315]) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), at = (q: number, y: number): Vec3 => [c * q, y, s * q]; k.bar(wood, [at(r * 0.4, 0.22), at(reach * 0.42, 0.2), at(reach * 0.72, 0.105), at(reach * 0.92, 0.034), at(reach, 0.022)], 0.05, 0.052, { smooth: 2, bevel: 0.012, taper: (t) => 1 - 0.24 * t }); }
  k.block([-r * 0.7, 0.1, -r * 0.7], [r * 0.7, h, r * 0.7]);
}
const pedestalDining = made((k, p) => { const { h } = p, r = p.w / 2, wood = k.paint(timber(p)); round(k, wood, r, h - 0.03, h, 0.01, 46); slab(k, wood, oval(r - 0.06, r - 0.06, k.b.segments(40, 18)), h - 0.085, h - 0.03, { edge: 0.002 }); pedestal(k, wood, h - 0.05, 0.075, r * 0.72); });

const bistro = made((k, p) => {
  const { h, palette } = p, r = p.w / 2, metal = k.paint(steel(p)), top = k.paint(topOf(p, palette.style === 'farmhouse' || palette.style === 'cottage' ? palette.wood : { finish: 'marble', color: '#ece7de' }));
  slab(k, top, oval(r, r, k.b.segments(36, 16)), h - 0.024, h, { edge: 0.005, under: 0.003, bottom: true, room: true }); k.rod(metal, level(oval(r - 0.004, r - 0.004, k.b.segments(36, 16)), h - 0.023), 0.004, { segments: 5, closed: true });
  k.turned(metal, [0, 0.05, 0], [[0.05, 0], [0.036, 0.02], [0.026, 0.05], [0.023, 0.3], [0.03, 0.31], [0.03, 0.33], [0.023, 0.34], [0.023, h - 0.11], [0.07, h - 0.086], [0.13, h - 0.076], [0.13, h - 0.073]], { segments: 14, along: false, last: null });
  for (const a of [45, 135, 225, 315]) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), at = (q: number, y: number): Vec3 => [c * q, y, s * q]; k.bar(metal, [at(0.02, 0.08), at(r * 0.4, 0.058), at(r * 0.72, 0.016)], 0.036, 0.024, { smooth: 2, bevel: 0.007, taper: (t) => 1 - 0.3 * t }); k.turned(metal, [c * r * 0.71, 0, s * r * 0.71], [[0.018, 0], [0.02, 0.004], [0.012, 0.012]], { segments: 8 }); }
});

const bar = made((k, p) => {
  const { h, palette } = p, r = p.w / 2, wood = k.paint(timber(p)), metal = k.paint(palette.metal);
  round(k, wood, r, h - 0.032, h, 0.008, 36);
  k.turned(metal, [0, 0, 0], [[r * 0.76, 0], [r * 0.77, 0.004], [r * 0.76, 0.01], [0.08, 0.022], [0.04, 0.035], [0.034, 0.05], [0.034, h - 0.06], [0.11, h - 0.046], [0.11, h - 0.032]], { segments: 26, along: false, last: null });
  k.rod(metal, level(oval(0.21, 0.21, k.b.segments(24, 12)), 0.32), 0.01, { segments: 7, closed: true }); for (const a of [0, 90]) { const c = Math.cos(a * Math.PI / 180) * 0.21, s = Math.sin(a * Math.PI / 180) * 0.21; k.rod(metal, [[-c, 0.32, -s], [c, 0.32, s]], 0.007, { segments: 6, ends: null }); }
});

/** Chairs of the dining kind drawn up to a table, each turned a little by whoever left it. */
function seated(p: Piece, places: readonly (readonly [number, number, number])[]): void {
  const chair = chairs['dining-chair']!, [w, h, d] = chair.size;
  for (const [x, z, turn] of places) p.b.place([x, 0, z], turn + (p.random() - 0.5) * 9, () => { chair.build({ ...p, w, h, d, item: { type: 'dining-chair', style: 'upholstered' } }); p.b.collider([-w / 2, 0, -d / 2], [w / 2, h, d / 2]); });
}
const roundDining = made((k, p) => {
  const { h } = p, r = p.w / 2, wood = k.paint(timber(p)), seats = number(p.item.seats) ?? 0;
  round(k, wood, r, h - 0.03, h, 0.008, 46); pedestal(k, wood, h - 0.03, 0.07, r * 0.72);
  seated(p, Array.from({ length: seats }, (_, i) => { const a = i / seats * 2 * Math.PI + (seats % 2 ? 0 : Math.PI / seats); return [Math.sin(a) * (r + 0.16), Math.cos(a) * (r + 0.16), a * 180 / Math.PI + 180] as const; }));
});

/** A dark top on tapered metal legs, with chairs around it when the home asks for a set. */
const dining = (deep: number, placesFor: (p: Piece, w: number, d: number) => readonly (readonly [number, number, number])[]) => made((k, p) => {
  const { h, palette } = p, w = number(p.item.w) ?? 2, d = number(p.item.d) ?? deep, y = Math.min(h, 0.75), wood = k.paint(timber(p, palette.wood)), metal = k.paint(steel(p));
  slab(k, wood, roundRect(w, d, 0.03, 3), y - 0.036, y, { edge: 0.005, under: 0.012, bottom: true, room: true });
  for (const [x, z] of corners(w, d, 0.1, 0.09)) k.loft(metal, [[0.013, 0.0, 1.16], [0.026, y - 0.05, 1], [0.05, y - 0.036, 1]].map(([r, a, s]) => level(roundRect(r! * 2, r! * 2, 0.004, 1), a!).map(([u, v, c]): Vec3 => [u + x + Math.sign(x) * (s! - 1) * 0.2, v, c + z + Math.sign(z) * (s! - 1) * 0.2])), { along: true });
  for (const s of [-1, 1]) k.brick(metal, [-w / 2 + 0.12, y - 0.066, s * (d / 2 - 0.13) - 0.012], [w / 2 - 0.12, y - 0.036, s * (d / 2 - 0.13) + 0.012], { bevel: 0.002, skip: 'T' });
  p.b.collider([-w / 2, 0, -d / 2], [w / 2, y, d / 2]);
  seated(p, placesFor(p, w, d));
});

export const tables: PieceSet = {
  'coffee-table': { size: [1.2, 0.4, 0.6], build: coffee },
  'round-coffee-table': { size: [0.9, 0.42, 0.9], solid: disc, build: roundCoffee },
  'trunk-coffee-table': { size: [1.01, 0.47, 0.63], build: trunk },
  'nesting-tables': { size: [0.6, 0.5, 0.65], build: nesting },
  'side-table': { size: [0.5, 0.55, 0.5], build: side },
  'side-set': { size: [0.26, 0.11, 0.23], mount: 'top', build: sideSet },
  'c-table': { size: [0.46, 0.6, 0.4], build: cTable },
  'console-table': { size: [1.2, 0.85, 0.35], build: console_ },
  'console-set': { size: [0.64, 0.21, 0.15], mount: 'top', build: consoleSet },
  'sofa-table': { size: [1.4, 0.78, 0.36], build: sofaTable },
  'demilune-console': { size: [1, 0.82, 0.42], build: demilune },
  'octagonal-table': { size: [1.36, 0.6, 1.36], solid: disc, build: octagonal },
  'drum-table': { size: [0.46, 0.52, 0.46], solid: disc, build: drum },
  'trestle-table': { size: [2, 0.76, 0.9], build: trestle },
  'farmhouse-table': { size: [2, 0.76, 0.95], build: farmhouse },
  'glass-dining-table': { size: [1.8, 0.75, 0.9], build: glassDining },
  'oval-dining-table': { size: [2, 0.75, 1], solid: disc, build: ovalDining },
  'round-dining-table': { size: [1.2, 0.75, 1.2], solid: disc, build: roundDining },
  'pedestal-dining-table': { size: [1.2, 0.75, 1.2], solid: disc, build: pedestalDining },
  'bistro-table': { size: [0.6, 0.72, 0.6], solid: disc, build: bistro },
  'bar-table': { size: [0.6, 1.05, 0.6], solid: disc, build: bar },
  'dining-table': { size: [2.1, 0.83, 2.04], solid: () => [], build: dining(1, (p, w, d) => {
    const n = number(p.item.chairs) ?? 4, side = Math.min(3, Math.floor(n / 2)), xs = side === 3 ? [-0.7, 0, 0.7] : side === 2 ? [-0.55, 0.55] : side === 1 ? [0] : [], z = d / 2 + 0.2;
    return [...xs.flatMap((x) => [[x, z, 180], [x, -z, 0]] as const), ...(n > 6 ? [[w / 2 + 0.2, 0, -90], [-w / 2 - 0.2, 0, 90]] as const : [])];
  }) },
  'dining-set': { size: [2, 0.99, 2.09], solid: () => [], build: dining(0.95, (_, w, d) => [-w / 4, w / 4].flatMap((x) => [[x, d / 2 + 0.22, 180], [x, -d / 2 - 0.22, 0]] as const)) },
};
