import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { LOOSE, TAU, blend, times } from '../c/common';
import { limb } from '../d/shapes';
import { BOARD, CARD, LEAD, OAK, PALE, PANE, WALNUT, arc, arcade, arrow, bead, blocks, cut, hues, isFine, oneOf, paperTree, pavilion, pyramid, rect, round, type Make } from './models2';
import { floorModels } from './models3';
import { woodSamples } from './models4';
import { pencil } from './common';

const thread: Surface = { finish: 'cotton', color: '#8a8378' };

/** A chair with its back toward -z, `s` times 5 cm high. */
function chair(p: Piece, brush: Brush, x: number, z: number, y: number, turn: number, s = 1): void {
  const { b } = p, a = 0.0095;
  b.place([x, y, z], turn, () => {
    blocks(b, brush, [-a, a].flatMap((u) => [-a, a].map((v) => [u, 0, v, 0.0032, v < 0 ? 0.048 : 0.022, 0.0032] as const)), { upright: true, skip: ['T', 'B'] });
    blocks(b, brush, [[0, 0.022, 0, 0.0235, 0.003, 0.0235]], { skip: [] }); blocks(b, brush, [[0, 0.036, -a, 0.016, 0.01, 0.002]], { skip: [] });
  }, { scale: s });
}
function table(p: Piece, brush: Brush, x: number, z: number, y: number, turn: number, w: number, d: number, h: number): void {
  const { b } = p;
  b.place([x, y, z], turn, () => { blocks(b, brush, [-1, 1].flatMap((s) => [-1, 1].map((t) => [s * (w / 2 - 0.005), 0, t * (d / 2 - 0.005), 0.0038, h, 0.0038] as const)), { upright: true, skip: ['T', 'B'] }); blocks(b, brush, [[0, h, 0, w, 0.0035, d]], { skip: [], bevel: 0.0008 }); });
}

/** 1: a room open in front. */
const room: Make = (p) => {
  const { b } = p, card = p.paint(CARD), wood = p.paint(PALE), lead = p.paint(LEAD), y = 0.007, n = 8, rise = 0.0145, run = 0.0165, z0 = 0.034, high = 0.2;
  blocks(b, p.paint(BOARD), [[0, 0, 0, 0.378, 0.004, 0.258]], { bevel: 0.0008 }); blocks(b, card, [[0, 0.004, -0.024, 0.346, 0.003, 0.2]], { bevel: 0.0006 });
  cut(b, card, rect(-0.173, y, 0.173, high), -0.124, -0.12, { holes: [round(0.055, 0.126, 0.044, b.segments(24, 12)), rect(-0.16, y + n * rise, -0.116, y + n * rise + 0.062)] });
  for (const [x, low] of [[-0.173, 0.1], [0.169, 0.03]] as const) b.place([x, 0, 0], 90, () => { cut(b, card, [[-0.076, y], [0.12, y], [0.12, high], [0.06, high], [-0.076, low]], 0, 0.004); });
  // Stairs along the left wall, closed toward the room.
  const at = (i: number): number => z0 - i * run, x0 = -0.169, w = 0.062, back = -0.12;
  for (let i = 0; i < n; i++) { b.quad(card, [x0, y + i * rise, at(i)], [w, 0, 0], [0, rise, 0], LOOSE); b.quad(card, [x0, y + (i + 1) * rise, at(i)], [w, 0, 0], [0, 0, (i === n - 1 ? back : at(i + 1)) - at(i)], LOOSE); }
  b.polygon(card, [[z0, 0], [back, 0], [back, n], ...times(n, (i) => [[at(n - 1 - i), n - i], [at(n - 1 - i), n - 1 - i]]).flat().slice(0, -1)].map(([z, k]): Vec3 => [x0 + w, y + k! * rise, z!]), { bake: false });
  // The round window's bars, the bench under it and the furniture.
  blocks(b, card, [[0.055, 0.082, -0.122, 0.0026, 0.088, 0.0026], [0.055, 0.1247, -0.122, 0.088, 0.0026, 0.0026]]);
  blocks(b, card, [[0.055, y, -0.103, 0.14, 0.021, 0.03]], { bevel: 0.0006 }); blocks(b, wood, [[0.055, y + 0.021, -0.102, 0.146, 0.004, 0.034]], { bevel: 0.0008 });
  table(p, wood, 0.088, -0.018, y, 8, 0.074, 0.042, 0.036); chair(p, wood, 0.07, 0.016, y, 190); chair(p, wood, 0.108, -0.055, y, 12); if (isFine(b)) chair(p, wood, 0.03, -0.03, y, 118);
  arrow(b, lead, [[0.02, 0.064], [-0.07, 0.068], [-0.128, 0.062], [-0.138, 0.04]], y + 0.0005); arrow(b, lead, [[0.13, 0.066], [0.06, 0.05], [-0.01, 0.01], [-0.014, -0.05], [0.004, -0.082]], y + 0.0005);
  if (isFine(b)) pencil(p, [0.035, 0.104], 4, '#c8912f', { y: 0.004 });
};

