import type { Brush, MeshBuilder, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { VARIETIES, blossom, bunch, card, mixture, pail, sleeve, type Variety } from './flowers';
import { ALLOY, BLACK, BRASS, EASED, IRON, LOOSE, PAPER, SLATE, STEEL, TAU, bar, board, display, lidOf, painted, pick, post, timber, vary } from './common';

/** A flat ribbon around a paper cone of radius `cone(y)`, tied in a bow on its -X side. */
function ribbon(b: MeshBuilder, silk: Brush, y: number, cone: (y: number) => number): void {
  const half = 0.0075, off = (at: number): number => cone(at) + 0.0035, top = -off(y) - 0.002;
  b.lathe(silk, [0, 0, 0], [[off(y - half) - 0.005, y - half - 0.0005], [off(y - half), y - half], [off(y + half), y + half], [off(y + half) - 0.005, y + half + 0.0005]], 15);
  b.box(silk, [top - 0.006, y - half, -0.006], [top + 0.003, y + half, 0.006], LOOSE);
  for (const s of [-1, 1]) {
    b.grid(silk, 8, 1, (u, v) => [top - 0.002 - 0.013 * Math.sin(u * TAU), y + (v - 0.5) * 2 * half * (0.6 + 0.5 * Math.sin(Math.PI * u)), s * 0.044 * Math.pow(Math.sin(Math.PI * u), 0.8)]);
    b.grid(silk, 4, 1, (u, v) => { const at = y + 0.004 + 0.075 * u, r = off(at) + 0.004 * Math.sin(Math.PI * u), a = s * (0.12 + 0.55 * u) + (v - 0.5) * 2 * half / r; return [-Math.cos(a) * r, at + (v - 0.5) * 0.012 * u, Math.sin(a) * r]; });
  }
}
/** Flowers wrapped in paper with a ribbon, lying down (`lay`) or standing in a jar. */
function bouquet(p: Piece): void {
  const { b, w, h, item, random } = p;
  if (item.lay === true) {
    // It rests on the rim of its paper and on the foot, where the cut stems look out.
    const silk = p.paint({ finish: 'velvet', color: pick(random, ['#e98a7a', '#c7d2c4', '#27507a']) }, 'thin'), stem = p.paint({ finish: 'leaf', color: '#6c8a54' }), rise = Math.asin(0.078 / (h * 0.6)) * 180 / Math.PI;
    b.place([-w * 0.42, 0.021, 0], 0, () => { for (let i = 0; i < 8; i++) { const a = i * 2.39996, q = 0.0055 * Math.sqrt(i); b.tube(stem, [[Math.cos(a) * q, -0.03 - random() * 0.02, Math.sin(a) * q], [Math.cos(a) * q, 0.08, Math.sin(a) * q]], 0.0028, { segments: 5 }); } sleeve(p, 0.02, 0.095, 0, h * 0.6, pick(random, ['#d3b88f', '#ece4d4', '#c7d2c4'])); b.place([0, h * 0.26, 0], 0, () => mixture(p, 0.02, 0.1, h * 0.61, true)); ribbon(b, silk, h * 0.2, (y) => { const v = y / (h * 0.6); return v < 0.5 ? 0.02 + 0.0652 * v : 0.0102 + 0.0848 * v; }); }, { roll: rise - 90 });
    return;
  }
  const r = Math.min(0.055, w * 0.2), tall = Math.min(0.17, h * 0.4); b.lathe(p.paint(item.jar === 'zinc' ? { finish: 'brushedSteel', color: '#a7adab' } : { finish: 'porcelain', color: '#e9e4d8' }), [0, 0, 0], [[0, 0], [r * 0.8, 0], [r, 0.02], [r * 1.05, tall * 0.55], [r * 0.7, tall * 0.92], [r * 0.78, tall], [r * 0.68, tall], [r * 0.6, tall - 0.02], [0, tall - 0.02]], 22); b.place([0, tall - 0.03, 0], 0, () => mixture(p, r * 0.6, w * 0.44, h - tall + 0.03));
}

/** What stands in `count` buckets: no two neighbors alike. */
function deal(p: Piece, count: number): Variety[] {
  const deck = [...VARIETIES], start = Math.floor(p.random() * deck.length), step = pick(p.random, [3, 7, 9, 11]); return Array.from({ length: count }, (_, i) => deck[(start + i * step) % deck.length]!);
}
const WRAPS = ['#d0b48a', '#e9e2d3', '#c3cec0'];
/** A stepped stand of zinc buckets, each with one kind of flower. */
function flowerStand(p: Piece): void {
  const { b, w, h, d, random } = p, wood = p.paint(timber(p, { finish: 'pine', color: '#c79f6b' })), tiers = 3, rise = Math.min(0.3, (h - 0.55) / tiers), deep = d / tiers;
  for (let t = 0; t < tiers; t++) { const y = 0.16 + t * rise, z0 = d / 2 - (t + 1) * deep; for (let k = 0; k < 3; k++) b.box(wood, [-w / 2, y - 0.02, z0 + k * deep / 3 + 0.004], [w / 2, y, z0 + (k + 1) * deep / 3 - 0.004], EASED); }
  for (const s of [-1, 1]) { const x = s * (w / 2 - 0.04); for (let t = 0; t < tiers; t++) { const z = d / 2 - (t + 0.5) * deep; b.box(wood, [x - 0.02, 0, z - 0.025], [x + 0.02, 0.14 + t * rise, z + 0.025], EASED); } bar(b, wood, [x, 0.08, d / 2 - 0.05], [x, 0.08 + rise * 2, -d / 2 + 0.05], 0.03, 0.05); }
  const n = Math.max(2, Math.floor(w / 0.31)), stock = deal(p, n * tiers);
  for (let t = 0; t < tiers; t++) for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * w / n + vary(random, 0, 0.012), y = 0.16 + t * rise, z = d / 2 - (t + 0.5) * deep, high = 0.22 + random() * 0.04, variety = stock[t * n + i]!, tall = 0.27 + random() * 0.06;
    b.place([x, y, z], random() * 360, () => { pail(p, 0.105, high); b.place([0, high - 0.05, 0], 0, () => { const wrap = random() < 0.28 ? { low: 0.08, wide: 0.15, high: tall * 0.6 } : null; if (wrap) sleeve(p, wrap.low, wrap.wide, 0, wrap.high, pick(random, WRAPS)); bunch(p, variety, 0.08, 0.152, tall, wrap); }); });
    if (random() < 0.6) card(p, [x + 0.03, y + high + 0.03, z + 0.108]);
  }
  b.collider([-w / 2, 0, -d / 2], [w / 2, h * 0.6, d / 2]);
}
/** Buckets of flowers and greenery standing on the floor. */
function flowerBuckets(p: Piece): void {
  const { b, w, d, random } = p, n = Math.max(1, Math.round(w / 0.32)), stock = deal(p, n);
  stock.forEach((variety, i) => b.place([-w / 2 + (i + 0.5) * w / n, 0, vary(random, 0, d * 0.12)], random() * 360, () => { const high = 0.3 + random() * 0.05, tall = 0.36 + random() * 0.14; pail(p, 0.122, high); b.place([0, high - 0.05, 0], 0, () => { const wrap = random() < 0.25 ? { low: 0.1, wide: 0.17, high: tall * 0.56 } : null; if (wrap) sleeve(p, wrap.low, wrap.wide, 0, wrap.high, pick(random, WRAPS)); bunch(p, variety, 0.095, 0.175, tall, wrap); }); }));
}

