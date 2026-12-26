import { add, scale, type Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { between, jitter, mirror, pick, varied } from '../parts/d/shapes';
import { bob } from './desk';
import { blend, board, chain, chunk, cloth, cord, front, hoop, IRON, letters, LOOSE, many, num, oneOf, outward, paper, rope, rubbed, screw, sideways, STEEL, str, TAU, texts, wood, words } from './make';

const OLD_BRASS = { finish: 'brass', color: '#a98a4f' } as const;

/** A clip that climbers use: a ring drawn long, its gate a little thinner, hanging from `at` in the plane of the wall. */
function clip(p: Piece, [x, y, z]: Vec3, h: number, color?: string, turn = 0): void {
  const { b } = p, metal = p.paint(color ? { finish: 'aluminium', color } : OLD_BRASS), w = h * 0.52, r = h * 0.055;
  b.place([x, y, z], turn, () => { b.tube(metal, [[-w * 0.18, -h * 0.02, 0], [w * 0.2, 0, 0], [w * 0.46, -h * 0.14, 0], [w * 0.44, -h * 0.8, 0], [w * 0.2, -h, 0], [-w * 0.2, -h * 0.97, 0], [-w * 0.42, -h * 0.82, 0]], r, { segments: 7, smooth: 3 }); b.cylinder(metal, [-w * 0.42, -h * 0.84, 0], [-w * 0.26, -h * 0.05, 0], r * 0.8, { segments: 7 }); });
}
/** A paper tag on a loop of thread, hanging from `at`. */
function tag(p: Piece, [x, y, z]: Vec3, text: string, w = 0.034, color = '#e8dbb4', plain = false): void {
  const { b } = p, h = w * 1.7, drop = 0.03; b.place([x, y, z], jitter(p, 14), () => { if (!plain) cord(p, [[-0.002, 0, 0], [-0.004, -drop * 0.6, 0.001], [0, -drop, 0.001], [0.004, -drop * 0.6, 0.001], [0.002, 0, 0]], 0.0005, cloth('#d8cfb8'), 2);
    b.box(p.paint(paper(color)), [-w / 2, -drop - h + 0.005, 0], [w / 2, -drop + 0.005, 0.0008], { bevel: 0, occlude: false }); if (text) front(b, words(p, 'pencil', text, [color, '#3c3a44'], w / h), [0, -drop - h / 2 + 0.003, 0.0011], w * 0.94, h * 0.92); if (!plain) hoop(b, p.paint(IRON), [0, -drop - 0.001, 0.0011], 0.0021, 0.0006, 2, 8, 5); }, { roll: jitter(p, 7) });
}
/** A coil as a climber ties it off: long loops over a peg, bound at the neck by its own end, the end hanging down. The peg is at the origin; the wall behind it. `fine` 0 is one of a whole wall of them, 2 one that hangs alone. */
function coil(p: Piece, long: number, color: string, thick: number, fine: 0 | 1 | 2): void {
  const { b } = p, brush = p.paint({ finish: 'canvas', color }), n = [3, 4, 6][fine]!, pts = b.segments([18, 26, 24][fine]!, 10), half = long * 0.17, neck = long * 0.24, fat = fine ? 1 : 1.3;
  for (let k = 0; k < n; k++) {
    const l = long * between(p, 0.9, 1), wide = half * between(p, 0.84, 1.1), layer = (k % 3) * thick * 1.75, side = (k - (n - 1) / 2) * thick * 1.35 * fat, twist = jitter(p, 0.012);
    b.tube(brush, many(pts, (i): Vec3 => { const a = i / pts * TAU, down = (1 - Math.cos(a)) / 2, tight = Math.exp(-Math.pow((down * l - neck) / (long * 0.12), 2)), x = Math.sin(a) * wide * (0.42 + 0.72 * down) * (1 - 0.42 * tight) + side * (1 - 0.55 * tight); return [x + twist * down, thick - down * l, 0.012 + layer * (1 - 0.3 * tight) + thick * 0.8 * Math.sin(a)]; }), thick * fat, { segments: fine > 1 ? 6 : 5, closed: true });
  }
  const rx = half * 0.46 + thick * 2.4, rz = thick * (fine > 1 ? 4 : 5.2), turns = fine > 1 ? 5 : fine ? 3 : 2, q = fine > 1 ? 11 : 9, high = 5 * thick * 2.05; b.tube(brush, many(turns * q + 1, (i): Vec3 => { const a = i / q * TAU; return [Math.cos(a) * rx, thick - neck - (i / (turns * q) - 0.5) * high, 0.012 + thick * 2 + Math.sin(a) * rz]; }), thick * (fine > 1 ? 1 : 1.5), { segments: 5 });
  // The end goes through the top and hangs down in front, a little longer or shorter each time.
  const end = long * between(p, 0.5, 0.75), ex = half * 0.2 + jitter(p, 0.01), over: Vec3[] = many(6, (i): Vec3 => { const a = i / 5 * Math.PI; return [half * (0.3 - 0.22 * i / 5), -neck * 0.2 + Math.sin(a) * (thick * 1.4 + neck * 0.2), 0.012 + thick * (3.4 - Math.cos(a) * 4.6)]; }), z = 0.012 + thick * 7.4; b.tube(brush, [...over, [half * 0.12, -neck, z], [ex, -end, z]], thick, { segments: fine > 1 ? 6 : 5 });
  b.cylinder(p.paint({ finish: 'plastic', color: '#2a2b2d' }), [ex, -end + 0.012, z], [ex, -end - 0.002, z], thick * 1.3, { segments: 6, bevel: 0 });
}
/** Coils of rope on pegs along a board, each tied off in the same way: one, or as many as the wall takes. `text` are their paper tags. */
function ropeCoils(p: Piece): void {
  const { b, w, h, d, item } = p, z = -d / 2, rows = Math.max(1, Math.round(num(item.rows, Math.floor(h / 0.56) || 1))), n = Math.max(1, Math.round(num(item.n, Math.max(1, Math.round(w / 0.21)) * rows))), each = Math.ceil(n / rows), colors = texts(item.colors, ['#e8e3d6', '#3d6a9c', '#b9564a', '#e3dccb', '#d9a441', '#dfd9cb']), tags = texts(item.text, []), timber = wood(str(item.wood, '#a87f52')), drop = h / rows, hemp = item.hemp === true;
  for (let r = 0; r < rows; r++) {
    const y = h - r * drop - 0.05; board(p, timber, [-w / 2, y - 0.035, z], [w / 2, y + 0.035, z + 0.02], 0.004); for (const s of w > 0.3 ? [-1, 1] : [0]) screw(p, [s * (w / 2 - 0.04), y + (s ? 0 : 0.022), z + 0.02], 0.0045, STEEL);
    for (let i = 0; i < Math.min(each, n - r * each); i++) {
      const x = each === 1 ? 0 : -w / 2 + w * (i + 0.5) / each, k = r * each + i, color = varied(p, colors[k % colors.length]!, 0.07), long = Math.min(drop - 0.11, 0.62) * between(p, 0.86, 1);
      b.place([x, y - 0.006, z + 0.02], 0, () => { outward(b, [0, 0, -0.001], () => b.lathe(p.paint(timber), [0, 0, 0], [[0.0105, 0], [0.009, 0.05], [0.0115, 0.082], [0.0125, 0.092], [0.009, 0.1], [0, 0.101]], 8)); coil(p, long, hemp ? varied(p, '#b99a68', 0.08) : color, hemp ? 0.0068 : between(p, 0.0046, 0.0056), n <= 2 && b.quality > 0.7 ? 2 : n <= 8 ? 1 : 0); if (tags.length || !hemp) tag(p, [jitter(p, 0.02), 0.004, 0.093], tags[k] ?? `${10 + Math.floor(p.random() * 6) * 10} m`, undefined, undefined, n > 8); });
    }
  }
}
/** Rope that is put away on the floor: laid down flat in rings, or in a pail, in pieces, with clips at their ends. */
function ropeHeap(p: Piece): void {
  const { b, w, h, d, item } = p, look = oneOf(p, 'look', ['flat', 'pail']), color = str(item.color, look === 'pail' ? '#e9e4d6' : '#bfa172'), r = look === 'pail' ? 0.0058 : num(item.thick, 0.009);
  if (look === 'flat') {
    // Two layers, wound from outside in and out again, the end laid across.
    const R = Math.min(w, d) / 2 - r * 2, turns = Math.max(2, Math.floor((R - 0.06) / (r * 2.15))), n = b.segments(30, 14), path: Vec3[] = [], layers = Math.max(1, Math.min(4, Math.round(h / (r * 2) - 0.4)));
    for (let l = 0; l < layers; l++) for (let i = 0; i <= turns * n; i++) { const t = i / (turns * n), k = l % 2 ? 1 - t : t, a = (l * turns + i / n) * TAU, q = (R - k * turns * r * 2.15) * (1 + 0.018 * Math.sin(a * 1.7 + l * 2)); path.push([Math.cos(a) * q, r + l * r * 1.85 + 0.001 * Math.sin(a * 3), Math.sin(a) * q]); }
    const last = path.at(-1)!, out = add(scale(last, 0.6), [0, r * 2, 0]); path.push([last[0] * 0.86, last[1] + r * 1.6, last[2] + 0.05], [out[0] * 0.3 + R * 0.35, last[1] + r * 1.8, R * 0.5], [R * 0.78, last[1] + r * 1.4, R * 0.42]);
    b.tube(p.paint({ finish: 'canvas', color }), path, r, { segments: 5 }); const tip = path.at(-1)!; b.tube(p.paint(cloth('#6f2f2a')), [[tip[0] - r * 2.4, tip[1], tip[2] + 0.002], tip], r * 1.12, { segments: 7 }); b.occluder([-R * 0.8, 0, -R * 0.8], [R * 0.8, layers * r * 1.4, R * 0.8]); return;
  }
  const zinc = p.paint({ finish: 'zinc', color: '#9a9ea0' }), R = Math.min(w, d) * 0.4, ph = h * 0.8; b.lathe(zinc, [0, 0, 0], [[R * 0.7, 0.008], [R * 0.72, 0], [R * 0.74, 0.004], [R * 0.985, ph - 0.006], [R, ph - 0.004], [R * 1.015, ph], [R, ph + 0.003], [R * 0.985, ph], [R * 0.72, 0.012], [0, 0.012]], 32); mirror((s) => b.box(zinc, [s * R * 0.99 - 0.004, ph - 0.05, -0.016], [s * R * 0.99 + 0.004, ph - 0.012, 0.016], { bevel: 0.0015, occlude: false })); b.tube(p.paint(STEEL), many(15, (i): Vec3 => { const a = i / 14 * Math.PI; return [Math.cos(a) * R * 1.02, ph - 0.028 - Math.sin(a) * R * 0.34, Math.sin(a) * R * 0.98 + 0.004]; }), 0.0022, { segments: 6 });
  const n = Math.round(num(item.n, 5)), brush = p.paint({ finish: 'canvas', color }), green = p.paint(cloth(str(item.thread, '#4f8a55'))); b.occluder([-R * 0.6, 0, -R * 0.6], [R * 0.6, ph * 0.8, R * 0.6]);
  for (let k = 0; k < n; k++) for (let l = 0; l < 2; l++) { const a = k * 1.3 + l * 2.1, q = R * between(p, 0.35, 0.72), y = ph * between(p, 0.72, 0.98) + k * 0.004; b.tube(brush, many(11, (i): Vec3 => { const g = a + i / 10 * TAU * 0.92; return [Math.cos(g) * q + Math.cos(a) * R * 0.12, y + 0.012 * Math.sin(g * 2 + k), Math.sin(g) * q * 0.94 + Math.sin(a) * R * 0.1]; }), r, { segments: 5 }); }
  for (let k = 0; k < Math.min(n, 5); k++) { const a = k / 5 * TAU + 0.7, c = Math.cos(a), s = Math.sin(a), low = ph * between(p, 0.38, 0.74), path: Vec3[] = [[c * R * 0.4, ph * 0.9, s * R * 0.4], [c * R * 0.85, ph + r * 2.4, s * R * 0.85], [c * (R + r * 2.2), ph - 0.012, s * (R + r * 2.2)], [c * (R + r * 1.6), low, s * (R + r * 1.6)]]; b.tube(brush, path, r, { segments: 6, smooth: 3 }); b.tube(green, path.map(([x, y, z]): Vec3 => [x + c * r * 0.78, y + 0.0015, z + s * r * 0.78]), 0.0011, { segments: 4, smooth: 3 }); b.place([c * (R + r * 1.6), low + 0.006, s * (R + r * 1.6)], 90 - a * 57.3, () => clip(p, [0, 0, 0.001], 0.05)); }
}

const LADDERS = ['ash', 'aluminium', 'roof', 'orchard', 'steps'] as const;
/**
 * A ladder. `ash` has half-round rails and turned rungs let through them, `roof` is the grey one of a steeplejack with two hooks, `orchard` narrows to its top, `aluminium` has square rails on rubber feet,
 * and `steps` stands by itself. `pose` leans it on the wall behind it, puts it upright or lays it down along its longer side.
 */
function ladder(p: Piece): void {
  const { b, w, h, d, item } = p, look = oneOf(p, 'look', LADDERS), pose = oneOf(p, 'pose', ['leaning', 'upright', 'lying']), polished = Math.round(num(item.polished, 2)), years = num(item.years, look === 'roof' ? 8 : 2);
  if (look === 'steps') {
    const timber = wood(str(item.color, '#c39a63'), 'pine'), brush = p.paint(timber), dark = p.paint({ finish: timber.finish, color: blend(timber.color!, '#8a7a66', 0.25) }), top = h - 0.02, n = Math.max(2, Math.round((h - 0.15) / 0.225)), z0 = d / 2 - 0.02, z1 = -d * 0.06, half = (t: number): number => w / 2 - 0.014 - t * w * 0.09, zf = (t: number): number => z0 + (z1 - z0) * t;
    mirror((s) => { chunk(b, brush, (u, v, q) => [s * half(v) + (u - 0.5) * 0.022, v * top, zf(v) + (q - 0.5) * 0.085], 0.003, true); chunk(b, dark, (u, v, q) => [s * (half(1) - 0.026 + (1 - v) * w * 0.05) + (u - 0.5) * 0.02, v * (top - 0.05), -d / 2 + 0.02 + (z1 - 0.03 + d / 2 - 0.02) * v + (q - 0.5) * 0.04], 0.002, true); });
    for (let i = 1; i <= n; i++) { const t = i / (n + 0.55), y = t * top, z = zf(t), x = half(t) - 0.009; b.box(i < 3 ? p.paint({ ...timber, color: blend(timber.color!, '#e8d2ab', 0.06 * Math.min(5, polished)) }) : brush, [-x, y - 0.011, z - 0.05], [x, y + 0.011, z + 0.046], { bevel: 0.003 }); mirror((s) => { for (const e of [-0.02, 0.02]) b.place([s * (half(t) + 0.0112), y, z + e], s * 90, () => outward(b, [0, 0, 0], () => b.lathe(p.paint(STEEL), [0, 0, 0], [[0.0032, 0], [0, 0.0009]], 8))); }); }
    b.box(brush, [-half(1) - 0.018, top - 0.002, z1 - 0.075], [half(1) + 0.018, h, z1 + 0.06], { bevel: 0.0035 }); for (const y of [0.24, 0.62]) { const v = y, x = half(1) - 0.026 + (1 - v) * w * 0.05; b.box(dark, [-x, y * top - 0.018, -d / 2 + 0.012 + (z1 - 0.03 + d / 2 - 0.02) * v], [x, y * top + 0.018, -d / 2 + 0.028 + (z1 - 0.03 + d / 2 - 0.02) * v], { bevel: 0.002 }); }
    // A cord on either side keeps it from doing the splits.
    mirror((s) => rope(p, [[s * (half(0.3) - 0.02), top * 0.3, zf(0.3) - 0.03], [s * (half(0.3) - 0.03), top * 0.26, 0], [s * (half(1) - 0.03 + 0.7 * w * 0.05), top * 0.3, -d / 2 + 0.04 + (z1 - 0.03 + d / 2 - 0.02) * 0.3]], 0.003, '#cdbf9c', { plain: true }));
    for (let i = 0; i < 7; i++) rubbed(p, { finish: 'paint', color: pick(p, ['#e9e6dc', '#7a9a94', '#c9b27a', '#e9e6dc']) }, [jitter(p, w * 0.3), h + 0.0004, z1 + jitter(p, 0.05)], [between(p, 0.003, 0.012), 0, 0], [0, 0, -between(p, 0.003, 0.009)], {}); return;
  }
  const metal = look === 'aluminium', along = d >= w, long = pose === 'lying' ? Math.max(w, d) : pose === 'leaning' ? Math.hypot(h, d - 0.08) : h, wide = Math.min(0.56, pose === 'lying' ? Math.min(w, d) : w) / 2 - 0.024, weather = (color: string): string => blend(color, '#949086', Math.min(1, years / 11)), half = (y: number): number => wide * (metal || look === 'roof' ? 1 : look === 'orchard' ? 1 - 0.6 * y / long : 1 - 0.12 * y / long);
  const color = str(item.color, metal ? '#bcc0c1' : '#bf9a65'), rail = p.paint(metal ? { finish: 'aluminium', color } : wood(weather(color), 'pine')), rung = p.paint(metal ? { finish: 'aluminium', color: blend(color, '#ffffff', 0.15) } : wood(weather(blend(color, '#8a6238', 0.25)))), shine = p.paint(wood('#c99f64', 'cherry')), iron = p.paint({ finish: 'blackMetal', color: '#3a3733' }), n = Math.max(3, Math.round((long - 0.4) / 0.265)), at = (i: number): number => 0.24 + (long - 0.44) * i / (n - 1);
  const build = (): void => {
    for (const s of [-1, 1]) {
      if (metal) { b.box(rail, [s * wide - 0.0125, 0.02, -0.032], [s * wide + 0.0125, long, 0.032], { bevel: 0.003, upright: true }); b.box(p.paint({ finish: 'rubber', color: '#2b2c2e' }), [s * wide - 0.017, 0, -0.04], [s * wide + 0.017, 0.05, 0.04], { bevel: 0.005 }); b.box(p.paint({ finish: 'plastic', color: '#a6382c' }), [s * wide - 0.0145, long - 0.018, -0.034], [s * wide + 0.0145, long + 0.002, 0.034], { bevel: 0.003 }); continue; }
      // Half a pole each: flat within, round without.
      const outline = [[-0.013, -0.031], [0.004, -0.031], [0.013, -0.02], [0.0165, 0], [0.013, 0.02], [0.004, 0.031], [-0.013, 0.031]] as const, shape = outline.map(([x, z]) => [s * x, z] as const);
      b.sweep(rail, (s > 0 ? shape : [...shape].reverse()).map(([x, z]) => [x, z]), [[s * half(0), 0, 0], [s * half(long / 2), long / 2, 0], [s * half(long), long, 0]], { up: [0, 0, 1] });
      for (const y of [0.07, long - 0.07]) b.box(iron, [s * half(y) - 0.0172, y - 0.01, -0.033], [s * half(y) + 0.0172, y + 0.01, 0.033], { bevel: 0.0025, occlude: false });
    }
    for (let i = 0; i < n; i++) {
      const y = at(i), x = half(y), brush = i < polished && !metal ? shine : rung;
      if (metal) { b.box(brush, [-x + 0.01, y - 0.013, -0.015], [x - 0.01, y + 0.013, 0.015], { bevel: 0.005, occlude: false }); if (b.quality > 0.7) for (const z of [-0.007, 0, 0.007]) b.box(p.paint({ finish: 'aluminium', color: blend(color, '#5a5e60', 0.4) }), [-x + 0.02, y + 0.0128, z - 0.0011], [x - 0.02, y + 0.0137, z + 0.0011], LOOSE); continue; }
      sideways(b, [-x - 0.018, y, 0], () => b.lathe(brush, [0, 0, 0], [[0, 0], [0.0125, 0.0008], [0.0125, 0.03], [0.0158, x * 0.55], [0.0168, x + 0.018], [0.0158, x * 1.45 + 0.036], [0.0125, 2 * x + 0.006], [0.0125, 2 * x + 0.0352], [0, 2 * x + 0.036]], b.segments(10, 7)));
    }
    // Two thin rods of iron hold the rails together, each with a washer outside.
    if (!metal) for (const y of [at(0) - 0.035, at(n - 1) + 0.04]) { b.cylinder(iron, [-half(y) - 0.02, y, 0], [half(y) + 0.02, y, 0], 0.0032, { segments: 6 }); }
    if (look === 'roof') for (const s of [-1, 1]) b.tube(iron, [[s * wide, long - 0.14, 0.032], [s * wide, long + 0.01, 0.036], [s * wide, long + 0.045, 0.06], [s * wide, long + 0.03, 0.12], [s * wide, long - 0.03, 0.15]], 0.009, { segments: 8, smooth: 3 });
    if (item.jar === true) { const y = at(n - 1); b.place([wide * 0.3, y - 0.12, 0.036], 0, () => { b.lathe(p.paint({ finish: 'gloss', color: '#dfe8e6' }, 'glass'), [0, 0, 0], [[0, 0.002], [0.029, 0], [0.032, 0.004], [0.032, 0.07], [0.027, 0.079], [0.027, 0.088], [0.0285, 0.089]], 22); hoop(b, p.paint(STEEL), [0, 0.081, 0], 0.0282, 0.001, 1, 20); b.tube(p.paint(STEEL), [[-0.028, 0.081, 0], [-0.03, 0.115, -0.018], [0, 0.129, -0.036], [0.03, 0.115, -0.018], [0.028, 0.081, 0]], 0.001, { segments: 5, smooth: 3 }); for (let i = 0; i < 6; i++) b.cylinder(p.paint(wood(pick(p, ['#d8b46e', '#caa35e']))), [jitter(p, 0.014), 0.004, jitter(p, 0.014)], [jitter(p, 0.022), 0.104, jitter(p, 0.018)], 0.0011, { segments: 5 }); }); }
  };
  if (pose === 'lying') b.place([along ? 0 : -long / 2, 0.034, along ? long / 2 : 0], along ? 0 : -90, () => b.place([0, 0, 0], 0, build, { pitch: -90 })); else if (pose === 'upright') build(); else b.along([0, 0.012, d / 2 - 0.045], [0, h - 0.012, -d / 2 + 0.04], () => build());
}

/** A climbing harness on its peg: waist belt, two loops for the legs, rings of steel, and a tag with the date on which somebody last looked at every seam. `sock` hangs a baby's sock on it to dry. */
function harness(p: Piece): void {
  const { b, w, h, d, item } = p, z = -d / 2, red = str(item.color, '#b5534c'), web = p.paint({ finish: 'canvas', color: red }), pale = p.paint({ finish: 'canvas', color: blend(red, '#e6b7ae', 0.45) }), pad = p.paint(cloth('#34363a', 'canvas')), top = h - 0.04, zc = z + d * 0.5;
  outward(b, [0, top, z], () => b.lathe(p.paint(wood('#a87f52')), [0, 0, 0], [[0.02, 0], [0.02, 0.006], [0.009, 0.01], [0.009, d * 0.62], [0.0125, d * 0.68], [0.011, d * 0.76], [0, d * 0.78]], 14));
  const strap = (path: readonly Vec3[], wide: number, brush = web, closed = false, thick = 0.0028): void => b.sweep(brush, [[-wide / 2, -thick], [wide / 2, -thick], [wide / 2 + 0.0004, 0], [wide / 2, thick], [-wide / 2, thick], [-wide / 2 - 0.0004, 0]], path, { closed, up: [0, 0, 1], smooth: false });
  // The belt hangs by its middle and folds down on both sides, its padding inward.
  const ring = (cx: number, cy: number, rx: number, ry: number, tilt: number, n: number, dz = 0): Vec3[] => many(n, (i): Vec3 => { const a = i / n * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt), zc + dz + Math.sin(a) * 0.012]; });
  const flat = (path: readonly Vec3[], wide: number, brush: ReturnType<Piece['paint']>, thick: number): void => b.sweep(brush, [[-thick, -wide / 2], [thick, -wide / 2], [thick, wide / 2], [-thick, wide / 2]], path, { closed: true, up: [0, 0, 1] });
  const drop = (grow: number, dz: number): Vec3[] => many(b.segments(40, 20), (i): Vec3 => { const a = i / b.segments(40, 20) * TAU, v = (1 - Math.cos(a)) / 2, wide = (w * 0.36 + grow) * Math.sin(a) * (0.36 + 0.78 * v); return [wide, top + 0.004 + grow - v * (h * 0.35 + grow * 2), zc + dz + 0.012 * (v - 0.5) + 0.01 * Math.sin(a)]; }), belt = drop(0, 0); flat(belt, 0.052, pad, 0.005); flat(drop(0.007, 0.001), 0.026, web, 0.0016);
  mirror((s) => { const cy = top - h * 0.68, leg = ring(s * w * 0.2, cy, w * 0.135, h * 0.21, s * 0.2, b.segments(30, 14), 0.006 * s); flat(leg, 0.044, pad, 0.0045); flat(ring(s * w * 0.2, cy, w * 0.135 + 0.006, h * 0.21 + 0.006, s * 0.2, b.segments(30, 14), 0.006 * s + 0.001), 0.022, s > 0 ? pale : web, 0.0015); strap([[s * w * 0.1, top - h * 0.36, zc + 0.004], [s * w * 0.14, top - h * 0.43, zc + 0.01], [s * w * 0.18, cy + h * 0.19, zc + 0.006]], 0.018, web);
    // Loops for gear, stiff and bent outward, and a buckle on each side.
    b.tube(p.paint({ finish: 'plastic', color: '#2c2d30' }), [[s * w * 0.25, top - h * 0.31, zc + 0.024], [s * w * 0.29, top - h * 0.43, zc + 0.034], [s * w * 0.41, top - h * 0.4, zc + 0.03], [s * w * 0.375, top - h * 0.23, zc + 0.02]], 0.0032, { segments: 6, smooth: 4 }); b.place([s * w * 0.22, top - h * 0.345, zc + 0.027], s * 8, () => { const m = p.paint(STEEL); for (const [x0, y0, x1, y1] of [[-0.02, -0.017, 0.02, -0.012], [-0.02, 0.012, 0.02, 0.017], [-0.02, -0.017, -0.015, 0.017], [0.015, -0.017, 0.02, 0.017], [-0.002, -0.017, 0.002, 0.017]] as const) b.box(m, [x0, y0, 0], [x1, y1, 0.004], { bevel: 0.001, occlude: false }); }, { roll: s * 14 }); });
  // The loop in front that holds a life, sewn four times, and two rings.
  strap([[-0.01, top - h * 0.33, zc + 0.03], [-0.013, top - h * 0.42, zc + 0.037], [0, top - h * 0.5, zc + 0.036], [0.013, top - h * 0.42, zc + 0.037], [0.01, top - h * 0.33, zc + 0.03]], 0.016, p.paint({ finish: 'canvas', color: '#d9b23c' })); for (const s of [-1, 1]) hoop(b, p.paint(STEEL), [s * w * 0.07, top - h * 0.405, zc + 0.036], 0.02, 0.0034, 2, 24);
  tag(p, [w * 0.35, top - h * 0.38, zc + 0.036], texts(item.text, ['Seen\n4 Dec\n2026'])[0]!, 0.04, '#ece6d2');
  if (item.sock !== false) { const wool = p.paint({ finish: 'knit', color: str(item.sockColor, '#e2d6b8') }), stripe = p.paint({ finish: 'knit', color: '#6f9a8c' }), x = -w * 0.07, y = top - h * 0.45; b.place([x, y, zc + 0.041], -12, () => { const cut = (list: readonly Vec3[]): void => { b.tube(wool, list, 0.0125, { segments: 9, smooth: 3, taper: (t) => (t < 0.06 ? 0.94 : t > 0.9 ? 0.86 : 1) }); }; cut([[0, 0.026, -0.004], [0, 0, 0], [0.001, -0.034, 0.001], [0.012, -0.053, 0.001], [0.032, -0.058, 0]]); b.lathe(stripe, [0, 0.012, 0], [[0.0128, 0], [0.0136, 0.002], [0.0136, 0.0055], [0.0128, 0.008]], 12); }); }
}

