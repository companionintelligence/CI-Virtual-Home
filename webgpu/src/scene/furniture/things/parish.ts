import { add, cross, scale, subtract, unit, type Brush, type Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { shape, through, type Style } from '../parts/d/car';
import { between, clamp, jitter, mirror, spread } from '../parts/d/shapes';
import { BRASS, CHROME, LOOSE, STEEL, TAU, blend, cloth, front, letters, many, num, outward, paper, sideways, str, texts, wood, words } from './make';

/** A small coupé as they were drawn around 1974: a long low bonnet, a short roof, round lamps. No maker's. */
const COUPE: Style = {
  length: 3.86, width: 1.56, axles: [1.16, -1.07], tyre: 0.288, ground: 0.155,
  top: [[1.93, 0.52], [1.922, 0.6], [1.89, 0.655], [1.8, 0.698], [1.5, 0.75], [1.1, 0.793], [0.7, 0.826], [0.44, 0.85], [0.28, 0.935], [0.1, 1.05], [-0.06, 1.14], [-0.22, 1.192], [-0.5, 1.214], [-0.78, 1.196], [-1, 1.137], [-1.25, 1.03], [-1.5, 0.92], [-1.68, 0.852], [-1.8, 0.815], [-1.88, 0.768], [-1.92, 0.67], [-1.93, 0.58]],
  belt: [[1.93, 0.47], [1.91, 0.545], [1.82, 0.632], [1.55, 0.7], [1.16, 0.738], [0.7, 0.738], [0.1, 0.748], [-0.6, 0.776], [-1.07, 0.803], [-1.45, 0.786], [-1.75, 0.725], [-1.88, 0.64], [-1.93, 0.52]],
  plan: [[1.93, 0.43], [1.905, 0.55], [1.82, 0.655], [1.6, 0.727], [1.16, 0.764], [0.6, 0.762], [0, 0.765], [-0.7, 0.77], [-1.07, 0.776], [-1.45, 0.755], [-1.75, 0.685], [-1.89, 0.6], [-1.93, 0.49]],
  rail: [[1.93, 0.36], [1.8, 0.55], [1.5, 0.63], [1, 0.665], [0.44, 0.665], [0.2, 0.6], [-0.1, 0.527], [-0.5, 0.507], [-0.95, 0.5], [-1.3, 0.53], [-1.6, 0.565], [-1.8, 0.54], [-1.93, 0.42]],
  screen: [0.42, -0.1], back: [-1.0, -1.44], sides: [[0.17, -0.6], [-0.655, -0.95]], doors: [0.34, -0.63], handles: [-0.49],
};

/** A car for two, nose toward +Z. `text` is on its plates, and `smile` false takes the crease out of the bumper at the back. */
function twoSeater(p: Piece): void {
  const { b } = p, { axles, tyre, ground, screen, back, sides } = COUPE, half = COUPE.length / 2, color = str(p.item.color, '#a3262a'), bow = b.segments(14, 8);
  const paint = p.paint({ finish: 'lacquer', color }), glass = p.paint({ finish: 'gloss', color: '#1d2322' }, 'glass'), gap = p.paint({ finish: 'rubber', color: '#141414' }), chrome = p.paint(CHROME), hide = p.paint({ finish: 'leather', color: '#1f1d1c' }), lining = p.paint({ finish: 'plastic', color: '#3b3632' }), alloy = p.paint({ finish: 'aluminium', color: '#b3b7b8' }), clear = p.paint({ finish: 'gloss', color: '#dfe7e8' });
  const belt = through(COUPE.belt), plan = through(COUPE.plan), { places, arch, at } = shape(COUPE, [0, 1, 1.94, 2.06, 2.55, 3, 3.22, 4.5, 5.82, 6.25, 6.78, 7.4, 8]), n = places.length, outside = (z: number): boolean => axles.every((a) => Math.abs(z - a) > arch + 1e-6);

  // Cuts across the body: close where it turns quickly, at the wheels, the ends and the glass.
  const cuts = [...[0, 0.012, 0.035, 0.08, 0.15, 0.25, 0.38].flatMap((d) => [half - d, d - half]), ...screen, ...back, ...sides.flat(), 0.7, 0.6, 0.28, 0, -0.3, -0.8, -1.2].filter(outside).map((z) => ({ z, out: true }));
  for (const a of axles) { for (let i = 0; i <= bow; i++) cuts.push({ z: a + Math.cos(i / bow * Math.PI) * arch, out: false }); for (const s of [1, -1]) cuts.push({ z: a + s * (arch + 1e-4), out: true }); }
  for (const z of [...back, ...sides.flat()]) if (!outside(z)) cuts.push({ z, out: false });
  const stations = cuts.sort((q, r) => q.z - r.z).filter((c, i, all) => i === 0 || c.z - all[i - 1]!.z > 5e-5), rows = stations.map(({ z, out }) => at(z, out)), points = rows.flat(), body: [number, number, number][] = [], panes: [number, number, number][] = [], inner: [number, number, number][] = [];
  const holes = [[...screen, 6.25, 9.75], [...back, 6.25, 9.75], ...sides.flatMap(([z0, z1]) => [[z0, z1, 3.22, 5.82], [z0, z1, 10.18, 12.78]])] as const, open = (z: number, t: number): boolean => holes.some(([z0, z1, t0, t1]) => z < z0! && z > z1! && t > t0! && t < t1!);
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < n; j++) {
    const q = i * n + j, z = (stations[i]!.z + stations[i + 1]!.z) / 2, t = (places[j]! + places[j + 1]!) / 2, see = open(z, t);
    (see ? panes : body).push([q, q + 1, q + n + 1], [q, q + n + 1, q + n]); if (!see && z < screen[0] && z > back[1] && t > 3 && t < 13) inner.push([q, q + n + 1, q + 1], [q, q + n, q + n + 1]);
  }
  const last = (rows.length - 1) * n; for (let j = 1; j + 1 < n; j++) body.push([0, j + 1, j], [last, last + j, last + j + 1]);
  b.mesh(paint, points, body, 50); b.mesh(glass, points.map(([x, y, z]): Vec3 => [x * 0.997, y - 0.0015, z]), panes, 50); b.mesh(lining, points.map(([x, y, z]): Vec3 => [x * 0.965, y - 0.02, z]), inner, 60);
  b.occluder([-0.7, ground + 0.02, -half + 0.1], [0.7, 0.75, half - 0.1]); b.occluder([-0.5, 0.75, -1.2], [0.5, 1.17, 0]);

  /** A place on the skin: `t` runs over the car from its right sill (0) to its left (16), 8 being the middle. */
  const on = (z: number, t: number): Vec3 => { const [x, y] = shape(COUPE, [Math.min(t, 16 - t), 8]).at(clamp(z, -half, half))[0]!; return [t > 8 ? -x : x, y, z]; };
  const normal = (z: number, t: number): Vec3 => unit(cross(subtract(on(z, Math.min(16, t + 0.2)), on(z, Math.max(0, t - 0.2))), subtract(on(Math.min(half, z + 0.03), t), on(Math.max(-half, z - 0.03), t))));
  const run = (brush: Brush, line: readonly (readonly [z: number, t: number])[], r: number, lift = 0, closed = false): void => { for (const s of [1, -1]) b.tube(brush, line.map(([z, t]) => { const q = s > 0 ? t : 16 - t; return add(on(z, q), scale(normal(z, q), lift)); }), r, { segments: 5, closed, caps: false }); };
  // Shut lines, bright strips round the glass, a strip at the sill.
  for (const z of COUPE.doors) run(gap, spread(0.2, 3.05, 7).map((t) => [z, t]), 0.0032); run(gap, spread(COUPE.doors[0]!, COUPE.doors[1]!, 6).map((z) => [z, 0.2]), 0.0032); run(gap, spread(half - 0.16, screen[0] + 0.07, 9).map((z) => [z, 5.6]), 0.0032);
  b.tube(gap, spread(5.6, 10.4, 9).map((t) => on(half - 0.16, t)), 0.0032, { segments: 5, caps: false }); b.tube(gap, spread(4.6, 11.4, 15).map((t) => add(on(-1.52, t), [0, 0.0015, 0])), 0.0034, { segments: 5, caps: false }); run(chrome, spread(axles[0] - arch - 0.05, axles[1] + arch + 0.05, 8).map((z) => [z, 0.42]), 0.0075, 0.002);
  const ring = ([z0, z1]: readonly [number, number], t0: number, t1: number, m: number): (readonly [number, number])[] => [...spread(z0, z1, m).map((z) => [z, t0] as const), ...spread(t0, t1, m).slice(1).map((t) => [z1, t] as const), ...spread(z1, z0, m).slice(1).map((z) => [z, t1] as const), ...spread(t1, t0, m).slice(1, -1).map((t) => [z0, t] as const)];
  for (const side of sides) run(chrome, ring(side, 3.22, 5.82, 5), 0.0065, 0.001, true); for (const pane of [screen, back]) { const line = ring(pane, 6.25, 9.75, 6).map(([z, t]) => on(z, t)); b.tube(gap, line, 0.012, { segments: 5, closed: true }); b.tube(chrome, line.map(([x, y, z]): Vec3 => [x, y + 0.006, z]), 0.0055, { segments: 5, closed: true }); }

  // The mouth: dark, three bright bars, a bright rim.
  const mouth = many(20, (i): Vec3 => { const a = i / 20 * TAU, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.pow(Math.abs(c), 0.45) * 0.335, 0.43 + Math.sign(s) * Math.pow(Math.abs(s), 0.7) * 0.058, half + 0.002]; }); b.polygon(gap, mouth, { bake: false }); b.tube(chrome, mouth.map(([x, y, z]): Vec3 => [x, y, z + 0.003]), 0.0075, { segments: 6, closed: true }); for (const y of [0.402, 0.43, 0.458]) b.box(chrome, [-0.325, y - 0.003, half + 0.001], [0.325, y + 0.003, half + 0.011], LOOSE);
  /** Turned parts whose axle points forward, or back. */
  const facing = (at3: Vec3, way: 1 | -1, build: () => void): void => { b.place(at3, way > 0 ? 0 : 180, () => outward(b, [0, 0, 0], build)); };
  mirror((s) => {
    facing([s * 0.512, 0.578, half - 0.055], 1, () => { b.lathe(paint, [0, 0, 0], [[0.098, -0.3], [0.104, -0.03], [0.102, 0]], 26); b.lathe(chrome, [0, 0, 0], [[0.103, -0.004], [0.104, 0.01], [0.096, 0.02], [0.085, 0.012]], 26, 40); b.lathe(clear, [0, 0, 0], [[0.086, 0.011], [0.066, 0.026], [0.034, 0.036], [0, 0.039]], 26); if (b.quality > 0.7) for (const x of [-0.045, -0.015, 0.015, 0.045]) b.box(p.paint({ finish: 'gloss', color: '#b9c6ca' }), [x - 0.0012, 0.02, -0.05], [x + 0.0012, 0.0345 - Math.abs(x) * 0.12, 0.05], LOOSE); });
    facing([s * 0.36, 0.345, half + 0.004], 1, () => { b.lathe(chrome, [0, 0, 0], [[0.036, -0.02], [0.036, 0.008], [0.031, 0.012]], 16, 40); b.lathe(p.paint({ finish: 'gloss', color: '#d58a2a' }), [0, 0, 0], [[0.031, 0.01], [0.018, 0.018], [0, 0.021]], 14); });
    // Two round lamps on each side of the tail.
    for (const [x, tone] of [[0.545, '#b3150f'], [0.425, '#c9741c']] as const) facing([s * x, 0.625, -half + (x > 0.5 ? 0.045 : 0.002)], -1, () => { b.lathe(paint, [0, 0, 0], [[0.053, -0.16], [0.054, 0.012]], 18); b.lathe(chrome, [0, 0, 0], [[0.053, 0.006], [0.054, 0.016], [0.046, 0.022]], 18, 40); b.lathe(p.paint({ finish: 'gloss', color: tone }), [0, 0, 0], [[0.047, 0.02], [0.03, 0.032], [0, 0.036]], 16); });
  });
  const plate = words(p, 'paint', texts(p.item.text, ['TWR 974'])[0]!, ['#17181a', '#d9dbd8'], 0.44 / 0.1, { finish: 'gloss' });
  for (const [z, y, turn] of [[half + 0.052, 0.225, 0], [-half - 0.012, 0.44, 180]] as const) b.place([0, 0, z], turn, () => { b.box(gap, [-0.225, y - 0.004, -0.008], [0.225, y + 0.104, 0.002], LOOSE); front(b, plate, [0, y + 0.05, 0.0025], 0.44, 0.1); });

  // Bright bumpers bent round the corners, each on two horns. The one at the back has been smiled at by a post.
  const line = (u: number): readonly [x: number, z: number, nx: number, nz: number] => { const f = (q: number): readonly [number, number] => { const a = (q - 0.5) * 2, k = Math.abs(a); return [Math.sign(a) * 0.775 * Math.pow(Math.sin(Math.min(1, k * 1.04) * Math.PI / 2), 0.8), 1.5 + 0.475 * Math.pow(Math.cos(Math.min(1, k * 1.0) * Math.PI / 2), 0.42)]; }, [x, z] = f(u), [x0, z0] = f(Math.max(0, u - 0.004)), [x1, z1] = f(Math.min(1, u + 0.004)), l = Math.hypot(x1 - x0, z1 - z0) || 1; return [x, z, -(z1 - z0) / l, (x1 - x0) / l]; };
  const smile = p.item.smile !== false, SX = 0.13, bend = (x: number): number => -0.015 + 1.15 * (x - SX) * (x - SX), pushed = (x: number, y: number): number => 0.005 + 0.011 * Math.exp(-Math.pow((y - bend(x)) / 0.013, 2));
  for (const way of [1, -1] as const) b.place([0, way > 0 ? 0.335 : 0.375, 0], way > 0 ? 0 : 180, () => {
    const crumpled = way < 0 && smile, long = b.segments(crumpled ? 64 : 40, 22), high = 12;
    b.grid(chrome, long, high, (u, v) => { const [x, z, nx, nz] = line(u), a = v * TAU, y = 0.044 * Math.sin(a), out = 0.012 + (Math.cos(a) > 0 ? 0.02 : 0.004) * Math.cos(a), k = crumpled && Math.cos(a) > 0 ? Math.min(1, 1.8 * Math.cos(a)) * Math.exp(-Math.pow((x - SX) / 0.17, 4)) : 0, dent = k * pushed(x, y); return [x + nx * (out - dent), y, z + nz * (out - dent)]; });
    if (crumpled) b.tube(p.paint({ finish: 'steel', color: '#4b4e50' }), spread(SX - 0.15, SX + 0.15, 12).map((x): Vec3 => { const y = bend(x), u = 0.5 + Math.asin(Math.pow(Math.abs(x) / 0.775, 1.25)) / Math.PI / 1.04 * Math.sign(x), z = line(u)[1]; return [x, y, z + 0.0135 + 0.02 * Math.sqrt(1 - Math.pow(y / 0.044, 2)) - pushed(x, y) * Math.exp(-Math.pow((x - SX) / 0.17, 4))]; }), 0.0024, { segments: 4, smooth: 2 });
    for (const s of [1, -1]) { const x = s * 0.4, z = 1.968; b.ellipsoid(chrome, [x, 0.004, z + 0.026], [0.021, 0.066, 0.024], { segments: 12 }); b.box(gap, [x - 0.012, -0.03, z - 0.12], [x + 0.012, 0.03, z], LOOSE); }
  });

  // Wheel houses, the rolled edge of the arches, steel wheels with bright caps.
  for (const a of axles) mirror((s) => {
    const rolled = many(bow + 1, (i): Vec3 => { const [x, y, z] = at(a + Math.cos(i / bow * Math.PI) * arch, false)[0]!; return [s * (x - 0.002), y, z]; }), edge = [[rolled[0]![0], ground + 0.02, rolled[0]![2]] as Vec3, ...rolled, [rolled.at(-1)![0], ground + 0.02, rolled.at(-1)![2]] as Vec3], m = edge.length, deep = edge.map(([x, y, z]): Vec3 => [x - s * 0.27, y, z]), strip: [number, number, number][] = [];
    for (let i = 0; i + 1 < m; i++) strip.push(...(s > 0 ? [[i, i + m + 1, i + 1], [i, i + m, i + m + 1]] : [[i, i + 1, i + m + 1], [i, i + m + 1, i + m]]) as [number, number, number][]); b.mesh(gap, [...edge, ...deep], strip, 60); b.polygon(gap, s > 0 ? [...deep].reverse() : deep, { bake: false }); b.tube(paint, rolled, 0.007, { segments: 4, caps: false });
    b.place([s * (plan(a) - 0.03), tyre, a], s > 0 ? 0 : 180, () => sideways(b, [0, 0, 0], () => {
      const round = b.segments(28, 18), r = tyre; b.lathe(p.paint({ finish: 'rubber', color: '#222223' }), [0, 0, 0], [[0.186, -0.14], [r - 0.02, -0.15], [r, -0.125], [r, -0.025], [r - 0.018, 0], [0.187, -0.006]], round, 40);
      b.lathe(alloy, [0, 0, 0], [[0.188, -0.008], [0.182, 0.001], [0.172, -0.004], [0.16, -0.03], [0.12, -0.022], [0.084, -0.012]], round, 40); b.lathe(chrome, [0, 0, 0], [[0.086, -0.014], [0.085, 0.002], [0.062, 0.02], [0.022, 0.028], [0, 0.029]], b.segments(20, 12), 40);
      for (let i = 0; i < 8; i++) { const c = i / 8 * TAU; b.polygon(gap, many(8, (k): Vec3 => { const q = -k / 8 * TAU, u = 0.137 + Math.cos(q) * 0.011, v = Math.sin(q) * 0.021; return [Math.cos(c) * u - Math.sin(c) * v, -0.0225 + (u - 0.137) * -0.2 + 0.0012, Math.sin(c) * u + Math.cos(c) * v]; }), { bake: false }); }
    }));
  });
  b.quad(gap, [-0.66, ground + 0.045, -half + 0.16], [1.32, 0, 0], [0, 0, COUPE.length - 0.32], { bake: false });

  // Handles, one round mirror, wipers, the cap of the tank, two pipes.
  mirror((s) => { const h = on(COUPE.handles[0]!, s > 0 ? 2.62 : 13.38); b.tube(chrome, [add(h, [0, 0, 0.07]), add(h, [s * 0.024, 0.003, 0.055]), add(h, [s * 0.024, 0.003, -0.055]), add(h, [0, 0, -0.07])], 0.0075, { segments: 6 }); });
  { const o = on(0.2, 2.98); b.tube(chrome, [o, add(o, [0.05, 0.06, 0.01]), add(o, [0.085, 0.09, 0])], 0.006, { segments: 6, smooth: 3 }); facing(add(o, [0.09, 0.095, 0.004]), 1, () => { b.lathe(chrome, [0, 0, 0], [[0.055, -0.004], [0.052, 0.012], [0.026, 0.03], [0, 0.034]], 20); }); facing(add(o, [0.09, 0.095, 0]), -1, () => b.lathe(p.paint(CHROME, 'mirror'), [0, 0, 0], [[0.05, 0.0005], [0, 0.0006]], 20)); }
  for (const t of [7.2, 9.3]) { const from = on(screen[0] + 0.03, t), to = on(screen[0] - 0.2, t - 1.5); b.tube(chrome, [add(from, [0, 0.006, 0]), add(on(screen[0] - 0.08, t - 0.7), [0, 0.022, 0.012]), add(to, [0, 0.016, 0.008])], 0.0035, { segments: 5, smooth: 2 }); }
  { const q = on(-1.3, 3.6), up = normal(-1.3, 3.6); b.cylinder(chrome, q, add(q, scale(up, 0.016)), 0.038, { segments: 18, bevel: 0.004 }); }
  for (const x of [-0.47, -0.41]) { b.cylinder(chrome, [x, 0.2, -half + 0.12], [x, 0.2, -half - 0.035], 0.0225, { segments: 14, bevel: 0.002 }); b.polygon(gap, many(12, (i): Vec3 => [x - Math.cos(i / 12 * TAU) * 0.018, 0.2 + Math.sin(i / 12 * TAU) * 0.018, -half - 0.0356]), { bake: false }); }

  // Two low seats of black leather, a thin wheel, round dials, a shelf behind.
  const floor = ground + 0.12, tail = -0.72, wide = plan(0) * 0.94, high = belt(screen[0]) + 0.01, deck = belt(-1) - 0.06;
  b.polygon(lining, [[wide, floor, 0.44], [wide, floor, tail], [-wide, floor, tail], [-wide, floor, 0.44]], { bake: false }); for (const s of [1, -1] as const) { const line2: Vec3[] = [[s * wide, floor, 0.44], [s * wide, floor, tail], [s * wide, belt(tail), tail], [s * wide, high, 0.44]]; b.polygon(hide, s > 0 ? line2 : line2.reverse(), { bake: false }); }
  b.box(hide, [-wide + 0.01, floor, tail - 0.02], [wide - 0.01, deck, tail], LOOSE); b.quad(lining, [-0.66, deck, tail], [1.32, 0, 0], [0, 0, back[1] - tail], { bake: false }); b.box(hide, [-wide + 0.02, high - 0.2, 0.12], [wide - 0.02, high + 0.012, 0.46], { ...LOOSE, bevel: 0.045 });
  for (const x of [-0.33, 0.33]) {
    b.box(hide, [x - 0.23, floor + 0.05, -0.5], [x + 0.23, floor + 0.2, -0.02], { ...LOOSE, bevel: 0.04 }); for (let i = 0; i < 4; i++) b.tube(hide, [[x - 0.135 + i * 0.09, floor + 0.205, -0.47], [x - 0.135 + i * 0.09, floor + 0.205, -0.06]], 0.034, { segments: 7 });
    b.place([x, floor + 0.15, -0.5], 0, () => { b.box(hide, [-0.22, 0, -0.06], [0.22, 0.5, 0.025], { ...LOOSE, bevel: 0.035 }); for (let i = 0; i < 4; i++) b.tube(hide, [[-0.135 + i * 0.09, 0.05, 0.022], [-0.135 + i * 0.09, 0.45, 0.022]], 0.034, { segments: 7 }); for (const q of [-0.05, 0.05]) b.cylinder(chrome, [q, 0.49, -0.02], [q, 0.57, -0.02], 0.005, { segments: 5, caps: false }); b.box(hide, [-0.12, 0.55, -0.055], [0.12, 0.68, 0.01], { ...LOOSE, bevel: 0.03 }); }, { pitch: -17 });
  }
  b.place([0.33, high - 0.015, 0.02], 0, () => { b.tube(p.paint({ finish: 'cherry', color: '#5a3018' }), many(b.segments(26, 14), (i): Vec3 => { const a = i / b.segments(26, 14) * TAU; return [Math.cos(a) * 0.178, Math.sin(a) * 0.178, 0]; }), 0.0095, { segments: 7, closed: true }); for (const a of [90, 210, 330]) b.along([0, 0, 0.012], [Math.cos(a / 57.3) * 0.172, Math.sin(a / 57.3) * 0.172, 0], (l) => b.box(alloy, [-0.012, 0, -0.0015], [0.012, l, 0.0015], LOOSE)); facing([0, 0, 0.012], -1, () => b.lathe(hide, [0, 0, 0], [[0.034, 0], [0.03, 0.012], [0, 0.017]], 16)); b.cylinder(gap, [0, 0, 0.012], [0, -0.03, 0.2], 0.018, { segments: 8 }); }, { pitch: -20 });
  for (const [x, r] of [[0.24, 0.042], [0.42, 0.042], [0.1, 0.028], [0, 0.028]] as const) facing([x, high - 0.06, 0.119], -1, () => { b.lathe(chrome, [0, 0, 0], [[r, 0], [r, 0.006], [r * 0.9, 0.008]], 16, 40); b.lathe(p.paint({ finish: 'gloss', color: '#0f1011' }), [0, 0, 0], [[r * 0.91, 0.005], [0, 0.005]], 16); b.box(p.paint({ finish: 'gloss', color: '#e8e4d6' }), [-0.0012, 0.0052, 0], [0.0012, 0.0062, r * 0.7], LOOSE); });
  b.cylinder(chrome, [0, floor + 0.05, -0.05], [0.01, floor + 0.3, -0.09], 0.006, { segments: 6 }); b.ellipsoid(p.paint({ finish: 'cherry', color: '#5a3018' }), [0.01, floor + 0.315, -0.092], [0.022, 0.024, 0.022], { segments: 10 });
}

