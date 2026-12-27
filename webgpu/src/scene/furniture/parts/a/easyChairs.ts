import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { PieceSet } from '../../kit';
import { bend } from '../b/shapes';
import { squareLeg, timber } from './joinery';
import { clamp, ease, level, made, oval, roundRect, spread, type Shop } from './shape';
import { around, cloth, cord, corners, cushion, extent, foot, pad, propped, reverse, scatter, tanned, wrap, type Post } from './upholstery';

/** 1 at the front of the arms, 0 at the middle of the back. */
const forward = (share: number): number => Math.abs(share - 0.5) * 2;

/** A sheet with thickness: molded plywood or plastic. `at` gives its face; it is `t` thick behind it. Of a face that a cushion covers only `shown` is made, as a share of its width along each edge. */
export function shell(k: Shop, brush: Brush, columns: number, rows: number, at: (u: number, v: number) => Vec3, t: number, back: Brush = brush, shown = 1): void {
  const nu = k.b.segments(columns, 4), nv = k.b.segments(rows, 4), e = 0.004, behind = (u: number, v: number): Vec3 => {
    const p = at(u, v), a = at(clamp(u + e), v), b = at(clamp(u - e), v), c = at(u, clamp(v + e)), d = at(u, clamp(v - e)), x = [a[0] - b[0], a[1] - b[1], a[2] - b[2]] as const, y = [c[0] - d[0], c[1] - d[1], c[2] - d[2]] as const;
    const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]] as const, l = Math.hypot(...n) || 1;
    return [p[0] - n[0] / l * t, p[1] - n[1] / l * t, p[2] - n[2] / l * t];
  };
  const rim: Vec2[] = [...spread(nu + 1, 0, 1).slice(0, -1).map((u): Vec2 => [u, 0]), ...spread(nv + 1, 0, 1).slice(0, -1).map((v): Vec2 => [1, v]), ...spread(nu + 1, 1, 0).slice(0, -1).map((u): Vec2 => [u, 1]), ...spread(nv + 1, 1, 0).slice(0, -1).map((v): Vec2 => [0, v])];
  k.loft(brush, [rim.map(([u, v]) => behind(u, v)), rim.map(([u, v]) => at(u, v))]);
  if (shown === 1) { k.sheet(brush, columns, rows, at); k.sheet(back, columns, rows, (u, v) => behind(1 - u, v)); return; }
  const [w, h] = extent(at), band = [...rim, ...rim.map(([u, v]): Vec2 => [0.5 + (u - 0.5) * (1 - 2 * shown), 0.5 + (v - 0.5) * (1 - 2 * shown)])], n = rim.length;
  k.mesh(brush, band.map(([u, v]) => at(u, v)), band.map(([u, v]) => [u * w, v * h]), band.map((_, i) => i), rim.flatMap((_, i) => { const j = (i + 1) % n; return [i, j, j + n, i, j + n, i + n]; })); reverse(k, back, columns, rows, (u, v) => behind(1 - u, v));
}

const club = made((k, p) => {
  const { w, d, h, palette, random } = p, leather = tanned(p.item.color) || (!p.item.color && ['industrial', 'craftsman'].includes(palette.style)), body = k.paint(cloth(p, leather ? 'leather' : 'velvet')), t = 0.115, low = 0.12, inner = w - 2 * t - 0.05, back = -d / 2 + t + 0.05, front = d / 2 - 0.03, seatH = 0.44;
  const posts = around(inner, front - back, back, 0.17, (s) => 0.63 + (h - 0.65) * (1 - ease(0.28, 0.72, forward(s))), k.b.quality < 0.75 ? { side: 4, back: 4 } : { side: 7, back: 6, steps: 8 }), [one, two] = wrap(k, body, posts, low, { t, lean: 0.07, rows: 2 });
  for (const ring of [one, two]) cord(k, body, ring.map(([x, y, z]): Vec3 => [x, y, z + 0.006]), 0.004);
  pad(k, body, [-inner / 2 - 0.1, low, back + 0.03], [inner / 2 + 0.1, seatH - 0.13, front - 0.012], { r: 0.012, edge: 0.01, crown: 0, room: true });
  k.at([0, seatH - 0.13, (back + front) / 2 + 0.008], () => cushion(k, body, inner - 0.004, front - back + 0.012, 0.13, { random, welt: body, sag: 0.012, crown: 0.036 }));
  k.block([-w / 2 + 0.02, low, -d / 2 + 0.02], [w / 2 - 0.02, 0.6, back], true);
  const wood = k.paint(palette.wood); for (const [x, z] of corners(w, d, 0.12)) foot(k, wood, 'taper', z > 0 ? x : x * 0.86, z > 0 ? z : z * 0.9, low + 0.012, 0.02);
  scatter(k, p, seatH + 0.03, back + 0.05, [(random() - 0.5) * 0.06], 0.36, 16);
});

