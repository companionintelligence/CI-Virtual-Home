import type { Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { between, jitter } from '../parts/d/shapes';
import { bit, blend, board, dyed, hoop, letters, many, num, outward, str, wood, IRON, LOOSE } from './make';

/** The outline of an arched hole from its right foot over the top to its left one: `r` half its width, `rise` from where the arch springs to its crown. */
interface Arch { r: number; foot: number; spring: number; rise: number }
const over = ({ r, foot, spring, rise }: Arch, grow = 0, n = 18): Vec2[] => [[r + grow, foot], ...many(n + 1, (i): Vec2 => { const a = i / n * Math.PI; return [Math.cos(a) * (r + grow), spring + Math.sin(a) * (rise + grow)]; }), [-r - grow, foot]];

/**
 * A bread oven of brick from the floor to the ceiling, its mouth at the height of a table: a ledge of slate, a cast-iron door with a year on it and a brass knob gone brown,
 * bricks on end around the arch with a baker's chalk strokes, tie bars, an arch full of logs below and the breast of its chimney above. `open` turns the door, in degrees; then
 * the embers show, and loaves. `flue`: metres that an iron pipe runs forward under the ceiling before it goes up, `flueX` how far it moves to the right on the way.
 */
function breadOven(p: Piece): void {
  const { b, w, d, item } = p, zf = d / 2 - 0.17, zb = -d / 2, color = str(item.color, '#8d5844'), brick = p.paint({ finish: 'brick', color }), top = 1.6, up = Math.min(p.h, p.ceiling), open = num(item.open, 0), n = b.segments(18, 8);
  const mouth: Arch = { r: 0.31, foot: 0.9, spring: 1.08, rise: 0.17 }, hearth: Arch = { r: 0.36, foot: 0.09, spring: 0.4, rise: 0.2 }, x = w / 2;
  // The body: a face with two holes in it, drawn in halves, and the rest as a box.
  const half = [[0, 0], [x, 0], [x, top], [0, top], ...[mouth, hearth].flatMap((a): Vec2[] => { const right = over(a, 0, n).slice(0, n / 2 + 2).reverse(); return [...right.map(([u, v]): Vec2 => [Math.abs(u) < 1e-6 ? 0 : u, v]), [0, a.foot]]; })] as Vec2[];
  b.polygon(brick, half.map(([u, v]): Vec3 => [u, v, zf])); b.polygon(brick, [...half].reverse().map(([u, v]): Vec3 => [-u, v, zf]));
  b.box(brick, [-x, 0, zb], [x, top, zf], { skip: ['S', 'B'], bevel: 0.004 });
  /** The inside of a hole: its cheeks and its vault `deep` metres back, and what closes it. */
  const lined = (a: Arch, z0: number, deep: number, side: string, back: string | null): void => {
    const brush = p.paint({ finish: 'brick', color: side }), ring = [...over(a, 0, n), [a.r, a.foot] as Vec2];
    ring.slice(1).forEach(([u, v], i) => { const [u0, v0] = ring[i]!; b.quad(brush, [u0, v0, z0], [u - u0, v - v0, 0], [0, 0, -deep], { bake: false }); });
    if (back) b.polygon(dyed(p, 'plaster', back), over(a, 0, n).map(([u, v]): Vec3 => [u, v, z0 - deep]), { bake: false });
  };
  const shut = open < 4, set = 0.1;
  lined(mouth, zf, set, blend(color, '#e9e2d2', 0.25), shut ? '#0f0c0a' : null); lined(hearth, zf, 0.5, blend(color, '#1a1310', 0.5), '#0f0c0a');
  if (!shut) {
    // Behind the open door the vault is grey with ash, embers lie to one side, and the last loaves stand in their warmth.
    lined({ ...mouth, r: mouth.r - 0.012, foot: mouth.foot + 0.004 }, zf - set, 1, '#4a3a33', '#1b120e');
    const glow = (c: string) => p.paint({ finish: 'plastic', color: c }, 'shade');
    for (let i = 0; i < 26; i++) b.ellipsoid(i % 3 ? glow(['#ff7a2a', '#ff5a17', '#ffa14a'][i % 3]!) : dyed(p, 'soil', '#2b2320'), [-0.2 + jitter(p, 0.09), mouth.foot + between(p, 0.012, 0.05), zf - set - between(p, 0.35, 0.85)], [between(p, 0.014, 0.03), between(p, 0.01, 0.02), between(p, 0.014, 0.03)], { segments: 7 });
    for (let i = 0; i < 4; i++) b.ellipsoid(dyed(p, 'soil', ['#a5683a', '#93572e', '#b27745', '#9a6034'][i]!), [0.08 + (i % 2) * 0.12, mouth.foot + 0.05, zf - set - 0.2 - (i >> 1) * 0.24], [0.085, 0.058, 0.105], { segments: 14, from: 0.12 });
    p.lamp([0, mouth.foot + 0.17, zf - set - 0.18], num(item.lumens, 260));
  }
  // The door in its iron frame.
  const iron = p.paint({ finish: 'blackMetal', color: '#2d2c2b' }), t = 0.016, leaf = over({ ...mouth, r: mouth.r - 0.014, foot: mouth.foot + 0.012, rise: mouth.rise - 0.012 }, 0, n), zd = zf - set + 0.012;
  b.tube(iron, over(mouth, -0.006, n).map(([u, v]): Vec3 => [u, v, zd]), 0.011, { segments: 6, caps: true });
  b.place([-mouth.r + 0.012, 0, zd + 0.004], -open, () => {
    const at = mouth.r - 0.012, y = mouth.foot + 0.17, cast = { finish: 'blackMetal', color: '#3a3837' } as const;
    outward(b, [at, 0, 0], () => b.prism(iron, leaf.map(([u, v]): Vec2 => [u, -v]), 0, t, { bottom: true }));
    letters(p, { finish: 'steel', color: '#6d6a66' }, str(item.text, '1887'), [at, y, t], 0.085, { thick: 0.17, deep: 0.006 });
    for (const v of [0.075, 0.215]) bit(p, cast, [0, mouth.foot + v - 0.014, t], [at * 0.5, mouth.foot + v + 0.014, t + 0.007], 0.002);
    outward(b, [at + mouth.r * 0.66, mouth.foot + 0.105, t], () => b.lathe(p.paint({ finish: 'brass', color: '#8a6636' }), [0, 0, 0], [[0.02, 0], [0.011, 0.005], [0.009, 0.028], [0.021, 0.038], [0.024, 0.05], [0.016, 0.061], [0, 0.064]], 18));
  });
  // Bricks on end around the arch, dusted, and on them a stroke for every batch, in fives.
  const count = 13, ring = many(count, (i) => { const a = (i + 0.5) / count * Math.PI, u = Math.cos(a) * (mouth.r + 0.062), v = mouth.spring + Math.sin(a) * (mouth.rise + 0.062); return { u, v, roll: Math.atan2(Math.sin(a) / (mouth.rise + 0.062), Math.cos(a) / (mouth.r + 0.062)) * 180 / Math.PI - 90 }; });
  ring.forEach(({ u, v, roll }, i) => b.place([u, v, zf], 0, () => {
    b.box(p.paint({ finish: 'terracotta', color: blend(color, i % 2 ? '#e6dccb' : '#5e3527', i % 2 ? 0.2 : 0.14) }), [-0.0335, -0.058, -0.004], [0.0335, 0.058, 0.012], { bevel: 0.003, occlude: false });
    if (i > 2 && i < 10 && b.quality > 0.6) for (let k = 0; k < 4; k++) { const s = -0.021 + k * 0.0125 + jitter(p, 0.0012); b.place([s, 0.004, 0.0122], 0, () => b.quad(dyed(p, 'plaster', '#efeade'), [-0.0011, -0.026, 0], [0.0022, 0, 0], [0, 0.05 + jitter(p, 0.006), 0], { bake: false }), { roll: i < 9 && k === 3 && i % 2 ? -52 : jitter(p, 5) }); }
  }, { roll }));
  // A ledge of slate worn pale by trays, with flour in its pores.
  board(p, { finish: 'honedStone', color: '#5a5f63' }, [-0.56, mouth.foot - 0.075, zf - 0.02], [0.56, mouth.foot - 0.001, d / 2], 0.006);
  for (let i = 0; i < 9; i++) { const r = between(p, 0.02, 0.07), cx = jitter(p, 0.4), cz = zf + between(p, 0.04, 0.12); b.polygon(dyed(p, 'plaster', blend('#5a5f63', '#f3eee2', between(p, 0.35, 0.8))), many(9, (q): Vec3 => { const a = -q / 9 * Math.PI * 2; return [cx + Math.cos(a) * r * between(p, 0.7, 1.2), mouth.foot - 0.0004, Math.min(d / 2 - 0.004, cz + Math.sin(a) * r * 0.5 * between(p, 0.7, 1.2))]; }), { bake: false }); }
  for (const s of [-1, 1]) board(p, { finish: 'brick', color: blend(color, '#5e3527', 0.2) }, [s * 0.42 - 0.055, mouth.foot - 0.21, zf], [s * 0.42 + 0.055, mouth.foot - 0.076, zf + 0.1], 0.004);
  // Logs with their ends to the front.
  for (let i = 0; i < 13; i++) { const row = i < 5 ? 0 : i < 9 ? 1 : 2, k = i - [0, 5, 9][row]!, r = between(p, 0.05, 0.062), cx = (k - [2, 1.5, 1.5][row]!) * 0.13 + jitter(p, 0.008), cy = hearth.foot + 0.06 + row * 0.112; if (Math.abs(cx) + r > hearth.r - 0.01) continue; b.cylinder(p.paint({ finish: 'bark', color: '#6b5a48' }), [cx, cy, zf - 0.46], [cx, cy, zf - 0.05], r, { segments: 11, caps: false }); outward(b, [cx, cy, zf - 0.05], () => b.lathe(p.paint(wood(blend('#d3ad78', '#b98a55', p.random()), 'pine')), [0, 0, 0], [[r, 0], [r * 0.5, 0.001], [0, 0.001]], 11)); }
  // Two bars with their plates keep the vault from pushing its walls apart.
  for (const y of [1.44, 0.78]) { for (const s of [-1, 1]) if (y > 1 || w > 1.6) { b.cylinder(iron, [s * (y > 1 ? 0 : 0.6), y, zf + 0.014], [s * (x - 0.16), y, zf + 0.014], 0.011, { segments: 7 }); outward(b, [s * (x - 0.16), y, zf], () => b.lathe(iron, [0, 0, 0], [[0.075, 0], [0.075, 0.008], [0.03, 0.02], [0.026, 0.034], [0, 0.036]], 18)); } }
  // The coping of the body, and the breast over the mouth up to the ceiling.
  board(p, { finish: 'brick', color: blend(color, '#5e3527', 0.25) }, [-x, top - 0.065, zf - 0.06], [x, top + 0.004, zf + 0.035], 0.005);
  b.box(brick, [-0.5, top - 0.02, zf - 0.42], [0.5, up, zf + 0.08], { skip: ['T'], bevel: 0.004 });
  b.box(p.paint(IRON), [-0.56, top - 0.03, zf + 0.03], [0.56, top - 0.012, zf + 0.09], LOOSE);
  const run = num(item.flue, 0);
  if (run > 0) {
    // A black pipe with two hangers takes the smoke on to the chimney of the house.
    const r = 0.075, y = up - 0.2, z = zf + 0.08, black = p.paint({ finish: 'blackMetal', color: '#303236' }), to = num(item.flueX, 0);
    // Its elbow turns in a curve wider than the pipe is thick, or its inner side would fold over itself.
    const turn = 0.11, elbow = [0, 30, 60, 90].map((a): Vec3 => [to, y + 0.02 + turn * (1 - Math.cos(a * Math.PI / 180)), z + run - turn * (1 - Math.sin(a * Math.PI / 180))]);
    b.tube(black, [[0, y, z - 0.02], [0, y, z + run * 0.3], [to, y + 0.01, z + run * 0.75], [to, y + 0.02, z + run - turn - 0.06], ...elbow, [to, up + 0.02, z + run]], r, { segments: 16, smooth: 5 });
    outward(b, [0, y, z], () => b.lathe(black, [0, 0, 0], [[r * 1.6, 0], [r * 1.55, 0.012], [r * 1.02, 0.018]], 20)); b.lathe(black, [to, up - 0.022, z + run], [[r * 1.02, 0], [r * 1.6, 0.012], [r * 1.62, 0.02]], 20);
    for (const q of [0.22, 0.8]) { const hx = q < 0.5 ? 0 : to; b.tube(black, many(13, (i): Vec3 => { const a = i / 12 * Math.PI * 2; return [hx + Math.cos(a) * (r + 0.004), y + Math.sin(a) * (r + 0.004) + (q > 0.5 ? 0.012 : 0), z + run * q]; }), 0.005, { segments: 5 }); b.cylinder(black, [hx, y + r, z + run * q], [hx, up, z + run * q], 0.004, { segments: 5 }); }
  }
}

/** A loaf as it left the oven, lying along X: long, round or out of a tin. One picture of a crust, with its cuts, lies over each from above. `kind` 0 to 2. */
function loaf(p: Piece, [x, y, z]: Vec3, kind: number, k = 1): void {
  const { b } = p, [rx, ry, rz] = ([[0.138, 0.1, 0.064], [0.1, 0.104, 0.098], [0.122, 0.112, 0.056]] as const)[kind]!, tone = ['#b87c40', '#a5682f', '#c48e4e'][kind]!, tin = kind === 2, far = 1.9, foot = Math.cos(far);
  b.place([x, y, z], jitter(p, 9) + (p.random() < 0.5 ? 180 : 0), () => b.grid(p.print('cartons:crust', [tone], tin ? 2 : rx / rz, 'paper'), b.segments(14, 8), b.segments(10, 6), (u, v) => {
    const s = u * 2 - 1, t = 1 - v * 2, a = t * far, end = kind === 1 ? Math.sqrt(1 - s * s * 0.985) : Math.pow(1 - Math.pow(Math.abs(s), tin ? 9 : 2.7) * 0.985, tin ? 0.34 : 0.5), flat = tin ? Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.55) : Math.sin(a), high = (Math.cos(a) - foot) / (1 - foot);
    // It rose where it was cut, and less at its ends.
    return [s * rx, ry * Math.pow(high, tin ? 0.62 : 0.86) * (0.45 + 0.55 * end) * (tin ? 1 : Math.pow(end, 0.45)) + 0.0025 * Math.sin(s * 15) * end * high, flat * rz * end];
  }), { scale: k });
}

