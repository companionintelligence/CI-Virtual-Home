import { cross, curve, scale, unit, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { GOLDEN, SHAPES, blade, greens, sheet, thinLeaf } from '../d/plants';
import { LOOSE, TAU, add, around, between, blend, jitter, spread, varied } from '../d/shapes';
import { CLAY, CRACK, EARTH, NOTCHED, OVAL, POINTED, STEEL, WET, WHITE, WOOD, bead, crumbs, drawn, flowerpot, framed, herb, leaf, mound, packet, shoot, stake, stem, trefoil, trowel, twine, variant, type Edge } from './garden2';
import { BEDS, POTS, cracked, sensor } from './garden3';

const SIDES = [1, -1] as const, one = (list: readonly ((p: Piece) => void)[]) => (p: Piece): void => (list[variant(p) - 1] ?? list[0]!)(p);

/** Drops that cling to a wall of the color `on`, round the axis at the origin: [heading in degrees, height, size]. Each is darker than the wall and holds a glint; every third has run and left a track. */
function drops(p: Piece, on: string, r: (y: number) => number, list: readonly Vec3[]): void {
  const { b } = p, water = p.paint({ finish: 'gloss', color: blend(on, '#1d2a30', 0.34) }), track = p.paint({ finish: 'gloss', color: blend(on, '#1d2a30', 0.14) }), glint = p.paint({ finish: 'gloss', color: blend(on, '#ffffff', 0.86) }), n = b.segments(9, 6);
  list.forEach(([deg, y, s], k) => {
    const a = deg * TAU / 360, at = (across: number, up: number, out: number): Vec3 => { const q = r(y + up) + out, t = a + across / q; return [Math.sin(t) * q, y + up, Math.cos(t) * q]; }, fan = (count: number): [number, number, number][] => Array.from({ length: count }, (_, i) => [0, 1 + i, 1 + (i + 1) % count]);
    const ring = (x: number, up: number, size: number, out: number, count: number): Vec3[] => Array.from({ length: count }, (_, i) => { const t = i / count * TAU, u = Math.sin(t); return at(x + Math.cos(t) * size * (0.8 - 0.24 * u), up + u * size * (u > 0 ? 1.6 : 0.95), out); });
    b.mesh(water, [at(0, -s * 0.3, s * 0.6), ...ring(0, 0, s, 0.0002, n)], fan(n), 180);
    b.mesh(glint, [at(-s * 0.28, s * 0.3, s * 0.62), ...ring(-s * 0.28, s * 0.3, s * 0.24, s * 0.56, 5)], fan(5), 180); b.mesh(glint, [at(-s * 0.35, -s * 0.72, s * 0.3), at(0, -s * 0.9, s * 0.2), at(s * 0.42, -s * 0.62, s * 0.36), at(0, -s * 0.66, s * 0.46)], [[0, 1, 3], [1, 2, 3]], 180);
    if (k % 3 === 0) b.mesh(track, [at(-s * 0.3, s, 0.0003), at(s * 0.3, s, 0.0003), at(s * 0.18, s * 7, 0.0003), at(-s * 0.14, s * 7, 0.0003)], [[0, 1, 2], [0, 2, 3]], 180);
  });
}

/** A gardener's can of galvanized sheet: a rolled rim, a hood over the front half, a hoop to carry it by. */
function zincCan(p: Piece): void {
  const { b } = p, tagged = variant(p) === 2, metal: Surface = { finish: 'brushedSteel', color: '#adb5b7' }, zinc = p.paint(metal), r = 0.087, h = 0.19;
  b.place([-0.097, 0, -0.008], -14, () => {
    b.lathe(zinc, [0, 0, 0], [[r, 0], [r, 0.011], [r * 0.965, 0.016], [r * 0.965, 0.058], [r * 0.992, 0.063], [r * 0.965, 0.068], [r * 0.965, h - 0.016], [r * 1.03, h - 0.009], [r * 1.02, h - 0.001], [r * 0.95, h - 0.003], [r * 0.95, h * 0.6]], 24, 34);
    mound(b, p.paint({ finish: 'gloss', color: '#46545a' }), [0, h * 0.62, 0], r * 0.95, 0, 24);
    const hood = (u: number, v: number): Vec3 => { const a = (u - 0.5) * Math.PI; return [0.012 + Math.cos(a) * (r - 0.012) * (1 - v), h - 0.003 + 0.02 * Math.sin(v * Math.PI / 2) * Math.sqrt(Math.max(0, Math.cos(a))), -Math.sin(a) * r * 0.97]; };
    b.grid(zinc, 10, 2, hood); b.grid(zinc, 2, 10, (u, v) => hood(v, u)); stem(b, zinc, Array.from({ length: 11 }, (_, i) => hood(i / 10, 1)), 0.003, 1);
    b.tube(zinc, [[0.065, 0.04, 0], [0.125, 0.112, 0], [0.187, 0.19, 0], [0.23, 0.242, 0], [0.258, 0.268, 0]], 0.0235, { segments: 12, caps: false, taper: (t) => 1 - 0.55 * t });
    b.tube(zinc, [[0.087, 0.166, 0], [0.17, 0.172, 0]], 0.0045, { segments: 6, caps: false });
    b.along([0.251, 0.262, 0], [0.291, 0.289, 0.004], () => {
      b.lathe(p.paint(tagged ? metal : { finish: 'brass' }), [0, 0, 0], [[0.0118, 0], [0.013, 0.012], [0.0285, 0.034], [0.03, 0.038], [0.029, 0.041], [0, 0.0455]], 16, 40);
      const hole = p.paint({ finish: 'rubber', color: '#24221f' });
      for (const [n, q] of [[1, 0], [6, 0.0095], [11, 0.02]] as const) for (let i = 0; i < b.segments(n, 1); i++) { const a = i / b.segments(n, 1) * TAU + q * 40; b.quad(hole, [Math.sin(a) * q - 0.0014, 0.0461 - q * 0.155, Math.cos(a) * q + 0.0014], [0.0028, 0, 0], [0, 0, -0.0028], { bake: false }); }
    });
    b.tube(zinc, [[0.059, h + 0.008, 0], [0.057, 0.262, 0], [0.033, 0.323, 0], [-0.017, 0.35, 0], [-0.071, 0.322, 0], [-0.105, 0.25, 0], [-0.112, 0.17, 0], [-0.087, 0.085, 0]], 0.0075, { segments: 7, smooth: 3, caps: false });
    b.place([0, 0, 0], 14, () => drops(p, '#8f9899', () => r * 0.966, [[-38, 0.145, 0.005], [-24, 0.105, 0.0038], [-12, 0.15, 0.0042], [31, 0.128, 0.0055], [44, 0.09, 0.004], [22, 0.045, 0.0036], [58, 0.15, 0.0045], [-52, 0.088, 0.0046], [12, 0.034, 0.003]]));
    if (tagged) b.place([0, 0.108, 0], 14, () => {
      const n = 14, q = r * 0.966 + 0.0014, on = (u: number, y: number, out: number): Vec3 => [Math.sin(u / q) * (q + out), y, Math.cos(u / q) * (q + out)], rim = (k: number, out: number): Vec3[] => Array.from({ length: n }, (_, i) => on(Math.cos(i / n * TAU) * k, Math.sin(i / n * TAU) * k, out));
      b.mesh(p.paint({ finish: 'paper', color: '#efece2' }), [on(0, 0, 0), ...rim(0.0135, 0), ...rim(0.0142, -0.0016)], Array.from({ length: n }, (_, i): [number, number, number][] => { const j = (i + 1) % n; return [[0, 1 + i, 1 + j], [1 + i, 1 + n + i, 1 + n + j], [1 + i, 1 + n + j, 1 + j]]; }).flat(), 30);
    });
  });
}

/** A slender can for plants indoors, its body about the origin and its spout toward +x. */
function slenderCan(p: Piece, look: Surface, round = 20, smooth = 3): void {
  const { b } = p, coat = p.paint(look), r = 0.046, thin = round > 12 ? 7 : 5;
  b.lathe(coat, [0, 0, 0], [[r * 0.95, 0], [r, 0.004], [r * 0.98, 0.06], [r * 0.84, 0.136], [r * 0.76, 0.146], [0.019, 0.151], [0.0195, 0.165], [0.0165, 0.165], [0.016, 0.15]], round, 40);
  const dark = p.paint({ finish: 'gloss', color: '#20282a' }); b.lathe(dark, [0, 0.152, 0], [[0.0165, 0], [0, 0]], round); b.polygon(dark, Array.from({ length: 6 }, (_, i): Vec3 => [0.206, 0.25 + Math.cos(i / 6 * TAU) * 0.0034, Math.sin(i / 6 * TAU) * 0.0034]), { bake: false });
  b.tube(coat, [[0.036, 0.022, 0], [0.076, 0.03, 0], [0.105, 0.07, 0], [0.12, 0.13, 0], [0.136, 0.2, 0], [0.168, 0.243, 0], [0.206, 0.25, 0]], 0.0092, { segments: thin, smooth, caps: false, taper: (t) => 1 - 0.62 * Math.sqrt(t) });
  b.tube(coat, [[0.022, 0.147, 0], [0.024, 0.21, 0], [-0.004, 0.268, 0], [-0.056, 0.284, 0], [-0.1, 0.25, 0], [-0.112, 0.18, 0], [-0.088, 0.105, 0], [-0.042, 0.066, 0]], 0.0038, { segments: thin - 1, smooth, caps: false });
}
function indoorCan(p: Piece): void {
  const { b } = p;
  b.place([-0.052, 0, 0], 0, () => {
    const look = { finish: 'paint', color: p.item.color ?? '#2c4a36' } as const;
    slenderCan(p, look);
    drops(p, look.color, (y) => 0.046 * (y < 0.06 ? 0.99 : 0.98 - 1.84 * (y - 0.06)), [[-30, 0.1, 0.0042], [-8, 0.072, 0.0034], [24, 0.112, 0.0045], [36, 0.05, 0.0036], [4, 0.12, 0.003]]);
    // The tag hangs in the handle by a loop of string.
    const string = p.paint({ finish: 'linen', color: '#b9a57e' });
    for (const [x, z] of [[-0.038, 0.008], [-0.0465, -0.006]] as const) stem(b, string, [[x, 0.24, 0.0037], [x * 0.98 - 0.002, 0.264, z], [-0.044, 0.2885, 0]], 0.0011, 1);
    b.place([-0.043, 0.248, 0.005], 4, () => {
      const x = 0.0175, card: Vec2[] = [[-x, -0.064], [x, -0.064], [x, -0.008], [0.009, 0], [-0.009, 0], [-x, -0.008]], pencil = p.paint({ finish: 'paper', color: '#6f6d6a' });
      for (const s of SIDES) b.polygon(p.paint({ finish: 'paper', color: '#e9dfc8' }), (s > 0 ? card : [...card].reverse()).map(([a, y]) => [a, y, 0]), { bake: false });
      for (const [i, [a, y]] of ([[-0.0105, -0.026], [0, -0.0255], [0.0108, -0.0265], [-0.0095, -0.047], [0.0015, -0.0465]] as const).entries()) for (const [u, v, l, t] of [[-0.0022, 0.0034, 0.0044, -0.85], [0.0019, 0.0042, 0.0098, 0.42]] as const) { const q = t + 0.05 * Math.sin(i * 3); b.quad(pencil, [a + u - Math.sin(q) * l / 2 - 0.0009, y + v - Math.cos(q) * l / 2, 0.0011], [0.0018 * Math.cos(q), -0.0018 * Math.sin(q), 0], [Math.sin(q) * l, Math.cos(q) * l, 0], { bake: false }); }
    }, { roll: -4 });
  });
}

/** A young tomato, pepper, kale or bean, `tall` high. */
function youngPlant(p: Piece, at: Vec3, kind: number, tall: number): void {
  const { b } = p, turn = p.random() * TAU, stalk = thinLeaf(p, ['#7f9b58', '#6f934a', '#a9bd8f', '#7fa352'][kind]!), green = greens(p, ['#578243', '#3f7a35', '#5c7f6a', '#5f9b3e'][kind]!, 3, 0.1);
  if (kind === 1) { herb(p, at, green, { stems: 1, tall, lean: 0.05, droop: 0.05, pairs: 4, size: 0.058, wide: 0.46, edge: OVAL, r: 0.0024, foot: 0 }); return; }
  if (kind === 2) {
    const frill: Edge = [[0.42, 0.1], [0.82, 0.22], [0.7, 0.36], [1, 0.5], [0.78, 0.66], [0.8, 0.86]];
    for (let i = 0; i < b.segments(6, 5); i++) { const on = { at: add(at, around(turn + i * GOLDEN, 0.003, 0)), heading: turn + i * GOLDEN, tilt: 0.15 + 0.13 * i, droop: 0.35, length: 0.048 - 0.003 * i }, put = sheet(on); leaf(b, stalk, { ...on, width: 0.006, fold: 0.7 }); leaf(b, green[i % 3]!, { at: put(0, 0.9), heading: on.heading, tilt: on.tilt + 0.25, droop: 0.75, length: 0.058 - 0.004 * i, width: 0.042, fold: 0.42, edge: frill }); }
    return;
  }
  const top = shoot(b, stalk, { at, heading: turn, tilt: 0.03, droop: 0.1, length: tall * 0.88 }, 0.0026, 2), on = (t: number): Vec3 => add(at, scale(add(top.at(-1)!, scale(at, -1)), t));
  if (kind === 3) { for (const s of [0, Math.PI]) leaf(b, green[0]!, { at: on(0.6), heading: turn + s, tilt: 0.95, droop: 0.7, length: 0.056, width: 0.05, edge: POINTED }); trefoil(b, green[1]!, on(1), turn + 1.4, 0.75, 0.042, POINTED, 0.86); trefoil(b, green[2]!, on(0.94), turn + 4.4, 1, 0.034, POINTED, 0.86); return; }
  for (let i = 0; i < 4; i++) {
    const heading = turn + i * GOLDEN, rib = { at: on(0.42 + 0.19 * i), heading, tilt: 0.95 - 0.14 * i, droop: 0.7, length: 0.056 - 0.005 * i }, put = sheet(rib);
    leaf(b, stalk, { ...rib, width: 0.004, fold: 0.7 });
    for (const [v, s] of [[0.5, 1], [0.55, -1], [0.95, 0]] as const) leaf(b, green[(i + s + 3) % 3]!, { at: put(0, v), heading: heading + s * 1.1, tilt: rib.tilt + 0.35, length: s ? 0.025 : 0.032, width: s ? 0.017 : 0.022, edge: NOTCHED });
  }
}

function plantTray(p: Piece): void {
  const { b } = p, wood = p.paint({ finish: 'pine', color: '#a9865a' });
  framed(b, wood, 0.51, 0.31, 0, 0.042, 0.012); b.quad(p.paint({ finish: 'pine', color: '#8f7049' }), [-0.243, 0.005, 0.143], [0.486, 0, 0], [0, 0, -0.286]);
  for (let i = 0; i < 8; i++) {
    const kind = [0, 1, 2, 3, 2, 3, 0, 1][i]!, x = ((i % 4) - 1.5) * 0.117 + jitter(p, 0.003), z = i < 4 ? -0.07 : 0.068, pot = flowerpot(p, [x, 0.005, z], 0.043, 0.066, { segments: b.quality < 0.75 ? 12 : 10, look: { finish: 'clay', color: varied(p, '#b8704e', 0.07) } });
    youngPlant(p, pot.at, kind, i < 4 ? 0.125 : 0.1);
    stake(p, add(pot.at, [0.017, -0.012, 0.022]), jitter(p, 8), 0.02, 0.064, { finish: 'paper', color: '#ebe8df' }, { t: 0, draw: (z1) => drawn(p, (['tomato', 'pepper', 'kale', 'bean'] as const)[kind]!, [0, 0.05, z1], 0.0072) });
  }
}

/** Seedlings under a light bar with its timer. */
function lightTray(p: Piece): void {
  const { b } = p, black = p.paint({ finish: 'plastic', color: '#232527' }), alloy = p.paint({ finish: 'aluminium', color: '#c4c6c4' }), steel = p.paint(STEEL), x0 = -0.045, w = 0.36, z0 = -0.02, green = greens(p, '#69a745', 3, 0.1), cable = p.paint({ finish: 'rubber', color: '#8d9092' });
  b.box(alloy, [x0 - 0.205, 0.238, z0 - 0.024], [x0 + 0.205, 0.251, z0 + 0.024], { bevel: 0.003, bake: false }); b.box(p.paint({ finish: 'gloss', color: '#ffe3b4' }, 'led'), [x0 - 0.19, 0.228, z0 - 0.017], [x0 + 0.19, 0.2385, z0 + 0.017], { ...LOOSE, skip: ['T'] });
  p.lamp([x0, 0.185, z0], 260, 'dome');
  for (const s of SIDES) { const x = x0 + s * 0.198; b.cylinder(steel, [x, 0.004, z0], [x, 0.24, z0], 0.0035, { segments: 6, bevel: 0, caps: false }); b.box(steel, [x - 0.007, 0, z0 - 0.09], [x + 0.007, 0.005, z0 + 0.09], { ...LOOSE, skip: ['B'] }); }
  b.place([x0, 0, z0], 0, () => {
    framed(b, black, w, 0.2, 0, 0.044, 0.005, 0.0015); b.quad(p.paint(WET), [-w / 2 + 0.005, 0.036, 0.095], [w - 0.01, 0, 0], [0, 0, -0.19], { bake: false });
    for (const x of spread(-w / 3, w / 3, 5)) b.box(black, [x - 0.002, 0.03, -0.095], [x + 0.002, 0.041, 0.095], { ...LOOSE, skip: ['N', 'S', 'B'] }); b.box(black, [-w / 2 + 0.005, 0.03, -0.002], [w / 2 - 0.005, 0.041, 0.002], { ...LOOSE, skip: ['E', 'W', 'B'] });
    for (let i = 0; i < 12; i++) herb(p, [((i % 6) - 2.5) * w / 6 + jitter(p, 0.006), 0.036, i < 6 ? -0.05 : 0.048], green, { stems: 1, tall: between(p, 0.05, 0.078), lean: 0.16, droop: 0.2, pairs: 2, size: 0.034, wide: 0.6, edge: i % 2 ? OVAL : POINTED, r: 0.0019, foot: 0 });
  });
  stem(b, cable, curve([[x0 + 0.2, 0.245, z0], [x0 + 0.216, 0.232, z0 - 0.004], [x0 + 0.212, 0.13, z0 - 0.008], [x0 + 0.213, 0.02, z0 - 0.02], [x0 + 0.232, 0.0035, z0 - 0.055], [x0 + 0.268, 0.0035, z0 - 0.07], [x0 + 0.292, 0.0035, z0 - 0.02], [0.232, 0.009, 0.03], [0.225, 0.02, 0.056]], b.segments(3, 1)), 0.0028, 1);
  b.place([0.222, 0, 0.07], -10, () => {
    b.box(p.paint(WHITE), [-0.028, 0, -0.016], [0.028, 0.068, 0.014], { ...LOOSE, bevel: 0.005 });
    b.place([0, 0.038, 0.014], 0, () => {
      b.lathe(p.paint({ finish: 'plastic', color: '#c9cac6' }), [0, 0, 0], [[0.0235, 0], [0.0235, 0.004], [0.021, 0.006], [0.0195, 0.0045]], 16); b.lathe(p.paint({ finish: 'plastic', color: '#f1f0ea' }), [0, 0, 0], [[0.02, 0.0045], [0.0065, 0.005], [0.006, 0.009], [0, 0.0095]], 16);
      const mark = p.paint({ finish: 'plastic', color: '#6d7173' }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, u = around(a, 1, 0), v = around(a + TAU / 4, 1, 0), at = add(add(scale(u, 0.0145), scale(v, -0.0009)), [0, 0.0052, 0]); b.quad(mark, at, scale(u, 0.0045), scale(v, 0.0018), { bake: false }); }
    }, { pitch: 90 });
  });
}

/** An oval basket of willow: a woven wall that opens upward and a thick rim. */
function basket(p: Piece, rx: number, rz: number, h: number, flare = 0.82, color = '#ab8450'): void {
  const { b } = p, willow = p.paint({ finish: 'wicker', color }), n = 20, wall = (a: number, v: number, inset: number): Vec3 => { const k = flare + (1 - flare) * Math.pow(v, 0.7) + 0.012 * Math.cos(a * 12 + v * 10); return [Math.cos(a) * (rx * k - inset), h * v + 0.004 * v * Math.sin(a * 3 + 1), -Math.sin(a) * (rz * k - inset)]; };
  b.grid(willow, n, 3, (u, v) => wall(u * TAU, v, 0), { closed: true }); b.grid(willow, n, 1, (u, v) => wall(u * TAU, 1 - v * 0.96, 0.006), { closed: true });
  b.polygon(willow, Array.from({ length: n }, (_, i): Vec3 => { const [x, , z] = wall(i / n * TAU, 0, 0.004); return [x, 0.006, z]; }), { bake: false });
  const m = b.segments(20); stem(b, willow, Array.from({ length: m }, (_, i) => { const a = i / m * TAU; return add(wall(a, 1, 0.003), [0, 0.002 + 0.0016 * Math.cos(a * 12), 0]); }), 0.0068, 1, true);
}

function packetBasket(p: Piece): void {
  const { b } = p;
  b.place([-0.075, 0, -0.01], 4, () => {
    basket(p, 0.16, 0.105, 0.088);
    for (const [name, x, z, turn, lean, y, band] of [['pink', -0.1, -0.008, 9, 12, 0.036, '#e3c7cf'], ['violet', -0.035, -0.036, -3, 15, 0.048, '#cfc3dc'], ['coral', 0.032, -0.04, 5, 14, 0.05, '#ecd2c1'], ['pods', 0.099, -0.012, -10, 11, 0.037, '#cfdcb8'], ['red bean', 0.005, 0.034, 2, 16, 0.03, '#e6cdbb']] as const) b.place([x, y - 0.012, z], turn, () => packet(p, name, band), { pitch: -lean, roll: jitter(p, 4) });
  });
  twine(p, [0.175, 0, 0.07], 0.034, '#b79a68');
}

/** One tray left dry and one kept wet. */
function wetAndDry(p: Piece): void {
  const { b } = p, s = 0.236, n = 4, step = (s - 0.026) / n, node = (i: number, j: number): Vec2 => [(i - n / 2) * step + (i % n ? 0.3 * step * Math.sin(i * 7.3 + j * 4.1) : 0), (j - n / 2) * step + (j % n ? 0.3 * step * Math.sin(i * 3.7 + j * 8.9 + 1) : 0)];
  for (const [side, soil] of [[-1, CRACK], [1, WET]] as const) b.place([side * 0.133, 0, 0], side * -2, () => {
    framed(b, p.paint({ finish: 'pine', color: varied(p, '#a88a64', 0.06) }), s, s, 0, 0.05, 0.012);
    b.grid(p.paint(soil), 5, 5, (u, v) => [(u - 0.5) * (s - 0.024), 0.036 + (side > 0 ? 0.0035 * Math.sin(u * 15 + v * 7) * Math.sin(v * 13) : -0.004), (0.5 - v) * (s - 0.024)]);
    if (side < 0) cracked(p, p.paint(soil), Array.from({ length: n * n }, (_, k) => { const i = k % n, j = (k - i) / n, c = [node(i, j), node(i, j + 1), node(i + 1, j + 1), node(i + 1, j)] as const, mid = [0, 1].map((a) => c.reduce((sum, q) => sum + q[a as 0 | 1], 0) / 4) as unknown as Vec2; return c.map(([x, z]): Vec2 => [mid[0] + (x - mid[0]) * 0.92, mid[1] + (z - mid[1]) * 0.92]); }), 0.037, '#ab977c');
    else { crumbs(p, p.paint(soil), [0, 0.037, 0], 0.09, 14, 0.005); const green = greens(p, '#5f9f42', 3, 0.1); for (const [x, z, tall] of [[-0.05, 0.02, 0.085], [0.028, -0.045, 0.1], [0.056, 0.05, 0.075]] as const) herb(p, [x, 0.037, z], green, { stems: 1, tall, lean: 0.12, droop: 0.15, pairs: 3, size: 0.05, wide: 0.58, edge: OVAL, r: 0.0026, foot: 0 }); }
  });
}

function emptyPots(p: Piece): void {
  const { b } = p;
  for (const [x, z, r, h, look] of [[-0.172, -0.05, 0.078, 0.142, { finish: 'ceramic', color: '#93a68c' }], [0, -0.055, 0.08, 0.146, { finish: 'ceramic', color: '#e3d9c2' }], [0.165, 0.045, 0.078, 0.14, CLAY]] as const) flowerpot(p, [x, 0, z], r, h, { look, soil: null, segments: b.quality < 0.75 ? 30 : 22 });
  // Their feet stand inside the pot, their necks lean on its rim.
  for (const [deg, turn] of [[-58, 14], [-14, -6], [30, -22]] as const) { const a = deg * TAU / 360 + Math.PI, q = around(a, 0.058, 0.072); b.place(add([0.165, 0, 0.045], q), deg * 0.35 + turn, () => stake(p, [0, 0, 0], 0, 0.021, 0.125, WHITE, { t: 0.002, lean: 5 })); }
}

/** A jade plant moved to a bigger pot. */
function repotted(p: Piece): void {
  const { b } = p, ink = p.paint({ finish: 'paper', color: '#aaa69d' }), green = greens(p, '#5f8f4f', 4, 0.1), bark = p.paint({ finish: 'bark', color: '#8d8577' }), y = 0.002;
  b.place([0, 0, 0], 3, () => {
    const sheets = p.paint({ finish: 'paper', color: '#c9c4b7' }); b.quad(sheets, [-0.245, 0, 0.145], [0.49, 0, 0], [0, y, 0], { bake: false }); for (const s of SIDES) b.quad(sheets, [s * 0.245, 0, s * 0.145], [0, 0, s * -0.29], [0, y, 0], { bake: false });
    b.grid(p.paint({ finish: 'paper', color: '#dcd7ca' }), 5, 3, (u, v) => [(u - 0.5) * 0.49, y + 0.007 * Math.max(0, Math.abs(u - 0.5) * 2 - 0.86) / 0.14 * (v < 0.5 ? 1 : 0.3), (0.5 - v) * 0.29]);
    for (const [x, w, rows, z0] of [[-0.225, 0.1, 9, 0.12], [-0.112, 0.1, 5, 0.12], [0.005, 0.1, 9, 0.12], [0.12, 0.1, 6, 0.12]] as const) for (let i = 0; i < rows; i++) b.quad(ink, [x, y + 0.0006, z0 - i * 0.0115 - (x === 0.12 ? 0.14 : 0)], [w * (i === rows - 1 ? 0.6 : 1), 0, 0], [0, 0, -0.0026], { bake: false });
  });
  const pot = flowerpot(p, [-0.1, y, -0.03], 0.088, 0.092, { soil: EARTH, fill: 0.62, segments: 20 }), fork = add(pot.at, [0.006, 0.055, 0]);
  crumbs(p, p.paint(EARTH), pot.at, 0.06, 7, 0.006);
  b.tube(bark, [add(pot.at, [0, -0.004, 0]), add(pot.at, [-0.002, 0.024, 0.002]), fork], 0.0125, { segments: 7, caps: false, taper: (t) => 1 - 0.3 * t });
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5 + 0.5, out = i === 4 ? 0.01 : 0.036, tip = add(fork, [Math.sin(a) * out, i === 4 ? 0.055 : 0.032 + 0.008 * Math.sin(i * 3), Math.cos(a) * out]);
    b.tube(bark, [add(fork, [0, -0.008, 0]), add(fork, [Math.sin(a) * out * 0.7, 0.01, Math.cos(a) * out * 0.7]), tip], 0.0066, { segments: 5, taper: (t) => 1 - 0.4 * t });
    for (let k = 0; k < 6; k++) { const h = a + k * GOLDEN; blade(b, green[(i + k) % 4]!, { at: add(tip, around(h, 0.002, 0.002 - k * 0.004)), heading: h, tilt: k ? 0.6 + 0.12 * k : 0.2, droop: 0.15, fold: 0.16, length: 0.031, width: 0.025, shape: SHAPES.oval, columns: 2, rows: 4, depth: 0.7 }); }
  }
  b.place([0.115, 0.047 + y, -0.075], 28, () => b.place([-0.035, 0, 0], 0, () => flowerpot(p, [0, 0, 0], 0.049, 0.078, { soil: null, segments: 16, lying: true }), { roll: -84 }));
  b.place([0.105, y + 0.001, 0.062], 17, () => trowel(p, WOOD, STEEL, true));
  const heap = p.paint(EARTH); mound(b, heap, [0.036, y, 0.058], 0.026, 0.009, 9); mound(b, heap, [0.014, y, 0.068], 0.018, 0.005, 7); crumbs(p, heap, [0.03, y, 0.06], 0.06, 14, 0.0045);
}

