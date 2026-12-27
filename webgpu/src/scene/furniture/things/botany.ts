import { add, scale, type Vec3 } from '../../geometry/MeshBuilder';
import type { Brush } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { blade, frond, GOLDEN, SHAPES, stalk, thinLeaf } from '../parts/d/plants';
import { between } from '../parts/d/shapes';
import { bit, board, BRASS, cell, cloth, cord, enamel, front, hoop, IRON, LOOSE, many, num, oneOf, paint, paper, screw, spreadOut, STEEL, str, TAU, texts, wheel, wood, words } from './make';

/** What grows beside a path and ends up in a jar: how it stands, and the color of its flowers. */
const FOUND = [['umbel', '#eef0e2'], ['spike', '#a4569b'], ['grass', '#b9a46a'], ['disc', '#e7c33c'], ['fern', '#5d8a3f'], ['thistle', '#8d5fa8'], ['disc', '#f3f1e6'], ['spike', '#5d74b8'], ['leafy', '#6c8f3e'], ['umbel', '#e9d9e2']] as const;
interface Greens { leaf: readonly Brush[]; stem: Brush }

/** One stalk with what it carries, `long` metres from its foot in the water. */
function found(p: Piece, at: Vec3, i: number, long: number, { leaf, stem }: Greens): void {
  const { b } = p, [form, color] = FOUND[i % FOUND.length]!, heading = i * GOLDEN, tilt = between(p, 0.04, 0.2), green = leaf[i % leaf.length]!, bloom = p.paint({ finish: 'leaf', color }, 'thin');
  if (form === 'fern') { for (let k = 0; k < 3; k++) frond(b, leaf, stem, { at, heading: heading + k * 2.1, tilt: 0.12 + k * 0.12, length: long * (1 - k * 0.14), droop: 0.5, leaflet: 0.045, width: 0.014, pairs: 8, bare: 0.4, radius: 0.0016 }); return; }
  if (form === 'grass') { for (let k = 0; k < 5; k++) { const on = { at, heading: heading + k * 1.3, tilt: 0.06 + k * 0.07, length: long * (1 - k * 0.1), droop: 0.35 + k * 0.1 }; if (k < 3) blade(b, green, { ...on, width: 0.008, shape: SHAPES.strap, columns: 1, rows: 4 }); else { const top = stalk(b, stem, on, 0.0012, 0.7, 3, 4).at(-1)!; blade(b, bloom, { at: add(top, [0, -0.05, 0]), heading: on.heading, tilt: 0.3, length: 0.09, droop: 0.3, width: 0.016, shape: SHAPES.lance, columns: 1, rows: 3 }); } } return; }
  const points = stalk(b, stem, { at, heading, tilt, length: long, droop: 0.08 }, 0.0024, 0.6, 3, 4), top = points.at(-1)!, up = (t: number): Vec3 => { const f = t * (points.length - 1), k = Math.min(points.length - 2, Math.floor(f)), a = points[k]!, q = points[k + 1]!; return add(scale(a, 1 - f + k), scale(q, f - k)); };
  for (let k = 0; k < (form === 'leafy' ? 11 : 6); k++) blade(b, leaf[(i + k) % leaf.length]!, { at: up(form === 'leafy' ? 0.35 + k * 0.053 : 0.38 + k * 0.1), heading: heading + k * 2.5, tilt: 0.75, length: long * (form === 'leafy' ? 0.27 : 0.24), droop: 0.5, fold: 0.2, width: long * 0.12, shape: SHAPES.lance, columns: 2, rows: 3 });
  if (form === 'umbel') for (let k = 0; k < 9; k++) { const a = k * GOLDEN, r = 0.052 * Math.sqrt(k / 8), q: Vec3 = [top[0] + Math.cos(a) * r, top[1] + 0.03 - r * 0.25, top[2] + Math.sin(a) * r]; if (k % 2) b.tube(stem, [top, q], 0.0007, { segments: 3, caps: false }); b.ellipsoid(bloom, q, [0.0165, 0.008, 0.0165], { segments: 6 }); }
  if (form === 'spike') for (let k = 0; k < 14; k++) { const a = k * GOLDEN, q = up(0.66 + k * 0.024); blade(b, bloom, { at: q, heading: a, tilt: 0.9, length: 0.034 - k * 0.0014, droop: 0.4, width: 0.019, shape: SHAPES.lance, columns: 1, rows: 2 }); }
  if (form === 'disc') { for (let k = 0; k < 9; k++) blade(b, bloom, { at: top, heading: k / 9 * TAU, tilt: 1.25, length: 0.038, droop: 0.25, width: 0.017, shape: SHAPES.lance, columns: 1, rows: 2 }); b.ellipsoid(p.paint({ finish: 'wool', color: '#c79a2c' }), top, [0.011, 0.007, 0.011], { segments: 7 }); }
  if (form === 'thistle') { b.ellipsoid(green, top, [0.014, 0.017, 0.014], { segments: 8 }); for (let k = 0; k < 10; k++) blade(b, bloom, { at: add(top, [0, 0.01, 0]), heading: k * GOLDEN, tilt: 0.2 + 0.05 * k, length: 0.026, width: 0.006, shape: SHAPES.strap, columns: 1, rows: 1 }); }
}

