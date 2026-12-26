import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { loft, slab } from '../b/shapes';
import { ALLOY, BLACK, BRASS, CHROME, LOOSE, RUBBER, STEEL, TAU, bar, board, roundRect } from '../o/common';
import { cable, fine, knobbly, line, mark, plate, rag, rod, spot, tone, variants, wires, type Build } from './equipment2';

const WHITE = '#dcdad3';
/** Something turned, its axis from `from` to `to`: [radius, distance] points. */
const spun = (b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, profile: readonly Vec2[], segments: number, crease = 40): void => b.along(from, to, () => b.lathe(brush, [0, 0, 0], profile, segments, crease));
/** A dial or knob on a front that faces +z: +y of the frame points out of it. */
const outward = (b: MeshBuilder, at: Vec3, build: () => void): void => b.place(at, 0, build, { pitch: 90 });

const pump: Build = (p) => {
  const { b } = p, black = tone(p, '#2b2d30'), soft = tone(p, '#36393c'), white = tone(p, '#e2e0d8', 'gloss'), y = 0.05, axis = y + 0.118, n = 16;
  b.box(tone(p, '#a3a19b', 'concrete'), [-0.3, 0, -0.215], [0.3, y, 0.215], { bevel: 0.007, skip: ['B'] });
  b.box(black, [-0.07, y, -0.075], [0.235, y + 0.022, 0.085], { bevel: fine(b) ? 0.006 : 0, skip: ['B'] });
  // The motor: ribbed along its length, a cowl over its fan and a box for its cable.
  const ribs = b.segments(18, 11) * 2, ring = (x: number): Vec3[] => Array.from({ length: ribs }, (_, i): Vec3 => { const a = i / ribs * TAU, r = i % 2 ? 0.068 : 0.077; return [x, axis + Math.cos(a) * r, Math.sin(a) * r]; });
  b.mesh(tone(p, '#2f3134', 'rubber'), [...ring(0.035), ...ring(0.185)], Array.from({ length: ribs }, (_, i): [number, number, number][] => { const j = (i + 1) % ribs; return [[i, j, ribs + j], [i, ribs + j, ribs + i]]; }).flat(), 25);
  spun(b, soft, [0.18, axis, 0], [0.26, axis, 0], [[0.081, 0], [0.081, 0.042], [0.069, 0.058], [0.05, 0.0585], [0, 0.054]], n);
  b.box(soft, [0.06, axis + 0.066, -0.036], [0.15, axis + 0.107, 0.036], { ...LOOSE, bevel: fine(b) ? 0.006 : 0 });
  spun(b, soft, [-0.045, axis, 0], [0.04, axis, 0], [[0, 0], [0.072, 0], [0.091, 0.014], [0.091, 0.05], [0.083, 0.062], [0.083, 0.079]], n);
  // The strainer in front of it, under a clear lid held by a ring with grips.
  const sx = -0.142, top = y + 0.196;
  b.lathe(black, [sx, y, 0.012], [[0.052, 0], [0.067, 0.03], [0.067, 0.168], [0.086, 0.17], [0.086, 0.191], [0.081, 0.197], [0.066, 0.197]], n);
  if (fine(b)) for (let i = 0; i < 6; i++) b.place([sx, y + 0.17, 0.012], i * 60 + 15, () => b.box(black, [0.082, 0, -0.012], [0.095, 0.022, 0.012], { ...LOOSE, skip: ['W', 'B'] }));
  b.lathe(tone(p, '#7d9aa3', 'gloss'), [sx, top - 0.018, 0.012], [[0.066, 0], [0, 0]], n); b.lathe(tone(p, '#d9d8cf'), [sx, top - 0.016, 0.012], [[0.057, 0], [0.056, 0.006], [0.046, 0]], 14); b.box(tone(p, '#d9d8cf'), [sx - 0.05, top - 0.016, 0.007], [sx + 0.05, top - 0.008, 0.017], LOOSE);
  b.lathe(p.paint({ finish: 'gloss', color: '#dfeaea' }, 'glass'), [sx, top + 0.001, 0.012], [[0.067, 0], [0.06, 0.012], [0.034, 0.02], [0, 0.022]], n, 60);
  const joint = (from: Vec3, to: Vec3): void => spun(b, white, from, to, [[0.024, 0], [0.034, 0.0015], [0.034, 0.026], [0.025, 0.0275]], 11);
  rod(b, white, [sx - 0.05, y + 0.112, 0.012], [-0.305, y + 0.112, 0.012], 0.0255, 14); joint([sx - 0.064, y + 0.112, 0.012], [-0.3, y + 0.112, 0.012]);
  rod(b, soft, [-0.003, axis + 0.04, 0], [-0.003, axis + 0.108, 0], 0.036, 14); rod(b, white, [-0.003, axis + 0.1, 0], [-0.003, 0.46, 0], 0.0255, 14, 0.002); joint([-0.003, axis + 0.106, 0], [-0.003, 0.46, 0]);
  // A socket on a short post holds the smart plug.
  const px = 0.2, pz = -0.168, py = 0.398;
  b.box(tone(p, '#6f7476'), [px - 0.045, y, pz - 0.03], [px + 0.045, 0.47, pz + 0.022], { bevel: fine(b) ? 0.006 : 0 });
  b.place([px, py, pz + 0.022], 0, () => { slab(b, white, roundRect(0.066, 0.074, 0.016, fine(b) ? 3 : 1), 0, 0.036, { bevel: 0.006 }); b.cylinder(black, [0, 0.036, 0.008], [0, 0.062, 0.008], 0.018, { segments: 9, bevel: 0.004 }); b.lathe(tone(p, '#4fd486', 'gloss', 'led'), [0, 0.0364, -0.0255], [[0.0068, 0], [0, 0.0012]], 8); }, { pitch: 90 });
  cable(b, black, [[px, py - 0.008, pz + 0.082], [px + 0.012, py - 0.07, pz + 0.1], [px + 0.07, 0.2, pz + 0.075], [0.283, 0.105, -0.086], [0.287, 0.085, -0.055], [0.284, 0.13, -0.03], [0.262, axis + 0.108, -0.014], [0.2, axis + 0.105, -0.006], [0.148, axis + 0.088, 0]], 0.0052, 2);
};

