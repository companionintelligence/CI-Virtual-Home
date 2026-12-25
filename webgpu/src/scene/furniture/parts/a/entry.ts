import type { Brush, Vec3 } from '../../../geometry/MeshBuilder';
import type { PieceSet } from '../../kit';
import { shoe, type ShoeKind } from './fillers';
import { garment, hat, scarf, tote, umbrella } from './garments';
import { stained, timber } from './joinery';
import { made, spread } from './shape';
import { number } from './upholstery';

const PAIRS: readonly (readonly [ShoeKind, string])[] = [['loafer', '#9a6236'], ['boot', '#5a3a26'], ['sneaker', '#e2dccd'], ['loafer', '#2c2521'], ['sneaker', '#56697a'], ['rain', '#a9873a'], ['sneaker', '#a5543f']], LOW = PAIRS.filter(([kind]) => kind === 'loafer' || kind === 'sneaker');
const pair = (k: Parameters<typeof shoe>[0], x: number, y: number, z: number, [kind, color]: readonly [ShoeKind, string], random: () => number, s = 0.268, low = false): void => { for (const side of [-1, 1] as const) shoe(k, [x + side * 0.052, y, z + (random() - 0.5) * 0.014], (random() - 0.5) * 9, kind, color, s, side, low); };

const shoeRow = made((k, p) => {
  const { w, random, item } = p, start = number(item.variant) ?? Math.floor(random() * 3), list = [PAIRS[start % 7]!, PAIRS[(start * 2 + 1) % 7]!, PAIRS[(start + 2) % 7]!], n = Math.max(2, Math.min(3, Math.round(w / 0.2)));
  for (let i = 0; i < n; i++) pair(k, (i - (n - 1) / 2) * 0.2, 0, 0, list[i]!, random, i === 2 ? 0.24 : 0.27);
});
const shoeRack = made((k, p) => {
  const { w, h, d, random } = p, wood = k.paint(timber(p)), metal = k.paint(p.palette.metal), x = w / 2 - 0.012, z = d / 2 - 0.014, tiers = h > 0.4 ? [0.09, 0.27, 0.45] : [0.09, 0.28], fits = Math.max(1, Math.floor((w - 0.06) / 0.215)), first = Math.floor(random() * 7);
  for (const sx of [-1, 1]) { k.bar(metal, [[sx * x, 0, z], [sx * x, h - 0.012, z], [sx * x, h - 0.012, -z], [sx * x, 0, -z]], 0.016, 0.016, { up: [0, 0, 1], bevel: 0.002 }); for (const y of tiers) k.brick(metal, [sx * x - 0.006, y - 0.022, -z], [sx * x + 0.006, y - 0.01, z], { bevel: 0.001, skip: 'NS' }); }
  tiers.forEach((y, t) => {
    for (const c of spread(5, -z + 0.028, z - 0.028)) k.brick(wood, [-x + 0.004, y - 0.01, c - 0.02], [x - 0.004, y + 0.004, c + 0.02], { bevel: 0.0025, shift: c + t, skip: 'B' }); k.block([-x, y - 0.01, -z], [x, y + 0.004, z], t === 0);
    if (t < tiers.length - 1) for (let i = 0; i < fits; i++) if (random() < 0.86) pair(k, (i - (fits - 1) / 2) * 0.215, y + 0.004, 0.008, LOW[(first + i * 2 + t * 3) % LOW.length]!, random, 0.262, true);
  });
});