/** A wreath of leaves and blooms with trailing ribbons. */
function wreath(p: Piece): void {
  const { b, w, h, d, random } = p, r = w * 0.38, c: Vec3 = [0, h - w / 2, -d / 2 + 0.06], leaves = ['#5f7f4a', '#86a07a', '#4c6b40', '#93ab8c'].map((color) => p.paint({ finish: 'leaf', color }, 'thin')), ring = (n: number, q: number): Vec3[] => Array.from({ length: n }, (_, i): Vec3 => [c[0] + Math.cos(TAU * i / n) * q, c[1] + Math.sin(TAU * i / n) * q, c[2]]);
  b.tube(p.paint({ finish: 'bark', color: '#6b4f38' }), ring(24, r), 0.026, { segments: 7, closed: true });
  for (let i = 0, n = Math.round(190 * Math.max(0.6, b.quality)); i < n; i++) {
    const a = TAU * i / n * 3 + random() * 0.2, q = a + Math.PI / 2 + vary(random, 0, 1), l = 0.07 + random() * 0.05, half = l * (0.17 + (i % 3) * 0.05), rr = r + vary(random, 0, 0.055), z = c[2] + 0.018 + random() * 0.03, x = Math.cos(q), y = Math.sin(q), on = (t: number, s: number, up: number): Vec3 => [c[0] + Math.cos(a) * rr + x * l * t + y * half * s, c[1] + Math.sin(a) * rr + y * l * t - x * half * s, z + up * l];
    b.polygon(leaves[i % 4]!, [on(0, 0, 0), on(0.32, 0.86, 0.13), on(0.62, 0.84, 0.2), on(1, 0, 0.16)], LOOSE); b.polygon(leaves[(i + (i % 7 ? 0 : 2)) % 4]!, [on(0, 0, 0), on(1, 0, 0.16), on(0.62, -0.84, 0.2), on(0.32, -0.86, 0.13)], LOOSE);
  }
  const kinds = VARIETIES.filter((v) => v.kind === 'rose' || v.kind === 'peony' || v.kind === 'daisy'), set = [pick(random, kinds), pick(random, kinds), pick(random, kinds)];
  for (let i = 0; i < 15; i++) { const a = Math.PI * (0.95 + 1.1 * i / 15) + vary(random, 0, 0.07), rr = r + vary(random, 0, 0.045); blossom(p, set[i % 3]!, [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr, c[2] + 0.042], [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 1], (i % 3 ? 0.028 : 0.04) + random() * 0.008); }
  for (const s of [-1, 1]) b.grid(p.paint({ finish: 'velvet', color: '#c9705f' }), 1, 10, (u, v) => [s * (0.03 + 0.1 * (1 - v)) + (u - 0.5) * 0.035, 0.02 + (c[1] - r - 0.02) * v, c[2] + 0.05 + 0.018 * Math.sin(v * 9 + s)]);
}
/** Spools of ribbon on dowels in a small frame, tails hanging. */
function ribbonRack(p: Piece): void {
  const { b, w, h, random } = p, wood = p.paint({ finish: 'oak', color: '#b98f62' }), rows = Math.max(1, Math.round((h - 0.04) / 0.12)), colors = ['#f2b8b5', '#e98a7a', '#f4f0e8', '#c7d2c4', '#7c9468', '#c9a7d8', '#e2b14a', '#27507a'];
  for (const s of [-1, 1]) b.box(wood, [s * (w / 2 - 0.009) - 0.009, 0, -0.06], [s * (w / 2 - 0.009) + 0.009, h, 0.06], EASED); b.box(wood, [-w / 2 + 0.018, 0, -0.06], [w / 2 - 0.018, 0.014, 0.06], EASED);
  for (let i = 0; i < rows; i++) { const y = 0.085 + i * 0.12; b.cylinder(wood, [-w / 2 + 0.01, y, 0], [w / 2 - 0.01, y, 0], 0.008, { segments: 7 }); for (let x = -w / 2 + 0.03; x < w / 2 - 0.06;) { const t = 0.03 + random() * 0.034, r = 0.036 + random() * 0.014, color = pick(random, colors), silk = p.paint({ finish: 'velvet', color }); b.cylinder(silk, [x + 0.003, y, 0], [x + t - 0.003, y, 0], r - 0.004, { segments: 9, bevel: 0, caps: false }); for (const q of [x, x + t - 0.003]) b.cylinder(p.paint(PAPER), [q, y, 0], [q + 0.003, y, 0], r, { segments: 9, bevel: 0 }); if (random() < 0.45) b.quad(silk, [x + 0.004, y - 0.07, r - 0.003], [t - 0.008, 0, 0], [0, 0.072, 0], { bake: false }); x += t + 0.006; } }
}