/** A tall rack of slatted boards that a night's bread cools on, no two boards alike. `full` 0 to 1: how much of it is still there; below, where a small hand reaches, nothing lies when `low` is false. */
function breadRack(p: Piece): void {
  const { b, w, h, d, item } = p, timber = str(item.color, '#b08c5e'), post = p.paint(wood(timber, 'pine')), full = num(item.full, 0.9), rows = Math.max(2, Math.round((h - 0.25) / 0.27)), step = (h - 0.32) / (rows - 1), per = Math.max(1, Math.floor((w - 0.12) / 0.285));
  for (const s of [-1, 1]) { for (const q of [-1, 1]) b.box(post, [s * (w / 2 - 0.021) - 0.021, 0, q * (d / 2 - 0.021) - 0.021], [s * (w / 2 - 0.021) + 0.021, h, q * (d / 2 - 0.021) + 0.021], { bevel: 0.003, upright: true }); for (let i = 0; i < rows; i++) b.box(post, [s * (w / 2 - 0.021) - 0.014, 0.18 + i * step - 0.045, -d / 2 + 0.03], [s * (w / 2 - 0.021) + 0.014, 0.18 + i * step - 0.002, d / 2 - 0.03], { bevel: 0.002 }); }
  b.box(post, [-w / 2 + 0.04, h - 0.09, -d / 2 + 0.008], [w / 2 - 0.04, h - 0.03, -d / 2 + 0.03], { bevel: 0.002 });
  for (let i = 0; i < rows; i++) {
    const y = 0.18 + i * step, slats = 5; for (let q = 0; q < slats; q++) { const z = -d / 2 + 0.05 + (d - 0.1) * q / (slats - 1); b.box(p.paint(wood(blend(timber, '#e8d9bd', 0.15 + p.random() * 0.2), 'pine')), [-w / 2 + 0.005, y, z - 0.026], [w / 2 - 0.005, y + 0.014, z + 0.026], { bevel: 0.002, occlude: false }); }
    if (i === 0 && item.low === false) continue;
    const kind = [0, 1, 0, 2, 1, 0][i % 6]!, deep = d > 0.4 ? 2 : 1;
    for (let r = 0; r < deep; r++) for (let c = 0; c < per; c++) if (p.random() < full) loaf(p, [-w / 2 + 0.06 + (c + 0.5) * (w - 0.12) / per + jitter(p, 0.012), y + 0.0145, deep === 1 ? 0 : (r - 0.5) * d * 0.44 + jitter(p, 0.008)], kind);
  }
}