const fan: Build = (p) => {
  const { b } = p, steel = p.paint(STEEL), wire = p.paint(CHROME, 'thin'), R = 0.214, y = 0.274, blade = tone(p, p.item.color ?? '#9cc3d6', 'gloss', 'thin'), spokes = b.segments(20, 12);
  b.place([0, 0, 0], -36, () => {
    b.place([0, y, 0], 0, () => {
      const band = (r: number, z: number, wide = 0.0034): void => b.lathe(wire, [0, z, 0], [[r + wide / 2, -wide / 2], [r - wide / 2, wide / 2]], Math.max(14, 34 * Math.sqrt(r / R)));
      b.lathe(p.paint(STEEL, 'thin'), [0, -0.055, 0], [[R + 0.004, 0], [R, 0.006], [R, 0.104], [R + 0.004, 0.11]], 34);
      for (const [front, rings] of [[1, fine(b) ? [0.189, 0.16, 0.131, 0.103, 0.075] : [0.175, 0.125, 0.075]], [-1, fine(b) ? [0.157, 0.093] : [0.12]]] as const) {
        const out = (r: number): number => front * (0.056 + 0.024 * Math.cos(r / R * Math.PI / 2));
        for (const r of rings) band(r, out(r));
        const count = front > 0 ? spokes : spokes / 2;
        for (let i = 0; i < count; i++) { const a = i / count * TAU, at = (r: number): Vec3 => [Math.cos(a) * r, out(r), Math.sin(a) * r]; line(b, wire, [at(0.045), at(0.14), at(R)], 0.0034, [0, front, 0]); }
        b.lathe(steel, [0, front * 0.077, 0], front > 0 ? [[0.05, -0.004], [0.048, 0.003], [0.03, 0.007], [0, 0.008]] : [[0, -0.05], [0.04, -0.048], [0.05, -0.03], [0.05, 0.02]], 14);
      }
      for (let k = 0; k < 3; k++) b.grid(blade, 6, 4, (u, v) => { const r = 0.03 + v * 0.163, wide = 0.42 + 0.95 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.82 + 0.1)), 0.8), a = k / 3 * TAU + 0.4 + (u - 0.5) * wide + v * 0.35; return [Math.cos(a) * r, (0.5 - u) * (0.062 - 0.02 * v) * (0.5 + 0.5 * Math.min(1, v * 3)), -Math.sin(a) * r]; });
      b.lathe(p.paint(BLACK), [0, -0.03, 0], [[0.036, 0], [0.036, 0.05], [0.026, 0.066], [0, 0.07]], 12);
    }, { pitch: 90 });
    const foot = tone(p, '#5d6467', 'steel'), side = R + 0.024;
    b.tube(foot, [[-side, 0.0125, 0.12], [-side, 0.0125, -0.09], [-side + 0.03, 0.0125, -0.12], [side - 0.03, 0.0125, -0.12], [side, 0.0125, -0.09], [side, 0.0125, 0.12]], 0.0125, { segments: 8 });
    for (const s of [-1, 1]) {
      b.tube(foot, [[s * side, 0.02, 0], [s * side, y, 0]], 0.0115, { segments: 8 }); b.cylinder(foot, [s * (side + 0.016), y, 0], [s * (R - 0.002), y, 0], 0.017, { segments: 10, bevel: 0.002 });
      for (const z of [-0.075, 0.1]) rod(b, p.paint(RUBBER), [s * side, 0, z], [s * side, 0.018, z], 0.0175, 8);
    }
  });
};

