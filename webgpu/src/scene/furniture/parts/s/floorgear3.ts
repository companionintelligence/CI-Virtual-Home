import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { ball, outward } from '../b/shapes';
import { rod, TAU } from '../d/shapes';
import { BLACK, BRASS, CHROME, IRON, LOOSE, RUBBER, STEEL, vary } from '../o/common';
import { beam, block, fine, lines, patch, ringed, spot, stroke } from './floorgear2';

/** A folding stand with a barred desk; `show` puts paper on its ledge, whose middle is the origin. */
function musicStand(p: Piece, show: () => void): void {
  const { b } = p, iron = p.paint(IRON), dark = p.paint(BLACK), out = (a: number, r: number, y: number): Vec3 => [Math.sin(a) * r, y, Math.cos(a) * r], flat: Vec3 = [0, 0, 1];
  for (const i of [0, 1, 2]) {
    const a = i / 3 * TAU + 0.12;
    beam(b, iron, out(a, 0.014, 0.292), out(a, 0.236, 0.0028), 0.013, 0.0045); beam(b, iron, out(a, 0.014, 0.1), out(a, 0.128, 0.143), 0.01, 0.003);
    if (fine(b)) rod(b, p.paint(RUBBER), out(a, 0.222, 0.0205), out(a, 0.244, 0.0074), 0.0082, 6);
  }
  for (const [y, r] of [[0.278, 0.021], [0.086, 0.018], [0.6, 0.0165]] as const) b.lathe(dark, [0, y, 0], [[0.0095, 0], [r, 0.003], [r, 0.026], [0.0065, 0.031]], 10, 40);
  rod(b, iron, [0, 0.066, 0], [0, 0.61, 0], 0.0098, 9); rod(b, p.paint(CHROME), [0, 0.61, 0], [0, 0.9, 0], 0.0068, 8, false);
  rod(b, dark, [0.014, 0.614, 0], [0.03, 0.614, 0], 0.0045, 5, false); b.box(dark, [0.027, 0.602, -0.003], [0.033, 0.626, 0.003], LOOSE); block(b, dark, [-0.013, 0.878, -0.026], [0.013, 0.912, 0.004]);
  b.place([0, 0.872, 0.016], 0, () => {
    block(b, iron, [-0.216, -0.003, -0.002], [0.216, 0.001, 0.044], 0.0012); b.box(iron, [-0.216, -0.003, 0.0415], [0.216, 0.014, 0.0445], LOOSE); beam(b, iron, [0, -0.004, -0.004], [0, 0.262, -0.004], 0.02, 0.003, flat);
    for (const s of [-1, 1]) {
      beam(b, iron, [s * 0.208, 0, -0.003], [s * 0.226, 0.236, -0.003], 0.012, 0.003, flat); beam(b, iron, [s * 0.2, 0.004, -0.007], [s * -0.2, 0.236, -0.007], 0.011, 0.0025, flat); beam(b, iron, [s * 0.228, 0.232, -0.004], [0, 0.25, -0.004], 0.012, 0.003, flat);
      if (fine(b)) b.tube(iron, [[s * 0.15, 0.01, 0.043], [s * 0.15, 0.036, 0.022], [s * 0.128, 0.058, 0.0075], [s * 0.104, 0.06, 0.0065]], 0.0018, { segments: 5, caps: false });
    }
    show();
  }, { pitch: -20 });
}
/** A sheet on the desk, its upper corners a little curled away from it. */
const upright = (p: Piece, w: number, h: number, color = '#f1ede1'): void => p.b.grid(p.paint({ finish: 'paper', color }, 'thin'), 6, 6, (u, v) => [(u - 0.5) * w, 0.002 + v * h, 0.4 * Math.max(0, v - 0.8) * Math.pow(u - 0.5, 2)]);