/** Sacks of flour on a pallet, so that none of them stands on stone: paper with a coloured band, the year's rye below. `n` sacks, `text` on them; one on top is open, its neck rolled down. */
function flourSacks(p: Piece): void {
  const { b, w, d, item } = p, n = Math.max(1, Math.round(num(item.n, 12))), across = Math.max(1, Math.round(w / 0.62)), deep = Math.max(1, Math.round(d / 0.45)), sw = w / across, sd = d / deep, high = 0.155, y0 = 0.125, text = str(item.text, 'RYE'), band = str(item.color, '#3f6187');
  const slat = p.paint(wood('#a98b63', 'pine')); for (let i = 0; i < 5; i++) { const z = -d / 2 + 0.05 + (d - 0.1) * i / 4; b.box(slat, [-w / 2, 0.095, z - 0.05], [w / 2, 0.117, z + 0.05], { bevel: 0.003 }); } for (const s of [-1, 0, 1]) b.box(slat, [s * (w / 2 - 0.05) - 0.045, 0, -d / 2], [s * (w / 2 - 0.05) + 0.045, 0.095, d / 2], { bevel: 0.004 });
  for (let i = 0; i < n; i++) {
    const level = Math.floor(i / (across * deep)), k = i % (across * deep), c = k % across, r = deep - 1 - Math.floor(k / across), x = -w / 2 + (c + 0.5) * sw + jitter(p, 0.014), z = -d / 2 + (r + 0.5) * sd + jitter(p, 0.012), y = y0 + level * (high - 0.012), last = i === n - 1, hw = sw / 2 - 0.012, hd = sd / 2 - 0.008;
    b.place([x, y, z], jitter(p, 2.4), () => {
      b.roundedBox(p.paint({ finish: 'paper', color: blend('#e9e1cd', '#cdbf9f', p.random() * 0.5) }), [-hw, -0.008, -hd], [hw, high - 0.004, hd], 0.05, { segments: 4, puff: 0.02 });
      if (r === deep - 1) { b.quad(p.paint({ finish: 'paper', color: band }), [-hw * 0.72, high * 0.24, hd + 0.0235], [hw * 1.44, 0, 0], [0, high * 0.1, 0], LOOSE); letters(p, { finish: 'paper', color: band }, text, [0, high * 0.6, hd + 0.0265], high * 0.3, { thick: 0.16 }); }
      if (last && item.open !== false) { b.lathe(dyed(p, 'paper', '#ded3b8'), [0, high - 0.02, 0], [[0.12, 0], [0.135, 0.05], [0.142, 0.085], [0.128, 0.09], [0.118, 0.05]], 18); b.lathe(dyed(p, 'plaster', '#f4efe2'), [0, high + 0.02, 0], [[0.12, 0], [0.07, 0.018], [0, 0.026]], 16); b.along([0.02, high + 0.02, 0], [0.15, high + 0.2, 0.03], (l) => { b.cylinder(p.paint(wood('#9a7446')), [0, 0, 0], [0, l, 0], 0.011, { segments: 8 }); }); }
    });
  }
}