const oilCan: Build = (p) => {
  const { b } = p, shell = tone(p, p.item.color ?? '#b9bdbd'), black = p.paint(BLACK), red = tone(p, '#b43a2e', 'plastic', 'thin'), X = 0.092, D = 0.062, h = 0.268;
  b.place([-0.13, 0, -0.095], 14, () => {
    const at = (y: number, k = 1, cx = 0, n = 5): { y: number; x: number; z: number; n: number; cx: number } => ({ y, x: X * k, z: D * k, n, cx });
    loft(b, shell, [at(0, 0.93), at(0.006), at(h * 0.62), { ...at(h * 0.72), z: D * 0.98 }, { ...at(h * 0.84, 0.86, 0.006, 4), z: D * 0.86 }, { ...at(h * 0.93, 0.6, 0.026, 3), z: D * 0.62 }, { ...at(h * 0.985, 0.3, 0.05, 2), z: 0.028 }, { ...at(h + 0.006, 0.25, 0.052, 2), z: 0.023 }], 24);
    b.tube(shell, [[-0.082, h * 0.66, 0], [-0.09, h * 0.87, 0], [-0.072, h * 1.0, 0], [-0.02, h * 1.02, 0], [0.026, h * 0.975, 0]], 0.0135, { segments: 8, smooth: 2, caps: false });
    b.lathe(black, [0.052, h, 0], [[0.027, 0], [0.028, 0.002], [0.028, 0.022], [0.0255, 0.026], [0, 0.026]], 16);
    if (fine(b)) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = Math.cos(a), s = Math.sin(a); b.box(black, [0.052 + c * 0.028 - 0.0018, h + 0.003, s * 0.028 - 0.0018], [0.052 + c * 0.028 + 0.0018, h + 0.021, s * 0.028 + 0.0018], { ...LOOSE, skip: ['B'] }); }
    plate(b, tone(p, '#e4dfd2', 'paper'), roundRect(0.134, 0.118, 0.008, 2).map(([x, z]): Vec2 => [x, h * 0.34 - z]), D - 0.002, D + 0.0012);
    b.occluder([-X, 0, -D], [X, h * 0.8, D]);
  });
  b.lathe(red, [0.096, 0, -0.1], [[0.068, 0], [0.069, 0.004], [0.066, 0.01], [0.064, 0.02], [0.019, 0.066], [0.0155, 0.072], [0.009, 0.132], [0.0065, 0.132], [0.012, 0.074]], 20);
  const blue = tone(p, '#4d6f97', 'cotton'), y = rag(p, blue, [0.015, 0.12], 0.33, 0.205, { turn: 7, layers: 3, thick: 0.007 }), steel = p.paint(STEEL);
  b.place([0.01, y + 0.0032, 0.128], 13, () => {
    b.box(steel, [-0.255, -0.0008, -0.0032], [0.21, 0.0012, 0.0032], LOOSE); b.box(tone(p, '#5a4426', 'gloss'), [-0.255, -0.0012, -0.0036], [-0.175, 0.0017, 0.0036], LOOSE);
    for (const x of [-0.176, -0.21]) b.box(steel, [x - 0.0012, -0.001, -0.0055], [x + 0.0012, 0.0022, 0.0055], LOOSE);
    b.tube(steel, [[0.2, 0.0015, 0], [0.216, 0.003, 0.009], [0.234, 0.004, 0.0095], [0.243, 0.004, 0], [0.234, 0.004, -0.0095], [0.216, 0.003, -0.009], [0.2, 0.0015, 0]], 0.0024, { segments: 6, smooth: 2, caps: false });
  });
};

const boots: Build = (p) => {
  const { b, random } = p, red = tone(p, '#b1392f', 'paint'), white = tone(p, '#dedbd1', 'paint'), ink = p.paint(BLACK), lean = -9, count = 10, each = 1.15 / count;
  b.place([-0.055, 0.0032, -0.052], 5, () => {
    for (let i = 0; i < count; i++) {
      b.box(i % 2 ? white : red, [-0.021, i * each, -0.013], [0.021, (i + 1) * each, 0.013], { ...LOOSE, skip: i === 0 ? [] : i === count - 1 ? ['B'] : ['T', 'B'] });
      if (fine(b)) for (let t = 1; t < 5; t++) b.quad(i % 2 ? ink : white, [-0.021, (i + t / 5) * each, 0.0134], [t % 2 ? 0.011 : 0.016, 0, 0], [0, 0.0022, 0], LOOSE);
    }
    // Two tags on strings around the same mark.
    const twine = tone(p, '#c9b48a', 'cotton'), tag = tone(p, '#e0b946', 'paper', 'thin'), at = 0.748;
    b.box(twine, [-0.0235, at, -0.0155], [0.0235, at + 0.006, 0.0155], LOOSE); b.box(twine, [-0.0235, at + 0.008, -0.0155], [0.0235, at + 0.0125, 0.0155], LOOSE);
    for (const [x, tilt, low, away] of [[-0.047, -5, 0.032, 18], [0.047, 6, 0.036, -16]] as const) {
      cable(b, twine, [[x * 0.42, at + 0.006, 0.0165], [x * 0.8, at - low * 0.3, 0.026], [x, at - low, 0.022]], 0.0014, 2);
      b.place([x, at - low + 0.004, 0.022], away, () => { b.polygon(tag, [[-0.026, -0.1], [0.026, -0.1], [0.026, -0.016], [0.012, 0], [-0.012, 0], [-0.026, -0.016]].map(([a, c]): Vec3 => [a!, c!, 0]), { bake: false }); b.quad(ink, [-0.004, -0.0125, 0.0006], [0.008, 0, 0], [0, 0.006, 0], LOOSE); }, { roll: tilt, pitch: -lean });
    }
  }, { pitch: lean });
  const rubber = tone(p, p.item.color ?? '#3a4f3c', 'gloss'), dark = tone(p, '#232724', 'rubber'), mud = tone(p, '#75604a', 'concrete'), cols = 16;
  const RINGS: readonly (readonly [number, number, number, number])[] = [[0.02, 0.012, 0.137, 0.048], [0.045, 0.012, 0.138, 0.049], [0.07, 0.004, 0.127, 0.047], [0.092, -0.018, 0.1, 0.044], [0.118, -0.046, 0.067, 0.041], [0.16, -0.06, 0.05, 0.0405], [0.23, -0.064, 0.052, 0.046], [0.3, -0.066, 0.058, 0.053]];
  for (const [x, z, turn, tilt] of [[-0.135, 0.075, 17, 0], [0.115, 0.045, -24, 2]] as const) b.place([x, 0, z], turn, () => {
    const q = random() * 9;
    b.prism(dark, Array.from({ length: 14 }, (_, i): Vec2 => { const a = i / 14 * TAU, s = Math.sin(a); return [Math.cos(a) * (s > 0 ? 0.054 : 0.046), 0.012 + s * 0.146]; }), 0, 0.021, { bake: false });
    loft(b, rubber, RINGS.map(([y, cz, hz, hx], i) => ({ y, x: hx, z: hz, n: i < 3 ? 2.6 : 2.1, cz: cz + tilt * 0.001 * i })), cols);
    loft(b, dark, [{ y: 0.3, x: 0.053, z: 0.058, n: 2.1, cz: -0.066 }, { y: 0.306, x: 0.0555, z: 0.0605, n: 2.1, cz: -0.066 }, { y: 0.306, x: 0.05, z: 0.055, n: 2.1, cz: -0.066 }, { y: 0.27, x: 0.046, z: 0.05, n: 2.1, cz: -0.066 }, { y: 0.262, x: 0.002, z: 0.002, n: 2, cz: -0.066 }], cols);
    // Dried mud up to an uneven line.
    b.grid(mud, cols * 1.3, 2, (u, v) => { const a = -u * TAU, s = Math.sin(a), up = 0.004 + v * (0.05 + 0.017 * Math.sin(u * 19 + q) + 0.011 * Math.sin(u * 43 + q)), k = up > 0.045 ? 1 - (up - 0.045) * 2.4 : 1, o = v > 0.9 ? 1.004 : 1.028; return [Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.82) * 0.0495 * o, up, 0.012 + Math.sign(s) * Math.pow(Math.abs(s), 0.82) * 0.138 * o * k]; }, { closed: true });
    b.occluder([-0.045, 0, -0.12], [0.045, 0.08, 0.14]);
  });
};