function chordSheets(p: Piece): void {
  const { b } = p, ink = p.paint({ finish: 'paper', color: '#3a3b3d' }), red = p.paint({ finish: 'paper', color: '#b83a30' }), W = 0.052, H = 0.054, z = 0.0012;
  musicStand(p, () => [-0.107, 0.107].forEach((x, k) => b.place([x, 0, 0.004 + k * 0.0006], 0, () => {
    upright(p, 0.206, 0.288, k ? '#f1ede1' : '#eee9da'); patch(b, ink, -0.05, 0.262, 0.1, 0.004, z);
    for (let i = 0; i < 6; i++) {
      const gx = (i % 2 - 0.5) * 0.094 - W / 2, gy = 0.022 + Math.floor(i / 2) * 0.077;
      for (let s = 0; s < 6; s++) patch(b, ink, gx + s * W / 5 - 0.0009, gy, 0.0018, H, z);
      for (let f = 0; f < 5; f++) patch(b, ink, gx - 0.0009, gy + f * H / 4 - 0.0009, W + 0.0018, f === 4 ? 0.0042 : 0.0018, z);
      for (let d = 0; d < (fine(b) ? 3 : 2); d++) spot(b, ink, gx + ((d * 2 + Math.floor(p.random() * 2)) % 6) * W / 5, gy + (Math.floor(p.random() * 4) + 0.5) * H / 4, 0.0044, z + 0.0003, fine(b) ? 8 : 4);
      if (i === (k ? 3 : 4)) ringed(p, red, gx + W / 2, gy + H / 2, 0.041, 0.039, z + 0.0006);
    }
  }, { roll: k ? -1.2 : 1 })));
}
function rainChart(p: Piece): void {
  const { b } = p, blue = p.paint({ finish: 'paper', color: '#4f7fa6' }), axis = p.paint({ finish: 'paper', color: '#6d6c68' }), z = 0.0012, n = 25;
  musicStand(p, () => b.place([0, 0, 0.004], 0, () => {
    upright(p, 0.32, 0.226); patch(b, axis, -0.136, 0.046, 0.272, 0.002, z); patch(b, axis, -0.136, 0.046, 0.002, 0.136, z); patch(b, axis, -0.136, 0.2, 0.09, 0.0045, z); lines(p, -0.13, 0.03, 0.25, 1, 0.01, z);
    for (let i = 0; i < n; i++) if (i < 10 || i > 14) patch(b, blue, -0.127 + i * 0.0105, 0.0485, 0.0062, 0.024 + 0.05 * (0.5 + 0.5 * Math.sin(i * 0.62 + 1)) + 0.034 * p.random(), z);
    ringed(p, p.paint({ finish: 'paper', color: '#bb3b31' }), 0.002, 0.088, 0.036, 0.058, z + 0.0006, 0.0036);
  }));
}

/** Two brass posts, a velvet rope between them and a clock on one, its hands at seven. */
function ropePosts(p: Piece): void {
  const { b } = p, brass = p.paint(BRASS), black = p.paint(BLACK), X = 0.194, hook = 0.866, foot: Vec2[] = [[0.084, 0], [0.0855, 0.006], [0.08, 0.013], [0.022, 0.032], [0.0145, 0.05], [0.0145, 0.862], [0.021, 0.868], [0.021, 0.902], [0.0145, 0.908]];
  b.lathe(brass, [-X, 0, 0], [...foot, [0.0145, 0.96], [0.026, 0.973], [0.013, 0.986]], 15, 40); b.lathe(brass, [X, 0, 0], [...foot, [0.0145, 0.918]], 15, 40); ball(b, brass, [X, 0.938, 0], 0.027, 11);
  for (const s of [-1, 1]) { b.cylinder(brass, [s * (X - 0.041), hook - 0.006, 0], [s * (X - 0.052), hook - 0.048, 0], 0.0185, { segments: 10, bevel: fine(b) ? 0.003 : 0 }); b.tube(brass, [[s * (X - 0.018), 0.884, 0], [s * (X - 0.032), 0.892, 0], [s * (X - 0.041), 0.88, 0], [s * (X - 0.041), 0.856, 0]], 0.0045, { segments: 6, caps: false }); }
  const k = 1.5, m = Math.PI / 2 * 0.86;
  b.tube(p.paint({ finish: 'velvet', color: '#8b2430' }), Array.from({ length: 9 }, (_, i): Vec3 => { const t = i / 4 - 1; return [Math.sin(t * m) * (X - 0.052) / Math.sin(m), 0.56 + 0.26 * (Math.cosh(k * t) - 1) / (Math.cosh(k) - 1), 0]; }), 0.0165, { segments: 7, smooth: 2, caps: false });
  outward(b, [-X, 1.066, 0], () => { b.lathe(brass, [0, 0, 0], [[0, -0.016], [0.08, -0.016], [0.094, -0.006], [0.095, 0.014], [0.09, 0.018], [0.087, 0.011]], 26, 40); b.lathe(p.paint({ finish: 'porcelain', color: '#eeebe1' }), [0, 0, 0], [[0.088, 0.0115], [0, 0.0115]], 26); });
  b.place([-X, 1.066, 0.0122], 0, () => {
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, s = Math.sin(a), c = Math.cos(a), r = i % 3 === 0 ? 0.059 : 0.067; stroke(b, black, [[s * r, c * r], [s * 0.08, c * 0.08]], i % 3 === 0 ? 0.0065 : 0.0038, 0); }
    stroke(b, black, [[0, -0.016], [0, 0.07]], 0.0046, 0.003); stroke(b, black, [[0.007, 0.0121], [-0.0235, -0.0407]], 0.0076, 0.0016); outward(b, [0, 0, 0.001], () => rod(b, black, [0, 0, 0], [0, 0.004, 0], 0.0065, 9));
  });
}