/** 2: one house with a court, twice. */
const houses: Make = (p) => {
  const { b } = p, card = p.paint(CARD), roof = p.paint({ ...CARD, color: '#e1ddd3' }), dark = p.paint({ ...LEAD, color: '#80878a' }), a = 0.046, w = 0.0225, eave = 0.042, ridge = 0.068, out = 0.005, y = 0.003;
  for (const s of [-1, 1]) b.place([s * 0.097, 0, s * 0.004], s * -2.5, () => {
    const path: Vec3[] = [[a, 0, a], [a, 0, -a], [-a, 0, -a], [-a, 0, a]];
    blocks(b, p.paint(BOARD), [[0, 0, 0, 0.178, y, 0.2]], { bevel: 0.0008 });
    b.sweep(card, [[-w, y], [-w, eave], [w, eave], [w, y]], path, { closed: true }); b.sweep(roof, [[-w - out, eave], [0, ridge], [w + out, eave]], path, { closed: true });
    for (let k = 0; k < 4; k++) b.place([0, 0, 0], k * 90, () => { for (let i = 0; i < 5; i++) { const door = k === 0 && i === 2; b.quad(dark, [-0.0565 + i * 0.026, door ? y : 0.017, a + w + 0.0006], [0.009, 0, 0], [0, door ? 0.024 : 0.014, 0], LOOSE); } });
    blocks(b, card, [[0, y, a + w + 0.005, 0.018, 0.002, 0.01]]);
    if (s < 0) return;
    const lean = Math.atan2(ridge - eave, w + out);
    b.place([0, (eave + ridge) / 2, a + (w + out) / 2], 0, () => { for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.0195; blocks(b, card, [[x, 0, 0, 0.0135, 0.0022, 0.016]], { bevel: 0.0005 }); b.quad(p.paint(PANE), [x - 0.005, 0.0026, 0.0062], [0.01, 0, 0], [0, 0, -0.0124], LOOSE); } }, { pitch: lean * 360 / TAU });
    blocks(b, card, [[0, y, -a, 0.032, 0.107, 0.032], [0, 0.109, -a, 0.037, 0.004, 0.037]], { bevel: 0.0005 }); pyramid(b, roof, [0, 0.113, -a], 0.034, 0.022);
    for (const turn of [0, 90]) b.place([0, 0.092, -a], turn, () => {
      for (const [r, z, brush] of [[0.0122, 0.0165, dark], [0.0106, 0.0169, card]] as const) b.polygon(brush, round(0, 0, r, b.segments(16, 8)).map(([u, v]): Vec3 => [u, v, z]), { bake: false });
      for (const [long, a0] of [[0.0085, 60], [0.006, 150]] as const) b.place([0, 0, 0.0173], 0, () => { b.quad(dark, [-0.0009, -0.001, 0], [0.0018, 0, 0], [0, long, 0], LOOSE); }, { roll: a0 });
    });
  });
};

/** 3: folded boats, one behind the other. */
const boats: Make = (p) => {
  const { b, random } = p, hue = hues(p), thin = (color: string): Brush => hue('paper', color, 'thin'), single = thin('#cdd3cf'), double = thin('#eceee8'), hollow = thin('#969d9a'), red = thin('#b5291f'), stick = p.paint(PALE);
  for (let i = 0; i < 3; i++) b.place([(i - 1) * 0.124, 0, (1 - i) * 0.03], 24 + random() * 10, () => {
    // Tracing paper turns whiter where it lies double: in the folded brim and the peak.
    const brim = (s: number, side: number): Vec3 => [0.069 * s, 0.035 + 0.015 * s * s, side * 0.027 * (1 - s * s)], keel = (s: number, side: number): Vec3 => [0.036 * s, 0.0004, side * 0.011 * (1 - s * s)];
    const hull = (side: number, from: number, to: number, off: number) => (u: number, v: number): Vec3 => { const s = (u * 2 - 1) * side, k = from + (to - from) * v, q = keel(s, side), r = brim(s, side); return [q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k, q[2] + (r[2] - q[2]) * k + side * off]; };
    for (const side of [-1, 1]) { b.grid(single, 8, 1, hull(side, 0, 1, 0)); b.grid(double, 8, 1, hull(side, 0.4, 1.02, 0.0009)); }
    b.polygon(hollow, times(10, (j): Vec3 => { const a = j / 10 * TAU; return [Math.cos(a) * 0.05, 0.016, -Math.sin(a) * 0.0165]; }), { bake: false });
    b.mesh(double, [[-0.03, 0.017, 0], [0, 0.017, 0.0075], [0.03, 0.017, 0], [0, 0.017, -0.0075], [0, 0.08, 0]], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], 10);
    b.cylinder(stick, [0, 0.06, 0], [0.002, 0.136, 0], 0.0012, { segments: 5, bevel: 0, top: 0.0005 });
    b.grid(red, 3, 4, (u, w) => { const v = w * 0.97; return [0.002 + 0.035 * u * (1 - v), 0.087 + 0.044 * v + 0.003 * u, 0.0014 + 0.009 * Math.sin(u * Math.PI) * (1 - v)]; });
  });
};