/** An urn for tea, big enough for a funeral: dented aluminium, a brass tap, two black handles, and `text` sprayed round its front. */
function teaUrn(p: Piece): void {
  const { b, w, h, d } = p, r = Math.min(w * 0.42, d * 0.42), tin = p.paint({ finish: 'aluminium', color: str(p.item.color, '#aeb2b0') }), black = p.paint({ finish: 'plastic', color: '#1d1c1b' }), brass = p.paint(BRASS), y0 = h * 0.07, y1 = h * 0.78, n = b.segments(40, 20), dent = (a: number, y: number): number => 1 - 0.075 * Math.exp(-Math.pow((a - 0.9) / 0.3, 2) - Math.pow((y - h * 0.32) / 0.055, 2)) - 0.05 * Math.exp(-Math.pow((a - 5.35) / 0.22, 2) - Math.pow((y - h * 0.6) / 0.04, 2));
  b.lathe(black, [0, 0, 0], [[r * 0.8, 0], [r * 0.8, y0], [r * 0.7, y0]], n, 40);
  const wall = [[0.94, y0], [1.02, y0 + 0.006], [1.02, y0 + 0.02], [1, y0 + 0.024], ...spread(y0 + 0.05, y1 - 0.03, 9).map((y) => [1, y] as const), [1, y1 - 0.012], [1.03, y1 - 0.008], [1.03, y1 + 0.006], [0.97, y1 + 0.008]] as const;
  for (let i = 0; i + 1 < wall.length; i++) b.grid(tin, n, 1, (u, v) => { const [k0, a0] = wall[i]!, [k1, a1] = wall[i + 1]!, y = a0 + (a1 - a0) * v, a = u * TAU, q = r * (k0 + (k1 - k0) * v) * dent(a, y); return [Math.sin(a) * q, y, Math.cos(a) * q]; }, { closed: true });
  b.lathe(tin, [0, y1 + 0.004, 0], [[r * 0.985, 0], [r * 0.99, 0.012], [r * 0.93, 0.022], [r * 0.5, h * 0.085], [r * 0.16, h * 0.105], [0, h * 0.107]], n, 40); b.lathe(black, [0, y1 + h * 0.105, 0], [[0.012, 0], [0.012, 0.014], [0.026, 0.022], [0.026, 0.036], [0.014, 0.043], [0, 0.044]], 16);
  mirror((s) => { b.tube(black, [[s * (r + 0.002), h * 0.52, 0], [s * (r + 0.035), h * 0.53, 0], [s * (r + 0.042), h * 0.6, 0], [s * (r + 0.035), h * 0.67, 0], [s * (r + 0.002), h * 0.68, 0]], 0.0105, { segments: 8, smooth: 3 }); });
  // The tap, its lever and a drop of old tea under it.
  outward(b, [0, h * 0.15, r - 0.004], () => { b.lathe(brass, [0, 0, 0], [[0.024, 0], [0.024, 0.006], [0.012, 0.01], [0.012, 0.05], [0.016, 0.052], [0.016, 0.082], [0.01, 0.088], [0, 0.088]], 16, 40); }); b.cylinder(brass, [0, h * 0.15 + 0.006, r + 0.064], [0, h * 0.15 - 0.05, r + 0.068], 0.0105, { segments: 12, top: 0.0085 }); b.cylinder(brass, [0, h * 0.15, r + 0.062], [0, h * 0.15 + 0.034, r + 0.062], 0.006, { segments: 10 }); b.box(black, [-0.034, h * 0.15 + 0.032, r + 0.055], [0.034, h * 0.15 + 0.044, r + 0.069], { ...LOOSE, bevel: 0.004 });
  const said = texts(p.item.text, ['EPIPHANY'])[0]!, size = Math.min(h * 0.095, r * 2.4 / Math.max(5, said.length)), step = size * 0.86 / r; [...said].forEach((ch, i) => { const a = (i - (said.length - 1) / 2) * step; if (ch !== ' ') b.place([Math.sin(a) * (r + 0.001), h * 0.44, Math.cos(a) * (r + 0.001)], a * 360 / TAU, () => letters(p, { finish: 'gloss', color: str(p.item.ink, '#23303f') }, ch, [0, 0, 0], size, { thick: 0.19, stencil: true })); });
}

