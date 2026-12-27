import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { blend } from '../../../house/surfaces';
import type { Piece, PieceSet } from '../../kit';
import { ball, between, folded, outward, pickOf, variantOf } from './shapes';
import { bottle, bowl, cutlery, fruits, glaze, jar, mug, napkin, plate, tumbler, woodenSpoon } from './tableware';

const cream = '#efeae0', wood = (p: Piece): Brush => p.paint({ finish: 'oak', color: '#a97e50' });

/** Herbs in a pot: stems from one crown with pairs of leaves, each kind with its own leaf. */
function herb(p: Piece, [x, y, z]: Vec3, r: number, kind: number): void {
  const { b } = p, [color, long, wide, stems, pairs] = ([['#4f7a34', 0.038, 0.0125, 8, 3], ['#6d8a58', 0.03, 0.0065, 8, 4], ['#3f6b2c', 0.025, 0.0135, 8, 3]] as const)[kind % 3]!, leaf = p.paint({ finish: 'leaf', color }, 'thin'), stalk = p.paint({ finish: 'leaf', color: blend(color, '#9aa668', 0.4) }, 'thin');
  for (let i = 0; i < stems; i++) {
    const a = i * 2.4 + between(p, -0.3, 0.3), out = r * (0.25 + 0.75 * (i / stems)), high = between(p, 0.075, 0.125) * (1.1 - 0.35 * i / stems), foot: Vec3 = [x + Math.cos(a) * out * 0.4, y, z + Math.sin(a) * out * 0.4], tip: Vec3 = [x + Math.cos(a) * (out + 0.022), y + high, z + Math.sin(a) * (out + 0.022)];
    b.quad(stalk, [foot[0] - Math.sin(a) * 0.0012, foot[1], foot[2] + Math.cos(a) * 0.0012], [Math.sin(a) * 0.0024, 0, -Math.cos(a) * 0.0024], [tip[0] - foot[0], tip[1] - foot[1], tip[2] - foot[2]], { bake: false });
    for (let k = 0; k < pairs * 2; k++) {
      const t = 0.42 + 0.58 * (k + 1) / (pairs * 2), at: Vec3 = [foot[0] + (tip[0] - foot[0]) * t, foot[1] + (tip[1] - foot[1]) * t, foot[2] + (tip[2] - foot[2]) * t], turn = a * 57 + k * 97 + between(p, -25, 25), size = between(p, 0.8, 1.2);
      // Two halves folded along the midrib, pointed at both ends.
      const half = wide * size, l = long * size;
      b.place(at, turn, () => b.mesh(leaf, [[0, 0, 0], [half, l * 0.26 + half * 0.4, l * 0.44], [-half, l * 0.26 + half * 0.4, l * 0.44], [0, l * 0.22, l]], [[0, 3, 1], [0, 2, 3]], 60), { pitch: between(p, -25, 10) });
    }
  }
}

/** A lidded pan with two loop handles. */
function pot(p: Piece, r: number, h: number): void {
  const { b } = p, shell = p.paint(p.item.color ? { finish: 'gloss', color: p.item.color } : p.palette.style === 'cottage' || p.palette.style === 'farmhouse' ? { finish: 'gloss', color: blend(p.palette.accent, '#5a2a20', 0.2) } : { finish: 'brushedSteel' }), steel = p.paint({ finish: 'brushedSteel' });
  b.lathe(shell, [0, 0, 0], [[r * 0.9, 0.001], [r * 0.985, 0.009], [r, 0.022], [r, h - 0.004], [r * 1.025, h]], 22);
  b.lathe(shell, [0, h, 0], [[r * 1.02, 0.001], [r * 1.02, 0.005], [r * 0.93, 0.01], [r * 0.55, 0.024], [0, 0.03]], 22); b.lathe(steel, [0, h + 0.029, 0], [[0.007, 0], [0.007, 0.012], [0.018, 0.017], [0.017, 0.025], [0, 0.028]], 8, 60);
  for (const s of [-1, 1]) b.tube(shell, [[s * r * 0.98, h * 0.74, -0.034], [s * (r + 0.034), h * 0.78, -0.03], [s * (r + 0.034), h * 0.78, 0.03], [s * r * 0.98, h * 0.74, 0.034]], 0.0065, { segments: 6, smooth: 2, caps: false });
  b.mark('pot', p.zone, [0, h + 0.02, 0], r * 2);
}