/** 4: a walled court with arches, and three benches to choose from. */
const courtyard: Make = (p) => {
  const { b } = p, hue = hues(p), card = p.paint(CARD), half = 0.082, h = 0.058, t = 0.004, zc = -0.036, y = 0.003;
  blocks(b, p.paint({ ...BOARD, color: '#c3c3bd' }), [[0, 0, 0, 0.36, y, 0.256]], { bevel: 0.0008 });
  b.quad(hue('concrete', '#8f918f'), [-half, y + 0.0006, zc + half], [2 * half, 0, 0], [0, 0, -2 * half], LOOSE);
  for (let k = 0; k < 4; k++) b.place([0, y, zc], k * 90, () => { const long = 2 * half - (k % 2 ? 2 * t : 0); b.place([-long / 2, 0, half - t], 0, () => { cut(b, card, arcade(long, h, 3, 0.013, b.segments(5, 3)), 0, t); }); });
  paperTree(p, [0.018, y, zc - 0.012], 0.092);
  for (const [i, wood] of [PALE, WALNUT, { finish: 'honedStone', color: '#8c8d8a' } as Surface].entries()) b.place([(i - 1) * 0.112, y, 0.112], 0, () => {
    const brush = p.paint(wood), line = arc(0, 0.014, 0.058, 212, 328, b.segments(6, 3)).map(([x, z]): Vec3 => [x, 0, z + 0.018]);
    b.sweep(brush, [[-0.0085, 0.0125], [-0.0085, 0.017], [0.0085, 0.017], [0.0085, 0.0125]], line, { caps: isFine(b) });
    if (isFine(b)) for (const s of [-1, 1]) b.place([s * 0.029, 0, -0.017], s * -32, () => { blocks(b, brush, [[0, 0, 0, 0.005, 0.0125, 0.013]], { skip: ['B', 'T'] }); });
  });
};

/** 5: a covered bridge of acrylic between two towers. */
const bridge: Make = (p) => {
  const { b } = p, hue = hues(p), card = p.paint(CARD), dark = p.paint({ ...LEAD, color: '#7b8285' }), edge = hue('gloss', '#86bfa2'), pane = hue('gloss', '#5fae8c', 'glass'), milk = hue('gloss', '#1f7d55', 'frosted'), y = 0.082, x = 0.133, d = 0.024, h = 0.04;
  blocks(b, p.paint(BOARD), [[0, 0, 0, 0.378, 0.004, 0.13]], { bevel: 0.0008 });
  for (const [s, tall] of [[-1, 0.215], [1, 0.18]] as const) b.place([s * 0.158, 0.004, 0], 0, () => {
    blocks(b, card, [[0, 0, 0, 0.052, tall, 0.075], [0, tall, 0, 0.056, 0.004, 0.079]], { bevel: 0.0006 });
    for (const turn of isFine(b) ? [0, 180] : [0]) b.place([0, 0, 0], turn, () => { for (let r = 0; r < Math.floor(tall / 0.027) - 1; r++) for (let c = 0; c < 3; c++) b.quad(dark, [-0.0195 + c * 0.0145, 0.022 + r * 0.027, 0.0381], [0.0095, 0, 0], [0, 0.014, 0], LOOSE); });
  });
  b.quad(milk, [-x, y, d], [2 * x, 0, 0], [0, 0, -2 * d], LOOSE);
  for (const z of [-d, d]) { b.quad(pane, [-x, y, z], [2 * x, 0, 0], [0, h, 0], LOOSE); blocks(b, edge, [[0, y - 0.003, z, 2 * x, 0.004, 0.003], [0, y + h, z, 2 * x, 0.003, 0.003]], { skip: ['E', 'W'] }); for (const u of [-0.5, 0, 0.5]) blocks(b, edge, [[u * x * 1.33, y, z, 0.002, h, 0.0022]], { skip: ['T', 'B'] }); }
  b.quad(pane, [-x, y + h + 0.003, d], [2 * x, 0, 0], [0, 0, -2 * d], LOOSE); for (const u of [-0.96, -0.665, -0.3325, 0, 0.3325, 0.665, 0.96]) blocks(b, edge, [[u * x, y + h, 0, 0.0022, 0.003, 2 * d]], { skip: ['B', 'N', 'S'] });
  for (let i = 0; i < 7; i++) b.lathe(hue('gloss', '#dd7a28'), [(i - 3) * 0.037, y + 0.0005, 0], [[0.0062, 0], [0.0055, 0.0035], [0, 0.0045]], 9, 60);
};

