import type { Surface, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { ALLOY, BLACK, BRASS, CHROME, EASED, IRON, LOOSE, PAPER, RUBBER, SLATE, STEEL, TAU, bar, board, castors, display, lidOf, pad, painted, pick, post, timber, vary } from './common';
import { workVan } from '../d/car';
import { crate } from './storage';

const RAW: Surface = { finish: 'pine', color: '#d9b987' };
const round = (r: number, n: number, y = 0): Vec3[] => Array.from({ length: n }, (_, i): Vec3 => [Math.cos(TAU * i / n) * r, y, Math.sin(TAU * i / n) * r]);

/** A spoked wheel standing upright in the plane of travel (z), its hub at the origin. */
function wheel(p: Piece, r: number, tire = 0.024, spokes = 14): void {
  const { b } = p, n = b.segments(40, 32);
  b.place([0, 0, 0], 0, () => {
    b.tube(p.paint(RUBBER), round(r - tire, n), tire, { segments: 8, closed: true }); b.tube(p.paint(ALLOY), round(r - tire * 2.1, n), tire * 0.42, { segments: 5, closed: true });
    for (let i = 0; i < spokes; i++) { const a = TAU * i / spokes, c = a + (i % 2 === 0 ? 0.35 : -0.35), side = i % 4 < 2 ? 0.024 : -0.024; b.tube(p.paint(STEEL), [[Math.cos(a) * 0.026, side, Math.sin(a) * 0.026], [Math.cos(c) * (r - tire * 2.2), 0, Math.sin(c) * (r - tire * 2.2)]], 0.0015, { segments: 3, caps: false }); }
    b.cylinder(p.paint(ALLOY), [0, -0.05, 0], [0, 0.05, 0], 0.018, { segments: 10 });
  }, { roll: 90 });
}

/** A long-wheelbase cargo bike: a low plywood box between the rider and a small front wheel, battery behind the seat. It points to +Z. */
function cargoBike(p: Piece): void {
  const { b, d, item, random } = p, frame = p.paint(item.color ? painted(item.color) : painted('#2f6f73')), dark = p.paint(BLACK), ply = p.paint({ finish: 'plywood', color: '#cfae7d' }), k = d / 2.5, rear = -0.98 * k, nose = 1.0 * k, seat: Vec3 = [0, 0.93, -0.72 * k], crank: Vec3 = [0, 0.29, -0.55 * k];
  b.place([0, 0.335, rear], 0, () => wheel(p, 0.335)); b.place([0, 0.25, nose], 0, () => wheel(p, 0.25, 0.025, 12));
  const tube = (path: Vec3[], r: number, segments = 8, smooth = 0): void => b.tube(frame, path, r, { segments, ...(smooth ? { smooth } : {}) });
  tube([[0, 0.9, -0.12 * k], [0, 0.74, -0.09 * k], [0, 0.24, 0.02 * k], [0, 0.2, 0.1 * k], [0, 0.2, 0.62 * k], [0, 0.44, 0.78 * k], [0, 0.62, 0.8 * k]], 0.024, 8, 2);
  tube([crank, [0, 0.52, -0.62 * k], [0, 0.84, seat[2] + 0.025]], 0.017); tube([crank, [0, 0.24, 0.04 * k]], 0.021); tube([[0, 0.56, -0.63 * k], [0, 0.66, -0.1 * k]], 0.018);
  for (const s of [-1, 1]) { tube([[s * 0.012, 0.29, -0.55 * k], [s * 0.062, 0.32, -0.72 * k], [s * 0.066, 0.335, rear]], 0.0095, 6); tube([[s * 0.012, 0.6, -0.64 * k], [s * 0.06, 0.56, -0.76 * k], [s * 0.066, 0.335, rear]], 0.008, 6); tube([[0, 0.6, 0.805 * k], [s * 0.05, 0.54, 0.85 * k], [s * 0.052, 0.25, nose]], 0.011, 6); }
  // Steering: a stem at the rider and a rod under the box to the fork.
  tube([[0, 0.7, -0.09 * k], [0, 1.06, -0.17 * k]], 0.015); b.tube(dark, [[-0.3, 1.05, -0.33 * k], [-0.24, 1.08, -0.24 * k], [0, 1.07, -0.17 * k], [0.24, 1.08, -0.24 * k], [0.3, 1.05, -0.33 * k]], 0.011, { segments: 7, smooth: 2 }); b.tube(p.paint(STEEL), [[0.05, 0.26, 0.02 * k], [0.05, 0.25, 0.84 * k]], 0.006, { segments: 5 });
  for (const s of [-1, 1]) { b.cylinder(p.paint(RUBBER), [s * 0.285, 1.055, -0.3 * k], [s * 0.32, 1.043, -0.375 * k], 0.0165, { segments: 8 }); b.tube(p.paint(STEEL), [[s * 0.25, 1.07, -0.24 * k], [s * 0.3, 1.05, -0.2 * k], [s * 0.33, 1.035, -0.27 * k]], 0.004, { segments: 5 }); }
  b.cylinder(p.paint({ finish: 'gloss', color: '#e9edf0' }), [0, 0.98, -0.12 * k], [0, 0.98, -0.08 * k], 0.028, { segments: 12 });
  // Saddle, post, cranks, chain, battery, rack and mudguards.
  b.cylinder(p.paint(STEEL), [0, 0.84, seat[2] + 0.025], [0, 0.93, seat[2] + 0.005], 0.0135, { segments: 8 }); pad(b, p.paint({ finish: 'leather', color: '#4a2e1e' }), [0, 0.955, seat[2]], [0.16, 0.055, 0.27], { corner: 2.3, columns: 14, rows: 10, bend: (q, _x, _y, z) => [q[0] * (z > 0 ? 1 - 0.72 * z : 1), q[1], q[2]] });
  b.place(crank, 0, () => { b.cylinder(p.paint(STEEL), [0.05, 0, 0], [0.056, 0, 0], 0.09, { segments: 20 }); b.cylinder(dark, [-0.05, 0, 0], [0.048, 0, 0], 0.052, { segments: 14 }); b.cylinder(p.paint(STEEL), [-0.074, 0, 0], [0.074, 0, 0], 0.0095, { segments: 8 }); for (const s of [-1, 1]) { b.box(p.paint(ALLOY), [s * 0.072 - 0.006, s > 0 ? -0.17 : 0, -0.012], [s * 0.072 + 0.006, s > 0 ? 0 : 0.17, 0.012], LOOSE); b.box(dark, [s * 0.115 - 0.045, (s > 0 ? -0.17 : 0.17) - 0.01, -0.03], [s * 0.115 + 0.045, (s > 0 ? -0.17 : 0.17) + 0.01, 0.03], { ...LOOSE, bevel: 0.004 }); } });
  for (const y of [0.09, -0.085]) b.tube(dark, [[0.054, crank[1] + y, crank[2]], [0.054, 0.335 + y * 0.42, rear]], 0.0035, { segments: 4 });
  b.box(dark, [-0.07, 0.72, rear - 0.16], [0.07, 0.8, rear + 0.24], { bevel: 0.01, bake: false }); for (const s of [-1, 1]) { b.tube(dark, [[s * 0.07, 0.71, rear + 0.24], [s * 0.07, 0.71, rear - 0.24], [s * 0.05, 0.74, rear - 0.26], [0, 0.74, rear - 0.26]], 0.006, { segments: 5 }); b.tube(dark, [[s * 0.07, 0.71, rear - 0.1], [s * 0.066, 0.335, rear]], 0.005, { segments: 5 }); }
  for (const [z, y, r, from, to] of [[rear, 0.335, 0.365, 0.1, 0.92], [nose, 0.25, 0.28, 0.25, 0.86]] as const) b.grid(p.paint(BLACK, 'thin'), 2, 12, (u, v) => { const a = Math.PI * (from + (to - from) * v), x = (u - 0.5) * 0.07; return [x, y + Math.sin(a) * (r - 14 * x * x), z + Math.cos(a) * (r - 14 * x * x)]; });
  b.box(p.paint({ finish: 'gloss', color: '#c8302a' }), [-0.02, 0.712, rear - 0.275], [0.02, 0.742, rear - 0.262], { ...LOOSE, bevel: 0.003 });
  // The box: plywood sides on a frame, wider at the top, with a bench board and some cargo.
  const y0 = 0.26, y1 = 0.62, z0 = 0.02 * k, z1 = 0.74 * k, low = 0.24, high = 0.31, t = 0.012;
  for (const s of [-1, 1]) for (const f of [1, -1]) { const o = f > 0 ? 0 : t, a: Vec3 = [s * (low - o), y0, z0], c: Vec3 = [s * (low - o), y0, z1], e: Vec3 = [s * (high - o), y1, z1 + 0.05], g: Vec3 = [s * (high - o), y1, z0 - 0.03]; b.polygon(ply, (s > 0) === (f > 0) ? [c, a, g, e] : [a, c, e, g], {}); }
  for (const [za, zb, f] of [[z1, z1 + 0.05, 1], [z0, z0 - 0.03, -1]] as const) for (const q of [1, -1]) { const o = q > 0 ? 0 : -t * f, ring: Vec3[] = [[-low, y0, za + o], [low, y0, za + o], [high, y1, zb + o], [-high, y1, zb + o]]; b.polygon(ply, f * q > 0 ? ring : ring.reverse(), {}); }
  b.box(ply, [-low, y0 - 0.012, z0], [low, y0, z1], EASED); b.tube(dark, [[-high, y1, z0 - 0.03], [high, y1, z0 - 0.03], [high, y1, z1 + 0.05], [-high, y1, z1 + 0.05]], 0.009, { segments: 6, closed: true });
  b.place([-0.08, y0, (z0 + z1) / 2 - 0.06], 4, () => crate(p, 0.3, 0.2, 0.4, pick(random, ['#e0a92f', '#c8452f']), false)); b.place([-0.08, y0 + 0.01, (z0 + z1) / 2 - 0.06], 8, () => { b.box(p.paint({ finish: 'paper', color: '#b98c5e' }), [-0.12, 0, -0.16], [0.1, 0.26, 0.1], { bevel: 0.003, bake: false }); });
  // Center stand.
  for (const s of [-1, 1]) b.tube(p.paint(STEEL), [[s * 0.03, 0.22, 0.05 * k], [s * 0.17, 0.008, 0.02 * k], [s * 0.2, 0.006, 0.05 * k]], 0.009, { segments: 6 });
}

/** A king-post truss across an open roof, spanning `w`. `top` is the underside of its tie beam, `apex` that of the roof over its middle, `pitch` the roof's in degrees, and `bay` how far apart the trusses stand, for the purlins between them. */
function roofTruss(p: Piece): void {
  const { b, w, item } = p, low = lidOf(p), deep = 0.2, wide = 0.13, tan = Math.tan((typeof item.pitch === 'number' ? item.pitch : 15) * Math.PI / 180), bay = typeof item.bay === 'number' ? item.bay : 0, half = w / 2, apex = typeof item.apex === 'number' ? item.apex : low + deep + half * tan, wood = p.paint(timber(p, { finish: 'oak', color: '#c49a63' })), iron = p.paint(IRON), eave = low + deep, along = bay / 2, roof = (x: number): number => apex - Math.abs(x) * tan, down = bay ? 0.26 : 0.1, peak = apex - down;
  b.box(wood, [-half, low, -wide / 2], [half, eave, wide / 2], { bevel: 0.006, occlude: false }); b.box(wood, [-0.075, eave, -wide / 2 + 0.004], [0.075, peak - 0.08, wide / 2 - 0.004], { bevel: 0.006, occlude: false, upright: true, skip: ['T', 'B'] });
  for (const s of [-1, 1]) {
    bar(b, wood, [s * half, roof(half) - down, 0], [0, peak, 0], wide - 0.012, 0.18);
    bar(b, wood, [s * 0.07, eave + 0.08, 0], [s * half * 0.5, roof(half * 0.5) - down - 0.05, 0], wide - 0.03, 0.12);
    if (bay) for (const x of [half * 0.255, half * 0.735]) bar(b, wood, [s * x, roof(x) - 0.08, -along], [s * x, roof(x) - 0.08, along], 0.08, 0.17);
  }
  if (bay) bar(b, wood, [0, apex - 0.09, -along], [0, apex - 0.09, along], 0.08, 0.2);
  // Flitch plates with their bolts at the joints, on both faces.
  for (const [x, y, long, high] of [[0, eave + 0.06, 0.52, 0.24], [0, peak - 0.1, 0.4, 0.22], [-half * 0.94, eave - 0.03, 0.44, 0.24], [half * 0.94, eave - 0.03, 0.44, 0.24]] as const) for (const f of [-1, 1]) b.place([x, y, f * wide / 2], f > 0 ? 0 : 180, () => {
    b.box(iron, [-long / 2, -high / 2, -0.001], [long / 2, high / 2, 0.008], { ...LOOSE, bevel: 0.002, skip: ['N'] });
    for (const u of [-0.36, 0, 0.36]) b.cylinder(iron, [u * long, u === 0 ? high * 0.26 : -high * 0.22, 0.007], [u * long, u === 0 ? high * 0.26 : -high * 0.22, 0.02], 0.015, { segments: 6 });
  });
  b.occluder([-half, low, -wide / 2], [half, eave, wide / 2]);
}

/** Two trestles carrying a long joint in progress, with a clamp, a rule, a plane and shavings below. */
function sawhorses(p: Piece): void {
  const { b, w, h, d, random } = p, leg = p.paint(RAW), work = p.paint(timber(p, { finish: 'oak', color: '#b98f62' })), top = h - 0.075, steel = p.paint(STEEL);
  for (const e of [-1, 1]) b.place([e * w * 0.29, 0, 0], vary(random, 0, 2), () => {
    b.box(leg, [-0.045, top - 0.09, -d / 2], [0.045, top, d / 2], { bevel: 0.004 });
    for (const s of [-1, 1]) for (const f of [-1, 1]) post(b, leg, [s * 0.24, 0, f * (d / 2 - 0.06)], [s * 0.035, top - 0.02, f * (d / 2 - 0.12)], 0.042);
    for (const f of [-1, 1]) bar(b, leg, [-0.155, 0.3, f * (d / 2 - 0.075)], [0.155, 0.3, f * (d / 2 - 0.075)], 0.02, 0.07);
    b.occluder([-0.06, top - 0.12, -d / 2], [0.06, top, d / 2]);
  });
  // A door frame laid flat: two long stiles and its rails, one joint still open.
  for (const s of [-1, 1]) b.box(work, [-w / 2, top + 0.001, s * d * 0.32 - 0.05], [w / 2, top + 0.045, s * d * 0.32 + 0.05], { bevel: 0.003 });
  for (const [x, open] of [[-w * 0.42, 0], [0.03, 0], [w * 0.4, 0.05]] as const) b.box(work, [x - 0.055 + open, top + 0.001, -d * 0.32 + 0.05], [x + 0.055 + open, top + 0.045, d * 0.32 - 0.05], { bevel: 0.003 });
  for (const x of [w * 0.12]) { b.box(steel, [x - 0.004, top + 0.05, -d * 0.44], [x + 0.004, top + 0.075, d * 0.46], LOOSE); for (const z of [-d * 0.42, d * 0.4]) b.box(p.paint(painted('#c8452f')), [x - 0.016, top - 0.03, z - 0.012], [x + 0.016, top + 0.085, z + 0.012], { ...LOOSE, bevel: 0.004 }); b.cylinder(leg, [x, top + 0.02, d * 0.42], [x, top + 0.02, d * 0.42 + 0.12], 0.015, { segments: 8 }); }
  b.place([-w * 0.2, top + 0.045, -d * 0.31], 12, () => { b.box(p.paint(IRON), [-0.12, 0, -0.03], [0.12, 0.014, 0.03], { ...LOOSE, bevel: 0.002 }); pad(b, p.paint({ finish: 'walnut', color: '#5b3a26' }), [0.03, 0.045, 0], [0.12, 0.07, 0.03], { corner: 2.4, columns: 10, rows: 6 }); b.cylinder(p.paint(BRASS), [-0.07, 0.012, 0], [-0.07, 0.045, 0], 0.014, { segments: 10 }); });
  b.place([w * 0.22, top + 0.0455, d * 0.33], -4, () => b.box(p.paint({ finish: 'paint', color: '#e8c23a' }), [-0.3, 0, -0.012], [0.3, 0.004, 0.012], LOOSE));
  for (let i = 0; i < 16; i++) { const x = vary(random, 0, w * 0.4), z = vary(random, 0, d * 0.55), a = random() * TAU; b.grid(p.paint({ finish: 'pine', color: '#e2c597' }, 'thin'), 3, 1, (u, v) => { const t = u * 4; return [x + Math.cos(a) * (v - 0.5) * 0.02 + Math.sin(a) * 0.012 * Math.cos(t), 0.003 + 0.012 * (1 + Math.sin(t)), z + Math.sin(a) * (v - 0.5) * 0.02 - Math.cos(a) * 0.012 * Math.cos(t)]; }); }
}

/** A cabinet table saw: cast top with a mitre slot, blade under its guard, rip fence, handwheel and side extension. */
function tableSaw(p: Piece): void {
  const { b, w, h, d } = p, body = p.paint(p.own('paint', '#5e6d70')), cast = p.paint({ finish: 'brushedSteel', color: '#a9aeb0' }), dark = p.paint(IRON), x0 = -w / 2, main = Math.min(w, 0.72), c = x0 + main / 2, top = h;
  b.box(dark, [x0 + 0.1, 0, -d / 2 + 0.14], [x0 + main - 0.1, 0.07, d / 2 - 0.14], { skip: ['T', 'B'] }); b.box(body, [x0 + 0.07, 0.07, -d / 2 + 0.1], [x0 + main - 0.07, top - 0.04, d / 2 - 0.1], { bevel: 0.012 });
  for (const [a, e] of [[x0, c - 0.13], [c - 0.11, c - 0.004], [c + 0.004, x0 + main]] as const) b.box(cast, [a, top - 0.04, -d / 2 + 0.04], [e, top, d / 2 - 0.04], EASED);
  b.box(cast, [c - 0.131, top - 0.04, -d / 2 + 0.04], [c - 0.109, top - 0.012, d / 2 - 0.04], LOOSE); b.box(p.paint(RAW), [x0 + main + 0.004, top - 0.03, -d / 2 + 0.06], [w / 2, top - 0.001, d / 2 - 0.06], EASED);
  if (w > 0.9) for (const s of [-1, 1]) b.box(dark, [w / 2 - 0.06, 0, s * (d / 2 - 0.1) - 0.015], [w / 2 - 0.03, top - 0.03, s * (d / 2 - 0.1) + 0.015], LOOSE);
  // Blade, riving knife and a clear guard over it.
  b.place([c, top - 0.06, -0.04], 0, () => { b.lathe(p.paint(CHROME), [0, -0.0014, 0], [[0, 0], [0.125, 0], [0.125, 0.0028], [0, 0.0028]], 28, 40); }, { roll: 90 }); b.box(p.paint(STEEL), [c - 0.0015, top, -0.2], [c + 0.0015, top + 0.13, -0.155], LOOSE);
  b.box(p.paint(painted('#d8452f')), [c - 0.03, top + 0.085, -0.2], [c + 0.03, top + 0.115, 0.1], { ...LOOSE, bevel: 0.008 });
  // The rails and the fence.
  for (const s of [-1, 1]) b.box(dark, [x0 - 0.02, top - 0.075, s * (d / 2 - 0.03) - 0.012], [w / 2 + 0.02, top - 0.025, s * (d / 2 - 0.03) + 0.012], EASED); b.box(p.paint(ALLOY), [c + 0.2, top + 0.002, -d / 2 + 0.01], [c + 0.25, top + 0.075, d / 2 + 0.01], { bevel: 0.004 }); b.box(dark, [c + 0.17, top - 0.04, d / 2 - 0.015], [c + 0.28, top + 0.03, d / 2 + 0.03], { ...LOOSE, bevel: 0.006 });
  b.place([c + 0.06, top * 0.55, d / 2 - 0.1], 0, () => { b.tube(p.paint(CHROME), round(0.075, 18, 0.03), 0.008, { segments: 6, closed: true }); for (let i = 0; i < 3; i++) b.tube(p.paint(CHROME), [[0, 0.02, 0], [Math.cos(i * TAU / 3) * 0.075, 0.03, Math.sin(i * TAU / 3) * 0.075]], 0.005, { segments: 5 }); b.cylinder(p.paint(BLACK), [0.075, 0.03, 0], [0.075, 0.07, 0], 0.011, { segments: 8 }); b.cylinder(p.paint(CHROME), [0, 0, 0], [0, 0.03, 0], 0.014, { segments: 8 }); }, { pitch: 90 });
  b.box(p.paint(painted('#2f8f5a')), [x0 + 0.11, top - 0.2, d / 2 - 0.101], [x0 + 0.15, top - 0.16, d / 2 - 0.082], { ...LOOSE, bevel: 0.004 }); b.box(p.paint(painted('#c8302a')), [x0 + 0.11, top - 0.25, d / 2 - 0.101], [x0 + 0.15, top - 0.21, d / 2 - 0.076], { ...LOOSE, bevel: 0.004 });
  b.cylinder(p.paint(SLATE), [x0 + main - 0.08, 0.22, -0.1], [x0 + main + 0.03, 0.22, -0.1], 0.05, { segments: 14 });
}

/** Sawn boards stacked on bearers with spacing sticks between the layers. */
function timberStack(p: Piece): void {
  const { b, w, h, d, random } = p, woods = [{ finish: 'pine', color: '#d9b987' }, { finish: 'oak', color: '#b98f62' }, { finish: 'pine', color: '#c9a070' }] as Surface[], wood = pick(random, woods), stick = p.paint(RAW), th = 0.045, gap = 0.02;
  for (const x of [-w * 0.36, 0, w * 0.36]) b.box(stick, [x - 0.045, 0, -d / 2], [x + 0.045, 0.08, d / 2], EASED);
  for (let y = 0.08, k = 0; y + th < h; y += th + gap, k++) { for (let z = -d / 2; z < d / 2 - 0.08;) { const bw = 0.11 + random() * 0.07; if (z + bw > d / 2 + 0.03) break; if (!(y + th * 2 + gap > h && random() < 0.35)) { const l = w * (0.93 + random() * 0.1), at = vary(random, 0, 0.05); b.box(p.paint(random() < 0.8 ? wood : pick(random, woods)), [at - l / 2, y, z + 0.004], [at + l / 2, y + th, z + bw - 0.004], { bevel: 0.002, bake: false, occlude: false }); } z += bw; } if (y + th + gap + th < h) for (const x of [-w * 0.36, 0, w * 0.36]) b.box(stick, [x - 0.012, y + th, -d / 2], [x + 0.012, y + th + gap, d / 2], LOOSE); }
  b.occluder([-w / 2, 0.08, -d / 2], [w / 2, h - 0.05, d / 2]);
}

/** A joiner's window sash and offcuts leaning on the wall behind. */
function leaningSash(p: Piece): void {
  const { b, w, h, d, random } = p, wood = p.paint(timber(p, { finish: 'oak', color: '#c19a6b' })), s = 0.055;
  b.place([w * 0.12, 0, d / 2 - 0.03], 0, () => { const sw = w * 0.68, sh = h * 0.92; for (const [x0, x1, y0, y1] of [[-sw / 2, -sw / 2 + s, 0, sh], [sw / 2 - s, sw / 2, 0, sh], [-sw / 2 + s, sw / 2 - s, 0, s * 1.4], [-sw / 2 + s, sw / 2 - s, sh - s, sh], [-0.012, 0.012, s * 1.4, sh - s], [-sw / 2 + s, -0.012, sh * 0.5, sh * 0.5 + 0.024], [0.012, sw / 2 - s, sh * 0.5, sh * 0.5 + 0.024]] as const) b.box(wood, [x0, y0, -0.045], [x1, y1, 0], { bevel: 0.003, bake: false }); }, { pitch: -Math.atan2(d - 0.08, h) * 57.3 });
  for (let i = 0; i < 5; i++) { const bw = 0.05 + random() * 0.09, bh = h * (0.7 + random() * 0.42), x = -w / 2 + 0.06 + i * 0.09; b.place([x, 0, d / 2 - 0.09 - (i % 2) * 0.05], 0, () => b.box(p.paint(pick(random, [RAW, { finish: 'oak', color: '#b48a5a' }, { finish: 'walnut', color: '#6b4a30' }] as Surface[])), [-bw / 2, 0, -0.026], [bw / 2, bh, 0], { bevel: 0.002, bake: false }), { pitch: -Math.atan2(d - 0.14, bh) * 57.3, roll: vary(random, 0, 1.5) }); }
}

/** A hand-fed platen press: cast frame, spoked flywheel, tilted ink disc, rollers and two feed boards. Its feed side faces +Z. */
function platenPress(p: Piece): void {
  const { b, h } = p, cast = p.paint(p.own('paint', '#22292b')), steel = p.paint(STEEL), brass = p.paint(BRASS), wood = p.paint({ finish: 'oak', color: '#a97f4f' }), k = h / 1.45;
  b.place([0, 0, 0], 0, () => {
    // Side frames with their arched feet, tied by a deck and a shaft.
    for (const s of [-1, 1]) {
      const x = s * 0.26, side = (z0: number, y0: number, z1: number, y1: number, wide: number): void => bar(b, cast, [x, y0, z0], [x, y1, z1], 0.045, wide);
      side(-0.42, 0.03, 0.42, 0.03, 0.06); b.tube(cast, [[x, 0.05, 0.38], [x, 0.3, 0.26], [x, 0.62, 0.2], [x, 0.86, 0.06]], 0.038, { segments: 7, smooth: 2, taper: (t) => 1.15 - 0.35 * t }); b.tube(cast, [[x, 0.05, -0.38], [x, 0.36, -0.28], [x, 0.7, -0.24], [x, 1.02, -0.2], [x, 1.24, -0.12]], 0.038, { segments: 7, smooth: 2, taper: (t) => 1.15 - 0.4 * t }); side(-0.3, 0.42, 0.24, 0.42, 0.06); side(-0.26, 0.62, 0.21, 0.62, 0.055);
    }
    for (const [y, z] of [[0.42, 0], [0.66, 0.18], [0.92, -0.2]] as const) b.cylinder(steel, [-0.34, y, z], [0.34, y, z], 0.02, { segments: 10 });
    // Bed with its locked type, and the platen facing it with a sheet on its packing.
    b.place([0, 0.86, -0.12], 0, () => { b.box(cast, [-0.23, -0.2, -0.05], [0.23, 0.22, 0], { bevel: 0.01 }); for (const [x0, x1, y0, y1] of [[-0.2, 0.2, 0.17, 0.2], [-0.2, 0.2, -0.17, -0.14], [-0.2, -0.17, -0.14, 0.17], [0.17, 0.2, -0.14, 0.17]] as const) b.box(steel, [x0, y0, 0], [x1, y1, 0.022], LOOSE); for (let i = 0; i < 6; i++) b.box(p.paint(i % 3 === 0 ? { finish: 'copper' } : SLATE), [-0.14, -0.11 + i * 0.042, 0.002], [0.05 + 0.09 * ((i * 7) % 3) / 2, -0.08 + i * 0.042, 0.022], LOOSE); }, { pitch: -14 });
    b.place([0, 0.76, 0.12], 0, () => { b.box(cast, [-0.22, -0.2, -0.045], [0.22, 0.2, 0], { bevel: 0.012 }); }, { pitch: -48 }); b.place([0, 0.76, 0.12], 0, () => { b.box(p.paint(PAPER), [-0.17, -0.15, -0.052], [0.17, 0.15, -0.046], LOOSE); b.box(steel, [-0.2, 0.155, -0.056], [0.2, 0.17, -0.046], LOOSE); }, { pitch: -48 });
    // Ink disc on top, still wet, with the rollers below it.
    b.place([0, 1.26, -0.13], 0, () => { b.lathe(cast, [0, -0.03, 0], [[0, 0], [0.05, 0], [0.19, 0.018], [0.2, 0.022], [0.2, 0.03], [0, 0.03]], 28); b.lathe(p.paint({ finish: 'gloss', color: typeof p.item.ink === 'string' ? p.item.ink : '#c23b2c' }), [0, 0.0006, 0], [[0.186, 0], [0.186, 0.002], [0, 0.002]], 28); }, { pitch: 38 });
    for (const y of [1.06, 1.12]) b.cylinder(p.paint({ finish: 'rubber', color: '#7d2a22' }), [-0.2, y, -0.02], [0.2, y, -0.02], 0.024, { segments: 12 }); for (const s of [-1, 1]) b.tube(steel, [[s * 0.22, 1.14, -0.02], [s * 0.24, 1.0, -0.06], [s * 0.26, 0.7, 0.16]], 0.011, { segments: 6 });
    // Flywheel on its shaft and the treadle.
    b.place([-0.4, 0.62, -0.06], 0, () => { b.lathe(cast, [0, -0.02, 0], [[0.33, 0], [0.38, 0], [0.38, 0.04], [0.33, 0.04], [0.33, 0]], 32); b.cylinder(cast, [0, -0.04, 0], [0, 0.04, 0], 0.045, { segments: 12 }); for (let i = 0; i < 6; i++) { const a = TAU * i / 6; b.tube(cast, [[Math.cos(a) * 0.04, 0, Math.sin(a) * 0.04], [Math.cos(a + 0.5) * 0.2, 0, Math.sin(a + 0.5) * 0.2], [Math.cos(a + 0.62) * 0.34, 0, Math.sin(a + 0.62) * 0.34]], 0.016, { segments: 6, smooth: 2 }); } }, { roll: 90 }); b.cylinder(steel, [-0.44, 0.62, -0.06], [0.3, 0.62, -0.06], 0.022, { segments: 10 });
    b.box(cast, [-0.1, 0.09, 0.22], [0.1, 0.105, 0.52], { ...LOOSE, bevel: 0.004 }); b.tube(cast, [[0, 0.1, 0.24], [0, 0.12, -0.06], [-0.16, 0.42, -0.012]], 0.014, { segments: 6 });
    // Feed board to the right, delivery board to the front left, each with its sheets.
    for (const [x, z, y, n] of [[0.42, 0.24, 0.94, 0.05], [-0.02, 0.46, 0.8, 0.02]] as const) { board(b, wood, [x, z], 0.36, 0.3, 0.012, y - 0.02, y, { corners: 2 }); b.box(p.paint(PAPER), [x - 0.12, y, z - 0.1], [x + 0.12, y + n, z + 0.09], { ...LOOSE, bevel: 0.002 }); b.tube(cast, [[x, y - 0.02, z], [x * 0.75, y - 0.2, z * 0.7], [x > 0.2 ? 0.27 : 0, 0.6, 0.2]], 0.014, { segments: 6 }); }
    b.lathe(brass, [0.26, 0.97, -0.18], [[0.012, 0], [0.014, 0.02], [0.008, 0.03], [0.012, 0.045], [0, 0.05]], 10);
  }, { scale: k });
  b.occluder([-0.3, 0, -0.35], [0.3, h * 0.65, 0.3]);
}

/** A wide-format printer on its stand, a print curling out of it into the cloth basket. */
function plotter(p: Piece): void {
  const { b, w, h, d, item, random, palette } = p, shell = p.paint({ finish: 'plastic', color: '#d5d6d2' }), dark = p.paint(BLACK), metal = p.paint(SLATE), y0 = h - 0.36, x = w / 2, colors = Array.isArray(item.colors) ? item.colors as string[] : ['#f1e6cf', '#d9492f', '#20394b', '#e7ac38', palette.accent];
  for (const s of [-1, 1]) { b.box(metal, [s * (x - 0.2) - 0.03, 0.09, -0.035], [s * (x - 0.2) + 0.03, y0, 0.035], { bevel: 0.006 }); b.box(metal, [s * (x - 0.2) - 0.03, 0.06, -d / 2 + 0.02], [s * (x - 0.2) + 0.03, 0.1, d / 2 - 0.02], { bevel: 0.006 }); } castors(p, w - 0.3, d, 0.06, 0.05); bar(b, metal, [-x + 0.2, 0.3, 0], [x - 0.2, 0.3, 0], 0.03, 0.06);
  // The body in cross-section, run along its length, with darker end housings.
  const section = [[-0.2, 0], [0.16, 0], [0.2, 0.05], [0.2, 0.13], [0.13, 0.24], [0.02, 0.3], [-0.16, 0.3], [-0.2, 0.25]] as const, loft = (x0: number, x1: number, grow: number, brush: typeof shell): void => { const at = (i: number, px: number): Vec3 => { const [z, y] = section[(i + section.length) % section.length]!; return [px, y0 + (y - 0.15) * grow + 0.15, z * grow]; }; for (let i = 0; i < section.length; i++) b.polygon(brush, [at(i, x0), at(i, x1), at(i + 1, x1), at(i + 1, x0)], {}); b.polygon(brush, section.map((_, i) => at(i, x1)).reverse(), {}); b.polygon(brush, section.map((_, i) => at(i, x0)), {}); };
  loft(-x + 0.16, x - 0.24, 1, shell); loft(-x, -x + 0.16, 1.07, dark); loft(x - 0.24, x, 1.07, dark);
  b.box(p.paint(BLACK), [-x + 0.17, y0 + 0.06, 0.196], [x - 0.25, y0 + 0.1, 0.204], LOOSE); b.box(p.paint({ finish: 'gloss', color: '#22282b' }), [-x + 0.2, y0 + 0.2, 0.1], [x - 0.28, y0 + 0.204, 0.17], LOOSE);
  b.place([x - 0.12, y0 + 0.3, 0.1], 0, () => { b.box(dark, [-0.08, -0.05, -0.01], [0.08, 0.05, 0.01], { ...LOOSE, bevel: 0.004 }); b.quad(p.paint({ finish: 'gloss', color: '#87b3c8' }, 'screen'), [-0.065, -0.036, 0.0115], [0.13, 0, 0], [0, 0.072, 0], { bake: false }); }, { pitch: -35 });
  b.cylinder(p.paint(PAPER), [-x + 0.18, y0 + 0.24, -0.25], [x - 0.26, y0 + 0.24, -0.25], 0.06, { segments: 18 }); b.cylinder(dark, [-x + 0.1, y0 + 0.24, -0.25], [x - 0.18, y0 + 0.24, -0.25], 0.026, { segments: 10 });
  // The print: a sheet hanging over the front, its picture in broad bands.
  const pw = w - 0.56, cx = -0.04, fall = (v: number): Vec3 => { const s = v * 0.72; return s < 0.1 ? [0, y0 + 0.08 - s * 0.25, 0.205 + s * 0.9] : [0, y0 + 0.055 - (s - 0.1) * 0.96, 0.295 + 0.05 * Math.sin((s - 0.1) * 4)]; };
  const strip = (u0: number, u1: number, v0: number, v1: number, color: string): void => b.grid(p.paint({ finish: 'paper', color }), 1, Math.max(1, Math.round((v1 - v0) * 10)), (u, v) => { const q = fall(1 - (v0 + (v1 - v0) * v)); return [cx - pw / 2 + pw * (u0 + (u1 - u0) * u), q[1], q[2]]; });
  let v = 0; for (const [i, share] of [0.08, 0.22, 0.16, 0.24, 0.2, 0.1].entries()) { const cut = 0.25 + random() * 0.5, tint = (n: number): string => (i === 0 || i === 5 ? colors[0]! : colors[(i + n) % colors.length]!); strip(0, cut, v, v + share, tint(0)); strip(cut, 1, v, v + share, tint(1)); v += share; }
  b.grid(p.paint({ finish: 'canvas', color: '#3b4144' }, 'thin'), 6, 8, (u, t) => { const a = Math.PI * t; return [-x + 0.22 + (w - 0.44) * u, 0.36 - 0.2 * Math.sin(a), d / 2 - 0.02 - (d - 0.12) * t * 0.72]; }); b.cylinder(metal, [-x + 0.2, 0.36, d / 2 - 0.02], [x - 0.2, 0.36, d / 2 - 0.02], 0.01, { segments: 8 });
}

/** A drying rack: sprung wire trays with a fresh print on most of them. */
function dryingRack(p: Piece): void {
  const { b, w, h, d, random, palette } = p, wire = p.paint(STEEL), n = Math.round((h - 0.2) / 0.055), colors = ['#f1e6cf', '#d9492f', '#20394b', '#e7ac38', '#2f7f78', palette.accent]; castors(p, w, d, 0.07, 0.04);
  for (const s of [-1, 1]) for (const f of [-1, 1]) b.box(p.paint(IRON), [s * (w / 2 - 0.0125) - 0.0125, 0.07, f * (d / 2 - 0.0125) - 0.0125], [s * (w / 2 - 0.0125) + 0.0125, h, f * (d / 2 - 0.0125) + 0.0125], { ...LOOSE, bevel: 0.002 });
  for (let i = 0; i < n; i++) { const y = 0.14 + i * 0.055; for (const z of [-d / 2 + 0.02, d / 2 - 0.02]) b.box(wire, [-w / 2 + 0.02, y, z - 0.003], [w / 2 - 0.02, y + 0.006, z + 0.003], LOOSE); for (let k = 1; k < 5; k++) { const x = -w / 2 + k * w / 5; b.box(wire, [x - 0.0015, y + 0.001, -d / 2 + 0.02], [x + 0.0015, y + 0.004, d / 2 - 0.02], { ...LOOSE, skip: ['B', 'N', 'S'] }); }
    if (random() < 0.72) { const c = pick(random, colors), dx = vary(random, 0, 0.02), pw = w - 0.12, pd = d * 0.82; b.box(p.paint(PAPER), [dx - pw / 2, y + 0.006, -pd / 2 + 0.05], [dx + pw / 2, y + 0.008, pd / 2 + 0.05], LOOSE); b.box(p.paint({ finish: 'paper', color: c }), [dx - pw / 2 + 0.03, y + 0.008, -pd / 2 + 0.08], [dx + pw / 2 - 0.03, y + 0.0092, pd / 2 + 0.02], { ...LOOSE, skip: ['B'] }); } }
  b.occluder([-w / 2, 0.12, -d / 2], [w / 2, h, d / 2]);
}

/** What a bench holds while a sheet is being cut: a green mat, steel rule, knife, a fan of swatches and offcuts. */
function cuttingKit(p: Piece): void {
  const { b, w, d, random, palette } = p, mw = Math.min(0.9, w * 0.62), md = Math.min(0.6, d), swatch = ['#c8412f', '#e0763a', '#e7ac38', '#7f9a55', '#2f7f78', '#27507a', '#5b4a7a', palette.accent];
  b.box(p.paint({ finish: 'rubber', color: '#2f6b57' }), [-w / 2, 0, -md / 2], [-w / 2 + mw, 0.004, md / 2], { ...LOOSE, bevel: 0.001 }); const line = p.paint({ finish: 'paper', color: '#a9cbb4' }), cells = Math.round(mw / 0.05);
  for (let i = 1; i < cells; i++) b.quad(line, [-w / 2 + i * mw / cells - 0.0006, 0.0052, md / 2 - 0.02], [0.0012, 0, 0], [0, 0, -md + 0.04], { bake: false }); for (let i = 1; i < md / 0.05; i++) b.quad(line, [-w / 2 + 0.02, 0.0052, -md / 2 + i * 0.05 + 0.0006], [mw - 0.04, 0, 0], [0, 0, -0.0012], { bake: false });
  b.place([-w / 2 + mw * 0.46, 0.0055, 0], 14, () => { b.box(p.paint(PAPER), [-0.15, 0, -0.21], [0.15, 0.002, 0.21], LOOSE); b.box(p.paint({ finish: 'paper', color: palette.accent }), [-0.13, 0.002, -0.19], [0.13, 0.0032, 0.02], { ...LOOSE, skip: ['B'] }); }); b.place([-w / 2 + mw * 0.72, 0.009, 0.02], 14, () => b.box(p.paint(STEEL), [-0.016, 0, -0.26], [0.016, 0.002, 0.26], LOOSE));
  b.place([-w / 2 + mw * 0.86, 0.006, 0.08], -28, () => { b.box(p.paint(painted('#e0a92f')), [-0.009, 0, -0.07], [0.009, 0.014, 0.06], { ...LOOSE, bevel: 0.003 }); b.box(p.paint(STEEL), [-0.005, 0.004, -0.1], [0.005, 0.006, -0.07], LOOSE); });
  b.place([w / 2 - (w - mw) * 0.45, 0.001, md * 0.28], 0, () => { for (let i = 0; i < swatch.length; i++) b.place([0, i * 0.0022, 0], 42 - i * 12, () => { b.box(p.paint({ finish: 'paper', color: swatch[i]! }), [-0.024, 0, -0.2], [0.024, 0.002, 0.012], LOOSE); }); b.cylinder(p.paint(BRASS), [0, 0, 0], [0, 0.021, 0], 0.006, { segments: 8 }); });
  for (let i = 0; i < 5; i++) b.place([w / 2 - (w - mw) * (0.2 + random() * 0.6), 0.001 + i * 0.001, -md * (0.1 + random() * 0.35)], random() * 180, () => b.box(p.paint({ finish: 'paper', color: pick(random, swatch) }), [-0.01 - random() * 0.03, 0, -0.08], [0.01 + random() * 0.02, 0.0012, 0.08], LOOSE));
}

/** An opened battery pack beside its tester, with leads, spare cells, a soldering iron in its stand and a small meter. */
function batteryKit(p: Piece): void {
  const { b, w, d } = p, red = p.paint({ finish: 'plastic', color: '#b8322a' }), black = p.paint(BLACK), cell = p.paint({ finish: 'plastic', color: '#3f7f8f' }), nickel = p.paint(STEEL);
  b.box(p.paint({ finish: 'rubber', color: '#35505c' }), [-w / 2, 0, -d / 2], [w / 2, 0.003, d / 2], { ...LOOSE, bevel: 0.001 });
  b.place([-w * 0.26, 0.003, 0], 8, () => { board(b, black, [0, 0], 0.27, 0.19, 0.014, 0, 0.022, { corners: 3, bake: false }); for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const x = -0.105 + i * 0.03, z = -0.066 + j * 0.033; b.cylinder(cell, [x, 0.02, z], [x, 0.074, z], 0.0132, { segments: 8, bevel: 0 }); } for (let i = 0; i < 8; i += 2) b.box(nickel, [-0.11 + i * 0.03, 0.0742, -0.075], [-0.07 + i * 0.03, 0.0752, 0.075], LOOSE); });
  b.place([w * 0.16, 0.003, -d * 0.16], -6, () => { b.box(p.paint(SLATE), [-0.12, 0.006, -0.08], [0.12, 0.105, 0.08], { ...LOOSE, bevel: 0.008 }); b.place([-0.035, 0.06, 0.081], 0, () => b.quad(p.paint({ finish: 'gloss', color: '#6fb7a8' }, 'screen'), [-0.055, -0.026, 0.001], [0.11, 0, 0], [0, 0.052, 0], { bake: false })); for (const [y, c] of [[0.078, '#d8452f'], [0.046, '#e9e6de']] as const) b.cylinder(p.paint({ finish: 'plastic', color: c }), [0.075, y, 0.08], [0.075, y, 0.092], 0.012, { segments: 10 }); b.quad(p.paint({ finish: 'gloss', color: '#5bd98a' }, 'led'), [0.045, 0.082, 0.0812], [0.006, 0, 0], [0, 0.004, 0], { bake: false }); });
  for (const [c, z, z1] of [[red, 0.03, 0.02], [black, 0.05, 0.05]] as const) b.tube(c, [[w * 0.12, 0.03, d * 0.02], [w * 0.02, 0.012, d * 0.2 + z], [-w * 0.1, 0.02, d * 0.16 + z1], [-w * 0.18, 0.08, 0.03 + z1 * 0.6]], 0.0032, { segments: 5, smooth: 3 });
  b.place([w * 0.39, 0.003, d * 0.1], 0, () => { b.box(black, [-0.04, 0, -0.05], [0.04, 0.03, 0.05], { ...LOOSE, bevel: 0.006 }); b.tube(nickel, Array.from({ length: 22 }, (_, i): Vec3 => { const a = i * 0.9; return [Math.cos(a) * 0.014, 0.034 + i * 0.0032, Math.sin(a) * 0.014 - i * 0.002]; }), 0.0016, { segments: 3, caps: false }); b.cylinder(p.paint({ finish: 'rubber', color: '#d9782f' }), [0, 0.1, -0.05], [0, 0.17, -0.1], 0.011, { segments: 8 }); });
  for (let i = 0; i < 5; i++) b.place([w * 0.02 + i * 0.024, 0.0165, d * 0.36], 0, () => b.cylinder(cell, [0, 0, -0.0325], [0, 0, 0.0325], 0.0132, { segments: 9, bevel: 0 }));
}

