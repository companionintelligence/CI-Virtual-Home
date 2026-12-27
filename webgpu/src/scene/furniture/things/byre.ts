import type { Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { blade, greens, SHAPES } from '../parts/d/plants';
import { between, loft } from '../parts/d/shapes';
import { bit, blend, board, cell, cloth, cord, front, hoop, IRON, letters, many, num, paint, paper, screw, spreadOut, str, TAU, texts, words } from './make';

// Small things of a gardener and an inspector in an old cow house: what keeps pollen out of his files, what he puts down on other people's floors, and what they kept.

/** An iron boot brush screwed to the floor, its bristles worn on one side, and beside it a line of white paint across the way, as long as the piece is wide. */
function bootBrush(p: Piece): void {
  const { b, w, h, d } = p, long = p.item.line === false ? w - 0.02 : Math.min(0.3, w * 0.4), x0 = -w / 2 + long / 2 + 0.01, iron = p.paint(IRON), z = -d / 2 + 0.075;
  if (p.item.line !== false) bit(p, { finish: 'paint', color: '#f2efe4' }, [-w / 2, 0, d / 2 - 0.06], [w / 2, 0.0025, d / 2 - 0.002], 0.0005);
  b.place([x0, 0, z], 0, () => {
    b.box(iron, [-long / 2, 0, -0.06], [long / 2, 0.006, 0.06], { bevel: 0.002 }); for (const s of [-1, 1]) for (const k of [-1, 1]) screw(p, [s * (long / 2 - 0.018), 0.006, k * 0.045], 0.006, IRON);
    // Bristles stand up from a block and in from both cheeks; the side he comes from is worn.
    b.box(p.paint({ finish: 'oak', color: '#6d4a2c' }), [-long / 2 + 0.02, 0.006, -0.032], [long / 2 - 0.02, 0.026, 0.032], { bevel: 0.003 });
    for (const s of [-1, 1]) { cord(p, [[-long / 2 + 0.012, 0.004, s * 0.055], [-long / 2 + 0.012, h * 0.9, s * 0.058], [long / 2 - 0.012, h * 0.9, s * 0.058], [long / 2 - 0.012, 0.004, s * 0.055]], 0.005, IRON, 1); b.box(p.paint({ finish: 'oak', color: '#6d4a2c' }), [-long / 2 + 0.02, h * 0.42, s * 0.05 - 0.008], [long / 2 - 0.02, h * 0.86, s * 0.05 + 0.008], { bevel: 0.002 }); }
    const hair = ['#3a2f26', '#57432f'].map((c) => p.paint({ finish: 'canvas', color: c })), n = b.quality > 0.7 ? 11 : 7;
    for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * (long - 0.05) - (long - 0.05) / 2; for (const k of [-0.02, 0, 0.02]) b.cylinder(hair[(i + (k > 0 ? 1 : 0)) % 2]!, [x, 0.024, k], [x + between(p, -0.004, 0.006), h * (0.42 - 0.12 * i / n), k + between(p, -0.004, 0.004)], 0.008, { top: 0.011, segments: 5, bevel: 0 }); for (const s of [-1, 1]) b.cylinder(hair[i % 2]!, [x, h * 0.64, s * 0.042], [x, h * 0.62, s * 0.018], 0.009, { top: 0.011, segments: 5, bevel: 0 }); }
  });
}

/** A green glass marble with a chip in it. */
function glassMarble(p: Piece): void {
  const { b, w } = p, r = w / 2, color = str(p.item.color, '#2f7d4a');
  b.ellipsoid(p.paint({ finish: 'gloss', color }), [0, r, 0], [r, r, r], { segments: b.segments(22, 14) });
  b.ellipsoid(p.paint({ finish: 'gloss', color: blend(color, '#e8f5dc', 0.7) }), [r * 0.5, r * 1.52, r * 0.42], [r * 0.3, r * 0.22, r * 0.3], { segments: 8 });
}

