import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { blend, woodFinish } from '../../../house/surfaces';
import type { Piece, PieceSet } from '../../kit';
import { ball, between, drape, folded, loft, outward, skin, type Ring } from './shapes';
import { candle } from './lampParts';
import { soap } from './sanitary';
import { classic, wallBar } from './metalwork';

const towelColor = (p: Piece): string => p.item.color ?? p.palette.fabric2.color ?? '#e8e2d4', pale = '#ece7dc';
/** Over a round bar at (y, z): front hem at `low`, back hem at `behind`, held off the bar by the cloth's own thickness. */
const overBar = (y: number, z: number, low: number, behind: number, r = 0.0165): Vec2[] => [[low, z + r + 0.006], [low + (y - low) * 0.5, z + r + 0.003], [y - 0.01, z + r], [y + r * 0.7, z + r * 0.7], [y + r, z], [y + r * 0.7, z - r * 0.7], [y - 0.01, z - r], [behind, z - r - 0.001]];
/** A towel over a bar, with its woven band near the hem. */
function towel(p: Piece, color: string, x: number, y: number, z: number, w: number, low: number, behind: number, thickness = 0.015): void {
  p.b.place([x, 0, 0], 0, () => drape(p.b, p.paint({ finish: 'terry', color }), { path: overBar(y, z, low, behind), width: w, thickness, folds: between(p, 0.011, 0.016), waves: p.b.quality < 0.75 ? 1.4 : 1.7, phase: p.random() * 6, columns: 12, band: { brush: p.paint({ finish: 'linen', color: blend(color, '#ffffff', 0.35) }), up: 0.055, wide: 0.026 } }));
}

/** A woven basket or hamper: hoops of cane over a tapering wall, with a rolled rim. */
function basket(p: Piece, color: string, r0: number, r1: number, h: number, inside: string): void {
  const { b } = p, weave = p.paint({ finish: 'wicker', color }), dark = p.paint({ finish: 'linen', color: inside }), rows = 6, wall: Vec2[] = [];
  for (let i = 0; i <= rows * 2; i++) { const t = i / (rows * 2), belly = Math.sin(t * Math.PI) * 0.008; wall.push([r0 + (r1 - r0) * t + belly + (i % 2 ? 0.0035 : 0), 0.012 + (h - 0.024) * t]); }
  b.lathe(weave, [0, 0, 0], [[r0 - 0.004, 0], ...wall], 24, 70); b.lathe(dark, [0, 0, 0], [[r1 - 0.008, h - 0.004], [r0 - 0.008, h * 0.3], [0, h * 0.3]], 18);
  const rim = b.segments(22, 10); b.tube(weave, Array.from({ length: rim }, (_, i): Vec3 => { const a = i / rim * 2 * Math.PI; return [Math.cos(a) * (r1 - 0.002), h - 0.004, Math.sin(a) * (r1 - 0.002)]; }), 0.0105, { segments: 6, closed: true });
  b.occluder([-r0 * 0.8, 0, -r0 * 0.8], [r0 * 0.8, h * 0.8, r0 * 0.8]);
}
const loops = (p: Piece, color: string, r: number, y: number): void => { for (const s of [-1, 1]) p.b.tube(p.paint({ finish: 'linen', color }), [[s * r, y, -0.055], [s * (r + 0.012), y + 0.052, -0.045], [s * (r + 0.016), y + 0.075, 0], [s * (r + 0.012), y + 0.052, 0.045], [s * r, y, 0.055]], 0.0065, { segments: 5, smooth: 2, caps: false }); };

