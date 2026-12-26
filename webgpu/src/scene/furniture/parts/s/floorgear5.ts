import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { bottle } from '../b/tableware';
import { loft, outward, type Ring } from '../b/shapes';
import { rod, TAU } from '../d/shapes';
import { ALLOY, BLACK, BRASS, LOOSE, roundRect, RUBBER, STEEL, vary } from '../o/common';
import { axle, beam, block, fine, lines, patch, spot, stroke } from './floorgear2';

/** A crate of paper and glass, and a pail for the kitchen whose lid does not close. */
function crateAndPail(p: Piece): void {
  const { b } = p, paper = (color: string) => p.paint({ finish: 'paper', color }), blue = p.paint({ finish: 'plastic', color: p.item.color ?? '#3f6f99' }), w = 0.186, d = 0.132, h = 0.185, twine = p.paint({ finish: 'wool', color: '#a8875a' });
  b.place([-0.129, 0, 0.004], 0, () => {
    const each = b.segments(2.6, 1), ring = (out: number, y: number): Vec3[] => roundRect(2 * (w + out), 2 * (d + out), 0.036 + out, each).map(([x, z]) => [x, y, z]), wall = (rows: readonly Vec3[][]): void => { const n = rows[0]!.length; b.grid(blue, n / b.quality, (rows.length - 1) / b.quality, (u, v) => rows[Math.round(v * (rows.length - 1))]![Math.round(u * n) % n]!, { closed: true }); };
    wall([ring(-0.011, 0), ring(0, h - 0.01)]); wall([ring(-0.004, h - 0.01), ring(-0.015, 0.008)]); b.polygon(blue, ring(-0.015, 0.008));
    b.sweep(blue, [[-0.004, -0.014], [-0.004, 0.002], [0.01, 0.002], [0.01, -0.014]], ring(0, h), { closed: true });
    for (let i = 0; i < (fine(b) ? 4 : 0); i++) { const x = (i - 1.5) * 0.088; beam(b, blue, [x, 0.006, d - 0.01], [x, h - 0.012, d + 0.001], 0.009, 0.009, [0, 0, 1]); } patch(b, p.paint({ finish: 'plastic', color: '#1f3a50' }), -0.052, 0.128, 0.104, 0.026, d + 0.0068);
    // Cartons slit open and stood on edge.
    ([['#b58c5b', -0.02, 0.3, 0.36, -4], ['#c7a274', 0.02, 0.27, 0.42, 3], ['#a67d4f', -0.03, 0.29, 0.3, -1.5]] as const).forEach(([color, x, cw, ch, roll], i) => b.place([x, 0.018, -0.094 + i * 0.023], 0, () => {
      const a = cw / 2; b.box(paper(color), [-a, 0, -0.004], [a, ch, 0.004], LOOSE); patch(b, paper('#8f6a42'), -a, ch * 0.76, cw, 0.0026, 0.0046);
      if (i === 1) { patch(b, paper('#dcc9a4'), -0.022, ch * 0.4, 0.044, ch * 0.6, 0.0048); patch(b, paper('#efe9db'), 0.045, ch * 0.8, 0.06, 0.045, 0.0048); }
    }, { pitch: -4, roll }));
    const green = p.paint({ finish: 'gloss', color: '#3f6142' });
    for (const [x, z, roll, tall] of [[0.064, 0.03, -4, 0.3], [0.132, 0.052, -8, 0.285]] as const) b.place([x, 0.01, z], 0, () => bottle(b, green, [0, 0, 0], 0.036, tall, 0.38, 9), { roll, pitch: 3 });
    // Newspapers folded once and tied, their folds up.
    b.place([-0.079, 0.01, 0.052], 3, () => {
      for (let i = 0; i < (fine(b) ? 5 : 3); i++) { const z = 0.042 - i * (fine(b) ? 0.0175 : 0.03), top = 0.268 + vary(p.random, 0, 0.006), x = vary(p.random, 0, 0.004); b.sweep(paper(i % 2 ? '#cfcbbf' : '#dbd7ca'), [[0.0075, 0], [-0.0075, 0], [-0.0082, top * 0.6], [0, top], [0.0082, top * 0.6]].map(([q, y]): Vec2 => [z + q!, y!]).reverse(), [[x - 0.086, 0, 0], [x + 0.086, 0, 0]], { smooth: true }); }
      patch(b, paper('#6b6963'), -0.074, 0.222, 0.128, 0.009, 0.0486); lines(p, -0.074, 0.206, 0.066, 4, 0.0115, 0.0497);
      if (!fine(b)) { patch(b, twine, -0.088, 0.1965, 0.176, 0.005, 0.0515); return; }
      b.tube(twine, [[-0.092, 0.2, 0.0535], [0.092, 0.2, 0.0535], [0.092, 0.2, -0.038], [-0.092, 0.2, -0.038]], 0.0023, { segments: 5, closed: true }); b.tube(twine, [[0.03, 0.1, 0.0535], [0.03, 0.255, 0.051], [0.03, 0.2765, 0.034], [0.03, 0.2765, -0.028]], 0.0023, { segments: 5, caps: false });
    }, { pitch: -2 });
  });
  b.place([0.204, 0, 0.002], 0, () => {
    const cream = p.paint({ finish: 'porcelain', color: '#e6dcc2' }), rim = p.paint({ finish: 'gloss', color: '#2f4a5c' }), H = 0.205, bow = b.segments(8, 5);
    b.lathe(cream, [0, 0, 0], [[0.068, 0], [0.0715, 0.004], [0.092, H - 0.004]], 16, 40); b.lathe(rim, [0, H - 0.006, 0], [[0.091, 0], [0.0965, 0.003], [0.088, 0.007]], 16, 70); b.lathe(p.paint({ finish: 'porcelain', color: '#8d846f' }), [0, 0, 0], [[0.088, H], [0.084, H - 0.04], [0, H - 0.04]], 12, 40);
    b.place([0, 0, 0], -32, () => {
      if (fine(b)) for (const s of [-1, 1]) b.box(cream, [s * 0.092 - 0.006, H - 0.042, -0.011], [s * 0.092 + 0.006, H - 0.016, 0.011], LOOSE);
      b.tube(p.paint(STEEL), Array.from({ length: bow + 1 }, (_, i): Vec3 => { const a = i / bow * Math.PI, s = Math.sin(a); return [-Math.cos(a) * 0.1, H - 0.028 - s * 0.084, 0.02 * s + 0.076 * Math.pow(s, 0.7)]; }), 0.0024, { segments: 5, caps: false }); rod(b, p.paint({ finish: 'oak', color: '#a87b48' }), [-0.033, H - 0.111, 0.0955], [0.033, H - 0.111, 0.0955], 0.0075, 7);
    });
    b.place([0, 0, 0], 34, () => {
      b.place([0, H + 0.003, -0.092], 0, () => { b.lathe(cream, [0, 0, 0.092], [[0.086, -0.003], [0.0965, -0.002], [0.0965, 0.003], [0.06, 0.013], [0, 0.018]], 16, 40); b.lathe(rim, [0, 0.0165, 0.092], [[0.007, 0], [0.0135, 0.013], [0.0115, 0.021], [0, 0.023]], 8, 50); }, { pitch: -25 });
      // Cut carrot tops push the lid up: forked feathers on bare stems, the lower ones hanging over the rim.
      const greens = ['#5d8a34', '#4a7a2e', '#7aa043'].map((color) => p.paint({ finish: 'leaf', color }, 'thin')), n = fine(b) ? 7 : 6, many = fine(b) ? 8 : 7, twigs = fine(b) ? 2 : 1;
      for (let i = 0; i < twigs; i++) b.lathe(p.paint({ finish: 'plastic', color: '#cc6420' }), [0.012 - i * 0.04, H - 0.022, 0.066 - i * 0.012], [[0.0185, 0], [0.0175, 0.012], [0.009, 0.019], [0, 0.02]], 6, 60);
      for (let i = 0; i < many; i++) {
        const a = -58 + 88 * i / (many - 1) + vary(p.random, 0, 5), q = (a + 34) / 180 * Math.PI, long = Math.min(0.1 + 0.05 * p.random(), 0.108 / Math.max(0.1, Math.sin(q)) - 0.05, 0.118 / Math.cos(q)), rise = [0.052, 0.03, 0.072][i % 3]! * (0.85 + 0.3 * p.random());
        b.place([0, H - 0.012, 0], a, () => {
          const at = (t: number): Vec3 => [0.006 * Math.sin(t * 3 + i), rise * Math.sin(t * 2.5) + (i % 3 === 1 ? -0.022 * t * t : 0), 0.05 + long * t], points: Vec3[] = [], faces: [number, number, number][] = [];
          for (let k = 0; k <= 2; k++) { const [x, y, z] = at(k / 2.4); points.push([x - 0.0014, y, z], [x + 0.0014, y, z]); if (k) { const q = k * 2; faces.push([q - 2, q - 1, q + 1], [q - 2, q + 1, q]); } }
          for (let k = 0; k < n; k++) for (const s of [-1, 1]) for (let f = 0; f < twigs; f++) {
            const t = 0.3 + 0.62 * (k + 0.25 * s) / (n - 1), from = at(t), to = at(t + 0.62 / n), l = 0.042 * Math.sin(Math.PI * (0.3 + 0.62 * t)) * (0.75 + 0.5 * p.random()) * (f ? 0.72 : 1), q = points.push(from, to, [from[0] + s * l * (f ? 0.62 : 0.95), from[1] + 0.004 + 0.012 * p.random() * (f ? -1 : 1), from[2] + l * (f ? 1 : 0.4)]) - 3;
            faces.push(s > 0 ? [q, q + 2, q + 1] : [q, q + 1, q + 2]);
          }
          b.mesh(greens[i % 3]!, points, faces, 8);
        });
      }
    });
  });
}