/** A rolling-road rig: a wheel on a drum in an extrusion frame, with its meter box. */
function testRig(p: Piece): void {
  const { b, w, h, d } = p, rail = p.paint(ALLOY), dark = p.paint(BLACK), s = 0.04, x = w / 2, z = d / 2, beam = (a: Vec3, c: Vec3): void => b.box(rail, [Math.min(a[0], c[0]) - s / 2, Math.min(a[1], c[1]) - s / 2, Math.min(a[2], c[2]) - s / 2], [Math.max(a[0], c[0]) + s / 2, Math.max(a[1], c[1]) + s / 2, Math.max(a[2], c[2]) + s / 2], { ...LOOSE, bevel: 0.003 });
  castors(p, w, d, 0.07, s / 2 + 0.01); const y0 = 0.09, y1 = 0.62;
  for (const e of [-1, 1]) for (const f of [-1, 1]) beam([e * (x - s / 2), y0, f * (z - s / 2)], [e * (x - s / 2), f < 0 ? h - s / 2 : y1, f * (z - s / 2)]);
  for (const y of [y0, y1]) { for (const f of [-1, 1]) beam([-x + s * 1.5, y, f * (z - s / 2)], [x - s * 1.5, y, f * (z - s / 2)]); for (const e of [-1, 1]) beam([e * (x - s / 2), y, -z + s * 1.5], [e * (x - s / 2), y, z - s * 1.5]); } beam([-x + s * 1.5, h - s / 2, -z + s / 2], [x - s * 1.5, h - s / 2, -z + s / 2]);
  b.cylinder(p.paint(STEEL), [-0.12, 0.3, 0], [0.12, 0.3, 0], 0.13, { segments: 24, bevel: 0.006 }); b.cylinder(dark, [0.12, 0.3, 0], [0.3, 0.3, 0], 0.085, { segments: 16, bevel: 0.006 }); b.cylinder(p.paint(STEEL), [-x + 0.06, 0.3, 0], [x - 0.06, 0.3, 0], 0.014, { segments: 8 });
  b.place([0, 0.755, 0], 0, () => wheel(p, 0.33)); for (const e of [-1, 1]) b.tube(p.paint(painted(p.palette.accent)), [[e * 0.07, 0.755, 0], [e * 0.08, 0.95, -z * 0.6], [e * 0.05, h - 0.04, -z + s]], 0.014, { segments: 7 }); b.cylinder(dark, [-0.05, 0.755, 0], [0.05, 0.755, 0], 0.075, { segments: 18, bevel: 0.006 });
  b.place([x - 0.17, y1 + 0.17, z - 0.12], -14, () => { b.box(p.paint(SLATE), [-0.12, -0.15, -0.09], [0.12, 0.12, 0], { ...LOOSE, bevel: 0.008 }); b.place([0, 0.03, 0.003], 0, () => display(p, 0.19, 0.12, { thick: 0.012 })); for (let i = 0; i < 3; i++) b.cylinder(p.paint({ finish: 'plastic', color: ['#d8452f', '#e0a92f', '#e9e6de'][i]! }), [-0.06 + i * 0.06, -0.1, 0], [-0.06 + i * 0.06, -0.1, 0.012], 0.013, { segments: 10 }); });
  b.tube(p.paint({ finish: 'plastic', color: '#d9782f' }), [[0.05, 0.72, 0.03], [0.2, 0.62, 0.14], [x - 0.24, 0.645, z - 0.18], [x - 0.17, 0.7, z - 0.15]], 0.006, { segments: 6, smooth: 3 });
}