/** A round or square plinth for something shown by itself; `show` is amphora, column, ring or none. */
function plinth(p: Piece): void {
  const { b, w, h, d, item, random } = p, show = typeof item.show === 'string' ? item.show : 'none', base = typeof item.base === 'number' ? item.base : 0.9, skin = p.paint(item.color ? painted(item.color) : { finish: 'plaster', color: '#e8e4da' });
  if (item.square === true) b.box(skin, [-w / 2, 0.02, -d / 2], [w / 2, base, d / 2], { bevel: 0.004 }); else { b.grid(skin, 36, 2, (u, v) => [Math.cos(u * TAU) * w / 2, 0.02 + (base - 0.02) * v, -Math.sin(u * TAU) * w / 2], { closed: true }); b.lathe(skin, [0, base - 0.004, 0], [[w / 2, 0], [w / 2 - 0.004, 0.004], [0, 0.004]], 36); }
  b.lathe(p.paint(IRON), [0, 0, 0], [[w / 2 - 0.03, 0], [w / 2 - 0.03, 0.022]], 24);
  b.quad(p.paint(ALLOY), [-0.05, base - 0.12, (item.square === true ? d : w) / 2 + 0.0015], [0.1, 0, 0], [0, 0.05, 0], { bake: false });
  const room = h - base;
  b.place([0, base, 0], random() * 360, () => {
    if (show === 'amphora') {
      const s = room / 0.62, clay = p.paint({ finish: 'clay', color: '#b8683f' }), dark = p.paint({ finish: 'gloss', color: '#2a201c' });
      b.lathe(clay, [0, 0, 0], ([[0, 0], [0.065, 0], [0.07, 0.012], [0.05, 0.03], [0.062, 0.06], [0.13, 0.18], [0.162, 0.3], [0.15, 0.4], [0.09, 0.46], [0.058, 0.5], [0.056, 0.56], [0.082, 0.6], [0.086, 0.615], [0.07, 0.62], [0.048, 0.58], [0, 0.56]] as const).map(([r, y]) => [r * s, y * s]), 28);
      for (const [y0, y1, r0, r1] of [[0.2, 0.225, 0.1385, 0.1455], [0.36, 0.385, 0.1595, 0.1555]] as const) b.lathe(dark, [0, 0, 0], [[r0 * s + 0.002, y0 * s], [r1 * s + 0.002, y1 * s]], 28); for (let i = 0; i < 14; i++) { const a = TAU * i / 14, y = 0.29 * s, r = 0.163 * s; b.polygon(dark, [[Math.cos(a) * r, y + 0.045 * s, -Math.sin(a) * r], [Math.cos(a - 0.13) * r, y, -Math.sin(a - 0.13) * r], [Math.cos(a) * (r + 0.001), y - 0.045 * s, -Math.sin(a) * (r + 0.001)], [Math.cos(a + 0.13) * r, y, -Math.sin(a + 0.13) * r]], { bake: false }); }
      for (const q of [-1, 1]) b.tube(clay, ([[0.055, 0.565], [0.115, 0.57], [0.142, 0.5], [0.128, 0.42]] as const).map(([r, y]): Vec3 => [q * r * s, y * s, 0]), 0.012 * s, { segments: 7, smooth: 3 });
    } else if (show === 'column') {
      const stone = p.paint({ finish: 'honedStone', color: '#d9cfba' }), r = 0.15, flutes = 14, tall = room * 0.86, jag = Math.min(1, tall / 0.65);
      b.grid(stone, flutes * 4, 5, (u, v) => { const a = u * TAU, f = Math.abs(Math.sin(a * flutes / 2)), q = r * (1 - 0.06 * v) - 0.013 * Math.pow(1 - f, 0.6) * (v > 0.04 ? 1 : 0), broken = v > 0.99 ? jag * (0.05 * Math.sin(a * 2 + 1) + 0.025 * Math.sin(a * 5)) : 0; return [Math.cos(a) * q, 0.05 + (tall - 0.05) * v + broken, -Math.sin(a) * q]; }, { closed: true });
      b.grid(stone, 16, 3, (u, v) => { const a = u * TAU, q = r * 0.94 * (1 - v), broken = jag * (0.05 * Math.sin(a * 2 + 1) + 0.025 * Math.sin(a * 5)) * (1 - v); return [Math.cos(a) * q, tall + broken - 0.02 * v + 0.012 * Math.sin(a * 3 + v * 6) * (1 - v), -Math.sin(a) * q]; }, { closed: true }); b.lathe(stone, [0, 0, 0], [[0, 0], [0.18, 0], [0.19, 0.012], [0.19, 0.03], [0.165, 0.045], [0.155, 0.055]], 28);
    } else if (show === 'ring') {
      const bronze = p.paint({ finish: 'bronze', color: '#8a6238' }), r = Math.min(0.24, room * 0.42), thick = Math.min(0.036, r * 0.17); b.box(p.paint({ finish: 'slate', color: '#3d4346' }), [-0.1, 0, -0.06], [0.1, 0.05, 0.06], EASED); b.tube(bronze, Array.from({ length: 28 }, (_, i): Vec3 => { const a = TAU * i / 28; return [Math.cos(a) * r, 0.05 + r * 1.04 + Math.sin(a) * r, 0.03 * Math.sin(a * 2)]; }), thick, { segments: 10, closed: true });
    }
  });
}

/** An architect's model: card contours, white blocks with cut windows, a street and pin-head trees, on a board. */
function scaleModel(p: Piece): void {
  const { b, w, h, d, random } = p, card = p.paint({ finish: 'paper', color: '#f1eee4' }), ply = p.paint({ finish: 'plywood', color: '#d2b487' }), contour = p.paint({ finish: 'cork', color: '#c8a273' }), hole = p.paint({ finish: 'paper', color: '#8b8f8d' }), k = h / 0.3;
  board(b, ply, [0, 0], w, d, 0.004, 0, 0.022, { corners: 1 });
  for (let i = 0; i < 3; i++) b.polygon(contour, Array.from({ length: 9 }, (_, j): Vec3 => { const t = j / 8; return [-w / 2 + 0.01 + (w - 0.02) * t, 0.026 + i * 0.006, -d * (0.02 + i * 0.13) + 0.03 * Math.sin(t * 6 + i)]; }).concat([[w / 2 - 0.01, 0.026 + i * 0.006, -d / 2 + 0.01], [-w / 2 + 0.01, 0.026 + i * 0.006, -d / 2 + 0.01]]), {});
  const block = (x: number, z: number, bw: number, bh: number, bd: number, y = 0.022): void => { b.box(card, [x - bw / 2, y, z - bd / 2], [x + bw / 2, y + bh, z + bd / 2], { ...LOOSE, bevel: 0.001 }); const n = Math.max(1, Math.round(bw / 0.03)), rows = Math.max(1, Math.round(bh / 0.035)); for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) b.quad(hole, [x - bw / 2 + (i + 0.28) * bw / n, y + (r + 0.3) * bh / rows, z + bd / 2 + 0.0012], [bw / n * 0.44, 0, 0], [0, bh / rows * 0.5, 0], { bake: false }); };
  block(-w * 0.12, d * 0.06, w * 0.34, 0.11 * k, d * 0.24); block(w * 0.13, d * 0.1, w * 0.18, 0.19 * k, d * 0.2); block(-w * 0.12, d * 0.02, w * 0.2, 0.05 * k, d * 0.16, 0.022 + 0.11 * k); block(w * 0.33, d * 0.05, w * 0.14, 0.08 * k, d * 0.3); for (let i = 0; i < 5; i++) block(-w * 0.4 + i * w * 0.19, -d * 0.34, w * 0.11, (0.05 + random() * 0.05) * k, d * 0.13, 0.036);
  for (let i = 0; i < 12; i++) { const x = -w * 0.44 + random() * w * 0.88, z = d * (0.3 + random() * 0.14), r = 0.011 + random() * 0.01; b.cylinder(p.paint(STEEL), [x, 0.02, z], [x, 0.04, z], 0.001, { segments: 3, caps: false }); b.ellipsoid(p.paint({ finish: 'moss', color: pick(random, ['#8ca06c', '#a8b58a', '#c9b27a']) }), [x, 0.04 + r, z], [r, r * 1.2, r], { segments: 7 }); }
  b.quad(p.paint({ finish: 'paper', color: '#b9b7ae' }), [-w / 2 + 0.004, 0.0232, d * 0.29], [w - 0.008, 0, 0], [0, 0, -d * 0.06], { bake: false });
}

