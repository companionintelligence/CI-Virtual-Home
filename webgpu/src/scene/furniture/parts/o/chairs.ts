import { curve, length, subtract, unit, type Surface, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { clamp, ease, made, spread } from '../a/shape';
import { cord, reverse } from '../a/upholstery';
import { bend } from '../b/shapes';
import { ALLOY, BLACK, BRASS, CHROME, IRON, LOOSE, RUBBER, TAU, bar, board, front, pad, painted, post, starBase, timber, vary } from './common';

/** A swivel chair for desks: five-star base, waterfall seat, a curved mesh back in its frame on a spine, and padded arms. */
function taskChair(p: Piece): void {
  const { b, item, h, random } = p, cloth: Surface = { finish: 'wool', color: item.color ?? p.palette.fabric.color ?? '#5b6166' }, pale = typeof item.color === 'string' && Number.parseInt(item.color.slice(1, 3), 16) > 0xd8, shell: Surface = pale ? { finish: 'plastic', color: '#e6e5e0' } : BLACK, hard = p.paint(shell), seat = 0.46, top = h;
  starBase(p, 0.265, seat - 0.05, pale ? ALLOY : IRON);
  const turn = vary(random, 0, 8);
  b.place([0, 0, 0], turn, () => {
    const dish = (q: Vec3, x: number, y: number, z: number): Vec3 => [q[0], q[1] - (y > 0 ? 0.012 * (1 - x * x) * (1 - z * z) : 0) - (z > 0.4 ? 0.05 * Math.pow((z - 0.4) / 0.6, 2) : 0), q[2]];
    b.box(hard, [-0.2, seat - 0.055, -0.19], [0.2, seat - 0.018, 0.15], { bevel: 0.014, bake: false });
    pad(b, p.paint(cloth), [0, seat, 0.012], [0.49, 0.066, 0.475], { corner: 4.5, edge: 2.6, bend: dish });
    // The back curves around the sitter and leans away above the lumbar.
    const low = seat + 0.075, tall = top - low, half = 0.225, curve = (u: number, v: number): Vec3 => { const x = (u - 0.5) * 2, lean = 0.05 * v + 0.075 * v * v - 0.03 * Math.sin(Math.PI * Math.min(1, v * 1.7)); return [x * half * (1 - 0.13 * v * v), low + v * tall, -0.2 - lean + 0.045 * x * x]; };
    const rim: Vec3[] = [];
    for (const [u, v] of [[0.1, 0], [0.9, 0], [1, 0.12], [1, 0.5], [1, 0.88], [0.88, 1], [0.12, 1], [0, 0.88], [0, 0.5], [0, 0.12]] as const) rim.push(curve(u, v));
    b.tube(hard, rim, 0.0115, { segments: 6, closed: true, smooth: 3 });
    // One piece of mesh stretched into the rim.
    const weave = p.paint({ finish: 'knit', color: pale ? '#d4d3cd' : '#43484c' }, 'thin');
    b.grid(weave, 8, 14, (u, v) => { const y = 0.008 + v * 0.984, cut = 0.008 + 0.1 * Math.pow(Math.max(0, 1 - Math.min(y, 1 - y) / 0.12), 1.4); return curve(cut + u * (1 - 2 * cut), y); });
    pad(b, p.paint(cloth), [0, low + tall * 0.26, -0.185], [0.33, 0.1, 0.03], { corner: 5, columns: 8, rows: 10, bend: (q) => [q[0], q[1], q[2] + 0.04 * Math.pow(q[0] / 0.225, 2)] });
    b.tube(hard, [[0, seat - 0.05, -0.1], [0, seat - 0.045, -0.225], [0, low + 0.03, -0.262], [0, low + tall * 0.34, -0.246], [0, low + tall * 0.5, -0.262]], 0.02, { segments: 7, smooth: 3, taper: (t) => 1 - 0.3 * t });
    for (const s of [-1, 1]) {
      b.tube(hard, [[s * 0.17, seat - 0.055, -0.02], [s * 0.262, seat - 0.045, -0.02], [s * 0.275, seat + 0.05, -0.015], [s * 0.268, seat + 0.185, 0.0]], 0.0145, { segments: 6, smooth: 3 });
      pad(b, p.paint(BLACK), [s * 0.268, seat + 0.196, 0.03], [0.075, 0.028, 0.25], { corner: 3, columns: 12, rows: 6 });
    }
  });
  b.occluder([-0.22, seat - 0.05, -0.2], [0.22, seat + 0.02, 0.22]);
}

/** A racing-style chair: bucket seat and winged back in two colors, neck and lumbar cushions on straps. */
function gamingChair(p: Piece): void {
  const { b, h, item } = p, main: Surface = { finish: 'leather', color: '#232527' }, side: Surface = { finish: 'leather', color: item.color ?? '#a8433a' }, dark = p.paint(main), tone = p.paint(side), seat = 0.48, low = seat + 0.05, tall = h - low;
  starBase(p, 0.32, seat - 0.06, IRON);
  pad(b, dark, [0, seat, 0.03], [0.36, 0.1, 0.5], { corner: 5, bend: (q, _x, _y, z) => [q[0], q[1] - (z > 0.4 ? 0.04 * Math.pow((z - 0.4) / 0.6, 2) : 0), q[2]] });
  for (const s of [-1, 1]) pad(b, tone, [s * 0.215, seat + 0.015, 0.02], [0.12, 0.13, 0.5], { corner: 3.4, bend: (q, _x, _y, z) => [q[0], q[1] - (z > 0.2 ? 0.05 * Math.pow((z - 0.2) / 0.8, 2) : 0), q[2]] });
  const lean = (y: number): number => -0.19 - (y - low) * 0.17;
  // Half the width of the back from its foot to its crown: hips, a narrow waist, shoulders with wings, a head.
  const outline = [[0, 0.2], [0.05, 0.228], [0.16, 0.232], [0.34, 0.212], [0.52, 0.24], [0.64, 0.262], [0.73, 0.25], [0.82, 0.185], [0.9, 0.158], [0.96, 0.14], [1, 0.1]] as const;
  const half = (k: number): number => { const i = Math.max(1, outline.findIndex(([at]) => at >= k)), [k0, w0] = outline[i - 1]!, [k1, w1] = outline[i]!, t = (k - k0) / (k1 - k0), s = t * t * (3 - 2 * t); return w0 + (w1 - w0) * s; };
  b.grid(tone, 20, 22, (u, v) => {
    const a = u * TAU, k = Math.min(1, Math.max(0, (v - 0.04) / 0.92)), closing = v < 0.04 ? v / 0.04 : v > 0.96 ? (1 - v) / 0.04 : 1, shut = Math.sqrt(closing), y = low + tall * k, x = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.6), z = -Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.75);
    // The wings reach forward around the ribs and the shoulders.
    const wing = z > -0.2 ? 0.05 * Math.max(0, Math.abs(x) - 0.45) / 0.55 * (0.4 + 0.6 * Math.sin(Math.PI * Math.min(1, k * 1.2))) : 0;
    return [x * half(k) * shut, y, lean(y) + z * 0.045 * shut + wing * shut];
  }, { closed: true });
  b.grid(dark, 8, 14, (u, v) => { const x = (u - 0.5) * 2, k = 0.03 + v * 0.7, y = low + tall * k, wide = half(k) * 0.62; return [x * wide, y, lean(y) + 0.043 + 0.02 * (1 - x * x) * (1 - Math.pow(v * 2 - 1, 10)) + 0.012 * x * x]; });
  for (const s of [-1, 1]) {
    pad(b, p.paint(BLACK), [s * 0.085, low + tall * 0.79, lean(low + tall * 0.79) + 0.048], [0.085, 0.05, 0.022], { corner: 3, columns: 10, rows: 5 });
    b.tube(p.paint(IRON), [[s * 0.2, seat - 0.05, 0], [s * 0.315, seat - 0.05, 0], [s * 0.32, seat + 0.02, 0], [s * 0.318, seat + 0.2, 0.01]], 0.017, { segments: 7, smooth: 2 });
    pad(b, p.paint(BLACK), [s * 0.315, seat + 0.212, 0.03], [0.095, 0.034, 0.27], { corner: 3.4, columns: 14, rows: 4 });
    b.box(p.paint(IRON), [s * 0.23 - 0.02, seat - 0.05, -0.23], [s * 0.23 + 0.02, seat + 0.1, -0.17], { ...LOOSE, bevel: 0.006 });
  }
  const neck = low + tall * 0.86, small = low + tall * 0.2;
  pad(b, dark, [0, neck, lean(neck) + 0.085], [0.27, 0.15, 0.07], { corner: 3, columns: 16 }); pad(b, dark, [0, small, lean(small) + 0.1], [0.32, 0.18, 0.08], { corner: 3, columns: 16 });
  for (const s of [-1, 1]) b.tube(p.paint(RUBBER), [[s * 0.085, neck + 0.05, lean(neck) + 0.06], [s * 0.07, h + 0.004, lean(h) + 0.03], [s * 0.066, h + 0.002, lean(h) - 0.03], [s * 0.066, h - 0.06, lean(h) - 0.05]], 0.006, { segments: 5, smooth: 2 });
  b.occluder([-0.27, seat - 0.05, -0.2], [0.27, seat + 0.05, 0.27]); b.occluder([-0.24, low, -0.32], [0.24, h, -0.18]);
}