/** A tied bag, and the pedal bin that it came out of. */
function bagAndBin(p: Piece): void {
  const { b } = p, film = { finish: 'plastic', color: p.item.color ?? '#3b3e42' } as const, steel = p.paint(STEEL), black = p.paint(BLACK), tie = p.paint({ finish: 'plastic', color: '#d3b04c' }), r = 0.112, h = 0.335, phase = p.random() * TAU;
  type Fold = readonly [r: number, y: number, pleat: number];
  const skin = (brush: ReturnType<Piece['paint']>, columns: number, rings: readonly Fold[], lump: number): void => b.grid(brush, columns, (rings.length - 1) / b.quality, (u, v) => {
    const j = Math.round(v * (rings.length - 1)), [q, y, pleat] = rings[j]!, a = u * TAU, k = q * (1 + pleat * (0.55 * Math.sin(a * 5 + phase + y * 9) + 0.45 * Math.sin(a * 8 - y * 14)) + 0.035 * Math.sin(a * 2 + phase));
    return [k * Math.cos(a), y + (j ? lump * Math.sin(a * 3 + j * 1.7 + phase) : 0), -k * Math.sin(a) * 0.98];
  }, { closed: true });
  b.place([-0.165, 0, 0.012], 0, () => {
    skin(p.paint(film), 34, [[0.112, 0, 0.03], [0.143, 0.026, 0.035], [0.153, 0.085, 0.035], [0.149, 0.155, 0.04], [0.134, 0.215, 0.055], [0.104, 0.268, 0.1], [0.06, 0.312, 0.16], [0.02, 0.348, 0.1]], 0.006); skin(p.paint(film, 'thin'), 26, [[0.019, 0.346, 0.1], [0.036, 0.372, 0.2], [0.064, 0.402, 0.26]], 0.009);
    b.lathe(tie, [0, 0.336, 0], [[0.022, 0], [0.0285, 0.005], [0.0275, 0.012], [0.018, 0.016]], 12, 70); for (const s of [-1, 1]) b.tube(tie, [[s * 0.004, 0.344, 0.024], [s * 0.016 + 0.008, 0.343, 0.042], [s * 0.026 + 0.012, 0.318, 0.058]], 0.0034, { segments: 5, taper: (t) => 1 - 0.4 * t, caps: false });
  });
  b.place([0.19, 0, 0], -10, () => {
    b.lathe(black, [0, 0, 0], [[r + 0.002, 0], [r + 0.006, 0.004], [r + 0.005, 0.022], [r - 0.001, 0.025]], 22, 50); b.lathe(steel, [0, 0, 0], [[r, 0.023], [r, h - 0.016]], 24); b.lathe(black, [0, h - 0.018, 0], [[r - 0.001, 0], [r + 0.004, 0.003], [r + 0.003, 0.016], [r - 0.011, 0.018], [r - 0.012, 0.004]], 22, 50); b.lathe(p.paint({ finish: 'plastic', color: '#2b2d2f' }), [0, 0, 0], [[r - 0.012, h - 0.006], [r - 0.02, 0.05], [0, 0.05]], 18, 40);
    block(b, black, [-0.034, 0.006, r - 0.01], [0.034, 0.016, r + 0.045], 0.004); b.box(black, [-0.03, h - 0.02, -r - 0.016], [0.03, h + 0.008, -r + 0.004], LOOSE);
    // The lid stands open behind, its lining toward the viewer.
    b.place([0, h + 0.004, -r - 0.004], 0, () => outward(b, [0, r + 0.002, 0], () => { b.lathe(black, [0, 0, 0], [[r + 0.001, -0.002], [r + 0.001, 0.007], [r - 0.009, 0.006], [r - 0.012, 0.001], [0, 0.001]], 22, 40); b.lathe(steel, [0, 0, 0], [[0, -0.022], [r * 0.6, -0.019], [r * 0.92, -0.011], [r + 0.002, -0.001]], 22, 50); }), { pitch: -9 });
    axle(b, [-0.03, h + 0.002, -r - 0.008], () => rod(b, steel, [0, 0, 0], [0, 0.06, 0], 0.004, 6));
  });
}

