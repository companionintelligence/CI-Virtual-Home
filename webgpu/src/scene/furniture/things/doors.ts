import { type Surface, type Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { between, jitter, mirror } from '../parts/d/shapes';
import { blend, board, BRASS, cell, cord, dyed, frame, front, grip, IRON, LOOSE, num, oneOf, outward, paint, patch, rope, rubbed, screw, STEEL, str, TAU, texts, wheel, wood, words, hoop, many } from './make';

/** A strap or butt hinge's knuckle along y. */
const knuckle = (p: Piece, [x, y, z]: Vec3, h: number, r: number, surface: Surface = BRASS): void => { const { b } = p; for (let i = 0; i < 3; i++) b.cylinder(p.paint(surface), [x, y + h * i / 3 + 0.0006, z], [x, y + h * (i + 1) / 3 - 0.0006, z], r, { segments: 10, bevel: r * 0.2 }); for (const e of [-1, 1]) b.ellipsoid(p.paint(surface), [x, y + h / 2 + e * (h / 2 + r * 0.4), z], [r * 0.7, r * 0.7, r * 0.7], { segments: 8 }); };

/** A front door for a tortoise: round-topped oak in a frame of its own, set at the foot of a wall, with a hinge, a ring to knock with, a number and a mat. `open` in degrees. */
function tortoiseDoor(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, oak = wood(str(p.item.color, '#9a6b3c')), dark = p.paint(wood(blend(String(oak.color), '#2a1a0e', 0.4))), open = num(p.item.open, 0), t = 0.026, iw = w - 0.07, r = iw / 2, spring = h - 0.035 - r, y0 = 0.014, zf = zw + 0.03;
  const arch = (k: number, foot = y0, n = 18): [number, number][] => [[r + k, foot], ...many(n + 1, (i): [number, number] => { const a = i / n * Math.PI; return [Math.cos(a) * (r + k), spring + Math.sin(a) * (r + k)]; }), [-r - k, foot]];
  // The frame follows the arch; behind the door there is only dark, and the smell of hay.
  b.sweep(p.paint(paint(str(p.item.trim, '#efece2'))), [[-0.014, 0], [-0.014, 0.026], [-0.009, 0.032], [0.009, 0.032], [0.014, 0.026], [0.014, 0]], arch(0.015, 0).reverse().map(([x, y]): Vec3 => [x, y, zw]), { up: [0, 0, 1] });
  b.polygon(dyed(p, 'velvet', '#0d0b0a'), arch(0.002, 0).map(([x, y]): Vec3 => [x, y, zw + 0.002]), { bake: false });
  board(p, { finish: 'honedStone', color: '#a9a49a' }, [-w / 2 - 0.012, 0, zw], [w / 2 + 0.012, 0.012, zw + 0.062], 0.003);
  for (let i = 0; i < 9; i++) b.cylinder(dyed(p, 'leaf', '#c5b06a'), [between(p, -r * 0.8, r * 0.8), 0.013, zw + 0.035 + p.random() * 0.03], [between(p, -r * 0.9, r * 0.9), 0.0145, zw + 0.03 + p.random() * 0.05], 0.0008, { segments: 4, bevel: 0 });
  b.place([-r, 0, zf], -open, () => {
    // Four boards with a chamfer between them, cut to the round.
    const n = 4, top = (x: number): number => { const q = Math.min(1, Math.abs(x - r) / (r - 0.003)); return spring + Math.sqrt(1 - q * q) * (r - 0.003); };
    for (let i = 0; i < n; i++) {
      const x0 = 0.003 + i * (iw - 0.006) / n, x1 = x0 + (iw - 0.006) / n, cut = 0.0018, line = many(6, (k): [number, number] => { const x = x1 - cut * 0.5 + (x0 - x1 + cut) * k / 5; return [x, top(x)]; }), brush = p.paint({ ...oak, color: blend(String(oak.color), i % 2 ? '#000000' : '#ffffff', 0.05 + 0.03 * i) });
      outward(b, [0, 0, 0], () => b.prism(brush, [...line, [x0 + cut * 0.5, y0 + 0.003], [x1 - cut * 0.5, y0 + 0.003]].map(([x, y]) => [x!, -y!] as const), 0, t, { bottom: true }));
    }
    b.box(dark, [0.006, y0 + 0.006, 0.002], [iw - 0.006, spring, t - 0.002], LOOSE);
    // Where a shell has rubbed for years the oak is pale and smooth, at the height of a tortoise.
    rubbed(p, { ...oak, color: blend(String(oak.color), '#e8cfa2', 0.5) }, [iw * 0.52, 0.06, t + 0.0002], [iw * 0.36, 0, 0], [0, 0.026, 0], { ground: String(oak.color) });
    const brass = p.paint(BRASS), hy = [0.052, spring - 0.004];
    for (const y of hy) { outward(b, [0, y, t], () => b.prism(brass, [[0, -0.0075], [iw * 0.62, -0.0035], [iw * 0.66, -0.007], [iw * 0.72, 0], [iw * 0.66, 0.007], [iw * 0.62, 0.0035], [0, 0.0075]].reverse().map(([x, z]) => [x!, z!] as const), 0, 0.0022)); for (const x of [0.02, iw * 0.34, iw * 0.56]) screw(p, [x, y, t + 0.0022], 0.0028); knuckle(p, [-0.002, y - 0.009, t], 0.018, 0.0042); }
    // The knocker: a ring in a boss, nine centimetres up, where he can reach it.
    const kx = iw * 0.7, ky = 0.09; outward(b, [kx, ky + 0.011, t], () => b.lathe(brass, [0, 0, 0], [[0.0095, 0], [0.0095, 0.002], [0.005, 0.006], [0.0045, 0.01], [0, 0.0115]], 18));
    b.place([kx, ky + 0.01, t + 0.008], 0, () => hoop(b, brass, [0, -0.0135, 0], 0.0135, 0.0021, 2, 16), { pitch: -8 });
    outward(b, [kx, ky - 0.0165, t], () => b.lathe(brass, [0, 0, 0], [[0.0055, 0], [0.0055, 0.002], [0, 0.0035]], 14));
    const plate = words(p, 'paint', str(p.item.text, '9½'), ['#f1eee2', '#1d3557', '#1d3557'], 1.45, { finish: 'gloss' }), pw = 0.05, py = spring + r * 0.36;
    b.box(dyed(p, 'gloss', '#1d3557'), [iw / 2 - pw / 2 - 0.0016, py - pw / 2.9 - 0.0016, t], [iw / 2 + pw / 2 + 0.0016, py + pw / 2.9 + 0.0016, t + 0.0024], { ...LOOSE, bevel: 0.001 }); front(b, plate, [iw / 2, py, t + 0.0026], pw, pw / 1.45); for (const s of [-1, 1]) screw(p, [iw / 2 + s * pw * 0.42, py, t + 0.0026], 0.0018);
  });
  // A coconut mat, trodden down in the middle.
  const mw = w * 0.98, md = 0.125, mz = zw + 0.068 + md / 2, coir = dyed(p, 'carpet', '#8d6a3f');
  b.grid(coir, 26, 14, (u, v) => { const e = Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 14); return [(u - 0.5) * mw, 0.001 + e * (0.013 - 0.005 * Math.exp(-(Math.pow((u - 0.5) / 0.22, 2)) - Math.pow((v - 0.5) / 0.5, 2))) + jitter(p, 0.0012) * e, mz + (0.5 - v) * md]; });
  b.grid(dyed(p, 'carpet', '#2f2a25'), 40, 1, (u, v) => { const a = u * TAU, k = 1 - v * 0.045, c = Math.cos(a), q = Math.sin(a), sq = (x: number): number => Math.sign(x) * Math.pow(Math.abs(x), 0.25); return [sq(c) * (mw / 2 - 0.013) * k, 0.0146, mz + sq(q) * (md / 2 - 0.013) * (1 - v * 0.09)]; }, { closed: true });
}

