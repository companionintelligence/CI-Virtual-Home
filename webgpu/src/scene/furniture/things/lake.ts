import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { bit, board, BRASS, cloth, cord, enamel, frame, front, hoop, IRON, letters, LOOSE, lying, num, oneOf, outward, paint, paper, rope, RUBBER, sideways, spreadOut, STEEL, str, TAU, texts, wood, words } from './make';
import type { Builders } from './index';

const BRONZE = { finish: 'brass', color: '#5f7a63' } as const, ORANGE = '#d9622b', PINE = '#c9a56e', WHITE = '#eeebe0';

/** A heavy black microscope with brass wheels: a horseshoe foot, a bent arm, a stage, three lenses on their nosepiece. `mitten` colors the knitted cap over its eyepiece, false leaves it bare. */
function microscope(p: Piece): void {
  const { b, w, h, d } = p, black = enamel('#1d1e20'), brush = p.paint(black), brass = p.paint(BRASS), top = h * 0.97, mitten = p.item.mitten === false ? null : str(p.item.mitten, '#b5483a');
  for (const s of [-1, 1]) b.box(brush, [s * w * 0.27 - w * 0.13, 0, -d * 0.42], [s * w * 0.27 + w * 0.13, h * 0.055, d * 0.46], { bevel: 0.006 });
  b.box(brush, [-w * 0.4, 0, -d * 0.48], [w * 0.4, h * 0.07, -d * 0.2], { bevel: 0.007 });
  b.tube(brush, [[0, h * 0.06, -d * 0.3], [0, h * 0.3, -d * 0.36], [0, h * 0.56, -d * 0.36], [0, h * 0.68, -d * 0.18], [0, h * 0.7, 0]], w * 0.09, { segments: 14, smooth: 4 });
  b.box(brush, [-w * 0.34, h * 0.33, -d * 0.24], [w * 0.34, h * 0.355, d * 0.3], { bevel: 0.003 }); bit(p, { finish: 'gloss', color: '#cfd8d6' }, [-w * 0.3, h * 0.356, d * 0.01], [w * 0.3, h * 0.36, d * 0.12]);
  for (const s of [-1, 1]) for (const [y, z, r] of [[0.5, -0.34, 0.11], [0.42, -0.33, 0.07]] as const) sideways(b, [s * w * 0.24, h * y, d * z], () => b.lathe(brass, [0, -0.007, 0], [[0, 0], [w * r, 0], [w * r * 1.04, 0.003], [w * r * 1.04, 0.011], [w * r, 0.014], [0, 0.014]], 24, 20));
  sideways(b, [0, h * 0.5, -d * 0.34], () => b.cylinder(brass, [0, -w * 0.25, 0], [0, w * 0.25, 0], w * 0.03, { segments: 10, bevel: 0 }));
  b.lathe(brush, [0, 0, 0], [[w * 0.11, h * 0.54], [w * 0.13, h * 0.56], [w * 0.13, h * 0.7], [w * 0.1, h * 0.72], [w * 0.095, h * 0.86]], 24); b.lathe(brass, [0, 0, 0], [[w * 0.1, h * 0.85], [w * 0.115, h * 0.86], [w * 0.115, h * 0.875], [w * 0.085, h * 0.885], [w * 0.085, top], [0, top]], 24);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + Math.PI / 2, r = i === 0 ? 0 : w * 0.09; b.cylinder(brass, [Math.cos(a) * r, h * (i === 0 ? 0.39 : 0.44), Math.sin(a) * r], [Math.cos(a) * r * 0.7, h * 0.55, Math.sin(a) * r * 0.7], w * 0.045, { segments: 12, bevel: 0.001 }); }
  // The mirror under the stage, on an arm from the limb.
  outward(b, [0, h * 0.18, 0], () => b.lathe(p.paint({ finish: 'gloss', color: '#dfe7e8' }), [0, 0, 0], [[0, 0], [w * 0.14, 0], [w * 0.14, 0.004], [0, 0.005]], 24, 30)); b.cylinder(brass, [0, h * 0.18, -d * 0.3], [0, h * 0.18, 0.001], w * 0.022, { segments: 8, bevel: 0 });
  if (mitten) { b.ellipsoid(p.paint(cloth(mitten, 'wool')), [0, h * 0.94, 0], [w * 0.17, h * 0.06, w * 0.15], { segments: 16 }); b.ellipsoid(p.paint(cloth(mitten, 'wool')), [w * 0.17, h * 0.915, 0.005], [w * 0.06, h * 0.035, w * 0.055], { segments: 10 }); }
}

/** A rack of clear tubes full of striped mud, the lake's own diary, with flags of tape at some of the stripes. `text` is what they say, from the top down. */
function mudCores(p: Piece): void {
  const { b, w, h, d } = p, n = Math.max(3, Math.round(num(p.item.n, w / 0.13))), oak = wood('#8c6a45'), r = Math.min(0.034, w / n * 0.33), low = 0.12, high = h - 0.05, tones = ['#6f6b62', '#26241f', '#8b8577', '#4a443a', '#a39a85', '#35322c'], said = texts(p.item.text, ['me', 'flood', 'salt']);
  for (const s of [-1, 1]) board(p, oak, [s * (w / 2 - 0.02) - 0.02, 0, -d / 2], [s * (w / 2 - 0.02) + 0.02, h, d / 2], 0.004, true);
  for (const [y, t] of [[0.07, 0.03], [h * 0.52, 0.02], [h * 0.86, 0.02]] as const) for (const z of y < 0.1 ? [0] : [-1, 1]) board(p, oak, z === 0 ? [-w / 2 + 0.04, y, -d / 2 + 0.01] : [-w / 2 + 0.04, y, z * (r + 0.014) - 0.01], z === 0 ? [w / 2 - 0.04, y + t, d / 2 - 0.01] : [w / 2 - 0.04, y + t + 0.03, z * (r + 0.014) + 0.01]);
  board(p, oak, [-w / 2 + 0.04, h - 0.03, -d / 2 + 0.02], [w / 2 - 0.04, h, d / 2 - 0.02]);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + 0.05 + (w - 0.1) * (i + 0.5) / n, full = low + (high - low) * (0.72 + p.random() * 0.18);
    for (let y = low, k = Math.floor(p.random() * 6); y < full - 0.004; k++) { const to = Math.min(full, y + 0.016 + Math.pow(p.random(), 2) * 0.15); b.cylinder(p.paint({ finish: 'gloss', color: tones[k % tones.length]! }), [x, y, 0], [x, to, 0], r, { segments: 14, bevel: 0, caps: to >= full - 0.004, ...LOOSE }); y = to; }
    for (const [y0, y1] of [[low - 0.02, low + 0.012], [high - 0.016, high]] as const) b.cylinder(p.paint(STEEL), [x, y0, 0], [x, y1, 0], r + 0.004, { segments: 14, bevel: 0.001 });
    for (const s of [-1, 1]) b.cylinder(p.paint({ finish: 'gloss', color: '#cfdcd8' }), [x + s * r * 0.9, full, 0], [x + s * r * 0.9, high - 0.014, 0], 0.0016, { segments: 5, bevel: 0, ...LOOSE });
    if (i === Math.floor(n / 2)) said.forEach((text, k) => { const y = full - 0.02 - (full - low) * 0.55 * k / Math.max(1, said.length - 1) * 0.8; front(b, words(p, 'pencil', text, ['#f3ead0', '#3a3630'], 2.2), [x + r + 0.028, y, r * 0.55], 0.06, 0.027); });
  }
}