/** Whose turn it is: a paper wheel of four jobs on the green bin. */
function choreBins(p: Piece): void {
  const { b } = p, x = 0.164, top = 0.5, paper = (color: string) => p.paint({ finish: 'paper', color });
  for (const [s, color, lid] of [[-1, '#8d9192', '#75797b'], [1, '#5d8062', '#4b6b51']] as const) b.place([s * x, 0, 0], 0, () => {
    const ring = (y: number, w: number, d: number): Ring => ({ y, x: w, z: d, n: 9 }), cap = p.paint({ finish: 'plastic', color: lid });
    loft(b, p.paint({ finish: 'plastic', color }), [ring(0, 0.124, 0.143), ring(0.006, 0.13, 0.149), ring(top - 0.03, 0.149, 0.168), ring(top - 0.026, 0.153, 0.172), ring(top, 0.153, 0.172)], 28);
    loft(b, cap, [ring(top - 0.005, 0.152, 0.171), ring(top - 0.004, 0.157, 0.176), ring(top + 0.022, 0.157, 0.176), ring(top + 0.033, 0.145, 0.164), ring(top + 0.037, 0, 0)], 28);
    block(b, cap, [-0.045, top, 0.17], [0.045, top + 0.012, 0.189], 0.004); for (const e of [-1, 1]) b.box(cap, [e * 0.09 - 0.018, top - 0.012, -0.186], [e * 0.09 + 0.018, top + 0.02, -0.17], LOOSE);
  });
  // The front leans out a little toward the top.
  b.place([x, 0.29, 0.1618], 0, () => {
    const R = 0.104, ink = paper('#473d35'), n = b.segments(7, 4), c = 0.049, two: readonly number[] = fine(b) ? [-1, 1] : [];
    outward(b, [0, 0, 0], () => b.lathe(paper('#efe9da'), [0, 0, 0], [[R + 0.004, 0], [R + 0.004, 0.004], [0, 0.004]], 26, 30));
    ['#e0b85c', '#c97b58', '#86a9b8', '#a3b77c'].forEach((color, q) => b.polygon(paper(color), [[0, 0, 0.0046], ...Array.from({ length: n + 1 }, (_, i): Vec3 => { const a = (q + i / n) * Math.PI / 2; return [Math.cos(a) * R, Math.sin(a) * R, 0.0046]; })], { bake: false }));
    const at = (cx: number, cy: number, list: readonly Vec2[], closed = false, smooth = 0): void => stroke(b, ink, list.map(([u, v]): Vec2 => [cx + u, cy + v]), 0.003, 0.0052, { closed, smooth }), round = (r: number, y = 0, k = 9): Vec2[] => Array.from({ length: k }, (_, i): Vec2 => [Math.cos(i / k * TAU) * r, y + Math.sin(i / k * TAU) * r]);
    at(c, c, [[-0.014, 0.012], [-0.011, -0.022], [0.011, -0.022], [0.014, 0.012]], true); at(c, c, [[-0.019, 0.016], [0.019, 0.016]]); at(c, c, [[-0.006, 0.017], [-0.005, 0.023], [0.005, 0.023], [0.006, 0.017]]); for (const s of two) at(c, c, [[s * 0.0045, 0.005], [s * 0.004, -0.015]]);
    at(-c, c, [[0.015, 0.029], [-0.004, -0.004]]); at(-c, c, [[-0.012, 0.0], [0.004, -0.009], [-0.004, -0.028], [-0.025, -0.015]], true); for (const s of two) at(-c, c, [[-0.004 + s * 0.003, -0.0045 - s * 0.0017], [-0.0145 + s * 0.0045, -0.0215 - s * 0.0028]]);
    for (const r of [0.024, 0.0145]) at(-c, -c, round(r), true, 2);
    at(c, -c, [[-0.0145, -0.003], [-0.01, -0.027], [0.01, -0.027], [0.0145, -0.003]], true); at(c, -c, [[0, -0.003], [0, 0.015]]); for (const s of two) at(c, -c, [[0, 0.002], [s * 0.009, 0.013], [s * 0.0145, 0.0105], [0, 0.002]]); at(c, -c, round(0.0062, 0.0205, 7), true);
    outward(b, [0, 0, 0.0045], () => b.lathe(p.paint(BRASS), [0, 0, 0], [[0.0065, 0], [0.005, 0.003], [0, 0.004]], 9)); b.polygon(paper('#3b3a38'), [[-0.0095, R + 0.019, 0.0062], [0, R - 0.006, 0.0062], [0.0095, R + 0.019, 0.0062]], { bake: false });
  }, { pitch: 2.5 });
}