/** A green vanilla pod on its stalk with a luggage label on red string, written in pencil. */
function podLabel(p: Piece): void {
  const { b, w, h, d } = p, pod = p.paint({ finish: 'leaf', color: '#5f8a3c' }), says = texts(p.item.text, ['31', 'D. Frith', 'twenty', 'past seven']), leaf = greens(p, '#4d7a35', 2), x = -w * 0.18, tall = Math.min(0.17, h * 0.55), wide = tall * 0.52;
  b.tube(pod, [[x + 0.012, h - 0.005, 0], [x, h - 0.03, 0.004], [x - 0.008, h * 0.6, 0.006], [x + 0.004, h * 0.32, 0.002]], 0.0058, { segments: 7, smooth: 3 });
  blade(b, leaf[0]!, { at: [x + 0.01, h - 0.02, 0], heading: 2.2, tilt: 0.9, length: Math.min(0.12, w * 0.55), width: 0.035, shape: SHAPES.oval, columns: 2, rows: 3, depth: 0.8 });
  const at: Vec3 = [w * 0.12, tall + 0.012, d / 2 - 0.012]; cord(p, [[x - 0.004, h * 0.7, 0.01], [x + 0.02, h * 0.62, 0.018], [at[0] - 0.004, at[1] + 0.02, at[2] - 0.004], [at[0], at[1] - 0.012, at[2]]], 0.0011, cloth('#b8332c'), 3); hoop(b, p.paint(cloth('#b8332c')), [x, h * 0.71, 0.005], 0.0075, 0.0012, 1, 10, 4);
  b.place([at[0], 0.008, at[2] - 0.002], 0, () => { b.box(p.paint(paper('#dcbd8f')), [-wide / 2, 0, -0.0012], [wide / 2, tall, 0.0002], { bevel: 0.0004 }); const face = words(p, 'pencil', says.join('\n'), ['#dcbd8f', '#4a4540'], wide / (tall * 0.74)); front(b, face, [0, tall * 0.4, 0.0008], wide - 0.008, tall * 0.72); hoop(b, p.paint(paper('#b98f5c')), [0, tall - 0.013, 0.0012], 0.0045, 0.0014, 2, 12, 4); }, { roll: 4 });
}

/** A paper sack of pine bark, open at the top, with a hollow in it the size of somebody who has had to sit down. */
function barkSack(p: Piece): void {
  const { b, w, h, d } = p, sack = p.paint({ finish: 'canvas', color: str(p.item.color, '#c9b184') }), n = b.segments(30, 20), lump = p.random() * 6;
  const ring = (k: number, y: number, crumple: number): Vec3[] => many(n, (i): Vec3 => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), box = Math.pow(Math.pow(Math.abs(c), 3) + Math.pow(Math.abs(s), 3), -1 / 3), q = k * (1 + crumple * Math.sin(a * 5 + lump) + crumple * 0.6 * Math.sin(a * 9 + lump * 2)); return [c * box * w * 0.47 * q, y + crumple * h * 0.35 * Math.sin(a * 3 + lump), -s * box * d * 0.47 * q]; });
  loft(b, sack, [ring(0.88, 0, 0), ring(0.98, h * 0.05, 0.005), ring(1.02, h * 0.3, 0.012), ring(0.99, h * 0.6, 0.02), ring(0.94, h * 0.84, 0.03), ring(0.9, h * 0.93, 0.03), ring(0.84, h * 0.9, 0.03), ring(0.82, h * 0.74, 0.02)], { start: true, crease: 70 });
  b.grid(p.paint({ finish: 'soil', color: '#5d3d28' }), 12, 6, (u, v): Vec3 => { const a = u * TAU, r = v * 0.86, c = Math.cos(a), s = Math.sin(a), box = 1 + (Math.pow(Math.pow(Math.abs(c), 3) + Math.pow(Math.abs(s), 3), -1 / 3) - 1) * v; return [c * box * w * 0.47 * r, h * (0.6 + 0.2 * v * v), -s * box * d * 0.47 * r]; }, { closed: true });
  // Chips of bark, larger where nobody sat.
  const bark = ['#7b4a2e', '#925a38', '#5c3926', '#a56a44'].map((c) => p.paint({ finish: 'pine', color: c })), chips = b.quality > 0.7 ? 46 : 22;
  for (let i = 0; i < chips; i++) { const a = i * 2.39996, r = 0.8 * Math.sqrt((i + 0.6) / chips), l = between(p, 0.022, 0.05); b.place([Math.cos(a) * w * 0.44 * r, h * (0.6 + 0.2 * r * r * 1.3) + 0.004, Math.sin(a) * d * 0.44 * r], a * 57 * 3, () => b.box(bark[i % 4]!, [-l / 2, 0, -l * 0.3], [l / 2, 0.009, l * 0.3], { bevel: 0.003, occlude: false }), { roll: between(p, -24, 24), pitch: between(p, -20, 20) }); }
  if (p.item.text !== false) { const wide = w * 0.52, high = h * 0.26, face = words(p, 'stencil', str(p.item.text, 'PINE BARK\n12-25 MM'), [str(p.item.color, '#c9b184'), '#3f5a3a'], wide / high); spreadOut(b, face, 6, 1, (u, v): Vec3 => { const x = (u - 0.5) * wide, a = Math.asin(Math.min(0.98, Math.abs(x) / (w * 0.6))); return [x, h * 0.3 + v * high, d * 0.47 * (1.075 - 0.09 * (1 - Math.cos(a)) - 0.02 * v)]; }, { single: true }); }
}