const barrel = made((k, p) => {
  const { w, d, h, palette, random } = p, body = k.paint(cloth(p, palette.style === 'mid-century' ? 'velvet' : 'boucle')), t = 0.105, low = 0.07, r = w / 2 - t - 0.012, back = -d / 2 + t + 0.012, front = d / 2 - 0.06, seatH = 0.43, flutes = 13;
  const posts = around(r * 2, front - back, back, r, (s) => h - 0.012 - 0.1 * ease(0.35, 1, forward(s)), { steps: k.b.segments(14, 8), side: 6, back: 1 });
  let total = 0; for (let i = 1; i < posts.length; i++) total += Math.hypot(posts[i]!.at[0] - posts[i - 1]!.at[0], posts[i]!.at[1] - posts[i - 1]!.at[1]);
  const fluted = (s: number): number => Math.abs(Math.sin(s / total * Math.PI * flutes));
  const [one, two] = wrap(k, body, posts, low, { t, rows: 1, dent: (s) => 0.013 - 0.026 * Math.pow(fluted(s), 0.6), tone: (s) => 0.62 + 0.38 * Math.pow(fluted(s), 0.5) });
  for (const ring of [one, two]) cord(k, body, ring.map(([x, y, z]): Vec3 => [x, y, z + 0.004]), 0.004);
  const seat = (by: number, y: number): Vec3[] => level(oval(r - by, r - by, k.b.segments(26, 12)), y).map(([x, a, z]): Vec3 => [x, a, (z > 0 ? z * 1.12 : z) + back + r]);
  k.loft(body, [seat(0.02, low), seat(0.012, seatH - 0.15), seat(0.03, seatH - 0.135), seat(0.004, seatH - 0.12), seat(-0.002, seatH - 0.05), seat(0.012, seatH - 0.012), seat(0.03, seatH), seat(r * 0.45, seatH + 0.024), seat(r * 0.8, seatH + 0.03)], { flat: 6, last: 'soft', tone: [0.7, 0.9, 0.5, 0.9, 1, 0.95] });
  k.block([-r * 0.8, low, back], [r * 0.8, seatH, front], true); k.turned(k.paint(palette.style === 'industrial' ? palette.metal : palette.wood), [0, 0, 0.01], [[0.27, 0], [0.275, 0.004], [0.275, 0.028], [0.268, 0.032], [0.2, 0.034], [0.2, low + 0.004]], { segments: 28, along: false, last: null });
  propped(k, k.paint({ finish: 'linen', color: palette.accent }), [0.02, seatH + 0.02, back + 0.14], 0.44, 0.29, 0.13, { random }, { pitch: -16, turn: 6 });
});

const slipper = made((k, p) => {
  const { w, d, h, palette, random } = p, body = k.paint(cloth(p, 'linen')), low = 0.17, seatH = 0.44, back = -d / 2 + 0.19;
  pad(k, body, [-w / 2 + 0.01, low, -d / 2 + 0.11], [w / 2 - 0.01, seatH - 0.12, d / 2 - 0.02], { r: 0.03, edge: 0.014, crown: 0, room: true });
  k.at([0, low + 0.015, -d / 2 + 0.153], () => pad(k, body, [-w / 2, 0, -0.065], [w / 2, h - low - 0.02, 0.065], { r: 0.035, edge: 0.06, crown: 0.02, warp: ([x, y, z]) => [x, y - 0.03 * Math.pow(x / w * 2, 2) * (y / h), z + 0.035 * Math.pow(x / w * 2, 2) * ease(0.16, 0.56, y) - 0.05 * ease(0.26, 0.81, y)], room: true }), { pitch: -7 });
  k.at([0, seatH - 0.12, (back + d / 2) / 2], () => cushion(k, body, w - 0.006, d / 2 - back + 0.004, 0.12, { random, welt: body, crown: 0.045, sag: 0.01 }));
  const wood = k.paint(palette.wood); for (const [x, z] of corners(w, d, 0.07, 0.09)) if (z > 0) foot(k, wood, 'turned', x, z, low + 0.01); else k.rod(wood, [[x, 0, z - 0.07], [x, 0.09, z - 0.02], [x, low + 0.01, z]], (t) => 0.012 + 0.009 * t, { segments: 8 });
  propped(k, k.paint({ finish: 'velvet', color: palette.fabric2.color ?? palette.accent }), [0.04, seatH + 0.024, back + 0.035], 0.4, 0.4, 0.13, { random, chop: 0.06 }, { pitch: -13, turn: -5 });
});