/** A leaf net on a long pole, lying on the ground. */
function skimmer(p: Piece): void {
  const { b } = p, alloy = p.paint(ALLOY), black = p.paint(RUBBER), gray = p.paint({ finish: 'plastic', color: '#c9ccca' }), cx = -0.66, y = 0.012, W = 0.43, D = 0.33, corner = 0.085;
  const inset = (v: number, half: number): number => corner * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, Math.abs(v) - half + corner) / corner, 2)))), dip = (x: number, z: number): number => y + 0.002 - 0.0085 * (1 - Math.pow(x / 0.215, 4)) * (1 - Math.pow(z / 0.165, 4)), half = (z: number): number => W / 2 - inset(z, D / 2);
  b.place([0, 0, 0], 3.2, () => {
    b.tube(alloy, roundRect(W, D, corner, b.segments(4, 2)).map(([x, z]): Vec3 => [cx + x, y, z]).reverse(), 0.0105, { segments: 7, closed: true });
    b.grid(p.paint({ finish: 'sheer', color: p.item.color ?? '#3f7eae' }, 'thin'), 8, 8, (u, v) => { const z = (0.5 - v) * 0.326, x = (u * 2 - 1) * half(z); return [cx + x, dip(x, z), z]; });
    const cord = p.paint({ finish: 'canvas', color: '#235a88' }), n = fine(b) ? 15 : 9;
    for (let i = 1; i < n; i++) { const z = (i / n - 0.5) * 0.326, x = half(z); for (const f of [-1, 0]) b.quad(cord, [cx + f * x, dip(f * x, z) + 0.0012, z + 0.001], [x, dip((f + 1) * x, z) - dip(f * x, z), 0], [0, 0, -0.002], { bake: false }); }
    for (let i = 1; i < n + 4; i++) { const x = (i / (n + 4) - 0.5) * 0.42, z = 0.163 - inset(x, W / 2); b.quad(cord, [cx + x - 0.001, dip(x, 0) + 0.0018, z], [0.002, 0, 0], [0, 0, -2 * z], { bake: false }); }
    // The yoke, the pole in two lengths, the lock between them and the ribbed grip.
    for (const s of [-1, 1]) b.tube(gray, [[cx + 0.205, y, s * 0.085], [cx + 0.25, y + 0.002, s * 0.06], [cx + 0.292, y + 0.004, s * 0.012]], 0.009, { segments: 6, smooth: 2 });
    b.cylinder(gray, [cx + 0.27, 0.0185, 0], [cx + 0.38, 0.0185, 0], 0.0185, { top: 0.017, segments: 12, bevel: 0.003 }); rod(b, alloy, [cx + 0.375, 0.0185, 0], [0.33, 0.0165, 0], 0.0125, 12, false); b.cylinder(black, [0.3, 0.0185, 0], [0.37, 0.0185, 0], 0.0185, { segments: 12, bevel: 0.003 });
    rod(b, alloy, [0.36, 0.0165, 0], [0.74, 0.0165, 0], 0.0155, 12, false); b.cylinder(black, [0.7, 0.0175, 0], [0.872, 0.0175, 0], 0.0175, { segments: 12, bevel: 0.004 }); if (fine(b)) for (let i = 0; i < 5; i++) axle(b, [0.727 + i * 0.027, 0.0193, 0], () => b.lathe(black, [0, 0, 0], [[0.0172, -0.005], [0.0192, 0], [0.0172, 0.005]], 10));
    rod(b, p.paint(STEEL), [-0.32, 0.03, 0], [-0.32, 0.0385, 0], 0.0055, 8);
  });
  for (const [x, z, turn, long, color] of [[-0.74, 0.02, 40, 0.115, '#7a4f22'], [-0.6, -0.035, -65, 0.095, '#5f6a2c'], [-0.655, 0.115, 150, 0.1, '#96602a']] as const) b.place([x, y - 0.002, z], turn, () => {
    const wide = (t: number): number => 0.3 * long * Math.sin(Math.PI * Math.pow(Math.min(1, t * 1.04), 0.8));
    b.grid(p.paint({ finish: 'gloss', color }, 'thin'), 4, 7, (u, v) => { const s = u * 2 - 1; return [s * wide(v) * (1 + 0.12 * Math.sin(v * 25)), 0.004 + 0.009 * Math.abs(s) * v + 0.007 * v * v, (0.5 - v) * long]; });
    b.tube(p.paint({ finish: 'bark', color: '#6a4a28' }), [[0, 0.003, long * 0.5 + 0.022], [0, 0.0045, long * 0.5], [0, 0.0095, -long * 0.42]], 0.0011, { segments: 5, caps: false });
  });
}