/** Drawings spread on a table: a big plan curling at its ends, details over it, a scale rule and pencils. */
function drawingSpread(p: Piece): void {
  const { b, w, d, item, random } = p, blue = item.blue === true, page = p.paint({ finish: 'paper', color: blue ? '#3f6c96' : '#f3f1e8' }), ink = p.paint({ finish: 'paper', color: blue ? '#dfe9f0' : '#4b565c' }), red = p.paint({ finish: 'paper', color: '#c8452f' }), sw = Math.min(0.92, w * 0.8), sd = Math.min(0.62, d * 0.94);
  const curl = (u: number): number => 0.002 + 0.03 * Math.pow(Math.max(0, Math.abs(u - 0.5) * 2 - 0.86), 1.5) / 0.052;
  const plan = (pw: number, pd: number, lift: number): void => {
    b.grid(page, 14, 1, (u, v) => [-pw / 2 + pw * u, lift + curl(u), pd / 2 - pd * v]);
    // Its ends curl up far enough to show the back of the sheet.
    for (const e of [0, 13 / 14]) b.grid(page, 1, 1, (u, v) => [-pw / 2 + pw * (e + u / 14), lift + curl(e + u / 14) - 0.0004, -pd / 2 + pd * v]);
    const y = lift + 0.0035, line = (x0: number, z0: number, x1: number, z1: number, t = 0.003, brush: Brush = ink): void => { const across = Math.abs(x1 - x0) > Math.abs(z1 - z0); b.quad(brush, [Math.min(x0, x1) - (across ? 0 : t / 2), y, Math.max(z0, z1) + (across ? t / 2 : 0)], [across ? Math.abs(x1 - x0) : t, 0, 0], [0, 0, across ? -t : -Math.abs(z1 - z0)], { bake: false }); };
    const x0 = -pw * 0.36, x1 = pw * 0.24, z0 = -pd * 0.32, z1 = pd * 0.3; for (const [a, c, e, f] of [[x0, z0, x1, z0], [x0, z1, x1, z1], [x0, z0, x0, z1], [x1, z0, x1, z1], [x0 + pw * 0.24, z0, x0 + pw * 0.24, z1 - pd * 0.2], [x0, 0, x0 + pw * 0.16, 0], [x0 + pw * 0.34, 0.02, x1, 0.02], [x0 + pw * 0.42, 0.02, x0 + pw * 0.42, z1]] as const) line(a, c, e, f, 0.0045); for (let i = 0; i < 5; i++) line(pw * 0.3, z0 + i * pd * 0.05, pw * (0.37 + 0.05 * ((i * 3) % 2)), z0 + i * pd * 0.05, 0.002); line(pw * 0.29, z1 - pd * 0.12, pw * 0.42, z1 - pd * 0.12, 0.002); line(x0, z1 + pd * 0.07, x1, z1 + pd * 0.07, 0.002); line(x0 + pw * 0.05, -pd * 0.12, x0 + pw * 0.2, -pd * 0.12, 0.003, red);
  };
  b.place([-w * 0.05, 0, 0], vary(random, 0, 3), () => plan(sw, sd, 0)); if (w > 0.8) b.place([w * 0.24, 0.006, d * 0.05], -14 + random() * 6, () => plan(sw * 0.5, sd * 0.62, 0));
  b.place([-w * 0.2, 0.0065, d * 0.2], 24, () => b.box(p.paint(ALLOY), [-0.15, 0, -0.012], [0.15, 0.006, 0.012], { ...LOOSE, bevel: 0.002 }));
  for (let i = 0; i < 3; i++) b.place([w * 0.02 + i * 0.05, 0.011, d * 0.3], 60 + random() * 60, () => { b.cylinder(p.paint({ finish: 'gloss', color: pick(random, ['#e0a92f', '#27507a', '#c8452f']) }), [-0.075, 0, 0], [0.066, 0, 0], 0.0036, { segments: 6, bevel: 0 }); b.cylinder(p.paint({ finish: 'pine', color: '#dcb98a' }), [0.066, 0, 0], [0.084, 0, 0], 0.0036, { top: 0.0006, segments: 6, bevel: 0 }); });
  if (item.weights !== false) b.lathe(p.paint(BRASS), [-w * 0.05 - sw * 0.42, 0.004, -sd * 0.3], [[0, 0], [0.026, 0], [0.028, 0.004], [0.028, 0.03], [0.02, 0.036], [0.008, 0.038], [0.011, 0.05], [0, 0.056]], 16);
}