function pickedBasil(p: Piece): void {
  const { b } = p, stalk = thinLeaf(p, '#8aa65a'), green = greens(p, '#4f8f38', 3, 0.08), pot = flowerpot(p, [0, 0, 0], 0.062, 0.112, { soil: EARTH, segments: 24 });
  crumbs(p, p.paint(EARTH), pot.at, 0.045, 10, 0.004);
  // Heading, lean, bend, height and, on three of the five, the one leaf that is left: where it sits and how it is turned.
  for (const [heading, tilt, droop, tall, v, to] of [[-1.25, 0.2, 0.2, 0.118, 0.97, -1.7], [-0.45, 0.02, -0.16, 0.142], [0.55, 0.08, 0.24, 0.128, 0.98, 1.1], [1.45, 0.24, 0.3, 0.135], [-2.5, 0.16, 0.12, 0.13, 0.7, -2.2]] as const) {
    const put = sheet({ at: add(pot.at, around(heading, 0.014, -0.002)), heading, tilt, droop, length: tall }), cut = put(0, 1);
    b.tube(stalk, Array.from({ length: 7 }, (_, k) => put(0.0009 * Math.sin(k * 1.4 + heading), k / 6)), 0.0017, { segments: 5, taper: (t) => (Math.abs(t - 0.5) < 0.05 ? 1.6 : 1 - 0.2 * t) });
    bead(b, stalk, cut, 0.0023, 0.8, true);
    // Where leaves were picked, short stubs are left.
    for (const [w, s] of [[0.5, 1], [0.5, -1], [0.84, 1], [0.84, -1]] as const) { const q = heading + w * 4 + (s > 0 ? 0 : Math.PI); leaf(b, stalk, { at: put(0, w), heading: q, tilt: 0.75, length: 0.0095, width: 0.0028, droop: 0.2, depth: 0.9 }); }
    if (v !== undefined) blade(b, green[Math.round(v * 9) % 3]!, { at: put(0, v), heading: to, tilt: 0.7, droop: 1.05, fold: -0.22, length: 0.052, width: 0.037, shape: SHAPES.oval, columns: 4, rows: 6, ripple: 0.0012, depth: 0.8 });
  }
}