const wingback = made((k, p) => {
  const { w, d, h, palette, random } = p, body = k.paint(cloth(p, palette.style === 'cottage' || palette.style === 'farmhouse' ? 'linen' : 'wool')), t = 0.085, low = 0.17, inner = w - 2 * t - 0.07, back = -d / 2 + t + 0.075, front = d / 2 - 0.05, seatH = 0.46, armH = 0.64;
  const posts = around(inner, front - back, back, 0.1, (s) => { const c = forward(s); return armH - 0.03 + (h - armH - 0.005 - 0.05 * ease(0, 0.4, c)) * (1 - ease(0.42, 0.62, c)); }, { side: 8, back: 4, steps: 3 });
  for (const end of wrap(k, body, posts, low, { t, lean: 0.075, rows: 3 })) cord(k, body, end.map(([x, y, z]): Vec3 => [x, y, z + 0.005]), 0.0042, true, 3);
  for (const s of [-1, 1] as const) {
    const x = s * (inner / 2 + 0.05), z0 = front - 0.3, z1 = front + 0.008, ring = (z: number, r: number): Vec3[] => oval(r, r * 0.92, k.b.segments(11, 8)).map(([a, y]): Vec3 => [x + s * 0.016 + a, armH - 0.022 - y, z]);
    k.loft(body, [ring(z0 - 0.06, 0.02), ring(z0, 0.052), ring(z1 - 0.012, 0.06), ring(z1, 0.053), ring(z1 + 0.003, 0.03)], { along: true, last: 'soft' });
    cord(k, body, ring(z1 - 0.002, 0.057), 0.0045, true, 3);
  }
  pad(k, body, [-inner / 2 - 0.02, low, back - 0.03], [inner / 2 + 0.02, seatH - 0.12, front - 0.006], { r: 0.015, edge: 0.01, crown: 0, room: true });
  k.at([0, seatH - 0.12, (back + front) / 2 + 0.01], () => cushion(k, body, inner - 0.002, front - back + 0.03, 0.12, { random, welt: body, crown: 0.045, sag: 0.012 }));
  const wood = k.paint(palette.wood); for (const [x, z] of corners(w, d, 0.11)) if (z > 0) foot(k, wood, 'turned', x, z, low + 0.012); else k.rod(wood, [[x, 0, z - 0.05], [x, 0.09, z - 0.02], [x, low + 0.012, z + 0.02]], (a) => 0.013 + 0.009 * a, { segments: 8 });
  propped(k, k.paint({ finish: 'cotton', color: palette.fabric2.color ?? palette.accent }), [0, seatH + 0.03, back + 0.05], 0.46, 0.3, 0.13, { random, cells: 7 }, { pitch: -14 });
});