/** Painted cubes `u` across with eased edges: runs of [x, y, z, how many each way, color], counted in cubes from the middle of the foot. */
function cubes(p: Piece, u: number, runs: readonly (readonly [x: number, y: number, z: number, nx: number, ny: number, nz: number, color: string])[]): void {
  const { b } = p, hue = hues(p), taken = new Set<string>(), each = (run: typeof runs[number], act: (x: number, y: number, z: number) => void): void => { const [x, y, z, nx, ny, nz] = run; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) act(x + i, y + j, z + k); }, near = [['E', 1, 0, 0], ['W', -1, 0, 0], ['T', 0, 1, 0], ['B', 0, -1, 0], ['S', 0, 0, 1], ['N', 0, 0, -1]] as const, e = u * 0.05;
  for (const run of runs) each(run, (x, y, z) => taken.add(`${x},${y},${z}`));
  for (const run of runs) {
    const [x, y, z, nx, ny, nz, color] = run, brush = hue('paintedWood', color);
    // What shows in the joints between them.
    b.box(hue('paintedWood', '#57504a'), [x * u + e, y * u + (y ? e : 0), z * u + e], [(x + nx) * u - e, (y + ny) * u - e, (z + nz) * u - e], { ...LOOSE, skip: y === 0 ? ['B'] : [] });
    const [bevel, gap] = isFine(b) ? [e, 0] : [0, e * 0.4];
    each(run, (i, j, k) => { b.box(brush, [i * u + gap, j * u + gap, k * u + gap], [(i + 1) * u - gap, (j + 1) * u - gap, (k + 1) * u - gap], { ...LOOSE, bevel, skip: near.filter(([face, dx, dy, dz]) => (face === 'B' && j === 0) || taken.has(`${i + dx},${j + dy},${k + dz}`)).map(([face]) => face) }); });
  }
}

/** 6: a boat of cubes. */
const cubeBoat: Make = (p) => {
  const { b } = p, hue = hues(p), u = 0.03, blue = '#3f6c93', white = '#e6e1d6';
  b.place([-0.03, 0, -0.02], 0, () => {
    cubes(p, u, [[-3, 0, -1, 6, 1, 2, blue], [-4, 1, -1, 8, 1, 2, '#48779f'], [-5, 2, -1, 2, 1, 2, blue], [3, 2, -1, 2, 1, 2, blue], [-2, 2, -1, 4, 1, 2, white], [-1, 3, -1, 2, 1, 2, white]]);
    b.cylinder(p.paint(PALE), [0, 4 * u, 0], [0, 0.255, 0], 0.0024, { segments: 7, bevel: 0.0006 });
  });
  for (const [x, z, turn, color] of [[0.15, 0.03, 24, '#c8963c'], [0.11, 0.085, -12, '#a8483a'], [0.165, 0.09, 50, white]] as const) b.place([x, 0, z], turn, () => { b.box(hue('paintedWood', color), [-u / 2, 0, -u / 2], [u / 2, u, u / 2], { ...LOOSE, bevel: 0.0015, skip: ['B'] }); });
};

