import { type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { strokesOf } from '../../prints/words';
import { between, jitter, pick, varied } from '../parts/d/shapes';
import { blend, board, BRASS, cloth, cord, enamel, front, hung, IRON, letters, LOOSE, num, outward, paint, paper, rubbed, spreadOut, STEEL, str, TAU, texts, wheel, wood, words, CHROME, RUBBER, sideways } from './make';

/** A table for table tennis that people eat at: dark green with white lines, a ring where a pot stood, a folding frame of steel, and the clamps that hold its net on Sundays. */
function tennisTable(p: Piece): void {
  const { b, w, h, d } = p, green = enamel(str(p.item.color, '#24523f')), top = p.paint({ finish: 'paintedWood', color: green.color! }), white = p.paint(paint('#eceadf')), t = 0.022, line = (x0: number, z0: number, x1: number, z1: number): void => b.box(white, [x0, h - 0.0002, z0], [x1, h + 0.0006, z1], LOOSE);
  // Two halves with a joint between them.
  for (const s of [-1, 1]) b.box(top, [s < 0 ? -w / 2 : 0.0015, h - t, -d / 2], [s < 0 ? -0.0015 : w / 2, h, d / 2], { bevel: 0.002, collide: true });
  const e = 0.02; line(-w / 2 + 0.001, -d / 2 + 0.001, w / 2 - 0.001, -d / 2 + e); line(-w / 2 + 0.001, d / 2 - e, w / 2 - 0.001, d / 2 - 0.001); for (const s of [-1, 1]) line(s < 0 ? -w / 2 + 0.001 : w / 2 - e, -d / 2 + e, s < 0 ? -w / 2 + e : w / 2 - 0.001, d / 2 - e); line(-w / 2 + e, -0.0018, w / 2 - e, 0.0018);
  board(p, enamel('#2b2f31'), [-w / 2 + 0.05, h - t - 0.05, -d / 2 + 0.05], [w / 2 - 0.05, h - t, -d / 2 + 0.08]); board(p, enamel('#2b2f31'), [-w / 2 + 0.05, h - t - 0.05, d / 2 - 0.08], [w / 2 - 0.05, h - t, d / 2 - 0.05]);
  const steel = p.paint(enamel('#3a3f42'));
  for (const s of [-1, 1]) for (const [x, turn] of [[w * 0.39, 0], [w * 0.09, 0.02]] as const) {
    for (const z of [-d * 0.34, d * 0.34]) { b.cylinder(steel, [s * x, 0.02, z], [s * (x - turn), h - t - 0.004, z], 0.016, { segments: 10 }); b.cylinder(p.paint(RUBBER), [s * x, 0, z], [s * x, 0.024, z], 0.021, { segments: 10 }); }
    b.cylinder(steel, [s * x, 0.16, -d * 0.34], [s * x, 0.16, d * 0.34], 0.011, { segments: 8 }); if (x > 1) for (const z of [-d * 0.34, d * 0.34]) b.cylinder(steel, [s * w * 0.385, 0.2, z], [s * w * 0.11, h - 0.09, z], 0.008, { segments: 8 });
  }
  // The clamps stay, because the net comes out for the washing up.
  for (const s of [-1, 1]) { b.box(steel, [-0.02, h - t - 0.045, s * (d / 2 + 0.012) - 0.018], [0.02, h - t - 0.002, s * (d / 2 + 0.012) + 0.018], { bevel: 0.003 }); b.cylinder(steel, [0, h - t - 0.03, s * (d / 2 + 0.03)], [0, h + 0.05, s * (d / 2 + 0.03)], 0.006, { segments: 8 }); }
  // A ring where a hot pot stood, and the crumbs that gather along the line of the net.
  const ring = p.paint({ finish: 'paintedWood', color: blend(green.color!, '#d8cfae', 0.35) }), [rx, rz] = [-w * 0.27, d * 0.22]; b.lathe(ring, [rx, h + 0.0004, rz], [[0.092, 0], [0.09, 0.0003], [0.084, 0.0003], [0.083, 0]], 40);
  for (let i = 0; i < 26 * b.quality; i++) { const k = between(p, 0.0009, 0.0024); b.place([jitter(p, 0.05), h, (p.random() < 0.5 ? -1 : 1) * (d / 2 - 0.03 - Math.pow(p.random(), 2) * 0.4)], p.random() * 360, () => b.box(p.paint(paint('#c79a5b')), [-k, 0, -k], [k, k * 1.2, k], LOOSE)); }
}

/** A plated toast rack for six slices, brown at its edges, one bar bent aside. `slices` stand in it. */
function toastRack(p: Piece): void {
  const { b, w, h, d } = p, silver = p.paint({ finish: 'chrome', color: '#cfc8b4' }), brown = p.paint({ finish: 'brass', color: '#8a7148' }), n = Math.round(num(p.item.slices, 4)), base = 0.014, r = 0.0022, step = (w * 0.84) / 6;
  for (const s of [-1, 1]) { b.cylinder(silver, [-w * 0.46, base, s * d * 0.36], [w * 0.46, base, s * d * 0.36], r * 1.3, { segments: 8 }); for (const e of [-1, 1]) b.ellipsoid(brown, [e * w * 0.44, base * 0.5, s * d * 0.36], [0.006, base * 0.5, 0.006], { segments: 10 }); }
  for (let i = 0; i < 7; i++) { const x = -w * 0.42 + i * step, bent = i === 4 ? 0.011 : 0; b.tube(i % 6 ? silver : brown, Array.from({ length: 13 }, (_, k): Vec3 => { const a = k / 12 * Math.PI; return [x + bent * Math.sin(a), base + Math.pow(Math.max(0, Math.sin(a)), 0.6) * h * 0.62, Math.cos(a) * d * 0.36]; }), r, { segments: 6, smooth: 2 }); }
  b.cylinder(silver, [-w * 0.42, base + h * 0.62, 0], [w * 0.42, base + h * 0.62, 0], r, { segments: 6 }); b.tube(silver, Array.from({ length: 17 }, (_, k): Vec3 => { const a = k / 16 * TAU; return [Math.sin(a) * 0.014, base + h * 0.62 + 0.016 - Math.cos(a) * 0.015, 0]; }), r, { segments: 6, closed: false });
  // Bread cut by hand, no two alike.
  [0, 5, 1, 4, 2, 3].slice(0, n).forEach((slot) => { const x = -w * 0.42 + (slot + 0.5) * step, t = 0.0055, k = between(p, 0.92, 1.06), crumb = p.paint({ finish: 'plaster', color: varied(p, '#c98f4c') }), crust = p.paint({ finish: 'plaster', color: '#7a4a24' }), form: Vec2[] = [[-0.4, 0], [0.4, 0], [0.42, 0.5], [0.5, 0.66], [0.46, 0.86], [0.3, 0.97], [0, 1], [-0.3, 0.97], [-0.46, 0.86], [-0.5, 0.66], [-0.42, 0.5]], sh = h * 0.86 * k, sw = d * 0.92 * k; b.place([x, base + 0.002, 0], 90 + jitter(p, 2), () => { const at = (q: number, z: number): Vec3[] => form.map(([u, v]): Vec3 => [u * sw * q, v * sh * q + (1 - q) * sh * 0.45, z]); for (const s of [-1, 1]) b.polygon(crumb, s > 0 ? at(0.95, t) : [...at(0.95, -t)].reverse(), { bake: false }); b.sweep(crust, [[0, -t], [0.0015, -t * 0.6], [0.0015, t * 0.6], [0, t]], at(0.95, 0), { closed: true, up: [0, 0, 1] }); }, { roll: jitter(p, 2) }); });
}

/** A bat that hangs on a nail by a loop, half out of the case somebody sewed from a trouser leg. Its red rubber is worn smooth where a backhand meets it. */
function batOnNail(p: Piece): void {
  const { b, h, d } = p, z = -d / 2, red = str(p.item.color, '#a32b23'), r = 0.077, cy = h * 0.41, blade = (q: number): Vec3[] => Array.from({ length: 40 }, (_, i): Vec3 => { const a = i / 40 * TAU; return [Math.sin(a) * r * q, cy - Math.cos(a) * r * 1.04 * q, 0]; });
  outward(b, [0, h * 0.965, z], () => b.lathe(p.paint(IRON), [0, 0, 0], [[0.0018, 0], [0.0018, d * 0.75], [0.004, d * 0.76], [0.004, d * 0.8], [0, d * 0.8]], 8));
  b.place([0, 0, z + d * 0.5], 0, () => {
    b.sweep(p.paint(wood('#b98a55', 'plywood')), [[-0.003, -0.0035], [0, -0.0035], [0, 0.0035], [-0.003, 0.0035]], blade(1), { closed: true, up: [0, 0, 1] });
    b.place([0, 0, 0.0035], 0, () => { b.polygon(p.paint({ finish: 'rubber', color: red }), blade(0.985), {}); rubbed(p, { finish: 'gloss', color: blend(red, '#e0a08c', 0.35) }, [-0.02, cy + 0.012, 0.0003], [0.026, 0, 0], [0, 0.02, 0], { ground: red }); }); b.polygon(p.paint({ finish: 'rubber', color: '#1d1d1f' }), blade(0.985).map(([x, y]): Vec3 => [x, y, -0.0036]).reverse(), {});
    const y0 = cy + r * 0.9; b.box(p.paint(wood('#c39a66')), [-0.013, y0, -0.011], [0.013, y0 + 0.1, 0.011], { bevel: 0.005 }); b.box(p.paint(cloth('#e3cfae')), [-0.0137, y0 + 0.03, -0.0117], [0.0137, y0 + 0.062, 0.0117], { bevel: 0.005 });
    cord(p, [[-0.008, y0 + 0.096, 0], [-0.0075, h * 0.93, 0], [-0.005, h * 0.962, 0], [0, h * 0.972, 0], [0.005, h * 0.962, 0], [0.0075, h * 0.93, 0], [0.008, y0 + 0.096, 0]], 0.0013, cloth('#7d6a4c'));
    // The case, with its turned-up hem on top.
    const g = p.paint(cloth('#5c626b', 'wool')), cw = r * 1.16, low = cy - r * 1.22, high = cy - r * 0.05; for (const s of [-1, 1]) b.grid(g, 14, 8, (u, v) => { const a = (s > 0 ? u : 1 - u) * Math.PI, x = -Math.cos(a); return [x * cw * (1 - 0.18 * Math.pow(1 - v, 3)), low + (high - low) * v + 0.003 * Math.sin(x * 5), s * 0.0132 * Math.sin(a)]; }); b.grid(p.paint(cloth('#6a7079', 'wool')), 14, 2, (u, v) => { const a = u * Math.PI, x = -Math.cos(a); return [x * cw * 1.01, high - 0.018 + 0.021 * v + 0.003 * Math.sin(x * 5), 0.0145 * Math.sin(a) + 0.0003]; });
  });
}

const SPINES = ['#27416b', '#7d2b27', '#1f2226', '#2c4a7a', '#6b2320', '#33363b', '#3a4f39', '#8a6a35'] as const;
/** Dictionaries as high as a hip, one on the other, spines to all sides. `top` is `saucer`, `cushion` or `nothing`. */
function bookTower(p: Piece): void {
  const { b, w, h, d } = p, gold = p.paint({ finish: 'brass', color: '#b99a55' }), crown = str(p.item.top, 'nothing'), end = h - (crown === 'cushion' ? 0.07 : crown === 'saucer' ? 0.03 : 0.002);
  b.collider([-w / 2, 0, -d / 2], [w / 2, h, d / 2]); b.occluder([-w * 0.4, 0, -d * 0.4], [w * 0.4, end, d * 0.4]);
  for (let y = 0; y < end - 0.034;) {
    const left = end - y, t = left < 0.085 ? left : Math.min(left - 0.035, between(p, 0.045, 0.085)), k = between(p, 0.86, 0.97), bw = w * k * 0.92, bd = d * k * 0.92, color = varied(p, pick(p, SPINES), 0.1), hull = p.paint(cloth(color, 'canvas')), leaf = p.paint(paper(varied(p, '#e6dcc0', 0.08))), turn = jitter(p, 5) + (p.random() < 0.45 ? 180 : 0);
    b.place([jitter(p, w * 0.02), y, jitter(p, d * 0.02)], turn, () => {
      for (const v of [0, t - 0.003]) b.box(hull, [-bw / 2, v, -bd / 2], [bw / 2, v + 0.003, bd / 2], { bevel: 0.0008, occlude: false }); b.box(leaf, [-bw / 2 + 0.006, 0.003, -bd / 2 + 0.006], [bw / 2 - 0.006, t - 0.003, bd / 2 - 0.004], { bevel: 0, occlude: false });
      b.box(hull, [-bw / 2, 0, bd / 2 - 0.005], [bw / 2, t, bd / 2 + 0.002], { bevel: 0.0022, occlude: false });
      if (b.quality > 0.7) { for (const x of [-bw * 0.4, bw * 0.4]) b.box(gold, [x - 0.0012, 0.004, bd / 2 + 0.0018], [x + 0.0012, t - 0.004, bd / 2 + 0.0024], LOOSE); b.box(gold, [-bw * 0.2, t * 0.4, bd / 2 + 0.0018], [bw * (0.05 + p.random() * 0.15), t * 0.6, bd / 2 + 0.0024], LOOSE); }
    });
    y += t;
  }
  if (crown === 'saucer') { const china = p.paint({ finish: 'gloss', color: '#e9e4d6' }); b.lathe(china, [0.01, end, -0.01], [[0, 0], [0.036, 0], [0.04, 0.003], [0.072, 0.015], [0.073, 0.017], [0.04, 0.007], [0, 0.005]], 32); b.lathe(p.paint({ finish: 'gloss', color: '#7a5130' }), [0.01, end + 0.0056, -0.01], [[0.021, 0], [0.02, 0.0004], [0.017, 0.0004], [0.016, 0]], 24); }
  if (crown === 'cushion') b.roundedBox(p.paint(cloth(str(p.item.color, '#b8582f'), 'velvet')), [-w * 0.46, end - 0.004, -d * 0.44], [w * 0.46, end + 0.064, d * 0.44], 0.028, { segments: 5, puff: 0.012 });
}

/** A pushchair that folds with gentle, continuous pressure: orange canvas on grey tube, three levers with numbers in felt pen. It looks +Z. */
function pushchair(p: Piece): void {
  const { b, w, h, d } = p, tube = p.paint(enamel('#8d9397')), canvas = p.paint(cloth(str(p.item.color, '#d2692a'), 'canvas')), x0 = w * 0.42, r = 0.0105, wr = 0.085, bar = (from: Vec3, to: Vec3): void => b.cylinder(tube, from, to, r, { segments: 10 });
  b.collider([-w / 2, 0, -d / 2], [w / 2, h * 0.7, d / 2]);
  for (const s of [-1, 1]) {
    const x = s * x0; bar([x, wr, d * 0.38], [x, h * 0.93, -d * 0.36]); bar([x, wr, -d * 0.32], [x, h * 0.57, d * 0.12]); b.tube(tube, [[x, h * 0.93, -d * 0.36], [x, h * 0.965, -d * 0.4], [x, h * 0.97, -d * 0.47]], r, { segments: 10, smooth: 3 }); b.cylinder(p.paint(RUBBER), [x, h * 0.97, -d * 0.44], [x, h * 0.97, -d * 0.5], r * 1.7, { segments: 12 });
    for (const [z, k] of [[d * 0.38, -1], [-d * 0.32, 1]] as const) for (const e of [-1, 1]) sideways(b, [x + e * 0.024, wr, z + k * 0.004], () => wheel(p, wr, { rim: 0.02, wide: 0.022, hub: 0.018, spokes: 5, surface: RUBBER, spoke: 0.005 }));
    // Three levers, and a number at each, for whoever tests claim seven.
    const [y, z] = s > 0 ? [h * 0.62, -d * 0.09] : [h * 0.4, d * 0.105]; b.box(p.paint(enamel('#c33a2c')), [x + s * 0.01 - 0.007, y - 0.008, z - 0.008], [x + s * 0.01 + 0.007, y + 0.008, z + 0.06], { bevel: 0.003 });
  }
  b.box(p.paint(enamel('#c33a2c')), [-0.03, h * 0.31, -d * 0.12], [0.03, h * 0.325, -d * 0.06], { bevel: 0.003 }); bar([-x0, h * 0.31, -d * 0.09], [x0, h * 0.31, -d * 0.09]); bar([-x0, h * 0.4, d * 0.25], [x0, h * 0.4, d * 0.25]); bar([-x0, wr + 0.1, d * 0.32], [x0, wr + 0.1, d * 0.32]);
  for (const [n, x, y, z] of [['1', x0 * 0.6, h * 0.79, -d * 0.275], ['2', -x0 * 0.6, h * 0.79, -d * 0.275]] as const) b.place([x, y, z + 0.001], 0, () => letters(p, { finish: 'plastic', color: '#22252b' }, n, [0, 0, 0], 0.03, { thick: 0.14 }), { pitch: -18 });
  // Seat and back in one piece of cloth that hangs between the tubes, its hem sewn round them.
  const line: readonly Vec2[] = [[h * 0.4, d * 0.25], [h * 0.375, d * 0.12], [h * 0.35, 0], [h * 0.38, -d * 0.1], [h * 0.6, -d * 0.18], [h * 0.86, -d * 0.31]], at = (v: number): Vec2 => { const k = Math.min(line.length - 1.001, v * (line.length - 1)), i = Math.floor(k), f = k - i, a = line[i]!, c = line[i + 1]!; return [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f]; };
  for (const s of [1, -1]) b.grid(canvas, 10, 22, (u, v) => { const x = (s > 0 ? u : 1 - u) * 2 - 1, [y, z] = at(v), sag = (1 - x * x) * 0.022; return [x * x0 * 0.98, y - sag * (v < 0.6 ? 1 : 0.2) + s * 0.0015, z - sag * (v < 0.5 ? 0 : 1) + s * (v > 0.5 ? 0.0015 : 0)]; });
  for (const s of [-1, 1]) cord(p, [[s * x0 * 0.5, h * 0.62, -d * 0.19 - 0.004], [s * x0 * 0.42, h * 0.5, -d * 0.05], [s * 0.02, h * 0.42, d * 0.05], [s * 0.012, h * 0.36 - 0.02, d * 0.07]], 0.005, cloth('#3a3d40', 'canvas'));
}

/** A portable typewriter, sky blue, a page in it. The key that sticks stays down. */
function portable(p: Piece): void {
  const { b, w, d } = p, h = p.h * 0.6, blue = enamel(str(p.item.color, '#7fb4d6')), body = p.paint(blue), black = p.paint({ finish: 'plastic', color: '#26282b' }), cream = p.paint({ finish: 'gloss', color: '#efe9d8' });
  b.sweep(body, [[-d * 0.46, 0], [d * 0.48, 0], [d * 0.48, h * 0.16], [d * 0.12, h * 0.36], [d * 0.06, h * 0.52], [-d * 0.36, h * 0.6], [-d * 0.46, h * 0.5]].reverse().map(([z, y]): Vec2 => [z!, y!]), [[-w / 2, 0, 0], [w / 2, 0, 0]], {});
  b.box(black, [-w * 0.42, h * 0.565, -d * 0.18], [w * 0.42, h * 0.605, -d * 0.02], { bevel: 0.002 }); for (const s of [-1, 1]) b.lathe(p.paint(STEEL), [s * w * 0.27, h * 0.59, -d * 0.1], [[0, 0.004], [0.017, 0.004], [0.018, 0]], 20);
  // The keys, in four steps.
  const rows = [10, 10, 9, 8]; rows.forEach((n, j) => { const z = d * (0.17 + j * 0.075), y = h * (0.41 - j * 0.055); for (let i = 0; i < n; i++) { const stuck = j === 2 && i === 7; b.cylinder(cream, [(i - (n - 1) / 2) * w * 0.083 + (j % 2) * 0.003, y - 0.012, z], [(i - (n - 1) / 2) * w * 0.083 + (j % 2) * 0.003, y + (stuck ? -0.002 : 0.007), z], w * 0.032, { segments: 10, bevel: 0.0012 }); } }); b.box(cream, [-w * 0.25, h * 0.12, d * 0.435], [w * 0.25, h * 0.2, d * 0.468], { bevel: 0.003 });
  // Carriage, roller, lever, and the page that is being written.
  b.box(p.paint(STEEL), [-w * 0.48, h * 0.6, -d * 0.4], [w * 0.48, h * 0.68, -d * 0.22], { bevel: 0.002 }); b.cylinder(p.paint(RUBBER), [-w * 0.45, h * 0.79, -d * 0.3], [w * 0.45, h * 0.79, -d * 0.3], h * 0.12, { segments: 20 }); for (const s of [-1, 1]) b.cylinder(black, [s * w * 0.45, h * 0.79, -d * 0.3], [s * w * 0.5, h * 0.79, -d * 0.3], h * 0.13, { segments: 16 }); b.tube(p.paint(CHROME), [[-w * 0.46, h * 0.8, -d * 0.24], [-w * 0.47, h * 0.86, -d * 0.12], [-w * 0.45, h * 0.88, -d * 0.02]], 0.0028, { segments: 6, smooth: 3 });
  const said = texts(p.item.text, ['Nine and a half', 'Page one', 'by avya']), pw = w * 0.62, brush = words(p, 'type', said.join('\n'), ['#f3efe2', '#2a2c33'], 1.5); b.place([0, h * 0.8, -d * 0.3 + h * 0.125], 0, () => { front(b, brush, [0, pw / 3 * 0.99, 0.0008], pw, pw / 1.5); b.quad(p.paint(paper()), [pw / 2, 0, 0], [-pw, 0, 0], [0, pw / 1.5, 0], { bake: false }); }, { pitch: -14 });
}

/** A string across a room with wooden pegs and typed pages that dry on it: it runs `d` metres out from a wall, and the pages hang along it. */
function pageLine(p: Piece): void {
  const { b, h, d } = p, y = h - 0.02, shots = Array.isArray(p.item.prints) ? p.item.prints.map(String) : null, said = shots ?? texts(p.item.pages, ['Nine and\na half', 'Weather\nand leaves', 'Seen at\nthe gate', 'Corrections']), n = said.length, path = hung([0, y, -d / 2], [0, y, d / 2], 0.04, 24), pageW = shots ? 0.27 : 0.21, pageH = shots ? 0.21 : 0.27, white = p.paint(paper('#eeece4'));
  cord(p, path, 0.0011, cloth('#cdbf9a'), 1); for (const s of [-1, 1]) b.box(p.paint(BRASS), [-0.003, y - 0.004, s > 0 ? d / 2 - 0.012 : -d / 2], [0.003, y + 0.004, s > 0 ? d / 2 : -d / 2 + 0.012], LOOSE);
  said.forEach((text, i) => { const t = (i + 1) / (n + 1), z = -d / 2 + d * t, at = y - 0.04 * 4 * t * (1 - t), look = shots ? white : words(p, 'type', text, ['#f1ecdc', '#2c2e35', '#2c2e35'], pageW / pageH);
    b.place([0, at, z], 90 + jitter(p, 5), () => { front(b, look, [0, -pageH / 2 + 0.006, 0.0012], pageW, pageH); b.place([0, 0, -0.0002], 180, () => front(b, look, [0, -pageH / 2 + 0.006, 0.0012], pageW, pageH)); if (shots) for (const turn of [0, 180]) b.place([0, 0, 0], turn, () => front(b, p.print(text, ['#e4e2dc', '#55585b', '#9a9b9a', '#2f3133', '#c4c3bd'], 1.38, 'gloss'), [0, -pageH / 2 + 0.006, 0.0022], pageW - 0.03, pageH - 0.034)); for (const s of [-1, 1]) b.box(p.paint(wood('#c9a26a', 'pine')), [s * pageW * 0.34 - 0.004, -0.032, -0.006], [s * pageW * 0.34 + 0.004, 0.018, 0.006], { bevel: 0.0015, occlude: false }); }, { pitch: jitter(p, 3) }); });
}

/** Labels of zinc on wire stakes, written with a graver by somebody patient, a few of them bent. `n` of them stand over `w` by `d`, and lines of `text` are given to the first. */
function zincLabels(p: Piece): void {
  const { b, w, h, d } = p, n = Math.round(num(p.item.n, 6)), said = texts(p.item.text, []), zinc = p.paint({ finish: 'zinc', color: '#8d9294' }), wire = p.paint(STEEL);
  for (let i = 0; i < n; i++) b.place([n > 1 ? -w / 2 + 0.05 + (w - 0.1) * (i + 0.2 + p.random() * 0.6) / n : 0, 0, n > 1 ? jitter(p, Math.max(0, d / 2 - 0.05)) : 0], jitter(p, 22), () => {
    const lw = 0.075, lh = 0.042, top = h * between(p, 0.85, 1) - lh; for (const s of [-1, 1]) b.cylinder(wire, [s * lw * 0.3, 0, -0.002], [s * lw * 0.3, top + 0.01, -0.002], 0.0014, { segments: 5 });
    b.place([0, top, 0], 0, () => { b.box(zinc, [-lw / 2, 0, -0.0008], [lw / 2, lh, 0.0008], { bevel: 0, occlude: false }); if (said[i]) front(b, words(p, 'type', said[i]!, ['#9ba0a2', '#3f4548'], lw / lh), [0, lh / 2, 0.0011], lw * 0.96, lh * 0.94); else for (const k of [0.34, 0.62]) b.box(p.paint({ finish: 'zinc', color: '#4b5154' }), [-lw * 0.38, lh * k, 0.0008], [lw * between(p, 0.05, 0.38), lh * k + 0.0045, 0.0012], LOOSE); }, { pitch: -24 });
  }, p.random() < 0.18 ? { roll: jitter(p, 26) } : {});
}

/** A shallow basin cut from stone, its edge sloping so that who falls in can walk out, with a hand's depth of water. */
function stoneBasin(p: Piece): void {
  const { b, w, h } = p, r = w / 2, stone = p.paint({ finish: 'honedStone', color: str(p.item.color, '#9b958a') }), wave = (a: number): number => 1 + 0.018 * Math.sin(a * 3 + 1) + 0.012 * Math.sin(a * 5), line: readonly Vec2[] = [[0.93, 0], [1, 0.3], [0.985, 0.85], [0.95, 1], [0.86, 0.97], [0.5, 0.42], [0.001, 0.36]];
  b.grid(stone, 48, line.length - 1, (u, v) => { const a = u * TAU, q = line[Math.round(v * (line.length - 1))]!, k = r * q[0] * wave(a); return [Math.cos(a) * k, q[1] * h, -Math.sin(a) * k]; }, { closed: true });
  b.lathe(p.paint({ finish: 'gloss', color: '#5e6f6c' }), [0, h * 0.74, 0], [[r * 0.7, 0], [0, 0]], 40); b.collider([-r * 0.8, 0, -r * 0.8], [r * 0.8, h, r * 0.8]);
}

/** The way down to where a tortoise sleeps: earth heaped over a half-round hole, and in front of it a fan of what was dug out. The hole looks toward +Z. */
function burrow(p: Piece): void {
  const { b, w, h, d } = p, color = str(p.item.color, '#cfa274'), earth = p.paint({ finish: 'soil', color }), dark = p.paint({ finish: 'soil', color: blend(color, '#1c120b', 0.72) }), R = w / 2, a0 = p.random() * 6;
  const heap = (list: readonly Vec2[], brush: ReturnType<Piece['paint']>, rough: number): void => { b.grid(brush, 26, list.length - 1, (u, v) => { const a = Math.PI * (1 - u), [r, z] = list[Math.round(v * (list.length - 1))]!, k = r * R * (1 + rough * (Math.sin(a * 5 + z * 9 + a0) + 0.6 * Math.sin(a * 9 - z * 14))); return [Math.cos(a) * k, Math.sin(a) * k * h / R - 0.004, z * d]; }); };
  heap([[0.001, -0.3], [0.36, -0.26], [0.42, 0], [0.44, 0.12]], dark, 0.01);
  heap([[0.44, 0.12], [0.5, 0.17], [0.62, 0.15], [0.8, 0.06], [0.94, -0.08], [1, -0.22], [0.92, -0.36], [0.66, -0.46], [0.3, -0.495], [0.001, -0.5]], earth, 0.035);
  b.grid(earth, 5, 24, (u, v) => { const a = Math.PI * v, k = 1 - u * 0.985; return [Math.cos(a) * k * R * 0.86, 0.035 * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) * (1 + 0.2 * Math.sin(a * 6 + a0)) - 0.002, (0.1 + Math.sin(a) * k * 0.4) * d]; });
  b.box(dark, [-R * 0.4, 0, -d * 0.26], [R * 0.4, 0.004, d * 0.11], LOOSE);
  b.collider([-R * 0.8, 0, -d * 0.45], [R * 0.8, h * 0.8, d * 0.12]);
}