/** Red paint on `n` bricks in one row, where a bumper has met a wall more than once. */
function scrapedBricks(p: Piece): void {
  const { b, w, h, d } = p, n = Math.max(1, Math.round(num(p.item.n, 4))), each = w / n, color = str(p.item.color, '#a3262a'), z = -d / 2;
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const long = each * between(p, 0.24, 0.44), tall = h * between(p, 0.1, 0.3), x = -w / 2 + (i + 0.5) * each + jitter(p, each * 0.08), y = h * (0.3 + k * 0.2), a0 = p.random() * 6; b.polygon(p.paint({ finish: 'paint', color: k === 1 ? color : blend(color, '#8a5a4a', 0.35) }), many(11, (q): Vec3 => { const a = q / 11 * TAU, rough = 1 + 0.3 * Math.sin(a * 3 + a0) + 0.2 * Math.sin(a * 5 - a0); return [clamp(x + Math.cos(a) * long * rough, x - each * 0.45, x + each * 0.45), clamp(y + Math.sin(a) * tall * rough, 0, h), z + 0.0006 + k * 0.0003]; }), { bake: false }); }
}

/** A brass hook with a wristwatch on it, for the one room in which it is taken off. */
function watchHook(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, top = h * 0.88, strap = p.paint({ finish: 'leather', color: str(p.item.color, '#5d3a22') }), sw = w * 0.19, out = z + d * 0.52;
  outward(b, [0, top, z], () => b.lathe(p.paint(BRASS), [0, 0, 0], [[0.013, 0], [0.012, 0.003], [0.005, 0.005]], 14, 40)); b.tube(p.paint(BRASS), [[0, top, z + 0.003], [0, top - 0.002, z + d * 0.55], [0, top + 0.008, z + d * 0.82], [0, top + 0.02, z + d * 0.86]], 0.0034, { segments: 7, smooth: 3 });
  // The strap is buckled and hangs as a long loop, the watch in front.
  for (const [x, back] of [[0, 0], [0, 1]] as const) b.tube(strap, [[x, top + 0.004, out - back * 0.012], [x, h * 0.6, out + 0.006 - back * 0.017], [x, h * 0.3, out + 0.006 - back * 0.017], [x, h * 0.1, out - back * 0.011]], 0.0014, { segments: 4, smooth: 2 }); b.box(strap, [-sw, h * 0.62, out + 0.004], [sw, top + 0.001, out + 0.0065], LOOSE); b.box(strap, [-sw, h * 0.08, out + 0.004], [sw, h * 0.34, out + 0.0065], LOOSE); b.box(strap, [-sw, h * 0.08, out - 0.0125], [sw, top + 0.001, out - 0.01], LOOSE); b.box(strap, [-sw, h * 0.08, out - 0.0125], [sw, h * 0.09, out + 0.0065], LOOSE); b.box(strap, [-sw, top - 0.002, out - 0.0125], [sw, top + 0.001, out + 0.0065], LOOSE);
  const r = w * 0.36; outward(b, [0, h * 0.48, out + 0.004], () => { b.lathe(p.paint(STEEL), [0, 0, 0], [[r * 0.9, 0], [r, 0.003], [r, 0.008], [r * 0.86, 0.0105]], 26, 40); b.lathe(p.paint(paper('#f2efe4')), [0, 0, 0], [[r * 0.87, 0.0095], [0, 0.0095]], 22); }); const face = out + 0.0139; b.box(p.paint(paper('#1d1f22')), [-0.0008, h * 0.48, face], [0.0008, h * 0.48 + r * 0.66, face + 0.0003], LOOSE); b.place([0, h * 0.48, face], 0, () => b.box(p.paint(paper('#1d1f22')), [-0.001, 0, 0.0002], [0.001, r * 0.46, 0.0005], LOOSE), { roll: -100 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.place([Math.sin(a) * r * 0.72, h * 0.48 + Math.cos(a) * r * 0.72, face], 0, () => b.box(p.paint(paper('#1d1f22')), [-0.0006, -0.0018, 0], [0.0006, 0.0018, 0.0003], LOOSE), { roll: -i * 30 }); }
}

/** A checked cloth held by two wooden pegs over something that is not to be seen, such as the clock of an oven. */
function peggedTowel(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, white = '#ece8dc', dark = str(p.item.color, '#3f6184'), high = h * 0.94, fold = (x: number, v: number): number => 0.005 + (0.0055 * Math.sin(x * 34 + 1) + 0.004 * Math.sin(x * 17 - 0.6)) * (0.35 + 0.65 * (1 - v)) + 0.007, at = (u: number, v: number): Vec3 => { const x = (u - 0.5) * w * 0.98; return [x, v * high - 0.012 * Math.pow(Math.cos((u - 0.5) * Math.PI * 1.35), 2) * v, z + fold(x, v)]; };
  const cols = 14, rows = Math.max(6, Math.round(14 * h / w)); for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const k = i % 2 + j % 2; b.grid(p.paint(cloth(k === 0 ? white : blend(white, dark, k * 0.48), 'cotton')), 2, 1, (u, v) => at((i + u) / cols, (j + v) / rows)); }
  mirror((s) => b.place([s * w * 0.36, high - 0.03, z + 0.012], s * 3, () => { for (const q of [0, 1]) b.box(p.paint(wood('#cda56a', 'pine')), [-0.0055, 0, q * 0.0095 - 0.002], [0.0055, 0.062, q * 0.0095 + 0.005], { ...LOOSE, bevel: 0.0012 }); b.tube(p.paint(STEEL), [[-0.0062, 0.03, -0.003], [0.0062, 0.032, -0.003], [0.0062, 0.032, 0.0155], [-0.0062, 0.03, 0.0155]], 0.0008, { segments: 4, closed: true }); }));
}