/** A hatch in a kitchen wall: two leaves of blue boards, a slate sill worn hollow in two places, and a brass bell on a spring. `open`: both leaves, in degrees; behind them the wall is dark or shows `beyond`; with `through` there is a hole, for a window of the house in the same place. */
function breadHatch(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, blue = paint(str(p.item.color, '#3d6d92')), open = num(p.item.open, 0), sill = 0.032, iw = w - 0.12, y0 = sill + 0.002, y1 = h - 0.06, leaf = iw / 2, t = 0.022;
  // A frame of planed boards, and the hole with its reveal.
  for (const s of [-1, 1]) board(p, paint('#ece7da'), [s * (iw / 2 + 0.03) - 0.03, sill, zw], [s * (iw / 2 + 0.03) + 0.03, y1, zw + 0.028], 0.003, true); board(p, paint('#ece7da'), [-w / 2, y1, zw], [w / 2, h, zw + 0.032], 0.004);
  if (p.item.through !== true) b.quad(dyed(p, 'plaster', str(p.item.beyond, '#1c1815')), [-iw / 2, sill, zw + 0.001], [iw, 0, 0], [0, y1 - sill, 0], { bake: false });
  // Slate, hollowed by fifty years of coins on one side and of loaves on the other.
  const slate = dyed(p, 'honedStone', '#565c61'), sw = w + 0.06, zs = zw + d, hollow = (x: number, z: number): number => 0.007 * Math.exp(-(Math.pow((x + iw * 0.22) / 0.075, 2)) - Math.pow((z - zs + 0.075) / 0.05, 2)) + 0.0085 * Math.exp(-(Math.pow((x - iw * 0.2) / 0.11, 2)) - Math.pow((z - zs + 0.085) / 0.055, 2));
  b.box(slate, [-sw / 2, 0, zw], [sw / 2, sill - 0.0025, zs], { bevel: 0.0025, skip: ['T'] });
  b.grid(slate, 44, 14, (u, v) => { const e = Math.min(u, 1 - u) * sw < 0.002 || v < 0.01, x = (u - 0.5) * sw, z = zs - v * d; return [x, sill - (e ? 0.0025 : hollow(x, z) * 1.3), z]; }, { shade: (u, v) => 1 - 42 * hollow((u - 0.5) * sw, zs - v * d) });
  mirror((s) => b.place([s * iw / 2, 0, zw + 0.028], s * open, () => {
    for (let i = 0; i < 3; i++) { const x0 = -s * (0.002 + i * (leaf - 0.003) / 3), x1 = -s * (0.0005 + (i + 1) * (leaf - 0.003) / 3); b.box(p.paint({ ...blue, color: blend(String(blue.color), '#ffffff', i * 0.035) }), [Math.min(x0, x1), y0, -t / 2], [Math.max(x0, x1), y1 - 0.003, t / 2], { bevel: 0.002, upright: true }); }
    for (const v of [0.2, 0.8]) { const y = y0 + (y1 - y0) * v; b.box(p.paint(blue), [Math.min(-s * 0.02, -s * (leaf - 0.02)), y - 0.022, -t / 2 - 0.012], [Math.max(-s * 0.02, -s * (leaf - 0.02)), y + 0.022, -t / 2 + 0.001], { ...LOOSE, bevel: 0.002 }); b.box(p.paint(IRON), [Math.min(0, -s * leaf * 0.7), y - 0.009, t / 2], [Math.max(0, -s * leaf * 0.7), y + 0.009, t / 2 + 0.0025], { ...LOOSE, bevel: 0.001 }); for (const x of [0.15, 0.4, 0.62]) screw(p, [-s * leaf * x, y, t / 2 + 0.0025], 0.004, IRON); knuckle(p, [s * 0.002, y - 0.014, t / 2 + 0.002], 0.028, 0.0055, IRON); }
    // Bare wood where fingers pull and where the edge meets its neighbour.
    rubbed(p, wood('#c9a876', 'pine'), [-s * (leaf - 0.02), y0 + (y1 - y0) * 0.5, t / 2 + 0.0002], [0.014, 0, 0], [0, 0.045, 0], { ground: String(blue.color) }); rubbed(p, wood('#c9a876', 'pine'), [-s * (leaf - 0.012), y0 + 0.03, t / 2 + 0.0002], [0.008, 0, 0], [0, 0.02, 0], { ground: String(blue.color) });
    outward(b, [-s * (leaf - 0.032), y0 + (y1 - y0) * 0.5, t / 2], () => b.lathe(p.paint(IRON), [0, 0, 0], [[0.008, 0], [0.006, 0.006], [0.011, 0.014], [0.0105, 0.02], [0, 0.023]], 14));
  }));
  // The bell bounces on a coil of flat spring; a cord hangs down to the sill.
  const bx = w / 2 - 0.02, by = h - 0.03, brass = p.paint(BRASS); b.box(brass, [bx - 0.012, by - 0.03, zw + 0.032], [bx + 0.012, by + 0.03, zw + 0.036], { ...LOOSE, bevel: 0.001 });
  b.tube(brass, [...many(19, (i): Vec3 => { const a = i / 8 * TAU, r = 0.007 + i * 0.0009; return [bx + Math.cos(a) * r, by + 0.012 + Math.sin(a) * r, zw + 0.046]; }), [bx + 0.012, by + 0.062, zw + 0.052], [bx + 0.006, by + 0.074, zw + 0.075], [bx, by + 0.05, zw + 0.092]], 0.0022, { segments: 5, smooth: 2 }); b.cylinder(brass, [bx + 0.007, by + 0.012, zw + 0.035], [bx + 0.007, by + 0.012, zw + 0.048], 0.004, { segments: 8 });
  const cy = by + 0.05, cz = zw + 0.092; b.lathe(brass, [bx, cy - 0.05, cz], [[0.026, 0], [0.028, 0.002], [0.0235, 0.012], [0.0195, 0.03], [0.014, 0.042], [0.005, 0.048], [0, 0.05]], 26); b.lathe(dyed(p, 'brass', '#6f5828'), [bx, cy - 0.05, cz], [[0, 0.044], [0.017, 0.03], [0.0225, 0.01], [0.026, 0]], 26); b.cylinder(p.paint(IRON), [bx, cy - 0.01, cz], [bx, cy - 0.05, cz], 0.0016, { segments: 5 }); b.ellipsoid(p.paint(IRON), [bx, cy - 0.053, cz], [0.006, 0.006, 0.006], { segments: 10 });
  cord(p, [[bx, cy - 0.057, cz], [bx + 0.002, h * 0.5, cz + 0.002], [bx, sill + 0.05, cz]], 0.0016, { finish: 'cotton', color: '#cfc4a6' }); b.ellipsoid(p.paint(wood('#a8794a')), [bx, sill + 0.045, cz], [0.007, 0.009, 0.007], { segments: 10 });
}