/** Jam jars on a bench of three steps, each with a stalk somebody has found, a strip of plaster with its number, and at the back a clay pot where something was planted that nobody had asked about. */
function jarBench(p: Piece): void {
  const { b, w, h, d } = p, count = Math.round(num(p.item.n, 44)), pine = p.own('paintedWood', '#e9e6da'), steps = 3, deep = d / steps, rise = (h - 0.5) / steps, top = (k: number): number => 0.18 + rise * (k + 1) * 0.92;
  for (let k = 0; k < steps; k++) { const z = d / 2 - deep * (k + 1), y = top(k); board(p, pine, [-w / 2, y - 0.028, z + 0.004], [w / 2, y, z + deep - 0.004], 0.004); for (const x of [-1, 0, 1]) board(p, pine, [x * (w / 2 - 0.06) - 0.025, 0, z + 0.02], [x * (w / 2 - 0.06) + 0.025, y - 0.028, z + 0.065], 0.003, true); }
  for (const x of [-1, 0, 1]) board(p, pine, [x * (w / 2 - 0.06) - 0.0135, 0.1, -d / 2 + 0.066], [x * (w / 2 - 0.06) + 0.0135, 0.15, d / 2 - 0.05], 0.003);
  const glass = p.paint({ finish: 'gloss', color: '#dcebe6' }, 'glass'), water = p.paint({ finish: 'gloss', color: '#b4cdc4' }, 'glass'), greens: Greens = { leaf: ['#5f8a3e', '#7a9b4a', '#4d7638'].map((c) => thinLeaf(p, c)), stem: p.paint({ finish: 'leaf', color: '#71873f' }) };
  const rows = [Math.ceil(count / 3), Math.ceil((count - Math.ceil(count / 3)) / 2)], per = [rows[0]!, rows[1]!, count - rows[0]! - rows[1]!], columns = Math.max(...per), labels = words(p, 'ink', Array.from({ length: columns * 3 }, (_, i) => String(i + 1)), ['#f4efe2', '#2c3550'], 1.4, { columns });
  let i = 0;
  per.forEach((n, k) => { for (let j = 0; j < n; j++, i++) {
    const r = between(p, 0.031, 0.038), tall = between(p, 0.095, 0.125), at: Vec3 = [-w / 2 + (j + 0.5) * w / n + between(p, -0.012, 0.012), top(k), d / 2 - deep * (k + 0.5) + between(p, -0.03, 0.03)], [x, y, z] = at;
    if (k === steps - 1 && j === Math.round(n * 0.4)) {
      b.lathe(p.paint({ finish: 'terracotta', color: '#b8694a' }), at, [[0.045, 0], [0.058, 0.09], [0.064, 0.09], [0.066, 0.115], [0.056, 0.115], [0.054, 0.1], [0, 0.1]], 14, 40);
      for (let q = 0; q < 56; q++) { const a = q * GOLDEN, up = 0.1 + 0.16 * (q / 55), s = Math.sin(Math.PI * (0.25 + 0.68 * q / 55)); blade(b, greens.leaf[q % 2]!, { at: [x + Math.cos(a) * 0.05 * s, y + up, z + Math.sin(a) * 0.05 * s], heading: -a, tilt: 1.15 - 0.6 * q / 55, length: 0.052, droop: 0.7, width: 0.034, shape: SHAPES.oval, columns: 2, rows: 2 }); }
      for (let q = 0; q < 4; q++) b.tube(greens.stem, [[x + (q - 1.5) * 0.012, y + 0.095, z], [x + (q - 1.5) * 0.02, y + 0.24, z + (q % 2) * 0.012]], 0.0022, { segments: 4 });
      front(b, labels, [x, y + 0.055, z + 0.0565], 0.036, 0.026, cell(18, columns, 3)); continue;
    }
    b.lathe(glass, at, [[r * 0.9, 0.002], [r, 0.01], [r, tall - 0.02], [r * 0.86, tall - 0.012], [r * 0.88, tall]], 9, 50); b.lathe(water, at, [[r * 0.94, tall * 0.62], [0, tall * 0.62]], 9);
    const long = between(p, 0.22, k === 0 ? 0.3 : 0.38); found(p, [x, y + 0.012, z], i * 7 + k, long, greens); if (i % 3) found(p, [x + 0.008, y + 0.012, z - 0.006], i * 7 + k, long * 0.76, greens);
    front(b, labels, [x, y + tall * 0.42, z + r + 0.0012], 0.034, 0.025, cell(i, columns, 3));
  } });
}