/** A cover wound on its reel, the last turn hanging down in front. */
function coverReel(p: Piece): void {
  const { b } = p, navy = { finish: 'canvas', color: p.item.color ?? '#182d4b' } as const, edge = p.paint({ finish: 'canvas', color: '#2b4a74' }), alloy = p.paint(ALLOY), black = p.paint(RUBBER), y = 0.315, w = 0.66, wound = (a: number, x: number): number => 0.132 + 0.004 * Math.sin(a * 3 + x * 5) + 0.0035 * Math.sin(x * 19 + a * 2);
  rod(b, alloy, [-0.86, y, -0.02], [0.85, y, -0.02], 0.019, 10);
  b.place([0, 0, -0.02], 0, () => {
    b.grid(p.paint(navy), 20, 8, (u, v) => { const a = u * TAU, x = (0.5 - v) * 2 * w, r = wound(a, x); return [x, y + Math.sin(a) * r, Math.cos(a) * r]; }, { closed: true });
    for (const s of [-1, 1]) {
      const x = s * 0.77, turns = b.segments(28, 14), sides = b.segments(20, 5);
      b.place([s * w, y, 0], s * 90, () => { b.polygon(p.paint(navy), Array.from({ length: sides }, (_, i): Vec3 => { const a = -s * i / sides * TAU, r = wound(a, s * w); return [-s * Math.cos(a) * r, Math.sin(a) * r, 0]; }), { bake: false }); stroke(b, edge, Array.from({ length: turns + 1 }, (_, i): Vec2 => { const t = i / turns, a = t * TAU * 3; return [Math.cos(a) * (0.03 + 0.092 * t), Math.sin(a) * (0.03 + 0.092 * t)]; }), 0.0065, 0.0012); });
      for (const k of [-1, 1]) { b.tube(alloy, [[x, y - 0.01, k * 0.012], [x, 0.1, k * 0.14], [x, 0.045, k * 0.165]], 0.0125, { segments: 7, caps: false }); axle(b, [x - 0.016, 0.036, k * 0.165], () => b.lathe(black, [0, 0, 0], [[0, -0.001], [0.036, 0.003], [0.036, 0.029], [0, 0.033]], 11, 40)); }
      rod(b, alloy, [x, 0.1, -0.14], [x, 0.1, 0.14], 0.0095, 6, false); axle(b, [x - 0.022, y, 0], () => b.lathe(p.paint(BLACK), [0, 0, 0], [[0.02, 0], [0.034, 0.002], [0.034, 0.042], [0.02, 0.044]], 10, 40));
    }
    beam(b, alloy, [0.845, y - 0.012, 0], [0.845, y + 0.118, 0.045], 0.024, 0.007, [1, 0, 0]); rod(b, p.paint(BLACK), [0.845, y + 0.11, 0.042], [0.895, y + 0.11, 0.042], 0.0125, 9);
  });
  // The loose end leaves the roll in front; its hem is folded over and holds the eyelets.
  const fall = (u: number, v: number): Vec3 => { const x = (u - 0.5) * 2 * (w - 0.004), s = Math.pow(v, 1.1); return [x, 0.118 + (y - 0.108) * s + (1 - s) * 0.009 * Math.sin(x * 7 + 1), 0.108 + 0.016 * (1 - s) * Math.sin(x * 11) + 0.013 * Math.sin(Math.PI * s) + 0.006 * s]; }, many = 11;
  b.grid(p.paint(navy, 'thin'), 22, 5, fall); b.grid(edge, 22, 1, (u, v) => { const [x, low] = fall(u, 0), z = fall(u, 0.1 * v)[2]; return [x, low - 0.004 + 0.05 * v, z + 0.0035]; });
  for (let i = 0; i < many; i++) { const [x, low, z] = fall((i + 0.5) / many, 0.05); b.place([x, low + 0.006, z + 0.0045], 0, () => { outward(b, [0, 0, 0], () => b.lathe(p.paint(BRASS), [0, 0, 0], [[0.0145, 0], [0.0068, 0.003]], 9)); spot(b, p.paint({ finish: 'plastic', color: '#14181c' }), 0, 0, 0.0072, 0.0032, 6); }); }
}