/** Seed trays of soil with young plants, each with a probe: a white stake, a dark head and one small light. */
function soilTrays(p: Piece): void {
  const { b, w, d, random } = p, n = Math.max(1, Math.round(w / 0.42)), black = p.paint(BLACK), green = [p.paint({ finish: 'leaf', color: '#6f9a4f' }, 'thin'), p.paint({ finish: 'leaf', color: '#4f7f45' }, 'thin')];
  for (let i = 0; i < n; i++) b.place([-w / 2 + (i + 0.5) * w / n, 0, 0], vary(random, 0, 1.5), () => {
    const tw = Math.min(0.37, w / n - 0.03), td = Math.min(0.54, d), y = 0.075;
    for (const [x0, x1, z0, z1] of [[-tw / 2, tw / 2, td / 2 - 0.004, td / 2], [-tw / 2, tw / 2, -td / 2, -td / 2 + 0.004], [-tw / 2, -tw / 2 + 0.004, -td / 2, td / 2], [tw / 2 - 0.004, tw / 2, -td / 2, td / 2]] as const) b.box(black, [x0, 0, z0], [x1, y, z1], LOOSE); b.tube(black, [[-tw / 2, y, td / 2], [tw / 2, y, td / 2], [tw / 2, y, -td / 2], [-tw / 2, y, -td / 2]], 0.005, { segments: 5, closed: true });
    b.grid(p.paint({ finish: 'soil' }), 6, 8, (u, v) => [-tw / 2 + 0.004 + (tw - 0.008) * u, y - 0.016 + 0.005 * Math.sin(u * 11 + v * 7 + i), td / 2 - 0.004 - (td - 0.008) * v]);
    const tall = 0.05 + ((i * 7) % 3) * 0.035; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { const x = -tw / 2 + (c + 0.5) * tw / 3 + vary(random, 0, 0.012), z = -td / 2 + (r + 0.5) * td / 5 + vary(random, 0, 0.012), hh = tall * (0.7 + random() * 0.6), s = 0.018 + hh * 0.35, turn = random() * TAU; b.tube(p.paint({ finish: 'leaf', color: '#7fa65c' }), [[x, y - 0.02, z], [x + 0.004, y + hh, z]], 0.0018, { segments: 3, caps: false }); for (let k = 0; k < 4; k++) { const a = turn + k * TAU / 4 + (k % 2) * 0.2, cx = Math.cos(a), sz = Math.sin(a), ly = y + hh * (k < 2 ? 0.72 : 1); b.polygon(green[k % 2]!, [[x, ly, z], [x + cx * s * 0.5 + sz * s * 0.28, ly + s * 0.3, z + sz * s * 0.5 - cx * s * 0.28], [x + cx * s, ly + s * 0.18, z + sz * s], [x + cx * s * 0.5 - sz * s * 0.28, ly + s * 0.3, z + sz * s * 0.5 + cx * s * 0.28]], { bake: false }); } }
    b.place([tw * 0.22, y - 0.02, td * 0.26], 0, () => { b.box(p.paint({ finish: 'plastic', color: '#eceae4' }), [-0.013, 0, -0.004], [0.013, 0.115, 0.004], { ...LOOSE, bevel: 0.002 }); b.box(p.paint(SLATE), [-0.018, 0.105, -0.011], [0.018, 0.165, 0.011], { ...LOOSE, bevel: 0.005 }); b.quad(p.paint({ finish: 'gloss', color: '#5bd98a' }, 'led'), [-0.004, 0.147, 0.0118], [0.008, 0, 0], [0, 0.005, 0], { bake: false }); b.tube(black, [[0, 0.11, -0.01], [0.02, 0.14, -0.09], [-0.03, 0.03, -td * 0.6], [-0.05, -y + 0.024, -td * 0.78]], 0.0026, { segments: 4, smooth: 3 }); }, { roll: vary(random, 0, 6) });
  });
}

/** A sales counter: paneled front, a timber top, a small till screen, a card reader and folded bags. */
function cashDesk(p: Piece): void {
  const { b, w, h, d, item } = p, body = p.paint(item.color ? painted(item.color) : { finish: 'paintedWood', color: p.palette.accent }), top = p.paint({ finish: 'oak', color: '#b98f62' }), z = d / 2, n = Math.max(2, Math.round(w / 0.5)), step = (w - 0.06) / n, black = p.paint(BLACK);
  b.box(p.paint(IRON), [-w / 2 + 0.04, 0, -z + 0.05], [w / 2 - 0.04, 0.08, z - 0.05], { skip: ['T', 'B'] }); b.box(body, [-w / 2 + 0.01, 0.08, -z + 0.02], [w / 2 - 0.01, h - 0.035, z - 0.03], { bevel: 0.003 }); board(b, top, [0, 0], w + 0.03, d + 0.02, 0.012, h - 0.035, h, { corners: 3, ease: 0.005 });
  // Raised frames around fielded panels on the customer's side.
  for (let i = 0; i <= n; i++) b.box(body, [-w / 2 + 0.03 + i * step - 0.03, 0.1, z - 0.031], [-w / 2 + 0.03 + i * step + 0.03, h - 0.05, z - 0.012], EASED); for (const [y0, y1] of [[0.085, 0.18], [h - 0.13, h - 0.04]] as const) b.box(body, [-w / 2 + 0.01, y0, z - 0.031], [w / 2 - 0.01, y1, z - 0.0125], EASED); for (let i = 0; i < n; i++) b.box(body, [-w / 2 + 0.03 + i * step + 0.055, 0.21, z - 0.031], [-w / 2 + 0.03 + (i + 1) * step - 0.055, h - 0.16, z - 0.022], { bevel: 0.006 });
  b.place([-w * 0.24, h, -0.02], 180, () => { board(b, p.paint(ALLOY), [0, 0], 0.16, 0.14, 0.02, 0, 0.01, { corners: 3, bake: false }); b.tube(p.paint(ALLOY), [[0, 0.01, -0.03], [0, 0.12, -0.03], [0, 0.16, -0.014]], 0.012, { segments: 7 }); b.place([0, 0.17, 0], 0, () => display(p, 0.28, 0.2, { thick: 0.012 }), { pitch: -28 }); });
  b.place([w * 0.06, h, 0.06], 12, () => { b.box(black, [-0.036, 0, -0.07], [0.036, 0.022, 0.07], { ...LOOSE, bevel: 0.006 }); b.quad(p.paint({ finish: 'gloss', color: '#7fa7bd' }, 'screen'), [-0.026, 0.0232, -0.012], [0.052, 0, 0], [0, 0, -0.042], { bake: false }); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) b.quad(p.paint(SLATE), [-0.023 + c * 0.017, 0.0232, 0.024 + r * 0.015], [0.012, 0, 0], [0, 0, -0.01], { bake: false }); });
  b.place([w * 0.34, h, -0.04], -6, () => { for (let i = 0; i < 3; i++) b.place([0.006 * i, i * 0.012, 0], i * 3, () => b.box(p.paint({ finish: 'paper', color: '#c7a57c' }), [-0.12, 0, -0.16], [0.12, 0.011, 0.16], { ...LOOSE, bevel: 0.002 })); });
}