/** The buttons of an elevator in the tilted head of a steel post. */
function liftPost(p: Piece): void {
  const { b } = p, steel = p.paint(STEEL), dark = p.paint({ finish: 'plastic', color: '#17181a' }), chrome = p.paint(CHROME);
  b.box(steel, [-0.15, 0, -0.15], [0.15, 0.012, 0.15], { bevel: 0.003 }); for (const x of [-0.12, 0.12]) for (const z of [-0.12, 0.12]) b.lathe(chrome, [x, 0.012, z], [[0.012, 0], [0.01, 0.005], [0, 0.007]], 8);
  block(b, steel, [-0.055, 0.01, -0.045], [0.055, 0.022, 0.045], 0.004); b.box(steel, [-0.043, 0.02, -0.033], [0.043, 0.892, 0.033], { bevel: 0.006, upright: true });
  b.place([0, 0.868, 0.056], 0, () => {
    b.box(steel, [-0.078, 0, -0.056], [0.078, 0.31, 0], { bevel: 0.009, upright: true }); block(b, p.paint({ finish: 'brushedSteel', color: '#8f9294' }), [-0.064, 0.013, -0.004], [0.064, 0.297, 0.002], 0.0015);
    for (const x of [-0.054, 0.054]) for (const y of [0.023, 0.287]) spot(b, dark, x, y, 0.003, 0.0024, 6);
    outward(b, [0, 0.243, 0.002], () => b.lathe(steel, [0, 0, 0], [[0.045, 0], [0.044, 0.003], [0.04, 0.003], [0.039, 0]], 24, 40));
    for (const [n, r] of [[1, 0], [6, 0.0125], [12, 0.025]] as const) for (let i = 0; i < n; i++) { const a = i / n * TAU; spot(b, dark, Math.cos(a) * r, 0.243 + Math.sin(a) * r, 0.0036, 0.0026, 6); }
    [0.172, 0.13, 0.088, 0.046].forEach((y, i) => outward(b, [0, y, 0.002], () => {
      b.lathe(chrome, [0, 0, 0], [[0.0195, 0], [0.019, 0.003], [0.0165, 0.0035]], 16, 40);
      b.lathe(i === 1 ? p.paint({ finish: 'gloss', color: '#ff9436' }, 'led') : p.paint({ finish: 'plastic', color: '#d9d8d1' }), [0, 0, 0], [[0.0165, 0], [0.016, 0.005], [0.0135, 0.0065], [0, 0.0068]], 16, 50);
    }));
  }, { pitch: -36 });
}