/** 7: clay animals on their stage. */
const clayPlay: Make = (p) => {
  const { b } = p, hue = hues(p), clay = (color: string): Brush => hue('wax', color), y = 0.026, black = clay('#26242a'), soft = { rings: 1, spans: 1, dome: 0.7 }, stop = (x: number, h: number, z: number, wide: number, deep = wide): { at: Vec3; wide: number; deep: number } => ({ at: [x, h, z], wide, deep });
  blocks(b, p.paint(OAK), [[0, 0, 0, 0.36, 0.02, 0.19]]); blocks(b, p.paint(PALE), [[0, 0.02, 0, 0.374, 0.006, 0.195]]); for (const z of [-0.049, 0, 0.049]) b.quad(p.paint({ ...PALE, color: '#7d6242' }), [-0.187, 0.0262, z + 0.0008], [0.374, 0, 0], [0, 0, -0.0016], LOOSE);
  b.place([-0.115, y, 0.005], 28, () => {
    const blue = clay('#3f6ea8'), pale = clay('#a9c0d6');
    limb(b, blue, [stop(0, 0.02, -0.014, 0.024), stop(0, 0.045, 0, 0.019), stop(0, 0.07, 0.01, 0.012)], { ...soft, segments: 9 }); limb(b, blue, [stop(0, 0.086, 0.002, 0.02, 0.017), stop(0, 0.082, 0.02, 0.012, 0.01), stop(0, 0.079, 0.038, 0.005, 0.0045)], { ...soft, segments: 9 });
    for (const s of [-1, 1]) { b.mesh(blue, [[s * 0.003, 0.097, 0.005], [s * 0.019, 0.093, 0.003], [s * 0.011, 0.095, -0.008], [s * 0.016, 0.123, -0.003]], [[0, 1, 3], [1, 2, 3], [2, 0, 3]].map(([i, j, k]) => (s > 0 ? [i, j, k] : [j, i, k]) as [number, number, number]), 60); bead(b, black, [s * 0.0105, 0.088, 0.0165], 0.003); b.cylinder(blue, [s * 0.0095, 0, 0.018], [s * 0.007, 0.05, 0.008], 0.0062, { segments: 6, bevel: 0, caps: false }); }
    bead(b, black, [0, 0.0805, 0.0405], 0.0032);
    limb(b, blue, [stop(0.01, 0.012, -0.03, 0.007), stop(0.042, 0.015, -0.032, 0.013), stop(0.06, 0.036, -0.02, 0.014)], { ...soft, side: [0, 1, 0], segments: 7 }); limb(b, pale, [stop(0.0605, 0.038, -0.018, 0.0138, 0.0135), stop(0.061, 0.06, -0.008, 0.004)], { ...soft, side: [0, 0, 1], segments: 7 });
  });
  b.place([0.012, y, -0.02], -12, () => {
    const yellow = clay('#dcae35'), orange = clay('#cf6a2a');
    b.ellipsoid(yellow, [0, 0.037, 0], [0.024, 0.023, 0.03], { segments: 8 }); b.ellipsoid(yellow, [0, 0.066, 0.015], [0.0158, 0.0158, 0.0158], { segments: 8 });
    b.cylinder(orange, [0, 0.066, 0.027], [0, 0.063, 0.043], 0.0055, { top: 0.0005, segments: 5, bevel: 0, caps: false }); b.mesh(yellow, [[-0.01, 0.042, -0.022], [0.01, 0.042, -0.022], [0.014, 0.062, -0.052], [-0.014, 0.062, -0.052], [0, 0.03, -0.024]], [[0, 1, 2], [0, 2, 3], [1, 4, 2], [2, 4, 3], [3, 4, 0]], 20);
    for (const s of [-1, 1]) { bead(b, black, [s * 0.0075, 0.071, 0.0275], 0.0028); b.cylinder(orange, [s * 0.009, 0, 0.005], [s * 0.008, 0.02, 0.002], 0.0028, { segments: 5, bevel: 0, caps: false }); b.mesh(clay('#c99626'), [[s * 0.022, 0.05, 0.01], [s * 0.021, 0.028, 0.004], [s * 0.022, 0.036, -0.036], [s * 0.0295, 0.04, -0.006]], ([[0, 1, 3], [1, 2, 3], [2, 0, 3]] as const).map(([i, j, k]) => (s < 0 ? [i, j, k] : [j, i, k]) as [number, number, number]), 80); }
  });
  b.place([0.12, y, 0.01], -8, () => {
    const orange = clay('#d9772f'), sand = clay('#e3b98a');
    limb(b, sand, [stop(-0.052, 0.004, 0, 0.003, 0.004), stop(0, 0.007, 0, 0.013, 0.007), stop(0.038, 0.01, 0, 0.012, 0.01), stop(0.05, 0.034, 0, 0.0095)], { ...soft, side: [0, 0, 1], segments: 7 });
    for (const s of [-1, 1]) { b.cylinder(sand, [0.052, 0.036, s * 0.004], [0.06, 0.06, s * 0.009], 0.0017, { segments: 5, bevel: 0, caps: false }); b.lathe(black, [0.0602, 0.0585, s * 0.009], [[0.0022, 0], [0.0033, 0.0022], [0, 0.005]], 6, 90); }
    // The house is one long roll of clay, wound up.
    b.tube(orange, times(b.segments(18, 11), (_, t): Vec3 => { const a = -0.9 + t * 1.9 * TAU, q = 0.027 * (1 - t * 0.78); return [-0.004 + Math.cos(a) * q, 0.0455 + Math.sin(a) * q, 0.003 * t]; }), 0.0098, { segments: 5, taper: (t) => 1 - t * 0.5 });
  });
};

/** 8: a balloon on a wire. */
const balloon: Make = (p) => {
  const { b } = p, hue = hues(p), top = 0.256, r = 0.074, gores = 14, by = 0.036, profile = (t: number): Vec2 => { const a = t * Math.PI, k = Math.min(1, t / 0.55); return [Math.max(0.0004, r * Math.pow(Math.sin(a), t < 0.5 ? 1 : 0.86) * (0.5 + 0.5 * k)), top - 0.158 + 0.079 * (1 - Math.cos(a))]; }, ring = (t: number, i: number): Vec3 => { const [q, y] = profile(t), a = i / 8 * TAU; return [Math.cos(a) * q * 1.01, y, Math.sin(a) * q * 1.01]; };
  b.lathe(p.paint(OAK), [0, 0, 0], [[0.044, 0], [0.046, 0.004], [0.043, 0.012], [0, 0.0125]], 22, 50); b.tube(hue('steel'), [[0, 0.01, 0], [0.002, 0.05, 0.001], [0, 0.12, 0]], 0.0012, { segments: 5, caps: false });
  for (let i = 0; i < gores; i++) b.grid(hue('paper', i % 2 ? '#dba93a' : '#a92c22'), 1, 9, (u, v) => { const a = (i + u) / gores * TAU, [q, y] = profile(0.13 + 0.87 * v); return [Math.cos(a) * q, y, -Math.sin(a) * q]; });
  const [mouth, my] = profile(0.13); b.lathe(hue('paper', '#8f2c24'), [0, my - 0.005, 0], [[mouth, 0], [mouth + 0.001, 0.007]], 14);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.tube(p.paint(thread), [[Math.cos(a) * 0.0155, by + 0.024, Math.sin(a) * 0.0155], ring(0.3, i)], 0.0009, { segments: 5, caps: false }); }
  b.lathe(hue('wicker', '#a9783f'), [0, by, 0], [[0, 0], [0.0125, 0], [0.0165, 0.021], [0.0182, 0.0235], [0.0165, 0.026], [0.0145, 0.024], [0.011, 0.005]], 11, 50);
};