/** The last bottle from a counter of a department store: square glass, a third full, and a label that says it was never for sale. */
function perfumeTester(p: Piece): void {
  const { b, w, h, d } = p, tall = h * 0.72, glass = p.paint({ finish: 'gloss', color: '#e4e2d4' }), full = p.paint({ finish: 'gloss', color: str(p.item.color, '#d9a441') });
  b.box(full, [-w / 2, 0, -d / 2], [w / 2, tall * 0.36, d / 2], { bevel: 0.003 }); b.box(glass, [-w / 2, tall * 0.36, -d / 2], [w / 2, tall, d / 2], { bevel: 0.004 });
  b.cylinder(p.paint({ finish: 'brass' }), [0, tall, 0], [0, tall + h * 0.07, 0], w * 0.19, { segments: 14 }); b.box(p.paint({ finish: 'gloss', color: '#22201e' }), [-w * 0.24, tall + h * 0.07, -d * 0.24], [w * 0.24, h, d * 0.24], { bevel: 0.002 });
  const wide = w * 0.8, high = tall * 0.4, face = words(p, 'type', texts(p.item.text, ['Tester', 'Not for sale']).join('\n'), ['#f2ecdc', '#2a2622'], wide / high); front(b, face, [0, tall * 0.64, d / 2 + 0.0008], wide, high);
}

/** The way a marble goes over an old floor, drawn after it in pencil: straight for the first two metres and then no longer. It runs from the left end to the right one; the date stands where it stops, as `text`. */
function pencilLane(p: Piece): void {
  const { b, w, d } = p, lead = { finish: 'paint', color: str(p.item.color, '#3b3734') } as const, n = Math.max(12, Math.round(w / 0.3)), off = (x: number): number => { const t = Math.max(0, (x + w / 2 - w / 3) / (w * 2 / 3)); return d * 0.38 * (t * t * (3 - 2 * t)) * (0.8 + 0.25 * Math.sin(t * 7)) - d * 0.1; };
  const pen = p.paint(lead); for (let i = 0; i < n; i++) { const x0 = -w / 2 + i / n * w, x1 = -w / 2 + (i + 1) / n * w, l = Math.hypot(x1 - x0, off(x1) - off(x0)); b.place([(x0 + x1) / 2, 0, (off(x0) + off(x1)) / 2], -Math.atan2(off(x1) - off(x0), x1 - x0) * 360 / TAU, () => b.box(pen, [-l / 2 - 0.002, 0, -0.004], [l / 2 + 0.002, 0.0026, 0.004], { skip: ['B'], occlude: false, bake: false })); }
  // A short stroke across it for every metre.
  for (let x = -w / 2; x < w / 2 + 0.01; x += 1) { const t = Math.min(w / 2 - 0.004, Math.max(-w / 2 + 0.004, x)); b.box(pen, [t - 0.003, 0, off(t) - 0.05], [t + 0.003, 0.0028, off(t) + 0.05], { skip: ['B'], occlude: false, bake: false }); }
  const says = str(p.item.text, '12 July'); if (says) b.place([w / 2 - 0.2, 0.0014, off(w / 2) + 0.1], 0, () => letters(p, lead, says, [0, 0, 0], 0.075, { thick: 0.07 }), { pitch: -90 });
}