/** Where the rows of the shell's cloth lie, as shares of the way from its front edge to its top: close at the rim and in the bend. */
const ROWS = [0, 0.012, 0.035, 0.08, 0.15, 0.23, 0.31, 0.37, 0.415, 0.44, 0.465, 0.51, 0.57, 0.65, 0.74, 0.83, 0.91, 0.962, 0.988, 1];
/** A meeting chair: a padded shell that runs from the front edge of the seat up the back, piped along its rim, on a steel sled. */
const conferenceChair = made((k, p) => {
  const { h, item } = p, cloth = k.paint({ finish: 'wool', color: item.color ?? p.palette.fabric.color ?? '#7b8086' }), metal = k.paint(item.frame === 'chrome' ? CHROME : IRON), seat = 0.45;
  // Each side is one tube, bent from under the seat down to the floor and back up.
  for (const s of [-1, 1]) { const x = s * 0.225, front = seat - 0.025, back = seat - 0.009; p.b.tube(metal, bend([[0, front, 0.15], [x, front, 0.15], [x, 0.0095, 0.215], [x, 0.0095, -0.225], [x, back, -0.145], [0, back, -0.145]], 0.05, 4), 0.0095, { segments: k.b.quality < 0.75 ? 7 : 9, caps: false }); }
  // The middle line falls over the front edge, dips under the sitter, bends up and leans back with a hollow for the shoulders.
  const spine = curve(([[seat - 0.034, 0.243], [seat - 0.01, 0.237], [seat, 0.205], [seat - 0.006, 0.11], [seat - 0.012, 0], [seat - 0.006, -0.09], [seat + 0.024, -0.15], [seat + 0.075, -0.18], [seat + 0.17, -0.192], [seat + 0.28, -0.214], [h - 0.012, -0.252]] as const).map(([y, z]): Vec3 => [0, y, z]), 5), run = [0];
  spine.forEach((q, i) => { if (i > 0) run.push(run[i - 1]! + length(subtract(q, spine[i - 1]!))); });
  const total = run[run.length - 1]!, on = (g: number): Vec3 => { let i = 0; while (i < spine.length - 2 && run[i + 1]! < g) i++; const a = spine[i]!, e = spine[i + 1]!, m = (g - run[i]!) / (run[i + 1]! - run[i]!); return [0, a[1] + (e[1] - a[1]) * m, a[2] + (e[2] - a[2]) * m]; };
  /** How far a round corner of radius `r` has set in at a column. */
  const corner = (c: number, r: number): number => { const t = Math.max(0, (Math.abs(c) - 1 + r / 0.225) / (r / 0.225)); return r * (1 - Math.sqrt(Math.max(0, 1 - t * t))); }, bent = 0.44 * total;
  /** A point of the cloth: `c` across from -1 to 1, `t` along from 0 to 1, `side` 1 toward the sitter and -1 away. */
  const skin = (c: number, t: number, side: 1 | -1 | 0): Vec3 => {
    const j = Math.min(ROWS.length - 2, Math.floor(t * (ROWS.length - 1))), v = ROWS[j]! + (ROWS[j + 1]! - ROWS[j]!) * (t * (ROWS.length - 1) - j), low = corner(c, 0.055), high = total - corner(c, 0.075), g = low + (high - low) * v, q = g / total;
    const half = 0.232 - 0.02 * ease(0.2, 0.46, q) + 0.012 * ease(0.5, 0.72, q) - 0.016 * ease(0.78, 1, q), rim = Math.min((1 - Math.abs(c)) * half, g - low, high - g), full = Math.sqrt(1 - Math.pow(1 - clamp(rim / 0.024), 2));
    const at = on(g), [, ty, tz] = unit(subtract(on(Math.min(total, g + 0.03)), on(Math.max(0, g - 0.03)))), sewn = Math.exp(-(Math.pow((g - bent) / 0.009, 2))), hug = (0.008 + 0.034 * ease(0.46, 0.72, q)) * Math.pow(Math.abs(c), 2.4);
    const out = hug + (side > 0 ? 0.021 * full - 0.008 * sewn * full + 0.004 * Math.cos(c * 1.4) * full : side < 0 ? -0.013 * full : 0);
    return [c * half, at[1] - tz * out, at[2] + ty * out];
  };
  const across = (u: number): number => Math.sin((u - 0.5) * Math.PI), rows = ROWS.length - 1, columns = k.b.quality < 0.75 ? 10 : 14;
  k.sheet(cloth, columns, rows, (u, v) => skin(across(u), v, 1), { dim: (q) => 1 - 0.45 * Math.exp(-(Math.pow((q[1] - on(bent)[1] - 0.012) / 0.012, 2))) * ease(-0.12, -0.15, q[2]) });
  reverse(k, cloth, columns, rows, (u, v) => skin(across(1 - u), v, -1), () => 0.92);
  if (k.b.quality < 0.75) { k.block([-0.2, seat - 0.05, -0.12], [0.2, seat - 0.016, 0.2], true); return; }
  const m = k.b.segments(16, 7), rim = [...spread(m + 1, 0, 1).map((v) => skin(1, v, 0)), ...spread(k.b.segments(10, 5) + 1, 0.5, -0.5).slice(1).map((u) => skin(across(u + 0.5), 1, 0)), ...spread(m + 1, 1, 0).slice(1).map((v) => skin(-1, v, 0)), ...spread(k.b.segments(10, 5) + 1, -0.5, 0.5).slice(1, -1).map((u) => skin(across(u + 0.5), 0, 0))];
  cord(k, cloth, rim, 0.0045, true, 4);
  k.block([-0.2, seat - 0.05, -0.12], [0.2, seat - 0.016, 0.2], true); k.block([-0.19, seat + 0.08, -0.186], [0.19, seat + 0.2, -0.182]); k.block([-0.19, seat + 0.22, -0.212], [0.19, h - 0.05, -0.208]);
});