function windowBox(p: Piece): void {
  const { b } = p, clay = p.paint(CLAY), w = 0.325, d = 0.12, h = 0.105;
  b.place([-0.088, 0, -0.02], 0, () => {
    framed(b, clay, w - 0.012, d - 0.012, 0, 0.082, 0.012); framed(b, clay, w, d, 0.08, h, 0.016, 0.0025);
    b.grid(p.paint(WET), 8, 3, (u, v) => [(u - 0.5) * (w - 0.032), 0.09 + 0.003 * Math.sin(u * 19 + v * 5), (0.5 - v) * (d - 0.032)]);
    crumbs(p, p.paint(WET), [0, 0.09, 0], 0.035, 5, 0.005);
    ([['#5a9440', 0.04, 0.72, OVAL, 4], ['#7f9a6d', 0.031, 0.4, POINTED, 5], ['#4b8a3c', 0.036, 0.8, NOTCHED, 4], ['#6fa04a', 0.027, 0.62, POINTED, 5], ['#55853f', 0.038, 0.55, POINTED, 5]] as const).forEach(([color, size, wide, edge, stems], i) => herb(p, [(i - 2) * 0.058, 0.09, jitter(p, 0.008)], greens(p, color, 3, 0.1), { stems: b.segments(stems, 3), tall: 0.062 + 0.012 * (i % 3), lean: 0.5, droop: 0.35, pairs: 3, size, wide, edge, foot: 0.012, spans: 1, space: [0.166, 0.11] }));
    sensor(p, [0.029, 0.075, 0.032], 0, 0.1);
  });
  b.place([0.156, 0, 0.075], 12, () => slenderCan(p, { finish: 'paint', color: '#456f4b' }, 12, 2), { scale: 0.5 });
}