/** A round white table on a potter's wheel, the marks of a clock round its edge, a clamp in the middle with a stalk in it, and the sheet on which it is drawn. */
function turningTable(p: Piece): void {
  const { b, w, d } = p, r = Math.min(w, d) / 2, y = num(p.item.top, 0.76), white = p.paint(p.own('paintedWood', '#f2f0e8')), dark = paint('#3a4038');
  b.lathe(p.paint({ finish: 'stucco', color: '#a9a598' }), [0, 0.07, 0], [[0.05, 0], [0.3, 0], [0.31, 0.012], [0.31, 0.052], [0.3, 0.062], [0.05, 0.062]], 28, 40); b.cylinder(p.paint(IRON), [0, 0.02, 0], [0, y - 0.04, 0], 0.022, { segments: 12 });
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.4, q = (s: number, v: number): Vec3 => [Math.cos(a) * s, v, Math.sin(a) * s]; b.tube(p.paint(wood('#a98456')), [q(0.42, 0), q(0.36, y * 0.5), q(0.1, y - 0.075)], 0.022, { segments: 8, smooth: 3 }); }
  b.cylinder(p.paint(wood('#a98456')), [0, y - 0.075, 0], [0, y - 0.03, 0], 0.13, { segments: 20 }); b.lathe(white, [0, y - 0.03, 0], [[0.05, 0], [r - 0.012, 0], [r - 0.004, 0.008], [r - 0.004, 0.024], [r - 0.01, 0.03], [0, 0.03]], 40, 40);
  for (let k = 0; k < 48; k++) { const hour = k % 4 === 0; b.place([0, y, 0], k * 7.5, () => { bit(p, dark, [-0.002, 0, r - (hour ? 0.075 : 0.045)], [0.002, 0.0012, r - 0.018], 0); }); }
  b.cylinder(p.paint(STEEL), [0, y, 0], [0, y + 0.012, 0], 0.045, { segments: 18 }); b.cylinder(p.paint(STEEL), [0, y + 0.012, 0], [0, y + 0.15, 0], 0.005, { segments: 8 }); board(p, BRASS, [-0.014, y + 0.14, -0.011], [0.014, y + 0.165, 0.011], 0.002);
  const greens: Greens = { leaf: ['#5f8a3e', '#7a9b4a'].map((c) => thinLeaf(p, c)), stem: p.paint({ finish: 'leaf', color: '#71873f' }) }; found(p, [0, y + 0.15, 0], 5, 0.34, greens);
  // The sheet lies toward whoever draws; beside it a pan of colors, and two brushes.
  b.box(p.paint(paper('#f6f2e6')), [-0.2, y, r * 0.3], [0.14, y + 0.0016, r * 0.3 + 0.24], LOOSE); const line = p.paint({ finish: 'paper', color: '#6f8a55' }); b.tube(line, [[-0.03, y + 0.002, r * 0.3 + 0.21], [-0.02, y + 0.002, r * 0.3 + 0.12], [-0.035, y + 0.002, r * 0.3 + 0.04]], 0.0011, { segments: 3 });
  for (let k = 0; k < 4; k++) blade(b, greens.leaf[k % 2]!, { at: [-0.026, y + 0.003, r * 0.3 + 0.17 - k * 0.03], heading: k % 2 ? 0.4 : 2.7, tilt: 1.5, length: 0.05, width: 0.016, shape: SHAPES.lance, columns: 1, rows: 2 });
  board(p, enamel('#23272a'), [0.2, y, r * 0.3 + 0.02], [0.3, y + 0.012, r * 0.3 + 0.17], 0.002); for (let k = 0; k < 8; k++) bit(p, enamel(['#3f6b35', '#7b9a3c', '#c9b04a', '#a34a3a', '#6a4d86', '#3c5f8f', '#efeadc', '#5b4632'][k]!), [0.21 + (k % 2) * 0.042, y + 0.012, r * 0.3 + 0.03 + (k >> 1) * 0.033], [0.246 + (k % 2) * 0.042, y + 0.0145, r * 0.3 + 0.057 + (k >> 1) * 0.033]);
  for (const s of [0, 1]) cord(p, [[0.16 + s * 0.012, y + 0.004, r * 0.3], [0.17 + s * 0.012, y + 0.004, r * 0.3 + 0.19]], 0.003, wood('#7b3d2a'), 0);
}