/** A girder of riveted plates under the ceiling, bought from a yard that breaks things up: a web, a plate above and one below, angles in its corners, ribs every metre, and holes where something else once was bolted on. `text` is what the yard chalked on it. */
function ironBeam(p: Piece): void {
  const { b, w, h, item } = p, y1 = p.ceiling, y0 = y1 - h, color = str(item.color, '#3b4246'), iron = p.paint({ finish: 'blackMetal', color }), worn = p.paint({ finish: 'blackMetal', color: blend(color, '#8a6a50', 0.22) }), f = 0.07, t = 0.012, e = 0.052, x = w / 2;
  b.box(iron, [-x, y1 - t, -f], [x, y1, f], { bevel: 0.001 }); b.box(iron, [-x, y0, -f], [x, y0 + t, f], { bevel: 0.002 }); b.box(iron, [-x, y0 + t, -0.005], [x, y1 - t, 0.005], { skip: ['T', 'B'] });
  const ribs = Math.max(2, Math.round(w / 1.05)), each = w / ribs, rivets = Math.round(w / 0.13);
  for (const s of [-1, 1]) {
    for (const [a, c] of [[y0 + t, y0 + t + e], [y1 - t - e, y1 - t]] as const) b.box(worn, [-x, a, Math.min(s * 0.005, s * 0.013)], [x, c, Math.max(s * 0.005, s * 0.013)], { bevel: 0.001 });
    for (let i = 1; i < ribs; i++) { const u = -x + i * each; b.box(iron, [u - 0.022, y0 + t + e, Math.min(s * 0.005, s * 0.012)], [u + 0.022, y1 - t - e, Math.max(s * 0.005, s * 0.012)], { bevel: 0.001 }); b.box(iron, [u - 0.005, y0 + t, Math.min(s * 0.012, s * 0.055)], [u + 0.005, y1 - t, Math.max(s * 0.012, s * 0.055)], { bevel: 0.001 }); }
    const small = b.small; b.small = true;
    for (let i = 0; i < rivets; i++) for (const v of [y0 + t + e / 2, y1 - t - e / 2]) { const u = -x + (i + 0.5) * w / rivets; b.cylinder(worn, [u, v, s * 0.013], [u, v, s * 0.02], 0.0105, { segments: 6 }); }
    b.small = small;
  }
  for (let i = 0; i < rivets; i += 2) for (const s of [-1, 1]) { const u = -x + (i + 0.5) * w / rivets; b.cylinder(worn, [u, y0 - 0.006, s * 0.045], [u, y0, s * 0.045], 0.0105, { segments: 6 }); }
  const text = str(item.text, ''); if (text) letters(p, { finish: 'paper', color: '#d9d4c6' }, text, [0.26 * each, (y0 + y1) / 2, 0.0056], h * 0.34, { thick: 0.12 });
}