/** A stand with curved hooks in two tiers, on three spread feet. */
const coatRack = made((k, p) => {
  const { h, palette, random } = p, metalStyle = ['modern', 'industrial', 'mid-century'].includes(palette.style), brush = k.paint(p.item.color ? stained(p.item.color) : metalStyle ? palette.metal : palette.wood), r = metalStyle && !p.item.color ? 0.012 : 0.019, feet = 4;
  k.turned(brush, [0, 0, 0], [[r * 0.8, 0.05], [r * 1.05, 0.09], [r * 1.05, 0.4], [r * 0.85, 1.1], [r * 0.8, h - 0.07], [r * 1.35, h - 0.055], [r * 1.5, h - 0.03], [r * 0.9, h - 0.006], [r * 0.3, h]], { segments: 12, first: 'hard' });
  for (let i = 0; i < feet; i++) { const a = (i + 0.5) / feet * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); k.rod(brush, [[c * r * 0.7, 0.26, s * r * 0.7], [c * 0.07, 0.17, s * 0.07], [c * 0.14, 0.05, s * 0.14], [c * 0.205, r * 0.6, s * 0.205]], (t) => r * (0.72 - 0.12 * t), { segments: 7, smooth: 2, ends: 'soft' }); }
  const hook = (y: number, a: number, long: number): Vec3 => { const c = Math.cos(a), s = Math.sin(a); k.rod(brush, [[c * r * 0.6, y - 0.09, s * r * 0.6], [c * long * 0.45, y - 0.075, s * long * 0.45], [c * long * 0.86, y - 0.03, s * long * 0.86], [c * long, y + 0.045, s * long]], r * 0.5, { segments: 6, smooth: 2, ends: 'soft' }); return [c * long * 0.84, y - 0.02, s * long * 0.84]; };
  const upper = spread(6, 0, 5).map((i) => hook(h - 0.12, (i + 0.5) / 6 * 2 * Math.PI, 0.15));
  for (const i of [0, 1, 2]) hook(h - 0.44, (i / 3 + 0.08) * 2 * Math.PI, 0.12);
  const colors = ['#5b5146', '#2f3a48', '#a58a66', '#6a6f5c'], first = Math.floor(random() * 4), coat = (at: Vec3, color: string, length: number, wide: number): void => k.at(at, () => garment(k, k.paint({ finish: 'wool', color }), { length, random, wide, deep: 0.82 }), { turn: Math.atan2(at[0], at[2]) * 180 / Math.PI });
  coat(upper[1]!, colors[first]!, 0.98, 0.86); coat(upper[4]!, colors[(first + 1) % 4]!, 0.86, 0.8);
  k.at([0, h - 0.084, 0], () => hat(k, k.paint({ finish: 'wicker', color: '#d3b27a' }), k.paint({ finish: 'cotton', color: '#4a3a2c' }), 0.14), { turn: 40, pitch: 5 });
  k.at(upper[0]!, () => scarf(k, k.paint({ finish: 'knit', color: palette.accent }), random, 0.6), { turn: Math.atan2(upper[0]![0], upper[0]![2]) * 180 / Math.PI });
});

const wallHooks = made((k, p) => {
  const { w, d, palette, random } = p, wall = -d / 2, wood = k.paint(p.item.color ? timber(p) : palette.wood), metal = k.paint(palette.metal), n = Math.max(2, Math.round(w / 0.15)), y = 0.1, at = (i: number): Vec3 => [-w / 2 + (i + 0.5) * w / n, y, wall + 0.02];
  k.brick(wood, [-w / 2, y - 0.045, wall], [w / 2, y + 0.045, wall + 0.02], { bevel: 0.005, skip: 'N' });
  for (let i = 0; i < n; i++) {
    const [x, , z] = at(i); k.brick(metal, [x - 0.011, y - 0.034, z], [x + 0.011, y + 0.034, z + 0.004], { bevel: 0.002, skip: 'N' });
    k.rod(metal, [[x, y + 0.012, z + 0.002], [x, y + 0.014, z + 0.034], [x, y + 0.032, z + 0.056], [x, y + 0.056, z + 0.062]], 0.0052, { segments: 6, smooth: 2, ends: 'soft' }); k.rod(metal, [[x, y - 0.018, z + 0.002], [x, y - 0.03, z + 0.022], [x, y - 0.014, z + 0.034]], 0.0046, { segments: 6, smooth: 2, ends: 'soft' });
  }
  const [hx, , hz] = at(Math.min(1, n - 1)); k.at([hx, y - 0.028, hz + 0.016], () => hat(k, k.paint({ finish: 'wicker', color: '#d6b679' }), k.paint({ finish: 'cotton', color: palette.accent }), 0.125), { pitch: 84 });
  if (n >= 4) { const [x, , z] = at(n - 1); k.at([x, y + 0.01, z + 0.03], () => tote(k, k.paint({ finish: 'cotton', color: '#d9cdb4' }), k.paint({ finish: 'cotton', color: '#a5895f' }), random, 0.3, 0.32)); }
  if (n >= 6) { const [x, , z] = at(n - 3); k.at([x, y + 0.02, z + 0.012], () => scarf(k, k.paint({ finish: 'knit', color: palette.fabric2.color ?? palette.accent }), random, 0.52)); }
});