/** A fishing umbrella pushed into a slope so far that one can only sit under it, one rib bent. Its back is toward -Z. */
function lowUmbrella(p: Piece): void {
  const { b, w, h, d } = p, green = str(p.item.color, '#3f5c33'), n = 10, R = w / 2, tilt = 40, up = h * 0.46, dome = (a: number, t: number): Vec3 => { const fold = 1 - 0.055 * Math.pow(Math.abs(Math.sin(a * n / 2)), 0.5) * t, bent = Math.abs(a - TAU * 0.3) < 0.32 ? 0.12 * t * t : 0, k = R * Math.sin(t * 1.18) / Math.sin(1.18) * fold; return [Math.cos(a) * k, R * 0.52 * (Math.cos(t * 1.35) - bent), -Math.sin(a) * k]; };
  b.place([0, up * 0.62 + 0.14, -d * 0.02], 0, () => {
    for (const s of [1, -1]) b.grid(p.paint(cloth(s > 0 ? green : blend(green, '#101a0c', 0.35), 'canvas')), 60, 10, (u, v) => { const q = dome((s > 0 ? u : 1 - u) * TAU, 0.02 + v * 0.98); return [q[0], q[1] + s * 0.0015, q[2]]; }, { closed: true });
    for (let i = 0; i < n; i++) { const a = i / n * TAU; b.tube(p.paint(STEEL), [0.05, 0.35, 0.7, 1].map((t): Vec3 => { const q = dome(a, t); return [q[0], q[1] - 0.008, q[2]]; }), 0.003, { segments: 5, smooth: 3 }); }
    b.cylinder(p.paint(wood('#a98452')), [0, -R * 0.42, 0], [0, R * 0.57, 0], 0.013, { segments: 10 });
  }, { pitch: -tilt });
}

