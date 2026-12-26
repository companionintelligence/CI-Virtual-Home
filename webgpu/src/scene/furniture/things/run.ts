import { add, lerp, type Surface, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { jitter } from '../parts/d/shapes';
import { BRASS, cell, cloth, front, IRON, LOOSE, outward, paint, screw, STEEL, str, TAU, wood, words, dyed, hoop, many } from './make';

type Kind = 'gutter' | 'slide' | 'ribs' | 'crutches' | 'loop' | 'ladle';
/** What the gutters of a town are made of. */
const GUTTERS: readonly Surface[] = [{ finish: 'plastic', color: '#39473f' }, { finish: 'copper', color: '#a9714a' }, { finish: 'plastic', color: '#8c3b2b' }, { finish: 'corrugated', color: '#a9b0b2' }, { finish: 'plastic', color: '#5b4334' }];
/** What a level is made of, from the top down, and again from the start where the wall is higher. */
const ORDER: readonly Kind[] = ['gutter', 'slide', 'gutter', 'ribs', 'loop', 'gutter', 'crutches', 'ladle', 'gutter', 'ribs', 'slide', 'gutter', 'loop', 'crutches', 'gutter'];

/**
 * A marble run down a wall, as high as `h` says, out of what trams have carried off: gutter, umbrella ribs, a trombone slide, crutches, a wheel, a ladle that tips. It ends in a brass plate on the floor.
 * `run` lets the marble go, again and again.
 */
function marbleRun(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, z = zw + 0.075, m = 0.0115, step = 0.45, bend = (step - 0.1) / 2, half = w / 2 - bend - 0.03, n = Math.max(1, Math.floor((h - 0.42) / step)), top = h - 0.3, fall = 0.1, track: { at: Vec3; t: number }[] = [];
  const steel = p.paint(STEEL), white = dyed(p, 'plastic', '#c9a53c'), screws = Math.min(120, n * 4 + 4), columns = 10, numbers = words(p, 'paint', many(Math.ceil(screws / columns) * columns, (i) => String(1 + i)), ['#ecd98f', '#25304a'], columns / Math.ceil(screws / columns), { columns }), rows = Math.ceil(screws / columns);
  let time = 0, count = 0;
  const go = (at: Vec3, speed: number): void => { const last = track.at(-1)?.at ?? at; time += Math.hypot(at[0] - last[0], at[1] - last[1], at[2] - last[2]) / speed; track.push({ at, t: time }); };
  // Every part hangs on a bent rod in a screw, and every screw has its number.
  const hold = (x: number, y: number, deep = z): void => {
    b.tube(steel, [[x, y - 0.045, zw + 0.003], [x, y - 0.045, deep - 0.028], [x, y - 0.036, deep - 0.012], [x, y + 0.001, deep]], 0.0028, { segments: 5, smooth: 2 }); screw(p, [x, y - 0.045, zw + 0.0005], 0.0062, count === 0 ? BRASS : STEEL);
    if (count < screws) { const at: Vec3 = [x + 0.026, y - 0.058 + jitter(p, 0.006), zw]; outward(b, at, () => b.lathe(dyed(p, 'paper', '#ecd98f'), [0, 0, 0], [[0.0155, 0], [0.0152, 0.0004], [0, 0.0005]], 20)); front(b, numbers, [at[0], at[1], zw + 0.0008], 0.021, 0.021, cell(count, columns, rows)); } count++;
  };
  /** A channel with a round bottom along a line, open at the top. */
  const channel = (brush: typeof white, from: Vec3, to: Vec3, r = 0.04, wall = 0.003): void => { const arc = (k: number, s: number): Vec2[] => many(13, (i): Vec2 => { const a = Math.PI + (s > 0 ? i : 12 - i) / 12 * Math.PI; return [Math.cos(a) * k, Math.sin(a) * k + r]; }); b.sweep(brush, [...arc(r, -1).map(([x, y]): Vec2 => [x, y]), ...arc(r - wall, 1)], [from, to]); };
  const levelAt = (i: number): number => top - i * step;
  // The start: an ear trumpet, sawn off, with a clothes peg for a gate.
  { const y = levelAt(0) + 0.03, x = -half - 0.02; b.place([x, y + 0.012, z], 0, () => { b.lathe(p.paint(BRASS), [0, 0, 0], [[0.016, 0], [0.017, 0.05], [0.026, 0.095], [0.043, 0.13], [0.062, 0.152], [0.065, 0.154]], 30); b.lathe(dyed(p, 'brass', '#9a7a3c'), [0, 0, 0], [[0.064, 0.1545], [0.06, 0.1515], [0.041, 0.129], [0.024, 0.094], [0.0145, 0.05], [0.0145, 0]], 30); }, { roll: 24 });
    for (const s of [-1, 1]) b.along([x + 0.012, y + 0.006, z + s * 0.006 + 0.016], [x + 0.034, y + 0.026, z + s * 0.009 + 0.062], (l) => b.box(p.paint(wood('#d9b684', 'pine')), [-0.0045, 0, -0.0035], [0.0045, l * 1.35, 0.0035], { ...LOOSE, bevel: 0.001 })); track.push({ at: [x + 0.006, y + 0.03, z], t: 0 }); time = 1.2; hold(x - 0.02, y + 0.06); }
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? -1 : 1, y0 = levelAt(i), kind = ORDER[i % ORDER.length]!, a: Vec3 = [-s * half, y0, z], e: Vec3 = [s * half, y0 - fall, z], at = (t: number, up = 0, out = 0): Vec3 => add(lerp(a, e, t), [0, up, out]), fast = 0.85 + (i % 5) * 0.08;
    const bed = (from: number, to: number, tone = i): void => { channel(p.paint(GUTTERS[tone % GUTTERS.length]!), at(from), at(to)); };
    if (kind === 'gutter') { bed(-0.02, 0.62); channel(p.paint(GUTTERS[(i + 2) % GUTTERS.length]!), at(0.6, -0.004), at(1.02, -0.004), 0.044); for (const t of [0.06, 0.36, 0.61, 0.94]) hold(at(t)[0], at(t)[1]); go(at(0, 0.002 + m), fast); go(at(1, 0.002 + m), fast); if (i === 8) b.place(add(at(0.3), [0, -0.019, 0.012]), 0, () => b.box(p.paint(cloth('#6d1f22', 'linen')), [-0.045, -0.006, -0.032], [0.045, 0.006, 0.032], { ...LOOSE, bevel: 0.0015 }), { roll: 17 }); }
    else if (kind === 'slide') {
      // Two tubes within two others; the bow has been turned down so that a marble may leave.
      const brass = p.paint(BRASS), dull = dyed(p, 'brass', '#a98a4c'), up = -0.006; for (const q of [-1, 1]) { b.tube(p.paint({ finish: 'chrome' }), [at(-0.02, up, q * 0.0125), at(0.5, up, q * 0.0125)], 0.0062, { segments: 12 }); b.tube(brass, [at(0.3, up, q * 0.0125), at(0.965, up, q * 0.0125)], 0.0076, { segments: 12 }); b.tube(brass, [at(0.963, up, q * 0.0125), at(0.99, up - 0.01, q * 0.0125), at(1.007, up - 0.03, q * 0.0125), at(1.012, up - 0.05, q * 0.0125)], 0.0076, { segments: 12, smooth: 3 }); b.tube(dull, [at(0.295, up, q * 0.0125), at(0.315, up, q * 0.0125)], 0.0092, { segments: 12 }); }
      b.tube(brass, [at(1.012, up - 0.05, -0.0125), at(1.013, up - 0.06, -0.008), at(1.013, up - 0.064, 0), at(1.013, up - 0.06, 0.008), at(1.012, up - 0.05, 0.0125)], 0.0076, { segments: 12, smooth: 3 }); for (const t of [0.03, 0.34]) b.tube(brass, [at(t, up - 0.01, -0.0125), at(t, up - 0.016, 0), at(t, up - 0.01, 0.0125)], 0.0032, { segments: 7, smooth: 3 }); for (const t of [0.12, 0.5, 0.88]) hold(at(t)[0], at(t)[1] - 0.012); go(at(0, 0.0066), fast); go(at(0.3, 0.0085), fast); go(at(1, 0.0085), fast * 1.2);
    } else if (kind === 'ribs') {
      const dark = dyed(p, 'blackMetal', '#5b5e60'); for (const q of [-1, 1]) for (let k = 0; k < 4; k++) { const t0 = k / 4 - 0.02, t1 = (k + 1) / 4 + 0.02, bow = 0.004; b.tube(dark, [at(t0, 0, q * 0.0085), at((t0 + t1) / 2, bow - 0.004, q * 0.0085), at(t1, 0, q * 0.0085)], 0.0021, { segments: 5, smooth: 3 }); b.ellipsoid(p.paint(STEEL), at(t1, 0, q * 0.0085), [0.0036, 0.0036, 0.0036], { segments: 7 }); }
      for (let k = 0; k <= 4; k++) b.tube(dark, [at(k / 4, 0, -0.011), at(k / 4, -0.006, 0), at(k / 4, 0, 0.011)], 0.002, { segments: 5, smooth: 2 });
      for (const t of [0.02, 0.5, 0.98]) hold(at(t)[0], at(t)[1] - 0.002); go(at(0, 0.0106), fast); go(at(1, 0.0106), fast);
    } else if (kind === 'crutches') {
      // Two crutches, foot to foot like a bridge, with a length of curtain rail laid over them.
      channel(white, at(-0.02, -0.001), at(1.02, -0.001), 0.013, 0.0016); const alu = dyed(p, 'aluminium', '#c5c9cb'), grey = dyed(p, 'plastic', '#54595e'); for (const q of [0, 1]) { const far = q ? 1 : 0, dir = q ? -1 : 1, u = (t: number, up = 0, out = 0): Vec3 => at(far + dir * t, up - 0.014, out), sx = s * dir; b.tube(alu, [u(0.17), u(0.46)], 0.0095, { segments: 12 }); b.tube(alu, [u(0.02), u(0.2)], 0.0115, { segments: 12 }); b.tube(dyed(p, 'rubber', '#2b2b2c'), [u(0.455), u(0.485), u(0.498)], 0.0145, { segments: 12, taper: (t) => 1 + 0.25 * t });
        for (let k = 0; k < 5; k++) b.ellipsoid(p.paint(IRON), u(0.2 + k * 0.022, 0, 0.0088), [0.0026, 0.0026, 0.0012], { segments: 7 }); const g = u(0.14); b.tube(grey, [g, add(g, [0, -0.03, 0]), add(g, [sx * 0.004, -0.1, 0])], 0.0125, { segments: 10 }); const c = u(0.0); for (const f of [1, -1]) b.grid(grey, 14, 3, (a2, v) => { const a3 = -0.7 + (a2 - 0.5) * 4.4 * f, r = 0.0385 + f * 0.0015; return [c[0] + (v - 0.5) * 0.045 * sx, c[1] - 0.038 + Math.sin(a3) * r, z + Math.cos(a3) * r]; }); }
      for (const t of [0.1, 0.42, 0.58, 0.9]) hold(at(t)[0], at(t)[1] - 0.024); go(at(0, m), fast); go(at(1, m), fast);
    } else if (kind === 'loop') {
      // The rim of a child's wheel, stood upright; a net beneath, because of the toast.
      const mid = 0.46, r = 0.15, c = at(mid, r + 0.004, 0.012); bed(-0.02, mid + 0.02, 0); channel(p.paint(GUTTERS[1]!), at(mid - 0.02, 0, 0.028), at(1.02, 0, 0.028));
      b.place(c, 0, () => outward(b, [0, 0, 0], () => { b.lathe(p.paint({ finish: 'chrome' }), [0, 0, 0], [[r - 0.004, -0.017], [r + 0.012, -0.017], [r + 0.013, 0.017], [r - 0.004, 0.017], [r, 0.012], [r, -0.012], [r - 0.004, -0.017]], 56, 30); for (let k = 0; k < 20; k++) { const v = k / 20 * TAU; b.cylinder(p.paint(IRON), [Math.cos(v) * (r - 0.0002), 0, Math.sin(v) * (r - 0.0002)], [Math.cos(v) * (r - 0.004), 0, Math.sin(v) * (r - 0.004)], 0.0022, { segments: 5, bevel: 0 }); } }));
      const net = p.paint(cloth('#3f6e63')), nx = c[0], ny = at(mid)[1] - 0.09, row = (k: number, y: number): Vec3[] => many(16, (q): Vec3 => [nx + Math.cos(q / 16 * TAU) * 0.1 * k, y, z + 0.035 + Math.sin(q / 16 * TAU) * 0.1 * k]); hoop(b, steel, [nx, ny, z + 0.035], 0.1, 0.003); b.cylinder(steel, [nx, ny, zw], [nx, ny, z - 0.063], 0.003, { segments: 6 }); for (const [k, y] of [[0.88, 0.05], [0.66, 0.095], [0.34, 0.12]] as const) hoop(b, net, [nx, ny - y, z + 0.035], 0.1 * k, 0.0009, 1, 16); for (let q = 0; q < 16; q++) b.tube(net, [1, 0.88, 0.66, 0.34, 0.02].map((k, j): Vec3 => row(k, ny - [0, 0.05, 0.095, 0.12, 0.128][j]!)[(q + j) % 16]!), 0.0009, { segments: 3 }); b.ellipsoid(dyed(p, 'gloss', '#2f5f9a'), [nx + 0.02, ny - 0.114, z + 0.03], [m, m, m], { segments: 12 });
      for (const t of [0.05, 0.3, 0.7, 0.95]) hold(at(t)[0], at(t)[1]); hold(nx, c[1] + r + 0.058, c[2] + 0.002);
      go(at(0, m + 0.002), fast); for (let k = 0; k <= 20; k++) { const v = k / 20, q = -Math.PI / 2 + v * TAU * s; go([c[0] + Math.cos(q) * (r - m), c[1] + Math.sin(q) * (r - m), z + v * 0.028], 1.25 - 0.5 * Math.sin(v * Math.PI)); } go(at(1, m + 0.002, 0.028), fast * 1.3);
    } else {
      // A soup ladle on one screw, with a nut for a counterweight: it thinks, and then it tips.
      bed(0.16, 1.02, 1); const q = at(0.05, -0.02), pan = p.paint(p.own('brushedSteel', '#c3c6c8')); b.place(q, 0, () => { b.lathe(pan, [0, 0, 0], [[0, -0.036], [0.026, -0.03], [0.041, -0.014], [0.046, 0.006], [0.0475, 0.007]], 26); b.lathe(dyed(p, 'brushedSteel', '#9da1a4'), [0, 0, 0], [[0.0475, 0.0072], [0.045, 0.006], [0.039, -0.013], [0.024, -0.028], [0, -0.033]], 26); b.tube(pan, [[-s * 0.044, 0.004, 0], [-s * 0.07, 0.03, -0.004], [-s * 0.1, 0.09, -0.012], [-s * 0.125, 0.19, -0.016]], 0.0052, { segments: 8, smooth: 3 }); hoop(b, pan, [-s * 0.125, 0.202, -0.016], 0.012, 0.0036, 2, 9); outward(b, [-s * 0.112, 0.13, -0.022], () => b.cylinder(p.paint(IRON), [0, 0, 0], [0, 0.014, 0], 0.013, { segments: 6 })); b.cylinder(steel, [-s * 0.076, 0.04, -0.075], [-s * 0.076, 0.04, 0.012], 0.0032, { segments: 7 }); }, {}); for (const t of [0.22, 0.58, 0.94]) hold(at(t)[0], at(t)[1]);
      go(add(q, [0, -0.02, 0]), 0.6); time += 2.6; track.push({ at: add(q, [0, -0.02, 0]), t: time }); go(add(q, [s * 0.05, 0.022, 0]), 0.25); go(at(0.18, m + 0.002), 0.4); go(at(1, m + 0.002), fast);
    }
    // Around the corner and back: a clear hose, or a strip of curtain rail that the marble leans on.
    if (i + 1 < n) {
      const y1 = levelAt(i + 1), c: Vec3 = [s * half, (y0 - fall + y1) / 2 + m, z], r = (y0 - fall - y1) / 2, round = (k: number, q: number): Vec3 => [c[0] + s * Math.sin(q * Math.PI) * k, c[1] + Math.cos(q * Math.PI) * k, z], from = kind === 'loop' ? 0.028 : 0;
      if (i % 3 !== 1) { b.tube(p.paint({ finish: 'gloss', color: i % 2 ? '#7fb08a' : '#6f9fc0' }, 'glass'), many(13, (k) => add(round(r, k / 12), [0, 0, from * (1 - k / 12)])), 0.0175, { segments: 10 }); for (const k of [0, 1]) b.tube(p.paint(paint(i % 2 ? '#b23b2c' : '#2f5f8a')), [round(r, k * 0.98), round(r, k * 0.98 + 0.02)], 0.0188, { segments: 12 }); }
      else for (const q of [0, 1]) b.grid(white, 26, 3, (u, v) => { const t = q ? 1 - u : u, side = (v - 0.5) * 0.034, up = r + m + 0.001 - 4 * Math.pow(v - 0.5, 2) * 0.007 + q * 0.0018, g = round(up, s > 0 ? t : 1 - t); return [g[0], g[1], z + side + from * (1 - (s > 0 ? t : 1 - t))]; });
      hold(c[0] + s * (r + 0.004), c[1] + 0.03); for (let k = 1; k <= 8; k++) go(add(round(r, k / 8), [0, 0, from * (1 - k / 8)]), 0.75);
    }
  }
  const s = n % 2 ? 1 : -1, end: Vec3 = [s * half, levelAt(n - 1) - fall, z];
  // The plate: its felt worn through in the middle, a dent for every report.
  const px = end[0] + s * 0.09, pz = Math.min(d / 2 - 0.17, z + 0.12), y = 0; b.place([px, y, pz], 0, () => { b.lathe(p.paint(BRASS), [0, 0, 0], [[0.1, 0], [0.105, 0.004], [0.14, 0.012], [0.162, 0.03], [0.168, 0.031], [0.168, 0.034], [0.16, 0.0335], [0.137, 0.0155], [0.128, 0.013]], 48, 30); const felt = p.paint(cloth('#2f6b45', 'velvet')); b.lathe(felt, [0, 0, 0], [[0.13, 0.012], [0.13, 0.0142], [0.03, 0.0142]], 40); b.lathe(dyed(p, 'brass', '#a08142'), [0, 0, 0], [[0.031, 0.0144], [0, 0.0138]], 20); });
  b.tube(p.paint({ finish: 'gloss', color: '#dfe8e4' }, 'glass'), [add(end, [0, m, 0]), add(end, [s * 0.045, m - 0.01, 0.004]), add(end, [s * 0.078, m - 0.045, 0.012]), add(end, [s * 0.09, m - 0.11, 0.022]), [px, Math.max(0.12, end[1] * 0.45), (z + pz) / 2 + 0.01], [px, 0.09, pz - 0.03]], 0.0175, { segments: 10, smooth: 6 }); hold(end[0] + s * 0.045, end[1] - 0.03);
  go([px, 0.06, pz - 0.03], 0.9); for (let k = 0; k <= 26; k++) { const q = k / 26, a = q * TAU * 3.2; go([px + Math.cos(a) * 0.115 * (1 - q * 0.86), 0.0145 + m, pz + Math.sin(a) * 0.115 * (1 - q * 0.86)], 0.55 * (1 - q * 0.7)); } time += 7; track.push({ at: track.at(-1)!.at, t: time });
  const color = str(p.item.color, '#2f8f55'), rest = track.at(-1)!.at; if (p.item.run === true) b.roll(p.zone, track, m, color); else b.ellipsoid(dyed(p, 'gloss', color), rest, [m, m, m], { segments: 14 });
}

export const kinds = { 'marble-run': marbleRun };