/** A piece of clay drain as long as a forearm, broken at one end, with the print of a thumb baked into its rim. */
function clayPipe(p: Piece): void {
  const { b, w, h } = p, r = h / 2, color = str(p.item.color, '#a8573a'), clay = p.paint({ finish: 'clay', color }), n = b.segments(26, 16), collar = w * 0.2;
  b.place([-w / 2, r, 0], 0, () => {
    b.lathe(clay, [0, 0, 0], [[r * 0.72, 0], [r * 0.98, 0.002], [r, 0.01], [r, collar], [r * 0.84, collar + 0.012], [r * 0.82, w - 0.004], [r * 0.7, w], [r * 0.66, w - 0.02], [r * 0.7, 0.02], [r * 0.72, 0]], n);
    b.ellipsoid(p.paint({ finish: 'clay', color: blend(color, '#5a2a1a', 0.55) }), [-r * 0.72, collar * 0.5, r * 0.72], [0.009, 0.013, 0.004], { segments: 10 });
  }, { roll: -90 });
  for (const x of [-w * 0.28, w * 0.3]) board(p, paint('#8a6a48'), [x - 0.012, 0, -r * 0.7], [x + 0.012, r * 0.18, r * 0.7], 0.002);
}
/** A dark vanilla pod, wrinkled lengthwise, its tip bent to a hook. */
const POD = ['#3a2417', '#2e1c12', '#452c1c'];
function dryPod(p: Piece, [x, y, z]: Vec3, long: number, turn: number, tone: number): void { p.b.place([x, y, z], turn, () => p.b.tube(p.paint({ finish: 'leather', color: POD[tone % 3]! }), [[-long / 2, 0.0032, 0], [-long * 0.2, 0.0036, long * 0.012], [long * 0.24, 0.0034, -long * 0.01], [long * 0.45, 0.0034, long * 0.012], [long / 2, 0.0034, long * 0.045]], 0.0036, { segments: 4, smooth: 1 })); }

/** A slatted frame with pods drying on it, row by row, each at the same distance from the next. Taller than a hand it stands on four legs, so that it reaches over the bedding of a bed. */
function podFrame(p: Piece): void {
  const { b, w, h, d } = p, slat = p.paint({ finish: 'pine', color: str(p.item.color, '#cdb084') }), n = Math.max(6, Math.round(d / 0.16)), on = h - 0.012, rail = on - 0.045;
  for (const s of [-1, 1]) b.box(slat, [s * w / 2 - (s > 0 ? 0.045 : 0), rail, -d / 2], [s * w / 2 + (s > 0 ? 0 : 0.045), on - 0.012, d / 2], { bevel: 0.003 });
  for (const z of [-d / 2 + 0.03, 0, d / 2 - 0.03]) b.box(slat, [-w / 2 + 0.045, rail, z - 0.02], [w / 2 - 0.045, on - 0.016, z + 0.02], { bevel: 0.002 });
  if (rail > 0.06) for (const s of [-1, 1]) for (const q of [-1, 1]) b.box(slat, [s * (w / 2 - 0.0225) - 0.02, 0, q * (d / 2 - 0.05) - 0.02], [s * (w / 2 - 0.0225) + 0.02, rail, q * (d / 2 - 0.05) + 0.02], { bevel: 0.002, upright: true });
  for (let i = 0; i < n; i++) { const z = -d / 2 + (i + 0.5) / n * d; b.box(slat, [-w / 2, on - 0.012, z - d / n * 0.36], [w / 2, on, z + d / n * 0.36], { bevel: 0.002 }); }
  // A row on every slat, and a gap where somebody has begun to sort.
  const across = Math.max(4, Math.floor((w - 0.14) / (p.b.quality > 0.7 ? 0.085 : 0.16)));
  for (let i = 0; i < n; i++) for (let k = 0; k < across; k++) { if (i === n - 1 && k > across * 0.6) continue; dryPod(p, [-w / 2 + 0.07 + (k + 0.5) / across * (w - 0.14), on, -d / 2 + (i + 0.5) / n * d], Math.min(0.13, d / n * 0.86), 90 + between(p, -3, 3), i + k); }
}