/** Five sticks in a circle in dug earth: somebody laid eggs here, and somebody else marked the place. */
function sticks(p: Piece): void {
  const { b, w, h } = p, r = w * 0.4; b.lathe(p.paint({ finish: 'soil', color: '#7d5535' }), [0, 0, 0], [[w * 0.5, 0.001], [w * 0.36, 0.016], [w * 0.15, 0.024], [0, 0.022]], 26);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3, lean = jitter(p, 0.02); b.cylinder(p.paint(wood(varied(p, '#a58a62'))), [Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r + lean, h * between(p, 0.82, 1), Math.sin(a) * r + lean], 0.0045, { segments: 6, top: 0.0035 }); }
}

const SLEEVES = ['#d9d2bf', '#1f2124', '#8c3a2c', '#e6e0d0', '#2f4a63', '#c9983c', '#5a6b4a', '#b9b3a4', '#6b2f3a', '#3a3d42', '#d07a45', '#7d8f97'] as const;
/** Shelves of birch from the floor up, full of records with their spines out, and between them cards that say no letters but times. `cards` are what they say. */
function recordWall(p: Piece): void {
  const { b, w, h, d } = p, birch = wood(str(p.item.color, '#d9bd8d'), 'plywood'), t = 0.02, cols = Math.max(1, Math.round(w / 0.42)), rows = Math.max(1, Math.floor((h - 0.08) / 0.36)), cw = (w - t) / cols, foot = 0.07, rh = (h - foot - t) / rows, sleeve = 0.314, front0 = d / 2 - 0.012, back = d / 2 - 0.025 - sleeve, said = texts(p.item.cards, ['15:00', '16:30', '21:00', 'after rain', '4:00', 'thin cloud']);
  b.collider([-w / 2, 0, -d / 2], [w / 2, h, d / 2]); b.occluder([-w / 2, 0, -d / 2], [w / 2, h, d / 2 - 0.05]);
  board(p, enamel('#3a342c'), [-w / 2 + 0.02, 0, -d / 2 + 0.02], [w / 2 - 0.02, foot, d / 2 - 0.05]); b.box(p.paint(birch), [-w / 2 + t, foot, -d / 2], [w / 2 - t, h, -d / 2 + 0.008], { bevel: 0 });
  for (let i = 0; i <= cols; i++) board(p, birch, [-w / 2 + i * cw, foot, -d / 2], [-w / 2 + i * cw + t, h, front0], 0.001, true); for (let j = 0; j <= rows; j++) board(p, birch, [-w / 2, foot + j * rh, -d / 2 + 0.008], [w / 2, foot + j * rh + t, front0 - 0.001], 0.001);
  const brushes = SLEEVES.map((color) => p.paint(paper(color))), dim = p.paint(paper('#8d8574')), tab = p.paint(paper('#f4efdf')); let card = 0;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x0 = -w / 2 + i * cw + t + 0.004, x1 = x0 + cw - t - 0.008, y = foot + j * rh + t, full = p.random() < 0.16 ? between(p, 0.6, 0.85) : between(p, 0.93, 0.99), end = x0 + (x1 - x0) * full;
    // From afar a shelf of them is one block; near by, every spine is its own.
    b.quad(dim, [x0, y + sleeve - 0.004, front0 - 0.01], [end - x0, 0, 0], [0, 0, back - front0], { bake: false });
    for (let x = x0; x < end - 0.003;) { const thick = Math.min(end - x, between(p, 0.003, 0.0062) / b.quality), z = front0 - between(p, 0.008, 0.016), tall = sleeve - (p.random() < 0.1 ? 0.012 : p.random() * 0.003), brush = pick(p, brushes); b.quad(brush, [x, y, z], [thick * 0.93, 0, 0], [0, tall, 0], { bake: false }); x += thick; }
    if (full < 0.9) b.place([end + 0.002, y, 0], 0, () => b.box(brushes[(i + j) % brushes.length]!, [0, 0, back], [0.004, sleeve, front0 - 0.012], LOOSE), { roll: -9 });
    if (p.random() < 0.5) { const at = between(p, x0 + 0.06, end - 0.07), text = said[card++ % said.length]!; b.box(tab, [at - 0.034, y + sleeve - 0.05, front0 - 0.009], [at + 0.034, y + sleeve + 0.012, front0 - 0.0082], LOOSE); front(b, words(p, 'ink', text, ['#f4efdf', '#2b2f4a'], 0.068 / 0.03), [at, y + sleeve - 0.004, front0 - 0.0078], 0.066, 0.029); }
  }
}