const measuringWheel: Build = (p) => {
  const { b } = p, orange = tone(p, p.item.color ?? '#d9742b'), black = p.paint(BLACK), steel = p.paint(STEEL), R = 0.142, hub: Vec3 = [-0.17, R, 0.02], head: Vec3 = [0.2, 1.05, -0.09], on = (t: number): Vec3 => [hub[0] + (head[0] - hub[0]) * t, hub[1] + (head[1] - hub[1]) * t, hub[2] - 0.03 + (head[2] - hub[2] + 0.03) * t];
  b.place(hub, 0, () => {
    b.lathe(p.paint(RUBBER), [0, -0.011, 0], [[R - 0.01, 0], [R - 0.001, 0.003], [R, 0.011], [R - 0.001, 0.019], [R - 0.01, 0.022]], 34, 60);
    b.lathe(orange, [0, -0.009, 0], [[R - 0.009, 0.018], [R - 0.026, 0.018]], 34, 30); if (fine(b)) b.lathe(orange, [0, -0.009, 0], [[R - 0.026, 0.018], [R - 0.026, 0]], 34);
    for (let i = 0; i < 5; i++) b.place([0, 0, 0], i * 72 + 18, () => b.prism(orange, [[0.018, -0.013], [R - 0.022, -0.009], [R - 0.022, 0.009], [0.018, 0.013]], -0.006, 0.006, { bake: false, bottom: true }));
    b.cylinder(orange, [0, -0.013, 0], [0, 0.013, 0], 0.029, { segments: 14 }); b.cylinder(steel, [0, -0.036, 0], [0, 0.019, 0], 0.0085, { segments: 7, bevel: 0.0015 });
  }, { pitch: 90 });
  bar(b, black, on(0), on(0.17), 0.026, 0.009); b.tube(black, [on(0.14), on(0.99)], 0.0105, { segments: 9 });
  b.tube(p.paint(RUBBER), [on(0.93), on(0.99), [head[0] + 0.026, head[1] + 0.028, head[2] - 0.004], [head[0] + 0.082, head[1] + 0.03, head[2] - 0.006]], 0.0165, { segments: 9, smooth: 2 });
  b.along(on(0.2), on(0.3), () => {
    b.box(orange, [-0.034, 0, -0.012], [0.034, 0.088, 0.044], { ...LOOSE, bevel: 0.007 }); b.box(black, [-0.026, 0.024, 0.0425], [0.026, 0.05, 0.0465], { ...LOOSE, bevel: 0.0015 });
    for (let i = 0; i < 5; i++) b.quad(tone(p, '#e6e3d8'), [-0.0228 + i * 0.0092, 0.029, 0.0468], [0.0076, 0, 0], [0, 0.016, 0], LOOSE);
    b.cylinder(black, [0.026, 0.068, 0.02], [0.044, 0.068, 0.02], 0.008, { segments: 8, bevel: 0.002 });
  });
  for (const [x, z] of [[0.055, 0.12], [0.03, -0.17]] as const) { rod(b, steel, on(0.33), [x, 0.006, z], 0.005, 6); b.cylinder(p.paint(RUBBER), [x, 0, z], [x, 0.012, z], 0.009, { segments: 7, bevel: 0.002 }); }
  // Three paper ribbons from one knot: two of a length and one longer.
  const knot = on(0.83);
  b.along(on(0.822), on(0.842), (l) => b.cylinder(tone(p, '#c9b48a', 'cotton'), [0, 0, 0], [0, l, 0], 0.0135, { segments: 8, bevel: 0.003 }));
  for (const [i, color, long] of [[0, '#e3dcc9', 0.27], [1, '#dcc88f', 0.27], [2, '#c98f7c', 0.345]] as const) b.grid(tone(p, color, 'paper', 'thin'), 1, 9, (u, v) => { const t = v * long, sway = Math.sin(v * 5.5 + i * 1.3) * 0.006 * v; return [knot[0] - 0.012 + Math.min(1, v * 6) * (i - 1) * 0.026 + (0.5 - u) * -0.0195 * Math.min(1, 0.4 + v * 5) , knot[1] - t, knot[2] + 0.0145 + sway + 0.004 * Math.min(1, v * 6)]; });
};

