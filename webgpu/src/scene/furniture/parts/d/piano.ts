import { add, type Brush, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { LOOSE, bar, cushion, limb, mirror, spread } from './shapes';

const WHITES = 52, WIDE = 1.225, PITCH = WIDE / WHITES;
/** A black key follows A, C, D, F and G; the lowest white key is an A. */
const SHARPS = new Set([0, 2, 3, 5, 6]);

/** Eighty-eight keys centered on x, their tops at `y` and their fronts at `z`. */
function keyboard(p: Piece, y: number, z: number): void {
  const { b } = p, ivory = p.paint({ finish: 'gloss', color: '#efe9db' }), ebony = p.paint({ finish: 'gloss', color: '#161311' }), x0 = -WIDE / 2, deep = 0.15;
  b.box(ebony, [x0, y - 0.03, z - deep], [x0 + WIDE, y - 0.012, z - 0.004], { ...LOOSE, skip: ['B', 'N'] });
  for (let i = 0; i < WHITES; i++) {
    const x = x0 + i * PITCH;
    b.box(ivory, [x + 0.0008, y - 0.018, z - deep], [x + PITCH - 0.0008, y, z], { ...LOOSE, skip: ['N', 'E', 'W', 'B'] });
    if (i === WHITES - 1 || !SHARPS.has(i % 7)) continue;
    const c = x + PITCH, back = z - deep, front = z - 0.05, h = y + 0.012;
    b.mesh(ebony, [[c - 0.0062, y, front], [c + 0.0062, y, front], [c + 0.0047, h, front - 0.009], [c - 0.0047, h, front - 0.009], [c + 0.0062, y, back], [c + 0.0047, h, back], [c - 0.0062, y, back], [c - 0.0047, h, back]], [[0, 1, 2], [0, 2, 3], [3, 2, 5], [3, 5, 7], [1, 4, 5], [1, 5, 2], [6, 0, 3], [6, 3, 7]], 30);
  }
}

/** Three brass pedals reaching toward +Z from `at`. */
function pedals(p: Piece, at: Vec3, reach: number): void {
  const brass = p.paint({ finish: 'brass' });
  for (const x of [-0.062, 0, 0.062]) limb(p.b, brass, [{ at: add(at, [x, 0.012, 0]), wide: 0.007, deep: 0.0045 }, { at: add(at, [x, 0.008, reach * 0.55]), wide: 0.008, deep: 0.0045 }, { at: add(at, [x, 0, reach]), wide: 0.0135, deep: 0.004 }], { segments: 8, rings: 2, dome: 1.6 });
}

function music(p: Piece, at: Vec3, w: number, h: number, lean: number): void {
  const { b } = p, paper = p.paint({ finish: 'paper', color: '#f4efe2' }), staff = p.paint({ finish: 'paper', color: '#a9a59b' });
  b.place(at, 0, () => {
    for (const s of [0, 1]) {
      const x0 = s === 0 ? -w : 0.002;
      b.box(paper, [x0, 0, 0], [x0 + w - 0.002, h, 0.003], { ...LOOSE, skip: ['B', 'N'] });
      for (let i = 0; i < 7; i++) b.quad(staff, [x0 + 0.018, h * (0.09 + i * 0.123), 0.0036], [w - 0.038, 0, 0], [0, 0.0075, 0], { bake: false });
    }
  }, { pitch: -lean });
}

/** An upholstered bench at `z`. */
function bench(p: Piece, z: number, w: number, d: number, body: Brush): void {
  const { b } = p, a = w / 2, c = d / 2, y = 0.5, hide = p.paint({ finish: 'leather', color: '#1f1b19' });
  cushion(b, hide, [-a, y - 0.065, z - c], [a, y - 0.012, z + c], { radius: 0.022, corner: 0.02, crown: 0.012, piping: hide });
  b.box(body, [-a + 0.012, y - 0.125, z - c + 0.012], [a - 0.012, y - 0.062, z + c - 0.012], { bevel: 0.003, bake: false });
  for (const sx of [1, -1]) for (const sz of [1, -1]) bar(b, body, [sx * (a - 0.035), y - 0.1, z + sz * (c - 0.035)], [sx * (a - 0.028), 0, z + sz * (c - 0.028)], 0.036, 0.036, { bevel: 0.004 });
}

const bezier = (a: Vec2, p: Vec2, q: Vec2, d: Vec2, n: number): Vec2[] => Array.from({ length: n }, (_, i) => { const t = i / n, s = 1 - t; return [0, 1].map((k) => Math.pow(s, 3) * a[k]! + 3 * s * s * t * p[k]! + 3 * s * t * t * q[k]! + Math.pow(t, 3) * d[k]!) as unknown as Vec2; });

/** The case as seen from above, from the front of the treble side around the tail to the front of the bass side. */
const CASE: readonly Vec2[] = [
  [0.75, 0.75], [0.75, 0.68], [0.75, 0.61], [0.75, 0.54], [0.75, 0.47], [0.75, 0.36], ...bezier([0.75, 0.25], [0.75, -0.1], [0.25, -0.2], [0.05, -0.45], 14), ...bezier([0.05, -0.45], [-0.15, -0.72], [-0.2, -1], [-0.45, -1], 12),
  [-0.45, -1], [-0.56, -1], ...Array.from({ length: 7 }, (_, i): Vec2 => { const a = i / 6 * Math.PI / 2; return [-0.66 - Math.sin(a) * 0.09, -0.91 - Math.cos(a) * 0.09]; }), [-0.75, -0.6], [-0.75, 0.2], [-0.75, 0.47], [-0.75, 0.54], [-0.75, 0.61], [-0.75, 0.68], [-0.75, 0.75],
];
/** The same line moved inward by `k`. */
const inset = (k: number): Vec2[] => CASE.map((c, i) => { const a = CASE[Math.max(0, i - 1)]!, d = CASE[Math.min(CASE.length - 1, i + 1)]!, l = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1; return [c[0] + (d[1] - a[1]) / l * k, c[1] - (d[0] - a[0]) / l * k]; });

export function grandPiano(p: Piece): void {
  const { b } = p, lacquer: Surface = { finish: 'lacquer', color: p.item.color ?? '#141414' }, black = p.paint(lacquer), brass = p.paint({ finish: 'brass' }), gold = p.paint({ finish: 'bronze', color: '#b3904f' }), steel = p.paint({ finish: 'chrome', color: '#c9c5bb' }), copper = p.paint({ finish: 'chrome', color: '#a5663f' });
  b.place([0, 0, -0.2], 0, () => {
    const wall: Vec2[] = [[0.014, 0.6], [0, 0.613], [0, 0.926], [0.004, 0.935], [0.046, 0.935], [0.05, 0.93], [0.05, 0.605]], n = CASE.length - 1, m = wall.length - 1, rings = wall.map(([k]) => inset(k));
    // The arms sweep down toward the keys.
    const sunk = (y: number, z: number): number => { const t = Math.min(1, Math.max(0, (z - 0.5) / 0.22)); return y > 0.74 ? 0.74 + (y - 0.74) * (1 - 0.62 * t * t * (3 - 2 * t)) : y; };
    b.grid(black, n, m, (u, v) => { const row = Math.round(v * m), i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i, q = rings[row]![i]!, r = rings[row]![i + 1]!, z = q[1] + (r[1] - q[1]) * t; return [q[0] + (r[0] - q[0]) * t, sunk(wall[row]![1], z), z]; });
    mirror((s) => { b.box(black, [s > 0 ? 0.7 : -0.75, 0.6, 0.745], [s > 0 ? 0.75 : -0.7, 0.813, 0.7505], { ...LOOSE, bevel: 0.002 }); b.box(black, [s > 0 ? 0.6135 : -0.702, 0.655, 0.56], [s > 0 ? 0.702 : -0.6135, 0.765, 0.744], { bevel: 0.008, bake: false }); });
    const under = inset(0.03).filter(([, z]) => z < 0.4), rear = inset(0.05).filter(([, z]) => z < 0.31);
    b.prism(black, [...under, [-0.72, 0.4], [0.72, 0.4]], 0.605, 0.62, { bottom: true, top: false, sides: null, bake: false });
    b.box(black, [-0.702, 0.605, 0.3], [0.702, 0.662, 0.744], { bevel: 0.003, occlude: false }); b.box(black, [-0.6135, 0.662, 0.733], [0.6135, 0.722, 0.744], { ...LOOSE, bevel: 0.002 });
    keyboard(p, 0.735, 0.731);
    // Fallboard, felt, and the shelf the music stands on.
    b.box(p.paint({ finish: 'wool', color: '#8a2226' }), [-0.6135, 0.73, 0.572], [0.6135, 0.7385, 0.5835], LOOSE);
    b.place([0, 0.738, 0.572], 0, () => b.box(black, [-0.6135, 0, -0.018], [0.6135, 0.15, 0], { bevel: 0.004, ...LOOSE }), { pitch: -14 });
    b.box(black, [-0.7, 0.87, 0.27], [0.7, 0.89, 0.538], { bevel: 0.004, ...LOOSE }); b.box(black, [-0.7, 0.74, 0.27], [0.7, 0.87, 0.285], LOOSE);
    b.place([0, 0.89, 0.4], 0, () => { b.box(black, [-0.4, 0.012, -0.014], [0.4, 0.27, 0], { bevel: 0.005, ...LOOSE }); b.box(black, [-0.4, 0, -0.014], [0.4, 0.014, 0.032], { bevel: 0.003, ...LOOSE }); music(p, [0.02, 0.0145, 0.004], 0.225, 0.3, 0); }, { pitch: -20 });
    // Spruce soundboard, gilded frame, strings and dampers.
    b.prism(p.paint({ finish: 'pine', color: '#b87a41' }), rear, 0.735, 0.74, { sides: null, bake: false });
    const edge = inset(0.13).filter(([, z]) => z < 0.24), limit = (x: number): number => { let best = 0.2; for (let i = 0; i + 1 < edge.length; i++) { const q = edge[i]!, r = edge[i + 1]!; if ((q[0] - x) * (r[0] - x) <= 0 && Math.abs(q[0] - r[0]) > 1e-6) best = Math.min(best, q[1] + (r[1] - q[1]) * (x - q[0]) / (r[0] - q[0])); } return best; };
    const stays = [-0.6, -0.33, -0.05, 0.21, 0.42, 0.6], holes = stays.slice(0, -1).map((x, i): Vec2[] => { const l = x + 0.016, r = stays[i + 1]! - 0.016, tops = spread(l, r, 4).map((q): Vec2 => [q, limit(q) + 0.03]); return [[l, 0.1], ...tops, [r, 0.1]]; }).filter((h) => h.every(([, z]) => z < 0.099 || z === 0.1));
    b.prism(gold, inset(0.075).filter(([, z]) => z < 0.265), 0.785, 0.797, { holes, bake: false });
    for (let i = 0; i < 46; i++) { const x = -0.33 + i * 0.0204, back = limit(x) - 0.015; if (back < 0.12) b.quad(steel, [x - 0.0011, 0.812, 0.23], [0.0022, 0, 0], [-0.004, 0, back - 0.23], { bake: false }); }
    for (let i = 0; i < 15; i++) { const x = -0.61 + i * 0.0195; const dx = 0.2 - i * 0.004, z = -0.82 + i * 0.03; b.polygon(copper, [[x - 0.0019, 0.824, 0.23], [x + 0.0019, 0.824, 0.23], [x + 0.0019 + dx, 0.824, z], [x - 0.0019 + dx, 0.824, z]], { bake: false }); }
    for (let i = 0; i < 24; i++) { const x = -0.6 + i * 0.044; if (limit(x) < 0.05) b.box(black, [x - 0.012, 0.826, 0.06], [x + 0.012, 0.864, 0.088], { ...LOOSE, skip: ['B'] }); }
    for (let i = 0; i < 40; i++) { const x = -0.62 + i * 0.0318; b.box(steel, [x - 0.003, 0.797, 0.245 + (i % 2) * 0.009], [x + 0.003, 0.823, 0.251 + (i % 2) * 0.009], { ...LOOSE, skip: ['B', 'N', 'W'] }); }
    // The lid is hinged along the bass side; its front flap lies folded back on it.
    const lid = inset(-0.012).filter(([, z]) => z < 0.27).map(([x, z]): Vec2 => [x + 0.762, z]), angle = 30;
    b.place([-0.762, 0.94, 0], 0, () => {
      b.prism(black, [[1.524, 0.27], ...lid, [0, 0.27]], 0, 0.02, { bottom: true, bake: false });
      b.box(black, [0.002, 0.0225, 0.004], [1.522, 0.0405, 0.268], { bevel: 0.003, ...LOOSE });
      for (const x of [0.3, 0.76, 1.22]) b.cylinder(brass, [x - 0.04, 0.0215, 0.272], [x + 0.04, 0.0215, 0.272], 0.005, { segments: 6 });
    }, { roll: angle });
    for (const z of [-0.65, -0.1]) b.cylinder(brass, [-0.757, 0.941, z - 0.045], [-0.757, 0.941, z + 0.045], 0.0055, { segments: 6 });
    const reach = 1.3, rad = angle * Math.PI / 180; b.cylinder(black, [0.7, 0.93, 0.05], [-0.762 + reach * Math.cos(rad), 0.94 + reach * Math.sin(rad), 0.0], 0.0075, { segments: 8 });
    for (const [x, z] of [[-0.62, 0.6], [0.62, 0.6], [-0.42, -0.83]] as const) {
      b.lathe(black, [x, 0.055, z], [[0, 0], [0.026, 0], [0.03, 0.006], [0.034, 0.12], [0.044, 0.4], [0.049, 0.47], [0.041, 0.482], [0.041, 0.49], [0.068, 0.505], [0.07, 0.55]], 16, 35);
      b.cylinder(brass, [x - 0.013, 0.026, z + 0.012], [x + 0.013, 0.026, z + 0.012], 0.026, { segments: 12 }); b.cylinder(brass, [x, 0.03, z], [x, 0.06, z], 0.014, { segments: 8, caps: false });
    }
    for (const [from, to] of [[[-0.62, 0.59, 0.5], [-0.42, 0.59, -0.75]], [[0.6, 0.59, 0.5], [-0.36, 0.59, -0.75]]] as const) bar(b, black, from, to, 0.07, 0.04);
    // Pedal lyre.
    mirror((s) => { b.cylinder(black, [s * 0.075, 0.12, 0.66], [s * 0.06, 0.61, 0.64], 0.015, { top: 0.012, segments: 10, caps: false }); b.cylinder(brass, [s * 0.05, 0.1, 0.6], [s * 0.04, 0.6, 0.36], 0.005, { segments: 6, caps: false }); });
    b.box(black, [-0.13, 0.065, 0.585], [0.13, 0.13, 0.71], { bevel: 0.006, ...LOOSE }); pedals(p, [0, 0.082, 0.7], 0.085);
    bench(p, 1.21, 0.8, 0.34, black);
  });
}

export function uprightPiano(p: Piece): void {
  const { b, w, h } = p, a = w / 2, back = -p.d / 2, body = p.paint(p.item.color ? { finish: 'gloss', color: p.item.color } : p.palette.wood), brass = p.paint({ finish: 'brass' }), deep = 0.33, face = back + deep, bed = back + 0.6, t = 0.035;
  mirror((s) => {
    const x0 = s > 0 ? a - t : -a, x1 = x0 + t;
    b.box(body, [x0, 0.06, back], [x1, h - 0.03, face], { bevel: 0.004 });
    b.box(body, [x0, 0.0, back], [x1, 0.075, bed - 0.02], { bevel: 0.006 }); b.box(body, [x0, 0.6, face - 0.01], [x1, 0.78, bed], { bevel: 0.01 });
    // Front leg under the key bed.
    b.along([s * (a - t / 2), 0.075, bed - 0.05], [s * (a - t / 2), 0.61, bed - 0.05], (l) => b.lathe(body, [0, 0, 0], [[0.022, 0], [0.024, 0.02], [0.017, 0.05], [0.024, l * 0.45], [0.028, l * 0.8], [0.02, l - 0.05], [0.027, l - 0.03], [0.027, l]], 12, 40));
  });
  b.box(body, [-a - 0.012, h - 0.03, back], [a + 0.012, h, face + 0.018], { bevel: 0.006 });
  b.box(body, [-a + t, 0.1, face - 0.055], [a - t, 0.6, face - 0.035], { bevel: 0.003 }); b.box(body, [-a + t, 0.02, back + 0.02], [a - t, 0.1, face - 0.03], { bevel: 0.004, ...LOOSE });
  for (const [x0, y0, x1, y1] of [[-a + 0.09, 0.15, a - 0.09, 0.165], [-a + 0.09, 0.535, a - 0.09, 0.55], [-a + 0.09, 0.165, -a + 0.105, 0.535], [a - 0.105, 0.165, a - 0.09, 0.535]] as const) b.box(body, [x0, y0, face - 0.036], [x1, y1, face - 0.028], { bevel: 0.003, ...LOOSE });
  b.box(body, [-a + t, 0.61, face - 0.05], [a - t, 0.675, bed - 0.008], { bevel: 0.004 }); b.box(body, [-0.6135, 0.675, bed - 0.03], [0.6135, 0.742, bed - 0.018], { bevel: 0.002, ...LOOSE });
  mirror((s) => b.box(body, [s > 0 ? 0.6135 : -a + t, 0.675, face - 0.02], [s > 0 ? a - t : -0.6135, 0.785, bed - 0.018], { bevel: 0.01, ...LOOSE })); b.box(body, [-a + t, 0.78, face - 0.05], [a - t, 0.845, face - 0.038], LOOSE);
  keyboard(p, 0.755, bed - 0.034);
  b.box(p.paint({ finish: 'wool', color: '#8a2226' }), [-0.6135, 0.75, bed - 0.196], [0.6135, 0.758, bed - 0.184], LOOSE);
  b.place([0, 0.757, bed - 0.196], 0, () => b.box(body, [-0.6135, 0, -0.016], [0.6135, 0.135, 0], { bevel: 0.005, ...LOOSE }), { pitch: -20 });
  // Behind: a spruce soundboard and the posts that carry the strings' pull.
  const spruce = p.paint({ finish: 'pine', color: '#a9804e' }); b.box(spruce, [-a + t, 0.1, back + 0.055], [a - t, h - 0.03, back + 0.065], { ...LOOSE, skip: ['T', 'B', 'E', 'W'] });
  for (const x of [-0.56, -0.28, 0, 0.28, 0.56]) b.box(spruce, [x - 0.03, 0.17, back + 0.004], [x + 0.03, h - 0.1, back + 0.055], { bevel: 0.004, ...LOOSE }); for (const y of [0.1, h - 0.1]) b.box(spruce, [-a + t, y, back + 0.004], [a - t, y + 0.07, back + 0.055], { bevel: 0.004, ...LOOSE });
  // Upper panel, music rail and its book.
  b.box(body, [-a + t, 0.86, face - 0.045], [a - t, h - 0.03, face - 0.025], { bevel: 0.003 }); b.box(body, [-a + t, 0.84, face - 0.045], [a - t, 0.862, face + 0.05], { bevel: 0.005, ...LOOSE });
  b.box(body, [-0.42, 0.862, face + 0.03], [0.42, 0.874, face + 0.044], { bevel: 0.003, ...LOOSE });
  for (const [x0, y0, x1, y1] of [[-0.44, 0.9, 0.44, 0.912], [-0.44, h - 0.082, 0.44, h - 0.07], [-0.44, 0.912, -0.428, h - 0.082], [0.428, 0.912, 0.44, h - 0.082]] as const) b.box(body, [x0, y0, face - 0.026], [x1, y1, face - 0.02], { bevel: 0.002, ...LOOSE });
  music(p, [0, 0.8635, face + 0.028], 0.22, 0.29, 9);
  pedals(p, [0, 0.055, face - 0.035], 0.1);
  for (const x of [-0.45, 0.45]) b.cylinder(brass, [x - 0.05, h - 0.029, face + 0.0185], [x + 0.05, h - 0.029, face + 0.0185], 0.0045, { segments: 6 });
  bench(p, 0.39, 0.76, 0.33, body);
}