/** Velvet cinema seats side by side on shared arms, their seats tipped up or let down. */
function cinemaSeats(p: Piece): void {
  const { b, w, h, d, item, random } = p, velvet = p.paint({ finish: 'velvet', color: item.color ?? '#8c2430' }), wood = p.paint({ finish: 'walnut', color: '#4d3022' }), metal = p.paint(IRON), n = Math.max(1, Math.round((w - 0.08) / 0.56)), pitch = (w - 0.08) / n;
  for (let i = 0; i <= n; i++) {
    const x = -w / 2 + 0.04 + i * pitch;
    b.box(metal, [x - 0.022, 0.012, -0.12], [x + 0.022, 0.5, 0.1], { bevel: 0.004 }); board(b, metal, [x, 0.02], 0.09, 0.46, 0.02, 0, 0.014, { bake: false, corners: 2 });
    b.box(velvet, [x - 0.028, 0.3, -0.2], [x + 0.028, 0.585, 0.2], { bevel: 0.01, bake: false }); board(b, wood, [x, 0.03], 0.062, 0.42, 0.028, 0.585, 0.615, { ease: 0.008, corners: 4, bake: false });
    b.lathe(p.paint(BRASS), [x, 0.616, 0.17], [[0.011, 0], [0.011, 0.002], [0, 0.003]], 10);
  }
  for (let i = 0; i < n; i++) b.place([-w / 2 + 0.04 + (i + 0.5) * pitch, 0, 0], 0, () => {
    const wide = pitch - 0.075, down = random() < 0.4;
    // A pleated back leaning away, its head rounded.
    b.grid(velvet, 20, 12, (u, v) => { const x = (u - 0.5) * 2, y = 0.36 + v * (h - 0.36), crown = Math.max(0, Math.abs(x) - 0.6) / 0.4, top = y - (v > 0.7 ? 0.07 * crown * crown * (v - 0.7) / 0.3 : 0), rib = 0.007 * Math.abs(Math.cos(x * Math.PI * 3)) * Math.sin(Math.PI * Math.min(1, v * 1.1)); return [x * wide / 2, top, -0.13 - (y - 0.36) * 0.24 + 0.045 * (1 - Math.pow(x, 8)) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + v * 0.94)), 0.4) + rib]; });
    b.grid(p.paint({ finish: 'walnut', color: '#4d3022' }), 8, 6, (u, v) => { const x = (0.5 - u) * 2, y = 0.34 + v * (h - 0.37); return [x * wide / 2, y - (v > 0.7 ? 0.07 * Math.pow(Math.max(0, Math.abs(x) - 0.6), 2) / 0.16 * (v - 0.7) / 0.3 : 0), -0.15 - (y - 0.36) * 0.24 - 0.012 * (1 - x * x)]; });
    b.place([0, 0.42, -0.1], 0, () => pad(b, velvet, [0, 0.03, 0.21], [wide, 0.12, 0.43], { corner: 5, edge: 2.8, bend: (q, x, y, z) => [q[0], q[1] + (y > 0 ? 0.018 * (1 - x * x) * (1 - z * z) : 0), q[2]] }), { pitch: down ? 3 : -76 });
  });
  b.collider([-w / 2, 0, -d / 2], [w / 2, h, d / 2 - 0.12]); b.occluder([-w / 2, 0.3, -0.22], [w / 2, h - 0.1, -0.1]); b.occluder([-w / 2, 0.28, -0.1], [w / 2, 0.45, 0.1]);
}