/** An iron copying press on an oak stand: a wheel turns the screw, and under the plate lies blotting paper with stalks and lace looking out. */
function copyingPress(p: Piece): void {
  const { b, w, h, d } = p, stand = h - 0.5, oak = p.own('oak', '#8a6a48'), hw = w / 2, hd = d / 2, iron = p.paint(IRON);
  board(p, oak, [-hw, stand - 0.03, -hd], [hw, stand, hd], 0.005); for (const x of [-1, 1]) for (const z of [-1, 1]) board(p, oak, [x * (hw - 0.04) - 0.025, 0, z * (hd - 0.04) - 0.025], [x * (hw - 0.04) + 0.025, stand - 0.03, z * (hd - 0.04) + 0.025], 0.004, true);
  board(p, oak, [-hw + 0.03, stand * 0.32, -hd + 0.03], [hw - 0.03, stand * 0.32 + 0.02, hd - 0.03], 0.003); board(p, oak, [-hw + 0.065, stand - 0.13, hd - 0.05], [hw - 0.065, stand - 0.034, hd - 0.03], 0.003);
  for (const x of [-0.5, 0.5]) screw(p, [x * w * 0.4, stand - 0.08, hd - 0.03], 0.011); for (let k = 0; k < 5; k++) board(p, paper(k % 2 ? '#dfd8c4' : '#ece5d2'), [-hw * 0.62, stand * 0.32 + 0.02 + k * 0.022, -hd * 0.6], [hw * 0.62, stand * 0.32 + 0.041 + k * 0.022, hd * 0.6], 0.001);
  const base = stand + 0.045, plate = base + 0.095, cross = stand + 0.36, a = w * 0.42, z = d * 0.4;
  b.box(iron, [-a, stand + 0.012, -z], [a, base, z], { bevel: 0.008 }); for (const x of [-1, 1]) { for (const s of [-1, 1]) b.cylinder(iron, [x * a * 0.8, stand, s * z * 0.8], [x * a * 0.8, stand + 0.014, s * z * 0.8], 0.022, { segments: 10 }); b.tube(iron, [[x * a * 0.86, base - 0.01, 0], [x * a * 0.98, base + 0.13, 0], [x * a * 0.8, cross - 0.05, 0], [x * 0.03, cross, 0]], 0.019, { segments: 8, smooth: 4 }); }
  b.cylinder(iron, [0, cross - 0.035, 0], [0, cross + 0.03, 0], 0.036, { segments: 14 }); b.cylinder(p.paint(STEEL), [0, plate + 0.02, 0], [0, h - 0.05, 0], 0.014, { segments: 10 }); b.box(iron, [-a * 0.8, plate, -z * 0.86], [a * 0.8, plate + 0.022, z * 0.86], { bevel: 0.006 }); b.cylinder(iron, [0, plate + 0.022, 0], [0, plate + 0.05, 0], 0.035, { segments: 12 });
  b.place([0, h - 0.045, 0], 20, () => { wheel(p, w * 0.36, { rim: 0.024, spokes: 4, surface: IRON }); });
  for (let k = 0; k < 7; k++) { const t = (plate - base) / 7, off = between(p, -0.008, 0.008); board(p, paper(k % 2 ? '#e6dcc2' : '#f1ead9'), [-a * 0.76 + off, base + k * t, -z * 0.8 - off], [a * 0.76 + off, base + (k + 0.86) * t, z * 0.8 - off], 0.001); }
  const leaf = thinLeaf(p, '#7f8b4a'), lace = p.paint(cloth('#f4efe2'), 'thin'); for (let k = 0; k < 5; k++) blade(b, leaf, { at: [-a * 0.6 + k * a * 0.22, base + 0.028 + (k % 3) * 0.014, z * 0.76], heading: Math.PI / 2 * -1 + (k - 2) * 0.2, tilt: 1.52, length: 0.05, width: 0.012, shape: SHAPES.lance, columns: 1, rows: 2 });
  b.grid(lace, 6, 2, (u, v) => [a * 0.3 + u * a * 0.4, base + 0.0545 - v * v * 0.028, z * 0.78 + v * 0.035], { shade: () => 0.95 });
}