/** A plumb line on a nail: a waxed thread, a brass bob that has come to rest a hand above the floor, a pencil line behind it and what was measured. */
function plumbLine(p: Piece): void {
  const { b, h, d, item } = p, z = -d / 2, out = z + d * 0.5, line = str(item.line, '#c6ab74'), r = Math.min(0.016, d * 0.3), low = r * 3.8; outward(b, [0, h - 0.012, z], () => b.lathe(p.paint(IRON), [0, 0, 0], [[0.0022, 0], [0.0022, d * 0.66], [0.005, d * 0.67], [0.005, d * 0.71], [0, d * 0.72]], 9));
  b.cylinder(p.paint(cloth(line)), [0, low, out], [0, h - 0.012, out], 0.0009, { segments: 5, bevel: 0, caps: false }); hoop(b, p.paint(cloth(line)), [0, h - 0.0125, out], 0.0036, 0.0009, 0, 12); cord(p, [[0.001, h - 0.018, out], [0.006, h - 0.05, out + 0.002], [0.012, h - 0.1, out]], 0.0009, cloth(line)); b.place([0, low, out], 0, () => bob(p, r));
  const pencil = p.paint(paper('#77736c')); b.box(pencil, [-0.0006, low * 0.2, z], [0.0006, h * 0.93, z + 0.0003], LOOSE); for (const y of texts(item.text, []).length ? many(texts(item.text, []).length, (i) => h * (0.78 - i * 0.16)) : [h * 0.74, h * 0.42]) b.box(pencil, [-0.014, y, z], [0.014, y + 0.0011, z + 0.0003], LOOSE);
  texts(item.text, []).forEach((said, i) => { const y = h * (0.78 - i * 0.16), ground = str(item.ground, p.palette.wall); front(b, words(p, 'pencil+left', said, [ground, '#4c4a47'], 3), [0.055, y + 0.004, z + 0.0004], 0.075, 0.025); });
}