/** Bricks that somebody kept, side by side on a desk, each of another burning, its hollow upwards and its year in chalk on the end; the last place is swept and waits. `years` says which. */
function keptBricks(p: Piece): void {
  const { b, w, h, d, item } = p, years = Array.isArray(item.years) ? item.years.map(String) : ['1871', '1884', '1888', '1896', '1903', '1911', '1926', '1938'], each = w / (years.length + 1), colors = ['#8e4a36', '#a7654a', '#6f3b31', '#b98a5c', '#5a5560', '#9b5340', '#c09a6a', '#7d4335'];
  years.forEach((year, i) => {
    const high = h - p.random() * 0.005, x = Math.min(0.051, each * 0.47), z = d / 2, clay = p.paint({ finish: 'stucco', color: colors[i % colors.length]! }), ring = (y: number, inset: number): Vec3[] => [[-x + inset, y, z - inset * 1.6], [x - inset, y, z - inset * 1.6], [x - inset, y, -z + inset * 1.6], [-x + inset, y, -z + inset * 1.6]], rims = [ring(high, 0), ring(high, 0.02), ring(high - 0.014, 0.027)];
    b.place([-w / 2 + (i + 0.5) * each, 0, jitter(p, 0.008)], jitter(p, 4), () => {
      b.box(clay, [-x, 0, -z], [x, high, z], { skip: ['T'] });
      for (const [outer, inner] of [[rims[0]!, rims[1]!], [rims[1]!, rims[2]!]] as const) outer.forEach((q, k) => { const n = (k + 1) % 4; b.polygon(clay, [q, outer[n]!, inner[n]!, inner[k]!], { bake: false }); });
      b.polygon(clay, rims[2]!, { bake: false });
      letters(p, { finish: 'paper', color: '#ece8dd' }, year, [0, high * 0.5, z + 0.0008], 0.027, { thick: 0.13 });
    });
  });
}