/** A flat basket of cut stalks, and the shears that cut them. */
function cutStalks(p: Piece): void {
  const { b } = p, tone = p.item.color ?? '#8a74ad', head = [-0.14, 0, 0.12].map((k) => p.paint({ finish: 'leaf', color: blend(varied(p, tone, 0.06), k < 0 ? '#1c1a24' : '#ffffff', Math.abs(k)) })), stalk = greens(p, '#8fa66c', 3, 0.14), whole = b.quality > 0.7, n = b.segments(26, 15), spikes = b.segments(46, 26);
  // How high the heap is, `s` across it from -1 to 1, and how far it reaches inside the oval there.
  const heap = (s: number): number => 0.03 + 0.062 * Math.sqrt(Math.max(0, 1 - s * s * 0.94)), long = (s: number): number => 0.176 * Math.sqrt(1 - Math.pow(s * 0.86, 2));
  b.place([-0.03, 0, -0.045], 4, () => {
    basket(p, 0.205, 0.135, 0.062, 0.8);
    b.tube(p.paint({ finish: 'wicker', color: '#a07a48' }), Array.from({ length: 13 }, (_, i): Vec3 => { const a = i / 12 * Math.PI; return [0.003 * Math.sin(i * 2), 0.05 + Math.sin(a) * 0.236, Math.cos(a) * (0.13 + 0.012 * Math.sin(a))]; }), 0.0085, { segments: 6, caps: false });
    // Underneath, stalks lie side by side in the shade of those on top; of each only its round back shows.
    const under = ['#6d8250', '#7d925e', '#5f7447'].map((color) => thinLeaf(p, color));
    for (let i = 0, m = b.segments(26, 13); i < m; i++) {
      const s = (i + 0.5) / m * 2 - 1, l = long(s), x0 = -l * between(p, 0.84, 1.02);
      b.mesh(under[(i * 2) % 3]!, [-1, 0, 1].flatMap((k) => [x0, l].map((x): Vec3 => [x, heap(s + k / m) - (k ? 0.013 : 0.006), (s + k / m) * 0.108])), [[0, 2, 3], [0, 3, 1], [2, 4, 5], [2, 5, 3]], 180);
    }
    for (let i = 0; i < n; i++) {
      const s = (((i + 0.5) * 0.618) % 1) * 1.86 - 0.93, z = s * 0.106, dir = jitter(p, 0.16), l = long(s), y = heap(s) - 0.004 * (i % 3);
      stem(b, stalk[i % 3]!, [[-l * between(p, 0.82, 1.02), y - 0.004, z - dir * 0.16], ...(whole ? [[0.02, y + 0.002, z] as Vec3] : []), [l * 0.98, y - 0.002, z + dir * 0.13]], 0.0028, 0.85);
    }
    // The heads lie over each other across the rim and droop beyond it.
    for (let i = 0; i < spikes; i++) {
      const s = (i * 0.618 % 1) * 1.9 - 0.95, k = (i % 4) / 3, out = long(s) - 0.018 + 0.05 * k + jitter(p, 0.006), at: Vec3 = [out, Math.max(0.045, heap(s) + 0.004 - 0.05 * k * k + jitter(p, 0.004)), s * 0.112 + jitter(p, 0.006)];
      b.along(at, add(at, unit([1, -0.15 - 0.9 * k + jitter(p, 0.2), s * 0.35 + jitter(p, 0.4)])), () => bead(b, head[i % 3]!, [0, 0.014, 0], between(p, 0.0062, 0.0082), 3, true));
    }
  });
  shears(p, [0.02, 0, 0.158], 5);
}
/** Hand shears lying a little open, their points toward +x. */
function shears(p: Piece, at: Vec3, turn: number): void {
  const { b } = p, steel = p.paint({ finish: 'brushedSteel', color: '#a7abab' }), wood = p.paint({ finish: 'cherry', color: '#8f5c38' });
  b.place(at, turn, () => {
    for (const s of SIDES) b.place([0, s > 0 ? 0.0125 : 0.0085, 0], s * 8, () => {
      const outline: Vec2[] = [[-0.02, -0.008], [0.03, -0.0125], [0.13, -0.006], [0.158, 0.002], [0.03, 0.0065], [-0.02, 0.008]];
      b.prism(steel, outline.map(([x, z]) => [x, z * s]), 0, 0.0032, { bake: false });
      b.tube(steel, [[-0.015, 0.0015, 0], [-0.05, 0.0025, s * -0.012], [-0.075, 0.003, s * -0.014]], 0.0042, { segments: 5, caps: false });
      b.along([-0.07, 0.0035, s * -0.014], [-0.17, 0.002, s * -0.012], () => b.lathe(wood, [0, 0, 0], [[0, 0], [0.0072, 0], [0.0094, 0.03], [0.0088, 0.07], [0.0104, 0.09], [0.0055, 0.1], [0, 0.101]], 7, 60));
    });
    b.lathe(steel, [0, 0.01, 0], [[0.0065, 0], [0.0065, 0.0075], [0.004, 0.009], [0, 0.009]], 9);
  });
}