/** A whisk of thin wires, or a slotted turner, standing in a crock. */
const wires = (p: Piece, brush: Brush, foot: Vec3, head: Vec3): void => p.b.along(foot, head, (l) => {
  p.b.tube(brush, [[0, 0, 0], [0, l * 0.55, 0]], 0.005, { segments: 6 });
  for (let i = 0; i < 3; i++) p.b.place([0, l * 0.55, 0], i * 60, () => p.b.tube(brush, [[0, 0, 0], [0.024, l * 0.2, 0], [0.027, l * 0.36, 0], [0, l * 0.45, 0], [-0.027, l * 0.36, 0], [-0.024, l * 0.2, 0], [0, 0, 0]], 0.0012, { segments: 5, caps: false }));
});

export const worktopThings: PieceSet = {
  'pan-on-hob': { size: [0.44, 0.075, 0.27], mount: 'top', build(p) {
    // Left on the stove after breakfast: the pan dark from use, a turner lying in it. Its handle points to +X.
    const { b } = p, r = 0.122, x = -0.09, iron = p.paint({ finish: 'blackMetal', color: '#26262a' }), used = p.paint({ finish: 'gloss', color: '#1b1714' }), grip = p.paint(p.random() < 0.5 ? { finish: 'plastic', color: '#1c1c1e' } : { finish: 'oak', color: '#8a5f3c' }), beech = p.paint({ finish: 'pine', color: '#c39a66' });
    b.lathe(iron, [x, 0, 0], [[r * 0.8, 0], [r * 0.86, 0.004], [r, 0.04], [r + 0.002, 0.0425], [r - 0.0015, 0.043], [r * 0.85, 0.007]], 36, 50); b.lathe(used, [x, 0, 0], [[r * 0.855, 0.007], [0, 0.0062]], 32);
    b.tube(iron, [[x + r - 0.004, 0.034, 0], [x + r + 0.03, 0.044, 0], [x + r + 0.06, 0.05, 0]], 0.006, { segments: 7 }); b.tube(grip, [[x + r + 0.052, 0.0485, 0], [x + r + 0.11, 0.057, 0], [0.216, 0.0625, 0]], 0.0098, { segments: 9, smooth: 2, taper: (t) => 0.86 + 0.2 * t });
    b.place([x + 0.01, 0, 0.01], between(p, 105, 150), () => { b.tube(beech, [[-0.03, 0.0165, 0], [0.07, 0.036, 0], [0.13, 0.0535, 0], [0.185, 0.069, 0]], 0.0052, { segments: 7, smooth: 1 }); b.box(beech, [-0.085, 0.0085, -0.029], [-0.012, 0.0135, 0.029], { bevel: 0.0018, bake: false, occlude: false }); b.tube(beech, [[-0.02, 0.012, 0], [-0.03, 0.0165, 0]], 0.0055, { segments: 7 }); });
  } },
  'pot-on-hob': { size: [0.3, 0.19, 0.24], mount: 'top', build(p) { const { b } = p, h = 0.12; pot(p, 0.1, h); woodenSpoon(b, wood(p), [-0.13, h + 0.0385, 0.075], [0.14, h + 0.037, 0.035], 0.021, 90); } },
  'tea-towel': { size: [0.3, 0.05, 0.2], mount: 'top', build(p) {
    const { b } = p, tones = ['#efe9dc', p.item.color ?? p.palette.fabric2.color ?? '#7d8c78', '#e6dfd0'];
    let y = 0;
    for (const [i, color] of tones.entries()) { folded(b, p.paint({ finish: i === 1 ? 'cotton' : 'linen', color }), [between(p, -0.004, 0.004), y, between(p, -0.004, 0.004)], [0.3 - i * 0.006, 0.0165, 0.2 - i * 0.005], 2, between(p, -2.5, 2.5)); y += 0.0168; }
  } },
  'canister-trio': { size: [0.36, 0.22, 0.13], mount: 'top', build(p) { const { b } = p, body = p.paint(p.own('ceramic', cream)); for (const [x, r, h] of [[-0.115, 0.055, 0.2], [0, 0.05, 0.17], [0.112, 0.046, 0.14]] as const) jar(b, body, wood(p), [x, 0, between(p, -0.008, 0.008)], r, h); } },
  kettle: { size: [0.26, 0.25, 0.21], mount: 'top', build: (p) => kettle(p, 0) },
  'kettle-and-mug': { size: [0.36, 0.25, 0.21], mount: 'top', build(p) { kettle(p, -0.07); mug(p.b, p.paint(glaze(blend(p.palette.accent, cream, 0.5))), [0.13, 0, 0.03], 0.039, 0.092, -35, p.paint({ finish: 'gloss', color: '#4a2a17' })); } },
  'utensil-crock': { size: [0.16, 0.33, 0.16], mount: 'top', build(p) {
    const { b } = p, body = p.paint(p.own('ceramic', cream)), dark = wood(p), pale = p.paint({ finish: 'pine', color: '#cda873' }), steel = p.paint({ finish: 'brushedSteel' });
    b.lathe(body, [0, 0, 0], [[0.052, 0], [0.06, 0.014], [0.0605, 0.128], [0.0635, 0.134], [0.062, 0.14], [0.058, 0.14], [0.056, 0.09]], 16, 50); b.lathe(p.paint({ finish: 'rubber', color: '#3a3631' }), [0, 0.09, 0], [[0.0565, 0], [0, 0.0002]], 12);
    woodenSpoon(b, dark, [-0.018, 0.02, 0.012], [-0.062, 0.315, 0.02], 0.023, 40); woodenSpoon(b, pale, [0.02, 0.02, 0.02], [0.05, 0.3, 0.046], 0.021, 100); woodenSpoon(b, dark, [0.012, 0.02, -0.02], [0.02, 0.325, -0.052], 0.02, 10);
    wires(p, steel, [0.022, 0.02, -0.01], [0.072, 0.31, -0.008]);
    b.along([-0.02, 0.02, -0.016], [-0.046, 0.3, -0.048], (l) => { b.tube(steel, [[0, 0, 0], [0, l * 0.68, 0]], 0.0045, { segments: 6 }); for (let i = 0; i < 4; i++) b.box(steel, [-0.027 + i * 0.0145, l * 0.7, -0.0013], [-0.027 + i * 0.0145 + 0.0095, l, 0.0013], { bake: false, occlude: false }); b.box(steel, [-0.028, l * 0.66, -0.0013], [0.028, l * 0.71, 0.0013], { bake: false, occlude: false }); });
  } },
  'bread-bin': { size: [0.38, 0.19, 0.24], mount: 'top', build(p) {
    // A roll-top: two solid ends, and a lid of narrow staves that follows their curve.
    const { b, w, h, d } = p, timber = p.paint(p.item.color ? { finish: 'paintedWood', color: p.item.color } : { finish: 'oak', color: '#b98d5c' }), end = 0.015, r = Math.min(d * 0.62, h - 0.045), side: Vec2[] = [[-d / 2, 0], [d / 2, 0], [d / 2, 0.03]];
    for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; side.push([d / 2 - r + r * Math.cos(a), h - r + r * Math.sin(a) < 0.03 ? 0.03 : h - r + r * Math.sin(a)]); }
    side.push([-d / 2, h]);
    for (const s of [-1, 1]) { const x = s < 0 ? -w / 2 : w / 2 - end; b.polygon(timber, side.map(([z, y]): Vec3 => [x + end, y, z]).reverse(), { bake: false }); b.polygon(timber, side.map(([z, y]): Vec3 => [x, y, z]), { bake: false }); side.forEach(([z, y], i) => { const [v, u] = side[(i + 1) % side.length]!; if (Math.hypot(v - z, u - y) > 1e-4) b.quad(timber, [x, y, z], [end, 0, 0], [0, u - y, v - z], { bake: false }); }); }
    b.box(timber, [-w / 2 + end, 0.004, -d / 2 + 0.006], [w / 2 - end, h - r + 0.002, d / 2 - 0.005], { bevel: 0.003, skip: ['E', 'W', 'B'] }); b.box(timber, [-w / 2 + end, 0.02, -d / 2 + 0.002], [w / 2 - end, h - 0.008, -d / 2 + 0.012], { skip: ['E', 'W', 'S'], occlude: false });
    const n = 11, k = r - 0.005, lid: Vec2[] = [];
    for (let i = n - 1; i >= 0; i--) for (const [t, out] of [[0.96, -0.003], [0.84, 0], [0.16, 0], [0.04, -0.003]] as const) { const a = (i + t) / n * Math.PI / 2; lid.push([d / 2 - r + (k + out) * Math.cos(a), h - r + (k + out) * Math.sin(a)]); }
    b.sweep(timber, [...lid, [d / 2 - r, h - r]], [[-w / 2 + end, 0, 0], [w / 2 - end, 0, 0]], { caps: false });
    b.box(timber, [-w / 2 + end, h - 0.012, -d / 2], [w / 2 - end, h - 0.004, d / 2 - r + 0.004], { bevel: 0.002, skip: ['E', 'W', 'B'] });
    outward(b, [0, h - r + (k + 0.002) * Math.sin(0.32), d / 2 - r + (k + 0.002) * Math.cos(0.32)], () => b.lathe(p.paint(p.palette.metal), [0, 0, 0], [[0.006, 0], [0.006, 0.01], [0.014, 0.016], [0.012, 0.025], [0, 0.027]], 14));
  } },
  'dish-rack': { size: [0.46, 0.26, 0.34], mount: 'top', build(p) {
    const { b } = p, steel = p.paint(p.palette.metal), set = p.paint(glaze('#efebe2')), tray = p.paint({ finish: 'plastic', color: '#d8d6d0' }), rim = (y: number, x: number, z: number): void => b.tube(steel, [[-x, y, -z], [x, y, -z], [x, y, z], [-x, y, z]], 0.003, { segments: 5, closed: true });
    b.box(tray, [-0.22, 0, -0.16], [0.22, 0.012, 0.16], { bevel: 0.004, skip: ['B'] }); rim(0.03, 0.2, 0.14); rim(0.1, 0.212, 0.152);
    for (const x of [-0.2, 0.2]) for (const z of [-0.14, 0.14]) b.tube(steel, [[x, 0.012, z], [x * 1.06, 0.1, z * 1.085]], 0.003, { segments: 5, caps: false });
    for (let i = 0; i < 8; i++) b.tube(steel, [[-0.18 + i * 0.036, 0.03, -0.14], [-0.18 + i * 0.036, 0.03, 0.14]], 0.0018, { segments: 5, caps: false });
    for (let i = 0; i < 3; i++) b.place([-0.13 + i * 0.072, 0.142, 0], 90, () => b.place([0, 0, 0], 0, () => plate(b, set, [0, 0, 0], 0.112, 16, true), { pitch: 84 }), {});
    mug(b, set, [0.145, 0.032, -0.07], 0.038, 0.09, 40); tumbler(p, [0.145, 0.034, 0.05]);
  } },
  'cutting-board-set': { size: [0.5, 0.12, 0.24], mount: 'top', build(p) {
    const { b } = p, board = p.paint({ finish: 'walnut', color: '#7d5637' }), lemon = p.paint({ finish: 'wax', color: '#d9b62c' }), steel = p.paint({ finish: 'brushedSteel' });
    b.box(board, [-0.27, 0, -0.11], [0.07, 0.022, 0.11], { bevel: 0.006, skip: ['B'] }); b.tube(board, [[0.066, 0.011, -0.03], [0.1, 0.011, -0.028], [0.108, 0.011, 0], [0.1, 0.011, 0.028], [0.066, 0.011, 0.03]], 0.0095, { segments: 6, smooth: 2, caps: false });
    for (const [x, z, a] of [[-0.19, -0.035, 20], [-0.135, 0.03, 75]] as const) b.place([x, 0.022 + 0.027, z], a, () => b.lathe(lemon, [0, -0.037, 0], [[0, 0], [0.019, 0.012], [0.0275, 0.034], [0.022, 0.056], [0.006, 0.07], [0, 0.074]], 10, 60), { pitch: 90 });
    b.lathe(lemon, [-0.06, 0.022, -0.045], [[0.0265, 0], [0.0235, 0.015], [0.013, 0.027], [0, 0.031]], 10);
    b.place([-0.03, 0.0225, 0.055], 72, () => { b.box(p.paint({ finish: 'plastic', color: '#1c1c1e' }), [-0.0105, 0.001, 0], [0.0105, 0.016, 0.105], { bevel: 0.004, occlude: false, bake: false, skip: ['B'] }); b.mesh(steel, [[-0.012, 0.0075, 0], [0.013, 0.0075, 0], [0.006, 0.0075, -0.13], [-0.012, 0.0075, -0.155], [-0.012, 0.0095, 0], [0.013, 0.0082, 0], [0.006, 0.0082, -0.13], [-0.012, 0.0095, -0.155]], [[4, 5, 6], [4, 6, 7], [1, 0, 3], [1, 3, 2], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]], 20); });
    bowl(b, p.paint(glaze(blend(p.palette.accent, cream, 0.55))), [0.2, 0, 0.01], 0.07, 0.055, 16); fruits(p, [0.2, 0, 0.01], 0.066, 3, 0.055);
  } },
  'plate-stack': { size: [0.44, 0.1, 0.28], mount: 'top', build(p) {
    const { b } = p, set = p.paint(p.own('ceramic', cream));
    for (let i = 0; i < 3; i++) plate(b, set, [-0.08 + between(p, -0.0025, 0.0025), i * 0.0115, between(p, -0.0025, 0.0025)], 0.134 - (i === 2 ? 0.02 : 0), 22);
    bowl(b, p.paint(glaze(blend(p.item.color ?? p.palette.accent, cream, 0.35))), [0.15, 0, 0.02], 0.066, 0.058); bowl(b, set, [0.15, 0.022, 0.02], 0.064, 0.056);
  } },
  'oil-pair': { size: [0.24, 0.29, 0.14], mount: 'top', build(p) {
    const { b } = p, steel = p.paint({ finish: 'brushedSteel' }), dish = p.paint(p.own('ceramic', cream));
    b.lathe(dish, [0, 0, 0], [[0.05, 0], [0.066, 0.01], [0.066, 0.0125], [0.062, 0.0125], [0.054, 0.0065], [0, 0.006]], 18);
    b.place([0, 0, 0], 0, () => {
      for (const [x, h, color] of [[-0.028, 0.255, '#39411a'], [0.03, 0.2, '#4a2613']] as const) { bottle(b, p.paint({ finish: 'gloss', color }), [x, 0.0065, x * 0.3], 0.029, h, 0.38, 13); b.lathe(p.paint({ finish: 'cork' }), [x, h + 0.004, x * 0.3], [[0.0078, 0], [0.0085, 0.01], [0, 0.0105]], 7); b.tube(steel, [[x, h + 0.01, x * 0.3], [x, h + 0.024, x * 0.3], [x + 0.012, h + 0.036, x * 0.3 + 0.012]], 0.0028, { segments: 5 }); b.lathe(p.paint({ finish: 'paper', color: '#e8dfc8' }), [x, 0.045, x * 0.3], [[0.0296, 0], [0.0296, 0.06]], 13); }
    });
  } },
  'fruit-bowl': { size: [0.3, 0.14, 0.3], mount: 'top', build(p) {
    const { b } = p, body = p.item.color ? p.paint({ finish: 'walnut', color: p.item.color }) : pickOf([p.paint({ finish: 'walnut', color: '#7b5434' }), p.paint(glaze('#e9e3d5'))], p.random());
    bowl(b, body, [0, 0, 0], 0.15, 0.072, 32); fruits(p, [0, 0, 0], 0.135, 6, 0.072);
  } },
  'herb-pots': { size: [0.46, 0.26, 0.21], mount: 'top', build(p) {
    const { b } = p, tray = wood(p), clay = p.paint(p.item.color ? glaze(p.item.color) : { finish: 'clay' }), soil = p.paint({ finish: 'soil' });
    b.box(tray, [-0.225, 0, -0.075], [0.225, 0.008, 0.075], { skip: ['N', 'E', 'S', 'W', 'B'] }); for (const s of [-1, 1]) { b.box(tray, [-0.225, 0, s * 0.078 - 0.004], [0.225, 0.03, s * 0.078 + 0.004], { skip: ['B'], occlude: false, bake: false }); b.box(tray, [s * 0.228 - 0.004, 0, -0.082], [s * 0.228 + 0.004, 0.038, 0.082], { skip: ['B'], occlude: false, bake: false }); }
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.145; b.lathe(clay, [x, 0.008, 0], [[0.042, 0], [0.053, 0.08], [0.0585, 0.081], [0.0595, 0.105], [0.053, 0.106]], 12); b.lathe(soil, [x, 0.106, 0], [[0.0545, 0], [0, 0.003]], 10); herb(p, [x, 0.1, 0], 0.045, i); }
  } },
  'place-setting': { size: [0.46, 0.12, 0.36], mount: 'top', build(p) {
    // The diner sits at +Z.
    const { b } = p, look = variantOf(p, 3), set = p.paint(p.own('ceramic', ['#f1ede4', '#e4e1d8', '#dfe3e0'][look]!)), steel = p.paint(look === 2 ? { finish: 'brass' } : { finish: 'brushedSteel' }), cloth = p.paint({ finish: 'linen', color: look === 0 ? '#e9e2d2' : p.palette.fabric2.color ?? '#8a9384' });
    // Laid by hand: nothing sits quite on one line, and no two places are the same.
    const off = (most: number): number => between(p, -most, most), base = look === 1 ? 0.005 : 0, x = off(0.005), z = 0.03 + off(0.006), low = look === 2 ? 0 : 0.0075, part = (at: Vec3, turn: number, make: () => void): void => b.place(at, turn, make);
    if (look === 1) b.lathe(p.paint({ finish: 'wicker', color: '#b79a6c' }), [off(0.003), 0, 0.03 + off(0.004)], [[0.17, 0], [0.171, 0.003], [0.166, 0.005], [0, 0.005]], 28, 60);
    plate(b, set, [x, base, z], 0.135, 36); plate(b, look === 2 ? p.paint(glaze(blend(p.palette.accent, cream, 0.45))) : set, [x + off(0.005), base + 0.0085, z + off(0.005)], 0.1, 32);
    if (look === 2) napkin(b, cloth, [x + off(0.008), base + 0.0205, z], 0.07, 0.17, off(11)); else napkin(b, cloth, [-0.186 + off(0.003), 0, z + off(0.007)], 0.085, 0.2, off(4));
    part([(look === 2 ? -0.172 : -0.186) + off(0.004), low, z + off(0.008)], off(3.5), () => cutlery(b, steel, 'fork', [0, 0, 0], 0));
    part([0.166 + off(0.003), 0, z + off(0.007)], off(2.5), () => cutlery(b, steel, 'knife', [0, 0, 0], 0, 0.225)); part([0.196 + off(0.003), 0, z + off(0.009)], off(3.5), () => cutlery(b, steel, 'spoon', [0, 0, 0], 0, 0.195));
    const gx = 0.158 + off(0.02), gz = -0.128 + off(0.008);
    if (look === 1) { const at: Vec3 = [gx, 0, gz], glass = p.paint({ finish: 'steel', color: '#dfe9e6' }, 'glass'); b.lathe(glass, at, [[0, 0.001], [0.033, 0.001], [0.033, 0.003], [0.006, 0.007], [0.0035, 0.08], [0.012, 0.09], [0.034, 0.118], [0.039, 0.145], [0.034, 0.185]], 16, 60); } else tumbler(p, [gx, 0, gz]);
  } },
  'plate-set': { size: [0.79, 0.75, 0.03], mount: 'wall', mountY: 1.5, build(p) {
    // Plates hung in a loose cluster round the point the item gives.
    const { b, w, h, d } = p, sx = w / 0.9, sy = h / 0.8, y = 0, tones = [p.item.color ?? '#efeae0', blend(p.palette.accent, '#eae4d6', 0.35), blend(p.palette.fabric2.color ?? '#7d8c78', '#eae4d6', 0.4)];
    for (const [i, [u, v, r]] of ([[0, 0, 0.16], [-0.3, 0.06, 0.1], [0.28, 0.1, 0.11], [-0.14, -0.28, 0.09], [0.16, -0.27, 0.1], [0.02, 0.29, 0.085]] as const).entries()) outward(b, [u * sx, y + v * sy, -d / 2 + 0.004], () => {
      const k = Math.min(sx, sy), body = p.paint(glaze(tones[i % 3]!)), band = p.paint(glaze(tones[(i + 1) % 3]!));
      plate(b, body, [0, 0, 0], r * k, 24); b.lathe(band, [0, 0.0006, 0], [[r * k * 0.93, 0.0182], [r * k * 0.84, 0.0148]], 24);
    });
  } },
};