/** A trestle for goods: an old plank top on crossed legs, taller than a dining table. */
function displayTable(p: Piece): void {
  const { b, w, h, d } = p, wood = p.paint(timber(p, { finish: 'oak', color: '#a97f52' })), n = Math.max(3, Math.round(d / 0.19)), step = d / n;
  for (let i = 0; i < n; i++) b.box(wood, [-w / 2 + vary(p.random, 0, 0.004), h - 0.038, -d / 2 + i * step + 0.0015], [w / 2 + vary(p.random, 0, 0.004), h, -d / 2 + (i + 1) * step - 0.0015], { bevel: 0.004 });
  for (const e of [-1, 1]) { const x = e * (w / 2 - 0.22); for (const f of [-1, 1]) post(b, wood, [x, 0, f * (d / 2 - 0.06)], [x, h - 0.075, -f * (d / 2 - 0.16)], 0.06, 0.06, 0.004); b.box(wood, [x - 0.035, h - 0.08, -d / 2 + 0.05], [x + 0.035, h - 0.038, d / 2 - 0.05], EASED); }
  bar(b, wood, [-w / 2 + 0.22, h * 0.48, 0], [w / 2 - 0.22, h * 0.48, 0], 0.04, 0.08); b.occluder([-w / 2, h - 0.04, -d / 2], [w / 2, h, d / 2]);
}

/** A broad painted mural of arches, sun and hills in clay and stone colors. */
function mural(p: Piece): void {
  const { b, w, h, d, item } = p, c = Array.isArray(item.colors) ? item.colors as string[] : ['#efe2ce', '#d98f5c', '#b4552f', '#e9b85a', '#5d7f86', '#33464f'], z = -d / 2, flat = (color: string): Brush => p.paint({ finish: 'plaster', color });
  b.box(flat(c[0]!), [-w / 2, 0, z], [w / 2, h, z + 0.02], { bevel: 0.003, skip: ['N'] });
  const arch = (x: number, half: number, top: number, color: string, lift: number): void => { const n = b.segments(16, 8), r = half; b.polygon(flat(color), [[x + half, 0.02, z + 0.02 + lift], ...Array.from({ length: n + 1 }, (_, i): Vec3 => { const a = Math.PI * i / n; return [x + Math.cos(a) * r, top - r + Math.sin(a) * r, z + 0.02 + lift]; }), [x - half, 0.02, z + 0.02 + lift]], { bake: false }); };
  b.polygon(flat(c[3]!), Array.from({ length: 28 }, (_, i): Vec3 => [w * 0.05 + Math.cos(TAU * i / 28) * h * 0.2, h * 0.68 + Math.sin(TAU * i / 28) * h * 0.2, z + 0.0225]), { bake: false });
  const hill = (base: number, rise: number, color: string, lift: number, phase: number): void => { const n = 20, pts = Array.from({ length: n + 1 }, (_, i): Vec3 => [w / 2 - w * i / n, base + rise * (0.5 + 0.5 * Math.sin(i / n * 5.2 + phase)), z + 0.02 + lift]); b.polygon(flat(color), [[-w / 2 + 0.003, 0.004, z + 0.02 + lift], [w / 2 - 0.003, 0.004, z + 0.02 + lift], ...pts.map(([x, y, q]): Vec3 => [Math.min(w / 2 - 0.003, Math.max(-w / 2 + 0.003, x)), y, q])], { bake: false }); };
  hill(h * 0.3, h * 0.14, c[4]!, 0.004, 0.4); arch(-w * 0.31, Math.min(w * 0.13, h * 0.3), h * 0.86, c[2]!, 0.006); arch(-w * 0.31, Math.min(w * 0.13, h * 0.3) * 0.62, h * 0.68, c[1]!, 0.008); arch(w * 0.34, Math.min(w * 0.1, h * 0.26), h * 0.7, c[1]!, 0.006); arch(w * 0.34, Math.min(w * 0.1, h * 0.26) * 0.55, h * 0.52, c[5]!, 0.008); hill(h * 0.08, h * 0.1, c[5]!, 0.0105, 2.2);
}