/** A flat zinc tray as long as a door on two trestles, water in it a hand deep, and in the water a length of silk on a net. */
function washTray(p: Piece): void {
  const { b, w, h, d } = p, hw = w / 2, hd = d / 2, low = h - 0.12, zinc = p.paint({ finish: 'zinc', color: '#b4babb' }), pine = wood('#b9955f', 'pine'), t = 0.006;
  for (const x of [-1, 1]) b.place([x * (hw - 0.34), 0, 0], 90, () => { for (const s of [-1, 1]) for (const e of [-1, 1]) b.tube(p.paint(pine), [[s * (hd - 0.06), 0.012, e * 0.19], [s * (hd - 0.09), low - 0.05, e * 0.03]], 0.021, { segments: 4 }); board(p, pine, [-hd + 0.03, low - 0.07, -0.035], [hd - 0.03, low, 0.035], 0.004); board(p, pine, [-hd + 0.075, 0.22, -0.16], [hd - 0.075, 0.24, 0.16], 0.003); });
  b.box(zinc, [-hw, low, -hd], [hw, low + t, hd]); for (const s of [-1, 1]) { b.box(zinc, [-hw, low, s * (hd - t / 2) - t / 2], [hw, h - 0.006, s * (hd - t / 2) + t / 2]); b.box(zinc, [s * (hw - t / 2) - t / 2, low, -hd + t], [s * (hw - t / 2) + t / 2, h - 0.006, hd - t]); }
  b.tube(zinc, [[-hw + 0.008, h - 0.008, -hd + 0.008], [hw - 0.008, h - 0.008, -hd + 0.008], [hw - 0.008, h - 0.008, hd - 0.008], [-hw + 0.008, h - 0.008, hd - 0.008]], 0.008, { segments: 6, closed: true });
  const silk = p.paint(p.own('velvet', '#3f6f9f')), gold = p.paint({ finish: 'velvet', color: '#c49a45' }), wave = (u: number, v: number): number => low + 0.026 + 0.012 * Math.sin(u * 21 + Math.sin(v * 7)) * Math.sin(v * Math.PI) + 0.004 * Math.sin(u * 60 + v * 9);
  b.grid(silk, 44, 12, (u, v) => [-hw + 0.16 + u * (w - 0.5), wave(u, v), hd - 0.13 - v * (d - 0.26)]); b.grid(gold, 44, 1, (u, v) => [-hw + 0.16 + u * (w - 0.5), wave(u, v * 0.06) + 0.0025, hd - 0.125 - v * 0.05]);
  b.quad(p.paint({ finish: 'gloss', color: '#cfe0e2' }, 'glass'), [-hw + t, low + 0.062, hd - t], [w - 2 * t, 0, 0], [0, 0, -d + 2 * t], LOOSE);
  b.cylinder(p.paint(BRASS), [hw - 0.11, low - 0.06, 0], [hw - 0.11, low + 0.012, 0], 0.024, { segments: 12 }); cord(p, [[hw - 0.11, low - 0.05, 0], [hw - 0.1, low - 0.3, 0.02], [hw - 0.16, 0.05, 0.05]], 0.014, { finish: 'rubber' });
  // Two enamel pails on the shelf of the left trestle.
  for (const s of [-1, 1]) b.lathe(p.paint(enamel('#e9e6da')), [0.34 - hw, 0.24, s * 0.12], [[0.07, 0], [0.09, 0.16], [0.094, 0.165], [0.084, 0.165], [0.066, 0.012], [0, 0.012]], 14, 50);
}