const hubMotor: Build = (p) => {
  const { b } = p, steel = tone(p, '#8b9092', 'steel'), chrome = p.paint(CHROME), wire = p.paint(CHROME, 'thin'), black = tone(p, '#2b2d30', 'steel'), R = 0.238, y = 0.272, n = 40, spokes = b.segments(28, 16);
  b.place([0, 0, 0.02], 24, () => {
    b.place([0, y, 0], 0, () => {
      b.lathe(tone(p, '#2a2a2b', 'rubber'), [0, 0, 0], [[R - 0.024, -0.014], [R - 0.004, -0.0125], [R - 0.004, 0.0125], [R - 0.024, 0.014]], n, 100);
      b.lathe(p.paint(ALLOY), [0, 0, 0], [[R - 0.024, 0.0125], [R - 0.041, 0.0085], [R - 0.041, -0.0085], [R - 0.024, -0.0125]], n, 30);
      for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU, s = i % 2 ? 1 : -1, c = a + (i % 4 < 2 ? 0.42 : -0.42); line(b, wire, [[Math.cos(c) * 0.08, s * 0.026, Math.sin(c) * 0.08], [Math.cos(a) * (R - 0.039), 0, Math.sin(a) * (R - 0.039)]], 0.0028); }
      b.lathe(black, [0, 0, 0], [[0, -0.046], [0.052, -0.046], [0.079, -0.034], [0.087, -0.028], [0.081, -0.02], [0.081, 0.02], [0.087, 0.028], [0.079, 0.034], [0.052, 0.046], [0, 0.046]], 22, 32);
      for (let i = 0; i < 6; i++) spot(b, chrome, [Math.cos(i / 6 * TAU) * 0.041, 0.0464, Math.sin(i / 6 * TAU) * 0.041], 0.0036, 6);
      rod(b, chrome, [0, -0.092, 0], [0, 0.092, 0], 0.0065, 7);
    }, { pitch: 90 });
    for (const s of [-1, 1]) {
      const z = s * 0.078;
      for (const k of [-1, 1]) bar(b, steel, [k * 0.15, 0.014, z], [k * 0.012, y + 0.008, z], 0.022, 0.007);
      b.box(steel, [-0.2, 0, z - 0.014], [0.2, 0.016, z + 0.014], { bevel: fine(b) ? 0.003 : 0 }); b.box(steel, [-0.02, y - 0.022, z - 0.005], [0.02, y + 0.026, z + 0.005], LOOSE);
      outward(b, [0, y, z + (s > 0 ? 0.005 : -0.013)], () => b.lathe(chrome, [0, 0, 0], [[0.013, 0], [0.013, 0.007], [0.011, 0.009], [0, 0.009]], 6, 20));
    }
    b.box(steel, [-0.19, 0.002, -0.078], [-0.165, 0.013, 0.078], LOOSE); b.box(steel, [0.165, 0.002, -0.078], [0.19, 0.013, 0.078], LOOSE);
    // Two rods behind the wheel carry the board with the measured line.
    for (const s of [-1, 1]) rod(b, steel, [s * 0.178, 0.01, -0.078], [s * 0.178, 0.7, -0.1], 0.0055, 7);
    b.place([0, 0.64, -0.086], 0, () => {
      const w = 0.5, h = 0.17, thin = tone(p, '#8b8f90', 'paper'), orange = tone(p, '#e07a24', 'gloss'), hill = (x: number): number => 0.03 + 0.068 * Math.exp(-(Math.pow((x - 0.07) / 0.115, 2))) + 0.008 * Math.sin(x * 13), on = (x: number, up: number, z: number): Vec3 => [x, up, z], m = fine(b) ? 18 : 11, across = (i: number): number => -0.225 + i / m * 0.45;
      b.box(tone(p, '#e2dfd6', 'paintedWood'), [-w / 2, 0, -0.006], [w / 2, h, 0.006], { bevel: fine(b) ? 0.003 : 0 });
      for (const k of [0, 1, 2]) line(b, thin, Array.from({ length: m + 1 }, (_, i) => on(across(i), hill(across(i)) - k * 0.0105, 0.0064)), 0.0024, [0, 0, 1]);
      line(b, orange, [on(-0.225, 0.052, 0.0072), on(-0.15, 0.056, 0.0072), on(-0.08, 0.052, 0.0072), on(0.0, 0.062, 0.0072), on(0.02, 0.072, 0.0072), on(0.032, 0.156, 0.0072), on(0.046, 0.074, 0.0072), on(0.07, 0.07, 0.0072), on(0.14, 0.05, 0.0072), on(0.225, 0.046, 0.0072)], 0.0042, [0, 0, 1]);
    }, { pitch: -8 });
  });
};