/** 9: a printed lantern of flat facets. */
const facets: Make = (p) => {
  const { b } = p, hue = hues(p), gray = hue('plastic', '#77797a'), amber = hue('gloss', '#e0962c', 'shade'), hex = (r: number, y: number, a: number): Vec3[] => round(0, 0, r, 6).map(([x, z]): Vec3 => { const c = Math.cos(a), s = Math.sin(a); return [x * c - z * s, y, -(x * s + z * c)]; });
  const low = hex(0.04, 0, 0), wide = hex(0.068, 0.05, 0), high = hex(0.064, 0.118, Math.PI / 6), top = hex(0.03, 0.158, Math.PI / 6), solid = (points: Vec3[]): void => { b.polygon(gray, points, { bake: false }); };
  /** A facet with a pane set into its frame. */
  const window = (points: readonly Vec3[]): void => {
    const c = [0, 1, 2].map((k) => points.reduce((sum, q) => sum + q[k]!, 0) / points.length), toward = (q: Vec3, t: number): Vec3 => [0, 1, 2].map((k) => q[k]! + (c[k]! - q[k]!) * t) as unknown as Vec3, sunk = (q: Vec3): Vec3 => [q[0] * 0.965, q[1], q[2] * 0.965], inner = points.map((q) => toward(q, 0.24)), deep = inner.map(sunk);
    points.forEach((q, i) => { const j = (i + 1) % points.length; solid([q, points[j]!, inner[j]!, inner[i]!]); solid([inner[i]!, inner[j]!, deep[j]!, deep[i]!]); });
    b.polygon(amber, deep, { bake: false });
  };
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; solid([low[i]!, low[j]!, wide[j]!, wide[i]!]); window([wide[i]!, wide[j]!, high[i]!]); window([wide[j]!, high[j]!, high[i]!]); window([high[i]!, high[j]!, top[j]!, top[i]!]); }
  solid(top); blocks(b, gray, [[0, 0.158, 0, 0.026, 0.006, 0.026]], { bevel: 0.001 }); b.tube(gray, arc(0, 0.182, 0.0185, -60, 240, 10).map(([x, y]): Vec3 => [x, y, 0]), 0.0034, { segments: 6 });
};

/** 10: methane. */
const molecule: Make = (p) => {
  const { b } = p, hue = hues(p), long = 0.112, small = 0.0255, c: Vec3 = [0, long / 3 + small, 0], ends: Vec3[] = [[0, c[1] + long, 0], ...times(3, (i): Vec3 => { const a = 0.5 + i / 3 * TAU; return [Math.cos(a) * long * 0.943, small, Math.sin(a) * long * 0.943]; })];
  b.ellipsoid(hue('gloss', '#26272a'), c, [0.033, 0.033, 0.033], { segments: 14 });
  for (const e of ends) { b.cylinder(hue('plastic', '#8d9091'), c, e, 0.0065, { segments: 6, bevel: 0, caps: false }); b.ellipsoid(hue('gloss', '#e4e1d9'), e, [small, small, small], { segments: 12 }); }
};

/** 11: steps under slats. */
const pergola: Make = (p) => {
  const { b } = p, wood = p.paint(PALE), step = p.paint({ ...PALE, color: '#dcc09a' }), shade = p.paint({ ...PALE, color: '#8f7350' }), h = 0.022, run = 0.058, z0 = 0.092, w = 0.3, y = 0.008, slats = 11, top = 0.196;
  blocks(b, p.paint(OAK), [[0, 0, 0, 0.376, y, 0.25]], { bevel: 0.0012 });
  for (let i = 0; i < 3; i++) { const front = z0 - i * run, back = -0.095; blocks(b, step, [[0, y + i * h, (front + back) / 2, w, h, front - back]], { bevel: 0.0008 }); }
  for (const z of [0.1, -0.108]) { blocks(b, wood, [-0.162, 0.162].map((x) => [x, y, z, 0.009, top - y, 0.009] as const), { upright: true, skip: ['T', 'B'], bevel: 0.0008 }); blocks(b, wood, [[0, top, z, 0.35, 0.011, 0.009]], { skip: [], bevel: 0.0008 }); }
  for (let i = 0; i < slats; i++) {
    const x = -0.15 + i * 0.03, s = x + 0.012;
    blocks(b, wood, [[x, top + 0.011, -0.004, 0.0125, 0.0045, 0.244]], { skip: [], upright: true });
    if (Math.abs(s) < w / 2 - 0.006) for (let k = 0; k < 3; k++) { const front = z0 - k * run, back = k === 2 ? -0.094 : front - run; b.quad(shade, [s - 0.0055 + k * 0.0022, y + k * h, front + 0.0005], [0.011, 0, 0], [0, h, 0], LOOSE); b.quad(shade, [s - 0.0045 + k * 0.0022, y + (k + 1) * h + 0.0005, front], [0.011, 0, 0], [0, 0, back - front], LOOSE); }
  }
};