/** Spotlights on a ceiling track along `w`, all turned toward -Z. */
function trackLights(p: Piece): void {
  const { b, w, item } = p, y = lidOf(p), skin = p.paint(item.color === 'white' ? { finish: 'paint', color: '#eceae4' } : IRON), n = Math.max(2, Math.round(w / 0.7));
  b.box(skin, [-w / 2, y - 0.034, -0.017], [w / 2, y, 0.017], { ...LOOSE, bevel: 0.002 });
  for (let i = 0; i < n; i++) b.place([-w / 2 + (i + 0.5) * w / n, y - 0.034, 0], vary(p.random, 0, 14), () => { b.box(skin, [-0.04, -0.018, -0.014], [0.04, 0, 0.014], LOOSE); b.cylinder(skin, [0, -0.075, 0], [0, -0.018, 0], 0.008, { segments: 6 }); b.place([0, -0.1, 0], 180, () => { b.cylinder(skin, [0, 0, -0.065], [0, 0, 0.075], 0.036, { segments: 14, bevel: 0.004 }); b.place([0, 0, 0.0765], 0, () => b.lathe(p.paint({ finish: 'gloss', color: '#ffe7c4' }, 'lens'), [0, 0, 0], [[0.029, 0], [0, 0.0008]], 12), { pitch: 90 }); }, { pitch: 38 }); });
  p.lamp([0, y - 0.32, -0.25], 320 * n);
}
/** A slim aluminum bar light hung level on two wires; `drop` is meters from the ceiling to its underside. */
function barLight(p: Piece): void {
  const { b, w, item } = p, ceiling = lidOf(p), y = ceiling - (typeof item.drop === 'number' ? item.drop : Math.max(0.25, ceiling - 2.45)), skin = p.paint(item.frame === 'white' ? { finish: 'paint', color: '#eceae4' } : item.frame === 'wood' ? { finish: 'oak', color: '#b98f62' } : IRON);
  b.box(skin, [-w / 2, y + 0.012, -0.034], [w / 2, y + 0.075, 0.034], { ...LOOSE, bevel: 0.004 }); b.box(p.paint({ finish: 'gloss', color: '#fff1dc' }, 'shade'), [-w / 2 + 0.012, y, -0.027], [w / 2 - 0.012, y + 0.013, 0.027], { ...LOOSE, skip: ['T'] });
  for (const s of [-1, 1]) { b.tube(p.paint(STEEL), [[s * w * 0.4, y + 0.075, 0], [s * w * 0.4, ceiling, 0]], 0.0045, { segments: 5, caps: false }); b.cylinder(skin, [s * w * 0.4, ceiling - 0.02, 0], [s * w * 0.4, ceiling, 0], 0.02, { segments: 10 }); } b.tube(p.paint(BLACK), [[w * 0.4 + 0.02, y + 0.075, 0], [w * 0.4 + 0.02, ceiling, 0]], 0.0035, { segments: 4, caps: false });
  p.lamp([0, y - 0.12, 0], 1500 * Math.max(0.6, w / 1.5));
}
/** A deep metal dome on a chain for high rooms. */
function bayLamp(p: Piece): void {
  const { b, w, item } = p, ceiling = lidOf(p), drop = typeof item.drop === 'number' ? item.drop : Math.max(0.5, ceiling - 3), y = ceiling - drop, r = w / 2, shell = p.paint(item.color ? painted(item.color) : { finish: 'paint', color: '#33423f' });
  b.lathe(shell, [0, y, 0], [[r, 0], [r, 0.012], [r * 0.82, r * 0.42], [r * 0.42, r * 0.72], [r * 0.24, r * 0.82], [r * 0.24, r * 1.1], [0, r * 1.14]], 28); b.lathe(p.paint({ finish: 'paint', color: '#efeadd' }), [0, y, 0], [[r * 0.22, r * 0.78], [r * 0.4, r * 0.7], [r * 0.79, r * 0.41], [r * 0.985, 0.006], [r, 0]], 28);
  b.ellipsoid(p.paint({ finish: 'gloss', color: '#fff0d6' }, 'lens'), [0, y + r * 0.42, 0], [0.05, 0.065, 0.05], { segments: 12 }); b.cylinder(p.paint(BRASS), [0, y + r * 0.5, 0], [0, y + r * 0.8, 0], 0.024, { segments: 10 });
  b.tube(p.paint(IRON), [[0, y + r * 1.1, 0], [0, ceiling, 0]], 0.0055, { segments: 5, caps: false }); b.cylinder(p.paint(IRON), [0, ceiling - 0.03, 0], [0, ceiling, 0], 0.05, { segments: 12 }); p.lamp([0, y - 0.1, 0], 2600);
}
/** A spun steel shade on a cord, enameled in the item's color and white inside, so its light stays neutral. */
function enamelLamp(p: Piece): void {
  const { b, w, item } = p, ceiling = lidOf(p), y = ceiling - (typeof item.drop === 'number' ? item.drop : 1), r = w / 2, k = r / 0.21, skin = p.paint({ finish: 'gloss', color: item.color ?? '#e4e0d6' }), inside = p.paint({ finish: 'gloss', color: '#f3ead8' }, 'shade'), black = p.paint(BLACK);
  const wall = [[0.21, 0.004], [0.207, 0.022], [0.188, 0.062], [0.146, 0.106], [0.092, 0.138], [0.056, 0.158], [0.044, 0.182], [0.042, 0.216]] as const;
  b.lathe(skin, [0, y, 0], [...wall.map(([q, h]): [number, number] => [q * k, h * k]), [0.034 * k, 0.222 * k]], 34, 60); b.lathe(inside, [0, y, 0], [[0, 0.15 * k], ...[...wall.slice(0, 6)].reverse().map(([q, h]): [number, number] => [(q - 0.0025) * k, h * k])], 30, 60);
  b.lathe(p.paint({ finish: 'gloss', color: '#f4f0e6' }), [0, y, 0], [[0.2075 * k, 0.004 * k], [0.2085 * k, 0], [0.212 * k, 0], [0.213 * k, 0.004 * k], [0.21 * k, 0.007 * k]], 34);
  b.lathe(black, [0, y, 0], [[0.036 * k, 0.22 * k], [0.03 * k, 0.236 * k], [0.03 * k, 0.262 * k], [0.012 * k, 0.274 * k], [0.005, 0.29 * k]], 16); b.ellipsoid(p.paint({ finish: 'gloss', color: '#fff0d6' }, 'lens'), [0, y + 0.085 * k, 0], [0.034, 0.042, 0.034], { segments: 14 }); b.cylinder(p.paint(BRASS), [0, y + 0.115 * k, 0], [0, y + 0.15 * k, 0], 0.02, { segments: 10 });
  if (item.pulley === true) {
    // It comes down to the paper: its cord runs over a wheel under the ceiling to a weight of china, which is as heavy as the lamp.
    const wheel = 0.034, up = ceiling - 0.13, low = up - Math.max(0.12, (up - y) * 0.36), far = 2 * wheel, china = p.paint({ finish: 'porcelain', color: '#ece8dd' }), iron = p.paint({ finish: 'gloss', color: '#2b2c2d' });
    b.tube(black, [[0, y + 0.28 * k, 0], ...Array.from({ length: 9 }, (_, i): [number, number, number] => [wheel * (1 - Math.cos(i / 8 * Math.PI)), up + wheel * Math.sin(i / 8 * Math.PI), 0]), [far, low, 0]], 0.0045, { segments: 5, caps: false });
    for (const s of [-1, 1]) { b.cylinder(iron, [wheel, up, s * 0.006], [wheel, up, s * 0.01], wheel + 0.005, { segments: 18, bevel: 0.001 }); b.box(iron, [wheel - 0.008, up - 0.012, s < 0 ? -0.0145 : 0.0115], [wheel + 0.008, ceiling - 0.012, s < 0 ? -0.0115 : 0.0145], { occlude: false, bake: false }); }
    b.cylinder(iron, [wheel, up, -0.0065], [wheel, up, 0.0065], wheel - 0.003, { segments: 16, caps: false }); b.cylinder(p.paint(BRASS), [wheel, up, -0.018], [wheel, up, 0.018], 0.006, { segments: 8 }); b.lathe(iron, [wheel, ceiling, 0], [[0, -0.016], [0.034, -0.015], [0.044, -0.01], [0.044, 0]], 18);
    b.lathe(china, [far, low - 0.135, 0], [[0, 0], [0.018, 0.002], [0.033, 0.018], [0.038, 0.044], [0.031, 0.078], [0.016, 0.106], [0.012, 0.126], [0.005, 0.136]], 18, 60);
  } else { b.tube(black, [[0, y + 0.28 * k, 0], [0, ceiling - 0.02, 0]], 0.0052, { segments: 5, caps: false }); b.lathe(black, [0, ceiling, 0], [[0.008, -0.034], [0.04, -0.028], [0.052, -0.016], [0.052, 0]], 20); }
  p.lamp([0, y + 0.02 * k, 0], 750, 'dome');
}
/** Round spiral duct along `w`, `drop` meters under the ceiling, with hangers and two grilles. */
function duct(p: Piece): void {
  const { b, w, d } = p, ceiling = lidOf(p), r = d / 2, y = ceiling - r - (typeof p.item.drop === 'number' ? p.item.drop : 0.12), skin = p.paint({ finish: 'aluminium', color: p.item.color ?? '#b5b9ba' }), n = Math.max(2, Math.round(w / 1.4));
  b.cylinder(skin, [-w / 2, y, 0], [w / 2, y, 0], r, { segments: 24, bevel: 0.004 }); for (let i = 0; i <= n; i++) { const x = -w / 2 + 0.012 + i * (w - 0.024) / n; b.cylinder(skin, [x - 0.012, y, 0], [x + 0.012, y, 0], r + 0.009, { segments: 24, bevel: 0.003 }); }
  for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; b.tube(p.paint(STEEL), [[x, y + r, 0], [x, ceiling, 0]], 0.004, { segments: 4, caps: false }); b.place([x + w / n * 0.25, y, r * 0.98], 0, () => { b.box(skin, [-0.17, -0.05, -0.02], [0.17, 0.05, 0.012], { ...LOOSE, bevel: 0.003 }); for (let k = 0; k < 4; k++) b.box(p.paint(BLACK), [-0.155, -0.036 + k * 0.021, 0.0115], [0.155, -0.027 + k * 0.021, 0.0135], { ...LOOSE, skip: ['N'] }); }); }
}