/** Film cans on edge in a rack that stands a little askew, so each shows its rim. */
function filmCans(p: Piece): void {
  const { b } = p, wood = p.paint({ finish: 'pine', color: '#b08a5c' }), R = 0.178, y = 0.2, wide = 0.078, can = (color: string, at: Vec3, profile: readonly Vec2[], n: number): void => outward(b, at, () => b.lathe(p.paint({ finish: 'brushedSteel', color }), [0, 0, 0], profile, n, 30));
  b.place([-0.005, 0, -0.012], 34, () => {
    for (const s of [-1, 1]) { b.box(wood, [s * 0.112 - 0.011, 0, -0.152], [s * 0.112 + 0.011, 0.056, 0.176], { bevel: fine(b) ? 0.003 : 0 }); for (const z of [-0.063, -0.005, 0.053]) b.lathe(wood, [s * 0.112, 0.055, z], [[0.0065, 0], [0.0065, 0.07], [0, 0.074]], 7); }
    for (const z of [-0.144, 0.154]) block(b, wood, [-0.102, 0.004, z], [0.102, 0.036, z + 0.014], 0.002);
    // Lids are pressed in rings, and reach over the lower halves.
    can('#adafab', [0, y, 0.064], [[R - 0.003, 0], [R - 0.003, 0.03], [R, 0.031], [R, wide - 0.004], [R - 0.005, wide], [R - 0.012, wide - 0.005], [R * 0.74, wide - 0.005], [R * 0.7, wide], [R * 0.6, wide], [R * 0.56, wide - 0.005], [0, wide - 0.005]], 28);
    [0.041, -0.017, -0.075].forEach((z, i) => can(['#9c9fa0', '#b1b0a8', '#a3a5a2'][i]!, [vary(p.random, 0, 0.002), y - 0.006 + i * 0.002, z - 0.036], [...(i === 2 ? [[0, 0]] as const : []), [R - 0.008, 0], [R - 0.004, 0.003], [R - 0.003, 0.033], [R - 0.008, 0.036], [R * 0.6, 0.034]], 24));
    const z = 0.064 + wide - 0.0042;
    spot(b, p.paint({ finish: 'paper', color: '#3d8b50' }), 0, y + 0.048, 0.03, z, 18); patch(b, p.paint({ finish: 'paper', color: '#e9e0c8' }), -0.06, y - 0.052, 0.12, 0.05, z); lines(p, -0.05, y - 0.02, 0.1, 2, 0.016, z + 0.0006);
  });
}