/** A white soufflé dish with a glued crack down one side and a collar of baking paper. */
function souffleDish(p: Piece): void {
  const { b, w, h } = p, r = w * 0.46, low = h * 0.66, white = p.paint({ finish: 'gloss', color: '#f1efe7' }), n = b.segments(48, 24); b.lathe(white, [0, 0, 0], [[r * 0.9, 0], [r * 0.93, 0.004]], n); b.grid(white, n * 2, 1, (u, v) => { const a = u * TAU, q = r * (0.93 + 0.03 * v) + 0.0022 * Math.cos(a * 36); return [Math.sin(a) * q, 0.004 + v * (low - 0.014), Math.cos(a) * q]; }, { closed: true });
  b.lathe(white, [0, 0, 0], [[r * 0.955, low - 0.011], [r, low - 0.009], [r, low - 0.001], [r * 0.95, low], [r * 0.9, low - 0.004], [r * 0.88, 0.012], [0, 0.011]], n, 40); b.tube(p.paint(paper('#8a6a44')), spread(0.004, low, 9).map((y, i): Vec3 => { const a = 0.42 + 0.05 * Math.sin(i * 2.1), q = r * 0.965 + 0.0025; return [Math.sin(a) * q, y, Math.cos(a) * q]; }), 0.0008, { segments: 4 });
  const collar = p.paint(paper('#e3d6b8'), 'thin'); b.grid(collar, n, 2, (u, v) => { const a = 0.9 + u * (TAU + 0.25), q = r * 0.985 + 0.0035 + 0.003 * v + 0.0012 * Math.sin(a * 9) * v + (u > 0.96 ? 0.003 : 0); return [Math.sin(a) * q, low * 0.45 + v * (h - low * 0.45), Math.cos(a) * q]; }); b.tube(p.paint(cloth('#d9d2bd')), many(24, (i): Vec3 => { const a = i / 24 * TAU; return [Math.sin(a) * (r + 0.0062), low * 0.72, Math.cos(a) * (r + 0.0062)]; }), 0.0011, { segments: 4, closed: true });
}

export const kinds = { 'two-seater': twoSeater, 'tea-urn': teaUrn, 'scraped-bricks': scrapedBricks, 'watch-hook': watchHook, 'pegged-towel': peggedTowel, 'souffle-dish': souffleDish };