/** An index card on a pin, brown at its edges, in a small upright hand. */
function pinnedCard(p: Piece): void {
  const { b, w, h } = p, y = h / 2; bit(p, paper('#cdb68a'), [-w / 2, 0, -0.004], [w / 2, h, -0.0022], 0); front(b, words(p, 'ink+left+aged', texts(p.item.text, ['Lady’s tresses, 14', 'by the water, usual place', 'E. L., September 1978']).join('\n'), [str(p.item.color, '#ecdfbf'), '#3a3226'], (w - 0.004) / (h - 0.004)), [0, y, -0.0016], w - 0.004, h - 0.004);
  b.cylinder(p.paint(BRASS), [0, h - 0.012, -0.002], [0, h - 0.012, 0.005], 0.0035, { segments: 8 });
}

/** A stake with a slip of paper in a clear bag nailed to it. */
function slipOnStake(p: Piece): void {
  const { b, w, h } = p, tall = w * 0.72; board(p, wood('#9a7d55', 'pine'), [-0.021, -0.02, -0.03], [0.021, h, 0.012], 0.004, true);
  bit(p, paper('#f3efe2'), [-w * 0.42, h - 0.06 - tall, 0.0125], [w * 0.42, h - 0.06, 0.0135], 0); front(b, words(p, 'ink', texts(p.item.text, ['It is a mushroom.', 'M. T.']).join('\n'), ['#f3efe2', '#2f3b52'], w * 0.8 / (tall - 0.01)), [0, h - 0.06 - tall / 2, 0.0142], w * 0.8, tall - 0.01);
  b.quad(p.paint({ finish: 'gloss', color: '#e6efee' }, 'glass'), [-w / 2, h - 0.085 - tall, 0.018], [w, 0, 0], [0, tall + 0.05, 0], LOOSE); screw(p, [0, h - 0.04, 0.018], 0.006, STEEL);
}