/** A round workshop stool: turned seat on four braced steel legs. */
function workStool(p: Piece): void {
  const { b, h, w } = p, metal = p.paint(p.item.frame === 'color' ? painted(p.palette.accent) : IRON), r = w / 2;
  b.lathe(p.paint(timber(p, { finish: 'oak', color: '#b48a5a' })), [0, h - 0.035, 0], [[0, 0], [r - 0.03, 0], [r - 0.012, 0.008], [r - 0.008, 0.022], [r - 0.016, 0.034], [r * 0.6, 0.031], [0, 0.026]], 24);
  for (let i = 0; i < 4; i++) { const a = TAU * (i + 0.5) / 4, x = Math.cos(a), z = Math.sin(a); b.tube(metal, [[x * r * 0.55, h - 0.034, z * r * 0.55], [x * r * 1.02, 0.008, z * r * 1.02]], 0.0095, { segments: 7 }); b.cylinder(p.paint(RUBBER), [x * r * 1.02, 0, z * r * 1.02], [x * r * 1.01, 0.02, z * r * 1.01], 0.012, { segments: 8 }); }
  const ring = r * 0.86; b.tube(metal, Array.from({ length: 16 }, (_, i): Vec3 => [Math.cos(TAU * i / 16) * ring, 0.22, Math.sin(TAU * i / 16) * ring]), 0.0075, { segments: 6, closed: true });
  b.occluder([-r * 0.7, h - 0.035, -r * 0.7], [r * 0.7, h, r * 0.7]);
}