/** A white slatted hut for thermometers, on short legs, its door open on a hook: it lets the air through and keeps hands out. What stands in it goes on the same place, 0.07 m up. */
function weatherHut(p: Piece): void {
  const { b, w, h, d } = p, white = { finish: 'paintedWood', color: str(p.item.color, WHITE) } as const, brush = p.paint(white), x = w / 2 - 0.03, z = d / 2 - 0.03, y0 = 0.05, y1 = h - 0.07;
  for (const s of [-1, 1]) for (const e of [-1, 1]) board(p, white, [s * x - 0.013, 0, e * z - 0.013], [s * x + 0.013, y1, e * z + 0.013], 0.002, true);
  board(p, white, [-x, y0, -z], [x, y0 + 0.018, z]);
  const slats = Math.max(5, Math.round((y1 - y0 - 0.05) / 0.032)), blind = (long: number): void => { for (let i = 0; i < slats; i++) b.place([0, y0 + 0.04 + (y1 - y0 - 0.06) * i / slats, 0], 0, () => b.box(brush, [-long / 2, -0.002, -0.014], [long / 2, 0.003, 0.014], LOOSE), { pitch: 38 }); };
  b.place([0, 0, -z], 180, () => blind(2 * x - 0.02)); for (const s of [-1, 1]) b.place([s * x, 0, 0], s * 90, () => blind(2 * z - 0.02));
  // Its roof falls to the back, with air under it.
  board(p, white, [-x - 0.013, y1 - 0.02, z - 0.013], [x + 0.013, y1 + 0.004, z + 0.013]);
  b.place([0, y1 + 0.03, 0], 0, () => b.box(brush, [-w / 2, 0, -d / 2 + 0.003], [w / 2, 0.016, d / 2 - 0.003], { bevel: 0.003 }), { pitch: -5 });
  b.place([-x + 0.012, 0, z + 0.014], -92, () => { b.place([x * 0.94, 0, 0], 0, () => blind(2 * x - 0.08)); for (const s of [0.014, 2 * x - 0.06]) b.box(brush, [s - 0.012, y0 + 0.02, -0.01], [s + 0.012, y1 - 0.03, 0.01], { bevel: 0.002, upright: true }); });
}

/** Life jackets with cork collars on hooks one below the other, each smaller than the one above it. */
function lifeJackets(p: Piece): void {
  const { b, w, h, d } = p, n = Math.max(1, Math.round(num(p.item.n, 3))), color = str(p.item.color, ORANGE), sizes = Array.from({ length: n }, (_, i) => 1 - 0.55 * i / Math.max(1, n - 1)), sum = sizes.reduce((q, s) => q + s, 0);
  board(p, wood(PINE, 'pine'), [-0.045, 0, -d / 2], [0.045, h, -d / 2 + 0.02], 0.003, true);
  let y = h - 0.03;
  sizes.forEach((s, i) => {
    const tall = (h - 0.05) * s / sum, wide = Math.min(w, 0.48 * s + 0.02), deep = (d - 0.05) * (0.6 + 0.4 * s), z = -d / 2 + 0.03 + deep / 2, skin = p.paint(cloth(color, 'canvas')), cork = p.paint({ finish: 'canvas', color: '#c08a55' }), foot = y - tall + 0.03;
    b.tube(p.paint(BRASS), [[0, y - 0.03, -d / 2 + 0.02], [0, y - 0.045, -d / 2 + 0.06], [0, y - 0.015, -d / 2 + 0.075]], 0.005, { segments: 8, smooth: 3 });
    // Two halves of a chest with stitched pockets, a collar over them, webbing around.
    for (const e of [-1, 1]) for (let k = 0; k < 3; k++) { const t = (tall - 0.03) * 0.76 / 3; b.box(skin, [e * wide * 0.27 - wide * 0.225, foot + t * k + 0.002, z - deep / 2], [e * wide * 0.27 + wide * 0.225, foot + t * (k + 1) - 0.002, z + deep / 2 - (k === 2 ? 0.01 : 0)], { bevel: Math.min(0.02, deep * 0.28, t * 0.3) }); }
    b.tube(cork, Array.from({ length: 13 }, (_, k): Vec3 => { const a = Math.PI * k / 12; return [-Math.cos(a) * wide * 0.21, foot + tall * 0.7 + Math.sin(a) * tall * 0.2, z + deep * (0.12 - 0.2 * Math.sin(a))]; }), Math.min(0.03, deep * 0.26) * (0.6 + 0.4 * s), { segments: 10 });
    const belt = foot + tall * 0.24; b.box(p.paint(cloth('#e6dfca', 'canvas')), [-wide / 2 + 0.002, belt - 0.012, z - deep / 2 + 0.004], [wide / 2 - 0.002, belt + 0.012, z + deep / 2 + 0.004], { ...LOOSE, bevel: 0.002 }); bit(p, BRASS, [-0.016, belt - 0.014, z + deep / 2 + 0.003], [0.016, belt + 0.014, z + deep / 2 + 0.008]);
    if (i === 0) b.box(p.paint(cloth('#b9502a', 'canvas')), [wide * 0.17, foot + tall * 0.4, z + deep / 2 - 0.002], [wide * 0.36, foot + tall * 0.54, z + deep / 2 + 0.002], LOOSE);
    y -= tall + 0.005;
  });
}

/** A bronze bell on an iron arm at a post, with a rope that is frayed low down. `sock` ties a sock over its clapper. */
function bellPost(p: Piece): void {
  const { b, w, h } = p, post = p.paint({ finish: 'oak', color: '#6d6455' }), iron = p.paint(IRON), x = -w / 2 + 0.07, reach = w / 2 - 0.15, y = h - 0.14, r = 0.13;
  b.box(post, [x - 0.065, 0, -0.065], [x + 0.065, h - 0.03, 0.065], { bevel: 0.008, upright: true }); b.box(p.paint(STEEL), [x - 0.07, h - 0.03, -0.07], [x + 0.07, h, 0.07], { bevel: 0.004 });
  b.tube(iron, [[x + 0.05, y, 0], [reach + 0.03, y, 0]], 0.012, { segments: 8 }); b.tube(iron, [[x + 0.06, y - 0.26, 0], [reach * 0.35, y - 0.012, 0]], 0.009, { segments: 8 });
  b.lathe(p.paint(BRONZE), [reach, y - 0.27, 0], [[r - 0.01, 0.004], [r, 0], [r * 1.02, 0.01], [r * 0.82, 0.05], [r * 0.7, 0.12], [r * 0.62, 0.18], [r * 0.4, 0.215], [0.02, 0.225], [0.02, 0.26], [0, 0.262]], 32); b.lathe(p.paint({ finish: 'blackMetal', color: '#2f332c' }), [reach, y - 0.27, 0], [[0, 0.2], [r * 0.55, 0.17], [r * 0.7, 0.06], [r - 0.012, 0.004]], 32);
  if (p.item.sock) b.ellipsoid(p.paint(cloth(str(p.item.sock, '#6b7f91'), 'wool')), [reach, y - 0.28, 0], [0.036, 0.07, 0.034], { segments: 14 }); else b.cylinder(iron, [reach, y - 0.3, 0], [reach, y - 0.1, 0], 0.011, { segments: 10, bevel: 0.002 });
  const end = Math.max(0.5, y - 1.05); rope(p, [[reach, y - 0.3, 0], [reach + 0.012, (y + end) / 2, 0.01], [reach, end, 0]], 0.0075); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; cord(p, [[reach, end + 0.004, 0], [reach + Math.cos(a) * 0.02, end - 0.05, Math.sin(a) * 0.02]], 0.0022, { finish: 'canvas', color: '#cdbb94' }, 1); }
}