const rover: Build = (p) => {
  const { b } = p, alloy = p.paint(ALLOY), steel = p.paint(STEEL), black = p.paint(BLACK), r = 0.062, X = 0.128, y = 0.118, Z = [0.182, -0.002, -0.182];
  b.place([0, 0, 0], 62, () => {
    for (const s of [-1, 1] as const) {
      const x = s * (X + 0.028), side = s * (X - 0.012);
      for (const z of Z) { knobbly(p, [x + s * 0.012, r, z], r, 0.052, steel, s); if (fine(b)) b.cylinder(black, [side, r, z], [x - s * 0.01, r, z], 0.0135, { segments: 5, bevel: 0, caps: false }); }
      // Rocker and bogie: the front pair of wheels swings on an arm of its own.
      const arm = (from: Vec2, to: Vec2, x0: number): void => b.sweep(alloy, [[-0.0028, -0.0105], [-0.0028, 0.0105], [0.0028, 0.0105], [0.0028, -0.0105]], [[x0, from[1], from[0]], [x0, to[1], to[0]]], { up: [0, 1, 0] }), pin = (z: number, h: number, x0: number): void => { if (fine(b)) spun(b, steel, [x0, h, z], [x0 + s * 0.007, h, z], [[0.0085, 0], [0.0085, 0.007], [0, 0.007]], 6); };
      arm([Z[2]!, r], [-0.05, y + 0.022], side); arm([-0.05, y + 0.022], [0.09, r + 0.05], side); arm([Z[1]!, r], [0.09, r + 0.05], side + s * 0.006); arm([0.09, r + 0.05], [Z[0]!, r], side + s * 0.006);
      pin(-0.05, y + 0.022, side); pin(0.09, r + 0.05, side + s * 0.006);
    }
    // An open tray: floor and folded sides.
    const w = 0.094, d = 0.165, t = 0.003, top = y + 0.045;
    b.box(alloy, [-w, y, -d], [w, y + t, d]);
    for (const [x0, z0, x1, z1] of [[-w, -d, -w + t, d], [w - t, -d, w, d], [-w, -d, w, -d + t], [-w, d - t, w, d]] as const) b.box(alloy, [x0, y, z0], [x1, z0 > 0 ? top - 0.018 : top, z1], LOOSE);
    b.place([-0.008, y + 0.014, -0.022], 4, () => {
      b.box(tone(p, '#2f7a4d', 'gloss'), [-0.062, 0, -0.05], [0.062, 0.003, 0.05], LOOSE);
      for (const [cx, cz, cw, cd, ch] of ([[-0.018, -0.008, 0.032, 0.032, 0.006], [0.036, 0.022, 0.022, 0.014, 0.005], [0.032, -0.03, 0.014, 0.02, 0.012]] as const).slice(0, fine(b) ? 3 : 2)) b.box(black, [cx - cw / 2, 0.003, cz - cd / 2], [cx + cw / 2, 0.003 + ch, cz + cd / 2], { ...LOOSE, skip: ['B'] });
      b.box(steel, [-0.066, 0.003, 0.018], [-0.044, 0.014, 0.036], { ...LOOSE, skip: ['B'] });
      if (fine(b)) for (let i = 0; i < 6; i++) mark(b, tone(p, '#cfae5a', 'brass'), -0.02 + i * 0.0075, 0.042, 0.004, 0.006, 0.0033);
    });
    b.box(tone(p, '#4a4f55'), [-0.05, y + t, -0.152], [0.05, y + 0.04, -0.09], LOOSE);
    wires(p, [[0.022, y + 0.02, 0.018], [0.034, y + 0.064, 0.06], [0.006, y + 0.056, 0.118], [-0.018, y + 0.036, 0.165], [-0.012, y + 0.026, 0.196]], -78, 0.0026, fine(b) ? 3 : 2);
  }, { scale: 0.86 });
};