/** The sun through three pinholes in a blind: three small round pictures of it on the ceiling, each with a soft edge. `ground` is the color of the ceiling, `rise` how many metres it rises for each metre to the right. */
function pinholeSuns(p: Piece): void {
  const { b, w, d, ceiling } = p, ground = str(p.item.ground, '#4a4744'), warm = '#ffe7b0', rise = num(p.item.rise, 0);
  for (const [x, z, r] of [[-w * 0.36, d * 0.14, 0.062], [w * 0.02, -d * 0.2, 0.058], [w * 0.37, d * 0.1, 0.064]] as const) for (let i = 0; i < 6; i++) {
    const k = 1.32 - i * 0.075; b.polygon(p.paint(paint(blend(ground, warm, Math.pow((i + 1) / 6, 1.6))), i < 2 ? 'surface' : 'led'), Array.from({ length: 22 }, (_, a): Vec3 => { const u = x + Math.cos(a / 22 * TAU) * r * k * 1.12; return [u, ceiling + u * rise - 0.0006 - i * 0.0004, z + Math.sin(a / 22 * TAU) * r * k]; }), { bake: false });
  }
}

/** A comb with the label still on it that nobody has used, and a kestrel's feather. */
function combAndFeather(p: Piece): void {
  const { b, w, d } = p, shell = str(p.item.color, '#8a4d1f'), L = 0.135, x0 = -w / 2 + 0.008;
  b.place([x0, 0.001, -d * 0.12], 8, () => {
    for (let i = 0; i < 5; i++) b.box(p.paint({ finish: 'gloss', color: i % 2 ? blend(shell, '#e0a24a', 0.45) : shell }), [L * i / 5, 0, -0.013], [L * (i + 1) / 5, 0.0045, 0], { ...LOOSE, bevel: 0.0012 });
    for (let i = 0; i < 27; i++) b.box(p.paint({ finish: 'gloss', color: i % 4 === 1 ? blend(shell, '#e0a24a', 0.45) : shell }), [0.003 + i * 0.0049, 0.0006, -0.001], [0.0052 + i * 0.0049, 0.0036, i === 0 || i === 26 ? 0.03 : 0.028], LOOSE);
    b.place([L * 0.7, 0.0046, -0.0065], -4, () => { b.box(p.paint(paper('#f4f1e6')), [-0.012, 0, -0.0058], [0.012, 0.0004, 0.0058], LOOSE); for (const [x, w2] of [[-0.0085, 0.0012], [-0.006, 0.002], [-0.003, 0.001], [-0.001, 0.0022], [0.0025, 0.001], [0.0048, 0.0018], [0.0075, 0.001]] as const) b.box(p.paint(paper('#24262b')), [x, 0.0004, -0.0032], [x + w2, 0.0006, 0.0032], LOOSE); });
  });
  // Red-brown with dark bars across, and pale down at the foot of the quill.
  b.place([w * 0.08, 0.003, d * 0.24], 24, () => {
    const l = 0.16, half = (t: number): number => 0.013 * Math.pow(Math.sin(Math.min(1, 0.04 + t * 0.96) * Math.PI), 0.42) * (t > 0.86 ? Math.sqrt(Math.max(0, (1 - t) / 0.14)) : 1), y = (t: number): number => 0.002 + 0.012 * t * t;
    for (let i = 0; i < 18; i++) for (const s of [-1, 1]) { const [t0, t1] = [0.16 + i * 0.84 / 18, 0.16 + (i + 1) * 0.84 / 18], q = s < 0 ? 0.75 : 1.1, sweep = 0.012, quad: Vec3[] = [[l * t0, y(t0), 0], [l * t1, y(t1), 0], [l * Math.min(1.02, t1 + sweep * 3), y(t1) - 0.0015, s * half(t1) * q], [l * Math.min(1.02, t0 + sweep * 3), y(t0) - 0.0015, s * half(t0) * q]]; b.polygon(p.paint(cloth(i > 15 ? '#2a211b' : i % 3 === 1 ? '#33271f' : i < 2 ? '#cbb796' : '#a9683a', 'wool')), s > 0 ? quad.reverse() : quad, { bake: false }); }
    b.tube(p.paint(paper('#e6dcc4')), [0, 0.3, 0.6, 1].map((t): Vec3 => [l * t, y(t) + 0.0006, 0]), 0.0009, { segments: 5, taper: (t) => 1.3 - t });
  });
}

