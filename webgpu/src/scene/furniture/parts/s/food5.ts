import { add, scale, unit, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { TAU, beads, between, board, body, cloth, dyed, facets, knife, looks, mix, round, spots, times, uneven, wire, type Stop } from './food2';

const TWINE = '#cdb891', LEMON = '#e3bd2f';

const greens = (p: Piece): void => {
  const { b, random } = p, x = -58, twine = p.paint({ finish: 'canvas', color: TWINE }), stem = p.paint({ finish: 'wax', color: '#b3c287' });
  board(p, [0, 0, 0], 372, 226, 16, '#a9794a');
  // Ruffled leaves fan out to the left from where the string holds their stems.
  times(7, (i) => {
    const turn = (i - 3) * 11 + between(p, -3, 3), long = 156 + between(p, -14, 12), wide = 58 + between(p, -6, 6), up = 18 + (i % 3) * 13, curl = uneven(p, 1, 3), tone = (i % 3) * 0.3, spine = (v: number): number => Math.max(17.5 - up + i * 0.5, 12 * Math.sin(v * 2.6) - v * v * 30);
    b.place([x + 96, up, (i - 3) * 4], 180 + turn, () => {
      dyed(p, 'leaf', '#3f6a2e', (brush) => b.grid(brush, 4, 5, (u, v) => { const s = (u - 0.5) * 2, w = wide * Math.pow(Math.sin(Math.pow(0.05 + v * 0.93, 0.8) * Math.PI), 0.62); return [26 + v * long + Math.abs(s) * curl(v * 9) * 4, spine(v) + Math.abs(s) * (5 + curl(v * 11 + s * 3) * 13), -s * w * (1 + curl(v * 15 + s * 4) * 0.08)]; }), { kind: 'thin', color: (u, v) => mix(['#5b8a41', '#3b6a2d', '#4a7a36'][Math.round(Math.abs(u - 0.5) * 4)]!, '#1f4416', tone + (v > 0.9 ? 0.1 : 0)) });
      b.grid(p.paint({ finish: 'wax', color: '#a9bf7a' }), 1 / b.quality, 5, (u, v) => [26 + v * long * 0.94, spine(v * 0.94) + 1.8, (u - 0.5) * (9 - v * 7)]);
      wire(p, stem, [[-50, 4 + between(p, -6, 6), between(p, -9, 9)], [34, 3, 0]], 4.4);
    });
  });
  b.place([x + 90, 34, 0], 0, () => b.lathe(twine, [0, 0, 0], [[20.5, -3.4], [23, 0], [20.5, 3.4]], 10, 100), { roll: 90 });
  wire(p, twine, [[x + 92, 55, 4], [x + 80, 60, 18], [x + 96, 58, 26], [x + 94, 54, 5]], 1.2);
  beads(p, 'soil', ['#4a3424', '#5c4330'], times(b.segments(8), (i) => (i < 4 ? [x + 142 + between(p, -8, 10), 26 + random() * 14, between(p, -16, 16)] : [x + 156 + between(p, -14, 20), 16, between(p, -26, 26)])), [6, 4, 4.6]);
  const dirt = uneven(p, 1, 3), knob = uneven(p, 0.07);
  for (const [px, pz, r, turn] of [[104, 66, 24, 20], [52, 82, 20, -30], [150, 44, 21, 70]] as const) b.place([px, 16, pz], turn, () => round(p, 'leather', '#b08a58', [[r * 0.62, 0], [r, r * 0.72], [r * 0.7, r * 1.5], [0, r * 1.72]], { columns: 9, over: true, fine: 1.4, form: (a, j) => (1 + knob(a + r, j)) * (1 + 0.28 * Math.pow(Math.cos(a), 2)), colors: (a, j) => mix('#b98f58', '#6b4a2a', Math.max(0, dirt(a + r, j * 2))) }));
};
const stalks = (p: Piece): void => {
  const { b, item: { color = '#b8324a' } } = p, twine = p.paint({ finish: 'canvas', color: TWINE }), tones = [mix(color, '#f0e6cc', 0.5), color, mix(color, '#8fae5a', 0.24), mix(color, '#5f8a3c', 0.8)];
  times(7, (i) => {
    const low = i < 5, r = 13.6 + between(p, -1.2, 1.4), z = low ? (i - 2) * 29.5 : (i - 5.5) * 32, y = low ? r * 1.05 : 38, lean = between(p, -4, 4), end = -178 + between(p, 0, 12), stop = 128 + between(p, 0, 14), rib = p.random() * 6;
    body(p, 'wax', color, [[end, y, z * 1.08, r * 1.1, 0.95], [end + 50, y, z, r, 0.9], [60, y - 1, z * 0.94, r * 0.95, 0.88], [stop, y + 2, z * 1.14 + lean, r * 1.25, 0.62]], { columns: 8, form: (a) => 1 + 0.06 * Math.cos(4 * a + rib), colors: (a, j) => (Math.cos(4 * a + rib) > 0.3 ? mix(tones[j]!, '#fff0d8', 0.14) : tones[j]!) });
    b.place([end, y, z * 1.08], 0, () => b.lathe(p.paint({ finish: 'wax', color: mix(color, '#f3ead2', 0.72) }), [0, 0, 0], [[r * 1.03, 0], [0, 1]], 8, 90), { roll: 90 });
    dyed(p, 'leaf', '#4f7f36', (brush) => b.grid(brush, 2, 2, (u, v) => { const s = (u - 0.5) * 2; return [stop - 6 + v * (36 + 8 * Math.cos(s * 2 + i)), y + 3 + v * 5 + Math.abs(s) * 6 + Math.sin(i + v * 4) * 3, z * 1.14 + lean - s * (12 + v * 14)]; }), { kind: 'thin', color: (u) => (u === 0.5 ? mix(color, '#a9bd7c', 0.6) : '#4f7f36') });
  });
  for (const x of [-72, 58]) wire(p, twine, times(b.segments(11), (i): Vec3 => { const a = i / b.segments(11) * TAU, s = Math.sin(a), c = Math.cos(a); return [x, Math.max(1.6, 26 + 28 * Math.sign(s) * Math.pow(Math.abs(s), 0.7)), (s > 0.2 ? 44 : 76) * Math.sign(c) * Math.pow(Math.abs(c), 0.7)]; }), 1.8, true);
  for (const s of [1, -1]) wire(p, twine, [[-72, 53, s * 4], [-72 + s * 12, 64, s * 16], [-72 + s * 6, 64, s * 26], [-73, 54, s * 5]], 1.3);
};
/** A lemon along x about its middle, from its tip to the other, or only up to its cut. */
const lemon = (p: Piece, r: number, half: boolean): void => {
  const dimple = uneven(p, 0.02), line: Stop[] = [[-r * 1.4, 0, 0, r * 0.12], [-r * 1.14, 0, 0, r * 0.36], [-r * 0.8, 0, 0, r * 0.77], [0, 0, 0, r]];
  body(p, 'leather', LEMON, half ? line : [...line.slice(0, 3), [-r * 0.36, 0, 0, r * 0.97], [r * 0.36, 0, 0, r * 0.96], [r * 0.86, 0, 0, r * 0.68], [r * 1.16, 0, 0, 0]], { columns: 11, fine: 2, form: (a, j) => 1 + dimple(a, j), colors: (a, j) => (j < 1 ? '#a8a03a' : mix(LEMON, '#c9971f', Math.max(0, dimple(a, j * 2) * 25))) });
};
const lemons = (p: Piece): void => {
  const { b } = p, r = 32, n = b.segments(16);
  b.lathe(p.paint({ finish: 'oak', color: '#b98957' }), [-34, 0, 0], [[125, 0], [125, 14.5], [122, 17], [0, 17]], 23, 40);
  b.place([-86, 17 + r, -34], 24, () => lemon(p, r, false)); b.place([-20, 16 + r, -56], -38, () => lemon(p, r * 0.96, false));
  // The cut: rind, white pith, then eight wedges between their skins.
  for (const [x, z, turn, roll] of [[-66, 46, -62, 0], [10, 28, -112, 36]] as const) b.place([x, 17 + r * 0.94, z], turn, () => {
    lemon(p, r, true);
    b.place([0, 0, 0], 0, () => round(p, 'wax', '#f0dd7a', [[r, 0], [r * 0.92, 0.4], [r * 0.84, 0.2], [0, 0.4]], { columns: 16, colors: (a, j) => (j === 0 ? LEMON : j === 1 || j === 3 ? '#efe8cb' : Math.round(a / TAU * n) % 2 ? '#dfbb35' : '#efe3b0') }), { roll: -90 });
  }, { roll });
  b.place([176, 0, 74], 142, () => knife(p, 186, 24, 'oak', '#5a3d26'));
};
const market = (p: Piece): void => {
  const { b, random } = p, steel = p.paint({ finish: 'steel', color: '#adb2b5' }), papery = uneven(p, 1, 4), dune = uneven(p, 2.4);
  b.place([-6, 0, 0], 2, () => cloth(p, p.paint({ finish: 'linen', color: '#cfc4ae' }), [0, 0, 0], 350, 222, 9, uneven(p, 1.4)));
  for (const [x, z, turn, k] of [[-118, -30, 20, 1], [-44, -56, 100, 0.94]] as const) b.place([x, 9, z], turn, () => {
    const lobe = (a: number): number => Math.abs(Math.cos(a * 1.5 + 0.4));
    round(p, 'gloss', '#b02a1e', [[24, 0], [41, 26], [40, 56], [22, 68], [0, 58]], { columns: 12, form: (a) => 0.86 + 0.16 * lobe(a), colors: (a, j) => mix(j > 2 ? '#8f1f16' : '#bb3023', '#7a1a12', (1 - lobe(a)) * 0.6) });
    body(p, 'wax', '#5f7f35', [[0, 57, 0, 15], [1, 68, 0, 6], [4, 90, 3, 6], [4, 91, 3, 0]], { columns: 5 });
  }, { scale: k });
  for (const [x, z, r] of [[-104, 62, 29], [-42, 34, 27], [-50, 88, 25]] as const) b.place([x, 9, z], random() * 360, () => {
    round(p, 'gloss', '#b3702f', [[r * 0.6, 1], [r, r * 0.7], [r * 0.84, r * 1.3], [r * 0.24, r * 1.76], [r * 0.14, r * 2.3]], { columns: 8, colors: (a, j) => mix(j > 3 ? '#c99a5c' : Math.round(a * 1.9) % 2 ? '#a9642a' : '#c07f3c', '#7a4218', Math.max(0, papery(a, j) * 0.6)) });
  }, { roll: between(p, -12, 12) });
  b.lathe(steel, [82, 9, 8], [[56, 0], [57, 46.6], [54, 48.4], [54, 34]], 18, 50);
  round(p, 'sand', '#a8321c', [[54, 38], [30, 43], [0, 46]], { at: [82, 9, 8], columns: 18, over: true, lift: (a, j) => (j < 2 ? dune(a, j) : 0), colors: ['#96290f', '#ad351d', '#b53b20'] });
  b.lathe(steel, [132, 9, 74], [[56, 0], [56, 9], [53.4, 11], [0, 11.4]], 16, 40);
};
const windfalls = (p: Piece): void => {
  const { b, random } = p, wood = (k: number) => p.paint({ finish: 'pine', color: mix('#c29a66', '#9c7443', k) }), w = 322, d = 184, z = -14;
  const plank = (min: Vec3, max: Vec3, k: number, skip: readonly ('N' | 'S')[] = []): void => b.box(wood(k), [min[0], min[1], min[2] + z], [max[0], max[1], max[2] + z], { bake: false, skip: ['B', ...skip] });
  for (const s of [-1, 1]) {
    for (const y of [10, 44]) { plank([-w / 2, y, s * (d / 2) - 4], [w / 2, y + 27, s * (d / 2) + 4], random()); plank([s * (w / 2) - 4, y, -d / 2 + 4], [s * (w / 2) + 4, y + 27, d / 2 - 4], random(), ['N', 'S']); }
    for (const t of [-1, 1]) plank([s * (w / 2 - 14) - 9, 0, t * (d / 2 - 13) - 9], [s * (w / 2 - 14) + 9, 76, t * (d / 2 - 13) + 9], 0.6, [t > 0 ? 'S' : 'N']);
  }
  b.quad(wood(0.5), [-w / 2, 11, d / 2 + z], [w, 0, 0], [0, 0, -d], { bake: false });
  const apple = (at: Vec3, r: number, red: number, bruised: boolean): void => {
    const blush = random() * TAU, turn = random() * 360, knob = uneven(p, 0.04), n = b.segments(8, 5);
    // It is bruised on a side one sees, where a flat of it lies between four corners.
    const rings: Vec2[] = b.quality > 0.7 ? [[r * 0.8, -r * 0.6], [r, r * 0.06], [r * 0.76, r * 0.66], [0, r * 0.6]] : [[r * 0.94, -r * 0.4], [r * 0.9, r * 0.45], [0, r * 0.64]], last = rings.length - 1, way = Math.floor((210 + random() * 120 + 360 - turn) / 360 * n) % n;
    const sore = (a: number): boolean => { const i = Math.round(a / TAU * n) % n; return bruised && (i === way || i === (way + 1) % n); }, corner = (i: number, [k, h]: Vec2): Vec3 => { const a = i / n * TAU, out = k * (1 + knob(a)); return [Math.cos(a) * out, h, -Math.sin(a) * out]; };
    b.place(at, turn, () => {
      round(p, 'wax', '#a9b04a', rings, { columns: 8, form: (a) => 1 + knob(a), colors: (a, j) => (j === last ? '#6b5a2a' : mix(mix(red > 0.5 ? '#b9b45a' : '#9fa840', '#ab2f24', Math.cos(a - blush) + (red > 0.5 ? 0.6 : -0.3)), '#7a5424', j && sore(a) ? 0.4 : 0)) });
      if (bruised) { const q = scale(add(corner(way, rings[last - 2]!), corner(way + 1, rings[last - 1]!)), 0.5); spots(p, 'plaster', '#53300f', '#7d5426', [[q, unit([q[0], r * 0.45, q[2]]), r * 0.24]]); }
      b.mesh(p.paint({ finish: 'bark', color: '#5a4326' }), [[-1.6, r * 0.5, 0], [1.6, r * 0.5, 0], [0, r * 0.5, 2.4], [3, r * 1.12, 2]], [[0, 2, 3], [2, 1, 3], [1, 0, 3]]);
    }, { pitch: between(p, -4, 34), roll: between(p, -26, 26) });
  };
  for (const [i, n] of [4, 4, 4].entries()) times(n, (k) => apple([(k - 1.5 + (i - 1) * 0.24) * 68 + between(p, -4, 4), 42 + (i === 1 ? 10 : 0) + between(p, -3, 5), z + (i - 1) * 54 + between(p, -3, 3)], 32 + between(p, -3, 1.5), random(), (i + k) % 2 > 0));
  apple([92, 24, 102], 26, 0.2, true);
};
const coconut = (p: Piece): void => {
  const { b, random } = p, r = 62, ring = uneven(p, 0.03), fuzz = p.paint({ finish: 'bark', color: '#6b4a2c' }), form = (a: number): number => 1 + ring(a);
  b.place([-22, 62, -14], -20, () => {
    round(p, 'bark', '#5f4027', [[0, -r * 0.98], [r * 0.5, -r * 0.86], [r * 0.87, -r * 0.5], [r, -4], [r * 0.985, 3]], { columns: 20, form, colors: (a, j) => mix('#6f4c2d', '#3f2917', 0.4 + ring(a * 2, j * 3) * 12) });
    round(p, 'wax', '#efeae0', [[r * 0.985, 3], [r * 0.93, 4.4], [r * 0.915, 4.6], [r * 0.73, 4], [r * 0.6, -20], [0, -39]], { columns: 20, form, colors: ['#4a3019', '#5b3b20', '#ece6da', '#f1ede4', '#ddd7cc', '#d3cec4'] });
    for (let i = b.segments(12); i--;) { const a = i * 2.4 + random(), t = random() * 0.8, y = -r * Math.sin(t), k = r * Math.cos(t); wire(p, fuzz, [[Math.cos(a) * k, y, Math.sin(a) * k], [Math.cos(a + 0.12) * k * 1.07, y + 6, Math.sin(a + 0.12) * k * 1.07], [Math.cos(a + 0.3) * k * 1.1, y + 4, Math.sin(a + 0.3) * k * 1.1]], 0.9); }
  }, { pitch: 34, roll: -10 });
  // Flakes shaved from it: thin, curled, brown along one edge.
  times(9, (i) => b.place([48 + (i % 4) * 26 + between(p, -8, 8), 0.4, 18 + Math.floor(i / 4) * 30 + between(p, -8, 8)], random() * 360, () => { const long = between(p, 20, 34), k = between(p, 6, 13); dyed(p, 'wax', '#f0ebe0', (brush) => b.grid(brush, 4, 1, (u, v) => { const s = (u - 0.5) * 2; return [s * long / 2, k * (1 - s * s), (0.5 - v) * 13 * (1 - s * s * 0.5)]; }), { kind: 'thin', color: (_, v) => (v > 0.5 ? '#cdb893' : '#f1ede4') }); }));
};
const nibbled = (p: Piece): void => {
  const { b } = p, long = 330, n = 14, m = 10, x = -8, wave = uneven(p, 1, 3), near = (v: number): number => Math.min(1, v * n, (1 - v) * n);
  const spot = (u: number, v: number): Vec3 => { const s = (u - 0.5) * 2, w = 99 * Math.pow(Math.sin(Math.pow(v * 1.01, 0.75) * Math.PI), 0.62) || 0; return [x - long / 2 + v * long + Math.abs(s) * 10 * (1 - v) * near(v), 5 + (14 * Math.sin(v * Math.PI) * (0.4 + s * s * 0.7) + wave(v * 8 + s) * 4) * near(v), -s * w * (1 + wave(v * 20 + s * 3) * 0.04 * Math.abs(s))]; };
  // A hole takes the four cells about a corner; the corners around it draw in, so it is round.
  const holes = [[5, 8, 0.7], [10, 4, 0.6], [8, 10, 0.75], [4, 0, 0.7], [11, 0, 0.65], [2, 3, 0.5], [12, 6, 0.45], [8, 0, 0.5]] as const, skin = times((n + 1) * (m + 1), (k): Vec3 => spot(k % (m + 1) / m, Math.floor(k / (m + 1)) / n)), worn = new Set<number>(), gone = new Set<number>();
  for (const [j, i, size] of holes) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const u = i + di, k = (j + dj) * (m + 1) + u, far = size * (di && dj ? 0.74 : 1); if (u < 0 || u > m) continue; if (di || dj) { const c = spot(i / m, j / n), q = skin[k]!; skin[k] = [c[0] + (q[0] - c[0]) * far, q[1], c[2] + (q[2] - c[2]) * far]; worn.add(k); } if (dj < 1 && di < 1 && u < m) gone.add(k); }
  const cells = times(n * m, (k) => Math.floor(k / m) * (m + 1) + k % m).filter((a) => !gone.has(a)).flatMap((a): [number, number, number][] => [[a, a + 1, a + m + 2], [a, a + m + 2, a + m + 1]].slice(a > m ? 0 : 1, a < (n - 1) * (m + 1) ? 2 : 1) as [number, number, number][]);
  facets(p, 'leaf', skin, cells, (k) => (k % (m + 1) === m / 2 ? '#7fa253' : worn.has(k) ? '#7d8438' : mix('#528238', '#33602a', (wave(k * 0.7) + 1) / 2)), 'thin');
  /** Where the leaf is, `by` above it. */
  const on = (u: number, v: number, by: number): Vec3 => { const i = Math.min(m - 1, Math.floor(u * m)), j = Math.min(n - 1, Math.floor(v * n)), s = u * m - i, t = v * n - j, a = j * (m + 1) + i, [A, B, C, E] = [skin[a]!, skin[a + 1]!, skin[a + m + 2]!, skin[a + m + 1]!], c = (k: 0 | 1 | 2): number => (s > t ? A[k] + s * (B[k] - A[k]) + t * (C[k] - B[k]) : A[k] + t * (E[k] - A[k]) + s * (C[k] - E[k])); return [c(0), c(1) + by, c(2)]; };
  wire(p, p.paint({ finish: 'wax', color: '#a3bb74' }), [[x - long / 2 - 26, 2.4, 6], [x - long / 2 - 8, 3.4, 2], ...times(7, (_, t) => on(0.5, 0.03 + t * 0.95, 1))], 2.4);
  // The trail dried silver where the snail went, to where its shell lies.
  const steps = b.segments(30), line = times(steps + 1, (_, t) => on(0.5 + 0.3 * Math.sin(t * 5.6 + 2.2) * (1 - t * 0.2), 0.1 + t * 0.7, 1.5)), path = line.map((q, i): Vec3 => { const near = times(5, (k) => line[Math.min(steps, Math.max(0, i + k - 2))]!); return [near.reduce((sum, o) => sum + o[0], 0) / 5, q[1], near.reduce((sum, o) => sum + o[2], 0) / 5]; });
  b.grid(p.paint({ finish: 'steel', color: '#c3cac8' }), 1 / b.quality, steps / b.quality, (u, v) => { const i = Math.round(v * steps), [px, py, pz] = path[i]!, q = path[Math.min(steps, i + 1)]!, o = path[Math.max(0, i - 1)]!, k = (u - 0.5) * 6.4 / (Math.hypot(q[0] - o[0], q[2] - o[2]) || 1); return [px - (q[2] - o[2]) * k, py, pz + (q[0] - o[0]) * k]; });
  // Its whorls shrink by the same share every turn and climb a little; dark bands run along them.
  const [sx, sy, sz] = path[steps]!, turns = 2.3;
  b.place([sx + 8, sy + 15, sz + 2], -35, () => body(p, 'gloss', '#c99d64', [[12.5, 0, 0, 0], ...times(b.segments(17), (_, t): Stop => { const a = t * turns * TAU, k = Math.pow(0.42, t * turns); return [Math.cos(a) * 12.5 * k, 12 * (1 - k), -Math.sin(a) * 12.5 * k, 8.6 * k]; })], { columns: 8, colors: (a, j) => (j < 2 ? '#3f2a17' : [1, 3, 5].includes(Math.round(a / TAU * 8) % 8) ? '#5f3d20' : '#d2a970') }), { pitch: 38, scale: 1.12 });
};

export const produce: PieceSet = {
  produce: { size: [0.4, 0.15, 0.26], mount: 'top', build: looks([greens, stalks, lemons, market, windfalls, coconut, nibbled]) },
};