const printer: Build = (p) => {
  const { b } = p, frame = tone(p, '#2a2c2f', 'steel'), black = p.paint(BLACK), steel = p.paint(STEEL), gray = tone(p, '#c9cbc8', 'steel'), white = tone(p, '#e8e5dc'), W = 0.27, D = 0.215, top = 0.5, ease = fine(b) ? 0.004 : 0;
  for (const y of [0.13, top - 0.022]) b.box(tone(p, '#c2a079', 'plywood'), [-W, y, -D], [W, y + 0.022, D], { bevel: ease });
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const cx = x * (W - 0.02), cz = z * (D - 0.02);
    b.box(gray, [cx - 0.013, 0.07, cz - 0.013], [cx + 0.013, top - 0.02, cz + 0.013], { ...LOOSE, skip: ['T', 'B'] });
    rod(b, p.paint(RUBBER), [cx - 0.011, 0.031, cz + 0.012], [cx + 0.011, 0.031, cz + 0.012], 0.031, 9); b.box(steel, [cx - 0.015, 0.026, cz - 0.004], [cx + 0.015, 0.072, cz + 0.012], LOOSE);
  }
  // Base, gantry and carriage.
  const bar4 = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, brush = frame): void => b.box(brush, [x0, y0, z0], [x1, y1, z1], { ...LOOSE, bevel: brush === frame && fine(b) ? 0.0025 : 0 }), u = 0.205, hi = 0.945, nz = -0.03;
  b.box(frame, [-u, top + 0.008, -0.17], [u, top + 0.062, 0.17], { bevel: ease }); b.box(p.paint(RUBBER), [-0.185, top, -0.15], [0.185, top + 0.009, 0.15], LOOSE);
  for (const s of [-1, 1]) { bar4(s * (u - 0.013) - 0.013, top + 0.05, nz - 0.013, s * (u - 0.013) + 0.013, hi, nz + 0.013); rod(b, steel, [s * (u - 0.045), top + 0.06, nz], [s * (u - 0.045), hi - 0.02, nz], 0.004, 6); }
  bar4(-u, hi - 0.004, nz - 0.013, u, hi + 0.022, nz + 0.013); const cy = top + 0.302; bar4(-u + 0.01, cy, nz + 0.014, u - 0.01, cy + 0.022, nz + 0.034, gray);
  bar4(-0.012, cy - 0.022, nz + 0.032, 0.05, cy + 0.05, nz + 0.078, black); b.cylinder(steel, [0.019, cy - 0.024, nz + 0.055], [0.019, cy - 0.044, nz + 0.055], 0.009, { top: 0.002, segments: 8, bevel: 0 });
  cable(b, black, [[0.02, cy + 0.05, nz + 0.05], [0.03, cy + 0.12, nz + 0.04], [-0.02, hi + 0.06, nz], [-0.075, hi + 0.075, nz + 0.0]], 0.003, 3);
  // The plate under it, and a spool of white filament on top.
  b.box(tone(p, '#55595c', 'steel'), [-0.125, top + 0.079, -0.12], [0.125, top + 0.085, 0.13], { bevel: ease / 3 }); b.box(black, [-0.03, top + 0.06, -0.15], [0.03, top + 0.079, 0.15], LOOSE);
  spun(b, white, [-0.115, hi + 0.092, nz], [-0.055, hi + 0.092, nz], [[0.058, 0.004], [0.058, 0.046]], 16); for (const x of [-0.116, -0.07]) spun(b, black, [x, hi + 0.092, nz], [x + 0.01, hi + 0.092, nz], [[0, 0], [0.07, 0], [0.07, 0.004], [0, 0.004]], 16);
  bar4(-0.1, hi + 0.02, nz - 0.008, -0.08, hi + 0.098, nz + 0.008); plate(b, p.paint({ finish: 'gloss', color: '#171b1e' }), roundRect(0.07, 0.03, 0.004, 1).map(([x, z]): Vec2 => [x + 0.12, z + top + 0.035]), 0.17, 0.1725); b.place([0.05, top + 0.035, 0.17], 0, () => b.cylinder(gray, [0, 0, 0], [0, 0.01, 0], 0.012, { segments: 12, bevel: 0.002 }), { pitch: 90 });
  staircase(p, white, [0.0, top + 0.085, 0.03]);
};

/** A printed spiral stair as tall as a hand; the landing at its top is still to come, so post and rail end above the last step. */
function staircase(p: Piece, white: Brush, at: Vec3): void {
  const { b } = p, steps = 13, rise = 0.0118, r = 0.05, turn = 25, near = fine(b);
  b.place(at, 200, () => {
    b.lathe(white, [0, 0, 0], [[0.056, 0], [0.056, 0.004], [0, 0.004]], 20); rod(b, white, [0, 0, 0], [0, steps * rise + 0.014, 0], 0.0065, 8);
    const foot = (i: number, k = r - 0.002): Vec2 => { const a = (i + 0.5) * turn / 360 * TAU; return [Math.cos(a) * k, -Math.sin(a) * k]; };
    for (let i = 0; i < steps; i++) {
      const y = 0.004 + (i + 1) * rise, [a0, a1] = [i * turn, (i + 1.12) * turn].map((v) => v / 360 * TAU) as [number, number], [px, pz] = foot(i);
      b.prism(white, [[0, 0], [Math.cos(a0) * r, -Math.sin(a0) * r], [Math.cos((a0 + a1) / 2) * r * 1.02, -Math.sin((a0 + a1) / 2) * r * 1.02], [Math.cos(a1) * r, -Math.sin(a1) * r]], y - 0.0042, y, { bake: false, bottom: near });
      if (near) b.box(white, [px - 0.0011, y, pz - 0.0011], [px + 0.0011, y + 0.03, pz + 0.0011], { ...LOOSE, skip: ['T', 'B'] });
    }
    cable(b, white, Array.from({ length: steps }, (_, i): Vec3 => { const [x, z] = foot(i); return [x, 0.035 + (i + 1) * rise, z]; }), 0.0022);
  });
}

export const workshopGear = variants([pump, fan, oilCan, boots, measuringWheel, hubMotor, rover, printer]);