/** A dumbwaiter from floor to ceiling: a shaft with a counter-high opening, an oak cabin on hemp rope, a wheel above, a crank beside and a brass half dial. `floor`: which of `text` the cabin is at; it stands in the opening at `here`. */
function dumbwaiter(p: Piece): void {
  const { b, h, d } = p, w = Math.max(0.74, p.w), zf = d / 2 - 0.07, back = -d / 2, oak = wood(str(p.item.color, '#8a5f38')), panel = p.paint(paint(str(p.item.trim, '#e7e2d5'))), floors = texts(p.item.text, ['C', 'K', 'G', '1', '2', '3', 'R']), at = Math.min(floors.length - 1, Math.max(0, num(p.item.floor, 1))), here = num(p.item.here, 1), gate = num(p.item.gate, 0), y0 = 0.82, ch = 0.56, y1 = y0 + ch + 0.04, iw = 0.54, x0 = -w / 2 + 0.05, x1 = x0 + iw, top = h - 0.5, brass = p.paint(BRASS), iron = p.paint(IRON), off = Math.max(-0.3, Math.min(ch + 0.12, (at - here) * (ch + 0.12)));
  // The case: cheeks, a panelled front below and above the opening, and a machine left open to be looked at.
  for (const s of [-1, 1]) board(p, oak, [s * (w / 2 - 0.0125) - 0.0125, 0, back], [s * (w / 2 - 0.0125) + 0.0125, h, zf], 0.003, true);
  board(p, oak, [-w / 2 + 0.025, 0, zf - 0.02], [w / 2 - 0.025, 0.09, zf - 0.006]); b.box(panel, [-w / 2 + 0.025, 0.09, zf - 0.024], [w / 2 - 0.025, y0 - 0.03, zf - 0.01], {}); frame(p, oak, [0, (0.09 + y0 - 0.03) / 2, zf - 0.012], w - 0.17, y0 - 0.24, { wide: 0.06, deep: 0.014 });
  board(p, oak, [-w / 2 - 0.012, y0 - 0.03, back + 0.1], [w / 2 + 0.012, y0, zf + 0.03], 0.005); rubbed(p, { ...oak, color: blend(String(oak.color), '#e6c79a', 0.45) }, [(x0 + x1) / 2, y0 + 0.0002, zf + 0.004], [0.17, 0, 0], [0, 0, -0.018], { ground: String(oak.color) });
  b.box(panel, [x1, y0, zf - 0.024], [w / 2 - 0.025, top, zf - 0.008]); b.box(panel, [-w / 2 + 0.025, y1, zf - 0.024], [x1, top, zf - 0.008]); board(p, oak, [-w / 2 + 0.025, y0, zf - 0.03], [x0, y1, zf], 0.003); board(p, oak, [x1, y0, zf - 0.03], [x1 + 0.028, y1 + 0.03, zf], 0.003); board(p, oak, [-w / 2 + 0.025, y1, zf - 0.03], [x1 + 0.028, y1 + 0.03, zf], 0.003);
  board(p, oak, [-w / 2 + 0.025, top, back + 0.02], [w / 2 - 0.025, top + 0.03, zf]); board(p, oak, [-w / 2 + 0.025, h - 0.05, back], [w / 2 - 0.025, h, zf]); b.quad(dyed(p, 'plaster', '#4b443c'), [-w / 2 + 0.025, 0, back + 0.003], [w - 0.05, 0, 0], [0, h, 0]);
  for (const x of [x0 - 0.012, x1 + 0.012]) b.box(dyed(p, 'plaster', '#4b443c'), [x - 0.004, y0, back], [x + 0.004, top, zf - 0.02], LOOSE);
  // The cabin, as deep as a suitcase, lined with green lino; it shows as far as it is in the opening.
  const lo = Math.max(y0 + 0.004, y0 + 0.012 + off), hi = Math.min(y1, y0 + 0.012 + off + ch), zc = zf - 0.045, zb = back + 0.06;
  if (hi > lo + 0.05) {
    for (const s of [-1, 1]) { const x = (x0 + x1) / 2 + s * (iw / 2 - 0.02); b.box(p.paint(oak), [x - 0.009, lo, zb], [x + 0.009, hi, zc], { bevel: 0.002, upright: true }); }
    b.box(p.paint(wood(blend(String(oak.color), '#ffffff', 0.12))), [x0 + 0.02, lo, zb], [x1 - 0.02, hi, zb + 0.012], { ...LOOSE, upright: true });
    if (off >= 0) { b.box(p.paint(oak), [x0 + 0.012, lo, zb], [x1 - 0.012, lo + 0.018, zc], { bevel: 0.002 }); b.box(dyed(p, 'gloss', str(p.item.lino, '#5d7a63')), [x0 + 0.03, lo + 0.018, zb + 0.012], [x1 - 0.03, lo + 0.0205, zc - 0.004], { ...LOOSE, bake: true }); rubbed(p, { finish: 'gloss', color: '#8fa38f' }, [(x0 + x1) / 2, lo + 0.0206, zc - 0.13], [0.13, 0, 0], [0, 0, -0.07], { ground: '#5d7a63' }); b.box(p.paint(oak), [x0 + 0.03, lo + ch * 0.52, zb + 0.01], [x1 - 0.03, lo + ch * 0.52 + 0.012, zc - 0.06], { bevel: 0.002 }); }
    if (off >= 0 && oneOf(p, 'load', ['supper', 'nothing'] as const) === 'supper') {
      // A pot with its lid, and three plates on the shelf.
      b.lathe(dyed(p, 'gloss', '#b5532f'), [(x0 + x1) / 2 - 0.05, lo + 0.021, (zb + zc) / 2 + 0.05], [[0, 0], [0.085, 0], [0.098, 0.012], [0.1, 0.105], [0.104, 0.108], [0.104, 0.114], [0.09, 0.126], [0.03, 0.142], [0, 0.143]], 32); b.lathe(dyed(p, 'gloss', '#241a16'), [(x0 + x1) / 2 - 0.05, lo + 0.162, (zb + zc) / 2 + 0.05], [[0.007, 0], [0.007, 0.008], [0.016, 0.014], [0.014, 0.022], [0, 0.025]], 16);
      mirror((s) => b.tube(dyed(p, 'gloss', '#b5532f'), [[(x0 + x1) / 2 - 0.05 + s * 0.098, lo + 0.1, (zb + zc) / 2 + 0.02], [(x0 + x1) / 2 - 0.05 + s * 0.13, lo + 0.106, (zb + zc) / 2 + 0.03], [(x0 + x1) / 2 - 0.05 + s * 0.13, lo + 0.106, (zb + zc) / 2 + 0.07], [(x0 + x1) / 2 - 0.05 + s * 0.098, lo + 0.1, (zb + zc) / 2 + 0.08]], 0.007, { smooth: 2 }));
      for (let i = 0; i < 4; i++) b.lathe(dyed(p, 'ceramic', i === 1 ? '#c9d6dc' : '#efeadd'), [(x0 + x1) / 2 + 0.06, lo + ch * 0.52 + 0.012 + i * 0.008, (zb + zc) / 2], [[0, 0.002], [0.055, 0], [0.075, 0.004], [0.105, 0.016], [0.106, 0.019], [0.074, 0.009], [0, 0.006]], 30);
    }
  }
  if (gate > 0) b.box(iron, [x0, y1 - 0.02, zc + 0.004], [x1, y1, zc + 0.012], LOOSE);
  // A lattice of brass before it, folded to one side when `gate` is 1.
  const gw = iw * (1 - gate * 0.78), n = 7, gz = zf - 0.02; for (const y of [y0 + 0.012, y1 - 0.014]) b.box(iron, [x0, y - 0.006, gz - 0.006], [x1, y + 0.006, gz + 0.006], { ...LOOSE, bevel: 0.001 });
  for (let i = 0; i <= n; i++) b.cylinder(brass, [x0 + 0.006 + i * (gw - 0.012) / n, y0 + 0.014, gz + 0.004], [x0 + 0.006 + i * (gw - 0.012) / n, y1 - 0.016, gz + 0.004], 0.0032, { segments: 6 });
  const cells = 4, cy = (y1 - y0 - 0.06) / cells; for (let i = 0; i < n; i++) for (let k = 0; k < cells; k++) { const a = x0 + 0.006 + i * (gw - 0.012) / n, c = a + (gw - 0.012) / n, y = y0 + 0.03 + k * cy; b.tube(brass, [[a, y, gz + 0.009], [c, y + cy, gz + 0.009]], 0.0021, { segments: 4 }); b.tube(brass, [[a, y + cy, gz - 0.001], [c, y, gz - 0.001]], 0.0021, { segments: 4 }); }
  outward(b, [x0 + gw - 0.006, y0 + ch * 0.5, gz + 0.009], () => b.lathe(brass, [0, 0, 0], [[0.006, 0], [0.005, 0.008], [0.011, 0.015], [0.009, 0.022], [0, 0.024]], 14));
  // Above: the wheel, grooved for the rope, on an axle between two bearings; a counterweight on the falling side.
  const wy = top + 0.03 + 0.19, wr = 0.15, wz = (back + zf) / 2, wx = (x0 + x1) / 2; outward(b, [wx, wy, wz], () => { wheel(p, wr, { rim: 0.022, wide: 0.03, spokes: 6, hub: 0.026 }); b.cylinder(p.paint(STEEL), [0, -0.15, 0], [0, 0.15, 0], 0.011, { segments: 12 }); }); for (const e of [-1, 1]) { b.box(iron, [wx - 0.028, top + 0.03, wz + e * 0.12 - 0.015], [wx + 0.028, wy + 0.02, wz + e * 0.12 + 0.015], { bevel: 0.004 }); }
  rope(p, [[wx - wr - 0.004, top, wz], ...many(11, (i): Vec3 => { const a = Math.PI - i / 10 * Math.PI; return [wx + Math.cos(a) * (wr + 0.006), wy + Math.sin(a) * (wr + 0.006), wz]; }), [wx + wr + 0.004, top, wz]], 0.0085); if (hi > lo && hi < y1 + 0.001) rope(p, [[wx - wr - 0.004, hi, wz], [wx - wr - 0.004, y1 + 0.02, wz]], 0.0085);
  // The crank at the height of a hand.
  const kx = (x1 + w / 2) / 2 + 0.004, ky = 1.12; b.box(iron, [kx - 0.05, ky - 0.07, zf - 0.008], [kx + 0.05, ky + 0.07, zf], { bevel: 0.003 }); for (const s of [-1, 1]) for (const e of [-1, 1]) screw(p, [kx + s * 0.038, ky + e * 0.056, zf], 0.005, IRON);
  outward(b, [kx, ky, zf], () => { b.lathe(iron, [0, 0, 0], [[0.034, 0], [0.034, 0.008], [0.02, 0.014], [0.014, 0.05]], 20); b.cylinder(p.paint(STEEL), [0, 0.05, 0], [0, 0.066, 0], 0.01, { segments: 10 }); });
  b.place([kx, ky, zf + 0.054], 0, () => { b.box(iron, [-0.011, -0.012, -0.004], [0.011, 0.15, 0.005], { ...LOOSE, bevel: 0.003 }); outward(b, [0, 0.138, 0.004], () => grip(p, 0.085, 0.017)); }, { roll: num(p.item.crank, 35) });
  // The dial: a half round of brass whose hand tells where supper is.
  const dx = (x0 + x1) / 2, dy = y1 + 0.075, dr = Math.min(0.2, top - dy - 0.03), nums = words(p, 'engraved', [...floors.map((f) => f), ...Array.from({ length: 8 - floors.length % 8 }, () => ' ')], ['#c9a558', '#2b2115'], 0.5 * Math.ceil((floors.length + 1) / 8) * 4, { finish: 'brass', columns: 8 });
  const half = (r: number, z: number): Vec3[] => [...many(25, (i): Vec3 => { const a = i / 24 * Math.PI; return [dx + Math.cos(a) * r, dy + Math.sin(a) * r, z]; })];
  outward(b, [dx, dy, zf - 0.008], () => b.prism(brass, half(dr, 0).map(([x, y]) => [x - dx, dy - y] as const).reverse(), 0, 0.006)); b.tube(brass, half(dr - 0.004, zf), 0.005, { segments: 8 }); b.cylinder(brass, [dx - dr, dy, zf], [dx + dr, dy, zf], 0.005, { segments: 8 });
  const rows = Math.ceil((floors.length + 1) / 8), angle = (i: number): number => 180 - 14 - i * (152 / Math.max(1, floors.length - 1)); floors.forEach((_, i) => { const a = angle(i) * Math.PI / 180; front(b, nums, [dx + Math.cos(a) * dr * 0.76, dy + 0.006 + Math.sin(a) * dr * 0.76, zf - 0.0015], 0.03, 0.03, cell(i, 8, rows)); });
  const a = angle(at) * Math.PI / 180; b.polygon(iron, ([[Math.cos(a) * dr * 0.58, Math.sin(a) * dr * 0.58], [-Math.sin(a) * 0.007, Math.cos(a) * 0.007], [-Math.cos(a) * 0.02, -Math.sin(a) * 0.02 + 0.006], [Math.sin(a) * 0.007, -Math.cos(a) * 0.007]] as const).map(([x, y]): Vec3 => [dx + x, dy + 0.008 + y, zf + 0.004]), { bake: false }); outward(b, [dx, dy + 0.008, zf - 0.004], () => b.lathe(brass, [0, 0, 0], [[0.014, 0], [0.014, 0.008], [0.008, 0.013], [0, 0.014]], 18));
}