const mission = made((k, p) => {
  const { w, d, h, palette, random } = p, oak = k.paint(palette.wood), hide = k.paint(cloth(p, tanned(p.item.color) || (!p.item.color && palette.style === 'craftsman') ? 'leather' : 'linen')), post = 0.052, x = w / 2 - 0.045, zf = d / 2 - 0.04, zb = -d / 2 + 0.13, armY = 0.63;
  for (const s of [-1, 1] as const) {
    squareLeg(k, oak, s * x, zf, armY, post);
    k.bar(oak, [[s * x, 0, zb + 0.04], [s * x, 0.4, zb + 0.02], [s * x, h, -d / 2 + 0.03]], post, 0.042, { up: [0, 0, 1], smooth: 2 });
    k.brick(oak, [s * x - 0.062, armY, -d / 2 + 0.09], [s * x + 0.062, armY + 0.024, d / 2], { bevel: 0.004 });
    for (const y of [0.13, 0.5]) k.brick(oak, [s * x - 0.012, y, zb + 0.04], [s * x + 0.012, y + 0.075, zf - 0.02], { bevel: 0.003 });
    for (const z of spread(7, zb + 0.11, zf - 0.09)) k.brick(oak, [s * x - 0.006, 0.2, z - 0.021], [s * x + 0.006, 0.505, z + 0.021], { bevel: 0.0015, skip: 'TB' });
    k.loft(oak, [[s * x - 0.006], [s * x + 0.006]].map(([a]) => [[a!, armY, zf + 0.026], [a!, armY, zf + 0.075], [a!, armY - 0.03, zf + 0.06], [a!, armY - 0.1, zf + 0.026]] as Vec3[]), { first: 'hard', last: 'hard' });
  }
  for (const z of [zf - 0.012, zb + 0.05]) k.brick(oak, [-x + 0.02, 0.24, z - 0.012], [x - 0.02, 0.335, z + 0.012], { bevel: 0.003 });
  k.at([0, 0.44, zb + 0.004], () => { for (const y of [0, h - 0.56]) k.brick(oak, [-x + 0.02, y, -0.011], [x - 0.02, y + 0.075, 0.011], { bevel: 0.003 }); for (const a of spread(7, -x + 0.1, x - 0.1)) k.brick(oak, [a - 0.021, 0.07, -0.006], [a + 0.021, h - 0.55, 0.006], { bevel: 0.0015, skip: 'TB' }); }, { pitch: -10 });
  const inner = 2 * x - post - 0.01;
  k.at([0, 0.315, (zb + zf) / 2 + 0.045], () => cushion(k, hide, inner, zf - zb - 0.02, 0.12, { random, welt: hide, crown: 0.034, sag: 0.014 }), { pitch: -3 });
  k.at([0, 0.684, zb + 0.008], () => cushion(k, hide, inner - 0.02, 0.53, 0.09, { random, welt: hide, crown: 0.05, worn: 0.014, bottom: true }), { pitch: 78 });
  k.block([-x, 0.24, zb], [x, 0.42, zf], true);
});

const rattan = made((k, p) => {
  const { w, d, h, random } = p, cane = '#b98f56', weave = k.paint({ finish: 'wicker', color: cane }), pole = k.paint({ finish: 'bamboo', color: '#a97f48' }), linen = k.paint(p.own('linen', '#e9e2d3')), t = 0.028, r = w / 2 - t - 0.045, back = -d / 2 + t + 0.05, front = d / 2 - 0.05, seat = 0.3;
  const posts = around(r * 2, front - back, back, r * 0.96, (s) => h - 0.02 - 0.17 * ease(0.2, 0.95, forward(s)), { steps: k.b.segments(10, 6), side: 4, back: 1 });
  wrap(k, weave, posts, seat - 0.05, { t, lean: 0.09, rows: 2 });
  const over = (q: Post, y: number): Vec3 => { const o = t / 2 + 0.09 * (y - seat + 0.05); return [q.at[0] + q.out[0] * o, y, q.at[1] + q.out[1] * o]; }, f = posts[0]!, g = posts[posts.length - 1]!;
  k.rod(pole, [[f.at[0] - 0.01, 0, front + 0.03], [f.at[0] - 0.02, seat, front + 0.02], ...posts.map((q) => over(q, q.top - 0.004)), [g.at[0] + 0.02, seat, front + 0.02], [g.at[0] + 0.01, 0, front + 0.03]], 0.0155, { segments: 7, ends: 'soft' });
  k.rod(pole, posts.filter((_, i) => i % 2 === 0).map((q) => over(q, seat - 0.05)), 0.012, { segments: 6 });
  k.rod(pole, [[-r, seat - 0.05, front], [0, seat - 0.045, front + 0.028], [r, seat - 0.05, front]], 0.012, { segments: 6, smooth: 3 });
  k.loft(weave, [level(roundRect(r * 2, front - back, r * 0.8, 5), seat - 0.04), level(roundRect(r * 2, front - back, r * 0.8, 5), seat - 0.02)].map((l) => l.map(([x, y, z]): Vec3 => [x, y, z + (front + back) / 2])), { last: 'hard', first: 'hard' });
  for (const s of [-1, 1]) { k.rod(pole, [[s * r * 0.72, 0, back + 0.02], [s * r * 0.78, seat - 0.05, back + 0.08]], 0.0145, { segments: 7 }); k.rod(pole, [[s * r * 0.98, 0.13, front + 0.02], [s * r * 0.74, 0.11, back + 0.03]], 0.008, { segments: 5 }); k.rod(pole, [[s * r, 0.05, front + 0.024], [s * r * 0.72, seat - 0.07, front + 0.03], [0, seat - 0.055, front + 0.03]], 0.008, { segments: 5, smooth: 3 }); }
  k.rod(pole, [[-r * 0.74, 0.11, back + 0.03], [r * 0.74, 0.11, back + 0.03]], 0.008, { segments: 5 });
  k.at([0, seat - 0.02, (front + back) / 2 + 0.02], () => cushion(k, linen, r * 2 - 0.03, front - back - 0.03, 0.09, { random, welt: linen, r: r * 0.72, crown: 0.04 }));
  propped(k, linen, [0, seat + 0.1, back + 0.04], 0.46, 0.4, 0.15, { random, cells: 8 }, { pitch: -14 });
  k.block([-r, seat - 0.05, back], [r, seat + 0.08, front], true);
});