/** Four cones and the cord that joins their tips. */
function cones(p: Piece): void {
  const { b } = p, orange = p.paint({ finish: 'plastic', color: p.item.color ?? '#cb5a1f' }), cord = p.paint({ finish: 'cotton', color: '#e9e6dc' }), h = 0.215, xs = [-0.765, -0.255, 0.255, 0.765];
  xs.forEach((x, i) => b.place([x, 0, 0], vary(p.random, 0, 7), () => {
    const rim = (r: number, y: number): Vec3[] => roundRect(r * 2, r * 2, 0.034, b.segments(2, 1)).map(([q, z]) => [q, y, z]), rows = [rim(0.098, 0), rim(0.098, 0.009), rim(0.092, 0.013)], m = rows[0]!.length;
    b.grid(orange, m / b.quality, 2 / b.quality, (u, v) => rows[Math.round(v * 2)]![Math.round(u * m) % m]!, { closed: true }); b.polygon(orange, rows[2]!);
    b.lathe(orange, [0, 0, 0], [[0.079, 0.0125], [0.071, 0.018], [0.0215, h - 0.003], [0.0135, h], [0.012, h - 0.02]], 18, 50); b.lathe(p.paint({ finish: 'plastic', color: '#2a1c14' }), [0, h - 0.018, 0], [[0.013, 0], [0, 0]], 8);
    b.lathe(cord, [0, h - 0.0175, 0], [[0.0215, 0], [0.0275, 0.0045], [0.0205, 0.009]], 10, 90);
    if (i % 3 === 0) { const s = i ? 1 : -1; b.tube(cord, [[s * 0.022, h - 0.012, 0.008], [s * 0.034, h - 0.03, 0.016], [s * 0.04, h - 0.075, 0.014], [s * 0.052, h - 0.12, 0.018]], 0.0034, { segments: 5, smooth: 2, caps: false }); }
  }));
  for (let i = 0; i < 3; i++) { const from = xs[i]! + 0.02, to = xs[i + 1]! - 0.02, sag = 0.045 + 0.02 * p.random(), n = b.segments(9, 4); b.tube(cord, Array.from({ length: n + 1 }, (_, k): Vec3 => { const t = k / n; return [from + (to - from) * t, h - 0.011 - sag * 4 * t * (1 - t), 0]; }), 0.0038, { segments: 5, caps: false }); }
}

export const bins = [crateAndPail, bagAndBin, choreBins] as const, poolGear = [skimmer, coverReel, cones] as const;