function seedTray(p: Piece): void {
  const { b } = p, w = 0.5, d = 0.34;
  framed(b, p.paint({ finish: 'pine', color: '#a07d52' }), w, d, 0, 0.062, 0.014); b.quad(p.paint({ finish: 'pine', color: '#8d6d47' }), [-w / 2 + 0.013, 0.008, d / 2 - 0.013], [w - 0.026, 0, 0], [0, 0, -d + 0.026]);
  for (const s of SIDES) b.box(p.paint({ finish: 'pine', color: '#a07d52' }), [s * (w / 2 - 0.007) - 0.0065, 0.055, -0.07], [s * (w / 2 - 0.007) + 0.0065, 0.085, 0.07], { ...LOOSE, bevel: 0.004, skip: ['B'] });
  (['basil', 'chives', 'thyme', 'parsley'] as const).forEach((name, i) => b.place([(i - 1.5) * 0.103, 0.009, -0.115 + jitter(p, 0.004)], jitter(p, 5), () => packet(p, name, ['#cfdcb8', '#d6cbe0', '#e3dcc0', '#bfd3b0'][i]!), { pitch: -20 }));
  b.place([-0.05, 0.01, 0.075], 8, () => trowel(p, WOOD, STEEL, true), { scale: 1.12 });
  twine(p, [0.168, 0.009, 0.04], 0.037, '#5f8a55');
}