/** A felt-lined booth for one: glazed door, a shelf, a perch and its own light. Stand it with its back to a wall. */
function phoneBooth(p: Piece): void {
  const { b, w, h, d, item } = p, shell = p.paint(item.color ? painted(item.color) : { finish: 'paintedWood', color: '#3c4a4c' }), felt = p.paint({ finish: 'wool', color: '#9a9c98' }), wood = p.paint({ finish: 'oak', color: '#b98f62' }), metal = p.paint(IRON), t = 0.07, z = d / 2;
  b.box(p.paint(IRON), [-w / 2 + 0.03, 0, -z + 0.03], [w / 2 - 0.03, 0.05, z - 0.03], { skip: ['T', 'B'] });
  b.box(wood, [-w / 2, 0.05, -z], [w / 2, 0.11, z], { bevel: 0.004 }); b.box(shell, [-w / 2, h - 0.12, -z], [w / 2, h, z], { bevel: 0.008 });
  for (const s of [-1, 1]) { b.box(shell, [s > 0 ? w / 2 - t : -w / 2, 0.11, -z], [s > 0 ? w / 2 : -w / 2 + t, h - 0.12, z], { bevel: 0.008 }); b.quad(felt, s > 0 ? [w / 2 - t - 0.002, 0.11, -z + t] : [-w / 2 + t + 0.002, 0.11, z - 0.05], [0, 0, s * (d - t - 0.05)], [0, h - 0.23, 0]); }
  b.box(shell, [-w / 2 + t, 0.11, -z], [w / 2 - t, h - 0.12, -z + t], { skip: ['E', 'W', 'S'] }); b.quad(felt, [-w / 2 + t, 0.11, -z + t], [w - 2 * t, 0, 0], [0, h - 0.23, 0]);
  b.quad(p.paint({ finish: 'carpet', color: '#4d5254' }), [-w / 2 + t, 0.112, z - 0.05], [w - 2 * t, 0, 0], [0, 0, -(d - t - 0.05)]); b.quad(felt, [-w / 2 + t, h - 0.122, -z + t], [w - 2 * t, 0, 0], [0, 0, d - t - 0.05]);
  // The door: a black frame round one pane, with a long pull.
  const a = -w / 2 + t + 0.004, c = w / 2 - t - 0.004, top = h - 0.126, f = 0.04;
  for (const [x0, x1, y0, y1] of [[a, a + f, 0.116, top], [c - f, c, 0.116, top], [a + f, c - f, 0.116, 0.116 + f], [a + f, c - f, top - f, top]] as const) b.box(metal, [x0, y0, z - 0.045], [x1, y1, z - 0.005], { ...LOOSE, bevel: 0.003 });
  for (const s of [1, -1]) b.quad(p.paint({ finish: 'gloss', color: '#dfe6e4' }, 'glass'), [s > 0 ? a + f : c - f, 0.116 + f, z - 0.025 + s * 0.003], [s * (c - a - 2 * f), 0, 0], [0, top - 0.116 - 2 * f, 0], { bake: false });
  bar(b, wood, [c - f / 2, 0.85, z + 0.028], [c - f / 2, 1.25, z + 0.028], 0.022); for (const y of [0.88, 1.22]) b.cylinder(metal, [c - f / 2, y, z - 0.006], [c - f / 2, y, z + 0.02], 0.006, { segments: 6 });
  board(b, wood, [0, -z + t + 0.16], w - 2 * t, 0.32, 0.01, 1.0, 1.028, { corners: 2 });
  b.lathe(p.paint(BLACK), [0, 0.11, 0.08], [[0.15, 0], [0.15, 0.008], [0.03, 0.02], [0.022, 0.03], [0.022, 0.62]], 16); pad(b, p.paint({ finish: 'wool', color: p.palette.accent }), [0, 0.755, 0.08], [0.33, 0.07, 0.33], { corner: 2, columns: 18, rows: 6 });
  board(b, p.paint({ finish: 'gloss', color: '#fff3dc' }, 'lens'), [0, 0], 0.26, 0.26, 0.13, h - 0.134, h - 0.124, { corners: 5, bake: false }); p.lamp([0, h - 0.3, 0], 420);
}