/** A fingerpost where two lanes meet: a white post with a black foot, and boards that run out to a point. `arms` are `{ text, to }`: what is written on both sides, and the way it points, in degrees from the front of the post, 90 to its right hand. */
function fingerPost(p: Piece): void {
  const { b, h, item } = p, white = p.paint({ finish: 'paintedWood', color: str(item.color, '#e8e5d9') }), black: Surface = { finish: 'paintedWood', color: '#22262a' }, r = 0.05, t = 0.014, arms = (Array.isArray(item.arms) ? item.arms : [{ text: 'THORNHAM 2', to: 80 }, { text: 'GANT 5', to: 300 }]) as { text: string; to: number }[];
  b.box(p.paint(black), [-r - 0.006, 0, -r - 0.006], [r + 0.006, 0.4, r + 0.006], { bevel: 0.006, upright: true }); b.box(white, [-r, 0.4, -r], [r, h - 0.1, r], { skip: ['B'], bevel: 0.005, upright: true }); b.ellipsoid(white, [0, h - 0.055, 0], [0.058, 0.055, 0.058], { segments: 14 });
  arms.forEach(({ text, to }, i) => b.place([0, h - 0.25 - i * 0.2, 0], to - 90, () => {
    const long = 0.24 + text.length * 0.066, line: Vec2[] = [[r - 0.004, -0.078], [long - 0.075, -0.078], [long, 0], [long - 0.075, 0.078], [r - 0.004, 0.078]], middle = (r + long - 0.06) / 2;
    b.polygon(white, line.map(([u, v]): Vec3 => [u, v, t])); b.polygon(white, [...line].reverse().map(([u, v]): Vec3 => [u, v, -t]));
    line.slice(1).forEach(([u, v], k) => { const [u0, v0] = line[k]!; b.polygon(white, [[u0, v0, -t], [u, v, -t], [u, v, t], [u0, v0, t]]); });
    letters(p, black, text, [middle, 0, t + 0.0008], 0.088, { thick: 0.17 }); b.place([0, 0, 0], 180, () => letters(p, black, text, [-middle, 0, t + 0.0008], 0.088, { thick: 0.17 }));
  }));
}