/** A long planter box of grasses, herbs and a row of young plants. */
function troughPlanter(p: Piece): void {
  const { b, w, h, d, random } = p, box = p.paint(p.item.color ? painted(p.item.color) : { finish: 'cedar', color: '#a9774a' }), high = Math.min(h, 0.45), leaves = ['#6f9a4f', '#4f7f45', '#8aa86a', '#7c9468'].map((color) => p.paint({ finish: 'leaf', color }, 'thin')); const boards = Math.max(2, Math.round(high / 0.14));
  for (let i = 0; i < boards; i++) for (const s of [-1, 1]) { b.box(box, [-w / 2, i * high / boards + 0.002, s * (d / 2 - 0.012) - 0.012], [w / 2, (i + 1) * high / boards - 0.002, s * (d / 2 - 0.012) + 0.012], EASED); b.box(box, [s * (w / 2 - 0.012) - 0.012, i * high / boards + 0.002, -d / 2 + 0.024], [s * (w / 2 - 0.012) + 0.012, (i + 1) * high / boards - 0.002, d / 2 - 0.024], EASED); }
  b.quad(p.paint({ finish: 'soil' }), [-w / 2 + 0.02, high - 0.05, d / 2 - 0.02], [w - 0.04, 0, 0], [0, 0, -d + 0.04]);
  for (let i = 0, n = Math.round(w * d * 60 * Math.max(0.5, b.quality)); i < n; i++) { const x = vary(random, 0, w / 2 - 0.08), z = vary(random, 0, d / 2 - 0.07), tall = (h - high) * (0.45 + random() * 0.6), blades = 5, brush = pick(random, leaves), turn = random() * TAU; for (let k = 0; k < blades; k++) { const a = turn + k * TAU / blades, lean = tall * (0.25 + random() * 0.35), t = 0.006 + random() * 0.012, c = Math.cos(a), s = Math.sin(a); b.polygon(brush, [[x - s * t, high - 0.05, z + c * t], [x + s * t, high - 0.05, z - c * t], [x + c * lean * 0.45 + s * t, high + tall * 0.6, z + s * lean * 0.45 - c * t], [x + c * lean, high + tall, z + s * lean], [x + c * lean * 0.45 - s * t, high + tall * 0.6, z + s * lean * 0.45 + c * t]], { bake: false }); } }
  b.occluder([-w / 2, 0, -d / 2], [w / 2, high, d / 2]);
}
/** Glasses, a jug and biscuits left on a table for visitors. */
function waterSet(p: Piece): void {
  const { b } = p, glass = p.paint({ finish: 'gloss', color: '#dfe9e8' }, 'glass'), tray = p.paint({ finish: 'oak', color: '#a97f52' }); board(b, tray, [0, 0], 0.4, 0.26, 0.03, 0, 0.012, { corners: 3, bake: false });
  b.lathe(glass, [-0.1, 0.012, 0], [[0, 0], [0.045, 0], [0.05, 0.02], [0.052, 0.12], [0.036, 0.18], [0.042, 0.21]], 16); for (const [x, z] of [[0.04, -0.06], [0.12, -0.03], [0.06, 0.05], [0.14, 0.06]] as const) b.lathe(glass, [x, 0.012, z], [[0, 0.003], [0.028, 0.003], [0.033, 0.09]], 12);
}

export const displays: PieceSet = {
  bouquet: { size: [0.34, 0.45, 0.34], mount: 'top', build: bouquet },
  'flower-stand': { size: [1.5, 1.35, 0.9], solid: () => [], build: flowerStand },
  'flower-buckets': { size: [0.95, 0.85, 0.3], build: flowerBuckets },
  wreath: { size: [0.85, 1.25, 0.16], mount: 'wall', mountY: 1.0, build: wreath },
  'ribbon-rack': { size: [0.8, 0.4, 0.14], mount: 'top', build: ribbonRack },
  plinth: { size: [0.6, 1.5, 0.6], build: plinth },
  'scale-model': { size: [0.95, 0.3, 0.62], mount: 'top', build: scaleModel },
  'drawing-spread': { size: [1.3, 0.05, 0.7], mount: 'top', build: drawingSpread },
  'soil-trays': { size: [1.3, 0.24, 0.55], mount: 'top', build: soilTrays },
  'cash-desk': { size: [1.7, 0.96, 0.62], build: cashDesk },
  'display-table': { size: [1.8, 0.86, 0.85], build: displayTable },
  mural: { size: [5.2, 2.7, 0.06], mount: 'wall', mountY: 0.15, build: mural },
  'track-lights': { size: [2.1, 0.2, 0.1], mount: 'ceiling', build: trackLights },
  'bar-light': { size: [1.5, 0.08, 0.07], mount: 'ceiling', build: barLight },
  'bay-lamp': { size: [0.46, 0.4, 0.46], mount: 'ceiling', build: bayLamp },
  'enamel-lamp': { size: [0.42, 0.75, 0.42], mount: 'ceiling', build: enamelLamp },
  duct: { size: [5, 0.34, 0.34], mount: 'ceiling', build: duct },
  'trough-planter': { size: [2.0, 0.9, 0.42], build: troughPlanter },
  'water-set': { size: [0.4, 0.22, 0.26], mount: 'top', build: waterSet },
};