/** Steel lockers or lidded pigeonholes for coats and bags. */
function lockers(p: Piece): void {
  const { b, w, h, d, item } = p, shell = p.paint(p.own('paint', '#8f9a98')), wood = p.paint({ finish: 'oak', color: '#b98f62' }), n = Math.max(1, Math.round(w / 0.4)), rows = typeof item.rows === 'number' ? item.rows : 2, step = w / n;
  b.box(p.paint(IRON), [-w / 2 + 0.02, 0, -d / 2 + 0.02], [w / 2 - 0.02, 0.08, d / 2 - 0.04], { skip: ['T', 'B'] });
  b.box(shell, [-w / 2, 0.08, -d / 2], [w / 2, h - 0.03, d / 2 - 0.018], { bevel: 0.003 }); b.box(wood, [-w / 2 - 0.006, h - 0.03, -d / 2], [w / 2 + 0.006, h, d / 2 + 0.006], { bevel: 0.004 });
  for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) {
    const x = -w / 2 + i * step, y = 0.085 + r * (h - 0.12) / rows, high = (h - 0.12) / rows;
    front(p, shell, x, y, x + step, y + high, d / 2 - 0.018, null, IRON, { out: 0.016 });
    for (let k = 0; k < 4; k++) b.box(p.paint(BLACK), [x + step * 0.3, y + high - 0.07 - k * 0.014, d / 2 - 0.004], [x + step * 0.7, y + high - 0.066 - k * 0.014, d / 2 + 0.0005], { ...LOOSE, skip: ['N', 'B', 'E', 'W'] });
    b.place([x + step - 0.045, y + high * 0.55, d / 2 - 0.002], 0, () => b.lathe(p.paint(ALLOY), [0, 0, 0], [[0.014, 0], [0.014, 0.008], [0.009, 0.012], [0, 0.012]], 12), { pitch: 90 });
  }
}