/** The rope of a church bell from the ceiling: hemp, then the thick woollen grip in three colours, then hemp again with its end tied up in a loop. `colors` are those of the grip. */
function bellRope(p: Piece): void {
  const { b, h, item } = p, y1 = p.ceiling, hemp = p.paint({ finish: 'linen', color: str(item.color, '#cdbb96') }), colors = Array.isArray(item.colors) ? item.colors.map(String) : ['#9b3a33', '#ebe4d2', '#3f566c'], n = b.segments(14, 8), grip = Math.min(0.95, h * 0.5), top = y1 - h * 0.2, stripes = 12, each = grip / stripes;
  b.cylinder(p.paint(IRON), [0, y1 - 0.012, 0], [0, y1, 0], 0.045, { segments: n }); hoop(b, p.paint(IRON), [0, y1 - 0.03, 0], 0.018, 0.004, 2, 12, 5);
  b.cylinder(hemp, [0, top, 0], [0, y1 - 0.045, 0], 0.0115, { segments: 8 });
  b.lathe(p.paint({ finish: 'wool', color: colors[0]! }), [0, top - 0.02, 0], [[0.022, 0], [0.018, 0.022], [0.0115, 0.034]], n, 50);
  for (let i = 0; i < stripes; i++) { const y = top - 0.02 - (i + 1) * each, r = 0.023 + (i % 2) * 0.0012; b.lathe(p.paint({ finish: 'wool', color: colors[i % colors.length]! }), [0, y, 0], [[r - 0.002, 0], [r + 0.0015, each * 0.3], [r + 0.0015, each * 0.7], [r - 0.002, each]], n, 50); }
  const low = top - 0.02 - grip, end = y1 - h; b.lathe(p.paint({ finish: 'wool', color: colors[(stripes - 1) % colors.length]! }), [0, low - 0.03, 0], [[0.0115, 0], [0.021, 0.03]], n, 50);
  const turn = 0.028, foot = end + turn + 0.0115, tie = low - (low - foot) * 0.42;
  b.tube(hemp, [[0, low, 0], ...many(9, (i): Vec3 => { const a = i / 8 * Math.PI; return [turn - Math.cos(a) * turn, foot - Math.sin(a) * turn, 0]; }), [turn * 2, tie - 0.03, 0]], 0.0115, { segments: 8, caps: true });
  for (const k of [0, 1, 2]) hoop(b, hemp, [turn, tie - k * 0.02, 0], turn + 0.016, 0.0088, 1, 16, 5);
}

export const kinds = { 'bell-rope': bellRope, 'bread-oven': breadOven, 'bread-rack': breadRack, 'flour-sacks': flourSacks, 'iron-beam': ironBeam, 'kept-bricks': keptBricks, 'finger-post': fingerPost };