/** A dog's lead on a nail: leather, a brass hook, a loop for a hand. */
function dogLead(p: Piece): void {
  const { b, w, h, d } = p, red = { finish: 'leather', color: str(p.item.color, '#9c2f27') } as const, z = -d / 2 + 0.014, x = w * 0.32;
  outward(b, [0, h - 0.02, -d / 2], () => b.cylinder(p.paint(IRON), [0, 0, 0], [0, d * 0.8, 0], 0.004, { segments: 8, bevel: 0.001 }));
  b.tube(p.paint(red), [[0, h - 0.014, z], [x, h - 0.09, z], [x * 0.9, h * 0.62, z], [0, h * 0.5, z + 0.004], [-x * 0.9, h * 0.62, z], [-x, h - 0.09, z], [0, h - 0.014, z + 0.006]], 0.0055, { segments: 8, smooth: 5 });
  b.tube(p.paint(red), [[0, h - 0.014, z + 0.01], [x * 0.5, h * 0.7, z + 0.01], [x * 0.35, h * 0.3, z + 0.004], [x * 0.3, 0.07, z]], 0.0055, { segments: 8, smooth: 5 });
  b.tube(p.paint(BRASS), [[x * 0.3, 0.075, z], [x * 0.3, 0.05, z], [x * 0.3 + 0.012, 0.03, z], [x * 0.3, 0.012, z], [x * 0.3 - 0.012, 0.026, z]], 0.0036, { segments: 8, smooth: 4 });
}

/** A white disc as large as a dinner plate on a knotted line, for seeing how deep one can see; a red rag marks ten metres. */
function whiteDisc(p: Piece): void {
  const { b, w, h, d } = p, r = w / 2 - 0.005, z = -d / 2;
  outward(b, [0, r, z + 0.012], () => { b.lathe(p.paint(enamel('#f1f1ec')), [0, 0, 0], [[0, 0], [r - 0.002, 0], [r, 0.002], [r, 0.005], [r - 0.002, 0.007], [0, 0.007]], 40, 26); b.lathe(p.paint(STEEL), [0, 0.007, 0], [[0.014, 0], [0.012, 0.008], [0, 0.009]], 14); });
  b.tube(p.paint(BRASS), [[0, h - 0.03, z], [0, h - 0.045, z + 0.045], [0, h - 0.015, z + 0.055]], 0.005, { segments: 8, smooth: 3 });
  rope(p, [[0, r, z + 0.024], [0.01, r * 1.7, z + 0.03], [0, h - 0.04, z + 0.035]], 0.003);
  for (let k = 0; k < 4; k++) { const e = w * (0.2 + 0.03 * k), low = h - 0.2 - 0.022 * k; b.tube(p.paint({ finish: 'canvas', color: '#d3c7a6' }), Array.from({ length: 15 }, (_, i): Vec3 => { const a = i / 14 * TAU - Math.PI / 2; return [Math.cos(a) * e * -0.9, (h - 0.04 + low) / 2 - Math.sin(a) * (h - 0.04 - low) / 2, z + 0.028 + 0.006 * k]; }), 0.003, { segments: 5 }); }
  b.box(p.paint(cloth('#b5342b')), [w * 0.12, h - 0.3, z + 0.05], [w * 0.24, h - 0.2, z + 0.054], LOOSE);
}

/** A guard of iron mesh around a fire, as high as a child. */
function fireGuard(p: Piece): void {
  const { b, w, h, d } = p, iron = p.paint(IRON), x = w / 2 - 0.012, z0 = -d / 2 + 0.012, z1 = d / 2 - 0.012, corners: Vec3[] = [[-x, 0, z0], [-x, 0, z1], [x, 0, z1], [x, 0, z0]], up = (q: Vec3, y: number): Vec3 => [q[0], y, q[2]];
  for (const y of [0.03, h - 0.012]) b.tube(iron, corners.map((q) => up(q, y)), 0.009, { segments: 8 });
  for (const q of corners) b.cylinder(iron, up(q, 0), up(q, h - 0.005), 0.009, { segments: 8, bevel: 0.001 });
  for (let i = 0; i < 3; i++) {
    const q = corners[i]!, t = corners[i + 1]!, long = Math.hypot(t[0] - q[0], t[2] - q[2]), n = Math.round(long / 0.042), m = Math.round((h - 0.05) / 0.042);
    for (let k = 1; k < n; k++) { const s = k / n; b.tube(iron, [[q[0] + (t[0] - q[0]) * s, 0.03, q[2] + (t[2] - q[2]) * s], [q[0] + (t[0] - q[0]) * s, h - 0.012, q[2] + (t[2] - q[2]) * s]], 0.0016, { segments: 4, caps: false }); }
    for (let k = 1; k < m; k++) { const y = 0.03 + (h - 0.042) * k / m; b.tube(iron, [up(q, y), up(t, y)], 0.0016, { segments: 4, caps: false }); }
  }
}

const SPOONS = ['#c99a5f', '#b9864c', '#d8b078', '#a8743f'] as const;
/** A wooden spoon that lies along x, its bowl at +X. */
function spoon(p: Piece, long: number, tone: string): void {
  const { b } = p, brush = p.paint(wood(tone, 'pine')), r = long * 0.017;
  b.tube(brush, [[-long / 2, 0, 0], [long * 0.24, 0, 0]], r, { segments: 6, taper: (t) => 1.2 - t * 0.3 }); b.ellipsoid(brush, [long * 0.35, 0, 0], [long * 0.15, r * 1.15, long * 0.085], { segments: 9 });
}

/** A swan that looks to its front. `pose`: `swims` with its neck up, `looks` down at somebody small, `sleeps` with its head on its back. It floats with its lowest 0.07 m under water. */
function swan(p: Piece): void {
  const { b, d } = p, pose = oneOf(p, 'pose', ['swims', 'looks', 'sleeps']), color = str(p.item.color, '#f1efe7'), coat = p.paint(cloth(color)), wing = p.paint(cloth('#e4e1d6')), orange = p.paint({ finish: 'leather', color: '#d8762f' }), black = p.paint({ finish: 'leather', color: '#1b1a19' });
  const cuts = [[-0.56, 0.285, 0.006, 0.012], [-0.47, 0.255, 0.032, 0.07], [-0.34, 0.215, 0.1, 0.135], [-0.18, 0.192, 0.158, 0.19], [0, 0.186, 0.182, 0.212], [0.16, 0.188, 0.178, 0.203], [0.28, 0.2, 0.148, 0.165], [0.36, 0.222, 0.1, 0.112], [0.41, 0.246, 0.045, 0.05], [0.432, 0.256, 0.003, 0.003]] as const, last = cuts.length - 1;
  const soft = (k: 0 | 1 | 2 | 3, q: number): number => { const i = Math.min(last - 1, Math.floor(q)), t = q - i, at = (v: number): number => cuts[Math.max(0, Math.min(last, v))]![k], [e, f, g, j] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; return 0.5 * (2 * f + (g - e) * t + (2 * e - 5 * f + 4 * g - j) * t * t + (3 * f - e - 3 * g + j) * t * t * t); };
  b.place([0, 0, 0], 270, () => {
    b.grid(coat, b.segments(18, 10), b.segments(16, 9), (u, v) => { const a = u * TAU, q = v * last; return [soft(0, q), soft(1, q) + Math.sin(a) * Math.max(0.002, soft(2, q)), -Math.cos(a) * Math.max(0.002, soft(3, q))]; }, { closed: true });
    const neck: readonly Vec3[] = pose === 'sleeps' ? [[0.2, 0.19, 0], [0.31, 0.26, 0], [0.37, 0.35, 0.01], [0.33, 0.44, 0.03], [0.2, 0.465, 0.05], [0.06, 0.44, 0.06]] : pose === 'looks' ? [[0.25, 0.15, 0], [0.325, 0.23, 0], [0.385, 0.325, 0], [0.415, 0.44, 0], [0.4, 0.56, 0], [0.41, 0.655, 0], [0.455, 0.72, 0], [0.525, 0.715, 0], [0.555, 0.67, 0]] : [[0.25, 0.15, 0], [0.32, 0.23, 0], [0.37, 0.325, 0], [0.385, 0.44, 0], [0.355, 0.56, 0], [0.335, 0.67, 0], [0.342, 0.77, 0], [0.38, 0.845, 0], [0.445, 0.866, 0]];
    b.tube(coat, neck, 0.05, { segments: 10, smooth: 4, taper: (t) => (t < 0.4 ? 1.95 - t * 2.65 : 0.89 - (t - 0.4) * 0.5) });
    const e = neck[neck.length - 1]!, low = pose === 'looks' ? -62 : pose === 'sleeps' ? 186 : -14;
    b.place(e, 0, () => {
      b.ellipsoid(coat, [0.012, 0.004, 0], [0.058, 0.037, 0.033], { segments: 14 });
      if (pose === 'sleeps') return;
      b.tube(orange, [[0.05, 0, 0], [0.095, -0.006, 0], [0.135, -0.012, 0]], 0.0195, { segments: 8, smooth: 2, taper: (t) => 1 - t * 0.42 }); b.ellipsoid(black, [0.058, 0.017, 0], [0.018, 0.014, 0.013], { segments: 8 });
      for (const s of [-1, 1]) b.ellipsoid(black, [0.034, 0.009, s * 0.026], [0.018, 0.006, 0.006], { segments: 6 });
    }, { roll: low });
    // Wings a little raised, as they carry them; long feathers end over the tail.
    for (const s of [-1, 1]) {
      b.ellipsoid(coat, [-0.03, 0.285, s * 0.112], [0.3, 0.108, 0.108], { segments: 16 });
      for (let k = 0; k < 6; k++) b.place([-0.16 - k * 0.035, 0.352 - k * 0.022, s * (0.045 + k * 0.026)], s * (4 + k * 2.4) * -1, () => b.ellipsoid(k % 2 ? wing : coat, [-0.14, 0, 0], [0.2 - k * 0.012, 0.013, 0.037], { segments: 8 }), { roll: -9 + k * 3 });
    }
    b.place([-0.46, 0.262, 0], 0, () => b.ellipsoid(wing, [-0.05, 0, 0], [0.12, 0.016, 0.062], { segments: 8 }), { roll: -14 });
  }, { scale: d / 1.25 });
}