/** A ribbon that says that nobody sits here just now, as in a museum. `look`: `back`, from the posts of a chair forward over its seat (`y` a little over the seat, which the planner finds), or `arms`, from arm to arm, `w` apart. */
function seatRibbon(p: Piece): void {
  const { b, w, h, d } = p, silk = p.paint(cloth(str(p.item.color, '#b02a2f'), 'velvet')), arms = oneOf(p, 'look', ['back', 'arms']) === 'arms', wide = 0.028, e = w / 2 - 0.012;
  const run = (t: number): Vec3 => arms ? [-e + 2 * e * t, h - 0.05 - 0.09 * 4 * t * (1 - t), 0] : ((a): Vec3 => [-Math.cos(a) * e * (0.94 + 0.06 * Math.abs(Math.cos(a))), 0.03 + (h - 0.07) * Math.pow(1 - Math.sin(a), 1.6), -d / 2 - 0.05 + (d + 0.03) * Math.pow(Math.sin(a), 0.8)])(t * Math.PI);
  spreadOut(b, silk, 26, 1, (u, v) => { const [x, y, z] = run(u); return [x, y + (v - 0.5) * wide, z + (v - 0.5) * 0.008]; });
  for (const s of [0, 1]) {
    const [x, y, z] = run(s), out = s ? 1 : -1;
    for (const k of [-1, 1]) { b.tube(silk, many(9, (i): Vec3 => { const a = i / 8 * TAU; return [x + k * 0.021 * (1 - Math.cos(a)), y + 0.011 * Math.sin(a) + 0.004, z + 0.006]; }), 0.0042, { segments: 5 }); spreadOut(b, silk, 4, 1, (u, v) => [x + k * (0.008 + u * 0.016) + out * u * 0.004 + (v - 0.5) * 0.013, y - u * 0.085, z + 0.007 + 0.006 * Math.sin(u * 4 + k)]); }
    b.box(silk, [x - 0.007, y - 0.007, z], [x + 0.007, y + 0.009, z + 0.013], { ...LOOSE, bevel: 0.004 });
  }
}
/** A rail of boat cleats, a line made fast on each and led straight up, for something heavy that is let down and drawn up again. `h` is how far up the lines are seen, `n` how many. */
function cleatRail(p: Piece): void {
  const { b, w, h } = p, n = Math.round(num(p.item.n, 8)), iron = p.paint(BRASS), line = p.paint(cloth('#ded5bd', 'canvas')), old = p.paint(cloth('#b9a988', 'canvas')), at = 0.2; board(p, wood(str(p.item.wood, '#8a6a48')), [-w / 2, at - 0.055, -0.045], [w / 2, at + 0.055, -0.021], 0.005); for (const s of [-1, 1]) screw(p, [s * (w / 2 - 0.03), at, -0.02], 0.006);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * (w - 0.06), rest = i % 3 === 1 ? old : line, z = 0.008;
    b.tube(iron, [[x, at - 0.052, z + 0.007], [x, at - 0.02, z], [x, at + 0.02, z], [x, at + 0.052, z + 0.007]], 0.0068, { segments: 7, smooth: 2, taper: (t) => 0.7 + 0.6 * Math.sin(t * Math.PI) }); for (const s of [-1, 1]) b.box(iron, [x - 0.0055, at + s * 0.013 - 0.006, -0.022], [x + 0.0055, at + s * 0.013 + 0.006, z], { ...LOOSE, bevel: 0.002 });
    b.tube(rest, many(41, (k): Vec3 => { const a = k / 40 * TAU * 2; return [x + 0.0135 * Math.sin(2 * a), at + 0.034 * Math.sin(a), z + 0.009 + k * 0.0001]; }), 0.0042, { segments: 5 }); b.tube(rest, [[x, at + 0.012, z + 0.001], [x, h * 0.6, z - 0.006], [x, h, z - 0.01]], 0.0042, { segments: 5 });
    // What is left over hangs from the cleat in a hank, no two of one length.
    const long = 0.075 + p.random() * 0.035; b.tube(rest, many(25, (k): Vec3 => { const a = k / 24 * TAU * 2; return [x + Math.sin(a) * (0.017 + k * 0.0003), at - 0.02 - long * (1 - Math.cos(a)) * 0.78, z + 0.007 + k * 0.0007 - 0.004 * Math.cos(a)]; }), 0.0042, { segments: 5 });
  }
}
/** Reeds cut for drawing and stood in water, bound once with string: half of them bulrushes. `n` stalks. */
function reedBundle(p: Piece): void {
  const { b, w, h } = p, green = p.paint(cloth('#74873f', 'linen')), pale = p.paint(cloth('#9aa35c', 'linen')), brown = p.paint(cloth('#54361f', 'velvet')), plume = p.paint(cloth('#a08a63', 'wool')), n = Math.round(num(p.item.n, 15)), foot = w * 0.16;
  for (let i = 0; i < n; i++) {
    const a = i * GOLDEN, r = Math.sqrt((i + 0.5) / n), tall = h * between(p, 0.72, 0.97), [s, c] = [Math.sin(a), Math.cos(a)], top: Vec3 = [s * r * w * 0.42, tall, c * r * w * 0.42], low: Vec3 = [s * r * foot * 1.3, 0.004, c * r * foot * 1.3], mid: Vec3 = [s * r * foot * 0.75, h * 0.36, c * r * foot * 0.75];
    b.tube(i % 2 ? green : pale, [low, mid, top], 0.0042, { segments: 4, smooth: 3 });
    const up = (t: number): Vec3 => [top[0] - (top[0] - mid[0]) * t, tall - (tall - mid[1]) * t, top[2] - (top[2] - mid[2]) * t], from = up(0.24), to = up(0.05);
    if (i % 2) b.tube(brown, [from, to], 0.0115, { segments: 8, smooth: 2, taper: (t) => Math.min(1, 0.55 + 4 * t * (1 - t)) }); else b.tube(plume, [up(0.22), up(0.11), [top[0] + s * 0.02, tall + h * 0.02, top[2] + c * 0.02]], 0.019, { segments: 6, smooth: 2, taper: (t) => Math.max(0.06, 1 - t) * (0.4 + t * 1.4) });
    for (let k = 0; k < 2; k++) { const side = a + (k ? 1.7 : -1.4), reach = h * between(p, 0.15, 0.25), lift = h * between(p, 0.5, 0.78), [ls, lc] = [Math.sin(side), Math.cos(side)]; spreadOut(b, k ? green : pale, 5, 1, (u, v) => { const g = u * u, x = mid[0] + ls * reach * g, z = mid[2] + lc * reach * g, y = mid[1] * 0.8 + (lift - mid[1] * 0.8) * (u * 1.25 - g * 0.3), t = (v - 0.5) * 0.016 * (1 - u * 0.92); return [x + lc * t, y, z - ls * t]; }); }
  }
  hoop(b, p.paint(cloth('#c9b48a', 'canvas')), [0, h * 0.36, 0], foot * 0.92, 0.004, 1, 14, 5);
}

export const kinds = { 'jar-bench': jarBench, 'turning-table': turningTable, 'copying-press': copyingPress, 'wash-tray': washTray, 'pinned-card': pinnedCard, 'slip-on-stake': slipOnStake, 'seat-ribbon': seatRibbon, 'cleat-rail': cleatRail, 'reed-bundle': reedBundle };