const rocker = made((k, p) => {
  const { h, d, random } = p, wood = k.paint(timber(p)), x = 0.255, arc = (z: number): number => z * z * 0.42, seatY = 0.42, lean = (y: number): number => -0.2 - (y - seatY) * 0.27;
  for (const s of [-1, 1]) {
    k.bar(wood, spread(k.b.segments(10, 6), -d / 2 + 0.01, d / 2 - 0.03).map((z): Vec3 => [s * x, 0.022 + arc(z), z]), 0.028, 0.044, { smooth: 0 });
    for (const [z, top] of [[0.2, 0.68], [-0.19, seatY]] as const) { const y0 = 0.04 + arc(z); k.at([s * x, y0, z], () => k.turned(wood, [0, 0, 0], ([[0.011, 0], [0.016, 0.06], [0.021, 0.2], [0.014, 0.3], [0.021, 0.36], [0.022, 0.5], [0.014, 0.62], [0.02, 0.75], [0.013, 0.9], [0.013, 1]] as Vec2[]).map(([r, y]) => [r, y * (top - y0)]), { segments: 8, last: null })); }
    k.rod(wood, [[s * x, seatY - 0.02, lean(seatY)], [s * (x + 0.006), (seatY + h) / 2, lean((seatY + h) / 2)], [s * (x + 0.012), h - 0.03, lean(h) + 0.012]], (t) => 0.017 - 0.004 * t, { segments: 8, smooth: 2, ends: 'soft' });
    k.bar(wood, [[s * (x + 0.004), 0.655, -0.235], [s * (x + 0.012), 0.69, 0], [s * (x + 0.022), 0.688, 0.18], [s * (x + 0.02), 0.672, 0.27]], 0.052, 0.022, { smooth: 3, bevel: 0.006, ends: 'soft', taper: (t) => 0.72 + 0.5 * Math.sin(t * 2.4) });
    k.rod(wood, [[s * x, 0.23, 0.2], [s * x, 0.23, -0.19]], 0.0095, { segments: 6, ends: null });
  }
  for (const [y, z] of [[0.21, 0.2], [0.3, 0.2], [0.24, -0.19]] as const) k.rod(wood, [[-x, y, z], [0, y, z], [x, y, z]], (t) => 0.008 + 0.005 * Math.sin(t * Math.PI), { segments: 6, ends: null });
  k.at([0, seatY, 0], () => { const plan = roundRect(0.56, 0.47, 0.07, 3, [4, 2]); k.loft(wood, [level(roundRect(0.52, 0.43, 0.06, 3, [4, 2]), -0.02), level(plan, -0.008), level(plan, 0.012), level(roundRect(0.54, 0.45, 0.06, 3, [4, 2]), 0.018), level(roundRect(0.36, 0.3, 0.05, 3, [4, 2]), 0.004)], { flat: 3, last: 'soft', first: 'soft' }); }, { pitch: -3 });
  for (const a of spread(7, -0.185, 0.185)) k.rod(wood, [[a, seatY, lean(seatY) + 0.012], [a * 1.06, (seatY + h) / 2, lean((seatY + h) / 2) - 0.012 + a * a * 0.3], [a * 1.1, h - 0.085, lean(h - 0.06) + 0.03 * Math.pow(a * 1.1 / (x + 0.012), 2) - 0.012]], (t) => 0.0065 + 0.0035 * Math.sin(t * Math.PI), { segments: 5, smooth: 2, ends: null });
  k.bar(wood, spread(7, -1, 1).map((u): Vec3 => [u * (x + 0.012), h - 0.065 + 0.024 * (1 - u * u), lean(h - 0.06) + 0.03 * u * u - 0.012]), 0.02, 0.105, { up: [0, 1, 0], bevel: 0.005, smooth: 1 });
  k.block([-0.26, seatY - 0.01, -0.22], [0.26, seatY + 0.01, 0.22], true);
  const pale = k.paint({ finish: 'cotton', color: p.palette.fabric2.color ?? '#d8cbb4' }); k.at([0, seatY + 0.012, 0.005], () => cushion(k, pale, 0.47, 0.43, 0.04, { random, welt: pale, crown: 0.025, r: 0.07 }), { pitch: -3 });
});