/** A swan’s nest of dry reeds, a ring as big as a tractor tyre. */
function reedNest(p: Piece): void {
  const { b, w, h } = p, r = w * 0.34, t = w * 0.13, tones = ['#a98b55', '#8f7443', '#c0a468', '#7c6640'], heap = p.paint({ finish: 'wicker', color: '#8a7044' }), form: readonly Vec2[] = [[0, 0.03], [r - t * 0.8, 0.04], [r - t * 0.4, h * 0.5], [r, h * 0.7], [r + t * 0.6, h * 0.45], [r + t * 0.9, 0]];
  b.lathe(heap, [0, 0, 0], form, b.segments(24, 14));
  /** How high the heap is, `q` from its middle. */
  const heaped = (q: number): number => { const i = form.findIndex(([o]) => o > q); if (i < 1) return 0; const [q0, y0] = form[i - 1]!, [q1, y1] = form[i]!; return y0 + (y1 - y0) * (q - q0) / (q1 - q0); };
  for (let i = 0; i < 64; i++) {
    const a = i * 2.4, q = r + (p.random() - 0.5) * t * 1.9, free = 0.03 + (1 - Math.abs(q - r) / t) * h * 0.72 * (0.55 + p.random() * 0.5), long = Math.min(0.3 + p.random() * 0.45, 1.9 * Math.sqrt(Math.max(0, w * w / 4 - q * q))), turn = a + Math.PI / 2 + (p.random() - 0.5) * 0.7, lift = (p.random() - 0.3) * 0.05;
    const c = Math.cos(turn) * long / 2, s = Math.sin(turn) * long / 2, x = Math.cos(a) * q, z = Math.sin(a) * q, k = Math.min(1, (w / 2 - 0.01) / Math.max(Math.hypot(x + c, z + s), Math.hypot(x - c, z - s)));
    // None hangs over the heap: the middle of a stalk, which is bent up a little, rests on it at the highest.
    const y = Math.min(free, Math.max(0.03, heaped(q * k) - 0.016));
    b.tube(p.paint({ finish: 'canvas', color: tones[i % 4]! }), [[(x - c) * k, y, (z - s) * k], [x * k, Math.min(h - 0.01, y + 0.02), z * k], [(x + c) * k, Math.min(h - 0.01, y + lift), (z + s) * k]], 0.0055, { segments: 4, caps: false });
  }
}

/** A duvet hung flat, `a` wide and `c` high: hills between its seams, and flowers printed on it. `on` says where a point of it is, `out` metres in front of what it hangs on. */
function duvet(p: Piece, [ground, bloom]: readonly [string, string], a: number, c: number, on: (x: number, y: number, out: number) => Vec3): void {
  const { b } = p, m = Math.max(2, Math.round(a / 0.21)), n = Math.max(2, Math.round(c / 0.25)), deep = 0.05, hill = (u: number, v: number): number => 0.008 + deep * Math.pow(Math.abs(Math.sin(Math.PI * m * u) * Math.sin(Math.PI * n * v)), 0.45), petals = p.paint(cloth(bloom)), eye = p.paint(cloth('#e9c65c'));
  b.grid(p.paint(cloth(ground)), m * b.segments(4, 2), n * b.segments(4, 2), (u, v) => on(u * a, v * c, hill(u, v)));
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const x = (i + 0.5 + (p.random() - 0.5) * 0.24) / m * a, y = (j + 0.5 + (p.random() - 0.5) * 0.24) / n * c, r = 0.05 + p.random() * 0.018, o = deep + 0.011;
    for (const [brush, k, way] of [[petals, r, 0.48], [eye, r * 0.3, 0]] as const) b.grid(brush, 15, 1, (u, v) => { const q = (1 - v) * k * (Math.round(u * 15) % 3 ? 1 : 1 - way), t = u * TAU; return on(x + Math.cos(t) * q, y + Math.sin(t) * q, o + (k < r ? 0.002 : 0)); });
  }
}