/** A round gauge on a front that faces +y: `at` 0-1 is where its needle stands on a scale of 270 degrees. */
export function gauge(p: Piece, r: number, at: number, { rim = p.paint(CHROME), ticks = 10, needle = '#b3372c' }: { rim?: Brush; ticks?: number; needle?: string } = {}): void {
  const { b } = p, ink = p.paint(BLACK), angle = (t: number): number => (225 - 270 * t) / 360 * TAU, deep = r * 0.16, tip = angle(at), dir: Vec2 = [Math.cos(tip), -Math.sin(tip)];
  b.lathe(rim, [0, 0, 0], [[r, 0], [r * 1.01, deep * 0.8], [r * 0.93, deep * 1.02], [r * 0.885, deep * 0.5]], 30, 50); b.lathe(tone(p, '#e9e6dc', 'paper'), [0, deep * 0.5, 0], [[r * 0.89, 0], [0, 0]], 30);
  for (let i = 0; i <= ticks; i++) { const a = angle(i / ticks), long = i % 5 ? 0.1 : 0.17, c = Math.cos(a), s = -Math.sin(a), w = Math.max(0.001, r * (i % 5 ? 0.013 : 0.022)), y = deep * 0.5 + 0.0004, k0 = r * 0.82, k1 = r * (0.82 - long); b.polygon(ink, [[c * k1 + s * w, y, s * k1 - c * w], [c * k1 - s * w, y, s * k1 + c * w], [c * k0 - s * w, y, s * k0 + c * w], [c * k0 + s * w, y, s * k0 - c * w]].map(([x, h, z]): Vec3 => [x!, h!, z!]), { bake: false }); }
  const y = deep * 0.72, side: Vec2 = [-dir[1], dir[0]], w = r * 0.035;
  b.polygon(tone(p, needle, 'gloss'), [[-0.2, 0.8], [-0.2, -0.8], [0.1, -1], [0.74, -0.25], [0.74, 0.25], [0.1, 1]].map(([k, s]): Vec3 => [dir[0] * k! * r - side[0] * s! * w, y, dir[1] * k! * r - side[1] * s! * w]), { bake: false });
  b.lathe(ink, [0, deep * 0.5, 0], [[r * 0.085, 0], [r * 0.08, deep * 0.36], [0, deep * 0.4]], 10);
}

export const boiler: Build = (p) => {
  const { b, w, h, d } = p, back = -d / 2, front = d / 2 - 0.014, foot = 0.2, white = tone(p, p.item.color ?? WHITE, 'gloss'), gray = tone(p, '#8d9294'), dark = p.paint(BLACK), copper = p.paint({ finish: 'copper' }), brass = p.paint(BRASS), strip = foot + 0.098;
  if (fine(b)) b.roundedBox(white, [-w / 2, strip + 0.003, back], [w / 2, h, front], 0.034, { segments: 2 }); else b.box(white, [-w / 2, strip + 0.003, back], [w / 2, h, front], { bevel: 0.022 });
  b.box(dark, [-w / 2 + 0.008, strip - 0.006, back], [w / 2 - 0.008, strip + 0.04, front - 0.012], LOOSE); board(b, gray, [0, back + (front - back) / 2 - 0.002], w - 0.004, front - back - 0.004, 0.03, foot, strip - 0.002, { ease: 0.006, corners: 3 });
  outward(b, [0, foot + 0.049, front - 0.004], () => {
    b.place([-0.122, 0, 0], 0, () => gauge(p, 0.036, 0.42, { needle: '#26282a', ticks: 8 }));
    for (const [x, turn] of [[0.052, 40], [0.136, -25]] as const) b.place([x, 0, 0], turn, () => { b.lathe(tone(p, '#6d7274'), [0, 0, 0], [[0.0315, 0.0004], [0, 0.0008]], 18); b.lathe(tone(p, '#d3d2cb'), [0, 0.002, 0], [[0.0245, 0], [0.0225, 0.0185], [0, 0.0195]], 18); b.box(dark, [-0.0018, 0.0195, -0.021], [0.0018, 0.0205, -0.006], LOOSE); });
    b.lathe(tone(p, '#7be0a0', 'gloss', 'led'), [-0.03, 0.0006, 0], [[0.004, 0], [0, 0.001]], 8);
  });
  for (const [i, x] of [-0.135, -0.05, 0.045, 0.13].entries()) {
    const z = -0.055, r = i % 3 === 0 ? 0.0135 : 0.011;
    rod(b, copper, [x, 0, z], [x, foot + 0.006, z], r, 10); b.lathe(brass, [x, foot - 0.034, z], [[r, 0], [r * 1.75, 0.0015], [r * 1.75, 0.018], [r * 1.35, 0.021], [r * 1.35, 0.036]], 6, 20);
    if (i % 3) continue;
    b.lathe(brass, [x, 0.07, z], [[r, 0], [r * 1.45, 0.002], [r * 1.6, 0.02], [r * 1.45, 0.038], [r, 0.04]], 8, 50); rod(b, brass, [x, 0.09, z], [x, 0.09, z + 0.034], 0.006, 6); bar(b, tone(p, i ? '#3f6d9c' : '#b03a2e'), [x - 0.026, 0.09, z + 0.034], [x + 0.026, 0.09, z + 0.034], 0.007, 0.011);
  }
};