/** An electric kettle on its base, handle at -X and spout at +X. */
function kettle(p: Piece, x: number): void {
  const { b } = p, body = p.paint(p.item.color ? { finish: 'gloss', color: p.item.color } : { finish: 'brushedSteel' }), dark = p.paint({ finish: 'plastic', color: '#1e1f21' }), r = 0.082, jug: readonly Vec2[] = [[r * 0.98, 0], [r * 0.99, 0.055], [r * 0.95, 0.09], [r * 0.88, 0.125], [r * 0.76, 0.168], [r * 0.72, 0.174]];
  b.lathe(dark, [x, 0, 0], [[r + 0.004, 0], [r + 0.002, 0.016], [r * 0.9, 0.02]], 20);
  b.lathe(body, [x, 0.02, 0], jug, 26);
  b.lathe(dark, [x, 0.193, 0], [[r * 0.73, 0], [r * 0.58, 0.011], [0, 0.016]], 20); b.lathe(dark, [x, 0.208, 0], [[0.0065, 0], [0.013, 0.012], [0.012, 0.02], [0, 0.022]], 8);
  b.tube(dark, [[x - r * 0.76, 0.18, 0], [x - r - 0.024, 0.186, 0], [x - r - 0.04, 0.15, 0], [x - r - 0.034, 0.085, 0], [x - r * 0.98, 0.058, 0]], 0.0095, { segments: 6, smooth: 2, caps: false });
  // The spout swells out of the wall of the jug from half way up and ends in a round lip, under a flap of the lid.
  const wall = (y: number): number => { const i = Math.max(1, jug.findIndex(([, top]) => top >= y - 1e-9)), [r0, y0] = jug[i - 1]!, [r1, y1] = jug[i]!; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); }, lip = (a: number): number => 0.027 * Math.pow(Math.cos(a * Math.PI / 2), 1.2);
  b.grid(body, 10, 6, (u, v) => { const a = u * 2 - 1, y = 0.078 + 0.09 * v, half = 0.004 + 0.027 * Math.pow(v, 0.6), z = a * half, lean = wall(y); return [x + Math.sqrt(lean * lean - z * z) - 0.0012 * a * a + lip(a) * Math.pow(v, 1.8), 0.02 + y + 0.004 * v * (1 - a * a), -z]; });
  b.grid(dark, 10, 1, (u, v) => { const a = u * 2 - 1, z = a * 0.031, lean = wall(0.168); return [x + 0.03 + (Math.sqrt(lean * lean - z * z) + lip(a) - 0.031) * v, 0.1925 + 0.0025 * (1 - v), -z]; });
  ball(b, p.paint({ finish: 'plastic', color: '#d9772b' }, 'led'), [x - r - 0.028, 0.068, 0.0085], 0.0022, 6);
  b.mark('kettle', p.zone, [x + r + 0.02, 0.2, 0], 0.06);
}