/** A crate lined with felt in which pods sweat overnight, its lid tied down with string, and a thermometer in a hole in its side. */
function sweatingCrate(p: Piece): void {
  const { b, w, h, d } = p, plank = p.paint({ finish: 'pine', color: str(p.item.color, '#b9935f') }), t = 0.014, body = h * 0.86, m = 3, x = w / 2, z = d / 2, felt = cloth('#7b7d79', 'wool');
  for (let i = 0; i < m; i++) { const y0 = i * body / m + 0.003, y1 = (i + 1) * body / m - 0.003; for (const s of [-1, 1]) { b.box(plank, [-x, y0, s * z - (s > 0 ? t : 0)], [x, y1, s * z + (s > 0 ? 0 : t)], { bevel: 0.002 }); b.box(plank, [s * x - (s > 0 ? t : 0), y0, -z + t], [s * x + (s > 0 ? 0 : t), y1, z - t], { bevel: 0.002 }); } }
  for (const s of [-1, 1]) for (const q of [-1, 1]) b.box(plank, [s * (x - 0.045) - 0.022, 0, q * z + (q > 0 ? 0 : -0.012)], [s * (x - 0.045) + 0.022, body, q * z + (q > 0 ? 0.012 : 0)], { bevel: 0.002, upright: true });
  b.box(p.paint(felt), [-x + 0.004, body - 0.004, -z + 0.004], [x - 0.004, body + 0.012, z - 0.004], { bevel: 0.005 });
  for (let i = 0; i < 4; i++) b.box(plank, [-x - 0.006, body + 0.012, -z + i * d / 4 + 0.003], [x + 0.006, body + 0.027, -z + (i + 1) * d / 4 - 0.003], { bevel: 0.002 });
  const string = cloth('#d9caa4', 'canvas'), up = body + 0.0285, over = (u: number): Vec3[] => [[u, 0.02, z + 0.0135], [u, up - 0.004, z + 0.0135], [u, up, z - 0.004], [u, up, -z + 0.004], [u, up - 0.004, -z - 0.0135], [u, 0.02, -z - 0.0135]];
  for (const u of [-w * 0.2, w * 0.2]) cord(p, over(u), 0.0018, string, 1); cord(p, [[-w * 0.2, up + 0.001, 0], [0, up + 0.002, 0.004], [w * 0.2, up + 0.001, 0]], 0.0018, string, 2);
  for (const s of [-1, 1]) cord(p, [[0, up + 0.004, 0.004], [s * 0.02, up + 0.018, 0.006], [s * 0.04, up + 0.012, 0.014], [s * 0.028, up + 0.004, 0.022], [s * 0.006, up + 0.004, 0.014]], 0.0016, string, 3);
  b.cylinder(p.paint({ finish: 'gloss', color: '#e9ece8' }), [w * 0.33, body * 0.55, z + 0.004], [w * 0.355, body * 0.61, z + 0.058], 0.0042, { segments: 8 }); b.ellipsoid(p.paint({ finish: 'gloss', color: '#b8332c' }), [w * 0.356, body * 0.612, z + 0.06], [0.006, 0.006, 0.006], { segments: 8 });
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Jars with ground stoppers in a row, a month on each, and pods in them that grow darker from left to right. */
function podJars(p: Piece): void {
  const { b, w, h, d } = p, n = Math.max(1, Math.min(12, Math.round(typeof p.item.n === 'number' ? p.item.n : 12))), pitch = w / n, r = Math.min(pitch * 0.45, d * 0.48), tall = h * 0.8, sides = b.segments(16, 10), glass = b.batch(p.zone, { finish: 'gloss', color: '#e4efea' }, 'glass', false), clear = p.paint({ finish: 'gloss', color: '#d3dcd5' });
  const label = words(p, 'pencil', MONTHS.slice(0, n), ['#efe7d0', '#3b3734'], 1.7, { columns: 4 }), rows = Math.ceil(n / 4);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * pitch, dark = i / Math.max(1, n - 1), full = tall * between(p, 0.62, 0.8), brown = ['#7a5a2e', '#5c3b20', '#3a2417', '#2a1a11'][Math.min(3, Math.floor(dark * 4))]!;
    for (let k = 0; k < (b.quality > 0.7 ? 9 : 5); k++) { const a = k * 2.4, q = r * 0.62 * Math.sqrt((k + 0.4) / 9); b.tube(p.paint({ finish: 'leather', color: blend(brown, '#1c110b', (k % 3) * 0.16) }), [[x + Math.cos(a) * q, 0.004, Math.sin(a) * q], [x + Math.cos(a + 0.3) * q * 1.1, full * 0.55, Math.sin(a + 0.3) * q * 1.1], [x + Math.cos(a + 0.5) * q, full * between(p, 0.9, 1.02), Math.sin(a + 0.5) * q]], r * 0.13, { segments: 5 }); }
    b.lathe(glass, [x, 0, 0], [[r * 0.94, 0], [r, 0.004], [r, tall * 0.78], [r * 0.9, tall * 0.88], [r * 0.56, tall * 0.95], [r * 0.58, tall]], sides); b.lathe(clear, [x, 0, 0], [[r * 0.9, 0.0035], [0, 0.003]], sides);
    b.lathe(clear, [x, tall, 0], [[r * 0.5, 0], [r * 0.62, h * 0.03], [r * 0.6, h * 0.05], [r * 0.24, h * 0.07], [r * 0.34, h * 0.13], [r * 0.3, h * 0.18], [0, h * 0.2]], sides);
    const wide = r * 1.36, high = wide / 1.7; b.box(p.paint(paper('#efe7d0')), [x - wide / 2, tall * 0.3, r - 0.003], [x + wide / 2, tall * 0.3 + high, r + 0.0008], { bevel: 0.0004 }); front(b, label, [x, tall * 0.3 + high / 2, r + 0.0014], wide * 0.96, high * 0.94, cell(i, 4, rows));
  }
}
/** Vanilla as it is grown: a trough of bark, a row of posts, and on every post two vines that climb to its top, turn over it and hang down again, tied with raffia on the way. */
function vanillaPosts(p: Piece): void {
  const { b, w, h } = p, wood = p.paint({ finish: 'pine', color: str(p.item.color, '#a98d63') }), pole = p.paint({ finish: 'pine', color: '#b7a07a' }), stem = p.paint({ finish: 'gloss', color: '#5f7d3a' }), leaves = ['#4c7a38', '#5d8f45', '#3f6a30', '#6a9a4c'].map((color) => p.paint({ finish: 'leaf', color }, 'thin')), tie = p.paint(cloth('#c9b283'));
  const n = Math.max(2, Math.round(num(p.item.n, (w - 0.5) / 0.4 + 1))), deep = 0.24, half = 0.15, earth = deep - 0.05, step = 0.062 / Math.max(0.6, b.quality);
  for (const s of [-1, 1]) { b.box(wood, [-w / 2, 0, s * half - (s > 0 ? 0.024 : 0)], [w / 2, deep, s * half + (s > 0 ? 0 : 0.024)], { bevel: 0.003 }); b.box(wood, [s * w / 2 - (s > 0 ? 0.024 : 0), 0, -half + 0.024], [s * w / 2 + (s > 0 ? 0 : 0.024), deep - 0.004, half - 0.024], { bevel: 0.003 }); }
  b.box(p.paint({ finish: 'bark', color: '#6b4b34' }), [-w / 2 + 0.024, earth - 0.03, -half + 0.024], [w / 2 - 0.024, earth, half - 0.024], { skip: ['B', 'N', 'S', 'E', 'W'] });
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + 0.27 + i / (n - 1) * (w - 0.54) + between(p, -0.02, 0.02), z = between(p, -0.02, 0.02), top = h - 0.09 - between(p, 0, 0.14);
    b.cylinder(pole, [x, earth - 0.02, z], [x, top, z], 0.021, { segments: 6 });
    for (const y of [0.3, 0.62]) hoop(b, tie, [x, earth + (top - earth) * y, z], 0.034, 0.0016, 1, 7);
    for (const k of [0, 1]) {
      // Up around the post, over its top, and down on the outside.
      const start = k * Math.PI + between(p, -0.4, 0.4), turn = between(p, 0.7, 1.3) * (k ? -1 : 1) * Math.PI, end = start + turn, hang = between(p, 0.3, 0.85), way: Vec3[] = [];
      for (let j = 0; j <= 8; j++) { const t = j / 8, a = start + turn * t; way.push([x + Math.cos(a) * 0.031, earth + (top - earth) * t, z + Math.sin(a) * 0.031]); }
      way.push([x + Math.cos(end) * 0.055, top + 0.035, z + Math.sin(end) * 0.055], [x + Math.cos(end) * 0.095, top - 0.045, z + Math.sin(end) * 0.095]);
      for (const t of [0.5, 1]) way.push([x + Math.cos(end) * (0.1 + 0.02 * t), top - 0.045 - hang * t, z + Math.sin(end) * (0.1 + 0.02 * t)]);
      b.tube(stem, way.slice(0, 10), 0.0068, { segments: 4, caps: false }); b.tube(stem, way.slice(9), 0.0066, { segments: 4, caps: false });
      let gone = 0, next = 0.1, count = i + k;
      for (let j = 1; j < way.length; j++) {
        const from = way[j - 1]!, to = way[j]!, long = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]), out = Math.atan2((from[0] + to[0]) / 2 - x, (from[2] + to[2]) / 2 - z);
        for (; next < gone + long; next += step) { const t = (next - gone) / long; blade(b, leaves[count % 4]!, { at: [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t], heading: out + (count % 2 ? 1 : -1) * between(p, 0.3, 1.2), tilt: between(p, 1.15, 1.9), droop: between(p, 0.4, 0.9), length: between(p, 0.15, 0.22), width: between(p, 0.062, 0.084), shape: SHAPES.lance, columns: 1, rows: 3, depth: 0.7 }); count++; }
        gone += long;
      }
    }
  }
}