export const linen: PieceSet = {
  'towel-rail': { size: [0.6, 0.37, 0.14], mount: 'wall', mountY: 1.05, build(p) {
    const { b, w, h, d } = p, y = h - 0.02, z = -d / 2 + 0.082;
    wallBar(b, p.paint(p.palette.metal), -w / 2, w / 2, y, z, -d / 2); towel(p, towelColor(p), -w * 0.06, y, z, w * 0.58, -0.09, 0.02);
  } },
  'heated-towel-rail': { size: [0.5, 1, 0.11], mount: 'wall', mountY: 0.25, build(p) {
    const { b, w, h, d } = p, metal = p.paint(p.item.color && !classic(p) ? { finish: 'plastic', color: p.item.color } : p.palette.metal), x = w / 2 - 0.016, z = -d / 2 + 0.062, n = Math.max(4, Math.round(h / 0.11));
    for (const s of [-1, 1]) { b.cylinder(metal, [s * x, 0, z], [s * x, h, z], 0.0145, { segments: 10, bevel: 0.005 }); for (const y of [0.1, h - 0.1]) { b.tube(metal, [[s * x, y, z], [s * x, y, -d / 2]], 0.0085, { segments: 7, caps: false }); outward(b, [s * x, y, -d / 2], () => b.lathe(metal, [0, 0, 0], [[0.019, 0], [0.018, 0.006], [0.009, 0.008]], 12)); } }
    const rungs = Array.from({ length: n }, (_, i) => 0.055 + (h - 0.11) * i / (n - 1)).filter((y) => y < h * 0.42 || y > h * 0.58), bar = rungs.find((y) => y > h * 0.55) ?? h * 0.6;
    for (const y of rungs) b.tube(metal, [[-x, y, z], [-x * 0.4, y, z + 0.009], [x * 0.4, y, z + 0.009], [x, y, z]], 0.0105, { segments: 7, caps: false });
    towel(p, pale, w * 0.04, bar, z + 0.008, w * 0.62, bar - 0.4, bar - 0.33);
  } },
  'towel-ladder': { size: [0.53, 1.59, 0.34], build(p) {
    const { b, w, h } = p, color = p.item.color ?? p.palette.wood.color ?? '#9a7148', wood = p.paint({ finish: woodFinish(color), color }), x = w / 2 - 0.018, at = (y: number): number => 0.15 - 0.3 * y / h, rungs = Array.from({ length: 6 }, (_, i) => h * (0.12 + 0.155 * i));
    for (const s of [-1, 1]) b.tube(wood, [[s * x, 0.004, at(0)], [s * x, h, at(h)]], 0.0165, { segments: 9 });
    for (const y of rungs) b.tube(wood, [[-x, y, at(y)], [x, y, at(y)]], 0.0115, { segments: 8, caps: false });
    for (const [i, color2] of [[4, p.palette.fabric2.color ?? '#8fa39a'], [2, pale]] as const) towel(p, color2, i === 4 ? -0.02 : 0.03, rungs[i]!, at(rungs[i]!), w * (i === 4 ? 0.62 : 0.5), rungs[i]! - (i === 4 ? 0.52 : 0.36), rungs[i]! - 0.2);
  } },
  'towel-ring-set': { size: [0.13, 0.42, 0.13], mount: 'wall', mountY: 0.95, build(p) {
    const { b, h, d } = p, metal = p.paint(p.palette.metal), z = -d / 2 + 0.062, y = h - 0.03, r = 0.062, n = b.segments(22, 10);
    outward(b, [0, y, -d / 2], () => b.lathe(metal, [0, 0, 0], [[0.024, 0], [0.023, 0.006], [0.009, 0.01], [0.009, 0.06], [0.012, 0.064], [0.011, 0.074], [0, 0.076]], 14));
    b.tube(metal, Array.from({ length: n }, (_, i): Vec3 => { const a = i / n * 2 * Math.PI; return [Math.cos(a) * r, y - r + Math.sin(a) * r, z]; }), 0.0045, { segments: 7, closed: true });
    // Pulled through the ring, so it fans out below.
    const low = y - 2 * r; b.place([0, 0, 0], 0, () => drape(b, p.paint({ finish: 'terry', color: towelColor(p) }), { path: overBar(low, z, low - 0.27, low - 0.21, 0.012), width: 0.2, thickness: 0.012, folds: 0.012, waves: 2.6, phase: p.random() * 6, gather: 0.5, columns: 18 }));
  } },
  'towel-stack': { size: [0.28, 0.13, 0.21], mount: 'top', build(p) {
    const { b } = p, tones = [towelColor(p), pale, blend(towelColor(p), pale, 0.55)], n = 2 + (p.random() < 0.6 ? 1 : 0), each = 0.04;
    for (let i = 0; i < n; i++) folded(b, p.paint({ finish: 'terry', color: tones[i % 3]! }), [between(p, -0.004, 0.004), i * each, between(p, -0.004, 0.004)], [0.27 - i * 0.008, each * 1.02, 0.2 - i * 0.006], 3, between(p, -3, 3));
    if (n > 2) return;
    // A rolled washcloth on top, its spiral showing at both ends.
    const roll = p.paint({ finish: 'terry', color: tones[2]! }), r = 0.027; b.place([0, n * each + r - 0.002, 0.02], 8, () => skin(b, roll, 18, 6, (u, j) => { const a = u * 2 * Math.PI, end = j === 0 || j === 5, k = end ? 0.05 : j === 1 || j === 4 ? 0.92 : 1; return [(Math.min(1, Math.max(0, (j - 1) / 3)) - 0.5) * 0.19 + (end ? (j === 0 ? 0.012 : -0.012) : 0), -Math.sin(a) * r * k, Math.cos(a) * r * k]; }));
  } },
  'roll-holder': { size: [0.16, 0.13, 0.13], mount: 'top', build(p) {
    const { b } = p, metal = p.paint(p.palette.metal), paper = p.paint({ finish: 'paper', color: '#f4f2ec' }), wall = -0.038, z = 0.035, y = 0.068, r = 0.052;
    outward(b, [-0.068, y + 0.012, wall], () => b.lathe(metal, [0, 0, 0], [[0.024, 0], [0.024, 0.005], [0.021, 0.008], [0.0085, 0.01], [0.0085, 0.03]], 14)); b.tube(metal, [[-0.068, y + 0.012, wall + 0.02], [-0.068, y + 0.012, z - 0.012], [-0.066, y + 0.008, z - 0.003], [-0.055, y + 0.004, z], [0.062, y + 0.004, z]], 0.0065, { segments: 7 }); ball(b, metal, [0.064, y + 0.004, z], 0.0095, 8);
    b.place([0.004, y - 0.013, z], 0, () => { b.lathe(paper, [0, -0.05, 0], [[0.021, 0], [r - 0.002, 0], [r, 0.002], [r, 0.098], [r - 0.002, 0.1], [0.021, 0.1]], 26); b.lathe(p.paint({ finish: 'paper', color: '#b9a486' }), [0, -0.05, 0], [[0.021, 0.1], [0.021, 0]], 14); }, { roll: 90 });
    b.grid(paper, 2, 5, (u, v) => { const hang = 1 - v; return [0.004 + (u - 0.5) * 0.1, y - 0.013 - hang * 0.075, z + r + 0.0012 + Math.sin(hang * 2.2) * 0.004]; }); b.grid(paper, 2, 3, (u, v) => [0.004 + (0.5 - u) * 0.1, y - 0.013 - (1 - v) * 0.075, z + r + Math.sin((1 - v) * 2.2) * 0.004]);
  } },
  'tissue-candle': { size: [0.27, 0.14, 0.13], mount: 'top', build(p) {
    const { b } = p, box = p.paint(p.item.color ? { finish: 'linen', color: p.item.color } : { finish: 'whiteOak', color: '#c8a982' }), x = -0.06, w = 0.058, h = 0.092, tissue = p.paint({ finish: 'paper', color: '#f7f5f0' }, 'thin');
    b.box(box, [x - w, 0, -w], [x + w, h, w], { bevel: 0.004, skip: ['B'] }); b.lathe(p.paint({ finish: 'plastic', color: '#2b2724' }), [x, h + 0.0004, 0], [[0.03, 0], [0, 0.0001]], 18);
    b.place([x, h - 0.004, 0], between(p, 0, 90), () => b.grid(tissue, 14, 5, (u, v) => { const a = u * 2 * Math.PI, r = 0.007 + 0.03 * Math.pow(v, 1.6) * (1 + 0.32 * Math.sin(a * 3 + 1) + 0.2 * Math.sin(a * 5)); return [Math.cos(a) * r, v * (0.052 + 0.013 * Math.sin(a * 2 + 0.6)), -Math.sin(a) * r * 0.72]; }, { closed: true }));
    b.lathe(p.paint({ finish: 'steel', color: '#d9c7ae' }, 'glass'), [0.11, 0, 0], [[0, 0.001], [0.0335, 0.001], [0.036, 0.004], [0.036, 0.085], [0.034, 0.085], [0.0335, 0.012]], 20); candle(p, [0.11, 0.009, 0], 0.0325, 0.05, p.item.color ? '#efe6d3' : '#e9dcc3');
  } },
  'laundry-hamper': { size: [0.42, 0.63, 0.42], build(p) {
    const { b, h } = p, k = Math.min(p.w, p.d) / 0.42, color = p.item.color ?? '#b99a6d', weave = p.paint({ finish: 'wicker', color }), r = 0.205 * k; basket(p, color, 0.17 * k, r, h - 0.03, '#ddd3c0'); loops(p, '#8a6a45', r - 0.002, h - 0.17);
    b.lathe(weave, [0, h - 0.034, 0], [[r + 0.004, 0], [r + 0.013, 0.004], [r + 0.013, 0.022], [r + 0.004, 0.03], [r * 0.6, 0.037], [0, 0.039]], 28); b.tube(p.paint({ finish: 'linen', color: '#8a6a45' }), [[-0.035, h + 0.002, 0], [-0.025, h + 0.028, 0], [0.025, h + 0.028, 0], [0.035, h + 0.002, 0]], 0.006, { segments: 6, smooth: 2 });
  } },
  'laundry-basket': { size: [0.44, 0.56, 0.44], build(p) {
    const { b, h } = p, k = Math.min(p.w, p.d) / 0.44, color = p.item.color ?? '#c0a377', r = 0.21 * k, top = h - 0.1;
    // A small one is drawn with fewer corners.
    b.roughly(Math.min(1, k), () => { basket(p, color, 0.175 * k, r, top, '#e3dac8'); loops(p, '#8a6a45', r - 0.004, top - 0.07); });
    // A heap of washing: overlapping crumpled cloths that spill a little over the rim.
    for (const [i, tone] of [pale, towelColor({ ...p, item: { type: '' } }), blend(p.palette.accent, pale, 0.45)].entries()) {
      const a = i * 2.2 + 0.4, off = r * 0.32, s = p.random() * 9, cx = Math.cos(a) * off, cz = Math.sin(a) * off, heap = (y: number, q: number): Ring => ({ y, x: r * q, z: r * q * 0.86, cx, cz });
      const rings = [heap(top - 0.1, 0.52), heap(top - 0.03, 0.62), heap(top + 0.03 + i * 0.014, 0.56), heap(top + 0.068 + i * 0.016, 0.36), heap(top + 0.08 + i * 0.017, 0.12), heap(top + 0.082 + i * 0.017, 0.0001)];
      skin(b, p.paint({ finish: 'cotton', color: tone }), Math.round(20 * Math.min(1, k)), rings.length, (u, j) => { const ring = rings[j]!, n = u * 2 * Math.PI, crumple = 1 + 0.1 * Math.sin(n * 3 + s + j) + 0.07 * Math.sin(n * 5 - s * 2 + j * 1.7); return [cx + Math.cos(n) * ring.x * crumple, ring.y + 0.012 * Math.sin(n * 4 + s * 3 + j) * Math.min(1, ring.x / 0.05), cz - Math.sin(n) * ring.z * crumple]; });
    }
  } },
  'vanity-set': { size: [0.3, 0.17, 0.16], mount: 'top', build(p) {
    const { b } = p, set = p.paint(p.own('ceramic', '#efeae0')), bristle = p.paint({ finish: 'plastic', color: '#f2efe8' }), cup: Vec3 = [0.1, 0, -0.01];
    loft(b, set, [[0, 0.036], [0.003, 0.043], [0.014, 0.054], [0.0165, 0.053], [0.012, 0.046], [0.008, 0.036], [0.008, 0.0001]].map(([y, x], i): Ring => ({ y: y!, x: x!, z: x! * 0.68, cx: -0.095, cz: 0.02, n: 2.6, light: i > 4 ? 0.8 : 1 })), 20); loft(b, p.paint({ finish: 'wax', color: blend(p.palette.accent, '#f0e6d6', 0.7) }), [[0.0085, 0.024], [0.011, 0.03], [0.02, 0.031], [0.026, 0.024], [0.0275, 0.0001]].map(([y, x]): Ring => ({ y: y!, x: x!, z: x! * 0.64, cx: -0.095, cz: 0.02, n: 2.8 })), 16);
    soap(p, [0, 0, -0.012], '#efeae0', 0.165, 0.033); b.lathe(set, cup, [[0.031, 0], [0.034, 0.003], [0.0355, 0.098], [0.0345, 0.1], [0.0325, 0.098], [0.031, 0.006], [0, 0.006]], 20);
    for (const [i, color] of [p.palette.fabric2.color ?? '#7f9a92', '#d8d3c8'].entries()) { const s = i ? -1 : 1, foot: Vec3 = [cup[0] - s * 0.018, 0.008, cup[2]], head: Vec3 = [cup[0] + s * 0.034, 0.172, cup[2] + s * 0.008]; b.along(foot, head, (l) => { b.tube(p.paint({ finish: 'plastic', color }), [[0, 0, 0], [0, l * 0.6, 0], [0, l, 0]], 0.0042, { segments: 6, taper: (t) => 1 - 0.3 * t }); b.box(bristle, [-0.0045, l - 0.026, 0.002], [0.0045, l, 0.0125], { bevel: 0.0015, occlude: false, bake: false }); }); }
  } },
};