/** A three-door oak wardrobe in which somebody reads aloud: seven flowered duvets, a stool, a lamp, a microphone on a breadboard. Its doors are open; the wood is 0.58 m deep, the rest is the way they swing. */
function readingWardrobe(p: Piece): void {
  const { b, w, h, d } = p, oak = wood(str(p.item.color, '#8a6238')), dark = wood('#5c4125'), z0 = -d / 2, zf = z0 + 0.56, foot = 0.1, top = h - 0.08, x = w / 2 - 0.025, post = w / 6, door = w / 3 - 0.012, tall = top - foot - 0.05;
  const prints = [['#e8dcc6', '#b9574e'], ['#bfcfc6', '#e9e2cf'], ['#d9a9a0', '#f1e6d2'], ['#e6d9a8', '#7d8f5a'], ['#a9b9cb', '#f0ead8'], ['#efe6d6', '#7f8fb0'], ['#c9b6cc', '#f3e9d6']] as const;
  for (const s of [-1, 1]) board(p, oak, [s * x - 0.013, 0, z0], [s * x + 0.013, top, zf], 0.003, true);
  board(p, dark, [-x, foot, z0], [x, top, z0 + 0.014], 0, true); board(p, oak, [-x, foot - 0.03, z0], [x, foot, zf - 0.01]); board(p, oak, [-x, 0.02, zf - 0.035], [x, foot - 0.02, zf - 0.015]);
  board(p, oak, [-w / 2, top, z0], [w / 2, h - 0.03, zf + 0.02], 0.006); board(p, oak, [-w / 2, h - 0.03, z0], [w / 2, h, zf + 0.045], 0.012); board(p, oak, [post - 0.02, foot, zf - 0.03], [post + 0.02, top, zf], 0.003, true);
  /** A door that hangs at x 0 and reaches to `way` x; its outside looks to +Z. */
  const leaf = (way: number, lined?: readonly [string, string]): void => {
    const [q, r] = way < 0 ? [-door, 0] : [0, door];
    board(p, oak, [q, foot + 0.02, 0], [r, top - 0.01, 0.022], 0.003, true); for (const [y, t] of [[foot + 0.02 + tall * 0.29, tall * 0.42], [foot + 0.02 + tall * 0.76, tall * 0.38]] as const) frame(p, dark, [(q + r) / 2, y, 0.024], door - 0.13, t, { wide: 0.016, deep: 0.01 });
    b.ellipsoid(p.paint(BRASS), [way * (door - 0.045), foot + tall * 0.52, 0.036], [0.013, 0.013, 0.016], { segments: 10 });
    if (lined) duvet(p, lined, door - 0.05, tall - 0.12, (u, v, o) => [way > 0 ? door - 0.025 - u : -0.025 - u, foot + 0.07 + v, -o]);
  };
  b.place([-x, 0, zf], -88, () => leaf(1, prints[3])); b.place([post - 0.022, 0, zf + 0.004], 158, () => leaf(-1)); b.place([x, 0, zf], 0, () => leaf(-1));
  // Lined: three on the back, one at the side, one under the top, one folded on the floor.
  const span = (post + x - 0.06) / 2; for (let i = 0; i < 2; i++) duvet(p, prints[i]!, span - 0.01, tall - 0.1, (u, v, o) => [-x + 0.02 + i * span + u, foot + 0.05 + v, z0 + 0.016 + o]);
  duvet(p, prints[2], x - post - 0.02, tall - 0.1, (u, v, o) => [post + u, foot + 0.05 + v, z0 + 0.016 + o]); duvet(p, prints[4], 0.5, tall - 0.1, (u, v, o) => [-x + 0.015 + o, foot + 0.05 + v, zf - 0.03 - u]); duvet(p, prints[5], x + post - 0.06, 0.46, (u, v, o) => [-x + 0.03 + u, top - 0.004 - o, z0 + 0.06 + v]);
  duvet(p, prints[6], 0.46, 0.42, (u, v, o) => [post - 0.5 + v, foot - 0.006 + o, z0 + 0.07 + u]);
  // The stool he sits on, a shelf with the breadboard, his page.
  const sx = -w * 0.2, sz = z0 + 0.36; b.cylinder(p.paint(wood('#b98f5f')), [sx, foot + 0.4, sz], [sx, foot + 0.435, sz], 0.155, { segments: 20, bevel: 0.006 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.4; b.tube(p.paint(wood('#a67f50')), [[sx + Math.cos(a) * 0.09, foot + 0.4, sz + Math.sin(a) * 0.09], [sx + Math.cos(a) * 0.15, foot, sz + Math.sin(a) * 0.15]], 0.014, { segments: 7 }); }
  const mx = w * 0.05, my = foot + 0.98, mz = z0 + 0.25; board(p, oak, [mx - 0.2, my - 0.02, z0 + 0.03], [mx + 0.2, my, z0 + 0.42]); board(p, wood('#d2ac78', 'pine'), [mx - 0.17, my, z0 + 0.12], [mx + 0.13, my + 0.02, z0 + 0.36], 0.008); b.cylinder(p.paint(wood('#d2ac78', 'pine')), [mx + 0.12, my + 0.01, mz], [mx + 0.2, my + 0.01, mz], 0.018, { segments: 8 });
  const iron = p.paint(IRON), mesh = p.paint(STEEL); b.cylinder(iron, [mx, my + 0.02, mz], [mx, my + 0.034, mz], 0.05, { segments: 18 }); b.tube(iron, [[mx, my + 0.03, mz], [mx, my + 0.2, mz - 0.02], [mx - 0.03, my + 0.3, mz + 0.02]], 0.006, { segments: 7, smooth: 3 });
  b.place([mx - 0.035, my + 0.3, mz + 0.03], 0, () => { b.cylinder(iron, [0, -0.07, 0], [0, 0.035, 0], 0.022, { segments: 14 }); b.cylinder(mesh, [0, 0.035, 0], [0, 0.105, 0], 0.024, { segments: 14, bevel: 0.01 }); }, { pitch: 12 });
  hoop(b, iron, [mx - 0.05, my + 0.37, mz + 0.13], 0.06, 0.004, 2, 20, 5); b.tube(iron, [[mx, my + 0.05, mz], [mx + 0.03, my + 0.22, mz + 0.1], [mx - 0.01, my + 0.33, mz + 0.13]], 0.003, { segments: 5, smooth: 3 });
  b.place([sx + 0.06, foot + 0.437, sz], 24, () => lying(b, words(p, 'pencil', str(p.item.text, 'Chapter twelve\nthe boathouse'), ['#f4efdf', '#3a3a40'], 0.71), [0, 0.001, 0], 0.2, 0.28));
  // A lamp clamped to the top, and the lead that goes to the desk.
  const lx = -w * 0.05, ly = top - 0.12, lz = zf - 0.08; b.tube(p.paint(BRASS), [[lx, top - 0.01, lz], [lx, ly, lz], [lx - 0.05, ly - 0.05, lz - 0.05]], 0.005, { segments: 6, smooth: 3 }); b.place([lx - 0.06, ly - 0.07, lz - 0.06], 0, () => { b.lathe(p.paint(enamel('#5d7f6c')), [0, 0, 0], [[0.022, 0.05], [0.028, 0.045], [0.075, -0.03], [0.072, -0.03], [0.02, 0.04]], 20); b.ellipsoid(p.paint({ finish: 'gloss', color: '#f6e3b0' }, 'shade'), [0, -0.012, 0], [0.03, 0.034, 0.03], { segments: 12 }); });
  cord(p, [[mx, my - 0.02, z0 + 0.4], [mx + 0.06, foot + 0.3, zf - 0.02], [mx + 0.08, 0.006, zf + 0.08], [mx + 0.2, 0.006, d / 2 - 0.02]], 0.004, RUBBER);
}

/** The end of a kitchen’s worktop with a cupboard low down in it for somebody who has just learned to stand: two small doors, a round hole for a handle, nothing in it but thirty wooden spoons, some of them out on the floor. The wood is 0.6 m deep. */
function spoonCupboard(p: Piece): void {
  const { b, w, h, d } = p, skin = paint(str(p.item.color, '#dfe3da')), z0 = -d / 2, zf = z0 + Math.min(0.6, d * 0.63), top = h - 0.04, x = w / 2 - 0.01, low = 0.07, over = h * 0.62;
  for (const s of [-1, 1]) board(p, skin, [s * x - 0.01, low, z0], [s * x + 0.01, top, zf - 0.02], 0.002, true); board(p, { finish: 'paintedWood', color: '#c9ab7c' }, [-x, low, z0], [x, top, z0 + 0.012], 0, true);
  board(p, { finish: 'paintedWood', color: '#c9ab7c' }, [-x, low, z0], [x, low + 0.018, zf - 0.022]); board(p, { finish: 'blackMetal', color: '#3b3d3c' }, [-x, 0, z0], [x, low, zf - 0.07]); board(p, skin, [-x, over, z0], [x, over + 0.018, zf - 0.02]);
  board(p, wood(str(p.item.top, '#b98f5f')), [-w / 2, top, z0], [w / 2, h, zf + 0.012], 0.004); board(p, skin, [-x, over + 0.022, zf - 0.02], [x, top - 0.006, zf], 0.003); b.ellipsoid(p.paint(BRASS), [0, (over + top) / 2, zf + 0.014], [0.014, 0.014, 0.016], { segments: 10 });
  // Two small doors, both open; the hole is cut through the right one.
  for (const s of [-1, 1]) b.place([s * x, 0, zf - 0.02], s * 98, () => {
    const y = over - 0.1, q = -s * (x - 0.004), c = q + s * 0.08; board(p, skin, [Math.min(q, 0), low + 0.01, 0], [Math.max(q, 0), over - 0.004, 0.02], 0.003, true); if (s < 0) return;
    for (const z of [-0.0012, 0.0212]) outward(b, [c, y, z], () => b.cylinder(p.paint({ finish: 'paintedWood', color: '#33281c' }), [0, -0.0006, 0], [0, 0.0006, 0], 0.032, { segments: 18, bevel: 0 })); for (const z of [-0.001, 0.021]) hoop(b, p.paint(wood('#a8834f')), [c, y, z], 0.034, 0.004, 2, 18, 5);
  });
  const all = Math.max(4, Math.round(num(p.item.n, 30))), out = Math.round(all * 0.3), tone = (i: number): string => SPOONS[i % SPOONS.length]!;
  for (let i = 0; i < all - out; i++) b.place([(p.random() - 0.5) * (w - 0.42), low + 0.035 + Math.floor(i / 5) * 0.03 + p.random() * 0.012, z0 + 0.17 + p.random() * (zf - z0 - 0.33)], (p.random() - 0.5) * 80 + (i % 2) * 180, () => spoon(p, 0.24 + p.random() * 0.08, tone(i)), { roll: (p.random() - 0.5) * 12 });
  for (let i = 0; i < out; i++) b.place([(p.random() - 0.62) * (w - 0.4), 0.012 + (i % 3 === 2 ? 0.012 : 0), zf + 0.09 + p.random() * Math.max(0.02, d / 2 - zf - 0.24)], p.random() * 60 - 30 + (i % 2) * 180, () => spoon(p, 0.25 + p.random() * 0.06, tone(i + 1)));
}

/** A wooden soup spoon with a notch at every centimetre, bitten at one end: it measures a lake. */
function soupSpoon(p: Piece): void {
  const { b, w } = p, r = w * 0.021; b.place([0, 0.012, 0], 0, () => { spoon(p, w * 0.98, '#c4955a'); const ink = p.paint(wood('#4a3018')); for (let i = 0; i < 18; i++) { const q = r * (1.2 - 0.3 * i * 0.036 / 0.74), z = q * (i % 5 ? 0.36 : 0.62); b.box(ink, [-w * 0.45 + i * w * 0.036, q * 0.7, -z], [-w * 0.45 + i * w * 0.036 + 0.0014, q + 0.0005, z], LOOSE); } for (const s of [-1, 1]) b.ellipsoid(ink, [-w * 0.475, r * 0.6, s * r * 0.6], [0.004, 0.003, 0.003], { segments: 5 }); });
}

/** A laboratory fridge of steel with two glass doors that must not be confused: samples of the lake on the left behind a small brass padlock, supper on the right. `text`: what is written on them. */
function labFridge(p: Piece): void {
  const { b, w, h, d } = p, z1 = d / 2 - 0.055, low = 0.2, top = h - 0.16, x = w / 2 - 0.05, white = enamel('#eef0ec'), half = x - 0.02, said = texts(p.item.text, ['Lake', 'Supper']), z0 = -d / 2;
  for (const s of [-1, 1]) board(p, STEEL, [s * (w / 2 - 0.025) - 0.025, 0.06, z0], [s * (w / 2 - 0.025) + 0.025, h, z1], 0.006, true);
  board(p, STEEL, [-x, top, z0], [x, h, z1], 0.004); board(p, STEEL, [-x, 0.06, z0], [x, low, z1], 0.004); board(p, white, [-x, low, z0], [x, top, z0 + 0.04], 0, true); board(p, white, [-0.02, low, z0 + 0.04], [0.02, top, z1], 0.002, true);
  for (const s of [-1, 1]) for (const e of [-1, 1]) b.cylinder(p.paint(IRON), [s * (w / 2 - 0.06), 0, e * (d / 2 - 0.09)], [s * (w / 2 - 0.06), 0.06, e * (d / 2 - 0.09)], 0.02, { segments: 10 });
  for (let i = 0; i < 6; i++) board(p, IRON, [-x + 0.04, 0.09 + i * 0.015, z1], [x - 0.04, 0.096 + i * 0.015, z1 + 0.004], 0);
  const levels = 5, tier = (top - low) / levels, muds = ['#6f6b62', '#3b372f', '#8b8577', '#54603f', '#a39a85'], lit = p.paint({ finish: 'gloss', color: '#f3f7f0' }, 'shade');
  for (const s of [-1, 1]) {
    const c = s * (0.02 + half / 2), pick = (u: number): number => c + (u - 0.5) * (half - 0.03);
    b.box(lit, [c - half * 0.4, top - 0.016, z1 - 0.1], [c + half * 0.4, top - 0.002, z1 - 0.07], LOOSE); for (let i = 1; i < levels; i++) board(p, STEEL, [c - half / 2, low + tier * i - 0.008, z0 + 0.05], [c + half / 2, low + tier * i, z1 - 0.03], 0.002);
    for (let i = 0; i < levels; i++) {
      const y = low + tier * i + 0.001;
      if (s < 0) { for (let k = 0; k < 5; k++) for (const z of i % 2 ? [z1 - 0.1] : [z1 - 0.1, z1 - 0.2]) { const q = pick((k + 0.5) / 5), t = tier * (i % 2 ? 0.62 : 0.42), full = t * (0.3 + p.random() * 0.5); b.cylinder(p.paint({ finish: 'gloss', color: muds[(k + i * 2) % 5]! }), [q, y, z], [q, y + full, z], 0.027, { segments: 10, bevel: 0, ...LOOSE }); b.cylinder(p.paint({ finish: 'gloss', color: '#d3ddda' }), [q, y + full, z], [q, y + t, z], 0.027, { segments: 10, bevel: 0, ...LOOSE }); b.cylinder(p.paint(enamel(k === 2 ? '#b5483a' : '#ece9df')), [q, y + t, z], [q, y + t + 0.018, z], 0.03, { segments: 10, bevel: 0.002 }); } continue; }
      const z = z1 - 0.14, put = (u: number, color: string, r: number, t: number, finish: 'gloss' | 'ceramic' | 'wax' = 'gloss'): void => b.cylinder(p.paint({ finish, color }), [pick(u), y, z], [pick(u), y + t, z], r, { segments: 14, bevel: 0.004 });
      if (i === 0) for (let k = 0; k < 7; k++) b.ellipsoid(p.paint({ finish: 'wax', color: ['#7f9a4e', '#c96a35', '#5f7f45'][k % 3]! }), [pick(0.14 + k * 0.12), y + 0.045 + (k % 2) * 0.02, z + (k % 3) * 0.03], [0.05, 0.043, 0.045], { segments: 9 });
      if (i === 1) { put(0.36, '#a8412f', 0.105, tier * 0.5, 'ceramic'); b.cylinder(p.paint(enamel('#a8412f')), [pick(0.36), y + tier * 0.5, z], [pick(0.36), y + tier * 0.56, z], 0.108, { segments: 18, top: 0.04 }); put(0.84, '#e8e0cc', 0.04, tier * 0.34); }
      if (i === 2) { b.box(p.paint({ finish: 'wax', color: '#e0b64e' }), [pick(0.08), y, z - 0.05], [pick(0.42), y + 0.075, z + 0.06], { bevel: 0.006 }); put(0.72, '#5a7f8c', 0.075, 0.07, 'ceramic'); b.ellipsoid(p.paint({ finish: 'wax', color: '#e9dfc4' }), [pick(0.72), y + 0.07, z], [0.066, 0.03, 0.066], { segments: 12 }); }
      if (i === 3) for (let k = 0; k < 4; k++) { put(0.13 + k * 0.245, k < 2 ? '#f3f1e8' : k === 2 ? '#c5402f' : '#d9a441', 0.037, tier * (k < 2 ? 0.66 : 0.44)); put(0.13 + k * 0.245, '#cfd6d2', 0.02, tier * (k < 2 ? 0.78 : 0.5)); }
      if (i === 4) { b.box(p.paint(paper('#a9a08c')), [pick(0.05), y, z - 0.05], [pick(0.6), y + 0.05, z + 0.07], { bevel: 0.006 }); for (let k = 0; k < 6; k++) b.ellipsoid(p.paint({ finish: 'wax', color: '#e6cfae' }), [pick(0.12 + (k % 3) * 0.19), y + 0.058, z - 0.02 + Math.floor(k / 3) * 0.055], [0.02, 0.024, 0.02], { segments: 8 }); put(0.82, '#7b3b4e', 0.036, 0.09); }
    }
    frame(p, STEEL, [c, (low + top) / 2, z1 + 0.014], half + 0.05, top - low + 0.05, { wide: 0.042, deep: 0.026 }); b.quad(p.paint({ finish: 'gloss', color: '#dfe9e6' }, 'glass'), [c - half / 2, low, z1 + 0.012], [half, 0, 0], [0, top - low, 0], LOOSE);
    b.tube(p.paint(STEEL), [[s * 0.045, h * 0.46, z1 + 0.026], [s * 0.045, h * 0.47, z1 + 0.05], [s * 0.045, h * 0.63, z1 + 0.05], [s * 0.045, h * 0.64, z1 + 0.026]], 0.008, { segments: 8, smooth: 2 });
    if (said[s < 0 ? 0 : 1]) front(b, words(p, 'pencil', said[s < 0 ? 0 : 1]!, ['#f1e7c6', '#33302a'], 2.4), [c, top + 0.075, z1 + 0.003], 0.21, 0.088);
  }
  // The padlock is newer than the fridge.
  hoop(b, p.paint(STEEL), [-0.045, h * 0.475, z1 + 0.045], 0.016, 0.0035, 2, 14, 5); b.box(p.paint(BRASS), [-0.068, h * 0.44, z1 + 0.034], [-0.022, h * 0.468, z1 + 0.054], { bevel: 0.004 });
}

/** Netting laced to a rail, `w` long, so that nobody small goes through it. */
function railNet(p: Piece): void {
  const { b, w, h } = p, step = num(p.item.mesh, 0.13), line = p.paint({ finish: 'canvas', color: str(p.item.color, '#5f6a63') });
  for (let c = -h + step / 2; c < w; c += step) for (const s of [1, -1]) { const u0 = Math.max(0, c), u1 = Math.min(w, c + h); if (u1 - u0 < 0.02) continue; const at = (u: number): Vec3 => [s * (u - w / 2), 0.01 + (u - c) * (h - 0.02) / h, s * 0.0016]; b.tube(line, [at(u0), at(u1)], 0.0021, { segments: 3, caps: false }); }
  b.tube(line, [[-w / 2, 0.01, 0], [w / 2, 0.01, 0], [w / 2, h - 0.01, 0], [-w / 2, h - 0.01, 0], [-w / 2, 0.01, 0]], 0.005, { segments: 5 });
}

/** A baby’s towel with a hood and two ears, on a brass hook low enough for a wet hand. */
function hoodedTowel(p: Piece): void {
  const { b, w, h, d } = p, terry = p.paint({ finish: 'terry', color: str(p.item.color, '#e8c873') }), inner = p.paint({ finish: 'terry', color: '#f4ead2' }), z = -d / 2 + 0.05, top = h - 0.05;
  b.tube(p.paint(BRASS), [[0, h - 0.04, -d / 2], [0, h - 0.05, -d / 2 + 0.05], [0, h - 0.015, -d / 2 + 0.06]], 0.006, { segments: 7, smooth: 3 }); b.ellipsoid(p.paint(BRASS), [0, h - 0.035, -d / 2 + 0.004], [0.02, 0.028, 0.005], { segments: 10 });
  spreadOut(b, terry, 18, 8, (u, v) => { const t = 1 - v, wide = w * (0.34 + 0.6 * Math.pow(t, 0.55)); return [(u - 0.5) * wide, v * (top - 0.1) + 0.012 * Math.cos(u * 9) * t, z + 0.02 * Math.sin(u * TAU * 2.6) * (0.35 + 0.65 * t)]; });
  b.ellipsoid(terry, [0, top - 0.1, z + 0.012], [w * 0.24, 0.115, 0.045], { segments: 16 }); b.ellipsoid(inner, [0, top - 0.125, z + 0.032], [w * 0.17, 0.075, 0.03], { segments: 14 }); for (const s of [-1, 1]) b.ellipsoid(terry, [s * w * 0.17, top - 0.008, z + 0.01], [0.034, 0.034, 0.014], { segments: 12 });
}

/** Sixty-five winters on one long sheet between two battens: a dot for each, a color for each hand that wrote them, and a line that goes down through them like a banister. The last three lie at the bottom, crossed. `text`: title, first and last year. */
function winterGraph(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2 + 0.006, hands = ['#2f4c6b', '#a8492f', '#5f7a3c', '#c08a2e', '#7a3f63'], [title = '', from = '', to = ''] = texts(p.item.text, ['Halden Water', '1961', '2025']), n = 65, x0 = -w / 2 + 0.07, x1 = w / 2 - 0.05, y0 = 0.1, y1 = h - 0.1;
  board(p, paper('#efe9d6'), [-w / 2 + 0.012, 0.012, z - 0.002], [w / 2 - 0.012, h - 0.012, z], 0); for (const y of [0, h - 0.022]) board(p, wood('#b08a5a'), [-w / 2, y, -d / 2], [w / 2, y + 0.022, d / 2], 0.003);
  for (let i = 0; i < 5; i++) bit(p, paper(i ? '#c9c6b8' : '#4a4a48'), [x0, y0 + (y1 - y0) * i / 4 - 0.0006, z], [x1, y0 + (y1 - y0) * i / 4 + 0.0006, z + 0.0004]); bit(p, paper('#4a4a48'), [x0 - 0.001, y0, z], [x0 + 0.001, y1, z + 0.0005]);
  const line = (t: number): number => y0 + (y1 - y0) * (0.86 - 0.66 * t), ink = (color: string) => p.paint({ finish: 'paper', color });
  b.tube(ink('#2b2b2b'), [[x0, line(0), z + 0.002], [x1, line(1), z + 0.002]], 0.0022, { segments: 4, caps: false });
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, none = i >= n - 3, x = x0 + (x1 - x0) * t, y = none ? y0 : Math.max(y0 + 0.012, Math.min(y1, line(t) + (Math.sin(i * 2.3) * 0.6 + Math.sin(i * 5.1 + 1) * 0.5) * h * 0.085)), brush = ink(hands[Math.min(4, Math.floor(t * 5))]!);
    if (none) for (const s of [-45, 45]) b.place([x, y, z + 0.002], 0, () => b.box(ink('#b5332a'), [-0.011, -0.0016, 0], [0.011, 0.0016, 0.0006], LOOSE), { roll: s }); else outward(b, [x, y, z + 0.0014], () => b.cylinder(brush, [0, -0.0006, 0], [0, 0.0006, 0], 0.0085, { segments: 9, bevel: 0 }));
  }
  if (title) front(b, words(p, 'ink', title, ['#efe9d6', '#3a3a38'], 5), [0.1, h - 0.064, z + 0.0008], 0.36, 0.072); if (from) front(b, words(p, 'ink', from, ['#efe9d6', '#3a3a38'], 2.2), [x0 + 0.05, 0.06, z + 0.0008], 0.1, 0.045); if (to) front(b, words(p, 'ink', to, ['#efe9d6', '#3a3a38'], 2.2), [x1 - 0.05, 0.06, z + 0.0008], 0.1, 0.045);
}