/** 12: a round pavilion and the walls it could have. */
const pavilionKit: Make = (p) => {
  const { b } = p, card = p.paint({ ...CARD, color: '#e4e0d6' });
  b.place([0, 0, -0.035], 0, () => { pavilion(p, 0.092, 0.135); });
  for (const [i, [x, z, turn]] of ([[-0.115, 0.088, 14], [0.01, 0.094, -6], [0.128, 0.078, 20]] as const).entries()) b.place([x, 0.0002, z], turn, () => {
    const hole = [rect(-0.013, -0.0001, 0.013, 0.05), rect(-0.02, 0.022, 0.02, 0.05), round(0, 0.04, 0.014, b.segments(14, 8))][i]!;
    b.place([0, 0, 0.034], 0, () => { cut(b, card, i === 0 ? [[-0.042, 0], hole[0]!, hole[3]!, hole[2]!, hole[1]!, [0.042, 0], [0.042, 0.068], [-0.042, 0.068]] : rect(-0.042, 0, 0.042, 0.068), 0, 0.003, { holes: i === 0 ? [] : [hole], back: false }); }, { pitch: -90 });
  });
};

/** 13: a porch of small cubes. Faces of many cubes are one, with their joints drawn over them. */
const cubePorch: Make = (p) => {
  const { b } = p, hue = hues(p), u = 0.015, all = isFine(b);
  const run = (x: number, y: number, z: number, nx: number, ny: number, nz: number, color: string, faces = 'SETWN'): void => {
    const brush = hue('paintedWood', color), line = hue('paintedWood', blend(color, '#231c17', 0.5)), o: Vec3 = [x * u, y * u, z * u], [w, h, d] = [nx * u, ny * u, nz * u];
    for (const [face, at, du, dv, n, m] of [['S', [0, 0, d], [w, 0, 0], [0, h, 0], nx, ny], ['N', [w, 0, 0], [-w, 0, 0], [0, h, 0], nx, ny], ['E', [w, 0, d], [0, 0, -d], [0, h, 0], nz, ny], ['W', [0, 0, 0], [0, 0, d], [0, h, 0], nz, ny], ['T', [0, h, d], [w, 0, 0], [0, 0, -d], nx, nz], ['B', [0, 0, 0], [w, 0, 0], [0, 0, d], nx, nz]] as const) {
      if (!faces.includes(face)) continue;
      const lift = face === 'S' ? [0, 0, 0.0004] : face === 'N' ? [0, 0, -0.0004] : face === 'E' ? [0.0004, 0, 0] : face === 'W' ? [-0.0004, 0, 0] : [0, face === 'T' ? 0.0004 : -0.0004, 0], from = (s: number, t: number): Vec3 => [0, 1, 2].map((k) => o[k]! + at[k]! + lift[k]! + du[k]! * s + dv[k]! * t) as unknown as Vec3, part = (v: Vec3 | readonly number[], k: number): Vec3 => [v[0]! * k, v[1]! * k, v[2]! * k], half = 0.0005;
      b.quad(brush, [0, 1, 2].map((k) => o[k]! + at[k]!) as unknown as Vec3, du as unknown as Vec3, dv as unknown as Vec3, LOOSE);
      if (!all && !'ST'.includes(face)) continue;
      for (let i = 1; i < n; i++) b.quad(line, from(i / n - half / (n * u), 0), part(du, 2 * half / (n * u)), dv as unknown as Vec3, LOOSE);
      for (let i = 1; i < m; i++) b.quad(line, from(0, i / m - half / (m * u)), du as unknown as Vec3, part(dv, 2 * half / (m * u)), LOOSE);
    }
  };
  const gray = '#96979a', cream = '#e2d6b8', white = '#e9e5db', brown = '#7a5439', lilac = '#a48cc0', green = '#6f9560';
  run(-6, 0, -4, 12, 1, 8, gray, 'SETW'); run(-6, 1, -4, 12, 8, 1, cream); run(-2, 1, -3, 4, 6, 0.2, '#4f7f86', 'S');
  for (const x of [-5, 4]) run(x, 1, 2, 1, 8, 1, white, 'SEWN');
  run(-7, 9, -4, 14, 1, 8, brown, 'SETWB');
  ([[-7, 2, lilac], [-6, 1, green], [-4, 2, lilac], [-3, 1, lilac], [-2, 1, green], [-1, 2, lilac], [1, 1, lilac], [2, 1, green], [3, 2, lilac], [5, 1, green], [6, 3, lilac]] as const).forEach(([x, n, color]) => { run(x, 9 - n, 3, 1, n, 1, color, 'SEWNB'); });
};