/** The case of a doorway with a family's heights in pencil on it: one mark a name and a date, the older ones grey, `fresh` ones green, and the pencil on its string. The opening is `w` wide; leave it out of a wall to be walked through. */
function heightMarks(p: Piece): void {
  const { b, w, h, d } = p, pine = wood(str(p.item.color, '#d8b883'), 'pine'), fw = 0.095, both = p.item.both !== false;
  const post = (s: number): void => { board(p, pine, [s * (w / 2 - fw / 2) - fw / 2, 0, -d / 2], [s * (w / 2 - fw / 2) + fw / 2, h - (both ? fw : 0), d / 2], 0.004, true); };
  if (both) { post(-1); post(1); board(p, pine, [-w / 2, h - fw, -d / 2], [w / 2, h, d / 2], 0.004); } else b.box(p.paint(pine), [-w / 2, 0, -d / 2], [w / 2, h, d / 2], { bevel: 0.004, upright: true });
  const marks = texts(p.item.marks, ['Tom 1981 0.84', 'Ruth 1981 1.12', 'Tom 1983 0.99', 'Ann 1984 0.78', 'Ruth 1985 1.36', 'Tom 1987 1.24', 'Ann 1988 1.05', 'Jo 1991 0.88', 'Ann 1993 1.33', 'Ruth 1992 1.66', 'Jo 1996 1.18', 'Tom 1995 1.75', 'Jo 2004 1.71']), fresh = texts(p.item.fresh, []);
  const x = both ? -w / 2 + fw / 2 : 0, z = d / 2 + 0.0004, wide = (both ? fw : w) - 0.01, put = (list: readonly string[], color: string, hand: string): void => {
    if (list.length === 0) return;
    const said = list.map((m) => { const parts = m.trim().split(' '); return { y: Number(parts.pop()), text: parts.join(' ') }; }), n = said.length, sheet = words(p, `${hand}+left`, said.map((q) => q.text), [String(pine.color), color], 4.4 / n, { finish: 'pine' });
    said.forEach(({ y, text }, i) => { if (!(y > 0.1 && y < h - fw)) throw new Error(`height-marks: "${text}" needs a height in metres at its end, below ${(h - fw).toFixed(2)}`); const lh = wide / 4.4, slope = jitter(p, 0.0012); patch(b, sheet, [x - wide / 2, y + 0.002, z], [wide, 0, 0], [0, lh, 0], cell(i, 1, n)); b.quad(p.paint({ finish: 'paper', color }), [x - wide / 2, y - slope, z + 0.0002], [wide * between(p, 0.62, 1), slope * 2, 0], [0, 0.0014, 0], { bake: false }); });
  };
  put(marks, '#4c4a4a', 'pencil'); put(fresh, '#2c7d46', 'pencil');
  // The edges have gone round and dark at the height of small hands.
  rubbed(p, { finish: 'pine', color: blend(String(pine.color), '#6d4a26', 0.35) }, [x + wide * 0.44, 0.72, z + 0.0001], [0.007, 0, 0], [0, 0.16, 0], { ground: String(pine.color) });
  const nail: Vec3 = [x + wide * 0.36, 1.5, z]; outward(b, nail, () => b.lathe(p.paint(IRON), [0, 0, 0], [[0.0018, 0], [0.0018, 0.012], [0.004, 0.0125], [0, 0.0135]], 8));
  cord(p, [[nail[0], nail[1], z + 0.009], [nail[0] - 0.004, nail[1] - 0.12, z + 0.006], [nail[0] + 0.003, nail[1] - 0.27, z + 0.006]], 0.001, { finish: 'cotton', color: '#d8d0bb' });
  b.place([nail[0] + 0.003, nail[1] - 0.36, z + 0.006], 0, () => { b.cylinder(dyed(p, 'gloss', '#b2452e'), [0, 0.012, 0], [0, 0.092, 0], 0.0037, { segments: 6, bevel: 0 }); b.cylinder(p.paint(wood('#d9bd8c', 'pine')), [0, 0, 0], [0, 0.012, 0], 0.0006, { top: 0.0037, segments: 6, bevel: 0 }); }, { roll: 3 });
}

export const kinds = { 'tortoise-door': tortoiseDoor, 'bread-hatch': breadHatch, dumbwaiter, 'height-marks': heightMarks };