/** A low cot made of old sample crates, sanded smooth: boards with gaps, iron corners, what the crates were for still stencilled on one side. `text` is what is stencilled there. */
function crateCot(p: Piece): void {
  const { b, w, h, d } = p, deal = wood(str(p.item.color, '#cfa873'), 'pine'), x = w / 2, z = d / 2, t = 0.018, foot = 0.06, rows = 3, tall = (h - foot) / rows, said = str(p.item.text, 'HALDEN 12 M');
  for (const s of [-1, 1]) for (const e of [-1, 1]) board(p, deal, [s * (x - 0.03) - 0.022, 0, e * (z - 0.03) - 0.022], [s * (x - 0.03) + 0.022, h + 0.012, e * (z - 0.03) + 0.022], 0.006, true);
  for (let i = 0; i < rows; i++) {
    const y0 = foot + tall * i + 0.012, y1 = foot + tall * (i + 1) - 0.012, low = i === rows - 1 ? 0.07 : 0;
    for (const e of [-1, 1]) board(p, deal, [-x + 0.004, y0, e * (z - t / 2) - t / 2], [x - 0.004, y1 - (e > 0 ? low : 0), e * (z - t / 2) + t / 2], 0.005); for (const s of [-1, 1]) board(p, deal, [s * (x - t / 2) - t / 2, y0, -z + t], [s * (x - t / 2) + t / 2, y1, z - t], 0.005);
  }
  for (const s of [-1, 1]) for (const y of [foot + 0.04, h - 0.12]) bit(p, IRON, [s * (x - 0.045) - 0.045, y, z - 0.001], [s * (x - 0.045) + 0.045, y + 0.03, z + 0.002]);
  letters(p, { finish: 'paper', color: '#33302b' }, said, [-w * 0.08, foot + tall * 1.5 - 0.04, z + 0.0006], 0.08, { stencil: true });
  b.box(p.paint(cloth('#f1ece0')), [-x + 0.03, foot + 0.05, -z + 0.03], [x - 0.03, foot + 0.17, z - 0.03], { bevel: 0.03 }); b.ellipsoid(p.paint(cloth('#fbf7ec')), [-x + 0.2, foot + 0.2, 0], [0.13, 0.045, 0.17], { segments: 14 });
  // A blanket kicked to one end, a sheepskin over the side where one climbs out.
  spreadOut(b, p.paint(cloth(str(p.item.blanket, '#7f9aa3'), 'wool')), 16, 10, (u, v) => [x * 0.02 + (u) * (x - 0.07), foot + 0.202 + 0.024 * Math.sin(u * 13 + v * 3) * Math.sin(v * 8 + u * 2) + 0.03 * u, z - 0.05 - v * (d - 0.1)]);
}