/** A flat recorder with its handle up, and two cassettes in front. */
function recorder(p: Piece): void {
  const { b } = p, shell = (color: string) => p.paint({ finish: 'plastic', color }), paper = (color: string) => p.paint({ finish: 'paper', color }), dark = shell('#2c2d2f'), black = shell('#131415'), alloy = p.paint({ finish: 'aluminium', color: '#aeb0af' }), h = 0.064;
  b.place([0, 0, -0.075], 0, () => {
    b.box(dark, [-0.135, 0.004, -0.155], [0.135, h, 0.145], { bevel: 0.008 }); b.box(black, [-0.125, 0, -0.145], [0.125, 0.006, 0.135], LOOSE); block(b, alloy, [-0.129, h - 0.004, -0.149], [0.129, h + 0.002, 0.082], 0.002);
    // Its top seen as a front: +Y runs to the far edge, +Z up.
    b.place([0, h + 0.002, 0], 0, () => {
      patch(b, black, -0.115, 0.052, 0.158, 0.088, 0.0006); for (let i = 0; i < 11; i++) b.box(alloy, [-0.114 + i * 0.0148, 0.053, 0], [-0.1085 + i * 0.0148, 0.139, 0.0025], { ...LOOSE, skip: ['N', 'T', 'B'] });
      block(b, dark, [-0.075, -0.066, -0.002], [0.075, 0.036, 0.0055]); patch(b, p.paint({ finish: 'gloss', color: '#15181b' }), -0.052, -0.042, 0.104, 0.05, 0.0062); for (const x of [-0.021, 0.021]) spot(b, shell('#d8d5cb'), x, -0.018, 0.0085, 0.0068, 10);
      b.box(black, [0.06, 0.108, -0.001], [0.112, 0.134, 0.002], LOOSE); for (const x of [0.074, 0.086, 0.098]) patch(b, paper('#cfccc2'), x - 0.0045, 0.113, 0.009, 0.016, 0.0026);
      outward(b, [0.086, 0.075, 0], () => b.lathe(black, [0, 0, 0], [[0.017, 0], [0.016, 0.009], [0.014, 0.011], [0, 0.011]], 16, 40)); patch(b, alloy, 0.0848, 0.081, 0.0024, 0.009, 0.0116);
    }, { pitch: -90 });
    // Deep keys stand over the front edge; the red one records, and one is down.
    for (let i = 0; i < 6; i++) { const x = -0.108 + i * 0.0432; block(b, shell(i === 0 ? '#a83a31' : '#d3d0c5'), [x - 0.0195, h - 0.016, 0.094], [x + 0.0195, h + (i === 2 ? 0.006 : 0.013), 0.151], 0.004); }
    b.box(black, [-0.131, h - 0.02, 0.088], [0.131, h + 0.0012, 0.147], LOOSE);
    for (const s of [-1, 1]) { rod(b, alloy, [s * 0.13, 0.044, -0.12], [s * 0.142, 0.044, -0.12], 0.012, 12); beam(b, alloy, [s * 0.1395, 0.044, -0.12], [s * 0.1395, 0.142, -0.166], 0.004, 0.016, [0, 0, 1]); }
    block(b, alloy, [-0.1415, 0.133, -0.176], [0.1415, 0.147, -0.164], 0.002); block(b, black, [-0.085, 0.129, -0.18], [0.085, 0.151, -0.16], 0.006);
  });
  for (const [x, z, turn, color, band] of [[-0.075, 0.155, 9, '#3a3b3d', '#c08a4a'], [0.075, 0.168, -14, '#d2cdbf', '#6f93a0']] as const) b.place([x, 0, z], turn, () => {
    b.box(shell(color), [-0.0505, 0, -0.032], [0.0505, 0.0095, 0.032], { bevel: fine(b) ? 0.0018 : 0 }); block(b, shell(color), [-0.033, 0.0002, 0.0175], [0.033, 0.0117, 0.0315], 0.0012);
    b.place([0, 0.0101, 0], 0, () => {
      patch(b, paper('#ece5d2'), -0.0445, -0.012, 0.089, 0.039, 0); patch(b, paper(band), -0.0445, 0.0215, 0.089, 0.0055, 0.0005); patch(b, p.paint({ finish: 'gloss', color: '#1b1613' }), -0.031, -0.0075, 0.062, 0.0145, 0.0005);
      for (const s of [-1, 1]) spot(b, shell('#e4e1d8'), s * 0.021, -0.0003, 0.0058, 0.001, 8);
    }, { pitch: -90 });
  });
}