/** A cast grate over a drain, let into the floor: where the water goes, and now and then a marble. */
function floorGrate(p: Piece): void {
  const { b, w, d } = p, iron = p.paint({ finish: 'blackMetal', color: str(p.item.color, '#4a4d4c') }), top = 0.006, rim = 0.022, n = Math.max(4, Math.round((w - rim * 2) / 0.032));
  b.box(p.paint({ finish: 'paint', color: '#0e0f0f' }), [-w / 2 + rim, 0, -d / 2 + rim], [w / 2 - rim, 0.0015, d / 2 - rim], { skip: ['B'] });
  for (const s of [-1, 1]) { b.box(iron, [-w / 2, 0, s * d / 2 - (s > 0 ? rim : 0)], [w / 2, top, s * d / 2 + (s > 0 ? 0 : rim)], { bevel: 0.0015, skip: ['B'] }); b.box(iron, [s * w / 2 - (s > 0 ? rim : 0), 0, -d / 2 + rim], [s * w / 2 + (s > 0 ? 0 : rim), top, d / 2 - rim], { bevel: 0.0015, skip: ['B'] }); }
  for (let i = 1; i < n; i++) { const x = -w / 2 + rim + (w - rim * 2) * i / n; b.box(iron, [x - 0.007, 0.0016, -d / 2 + rim], [x + 0.007, top - 0.0008, d / 2 - rim], { bevel: 0.001, skip: ['B', 'N', 'S'] }); }
  b.box(iron, [-w / 2 + rim, 0.0016, -0.008], [w / 2 - rim, top - 0.0004, 0.008], { bevel: 0.001, skip: ['B', 'E', 'W'] });
}

export const kinds = { 'boot-brush': bootBrush, 'glass-marble': glassMarble, 'pod-label': podLabel, 'bark-sack': barkSack, 'perfume-tester': perfumeTester, 'pencil-lane': pencilLane, 'clay-pipe': clayPipe, 'pod-frame': podFrame, 'sweating-crate': sweatingCrate, 'pod-jars': podJars, 'vanilla-posts': vanillaPosts, 'floor-grate': floorGrate };