const chaise = made((k, p) => {
  const { w, d, h, palette, random } = p, body = k.paint(cloth(p, 'velvet')), low = 0.17, seatH = 0.42, back = -d / 2 + 0.24;
  pad(k, body, [-w / 2 + 0.012, low, -d / 2 + 0.1], [w / 2 - 0.012, seatH - 0.12, d / 2 - 0.012], { r: 0.05, edge: 0.014, crown: 0, room: true });
  k.at([0, seatH - 0.13, back - 0.03], () => pad(k, body, [-w / 2, 0, -0.075], [w / 2, h - seatH + 0.14, 0.075], { r: 0.04, edge: 0.07, crown: 0.02, warp: ([x, y, z]) => [x, y, z + 0.03 * Math.pow(x / w * 2, 2) * ease(0.1, 0.4, y)], room: true }), { pitch: -17 });
  const arm = spread(6, 1, 0).map((t): Post => ({ at: [-w / 2 + 0.115, back - 0.06 + t * 0.95], out: [-1, 0], top: 0.67 - 0.13 * ease(0.2, 1, t) })), [ring] = wrap(k, body, arm, low + 0.03, { t: 0.085, roll: 0.056, rows: 2 });
  cord(k, body, ring.map(([x, y, z]): Vec3 => [x, y, z + 0.004]), 0.004);
  k.at([0.045, seatH - 0.12, (back + d / 2) / 2 + 0.03], () => cushion(k, body, w - 0.115, d / 2 - back - 0.03, 0.12, { random, welt: body, crown: 0.04, r: 0.06, sag: 0.008 }));
  const wood = k.paint(palette.wood); for (const [x, z] of corners(w, d, 0.1, 0.16)) foot(k, wood, 'turned', x, z, low + 0.012);
  const trim = k.paint({ finish: 'velvet', color: palette.fabric2.color ?? palette.accent }); bolster(k, trim, [0.045, seatH + 0.115, back + 0.17], w - 0.22, 0.09);
  propped(k, k.paint({ finish: 'linen', color: palette.accent }), [0.09, seatH + 0.03, back + 0.27], 0.42, 0.42, 0.14, { random, chop: 0.06 }, { pitch: -24, turn: 8 });
});

/** A round bolster lying along X. */
export function bolster(k: Shop, brush: Brush, [x, y, z]: Vec3, length: number, r: number): void {
  k.at([x - length / 2, y, z], () => k.turned(brush, [0, 0, 0], [[0.004, 0.004], [r * 0.55, 0], [r * 0.93, 0.008], [r, 0.02], [r * 1.02, length / 2], [r, length - 0.02], [r * 0.93, length - 0.008], [r * 0.55, length], [0.004, length - 0.004]], { segments: 18 }), { roll: -90 });
  for (const s of [-1, 1]) cord(k, brush, oval(r * 0.96, r * 0.96, k.b.segments(16, 9)).map(([a, c]): Vec3 => [x + s * (length / 2 - 0.009), y + a, z + c]), 0.0045);
  k.block([x - length / 2, y - r * 0.75, z - r * 0.75], [x + length / 2, y + r * 0.75, z + r * 0.75]);
}