/** A crate of beech blocks sawn from a broken jetty post, always open, and some of them already out. */
function blockCrate(p: Piece): void {
  const { b, w, h, d } = p, deal = wood('#b98d58', 'pine'), cw = w * 0.68, x0 = -w / 2, z = d * 0.4, tones = ['#d6b07c', '#c99c64', '#e0c08e', '#b98a55'], nail = p.paint({ finish: 'blackMetal', color: '#6e4a33' });
  const cube = (at: Vec3, turn: number, s: readonly [number, number, number], i: number, roll = 0): void => b.place(at, turn, () => { b.box(p.paint(wood(tones[i % 4]!)), [-s[0] / 2, 0, -s[2] / 2], [s[0] / 2, s[1], s[2] / 2], { bevel: 0.006 }); if (i % 4 === 1) outward(b, [s[0] * 0.12, s[1] * 0.55, s[2] / 2], () => b.cylinder(nail, [0, -0.0006, 0], [0, 0.0006, 0], 0.005, { segments: 8, bevel: 0 })); }, { roll });
  board(p, deal, [x0, 0.012, -z], [x0 + cw, 0.026, z], 0.002); for (const e of [-1, 1]) for (let i = 0; i < 2; i++) board(p, deal, [x0, 0.02 + i * h * 0.5, e * (z - 0.007) - 0.007], [x0 + cw, 0.02 + i * h * 0.5 + h * 0.42, e * (z - 0.007) + 0.007], 0.003);
  for (const s of [0, 1]) for (let i = 0; i < 2; i++) board(p, deal, [x0 + s * (cw - 0.014), 0.02 + i * h * 0.5, -z + 0.014], [x0 + s * (cw - 0.014) + 0.014, 0.02 + i * h * 0.5 + h * 0.42, z - 0.014], 0.003);
  for (let i = 0; i < 26; i++) { const c = i % 5, r = Math.floor(i / 5) % 3, up = Math.floor(i / 15); cube([x0 + 0.055 + c * (cw - 0.11) / 4, 0.03 + up * 0.062 + p.random() * 0.012, -z + 0.06 + r * (2 * z - 0.12) / 2], (p.random() - 0.5) * 50, [0.062 + (i % 3) * 0.012, 0.055, 0.06], i, (p.random() - 0.5) * 16 * up); }
  const q = x0 + cw + (w - cw) * 0.52; cube([q, 0, 0.05], 12, [0.075, 0.06, 0.07], 1); cube([q + 0.004, 0.06, 0.052], -9, [0.07, 0.06, 0.065], 2); cube([q - 0.003, 0.12, 0.05], 20, [0.065, 0.055, 0.06], 0); cube([q + 0.02, 0, -d * 0.3], 38, [0.09, 0.05, 0.06], 3); cube([q - 0.03, 0, d * 0.38], -30, [0.06, 0.06, 0.06], 2);
}