/** Two bitten tomatoes. */
function bitten(p: Piece): void {
  const { b } = p, skin = p.paint({ finish: 'gloss', color: '#a52718' }), flesh = p.paint({ finish: 'gloss', color: '#c24a30' }), core = p.paint({ finish: 'gloss', color: '#cb6a48' }), green = thinLeaf(p, '#5d7c3d'), pip = p.paint({ finish: 'gloss', color: '#e5d3a0' });
  for (const [cx, cz, r, turn, tip] of [[-0.085, -0.02, 0.05, 28, 14], [0.075, 0.035, 0.046, -38, -22]] as const) b.place([cx, r * 0.8 + 0.002, cz], turn, () => {
    // The bite opens toward +z; its rim runs in small bites of its own.
    const axis: Vec3 = unit([0, 0.32, 1]), u = unit(cross([0, 1, 0], axis)), v = cross(axis, u), lip = (t: number): number => 0.56 + 0.2 * Math.pow(Math.abs(Math.sin(t * 3 + r * 90)), 0.7) + 0.05 * Math.sin(t * 2 + r * 50), shape = (d: Vec3): Vec3 => { const a = Math.atan2(d[2], d[0]), rib = 1 + 0.035 * Math.cos(a * 5 + 1) * (1 - Math.pow(d[1], 2)), dimple = d[1] > 0 ? 1 - 0.2 * Math.pow(Math.max(0, 1 - Math.hypot(d[0], d[2]) / 0.42), 1.5) : 1; return [d[0] * r * rib, d[1] * r * 0.82 * dimple, d[2] * r * rib]; };
    const ray = (t: number, q: number): Vec3 => add(scale(axis, Math.cos(q)), add(scale(u, Math.sin(q) * Math.cos(t)), scale(v, Math.sin(q) * Math.sin(t))));
    b.grid(skin, b.quality < 0.75 ? 26 : 18, b.quality < 0.75 ? 14 : 10, (a, c) => { const q = c * Math.PI, d: Vec3 = [Math.sin(q) * Math.cos(a * TAU), -Math.cos(q), -Math.sin(q) * Math.sin(a * TAU)], to = Math.acos(Math.min(1, d[0] * axis[0] + d[1] * axis[1] + d[2] * axis[2])), edge = lip(Math.atan2(d[0] * v[0] + d[1] * v[1] + d[2] * v[2], d[0] * u[0] + d[1] * u[1] + d[2] * u[2])); return to < edge ? scale(shape(d), 0.55) : shape(d); }, { closed: true });
    const bowl = (t: number, k: number): Vec3 => scale(shape(ray(t, lip(t) * (1.06 - k * 1.06))), 1.004 - 0.46 * Math.pow(Math.sin(k * Math.PI / 2), 0.75) + 0.07 * Math.sin(t * 5 + k * 6) * k * (1 - k) * 4);
    // A band of skin follows the ragged rim, which the coarser fruit cannot.
    b.grid(skin, 24, 1, (a, k) => { const t = a * TAU; return scale(shape(ray(t, lip(t) * 1.06 + (1 - k) * 0.4)), 1.004); }, { closed: true });
    b.grid(flesh, 24, 3, (a, k) => bowl(a * TAU, k * 0.62), { closed: true }); b.grid(core, 11, 2, (a, k) => bowl(a * TAU, 0.6 + k * 0.4), { closed: true });
    for (let i = 0; i < 7; i++) bead(b, pip, scale(bowl(i * GOLDEN, 0.34 + 0.05 * (i % 3)), 1.01), 0.0024, 1.2);
    for (let k = 0; k < 5; k++) leaf(b, green, { at: [0, r * 0.68, 0], heading: k / 5 * TAU, tilt: 1.15, droop: 0.7, length: 0.026, width: 0.009, depth: 0.8 });
    stem(b, green, [[0, r * 0.66, 0], [0.002, r * 0.86, 0.002], [0.006, r * 0.98, 0.001]], 0.0028, 0.9);
  }, { roll: tip });
  for (let i = 0; i < 11; i++) { const a = i * GOLDEN + jitter(p, 0.5), q = 0.012 + 0.056 * Math.sqrt((i + 0.5) / 11); b.place([Math.sin(a) * q * 1.4, 0.0004, 0.088 + Math.cos(a) * q * 0.7], i * 67, () => b.mesh(pip, [[0.0034, 0, 0], [0, 0, -0.002], [-0.003, 0, 0], [0, 0, 0.002], [0, 0.0018, 0]], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], 180)); }
}