const daybed = made((k, p) => {
  const { w, d, h, palette, random } = p, wood = k.paint(palette.wood), fabric = k.paint(cloth(p, 'linen')), t = 0.032, deck = 0.24, end = Math.min(h - 0.12, 0.66);
  for (const s of [-1, 1] as const) {
    for (const z of [-d / 2 + 0.03, d / 2 - 0.03]) squareLeg(k, wood, s * (w / 2 - 0.03), z, z < 0 ? h : end, 0.05, 0.008);
    for (const y of [0.16, end - 0.07]) k.brick(wood, [s * (w / 2 - 0.03) - t / 2, y, -d / 2 + 0.055], [s * (w / 2 - 0.03) + t / 2, y + 0.07, d / 2 - 0.055], { bevel: 0.004 });
    for (const z of spread(7, -d / 2 + 0.15, d / 2 - 0.15)) k.rod(wood, [[s * (w / 2 - 0.03), 0.22, z], [s * (w / 2 - 0.03), end - 0.06, z]], 0.008, { segments: 6, ends: null });
  }
  for (const y of [deck + 0.18, h - 0.09]) k.brick(wood, [-w / 2 + 0.05, y, -d / 2 + 0.018], [w / 2 - 0.05, y + 0.07, -d / 2 + 0.044], { bevel: 0.004 });
  for (const x of spread(Math.round((w - 0.3) / 0.11), -w / 2 + 0.15, w / 2 - 0.15)) k.rod(wood, [[x, deck + 0.24, -d / 2 + 0.031], [x, h - 0.08, -d / 2 + 0.031]], 0.008, { segments: 6, ends: null });
  for (const z of [-d / 2 + 0.031, d / 2 - 0.031]) k.brick(wood, [-w / 2 + 0.05, deck - 0.09, z - 0.014], [w / 2 - 0.05, deck + 0.02, z + 0.014], { bevel: 0.004 });
  k.at([0, deck, 0.01], () => cushion(k, fabric, w - 0.13, d - 0.1, 0.17, { random, welt: fabric, crown: 0.02, r: 0.05 }));
  k.block([-w / 2 + 0.06, deck - 0.08, -d / 2 + 0.05], [w / 2 - 0.06, deck + 0.16, d / 2 - 0.05], true);
  const y = deck + 0.18, n = w > 1.5 ? 3 : 2, colors = ['#efe8da', palette.accent, palette.fabric2.color ?? '#b9a88c'];
  spread(n, -w / 2 + 0.42, w / 2 - 0.42).forEach((x, i) => propped(k, k.paint({ finish: i === 1 ? 'knit' : 'cotton', color: colors[i % 3]! }), [x, y, -d / 2 + 0.17], 0.56, 0.48, 0.17, { random, chop: 0.05 }, { pitch: -13, turn: (random() - 0.5) * 8 }));
  for (const s of [-1, 1]) k.at([s * (w / 2 - 0.16), y + 0.08, 0.04], () => bolster(k, fabric, [0, 0, 0], d - 0.32, 0.08), { turn: 90 });
});