/** A frame that seats post feet for benches; used by the long bench beside work tables. */
function workBenchSeat(p: Piece): void {
  const { b, w, h, d } = p, wood = p.paint(timber(p, { finish: 'oak', color: '#b48a5a' })), metal = p.paint(IRON);
  board(b, wood, [0, 0], w, d, 0.02, h - 0.035, h, { ease: 0.005, corners: 3 });
  for (const e of [-1, 1]) { const x = e * (w / 2 - 0.16); for (const f of [-1, 1]) post(b, metal, [x + e * 0.02, 0, f * (d / 2 - 0.02)], [x, h - 0.04, f * (d / 2 - 0.05)], 0.028); b.box(metal, [x - 0.016, h - 0.042, -d / 2 + 0.03], [x + 0.016, h - 0.035, d / 2 - 0.03], LOOSE); }
}

export const chairs: PieceSet = {
  'task-chair': { size: [0.53, 0.98, 0.55], build: taskChair },
  'gaming-chair': { size: [0.7, 1.22, 0.64], build: gamingChair },
  'conference-chair': { size: [0.5, 0.82, 0.54], build: conferenceChair },
  'cinema-seats': { size: [1.2, 0.98, 0.72], solid: () => [], build: cinemaSeats },
  'work-stool': { size: [0.36, 0.62, 0.36], build: workStool },
  'work-bench-seat': { size: [1.6, 0.45, 0.34], build: workBenchSeat },
  'phone-booth': { size: [1.0, 2.25, 0.95], build: phoneBooth },
  lockers: { size: [1.2, 1.5, 0.46], build: lockers },
};