const CLEAR: Surface = { finish: 'steel', color: '#dfe9e6' }, WATER: Surface = { finish: 'gloss', color: '#8fbad0' };
function tubeGauge(p: Piece): void {
  const { b } = p, wood = p.paint({ finish: 'oak', color: '#a47c4e' }), yellow = p.paint({ finish: 'plastic', color: '#d9ab35' }), line = p.paint({ finish: 'paper', color: '#7f8485' }), r = 0.0185, x = 0.004, z = -0.032;
  b.box(wood, [x - 0.045, 0, z - 0.033], [x + 0.045, 0.036, z + 0.033], { bevel: 0.004, skip: ['B'], bake: false });
  b.lathe(p.paint(CLEAR, 'glass'), [x, 0.034, z], [[r, 0], [r, 0.178]], 14); b.lathe(p.paint(WATER), [x, 0.034, z], [[r * 0.9, 0], [r * 0.9, 0.058], [r * 0.86, 0.0565], [0, 0.0562]], 14, 30);
  b.lathe(yellow, [x, 0.204, z], [[r * 1.06, 0], [r * 1.1, 0.01], [0.037, 0.046], [0.0385, 0.056], [0.0365, 0.056], [0.034, 0.046], [0.012, 0.018], [0, 0.017]], 16, 40);
  // The scale stands on the tube, beside the water.
  for (let i = 0; i < 13; i++) { const y = 0.048 + i * 0.0116, wide = i % 4 === 0 ? 0.95 : 0.5, a = 0.12, on = (t: number, up: number): Vec3 => [x + Math.sin(t) * (r + 0.0005), y + up, z + Math.cos(t) * (r + 0.0005)]; b.mesh(line, [on(a, 0), on(a + wide, 0), on(a + wide, 0.0021), on(a, 0.0021)], b.quality < 0.75 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2], [0, 2, 3], [0, 2, 1], [0, 3, 2]]); }
  const string = p.paint({ finish: 'linen', color: '#a08a62' }); stem(b, string, Array.from({ length: 8 }, (_, i) => add([x, 0.2 - 0.002 * Math.cos(i / 8 * TAU), z], around(i / 8 * TAU, r + 0.0015, 0))), 0.0012, 1, true); stem(b, string, [[x - 0.012, 0.199, z + 0.0155], [x - 0.019, 0.186, z + 0.021], [x - 0.023, 0.178, z + 0.0225]], 0.0011, 1);
  b.place([x - 0.024, 0.182, z + 0.023], -8, () => { const card: Vec2[] = [[-0.014, -0.05], [0.014, -0.05], [0.014, -0.006], [0.008, 0], [-0.008, 0], [-0.014, -0.006]]; for (const s of SIDES) b.polygon(p.paint({ finish: 'paper', color: '#cdb287' }), (s > 0 ? card : [...card].reverse()).map(([a, y]) => [a, y, 0]), { bake: false }); }, { roll: 5 });
  for (const [rx, rz, turn, color] of [[-0.028, 0.034, 5, '#c9a56b'], [0.045, 0.056, -11, '#d6b980']] as const) b.place([rx, 0, rz], turn, () => { b.box(p.paint({ finish: 'whiteOak', color }), [-0.066, 0, -0.0125], [0.066, 0.004, 0.0125], { ...LOOSE, bevel: 0.0012, skip: ['B'] }); for (let i = 0; i < 9; i++) b.quad(line, [-0.057 + i * 0.0138, 0.0043, i % 2 ? -0.0055 : -0.003], [0.0019, 0, 0], [0, 0, i % 2 ? -0.006 : -0.0085], { bake: false }); });
}
function tippingGauge(p: Piece): void {
  const { b } = p, white = p.paint(WHITE), gray = p.paint({ finish: 'plastic', color: '#a3a8a8' }), dark = p.paint({ finish: 'plastic', color: '#565b5e' }), r = 0.047, x = -0.045, z = -0.02, h = 0.15, at: Vec3 = [x, 0, z];
  b.lathe(white, at, [[r + 0.004, 0], [r + 0.004, 0.02], [r - 0.003, 0.0235], [0, 0.022]], 15, 40);
  // The back half of the wall stands, with its inside showing.
  for (const s of SIDES) b.grid(white, 9, 1, (u, v) => { const a = (s > 0 ? u : 1 - u) * Math.PI * 1.06 - 0.03 * Math.PI, q = r - (s > 0 ? 0 : 0.004); return [x + Math.cos(a) * q, 0.022 + v * (h - 0.034), z - Math.sin(a) * q]; });
  for (const s of SIDES) b.box(white, [x + s * r * 0.955 - 0.0045, 0.02, z - 0.002], [x + s * r * 0.955 + 0.0045, h - 0.01, z + 0.008], { ...LOOSE, skip: ['B'] });
  b.lathe(white, at, b.quality < 0.75 ? [[r, h - 0.014], [r + 0.0145, h + 0.062], [r + 0.011, h + 0.062], [0.009, h + 0.02]] : [[r - 0.004, h - 0.014], [r, h - 0.014], [r, h], [r + 0.0145, h + 0.055], [r + 0.0145, h + 0.062], [r + 0.011, h + 0.062], [0.009, h + 0.02]], 19, 40); b.lathe(dark, at, [[0.0115, h + 0.0205], [0, h + 0.0195]], 7);
  b.cylinder(gray, [x, h - 0.034, z], [x, h - 0.01, z], 0.0065, { segments: 6, bevel: 0 });
  // The spoon: two open scoops back to back on an axle, one side down.
  b.place([x, 0.062, z + 0.006], 0, () => { const c: Vec3[] = SIDES.flatMap((s): Vec3[] => [[-0.037, 0.01], [0, 0], [0.037, 0.01], [0.034, 0.022], [0, 0.015], [-0.034, 0.022], [0, 0.03]].map(([u, y]) => [u!, y!, s * 0.017])); b.mesh(p.paint({ finish: 'plastic', color: '#54788c' }, 'thin'), c, [[0, 1, 4], [0, 4, 5], [1, 2, 3], [1, 3, 4], [8, 7, 11], [7, 12, 11], [9, 8, 10], [8, 11, 10], [0, 7, 8], [0, 8, 1], [1, 8, 9], [1, 9, 2], [1, 8, 13], [1, 13, 6]], 10); }, { roll: 15 });
  b.cylinder(dark, [x, 0.065, z - 0.03], [x, 0.065, z + 0.028], 0.0026, { segments: 5, bevel: 0 }); for (const s of SIDES) b.box(gray, [x + s * 0.026 - 0.003, 0.022, z - 0.004], [x + s * 0.026 + 0.003, 0.043, z + 0.008], { ...LOOSE, skip: ['B', 'N'] });
  b.place([0.075, 0.034, 0.005], -12, () => {
    b.lathe(gray, [0, -0.012, 0], [[0, 0], [0.029, 0], [0.031, 0.013], [0.0285, 0.0165], [0.027, 0.0145]], 13, 40); b.lathe(p.paint({ finish: 'paper', color: '#eceae2' }), [0, 0.0022, 0], [[0.0275, 0], [0, 0]], 14);
    for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 4.4 + Math.PI, u = around(a, 1, 0), v = around(a + TAU / 4, 1, 0); b.quad(dark, add(add(scale(u, 0.0185), scale(v, -0.0011)), [0, 0.0029, 0]), scale(u, 0.006), scale(v, 0.0022), { bake: false }); }
    b.mesh(p.paint({ finish: 'plastic', color: '#b5452f' }), [[-0.0018, 0.0036, 0.004], [0.0018, 0.0036, 0.004], [0.0105, 0.0036, -0.017]], [[0, 1, 2]]); bead(b, dark, [0, 0.0032, 0], 0.0032, 0.5, true);
  }, { pitch: 76 });
  b.box(gray, [0.05, 0, -0.012], [0.1, 0.007, 0.014], { ...LOOSE, skip: ['B'] });
  const turns = b.segments(16, 10); stem(b, p.paint({ finish: 'rubber', color: '#8f9294' }), [[x + 0.02, 0.006, z + r + 0.002] as Vec3, ...Array.from({ length: turns }, (_, i) => { const a = i / (turns - 1) * 8.3 - 0.9, q = 0.024 + 0.0025 * Math.sin(i * 0.9); return [0.012 + Math.sin(a) * q * 1.15, 0.003 + 0.0042 * i / turns, 0.048 + Math.cos(a) * q * 0.9] as Vec3; }), [0.056, 0.004, 0.02], [0.074, 0.005, -0.002]], 0.0022, 1);
}
function tubeRack(p: Piece): void {
  const { b } = p, wood = p.paint({ finish: 'cherry', color: '#9c6d43' }), glass = p.paint(CLEAR, 'glass'), rim = p.paint({ finish: 'gloss', color: '#c9d6d6' }), water = p.paint({ finish: 'gloss', color: '#4f94bd' }), n = 7, r = 0.0105, w = 0.25, h = 0.062, y = 0.012, tall = 0.135;
  b.box(wood, [-w / 2, 0, -0.03], [w / 2, 0.01, 0.03], { ...LOOSE, bevel: 0.002, skip: ['B'] }); for (const s of SIDES) b.box(wood, [s * (w / 2 - 0.0055) - 0.0055, 0.009, -0.024], [s * (w / 2 - 0.0055) + 0.0055, h + 0.008, 0.024], { ...LOOSE, skip: ['B'] });
  for (const z of [0.017, -0.017]) b.box(wood, [-w / 2 + 0.011, h - 0.006, z - 0.005], [w / 2 - 0.011, h + 0.004, z + 0.005], { ...LOOSE, skip: ['E', 'W'] });
  spread(-0.1, 0.1, n).forEach((x, i) => {
    const fill = tall * [0.36, 0.62, 0.2, 0.94, 0.48, 0.28, 0.74][i]!, foot: Vec2[] = b.quality > 0.7 ? [[r * 0.3, 0.003], [r * 0.87, 0.011]] : [[r * 0.8, 0.004]];
    b.lathe(glass, [x, y, 0], [[r, 0.01], [r, tall]], 9); b.lathe(rim, [x, y + tall - 0.0015, 0], [[r * 1.02, 0], [r * 1.17, 0.0026], [r * 0.92, -0.0012]], 8, 70);
    b.lathe(water, [x, y, 0], [...foot, [r * 0.87, fill], [0, fill - 0.001]], 8, 60);
  });
}

export const garden: PieceSet = {
  'watering-can': { size: [0.44, 0.36, 0.2], build: one([zincCan, zincCan, indoorCan]) },
  'seedling-tray': { size: [0.52, 0.26, 0.32], mount: 'top', build: one([plantTray, lightTray, packetBasket, wetAndDry, emptyPots, repotted, pickedBasil, windowBox]) },
  'vegetable-bed': { size: [0.75, 1.25, 0.5], build: one(BEDS) },
  'flower-pots': { size: [0.72, 0.5, 0.4], build: one(POTS) },
  'garden-gear': { size: [0.52, 0.3, 0.4], solid: () => [], build: one([cutStalks, seedTray, bitten]) },
  'rain-gauge': { size: [0.26, 0.27, 0.16], mount: 'top', build: one([tubeGauge, tippingGauge, tubeRack]) },
};