/** Two bent-plywood shells holding leather cushions, on a turning star foot. */
const lounge = made((k, p) => {
  const { w, d, h, palette, random } = p, ply = k.paint({ finish: palette.wood.finish === 'ebony' ? 'walnut' : palette.wood.finish, color: palette.wood.color }), hide = k.paint(cloth(p, 'leather')), metal = k.paint(palette.metal.finish === 'brass' ? { finish: 'aluminium' } : palette.metal), sw = w - 0.12, t = 0.011;
  /** Sets a shell with its cushion about its middle, and tells what lies `off` behind it: metal is bent along its back. */
  const shellAt = (y0: number, z0: number, height: number, tilt: number, curl: number, hollow: number): ((x: number, y: number, off?: number) => Vec3) => {
    const lift = (x: number, y: number): number => curl * Math.pow(Math.abs(x / sw * 2), 2.6) + hollow * Math.pow(y / height * 2, 2), lean = -tilt * Math.PI / 180, c = Math.cos(lean), s = Math.sin(lean);
    k.at([0, y0, z0], () => {
      shell(k, ply, 14, height > 0.4 ? 7 : height > 0.2 ? 5 : 4, (u, v) => { const a = Math.sin((u - 0.5) * Math.PI), q = Math.sin((v - 0.5) * Math.PI), round = 1 - 0.11 * Math.pow(a * q, 4), x = sw / 2 * a * round, y = height / 2 * q * round; return [x, y, lift(x, y)]; }, t, ply, 0.33);
      k.at([0, 0, 0.02], () => cushion(k, hide, sw * 0.88, height * 0.87, 0.045, { random, welt: hide, crown: 0.035, r: 0.07, warp: ([x, y, z]) => [x, y + curl * 0.8 * Math.pow(Math.abs(x / sw * 2), 2.4) + hollow * Math.pow(z / height * 2, 2), z] }), { pitch: 90 });
    }, { pitch: tilt });
    return (x, y, off = 0.003) => { const z = lift(x, y) - t - off; return [x, y0 + y * c + z * s, z0 - y * s + z * c]; };
  };
  const under = shellAt(0.355, 0.05, 0.56, -98, 0.075, 0.02), back = shellAt(0.552, -0.252, 0.27, -20, 0.07, 0.012), head = shellAt(0.763, -0.334, 0.155, -26, 0.06, 0.008);
  for (const s of [-1, 1]) {
    pad(k, hide, [s * (w / 2 - 0.045) - 0.042, 0.53, -0.17], [s * (w / 2 - 0.045) + 0.042, 0.572, 0.17], { r: 0.03, edge: 0.018, crown: 0.006, step: 1 });
    // From the foot out along the seat's shell and up to the arm; and from the seat up the back to the head.
    k.bar(metal, [under(0, 0.05), under(s * 0.16, 0.05), under(s * 0.25, 0.05), under(s * 0.305, 0.05, 0.004), [s * (w / 2 - 0.036), 0.455, 0], [s * (w / 2 - 0.042), 0.534, -0.004]], 0.055, 0.007, { up: [s * -0.7, 0.7, 0], bevel: 0, ends: null });
    k.bar(metal, [...bend([under(s * 0.11, 0.1), under(s * 0.11, 0.2), [s * 0.11, 0.318, -0.262], back(s * 0.11, -0.1)], 0.045, 2), back(s * 0.11, 0), back(s * 0.11, 0.115), head(s * 0.11, -0.055), head(s * 0.11, 0.055)], 0.026, 0.006, { up: [0, 0.6, 0.8], bevel: 0 });
  }
  for (let i = 0; i < 5; i++) { const a = (i / 5 + 0.05) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); k.bar(metal, [[c * 0.03, 0.105, s * 0.03], [c * 0.16, 0.06, s * 0.16], [c * 0.29, 0.0095, s * 0.29]], 0.036, 0.018, { taper: (t) => 1.1 - 0.45 * t }); }
  k.turned(metal, [0, 0.09, 0], [[0.036, 0], [0.036, 0.03], [0.024, 0.036], [0.024, under(0, 0.05)[1] - 0.112], [0.075, under(0, 0.05)[1] - 0.1], [0.075, under(0, 0.05)[1] - 0.093]], { segments: 6 });
  k.block([-w / 2 + 0.08, 0.32, -0.24], [w / 2 - 0.08, 0.4, 0.3], true); k.block([-w / 2 + 0.1, 0.44, -d / 2 + 0.02], [w / 2 - 0.1, h - 0.08, -0.26]);
});

export const easyChairs: PieceSet = {
  'club-chair': { size: [0.82, 0.9, 0.68], build: club },
  'lounge-chair': { size: [0.76, 0.85, 0.77], build: lounge },
  'barrel-chair': { size: [0.78, 0.76, 0.76], build: barrel },
  'slipper-chair': { size: [0.62, 0.88, 0.79], build: slipper },
  'wingback-armchair': { size: [0.8, 1.1, 0.85], build: wingback },
  'mission-armchair': { size: [0.83, 0.95, 0.88], build: mission },
  'rattan-armchair': { size: [0.76, 0.7, 0.72], build: rattan },
  'rocking-chair': { size: [0.66, 1.02, 0.93], build: rocker },
  'chaise-lounge': { size: [0.75, 0.82, 1.7], build: chaise },
  daybed: { size: [1.9, 0.8, 0.9], build: daybed },
};