/** A white enamelled gauge with black figures, chipped, that goes down through a brass grating in the floor and stands in the water. `from` and `to` are its figures in metres. */
function gaugeStaff(p: Piece): void {
  const { b, w, h, d } = p, white = enamel('#eceae0'), black = { finish: 'gloss', color: '#1d1f20' } as const, z = -d / 2 + 0.05, s = Math.min(0.055, w * 0.16), from = num(p.item.from, 1.2), brass = p.paint(BRASS);
  b.box(p.paint(white), [-s, -0.02, z - 0.012], [s, h, z + 0.012], { bevel: 0.003, upright: true }); board(p, wood('#6b5a44'), [-s - 0.014, 0.1, z - 0.034], [s + 0.014, h - 0.03, z - 0.012], 0.003, true);
  const steps = Math.floor((h - 0.06) / 0.05); for (let i = 0; i < steps; i++) if (i % 2 === 0) bit(p, black, [i % 4 ? 0.004 : -s + 0.004, 0.03 + i * 0.05, z + 0.012], [s - 0.003, 0.08 + i * 0.05, z + 0.0132], 0);
  for (let i = 1; i * 0.2 + 0.05 < h - 0.06; i++) letters(p, { finish: 'gloss', color: i % 5 ? '#1d1f20' : '#b5332a' }, String(Math.round((from + i * 0.2) * 10) % 10), [-s * 0.52, 0.018 + i * 0.2, z + 0.0126], 0.055);
  for (const [x, y] of [[0.4, 0.33], [-0.7, 0.62], [0.75, 0.86]] as const) b.ellipsoid(p.paint({ finish: 'blackMetal', color: '#5c3a28' }), [x * s, y * h, z + 0.012], [0.008, 0.012, 0.0022], { segments: 7 });
  // The grating it goes through: one looks down on the lake.
  b.box(p.paint({ finish: 'gloss', color: '#16302f' }), [-w / 2 + 0.01, 0.001, -d / 2 + 0.01], [w / 2 - 0.01, 0.003, d / 2 - 0.01], LOOSE); for (const [x0, z0, x1, z1] of [[-w / 2, -d / 2, w / 2, -d / 2 + 0.022], [-w / 2, d / 2 - 0.022, w / 2, d / 2], [-w / 2, -d / 2, -w / 2 + 0.022, d / 2], [w / 2 - 0.022, -d / 2, w / 2, d / 2]] as const) b.box(brass, [x0, 0, z0], [x1, 0.012, z1], { bevel: 0.002 });
  const n = Math.round(w / 0.032); for (let i = 1; i < n; i++) b.box(brass, [-w / 2 + i * w / n - 0.0035, 0.002, -d / 2 + 0.02], [-w / 2 + i * w / n + 0.0035, 0.01, d / 2 - 0.02], LOOSE);
}

export const kinds: Builders = { microscope, 'mud-cores': mudCores, 'weather-hut': weatherHut, 'life-jackets': lifeJackets, 'bell-post': bellPost, 'dog-lead': dogLead, 'white-disc': whiteDisc, 'fire-guard': fireGuard,
  swan, 'reed-nest': reedNest, 'reading-wardrobe': readingWardrobe, 'spoon-cupboard': spoonCupboard, 'soup-spoon': soupSpoon, 'lab-fridge': labFridge, 'rail-net': railNet, 'hooded-towel': hoodedTowel, 'winter-graph': winterGraph, 'crate-cot': crateCot, 'block-crate': blockCrate, 'gauge-staff': gaugeStaff };