/** A steering wheel for games, facing whoever would sit before it, on two pairs of crossed legs. */
function racingWheel(p: Piece): void {
  const { b } = p, iron = p.paint(IRON), black = p.paint({ finish: 'leather', color: '#1c1c1e' }), shell = p.paint(BLACK), steel = p.paint(STEEL), top = 0.5;
  for (const s of [-1, 1]) {
    for (const [k, x] of [[1, 0.205], [-1, 0.185]] as const) beam(b, iron, [s * x, 0.014, k * 0.2], [s * x, top - 0.01, k * -0.15], 0.01, 0.024, [0, 0.58, k * 0.81]);
    rod(b, steel, [s * 0.174, top * 0.572, 0], [s * 0.219, top * 0.572, 0], 0.012, 9);
    for (const z of [-0.2, 0.2]) rod(b, p.paint(RUBBER), [s * 0.2, 0.014, z], [s * 0.254, 0.014, z], 0.014, 7);
    block(b, shell, [s * 0.11 - 0.014, top - 0.03, -0.1], [s * 0.11 + 0.014, top + 0.03, -0.05], 0.004); rod(b, steel, [s * 0.11, top - 0.075, -0.075], [s * 0.11, top - 0.028, -0.075], 0.006, 5, false); rod(b, shell, [s * 0.11, top - 0.086, -0.075], [s * 0.11, top - 0.07, -0.075], 0.016, 8);
  }
  for (const [y, z, x] of [[0.013, 0.2, 0.235], [0.013, -0.2, 0.235], [top - 0.012, 0.15, 0.2], [top - 0.012, -0.15, 0.21]] as const) rod(b, iron, [-x, y, z], [x, y, z], 0.0105, 8, false);
  block(b, iron, [-0.15, top - 0.002, -0.17], [0.15, top + 0.006, 0.165], 0.002, { bake: true }); b.box(shell, [-0.085, top + 0.006, -0.15], [0.085, top + 0.15, 0.02], { bevel: 0.018 }); block(b, shell, [-0.055, top + 0.148, -0.13], [0.055, top + 0.158, -0.02], 0.004);
  b.place([0, top + 0.115, 0.012], 0, () => {
    const r = 0.137, n = b.segments(22, 12), ring = (a: number): Vec3 => [Math.sin(a) * r, Math.cos(a) * r, 0.052];
    outward(b, [0, 0, -0.01], () => b.lathe(shell, [0, 0, 0], [[0.034, 0], [0.034, 0.03], [0.05, 0.044], [0.05, 0.062], [0.043, 0.068], [0, 0.07]], 16, 40));
    b.tube(black, Array.from({ length: n }, (_, i) => ring(i / n * TAU)), 0.0145, { segments: 8, closed: true }); b.tube(p.paint({ finish: 'leather', color: '#b8342c' }), [-0.13, 0, 0.13].map(ring), 0.0153, { segments: 8, smooth: 1 });
    for (const a of [90, 180, 270]) { const s = Math.sin(a / 360 * TAU), c = Math.cos(a / 360 * TAU); beam(b, steel, [s * 0.04, c * 0.04, 0.045], [s * 0.128, c * 0.128, 0.05], 0.03, 0.005, [0, 0, 1]); if (fine(b)) for (const t of [0.068, 0.092]) spot(b, shell, s * t, c * t, 0.0068, 0.0505, 8); }
    for (const x of [-0.024, 0.024]) for (const y of [-0.014, 0.014]) spot(b, p.paint({ finish: 'plastic', color: '#9a9da0' }), x, y, 0.0062, 0.0601, 9);
  }, { pitch: -20 });
  // The pedals are hinged at the heel of a ribbed plate.
  b.place([0, 0.012, 0.06], 0, () => {
    block(b, iron, [-0.15, -0.012, -0.12], [0.15, 0, 0.12], 0.003, { bake: true }); for (let i = 0; i < (fine(b) ? 4 : 2); i++) b.box(shell, [-0.14, 0, 0.05 + i * 0.016], [0.14, 0.003, 0.057 + i * 0.016], { ...LOOSE, skip: ['B', 'E', 'W'] }); block(b, shell, [-0.12, 0, -0.11], [0.12, 0.05, -0.055], 0.008);
    for (const [x, w, y] of [[-0.062, 0.062, 0.1], [0.068, 0.042, 0.092]] as const) { rod(b, steel, [x, 0.03, -0.075], [x, y + 0.004, -0.022], 0.006, 6, false); b.place([x, y - 0.035, -0.018], 0, () => { block(b, steel, [-w / 2, 0, 0], [w / 2, 0.085, 0.005], 0.0022); for (const y1 of [0.018, 0.034, 0.05, 0.066]) patch(b, shell, -w / 2 + 0.008, y1, w - 0.016, 0.006, 0.0056); }, { pitch: -30 }); }
  });
}

/** Slim stands for vases: brass and white, no two of one height. */
function flowerStands(p: Piece): void {
  const { b } = p, brass = p.paint(BRASS), white = p.paint({ finish: 'steel', color: '#dcdad2' });
  for (const [x, z, h, r, metal] of [[-0.025, -0.165, 1.17, 0.07, brass], [-0.195, -0.07, 0.93, 0.068, white], [0.165, -0.085, 0.76, 0.072, brass], [0.09, 0.135, 0.6, 0.066, white], [-0.09, 0.12, 0.46, 0.07, brass]] as const)
    b.lathe(metal, [x, 0, z], [[0.078, 0], [0.078, 0.004], [0.07, 0.0075], [0.007, 0.013], [0.0062, h - 0.03], [r - 0.003, h - 0.009], [r, h - 0.004], [r - 0.002, h], [r - 0.0055, h - 0.0045], [0, h - 0.0045]], 16, 40);
}

export const gear3 = [chordSheets, rainChart, ropePosts, liftPost, filmCans, recorder, racingWheel, flowerStands] as const;