const NAILED = ['whistle', 'punch', 'scissors', 'key', 'crank', 'napkin', 'oranges'] as const;
/** What always hangs in the same place: a brass whistle, a ticket punch, kitchen scissors with their outline behind them, a key on a block of wood, an iron crank on two pegs, a napkin with a peg, a net of numbered oranges. */
function onNail(p: Piece): void {
  const { b, w, h, d, item } = p, z = -d / 2, what = oneOf(p, 'what', NAILED), nail = (x: number, y: number, long = 0.03): void => { outward(b, [x, y, z], () => b.lathe(p.paint(IRON), [0, 0, 0], [[0.0021, 0], [0.0021, long * 0.94], [0.0048, long * 0.95], [0.0045, long], [0, long + 0.0006]], 9)); }, brass = p.paint(OLD_BRASS), top = h - 0.008;
  if (what === 'whistle') {
    nail(0, top); const y = h * 0.2, r = 0.0125; cord(p, [[-0.0015, top - 0.003, z + 0.02], [-w * 0.34, h * 0.66, z + 0.012], [-0.01, y + 0.045, z + 0.016], [0, y + 0.029, z + 0.016], [0.01, y + 0.045, z + 0.016], [w * 0.36, h * 0.64, z + 0.012], [0.0015, top - 0.003, z + 0.02]], 0.0019, cloth(str(item.color, '#2f4f7a')), 6); hoop(b, brass, [0, y + 0.024, z + 0.016], 0.0055, 0.0011, 0, 14);
    // A round belly with its pea, a square mouthpiece, a slot between them.
    b.place([0, y, z + 0.016], 0, () => { sideways2(p, 0.0085, r); chunk(b, brass, (u, v, q) => [-0.0075 + u * 0.015, r * 0.2 + v * (r * 0.8 - 0.0003) - q * 0, r * 0.2 + q * 0.034 - 0.0], 0.0012); b.box(p.paint({ finish: 'blackMetal' }), [-0.0055, r - 0.0002, r * 0.35], [0.0055, r + 0.0003, r * 0.75], LOOSE); b.ellipsoid(p.paint({ finish: 'cork' }), [0, r * 0.55, r * 0.55], [0.0034, 0.0034, 0.0034], { segments: 8 }); }, { pitch: 62 }); return;
  }
  if (what === 'punch') {
    nail(0, top); const y = h * 0.46; mirror((s) => chain(p, many(9, (i): Vec3 => { const t = i / 8; return [s * (0.003 + Math.sin(t * Math.PI) * w * 0.1), top - 0.003 - t * (top - y - 0.04), z + 0.018]; }), 0.0145, OLD_BRASS)); hoop(b, brass, [0, y + 0.04, z + 0.017], 0.0058, 0.0011, 2, 16);
    // Two handles that a spring keeps apart, a jaw with a die like a leaf of clover.
    b.place([0, y, z + 0.016], 0, () => { mirror((s) => b.tube(brass, [[s * 0.004, 0, 0], [s * 0.011, -0.025, 0], [s * 0.021, -0.055, 0], [s * 0.022, -0.085, 0], [s * 0.017, -0.104, 0]], 0.0052, { segments: 8, smooth: 3, taper: (t) => 0.9 + 0.35 * Math.sin(t * Math.PI) })); outward(b, [0, 0, -0.006], () => b.lathe(p.paint(STEEL), [0, 0, 0], [[0, 0], [0.0075, 0], [0.0075, 0.012], [0.005, 0.0135], [0, 0.0135]], 14)); mirror((s) => chunk(b, brass, (u, v, q) => [s * (0.0015 + u * (0.0105 - 0.003 * v)), v * 0.036, -0.0055 + q * 0.011], 0.0018)); b.box(p.paint(IRON), [-0.0013, 0.016, -0.004], [0.0013, 0.037, 0.004], LOOSE); b.tube(p.paint(STEEL), [[-0.008, -0.022, 0], [0, -0.034, 0.002], [0.008, -0.022, 0]], 0.0011, { segments: 5, smooth: 4 }); rubbed(p, { finish: 'brass', color: '#d8bd7a' }, [0.0225, -0.075, 0.0056], [0.0022, 0, 0], [0, 0.011, 0], { ground: '#a98a4f' }); }, { roll: 6 }); return;
  }
  if (what === 'scissors') {
    const y = h * 0.6, steel = p.paint({ finish: 'steel', color: '#b7bab9' }), black = p.paint({ finish: 'gloss', color: '#1c1c1e' }), eye = (s: number, grow: number): Vec3[] => many(16, (i): Vec3 => { const a = i / 16 * TAU; return [s * 0.021 + Math.cos(a) * (0.0155 + grow), y + 0.062 + Math.sin(a) * (0.026 + grow), 0]; });
    // The outline on the wall says what is missing when they are.
    const line = p.paint({ finish: 'paint', color: str(item.color, '#5f6668') }); if (item.outline !== false) { for (const s of [-1, 1]) b.tube(line, eye(s, 0.0085).map(([x, yy]): Vec3 => [x, yy, z + 0.0004]), 0.0011, { segments: 4, closed: true }); b.tube(line, [[-0.012, y + 0.03, z + 0.0004], [-0.015, y - 0.03, z + 0.0004], [0, h * 0.02, z + 0.0004], [0.015, y - 0.03, z + 0.0004], [0.012, y + 0.03, z + 0.0004]], 0.0011, { segments: 4 }); }
    nail(-0.021, y + 0.0865, 0.026); b.place([0, 0, z + 0.013], 0, () => { mirror((s) => { b.tube(black, eye(s, 0), 0.0038, { segments: 8, closed: true }); b.tube(black, [[s * 0.013, y + 0.038, 0], [s * 0.005, y + 0.018, 0], [-s * 0.003, y, 0]], 0.0042, { segments: 7, smooth: 2 }); b.place([0, 0, s * 0.0011], 0, () => chunk(b, steel, (u, v, q) => [-s * (0.0015 + (u - 0.5) * 0.0155 * (1 - v * 0.86)) + s * v * 0.0035, y + 0.006 - v * (y - h * 0.045), -0.0009 + q * 0.0018], 0.0005)); }); screw(p, [0, y - 0.003, 0.0022], 0.0052, STEEL); rubbed(p, { finish: 'steel', color: '#8d8f8e' }, [0.0365, y + 0.066, 0.0032], [0.0024, 0, 0], [0, 0.009, 0], { ground: '#1c1c1e' }); }); return;
  }
  if (what === 'key') {
    nail(0, top); const y = h * 0.52, iron = p.paint({ finish: 'blackMetal', color: '#4a4641' }), kx = -w * 0.3, timber = wood(str(item.wood, '#a2764a')), bw = w * 0.52, bh = h * 0.44; cord(p, [[0.001, top - 0.003, z + 0.02], [w * 0.12, h * 0.72, z + 0.014], [w * 0.2, h * 0.44, z + 0.018]], 0.0017, cloth('#b9a274'), 3); cord(p, [[-0.001, top - 0.003, z + 0.02], [kx * 0.7, h * 0.86, z + 0.016], [kx, y + 0.045, z + 0.014]], 0.0017, cloth('#b9a274'), 3);
    b.place([kx, y, z + 0.013], 0, () => { hoop(b, iron, [0, 0.026, 0], 0.0145, 0.0032, 2, 22); b.lathe(iron, [0, -0.06, 0], [[0.0035, 0], [0.0042, 0.003], [0.0042, 0.066], [0.0062, 0.068], [0.0062, 0.071], [0.004, 0.073]], 10); b.box(iron, [0.003, -0.056, -0.0018], [0.019, -0.036, 0.0018], { bevel: 0.0008, occlude: false }); b.box(iron, [0.019, -0.046, -0.0018], [0.0225, -0.036, 0.0018], { bevel: 0.0006, occlude: false }); b.box(p.paint(paper('#2a2826')), [0.008, -0.0475, -0.0019], [0.0155, -0.045, 0.0019], LOOSE); }, { roll: 3 });
    b.place([w * 0.2, h * 0.44, z + 0.03], 0, () => { b.box(p.paint(timber), [-bw / 2, -bh, -0.022], [bw / 2, 0, 0.022], { bevel: 0.006, upright: true }); const burnt = texts(item.text, ['14'])[0]!; letters(p, paper('#2a1a10'), burnt, [0, -bh * 0.5, 0.0221], bw * 0.42, { thick: 0.17 }); }, { roll: -4 }); return;
  }
  if (what === 'crank') {
    const iron = p.paint({ finish: 'blackMetal', color: '#3c3b3a' }), r = 0.009, y = h * 0.72, grip = str(item.color, '#9c6b3f'), elbow = ([cx, cy]: readonly [number, number], q: number, from: number): Vec3[] => many(6, (i): Vec3 => { const a = (from + (from === 90 ? -1 : 1) * i * 18) * Math.PI / 180; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q, z + 0.03]; }); mirror((s) => outward(b, [s * w * 0.26, y - 0.016, z], () => b.lathe(p.paint(wood('#a87f52')), [0, 0, 0], [[0.0095, 0], [0.0085, 0.05], [0.0115, 0.064], [0.009, 0.07], [0, 0.07]], 12)));
    b.tube(iron, [[-w * 0.48, y, z + 0.03], ...elbow([w * 0.29 - 0.03, y - 0.03], 0.03, 90), ...elbow([w * 0.29 + 0.026, h * 0.12 + 0.026], 0.026, 180), [w * 0.36, h * 0.12, z + 0.03]], r, { segments: 9 }); b.box(iron, [-w * 0.48 - 0.002, y - 0.012, z + 0.018], [-w * 0.48 + 0.026, y + 0.012, z + 0.042], { bevel: 0.0025, occlude: false });
    b.along([w * 0.33, h * 0.12, z + 0.035], [w * 0.49, h * 0.12, z + 0.036], (l) => { b.lathe(p.paint(wood(grip, 'cherry')), [0, 0, 0], [[0.012, 0], [0.016, l * 0.06], [0.0135, l * 0.3], [0.0155, l * 0.55], [0.0125, l * 0.8], [0.0165, l * 0.94], [0.011, l], [0, l]], 16); }); return;
  }
  if (what === 'napkin') {
    nail(0, top, 0.022); const linen = p.paint(cloth(str(item.color, '#efece2'), 'linen'), 'thin'), y0 = h * 0.86, f = (x: number, v: number): number => 0.005 * Math.sin(x * 70 + v * 2) * (0.3 + v) + 0.004 * Math.sin(x * 31 + 1) * v; b.grid(linen, 26, 12, (u, v) => { const t = 1 - v, wide = 0.12 + 0.88 * Math.pow(Math.min(1, t * 1.35), 0.7), x = (u - 0.5) * w * wide; return [x, y0 - t * h * 0.84 - 0.1 * h * Math.abs(u - 0.5) * t, z + 0.013 + f(x / wide, t)]; }); const peg = p.paint(wood('#cda56a', 'pine')); mirror((s) => chunk(b, peg, (u, v, q) => [-0.0045 + u * 0.009, y0 - 0.03 + v * 0.072, z + 0.014 + s * (0.0008 + q * 0.0065 + v * 0.0015)], 0.001)); hoop(b, p.paint(STEEL), [0, y0 + 0.008, z + 0.014], 0.0062, 0.0008, 0, 12); return;
  }
  nail(0, top); const n = Math.round(num(item.n, 7)), R = Math.min(0.036, w * 0.22), net = p.paint(cloth(str(item.color, '#c9402e'))); let k = 0; const place: Vec3[] = []; for (let y = R * 1.05; k < n; y += R * 1.5) for (let i = 0; i < 2 && k < n; i++, k++) place.push([(i ? 1 : -1) * R * 0.92 * (n - k === 1 && i === 0 ? 0.1 : 1) + jitter(p, 0.003), y + i * R * 0.45, z + R + 0.004 + (k % 3) * R * 0.32]);
    place.forEach(([x, y, zz], i) => { const squashed = i === 3 ? 0.88 : 1; b.ellipsoid(p.paint({ finish: 'leather', color: varied(p, '#d9822b', 0.08) }), [x, y, zz], [R, R * squashed, R], { segments: 14 }); letters(p, paper('#1f2a4a'), String(i + 1), [x, y + R * 0.05, zz + R * 1.004], R * 0.5, { thick: 0.13 }); });
    const wide = R * 2.02, deep = R * 1.6; for (const lean of [-1, 1]) for (let i = 0; i < 9; i++) b.tube(net, many(9, (j): Vec3 => { const t = j / 8, a = i / 9 * TAU + lean * t * 1.9, close = t > 0.72 ? Math.max(0.03, 1 - (t - 0.72) / 0.2) : t < 0.1 ? 0.35 + t * 6.5 : 1, y = 0.002 + t * (top - 0.004); return [Math.cos(a) * wide * Math.min(1, close), y, z + 0.02 + (deep - 0.018) * Math.min(1, close * 1.4) + Math.sin(a) * deep * Math.min(1, close)]; }), 0.0008, { segments: 4 });
}
/** The round belly of a whistle around the X axis. */
function sideways2(p: Piece, half: number, r: number): void { p.b.place([-half, 0, 0], 0, () => p.b.lathe(p.paint(OLD_BRASS), [0, 0, 0], [[0, 0], [r * 0.94, 0], [r, 0.0008], [r, half * 2 - 0.0008], [r * 0.94, half * 2], [0, half * 2]], 22), { roll: -90 }); }

export const kinds: Record<string, (p: Piece) => void> = { 'rope-coils': ropeCoils, 'rope-heap': ropeHeap, ladder, 'climbing-harness': harness, 'plumb-line': plumbLine, 'on-nail': onNail };
export { clip, tag };