/** A striped line taped on the floor along `w`. */
function hazardLine(p: Piece): void {
  const { b, w, d } = p, y = 0.0022, n = Math.round(w / (d * 2)), step = w / n, dark = p.paint({ finish: 'rubber', color: '#26282a' }), gold = p.paint({ finish: 'rubber', color: '#d9a92c' });
  for (let i = 0; i < n * 2; i++) { const x0 = -w / 2 + i * step / 2, x1 = x0 + step / 2, slant = Math.min(d, step / 2), clip = (v: number): number => Math.min(w / 2, Math.max(-w / 2, v)); b.polygon(i % 2 === 0 ? gold : dark, [[clip(x0), y, d / 2], [clip(x1), y, d / 2], [clip(x1 + slant), y, -d / 2], [clip(x0 + slant), y, -d / 2]], { bake: false }); }
  b.polygon(gold, [[-w / 2, y, d / 2 - 0.0001], [-w / 2 + Math.min(d, step / 2), y, -d / 2], [-w / 2, y, -d / 2]], { bake: false });
}

export const workshop: PieceSet = {
  'cargo-bike': { size: [0.68, 1.12, 2.5], build: cargoBike },
  'roof-truss': { size: [9.8, 1.5, 0.13], mount: 'ceiling', build: roofTruss },
  'sawhorse-set': { size: [2.6, 0.86, 0.72], build: sawhorses },
  'table-saw': { size: [1.35, 0.9, 0.86], build: tableSaw },
  'timber-stack': { size: [2.4, 0.5, 0.7], build: timberStack },
  'leaning-sash': { size: [1.1, 1.7, 0.4], build: leaningSash },
  'platen-press': { size: [1.0, 1.45, 1.05], build: platenPress },
  plotter: { size: [1.75, 1.2, 0.72], build: plotter },
  'drying-rack': { size: [0.72, 1.35, 0.52], build: dryingRack },
  'cutting-kit': { size: [1.4, 0.03, 0.6], mount: 'top', build: cuttingKit },
  'battery-kit': { size: [0.9, 0.18, 0.45], mount: 'top', build: batteryKit },
  'test-rig': { size: [1.1, 1.3, 0.7], build: testRig },
  'hazard-line': { size: [3, 0.01, 0.1], mount: 'rug', build: hazardLine },
  'work-van': { size: [2.0, 2.35, 5.2], build: workVan },
};