/** Thirty posters that hung in the rain: dried stiff and wavy, leaning on a wall. A tortoise is on them, and what it ran into. `text` is over and under it. */
function runPosters(p: Piece): void {
  const { b, h, d } = p, sw = 0.42, sh = 0.54, n = b.quality > 0.7 ? 11 : 6, ink = '#4d6a4a', lean = (i: number): number => (d - 0.05) * (0.3 + 0.7 * i / n);
  const sheet = (i: number): ((u: number, v: number) => Vec3) => { const [f, g, a] = [between(p, 6, 9), between(p, 0, 6), 0.0035 + 0.0045 * i / n], x0 = jitter(p, 0.012), up = jitter(p, 0.008) + 0.01; return (u, v) => [x0 + (u - 0.5) * sw, Math.max(0.001, up + v * (h - 0.03) * sh / 0.54 * 0.985 + Math.sin(u * 5 + g) * 0.004 * v), -d / 2 + 0.014 + i * 0.006 + lean(i) * (1 - v) * 0.72 + a * (Math.sin(u * f + g) + 0.7 * Math.sin(v * f * 1.2 + u * 3 + g)) + 0.03 * Math.pow(Math.abs(u - 0.5) * 2, 4) * v * v * (i / n)]; };
  for (let i = 0; i < n; i++) {
    const at = sheet(i), top = i === n - 1, face = p.paint(paper(varied(p, '#ece4cf', 0.03))); spreadOut(b, face, top ? 18 : 8, top ? 20 : 6, at); if (!top) continue;
    const on = (u: number, v: number, lift: number): Vec3 => { const q = at(u, v); return [q[0], q[1], q[2] + lift]; }, print = (color: string, shape: readonly (readonly [number, number])[], lift = 0.0016): void => b.polygon(p.paint(paper(color)), shape.map(([u, v]) => on(u, v, lift)), { bake: false });
    const [head, foot] = [texts(p.item.text, ['MISSING', 'A tortoise. Please ring'])[0]!, texts(p.item.text, ['MISSING', 'A tortoise. Please ring'])[1] ?? 'Please ring'];
    // Written with a brush, so the letters bend with the sheet.
    const write = (text: string, v0: number, size: number, thick: number, color: string): void => { const { wide, strokes } = strokesOf(text), k = Math.min(size, 0.84 * sw / wide); for (const stroke of strokes) for (let i = 0; i + 1 < stroke.length; i++) { const [[x0, y0], [x1, y1]] = [stroke[i]!, stroke[i + 1]!], l = Math.hypot(x1 - x0, y1 - y0) || 1, [ex, ey] = [(x1 - x0) / l * thick * 0.4, (y1 - y0) / l * thick * 0.4], [nx, ny] = [-(y1 - y0) / l * thick / 2, (x1 - x0) / l * thick / 2], to = (x: number, y: number): readonly [number, number] => [0.5 + (x - wide / 2) * k / sw, v0 + y * k / sh]; print(color, [to(x0 - ex - nx, y0 - ey - ny), to(x1 + ex - nx, y1 + ey - ny), to(x1 + ex + nx, y1 + ey + ny), to(x0 - ex + nx, y0 - ey + ny)], 0.0042); } for (const stroke of strokes) if (stroke.length === 1) { const [x, y] = stroke[0]!, t = thick * 0.6; print(color, [[-t, -t], [t, -t], [t, t], [-t, t]].map(([a, c]) => [0.5 + (x + a! - wide / 2) * k / sw, v0 + (y + c!) * k / sh] as const), 0.0042); } };
    write(head, 0.81, 0.082, 0.2, '#2b2f3a'); write(foot, 0.175, 0.036, 0.13, '#3a4468');
    // Shell, head, legs and tail in green ink, and how it ran down into the number.
    for (const [u, long, wide, k] of [[0.24, 0.3, 0.012, 0.42], [0.31, 0.42, 0.02, 0.6], [0.37, 0.24, 0.01, 0.4], [0.43, 0.46, 0.026, 0.66], [0.5, 0.36, 0.014, 0.5], [0.56, 0.47, 0.022, 0.62], [0.63, 0.27, 0.012, 0.42], [0.69, 0.4, 0.02, 0.56], [0.77, 0.22, 0.01, 0.38]] as const) for (let j = 0; j < 5; j++) print(blend('#ece4cf', ink, k * (1 - j / 6)), [[u - wide * (1 - j * 0.09), 0.46 - long * (j + 1) / 5], [u + wide * (1 - j * 0.09), 0.46 - long * (j + 1) / 5], [u + wide * (1 - j * 0.08), 0.46 - long * j / 5 + 0.004], [u - wide * (1 - j * 0.08), 0.46 - long * j / 5 + 0.004]], 0.0012 + (j % 2) * 0.0002);
    const bow = (cx: number, cy: number, rx: number, ry: number, k = 1, m = 18): (readonly [number, number])[] => Array.from({ length: m }, (_, q) => { const a = q / m * TAU; return [cx + Math.cos(a) * rx, cy + Math.max(-ry * k, Math.sin(a) * ry)] as const; });
    print(ink, bow(0.8, 0.53, 0.07, 0.045)); for (const [x, t] of [[0.31, -0.02], [0.42, 0], [0.58, 0], [0.69, -0.01]] as const) print(ink, [[x - 0.035, 0.4 + t], [x + 0.035, 0.4 + t], [x + 0.03, 0.49], [x - 0.03, 0.49]]); print(ink, [[0.16, 0.45], [0.26, 0.45], [0.26, 0.49]]);
    b.grid(p.paint(paper(blend(ink, '#2c3a2a', 0.45))), 26, 6, (a, r) => { const q = -a * TAU; return on(0.5 + Math.cos(q) * 0.28 * r, 0.48 + Math.max(-0.028, Math.sin(q) * 0.2) * r, 0.002); }, { closed: true }); for (const [x, y, r] of [[0.5, 0.58, 0.07], [0.35, 0.55, 0.058], [0.65, 0.55, 0.058], [0.43, 0.505, 0.04], [0.57, 0.505, 0.04]] as const) print(blend(ink, '#ece4cf', 0.42), bow(x, y, r, r * 0.62, 1, 6), 0.0036); print('#ece4cf', bow(0.825, 0.54, 0.008, 0.008, 1, 8), 0.003);
  }
}

export const kinds = { 'record-wall': recordWall, 'tennis-table': tennisTable, 'toast-rack': toastRack, 'bat-on-nail': batOnNail, 'book-tower': bookTower, 'lever-pushchair': pushchair, 'portable-typewriter': portable, 'page-line': pageLine, 'zinc-labels': zincLabels, 'stone-basin': stoneBasin, burrow, 'low-umbrella': lowUmbrella, 'five-sticks': sticks, 'pinhole-suns': pinholeSuns, 'comb-and-feather': combAndFeather, 'run-posters': runPosters };