const robeHook = made((k, p) => {
  const { d, h, palette, random } = p, wall = -d / 2, metal = k.paint(palette.metal), y = h - 0.02;
  k.at([0, y - 0.012, wall], () => k.turned(metal, [0, 0, 0], [[0.022, 0], [0.022, 0.004], [0.012, 0.007], [0.007, 0.009]], { segments: 12, along: false }), { pitch: 90 }); k.rod(metal, [[0, y - 0.012, wall + 0.006], [0, y - 0.016, wall + 0.036], [0, y + 0.002, wall + 0.052], [0, y + 0.022, wall + 0.054]], 0.006, { segments: 7, smooth: 2, ends: 'soft' });
  k.at([0, y - 0.01, wall + 0.07], () => { const cloth: Brush = k.paint(p.own('terry', '#ece7dc')); garment(k, cloth, { length: 0.95, random, look: 'robe', deep: 0.86, wide: 1 }); });
});

const umbrellas = made((k, p) => {
  const { palette, random, item } = p, metal = k.paint(palette.metal), steel = k.paint({ finish: 'brushedSteel' }), wood = k.paint({ finish: 'walnut', color: '#5f4029' }), colors = [palette.fabric2.color ?? '#7b6a58', '#22282f', palette.accent, '#6d3a34'], first = (number(item.variant) ?? Math.floor(random() * 4)) % 4;
  k.turned(metal, [0, 0, 0], [[0.084, 0], [0.09, 0.004], [0.094, 0.41], [0.097, 0.414], [0.095, 0.42], [0.088, 0.414], [0.086, 0.022]], { segments: 24, along: false, last: null }); k.turned(k.paint({ finish: 'blackMetal' }), [0, 0.02, 0], [[0.088, 0], [0.086, 0.002]], { segments: 14, last: 'hard' }); k.b.occluder([-0.08, 0, -0.08], [0.08, 0.42, 0.08]); k.block([-0.075, 0, -0.075], [0.075, 0.36, 0.075]);
  for (const [i, turn, lean] of [[0, 30, 4.4], [1, 155, 5.2], [2, 280, 4.8]] as const) { const a = turn * Math.PI / 180; umbrella(k, [-Math.sin(a) * 0.03, 0.022, -Math.cos(a) * 0.03], turn, lean, k.paint({ finish: 'canvas', color: colors[(first + i) % 4]! }), i === 1 ? k.paint({ finish: 'plastic', color: '#1f1d1b' }) : wood, steel, 0.93 + 0.03 * i); }
});

export const entry: PieceSet = {
  'shoe-rack': { size: [0.8, 0.49, 0.32], build: shoeRack },
  'shoe-row': { size: [0.6, 0.11, 0.26], solid: () => [], build: shoeRow },
  'coat-rack': { size: [0.42, 1.8, 0.47], build: coatRack },
  'wall-hooks': { size: [0.6, 0.2, 0.11], mount: 'wall', mountY: 1.55, build: wallHooks },
  'robe-hook': { size: [0.52, 1.02, 0.18], mount: 'wall', mountY: 0.55, build: robeHook },
  'umbrella-stand': { size: [0.2, 0.97, 0.19], build: umbrellas },
};