/** Tunnels as places of [x, z, the place each comes from], in units of 14 mm. */
type Burrow = readonly (readonly [x: number, z: number, from: number])[];
const BURROWS: readonly Burrow[] = [
  [[-2.5, -1.8, -1], [-1.3, -2.1, 0], [-0.4, -1.1, 1], [0.9, -1.8, 2], [2.4, -1.2, 3], [-0.9, 0.2, 2], [-2.4, 0.4, 5], [0.4, 0.6, 5], [1.9, 0.2, 7], [2.5, 1.5, 8], [0.1, 1.8, 7], [-1.5, 1.7, 10]],
  [[-2.3, 2, -1], [-2.4, 0.4, 0], [-1.7, -1.3, 1], [-0.1, -2.3, 2], [1.7, -1.8, 3], [2.5, -0.2, 4], [1.5, 0.9, 5], [1.7, 2.3, 6], [0.1, 0.6, 6], [-0.8, -0.5, 8], [-0.6, 1.9, 8], [0.6, -0.8, 8]],
  [[0.4, -2.5, -1], [0, -1.2, 0], [-1.3, -1.5, 1], [-2.5, -0.6, 2], [0.9, -0.2, 1], [2.4, -0.8, 4], [0.2, 1, 4], [-1.2, 0.5, 6], [-2.2, 1.6, 7], [1.1, 2.2, 6], [2.4, 1.3, 9]],
];
/** Their outline, walked once around, `half` as wide as they are. */
function around(burrow: Burrow, half: (i: number) => number): Vec2[] {
  const line: Vec2[] = [], to = (i: number, j: number): number => Math.atan2(burrow[j]![1] - burrow[i]![1], burrow[j]![0] - burrow[i]![0]);
  for (let from = 0, i = 1, step = 0; step < 2 * (burrow.length - 1); step++) {
    const back = to(i, from), open = (j: number): number => ((to(i, j) - back) % TAU + TAU) % TAU || TAU, next = burrow.map((_, j) => j).filter((j) => burrow[j]![2] === i || burrow[i]![2] === j).sort((a, c) => open(a) - open(c))[0]!, turn = open(next), [x, z] = burrow[i]!;
    for (const [a, r] of turn === TAU ? [[TAU * 0.32, 1.1], [TAU * 0.68, 1.1]] as const : [[turn / 2, Math.min(1.7, 1 / Math.sin(turn / 2))]] as const) line.push([x * 0.014 + Math.cos(back + a) * half(i) * r, z * 0.014 + Math.sin(back + a) * half(i) * r]);
    from = i; i = next;
  }
  return line;
}
/** 14: rock cut open, its tunnels sunk into the cut. */
const rocks: Make = (p) => {
  const { b, random } = p, hue = hues(p), rock = hue('cedar', '#767879'), face = hue('concrete', '#8d8f8b'), pale = hue('plaster', '#dccfb2'), h = 0.07, floor = h - 0.006, fine = isFine(b), n = fine ? 15 : 9;
  BURROWS.forEach((burrow, i) => { b.place([(i - 1) * 0.127, 0, (i % 2) * 0.012 - 0.006], random() * 16 - 8, () => {
    const wild = times(n, () => random() - 0.5), ring = (y: number, k: number, share: number): Vec3[] => wild.map((r, j) => { const a = (j + 0.5) / n * TAU, c = Math.cos(a), s = Math.sin(a), q = 0.051 * k * (1 + r * share + (random() - 0.5) * 0.05) / Math.pow(Math.pow(Math.abs(c), 4) + Math.pow(Math.abs(s), 4), 0.25); return [c * q, y, -s * q]; });
    const rings = [ring(0, 0.93, 0.1), ring(0.02, 1.03, 0.14), ring(0.046, 0.98, 0.08), ring(h, 1.01, 0.08)], hole = around(burrow, (k) => 0.0029 + 0.0016 * Math.abs(Math.sin(k * 2.3 + i)));
    b.mesh(rock, rings.flat(), times(3 * n, (a): [number, number, number][] => { const c = a - a % n + (a + 1) % n; return [[a, c, c + n], [a, c + n, a + n]]; }).flat(), 34);
    b.prism(face, rings[3]!.map(([x, , z]): Vec2 => [x, z]), 0, h, { holes: fine ? [hole] : [], sides: null, bake: false }); b.prism(pale, hole, 0, fine ? floor : h + 0.0004, { sides: null, bake: false });
    if (fine) hole.forEach(([u, v], j) => { const [x, z] = hole[(j + 1) % hole.length]!; b.quad(pale, [x, floor, z], [u - x, 0, v - z], [0, h - floor, 0], LOOSE); });
  }); });
};

export const models: PieceSet = {
  'small-model': { size: [0.38, 0.26, 0.26], mount: 'top', build: oneOf([room, houses, boats, courtyard, bridge, cubeBoat, clayPlay, balloon, facets, molecule, pergola, pavilionKit, cubePorch, rocks]) },
  'floor-model': { size: [0.6, 1.2, 0.55], mount: 'floor', build: oneOf(floorModels) },
  'wood-samples': { size: [0.4, 0.18, 0.28], mount: 'top', build: oneOf(woodSamples) },
};
