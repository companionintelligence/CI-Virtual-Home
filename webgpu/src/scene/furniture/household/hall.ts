import type { Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { hat, scarf, tote, umbrella } from '../parts/a/garments';
import { clamp, ease, type Shop } from '../parts/a/shape';
import { between, jitter } from '../parts/d/shapes';
import { blend, board, BRASS, cloth, IRON, num, oneOf, screw, str, TAU, texts, wood } from '../things/make';
import { aged, made, used, yes } from './parts';

interface Cut { /** From the hook to the hem. */ long: number; /** Room between the hook and the wall. */ behind?: number; wide: number; deep: number; finish: Surface['finish']; color: string; front: 'zip' | 'buttons' | 'open'; neck: 'stand' | 'lapel' | 'hood' | 'none' | 'turned'; /** Seams across the body, for down that is sewn into tubes. */ quilt?: number; hem?: 'knit'; cuffs?: 'knit'; belt?: boolean; pockets?: 'flap' | 'slit' | 'chest'; trim?: 'fur'; lining?: string; stitched?: string; buttons?: string }
/** Clothes of the door, as different people own them. */
const CLOTHES: Readonly<Record<string, Cut>> = {
  parka: { long: 0.96, wide: 1.1, deep: 1.3, finish: 'canvas', color: '#5d6249', front: 'zip', neck: 'hood', trim: 'fur', pockets: 'flap', lining: '#a5602f' },
  puffer: { long: 0.7, wide: 1.14, deep: 1.6, finish: 'cotton', color: '#2f3d4c', front: 'zip', neck: 'stand', quilt: 8, pockets: 'slit' },
  raincoat: { long: 0.92, wide: 1.1, deep: 1.05, finish: 'gloss', color: '#d2a233', front: 'buttons', neck: 'hood', pockets: 'flap', buttons: '#c9ccca' },
  trench: { long: 1.12, wide: 1, deep: 1, finish: 'cotton', color: '#b89f78', front: 'buttons', neck: 'lapel', belt: true, pockets: 'slit', buttons: '#4a3526' },
  overcoat: { long: 1.08, wide: 1.04, deep: 1.12, finish: 'wool', color: '#3b3d42', front: 'buttons', neck: 'lapel', pockets: 'flap', buttons: '#1f1d1c' },
  tweed: { long: 0.76, wide: 1, deep: 1, finish: 'wool', color: '#7d6a52', front: 'open', neck: 'lapel', pockets: 'flap', buttons: '#5a3a22', lining: '#6b2f2c' },
  denim: { long: 0.62, wide: 1, deep: 1, finish: 'canvas', color: '#5a7590', front: 'open', neck: 'turned', pockets: 'chest', stitched: '#c08a4a', buttons: '#b98a52', lining: '#7c93a8' },
  cardigan: { long: 0.68, wide: 0.98, deep: 1.1, finish: 'knit', color: '#8d6f63', front: 'buttons', neck: 'none', hem: 'knit', cuffs: 'knit', buttons: '#5b4031' },
  fleece: { long: 0.68, wide: 1.04, deep: 1.2, finish: 'terry', color: '#4c6a62', front: 'zip', neck: 'stand', pockets: 'slit' },
  hoodie: { long: 0.7, wide: 1.02, deep: 1.1, finish: 'cotton', color: '#8c8f92', front: 'zip', neck: 'hood', hem: 'knit', cuffs: 'knit' },
  leather: { long: 0.63, wide: 1, deep: 1.05, finish: 'leather', color: '#33251d', front: 'open', neck: 'turned', pockets: 'slit', lining: '#4a3c36' },
};
const OTHER = ['scarf', 'umbrella', 'hat', 'cap', 'beanie', 'bag', 'rucksack', 'lead', 'none'];

/** Half-widths and half-depths of a coat that hangs by its loop, by how far down it is: all its weight pulls at the neck, so the shoulders fall steeply and the cloth stands off the wall below them. */
const BODY: readonly (readonly [down: number, w: number, d: number])[] = [[0.012, 0.04, 0.02], [0.03, 0.064, 0.034], [0.06, 0.092, 0.046], [0.105, 0.128, 0.056], [0.17, 0.15, 0.062], [0.28, 0.157, 0.064], [0.42, 0.16, 0.064], [0.58, 0.168, 0.067], [0.76, 0.178, 0.07], [0.95, 0.188, 0.073], [1.15, 0.196, 0.075]];
const across = (y: number): Vec2 => { let i = 1; while (i < BODY.length - 1 && BODY[i]![0] < y) i++; const [y0, w0, d0] = BODY[i - 1]!, [y1, w1, d1] = BODY[i]!, t = clamp((y - y0) / (y1 - y0)); return [w0 + (w1 - w0) * t, d0 + (d1 - d0) * t]; };

/** A piece of clothing hanging from a hook at the origin, its back toward the wall. `s` makes it a child's. */
function garment(k: Shop, p: Piece, cut: Cut, color: string, s: number, use: number): void {
  const { b } = p, fine = b.quality > 0.7, n = fine ? 40 : 20, phase = p.random() * TAU, long = cut.long * s, puffy = cut.quilt !== undefined, stiff = puffy || cut.finish === 'leather' || cut.finish === 'gloss', open = cut.front === 'open' ? 1 : 0, lean = jitter(p, 0.02), brush = k.paint({ finish: cut.finish, color }), rib = k.paint({ finish: 'knit', color: blend(color, '#000000', 0.12) }), dark = k.paint({ finish: 'cotton', color: cut.lining ?? blend(color, '#1a1816', 0.45) });
  const rows: number[] = [0.012, 0.035, 0.07, 0.115, 0.175].map((y) => y * s), last = long, body = puffy ? cut.quilt! * (fine ? 4 : 2) : fine ? 9 : 5;
  for (let i = 1; i <= body; i++) rows.push(0.175 * s + (last - 0.175 * s) * i / body);
  const shade = new Map<string, number>();
  // Cloth held at one point falls in deep, narrow folds that open downward. Down stands off in tubes instead.
  const point = (a: number, y: number, out = 0): Vec3 => {
    const v = y / s, t = y / long, c = Math.cos(a), z = Math.sin(a), [w, d] = across(v), fall = ease(0.1, 0.95, t) * (stiff ? 0.45 : 1), wave = Math.sin(a * 4 + phase + 0.9 * Math.sin(t * 2.6 + phase)), fine2 = Math.sin(a * 7 - phase * 1.7 + t * 1.4), f = (Math.sign(wave) * Math.pow(Math.abs(wave), 0.7) * 0.6 + 0.4 * fine2) * fall;
    const tube = puffy && t > 0.12 ? Math.abs(Math.sin((y - 0.175 * s) / (last - 0.175 * s) * cut.quilt! * Math.PI)) : 0, belt = cut.belt ? 1 - 0.1 * Math.exp(-(Math.pow((v - 0.5) / 0.05, 2))) : 1, puff = puffy ? (0.017 + 0.0035 * Math.sin(a * 5 + phase + Math.floor((y - 0.175 * s) / (last - 0.175 * s) * cut.quilt!) * 2.3)) * Math.pow(tube, 0.6) - 0.006 + 0.0016 * (1 - tube) * Math.sin(a * 23 + y * 40) : 0, hemmed = cut.hem ? 1 - 0.13 * ease(long - 0.07 * s, long - 0.02 * s, y) : 1;
    const back = z < 0 ? 0.62 : 1, x = c * (w * cut.wide * belt * hemmed + 0.008 * f + puff + out) + lean * t, deep = z * (d * cut.deep * back * belt * hemmed + 0.024 * f + puff + out), q: Vec3 = [x * s, -y - (y > long - 0.001 ? 0.01 * s * Math.sin(a * 3 + phase) * (stiff ? 0.4 : 1) : 0), Math.max(-(cut.behind ?? 0.05), deep * s)];
    shade.set(q.join(), (0.62 + 0.38 * ease(-0.9, 0.35, f)) * (puffy && t > 0.12 ? 0.7 + 0.3 * Math.sqrt(tube) : 1) * (0.8 + 0.2 * ease(-0.05, 0.03, q[2])));
    return q;
  };
  // The front closes where one side lies over the other; hung open, one looks at the lining between them.
  const gap = (y: number): number => (open ? 0.1 + 0.32 * ease(0.1, 0.9, y / long) : -0.035), front = TAU / 4, ring = (y: number): Vec3[] => Array.from({ length: n }, (_, i) => { const g = gap(y); return point(front - g - (TAU - 2 * g) * i / (n - 1), y, i > n / 2 ? 0.0035 : 0); });
  const rings = rows.map((y) => ring(y)), dim = (q: Vec3): number => shade.get(q.join()) ?? 1;
  k.sheet(brush, n - 1, rows.length - 1, (u, v) => rings[Math.round((1 - v) * (rows.length - 1))]![Math.round(u * (n - 1))]!, { exact: true, dim });
  // Inside: a lining just behind the shell, seen at the neck, the hem and an open front.
  const inner = [rows[0]!, rows[3]!, ...rows.slice(5).filter((_, i, all) => i % 2 === 0 || i === all.length - 1)].map((y, i, all) => (i === all.length - 1 ? y - 0.012 : y)), m = fine ? 22 : 12, skin = inner.map((y) => Array.from({ length: m }, (_, i) => { const g = open ? gap(y) + 0.02 : -0.03, a = front + g + (TAU - 2 * g) * i / (m - 1), [x, yy, z] = point(a, y, -0.006); return [x, Math.max(yy, -long + 0.006), z] as Vec3; }));
  k.sheet(dark, m - 1, inner.length - 1, (u, v) => skin[Math.round((1 - v) * (inner.length - 1))]![Math.round(u * (m - 1))]!, { exact: true, dim: () => 0.55 });
  const zf = (y: number, x = 0): number => { const [w, d] = across(y / s), q = clamp(1 - Math.pow(x / (w * cut.wide * s), 2)); return (d * cut.deep * Math.sqrt(q)) * s; }, edge = (side: 1 | -1, y: number, out = 0.004): Vec3 => { const q = point(front - side * gap(y), y, out); return [q[0], q[1], q[2]]; };
  if (cut.front === 'zip') k.bar(k.paint({ finish: 'plastic', color: blend(color, '#111111', 0.5) }), rows.filter((_, i) => i > 1).map((y) => { const q = point(front, y, puffy ? 0.002 : 0.004); return [q[0], q[1], q[2] + 0.001] as Vec3; }), 0.014 * s, 0.004, { up: [0, 0, 1], ends: null, bevel: 0.001 });
  else if (cut.front === 'buttons') { k.bar(brush, rows.filter((_, i) => i > 2).map((y) => { const q = point(front - 0.1, y, 0.004); return q; }), 0.036 * s, 0.004, { up: [0, 0, 1], ends: null, bevel: 0.0015 }); const count = Math.max(3, Math.round((long - 0.3 * s) / 0.13)); for (let i = 0; i < count; i++) { const y = 0.24 * s + (long * 0.86 - 0.24 * s) * i / (count - 1), q = point(front - 0.1, y, 0.007); k.at([q[0], q[1], q[2]], () => k.turned(k.paint({ finish: 'plastic', color: cut.buttons ?? '#2a221c' }), [0, 0, 0], [[0.0095, 0], [0.0095, 0.002], [0.007, 0.0032]], { segments: fine ? 12 : 7 }), { pitch: 90 }); } }
  if (cut.belt) { const y = 0.5 * s, r = Array.from({ length: fine ? 24 : 14 }, (_, i, ) => point(-i / (fine ? 24 : 14) * TAU, y, 0.006)); k.bar(brush, r, 0.045 * s, 0.004, { up: [0, 0, 1], closed: true }); const q = point(front, y, 0.012); k.bar(brush, [q, [q[0] + 0.02, q[1] - 0.09, q[2] + 0.004], [q[0] + 0.026, q[1] - 0.26, q[2] + 0.006]], 0.042 * s, 0.004, { up: [0, 0, 1], smooth: 1 }); k.brick(k.paint({ finish: 'leather', color: '#4a3424' }), [q[0] - 0.024, q[1] - 0.027, q[2]], [q[0] + 0.024, q[1] + 0.027, q[2] + 0.006]); }
  // What has served for long is mended somewhere: at an elbow, or low on the front. Not every coat, and never all in one place.
  const mended = use > 0.55 && (cut.finish === 'wool' || cut.finish === 'canvas' || cut.finish === 'knit') ? ['left', 'right', 'front', '', ''][Math.floor(p.random() * 5)]! : '', patch = k.paint({ finish: cut.finish === 'knit' ? 'wool' : 'cotton', color: blend(color, p.random() < 0.5 ? '#6b4a32' : '#d8c8a8', 0.38) });
  if (mended === 'front') { const a0 = front + (p.random() < 0.5 ? 0.75 : -0.75), y0 = long * between(p, 0.68, 0.8), wide = 0.3, tall = 0.075 * s; k.sheet(patch, 6, 4, (u, v) => point(a0 + wide * (0.5 - u), y0 + tall * (0.5 - v), 0.0035), { exact: true, dim }); }
  // Sleeves: set in under the shoulder, folded over at the elbow by years of wearing, hanging before the seam at the side.
  const arm = Math.min(0.62, cut.long * 0.82 + 0.06) * s, stops = puffy ? (fine ? 25 : 13) : fine ? 11 : 6, r = fine ? 14 : 8, fat = (puffy ? 1.18 : cut.finish === 'knit' ? 0.92 : 1);
  for (const side of [-1, 1]) {
    const twist = jitter(p, 0.4), bent = between(p, 0.5, 1.2), axis = (t: number): Vec3 => { const top: Vec3 = [side * 0.104 * cut.wide, -0.088, 0.006], y = -0.088 - (arm / s) * t; const out = 0.1 + 0.066 * ease(0, 0.3, t) + 0.012 * ease(0.3, 1, t); return t === 0 ? [top[0] * s, top[1] * s, top[2] * s] : [side * out * cut.wide * s, y * s, (0.012 + 0.036 * bent * ease(0.35, 0.95, t) + 0.01 * ease(0, 0.3, t) * cut.deep) * s]; };
    const loop = (t: number, big = 1): Vec3[] => { const c = axis(t), half = (0.05 - 0.008 * ease(0.2, 1, t)) * fat * (0.45 + 0.55 * ease(0, 0.14, t)), thin = (0.036 - 0.004 * t) * fat * (0.5 + 0.5 * ease(0, 0.16, t)) * (stiff ? 1.12 : 1), at = Math.sin(t * TAU * (puffy ? 0 : 2.4) + phase + side), tube = puffy ? 0.9 + 0.17 * Math.pow(Math.abs(Math.sin(t * 6 * Math.PI)), 0.6) : 1; return Array.from({ length: r }, (_, i): Vec3 => { const a = -i / r * TAU, crease = 1 + (stiff ? 0.05 : 0.1) * ease(0.1, 0.4, t) * Math.sin(a * 2 + at * 1.6 + twist) + 0.05 * Math.sin(a * 3 - at * 2); return [c[0] + Math.cos(a) * half * crease * tube * big * s, c[1] + (t > 0.05 && t < 0.98 ? 0.006 * s * Math.sin(a * 2 + t * 14) : 0), c[2] + Math.sin(a) * thin * crease * tube * big * s]; }); };
    const ts = Array.from({ length: stops }, (_, i) => i / (stops - 1)), dims = ts.map((t) => (t === 0 ? 0.6 : 0.86 + 0.14 * Math.sin(t * TAU * 2.4 + phase + side)));
    k.loft(brush, [...ts.map((t) => loop(t)), loop(1, 0.9), ts.length && loop(1, 0.82).map(([x, y, z]): Vec3 => [x, y + 0.035 * s, z])].filter(Array.isArray) as Vec3[][], { along: true, last: 'hard', tone: [...dims, 0.6, 0.2] });
    if (mended === (side < 0 ? 'left' : 'right')) k.sheet(patch, 6, 5, (u, v) => { const t = 0.62 - 0.17 * v, ring = loop(t, 1.05), q = (0.62 + 0.26 * u) * r, i = Math.floor(q), a = ring[i % r]!, e = ring[(i + 1) % r]!, f = q - i; return [a[0] + (e[0] - a[0]) * f, a[1] + (e[1] - a[1]) * f, a[2] + (e[2] - a[2]) * f + 0.0012]; }, { exact: true });
    if (cut.cuffs) k.loft(rib, [loop(0.995, 0.94), loop(1, 0.8).map(([x, y, z]): Vec3 => [x, y - 0.012 * s, z]), loop(1, 0.78).map(([x, y, z]): Vec3 => [x, y - 0.055 * s, z]), loop(1, 0.6).map(([x, y, z]): Vec3 => [x, y - 0.05 * s, z])], { along: true, last: 'hard', tone: [0.7, 1, 1, 0.3] });
  }
  if (cut.hem) { const h = 0.055 * s, r2 = (y: number, out: number): Vec3[] => Array.from({ length: fine ? 30 : 16 }, (_, i) => { const a = -i / (fine ? 30 : 16) * TAU, q = point(a, long - 0.002, out); return [q[0], -long - y, q[2]] as Vec3; }); k.loft(rib, [r2(-0.012, 0.002), r2(0, 0.003), r2(h, -0.002), r2(h, -0.01), r2(h - 0.02, -0.014)], { along: true, last: 'hard', tone: [0.75, 1, 1, 0.5, 0.2] }); }
  // Pockets.
  const pocket = cut.pockets, py = (cut.belt ? 0.62 : Math.min(0.56, cut.long * 0.66)) * s;
  for (const side of [-1, 1]) if (pocket === 'flap') { const x = side * 0.09 * cut.wide * s, q = zf(py, x); k.at([x + lean * 0.5, -py, q + 0.004], () => k.brick(brush, [-0.062 * s, -0.03 * s, -0.012], [0.062 * s, 0.02 * s, 0.0045], { bevel: 0.002, dim: ([, y]) => (y < -0.02 * s ? 0.72 : 1) }), { turn: side * 24, roll: side * -4 }); } else if (pocket === 'slit') { const x = side * 0.095 * cut.wide * s; k.bar(k.paint({ finish: cut.finish, color: blend(color, '#000000', 0.25) }), [[x, -py + 0.055 * s, zf(py - 0.055, x) + (puffy ? 0.012 : 0.006)], [x + side * 0.03 * s, -py - 0.07 * s, zf(py, x + side * 0.03) + (puffy ? 0.012 : 0.006)]], 0.018 * s, 0.003, { up: [0, 0, 1] }); } else if (pocket === 'chest') { const x = side * 0.08 * s, y = 0.25 * s; k.at([x, -y, zf(y, x) + 0.003], () => { k.brick(brush, [-0.047, -0.12, -0.012], [0.047, 0.004, 0.0025], { bevel: 0.0015 }); k.brick(brush, [-0.05, -0.028, 0], [0.05, 0.008, 0.005], { bevel: 0.0015 }); k.at([0, -0.014, 0.005], () => k.turned(k.paint({ finish: 'brass', color: '#a97a44' }), [0, 0, 0], [[0.007, 0], [0.007, 0.002], [0.004, 0.003]], { segments: 9 }), { pitch: 90 }); }, { turn: side * 22 }); }
  if (cut.stitched) for (const side of [-1, 1] as const) k.rod(k.paint({ finish: 'cotton', color: cut.stitched }), [0.14, 0.24, 0.36, 0.5, 0.6].filter((y) => y * s < long).map((y) => { const q = point(front - side * (gap(y * s) + 0.12), y * s, 0.0035); return q; }), 0.0009, { segments: 3, ends: null });
  // The neck.
  const neck = cut.neck, nz = (y: number): number => zf(y) + 0.004;
  if (neck === 'stand') k.loft(brush, [0.052, 0.03, 0.006, -0.012, -0.016, 0.004, 0.03].map((y, j) => Array.from({ length: fine ? 20 : 12 }, (_, i): Vec3 => { const a = -i / (fine ? 20 : 12) * TAU, q = [1.12, 1.16, 1.12, 1.02, 0.9, 0.82, 0.8][j]!; return [Math.cos(a) * 0.058 * q * s, (-y - (Math.sin(a) > 0 ? 0.03 * Math.sin(a) : 0)) * s, (Math.sin(a) * 0.034 * q + 0.006) * s]; })), { along: true, tone: [0.7, 1, 1, 1, 0.8, 0.5, 0.3] });
  else if (neck === 'lapel' || neck === 'turned') for (const side of [-1, 1] as const) {
    const foot = neck === 'lapel' ? 0.33 : 0.16, e = (y: number): Vec3 => { const q = edge(side, y * s, 0.007); return [q[0] + side * (neck === 'lapel' ? 0.03 : 0.036) * s * (1 - Math.pow(y / foot, 2) * 0.8), q[1], Math.max(q[2], nz(y * s)) + 0.004]; };
    k.bar(brush, [[side * 0.006, 0.004 * s, -0.014 * s], [side * 0.042 * s, -0.012 * s, -0.004 * s], [side * 0.062 * s, -0.045 * s, 0.024 * s], [side * 0.054 * s, -0.09 * s, nz(0.09 * s) + 0.001], ...(neck === 'lapel' ? [e(0.14), e(0.2), e(0.27), e(0.33)] : [e(0.13), e(0.16)])], (neck === 'lapel' ? 0.066 : 0.058) * s, 0.007, { up: [0, 0.2, 1], smooth: 1, bevel: 0.0025, taper: (t) => (neck === 'lapel' ? 0.85 + 0.35 * Math.sin(clamp(t * 1.5) * Math.PI) - 0.78 * ease(0.6, 1, t) : 1 - 0.25 * ease(0.8, 1, t)) });
  }
  else if (neck === 'none') k.bar(rib, [[-0.02 * s, -0.004, -0.02 * s], [-0.054 * s, -0.03 * s, 0.006], [-0.05 * s, -0.09 * s, nz(0.09 * s)], [-0.022 * s, -0.19 * s, nz(0.19 * s) + 0.003], [0.004, -0.29 * s, nz(0.29 * s) + 0.005], [0.022 * s, -0.19 * s, nz(0.19 * s) + 0.003], [0.05 * s, -0.09 * s, nz(0.09 * s)], [0.054 * s, -0.03 * s, 0.006], [0.02 * s, -0.004, -0.02 * s]], 0.028 * s, 0.006, { up: [0, 0, 1], smooth: 1 });
  else {
    // An empty hood flops forward over the collar and folds in on itself.
    const w = [0.035, 0.085, 0.112, 0.118, 0.106, 0.07], y = [0, 0.03, 0.09, 0.16, 0.225, 0.262], z = [0.004, 0.026, 0.05, 0.062, 0.06, 0.05], d = [0.014, 0.03, 0.04, 0.04, 0.03, 0.012], q = fine ? 22 : 12;
    k.loft(brush, w.map((half, j) => Array.from({ length: q }, (_, i): Vec3 => { const a = -i / q * TAU, crease = 1 + 0.12 * Math.sin(a * 3 + phase + j * 0.5) * (j / 5), dip = Math.sin(a) > 0 ? 1 - 0.55 * Math.exp(-(Math.pow(Math.cos(a) / 0.34, 2))) * ease(0, 3, j) : 1; return [Math.cos(a) * half * crease * s, (-y[j]! - 0.012 * Math.cos(a * 2) * (j / 5)) * s, (z[j]! * (0.6 + 0.4 * cut.deep) + Math.sin(a) * d[j]! * dip * crease) * s]; })), { along: true, last: 'soft', first: 'soft', dim: ([x, yy, zz]) => 0.62 + 0.38 * ease(0, 0.03, Math.abs(x) + (zz < 0.05 * s ? 0.02 : 0) + (yy > -0.06 ? 0.02 : 0)), tone: [0.8, 1, 1, 1, 0.9, 0.7] });
    const rim: Vec3[] = [[-0.03, -0.012, 0.03], [-0.088, -0.06, 0.056], [-0.1, -0.15, 0.078], [-0.058, -0.235, 0.09], [0, -0.262, 0.088], [0.058, -0.235, 0.09], [0.1, -0.15, 0.078], [0.088, -0.06, 0.056], [0.03, -0.012, 0.03]].map(([x, yy, zz]): Vec3 => [x! * s, yy! * s, zz! * (0.6 + 0.4 * cut.deep) * s + 0.008]);
    if (cut.trim === 'fur') k.rod(k.paint({ finish: 'fur', color: '#a08a6c' }), rim, (t) => 0.019 * s * (1 + 0.14 * Math.sin(t * 61) + 0.1 * Math.sin(t * 97)), { segments: 8, smooth: fine ? 3 : 1, ends: 'soft' });
    else { k.rod(brush, rim, 0.0075 * s, { segments: 6, smooth: fine ? 2 : 1, ends: 'soft' }); for (const side of [-1, 1]) k.rod(k.paint({ finish: 'cotton', color: blend(color, '#ffffff', 0.55) }), [[side * 0.03 * s, -0.25 * s, 0.1 * s], [side * 0.035 * s, -0.33 * s, nz(0.33 * s) + 0.006], [side * (0.034 + jitter(p, 0.008)) * s, -0.4 * s, nz(0.4 * s) + 0.004]], 0.0022, { segments: 5, smooth: 1 }); }
  }
  // The loop it hangs by.
  k.rod(dark, [[-0.018, -0.012, -0.014], [-0.007, 0.006, -0.004], [0.007, 0.006, -0.004], [0.018, -0.012, -0.014]], 0.0017, { segments: 4, smooth: 1 });
}

function cap(k: Shop, color: string, knit: boolean): void {
  const brush = k.paint({ finish: knit ? 'knit' : 'cotton', color }), n = k.b.quality > 0.7 ? 20 : 12;
  if (knit) { k.loft(brush, [[0.016, 0], [0.05, -0.022], [0.088, -0.085], [0.098, -0.15], [0.102, -0.152], [0.105, -0.158], [0.104, -0.205], [0.098, -0.212]].map(([r, y], j) => Array.from({ length: n }, (_, i): Vec3 => { const a = -i / n * TAU, q = 1 + 0.07 * Math.sin(a * 3 + j * 0.4); return [Math.cos(a) * r! * q, y!, Math.sin(a) * r! * 0.55 * q + 0.03]; })), { along: true, first: 'soft', last: 'hard', tone: [1, 1, 1, 0.9, 0.6, 1, 1, 0.5] }); return; }
  // A cap hung by the strap at its back: the crown sags and the peak points down and out.
  k.loft(brush, [[0.012, 0], [0.05, 0.012], [0.082, 0.045], [0.092, 0.085], [0.092, 0.112]].map(([r, z]) => Array.from({ length: n }, (_, i): Vec3 => { const a = -i / n * TAU; return [Math.cos(a) * r!, Math.sin(a) * r! * 1.08 - 0.1, 0.125 - z! + Math.sin(a) * -0.012]; })), { first: 'soft' });
  k.sheet(brush, 8, 3, (u, v) => { const a = Math.PI * (0.16 + 0.68 * u), r = 0.09 + 0.075 * v * Math.sin(a); return [-Math.cos(a) * (0.09 + 0.012 * v), -0.1 - Math.sin(a) * r, 0.02 + 0.012 * v + 0.016 * Math.pow(Math.abs(Math.cos(a)), 2)]; }); k.sheet(brush, 8, 3, (u, v) => { const a = Math.PI * (0.16 + 0.68 * (1 - u)), r = 0.09 + 0.075 * v * Math.sin(a); return [-Math.cos(a) * (0.09 + 0.012 * v), -0.1 - Math.sin(a) * r, 0.0165 + 0.012 * v + 0.016 * Math.pow(Math.abs(Math.cos(a)), 2)]; });
}
function rucksack(k: Shop, color: string, s = 1): void {
  const brush = k.paint({ finish: 'canvas', color }), trim = k.paint({ finish: 'leather', color: '#5b4030' }), web = k.paint({ finish: 'canvas', color: blend(color, '#14130f', 0.55) }), n = k.b.quality > 0.7 ? 28 : 14, sq = (w: number, d: number, y: number, z: number): Vec3[] => Array.from({ length: n }, (_, i): Vec3 => { const a = -(i + 0.5) / n * TAU, c = Math.cos(a), q = Math.sin(a), f = (v: number): number => Math.sign(v) * Math.pow(Math.abs(v), 0.55); return [f(c) * w * s, y * s + 0.006 * Math.sin(a * 5) * s, (z + f(q) * d) * s]; });
  k.rod(web, [[-0.03 * s, -0.075 * s, 0.03], [-0.014 * s, -0.012 * s, 0.012], [0, 0.004, 0.006], [0.014 * s, -0.012 * s, 0.012], [0.03 * s, -0.075 * s, 0.03]], 0.006, { segments: 6, smooth: 1 });
  k.loft(brush, [sq(0.06, 0.03, -0.062, 0.07), sq(0.12, 0.055, -0.075, 0.08), sq(0.142, 0.07, -0.13, 0.086), sq(0.146, 0.078, -0.26, 0.09), sq(0.15, 0.08, -0.4, 0.092), sq(0.146, 0.076, -0.47, 0.09), sq(0.12, 0.055, -0.49, 0.085)], { along: true, first: 'soft', last: 'soft', tone: [0.9, 1, 0.85, 1, 0.95, 0.8, 0.5] });
  k.loft(brush, [sq(0.1, 0.02, -0.29, 0.168), sq(0.112, 0.026, -0.3, 0.172), sq(0.114, 0.03, -0.4, 0.176), sq(0.105, 0.024, -0.45, 0.17)], { along: true, first: 'soft', last: 'soft', tone: [0.8, 1, 1, 0.7] });
  k.loft(brush, [sq(0.132, 0.05, -0.072, 0.098), sq(0.148, 0.062, -0.1, 0.112), sq(0.15, 0.064, -0.19, 0.118), sq(0.146, 0.06, -0.2, 0.116)], { along: true, tone: [1, 1, 1, 0.6] });
  for (const x of [-0.06, 0.06]) { k.bar(trim, [[x * s, -0.16 * s, 0.186 * s], [x * s, -0.215 * s, 0.186 * s], [x * s, -0.3 * s, 0.2 * s], [x * s, -0.35 * s, 0.209 * s]], 0.02 * s, 0.004, { up: [0, 0, 1], smooth: 1 }); k.brick(k.paint(BRASS), [(x - 0.014) * s, -0.262 * s, 0.194 * s], [(x + 0.014) * s, -0.236 * s, 0.2 * s], { bevel: 0.001 }); }
  for (const x of [-1, 1]) k.bar(web, [[x * 0.05 * s, -0.09 * s, 0.02 * s], [x * 0.1 * s, -0.2 * s, 0.006 * s], [x * 0.13 * s, -0.36 * s, 0.01 * s], [x * 0.12 * s, -0.46 * s, 0.03 * s]], 0.04 * s, 0.009, { up: [0, 0, 1], smooth: 1 });
}

/**
 * What a household takes off at the door, hook by hook: `wears` names it from left to right (parka, puffer, raincoat, trench, overcoat, tweed, denim, cardigan, fleece, hoodie, leather, scarf, umbrella, hat, cap, beanie, bag,
 * rucksack, lead, none); "small" before a name makes it a child's; two on one hook are joined by a plus. `colors` go with them. `hooks`: iron, brass, steel or pegs of wood; `shelf` puts a board over them; `narrow` is for a passage: shorter hooks, and coats that hang flat against the wall.
 */
const coats = made((k: Shop, p) => {
  const { b, w, h, d } = p, zw = -d / 2, use = used(p), wears = texts(p.item.wears, ['parka', 'scarf', 'small raincoat', 'denim']), colors = texts(p.item.colors, []), kind = oneOf(p, 'hooks', ['iron', 'brass', 'steel', 'pegs']), shelf = yes(p.item.shelf, false), flat = yes(p.item.narrow, false) ? 0.58 : 1, y = h - (shelf ? 0.19 : 0.05), timber = wood(str(p.item.wood, '#b08a5e')), painted = p.item.board === 'white', back = zw + 0.02, metal = kind === 'brass' ? BRASS : kind === 'steel' ? { finish: 'brushedSteel' as const } : IRON;
  board(p, painted ? { finish: 'paintedWood', color: aged('#efece3', use) } : timber, [-w / 2, y - 0.055, zw], [w / 2, y + 0.04, back], 0.004); for (const s of [-1, 1]) for (const e of [0.022, -0.036]) screw(p, [s * (w / 2 - 0.035), y + e, back], 0.0045, metal);
  if (shelf) { board(p, painted ? { finish: 'paintedWood', color: aged('#efece3', use) } : timber, [-w / 2, h - 0.022, zw], [w / 2, h, zw + Math.min(d, 0.24)], 0.004); for (const s of [-1, 1]) { const x = s * (w / 2 - 0.09), q = p.paint(metal); b.box(q, [x - 0.011, h - 0.17, back], [x + 0.011, h - 0.022, back + 0.004], { bevel: 0.001, bake: false }); b.box(q, [x - 0.011, h - 0.026, back], [x + 0.011, h - 0.022, zw + 0.19], { bevel: 0.001, bake: false }); b.tube(q, [[x, h - 0.15, back + 0.004], [x, h - 0.12, back + 0.055], [x, h - 0.05, back + 0.11], [x, h - 0.028, back + 0.15]], 0.0045, { segments: 7, smooth: 3 }); } }
  const n = wears.length, tint = colors.length > 0;
  // Coats are hung first; scarves, hats and bags go over them.
  let spot = -1; const over = k.layers(w, h, d / 2 - 0.004), later: (() => void)[] = [], crowd = n > 1 ? clamp((0.42 - (w - 2 * Math.max(w / n / 2, Math.min(0.2, w / 4))) / (n - 1)) / 0.14) : 0;
  wears.forEach((entry, i) => {
    const edge = Math.max(w / n / 2, Math.min(0.2, w / 4)), x = n === 1 ? 0 : -w / 2 + edge + (w - 2 * edge) * i / (n - 1);
    if (kind === 'pegs') { const q = p.paint(timber); b.along([x, y - 0.012, back - 0.002], [x, y + 0.022, back + 0.085], (l) => { b.lathe(q, [0, 0, 0], [[0.0085, 0], [0.0075, l * 0.6], [0.011, l * 0.88], [0.0125, l * 0.95], [0.007, l], [0, l]], 12); }); }
    else {
      const q = p.paint(metal); b.box(q, [x - 0.012, y - 0.05, back], [x + 0.012, y + 0.03, back + 0.003], { bevel: 0.0014, bake: false }); for (const e of [-0.04, 0.02]) screw(p, [x, y + e, back + 0.003], 0.0035, metal);
      b.tube(q, [[x, y - 0.026, back + 0.002], [x, y - 0.046, back + 0.024 * flat], [x, y - 0.04, back + 0.05 * flat], [x, y - 0.012, back + 0.06 * flat]], 0.0045, { segments: 8, smooth: 4 }); b.ellipsoid(q, [x, y - 0.007, back + 0.061 * flat], [0.0078, 0.0078, 0.0078], { segments: 10 }); b.tube(q, [[x, y - 0.012, back + 0.002], [x, y, back + 0.036 * flat], [x, y + 0.03, back + 0.066 * flat]], 0.004, { segments: 8, smooth: 3 }); b.ellipsoid(q, [x, y + 0.033, back - 0.066 * (1 - flat) + 0.068], [0.0068, 0.0068, 0.0068], { segments: 10 });
    }
    const both = entry.split('+').map((v) => v.trim());
    both.forEach((full, j) => {
      const small = full.startsWith('small '), name = small ? full.slice(6) : full, s = small ? 0.66 : 1, own = CLOTHES[name], color = (spot++, colors[spot]) ?? (tint ? own?.color : own && small ? ['#c4513d', '#3f6d8f', '#d2a233', '#5f7a4c'][Math.floor(p.random() * 4)] : own?.color), lift = kind === 'pegs' ? 0.012 : 0, z = back + 0.052 * (flat < 1 ? 0.82 : 1) + j * 0.036 * flat;
      if (!own && !OTHER.includes(name)) throw new Error(`coat-hooks: wears has "${full}", but can only be ${[...Object.keys(CLOTHES), ...OTHER].join(', ')}, or one of the first with "small " before it`);
      const hang = (): void => over(() => k.at([x, y - 0.034 + lift, z + (name === 'bag' || name === 'rucksack' ? 0.03 : 0.01) * crowd * flat + (flat < 1 && name === 'rucksack' ? 0.018 : 0)], () => {
        if (own) garment(k, p, { ...own, deep: own.deep * flat, ...(flat < 1 && { behind: 0.03 }), long: Math.min(own.long, (h - 0.1) / s) }, color!, s, use);
        else if (name === 'scarf') scarf(k, k.paint(cloth(color ?? '#8a3b36', 'wool')), p.random, 0.72 * s);
        else if (name === 'hat') k.at([0, -0.03, -0.045], () => hat(k, k.paint(cloth(color ?? '#5d5344', 'wool')), k.paint(cloth('#2b2723'))), { pitch: 80 });
        else if (name === 'cap' || name === 'beanie') k.at([0, 0, name === 'cap' ? -0.03 : -0.01], () => cap(k, color ?? (name === 'cap' ? '#3a4a5c' : '#9a5540'), name === 'beanie'));
        else if (name === 'bag') tote(k, k.paint(cloth(color ?? '#cbbf9f', 'canvas')), k.paint(cloth('#6d5a40', 'canvas')), p.random);
        else if (name === 'rucksack') rucksack(k, color ?? '#4d5a4a', s);
        else if (name === 'umbrella') k.at([-0.038, -0.86, 0], () => umbrella(k, [0, 0, 0], 0, 0, k.paint(cloth(color ?? '#1f2a38')), k.paint(wood('#5a3a24', 'walnut')), k.paint({ finish: 'steel' })));
        else if (name === 'lead') { const q = p.paint({ finish: 'leather', color: color ?? '#7a4a2c' }); b.tube(q, [[-0.012, -0.3, 0.004], [-0.018, -0.16, 0.004], ...Array.from({ length: 7 }, (_, i): Vec3 => [-Math.cos(i / 6 * Math.PI) * 0.017, Math.sin(i / 6 * Math.PI) * 0.017 - 0.012, 0.003]), [0.022, -0.2, 0.01], ...Array.from({ length: 7 }, (_, i): Vec3 => [-0.006 + Math.cos(i / 6 * Math.PI) * 0.028, -0.44 - Math.sin(i / 6 * Math.PI) * 0.05, 0.01]), [-0.036, -0.26, 0.004]], 0.004, { segments: 6 }); b.tube(p.paint(BRASS), [[-0.012, -0.298, 0.004], [-0.022, -0.32, 0.004], [-0.022, -0.35, 0.005], [-0.012, -0.366, 0.006], [-0.002, -0.35, 0.005], [-0.002, -0.32, 0.004]], 0.0022, { segments: 5, smooth: 2, closed: true }); }
      }, { turn: jitter(p, 4) + (own ? 4 * crowd : 0), roll: jitter(p, 1.2) }));
      if (own) hang(); else later.push(hang);
    });
  });
  for (const hang of later) hang();
});

interface Shoe { long: number; finish: Surface['finish']; color: string; sole: string; /** Thickness under the heel and under the toes. */ heel: number; toe: number; /** Height of the collar at the heel, and of the shaft over it. */ mouth: number; shaft?: number; laces?: string; look: 'sport' | 'plain' | 'work' | 'rubber' | 'slip' | 'open'; round?: number; inner?: string }
const SHOES: Readonly<Record<string, Shoe>> = {
  trainers: { long: 0.3, finish: 'canvas', color: '#dcdad4', sole: '#f0eee8', heel: 0.032, toe: 0.02, mouth: 0.062, laces: '#f4f2ec', look: 'sport', inner: '#4d5560' },
  plimsolls: { long: 0.28, finish: 'canvas', color: '#2d3a55', sole: '#efece2', heel: 0.02, toe: 0.02, mouth: 0.052, laces: '#efece2', look: 'plain', round: 1.05 },
  boots: { long: 0.31, finish: 'leather', color: '#7a4e2c', sole: '#2b241e', heel: 0.038, toe: 0.022, mouth: 0.07, shaft: 0.085, laces: '#c9a35a', look: 'work', round: 1.1 },
  chelseas: { long: 0.295, finish: 'leather', color: '#2b2320', sole: '#1c1a19', heel: 0.028, toe: 0.012, mouth: 0.068, shaft: 0.075, look: 'plain' },
  brogues: { long: 0.3, finish: 'leather', color: '#4a2a1a', sole: '#231a15', heel: 0.028, toe: 0.01, mouth: 0.056, laces: '#2a1a12', look: 'work', round: 0.92 },
  loafers: { long: 0.275, finish: 'leather', color: '#6b3a2a', sole: '#2a1f19', heel: 0.022, toe: 0.009, mouth: 0.05, look: 'slip', round: 0.95 },
  wellingtons: { long: 0.3, finish: 'gloss', color: '#3d5139', sole: '#2a2c26', heel: 0.03, toe: 0.02, mouth: 0.09, shaft: 0.24, look: 'rubber', round: 1.1, inner: '#c7b48c' },
  slippers: { long: 0.275, finish: 'wool', color: '#8b8078', sole: '#5b5148', heel: 0.012, toe: 0.011, mouth: 0.045, look: 'slip', round: 1.12, inner: '#e3dac6' },
  sandals: { long: 0.265, finish: 'leather', color: '#9a6b42', sole: '#4b382a', heel: 0.026, toe: 0.018, mouth: 0.03, look: 'open' },
};
/** One shoe with its toe to +Z, its sole on the floor. `s` is its size against a grown man's, `fallen` lays it on its side. */
function footwear(k: Shop, p: Piece, at: Vec3, turn: number, kind: Shoe, color: string, s: number, foot: 1 | -1, use: number, { fallen = false, untied = false }: { fallen?: boolean; untied?: boolean } = {}): void {
  const fine = k.b.quality > 0.7, n = fine ? 26 : 14, long = kind.long * s, upper = k.paint({ finish: kind.finish, color }), sole = k.paint({ finish: 'rubber', color: blend(kind.sole, '#8c7b63', use * 0.35) }), inner = k.paint({ finish: 'cotton', color: kind.inner ?? '#8d7a62' }), rd = kind.round ?? 1;
  // Plan of the foot by distance from heel to toe: narrow at the arch, widest at the ball, its tip toward the big toe.
  const half = (t: number): number => (0.031 * Math.sqrt(clamp(1 - Math.pow((0.17 - Math.min(t, 0.17)) / 0.17, 2) * 0.98)) + 0.017 * ease(0.38, 0.7, t)) * s * (t > 0.72 ? Math.sqrt(clamp(1 - Math.pow((t - 0.72) / 0.29, 2))) * (1 + 0.1 * (rd - 1)) : 1), bend = (t: number): number => foot * (0.007 * Math.sin(t * Math.PI * 1.1) - 0.012 * ease(0.6, 1, t)) * s, under = (t: number): number => (kind.heel + (kind.toe - kind.heel) * ease(0.25, 0.6, t) + 0.012 * ease(0.8, 1, t)) * s;
  const plan = (a: number, grow: number): Vec2 => { const c = 0.5 - 0.5 * Math.cos(a), t = 0.012 + 0.976 * c; return [bend(t) + Math.sign(Math.sin(a)) * Math.max(0.0001, half(t)) * (Math.abs(Math.sin(a)) < 0.001 ? 0 : 1) * grow, (t - 0.5) * long * (1 + (grow - 1) * 0.35)]; };
  const angle = (i: number): number => { const a = (i + 0.5) / n * TAU; return a - 0.16 * Math.sin(2 * a); }, spot = (i: number): number => 0.5 - 0.5 * Math.cos(angle(i));
  const collar = (a: number, grow = 1): Vec3 => { const c = -Math.cos(a), slip = kind.look === 'slip' ? 0.05 : 0; return [bend(0.25) + Math.sin(a) * 0.027 * s * grow, (kind.heel + kind.mouth + (kind.laces ? 0.026 : 0.004) * ease(-0.4, 1, c) + 0.006 * ease(0.6, 1, -c)) * s, (-0.262 * long) + c * (0.19 + slip) * long * grow + 0.012 * s]; };
  // From the welt the leather goes up round the toes, then runs along the top of the foot to the tongue.
  const skin = (a: number, q: number, out = 0): Vec3 => {
    const [x, z] = plan(a, 0.97), t = 0.5 - 0.5 * Math.cos(a), y0 = under(t), m = collar(a), toe = ease(0.62, 0.98, t), box = (0.034 + 0.018 * (1 - toe)) * s * rd, c1: Vec3 = [x * 1.01, y0 + box * 1.25, z + 0.006 * s * toe], c2: Vec3 = [x + (m[0] - x) * (0.62 - 0.2 * toe), y0 + (m[1] - y0) * (0.72 - 0.17 * toe) + 0.008 * s * toe, z + (m[2] - z) * (0.6 - 0.12 * toe)], i = 1 - q, f = (k0: 0 | 1 | 2): number => Math.pow(i, 3) * [x, y0, z][k0]! + 3 * i * i * q * c1[k0] + 3 * i * q * q * c2[k0] + Math.pow(q, 3) * m[k0];
    const crease = use * 0.0022 * s * Math.exp(-(Math.pow((t - 0.66) / 0.05, 2))) * Math.sin(t * 160) * ease(0.3, 0.7, q);
    return [f(0) + Math.sin(a) * out * 0.7, f(1) + out * 0.7 + crease, f(2) + out * -Math.cos(a) * 0.5];
  };
  const ring = (f: (a: number, i: number) => Vec3): Vec3[] => Array.from({ length: n }, (_, i) => f(angle(i), i)), flat = (grow: number, y: (t: number) => number): Vec3[] => ring((a, i) => { const [x, z] = plan(a, grow); return [x, y(spot(i)), z]; });
  k.at(at, () => {
    const thick = kind.look === 'sport' ? 1.075 : kind.look === 'work' ? 1.06 : kind.look === 'rubber' ? 1.05 : 1.02, arch = (t: number): number => (kind.heel > 0.024 && kind.look !== 'sport' ? 0.006 * s * Math.exp(-(Math.pow((t - 0.4) / 0.1, 2))) : 0) + 0.01 * s * ease(0.84, 1, t);
    k.loft(sole, [flat(0.97, arch), flat(thick, (t) => arch(t) + 0.003 * s), flat(thick, (t) => under(t) - 0.0015 * s), flat(thick - 0.03, (t) => under(t) + 0.0015 * s), flat(0.9, (t) => under(t) + 0.002 * s)], { tone: [0.4, 0.75, 1, 0.9, 0.7], first: 'hard', ...(kind.look === 'open' && { last: 'soft' as const }) });
    if (kind.look === 'open') {
      for (const [t0, t1, up] of [[0.6, 0.78, 0.046], [0.4, 0.4, 0.056], [0.12, 0.12, 0.05]] as const) k.bar(upper, [-1, -0.7, 0, 0.7, 1].map((v): Vec3 => { const t = t0 + (t1 - t0) * (v * foot * 0.5 + 0.5); return [bend(t) + v * half(t) * 0.98, under(t) + up * s * Math.sqrt(1 - v * v * 0.96), (t - 0.5) * long]; }), 0.022 * s, 0.003, { up: [0, 1, 0.01], smooth: 1 });
      return;
    }
    const qs = fine ? [0, 0.12, 0.26, 0.42, 0.6, 0.8, 1] : [0, 0.25, 0.55, 1], shaft = (kind.shaft ?? 0) * s, tall = kind.look === 'rubber', slump = jitter(p, 0.012) * (tall ? 1 : 0.4), over = (a: number, v: number, grow = 1): Vec3 => { const m = collar(a), level = kind.heel * s + kind.mouth * s + shaft * v + 0.012 * s, c = -Math.cos(a), wide = tall ? 0.043 + 0.012 * v : 0.036 + 0.006 * v, deep = tall ? 0.054 + 0.008 * v : 0.05; return v === 0 ? m : [bend(0.25) + Math.sin(a) * wide * s * grow + slump * v * v + (tall ? 0.002 * Math.sin(a * 2 + v * 9) : 0), level - (tall ? 0.012 * v * c * s : 0), -0.262 * long + 0.016 * s + c * deep * s * grow - 0.004 * s * v]; }, vs = shaft > 0 ? (fine ? [0.22, 0.5, 0.8, 1] : [0.4, 1]) : [];
    k.loft(upper, [...qs.map((q) => ring((a) => skin(a, q))), ...vs.map((v) => ring((a) => over(a, v)))], { tone: [0.62, 0.9, ...qs.slice(2).map(() => 1), ...vs.map(() => 1)], dim: (q) => (use > 0.4 && q[1] < under(0.5) + 0.02 * s ? 1 - use * 0.18 : 1) });
    const lip = shaft > 0 ? (g: number, dy: number) => ring((a) => { const q = over(a, 1, g); return [q[0], q[1] + dy, q[2]]; }) : (g: number, dy: number) => ring((a) => { const q = collar(a, g); return [q[0], q[1] + dy, q[2]]; });
    k.loft(upper, [lip(1, 0), lip(0.97, 0.003 * s), lip(0.9, 0.001 * s)], {}); k.loft(inner, [lip(0.9, 0.001 * s), lip(0.88, -0.02 * s), lip(0.94, shaft > 0 ? -shaft * 0.7 : -0.036 * s)], { inside: true, flat: 0, last: 'soft', tone: [0.85, 0.5, 0.28] });
    // What is sewn on: a cap over the toes, a stay round the heel, the laces over the tongue.
    const patch = (brush: typeof upper, a0: number, a1: number, q0: number, q1: number, out: number, columns = 8, rows = 2, dim = 1): void => k.sheet(brush, columns, rows, (u, v) => skin(a0 + (a1 - a0) * u, q0 + (q1 - q0) * v, out), { exact: true, dim: () => dim });
    const tip = Math.PI, two = kind.look === 'sport' ? k.paint({ finish: 'leather', color: blend(color, foot && '#3f5870', 0.55) }) : upper;
    if (kind.look === 'plain' && kind.laces) patch(sole, tip - 1.15, tip + 1.15, 0.02, 0.32, 0.0018 * s); else if (kind.look === 'sport' || kind.look === 'work') patch(two, tip - 1.05, tip + 1.05, 0.02, kind.look === 'work' ? 0.46 : 0.3, 0.0016 * s, 8, 3, kind.look === 'work' ? 0.9 : 1);
    if (kind.look === 'sport' || kind.look === 'work') patch(two, -0.75, 0.75, 0.05, 0.8, 0.0015 * s, 8, 3, 0.92);
    if (kind.look === 'sport') for (const e of [-1, 1]) patch(k.paint({ finish: 'leather', color: blend(color, '#b4552f', 0.7) }), tip / 2 * (e > 0 ? 1 : 3) - 0.2, tip / 2 * (e > 0 ? 1 : 3) + 0.22, 0.24, 0.72, 0.0018 * s, 3, 2);
    if (kind.look === 'slip') patch(upper, tip - 1.1, tip + 1.1, 0.7, 0.93, 0.0022 * s, 8, 1, 0.8);
    if (kind.look === 'rubber') { k.loft(sole, [ring((a) => skin(a, 0, 0.002 * s)), ring((a) => skin(a, 0.09, 0.003 * s)), ring((a) => skin(a, 0.1, 0))], {}); k.loft(upper, [0.93, 0.97, 1.005].map((v) => ring((a) => over(a, v, 1.05))), { tone: [0.8, 1, 1] }); const q = over(tip / 2 * (foot > 0 ? 1 : 3), 0.86); k.bar(upper, [[q[0] + foot * 0.003, q[1] - 0.03 * s, q[2] - 0.02 * s], [q[0] + foot * 0.005, q[1], q[2]], [q[0] + foot * 0.003, q[1] + 0.02 * s, q[2] + 0.02 * s]], 0.014 * s, 0.004, { up: [foot, 0, 0] }); }
    if (kind.look === 'plain' && shaft > 0) for (const e of [1, 3]) k.sheet(k.paint({ finish: 'knit', color: '#1a1817' }), 3, 3, (u, v) => { const a = tip / 2 * e + (u - 0.5) * (0.5 + 0.5 * v), q = v < 0.4 ? skin(a, 0.75 + 0.25 * v / 0.4, 0.0015 * s) : over(a, (v - 0.4) / 0.6, 1.02); return q; }, { exact: true });
    if (kind.laces) {
      const lace = k.paint({ finish: 'cotton', color: blend(kind.laces, '#8c7b63', use * 0.3) }), rows = kind.shaft ? 5 : 4, r = 0.0021 * s, eye = (i: number, e: number): Vec3 => { const v = i / (rows - 1); if (kind.shaft && v > 0.6) { const q = over(tip + e * 0.42, (v - 0.55) / 0.45 * 0.9, 1.04); return [q[0], q[1], q[2]]; } return skin(tip + e * (0.62 - 0.12 * v), 0.62 + 0.34 * Math.min(1, v / (kind.shaft ? 0.6 : 1)), 0.0035 * s); };
      for (let i = 0; i < rows; i++) { const l = eye(i, -1), q = eye(i, 1), mid = skin(tip, 0.62 + 0.34 * i / (rows - 1), 0.006 * s), c: Vec3 = kind.shaft && i / (rows - 1) > 0.6 ? [(l[0] + q[0]) / 2, (l[1] + q[1]) / 2, Math.max(l[2], q[2]) + 0.012 * s] : [(l[0] + q[0]) / 2, Math.max(mid[1], (l[1] + q[1]) / 2 + 0.002), mid[2]]; k.rod(lace, [l, c, q], r, { segments: 5, smooth: 1 }); if (fine && i + 1 < rows) { const z = eye(i + 1, 1); k.rod(lace, [l, [(l[0] + z[0]) / 2, Math.max(l[1], z[1]) + 0.003 * s, (l[2] + z[2]) / 2 + 0.002], z], r, { segments: 4 }); } }
      const top = eye(rows - 1, 1), z = top[2] + 0.012 * s; if (untied) for (const e of [-1, 1]) k.rod(lace, [eye(rows - 1, e), [e * 0.045 * s, top[1] - 0.02 * s, z + 0.012 * s], [e * 0.062 * s, 0.012 * s, z + 0.03 * s], [e * 0.07 * s, 0.003, z + 0.07 * s]], r, { segments: 4, smooth: 2 });
      else for (const e of [-1, 1]) { k.rod(lace, [[0, top[1] + 0.004 * s, z], [e * 0.018 * s, top[1] + 0.009 * s, z + 0.012 * s], [e * 0.034 * s, top[1] - 0.004 * s, z + 0.014 * s], [e * 0.018 * s, top[1] - 0.006 * s, z + 0.01 * s], [0, top[1] + 0.003 * s, z]], r, { segments: 4, smooth: 1 }); k.rod(lace, [[0, top[1] + 0.004 * s, z], [e * 0.012 * s, top[1] - 0.012 * s, z + 0.018 * s], [e * 0.022 * s, top[1] - 0.034 * s, z + 0.022 * s]], r, { segments: 4, smooth: 1 }); }
    }
  }, { turn, ...(fallen && { roll: foot * 84 }) });
}
/**
 * Shoes in a line as their owners step out of them. `pairs` names them from left to right (trainers, plimsolls, boots, chelseas, brogues, loafers, wellingtons, slippers, sandals), "small" before a name for a child, "big" for a large
 * man; `colors` go with them. `tidy` 0-1: 1 stands them toe to wall, 0 lets them lie as they fell. `tray` puts them on a mat of rubber.
 */
const shoes = made((k: Shop, p) => {
  const { w, d } = p, pairs = texts(p.item.pairs, ['boots', 'trainers', 'small wellingtons', 'plimsolls']), colors = texts(p.item.colors, []), tidy = clamp(num(p.item.tidy, 0.6)), use = used(p, 0.4), step = w / pairs.length;
  const y = yes(p.item.tray, false) ? 0.006 : 0; if (y) { const mat = p.paint({ finish: 'rubber', color: '#2d2d2b' }); p.b.box(mat, [-w / 2, 0, -d / 2], [w / 2, 0.005, d / 2], { skip: ['B'], bake: false }); for (const [a, c] of [[[-w / 2, -d / 2], [w / 2, -d / 2 + 0.012]], [[-w / 2, d / 2 - 0.012], [w / 2, d / 2]], [[-w / 2, -d / 2], [-w / 2 + 0.012, d / 2]], [[w / 2 - 0.012, -d / 2], [w / 2, d / 2]]] as const) p.b.box(mat, [a[0], 0.004, a[1]], [c[0], 0.014, c[1]], { bevel: 0.002, bake: false, skip: ['B'] }); }
  pairs.forEach((full, i) => {
    const [, how, name] = /^(small |big )?(.*)$/.exec(full)!, kind = SHOES[name!]; if (!kind) throw new Error(`shoe-line: pairs has "${full}", but can only be ${Object.keys(SHOES).join(', ')}, with "small " or "big " before it`);
    const s = how === 'small ' ? 0.6 : how === 'big ' ? 1.04 : i % 2 ? 0.9 : 0.97, color = colors[i] ?? (how === 'small ' && kind.look !== 'rubber' ? ['#b5513f', '#3f6d8f', '#c99a35'][i % 3]! : how === 'small ' ? '#c2453a' : kind.color), x = -w / 2 + step * (i + 0.5), loose = 1 - tidy, z = -d / 2 + 0.03 + kind.long * s / 2 + p.random() * loose * Math.max(0, d - 0.06 - kind.long * s), dir = p.random() < 0.8 ? 180 : 0, apart = 0.052 * s;
    for (const foot of [-1, 1] as const) { const fell = loose > 0.45 && foot > 0 && p.random() < loose * 0.5 && !kind.shaft; footwear(k, p, [x + foot * (apart + loose * 0.008) * (dir ? -1 : 1), y + (fell ? 0.045 * s : 0), z + jitter(p, 0.006 + loose * 0.03)], dir + jitter(p, 3 + loose * 22), kind, color, s, foot, use, { fallen: fell, untied: loose > 0.3 && !kind.shaft && p.random() < 0.6 }); }
  });
});

/** A board on the wall: `on` what holds it (`none` hides it in the wall, `iron` two angles, `cast` with a scroll, `wood` two brackets), `rail` a rod under it. Things stand on it at `top_y`. */
const shelf = made((k: Shop, p) => {
  const { b, w, h, d } = p, zw = -d / 2, use = used(p), held = oneOf(p, 'on', ['iron', 'none', 'cast', 'wood']), white = p.item.wood === 'white', surface: Surface = white ? { finish: 'paintedWood', color: aged('#efece4', use) } : wood(str(p.item.wood, '#b58c5e'), p.item.cheap === true ? 'pine' : 'oak'), t = held === 'none' ? Math.min(0.042, h) : 0.024, xs = w > 1.3 ? [-w * 0.4, 0, w * 0.4] : [-w * 0.36, w * 0.36], metal = p.item.metal === 'brass' ? BRASS : IRON;
  k.board(k.paint(surface), [-w / 2, h - t, zw], [w / 2, h, d / 2], { bevel: use > 0.5 ? 0.005 : 0.0025 });
  if (held !== 'none') for (const x of xs) {
    const low = h - t - Math.min(h - t - 0.002, d * 0.86), q = p.paint(metal);
    if (held === 'wood') { k.at([x, 0, 0], () => { const mid = k.paint(surface); k.brick(mid, [-0.014, low, zw], [0.014, h - t, zw + 0.024]); k.brick(mid, [-0.014, h - t - 0.026, zw + 0.024], [0.014, h - t, d / 2 - 0.03]); k.bar(mid, [[0, low + 0.03, zw + 0.02], [0, h - t - 0.02, d / 2 - 0.06]], 0.024, 0.024, { up: [0, 0.7, -0.7], ends: null }); }); continue; }
    b.box(q, [x - 0.013, low, zw], [x + 0.013, h - t, zw + 0.0045], { bevel: 0.001, bake: false }); b.box(q, [x - 0.013, h - t - 0.0045, zw], [x + 0.013, h - t, d / 2 - 0.02], { bevel: 0.001, bake: false }); for (const y of [low + 0.02, h - t - 0.045]) screw(p, [x, y, zw + 0.0045], 0.0042, metal);
    if (held === 'cast') { const r = (h - t - low) * 0.42; b.tube(q, [[x, low + 0.012, zw + 0.004], [x, low + r * 0.8, zw + r * 0.5], [x, h - t - r * 0.6, zw + r * 1.5], [x, h - t - 0.006, d / 2 - 0.04]], 0.0055, { segments: 7, smooth: 3 }); b.tube(q, Array.from({ length: 13 }, (_, i): Vec3 => { const a = i / 12 * TAU * 1.3, g = r * 0.42 * (1 - i / 17); return [x, h - t - r * 0.55 + Math.sin(a) * g, zw + r * 0.55 + Math.cos(a) * g]; }), 0.004, { segments: 6 }); }
  }
  if (p.item.rail === true) { const y = Math.max(0.012, h - t - 0.05); b.cylinder(p.paint(metal), [-w / 2 + 0.03, y, zw + 0.06], [w / 2 - 0.03, y, zw + 0.06], 0.006, { segments: 8 }); for (const x of xs) b.tube(p.paint(metal), [[x + 0.02, h - t, zw + 0.06], [x + 0.02, y, zw + 0.06]], 0.004, { segments: 6 }); }
});

export const kinds = { 'coat-hooks': coats, 'shoe-line': shoes, 'plain-shelf': shelf };
