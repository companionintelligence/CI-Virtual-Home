import type { SKETCHES as NAMES } from './names';
import { blend, lab, mixed, tone, type Lab } from './color';
import { smoothed, type Point, type Sheet } from './sheet';

type Painter = (s: Sheet) => void;

const clamp = (v: number): number => Math.min(1, Math.max(0, v));
/** From `a` to `c` in a bow that `sag` pushes to the right of the way there, in shares of its length. */
const bow = (a: Point, c: Point, sag: number, n = 7): Point[] => Array.from({ length: n }, (_, i): Point => { const t = i / n, k = 4 * t * (1 - t) * sag; return [a[0] + (c[0] - a[0]) * t - (c[1] - a[1]) * k, a[1] + (c[1] - a[1]) * t + (c[0] - a[0]) * k]; });

/** A dragon in wax crayon: thick outlines, and scribbles that go a little over them. */
const dragon: Painter = (s) => {
  const [paper, green, orange, yellow, dark] = s.inks, { w, h } = s, P = (x: number, y: number): Point => [x * w, y * h / 1.12], red = '#d63a2c', black = '#2a2724', rust = blend(orange, red, 0.55);
  const wax = (path: readonly Point[], color: string, width = 0.0165, closed = false): void => { const hand = path.map(([x, y]): Point => [x + s.about(0.006), y + s.about(0.006)]); s.brush(closed ? [...hand, hand[0]!, hand[1]!] : hand, width, color, { bristles: 7, dry: 0.04, streak: 0.05, alpha: 0.85, taper: 0.1 }); };
  /** To and fro within an outline, and over it by a hair. */
  const scribble = (outline: readonly Point[], color: string, angle: number, gap = 0.021, width = 0.021): void => {
    const xs = outline.map((q) => q[0]), ys = outline.map((q) => q[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.hypot(Math.max(...xs) - x, Math.max(...ys) - y), at = (u: number, v: number): Point => [x + u * Math.cos(angle) - v * Math.sin(angle), y + u * Math.sin(angle) + v * Math.cos(angle)];
    s.inside(outline.map(([u, v]): Point => [x + (u - x) * 1.035 + s.about(0.012), y + (v - y) * 1.035 + s.about(0.012)]), () => { let side = 1; for (let v = -r; v < r; v += gap * s.between(0.75, 1.3)) { wax([at(-r * side, v), at(0, v + gap * 0.3 + s.about(0.008)), at(r * side, v + gap * 0.6)], tone(color, s.about(0.05)), width * s.between(0.8, 1.15)); side = -side; } });
  };
  // Sky as a few long scribbles, the sun in its corner.
  for (let i = 0; i < 5; i++) wax(s.times(9, (_, t) => P(-0.04 + t * 0.74, 0.035 + i * 0.024 + (i % 2 ? 1 : -1) * 0.008 * Math.sin(t * 11 + i))), tone('#6db3e2', s.about(0.05)), 0.019);
  const sun = s.round(...P(0.985, 0.03), 0.135, { wobble: 0.01 }); scribble(sun, yellow, 0.6, 0.02); wax(sun, tone(orange, 0.04), 0.012, true); for (let i = 0; i < 6; i++) { const q = 1.62 + i * 0.29; wax([P(0.985 + Math.cos(q) * 0.17, 0.03 + Math.sin(q) * 0.17), P(0.985 + Math.cos(q) * s.between(0.24, 0.29), 0.03 + Math.sin(q) * s.between(0.24, 0.29))], yellow, 0.017); }
  /** A wing with its fingers: from its front root over the tip, down scallop by scallop, and back. */
  const wing = (front: Point, tip: Point, fingers: readonly Point[], root: Point, color: string): void => {
    const outline = [...bow(front, tip, -0.1), ...[tip, ...fingers].flatMap((q, i, all) => bow(q, all[i + 1] ?? root, -0.2)), root]; s.shape(outline, paper, 1, true); scribble(outline, color, -0.95, 0.019);
    const middle: Point = [(front[0] + root[0]) / 2, (front[1] + root[1]) / 2]; for (const q of fingers) wax(bow(middle, q, 0.06), rust, 0.011); wax(outline, rust, 0.016, true);
  };
  wing(P(0.585, 0.565), P(0.545, 0.135), [P(0.455, 0.27), P(0.42, 0.42)], P(0.5, 0.6), tone(orange, -0.03));
  // The tail ends in an arrow; spikes run up the spine.
  const arrow = [P(0.015, 0.615), P(0.125, 0.555), P(0.105, 0.715)]; scribble(arrow, orange, 0.3, 0.018); wax(arrow, rust, 0.015, true);
  const spine = [P(0.1, 0.665), P(0.165, 0.695), P(0.24, 0.66), P(0.31, 0.6), P(0.4, 0.565), P(0.5, 0.555), P(0.585, 0.53), P(0.625, 0.455), P(0.645, 0.375), P(0.69, 0.312), P(0.76, 0.29)];
  for (let i = 1; i < spine.length - 1; i++) for (const t of [0, 0.5]) { const a = spine[i]!, c = spine[i + 1]!, l = Math.hypot(c[0] - a[0], c[1] - a[1]), [ux, uy] = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], x = a[0] + (c[0] - a[0]) * t, y = a[1] + (c[1] - a[1]) * t, tall = s.between(0.045, 0.06), spike: Point[] = [[x - ux * 0.021, y - uy * 0.021], [x + uy * tall, y - ux * tall], [x + ux * 0.021, y + uy * 0.021]]; s.shape(spike, yellow, 0.9, true); wax(spike, rust, 0.009, true); }
  // Legs, the far ones first.
  const foot = (x: number, y: number, color: string): void => {
    const leg = [P(x - 0.05, y - 0.16), P(x + 0.05, y - 0.165), P(x + 0.042, y - 0.05), P(x + 0.095, y - 0.02), P(x + 0.09, y + 0.012), P(x - 0.045, y + 0.014)]; s.shape(leg, paper); scribble(leg, color, 0.2, 0.019); wax(leg, dark, 0.0145, true);
    for (const d of [0.02, 0.055, 0.09]) { const claw = [P(x + d - 0.014, y + 0.008), P(x + d + 0.014, y + 0.008), P(x + d + 0.012, y + 0.036)]; s.shape(claw, '#fffdf6', 1, true); wax(claw, black, 0.007, true); }
  };
  foot(0.455, 0.965, tone(green, -0.07)); foot(0.68, 0.955, tone(green, -0.07)); 
  const body = [...spine, P(0.835, 0.325), P(0.895, 0.362), P(0.905, 0.4), P(0.835, 0.41), P(0.775, 0.415), P(0.81, 0.447), P(0.872, 0.452), P(0.868, 0.482), P(0.79, 0.5), P(0.745, 0.56), P(0.74, 0.68), P(0.695, 0.8), P(0.56, 0.86), P(0.4, 0.85), P(0.27, 0.8), P(0.16, 0.765), P(0.085, 0.72)];
  s.shape(body, paper); scribble(body, green, 0.75, 0.02, 0.022); scribble(body, tone(green, 0.05), -0.6, 0.042, 0.017); foot(0.36, 0.985, green); foot(0.6, 0.985, green);
  const belly = [P(0.728, 0.6), P(0.725, 0.69), P(0.68, 0.785), P(0.56, 0.845), P(0.41, 0.835), P(0.45, 0.785), P(0.58, 0.75), P(0.655, 0.67), P(0.68, 0.59)]; s.shape(belly, paper, 0.75); scribble(belly, yellow, 0.1, 0.018, 0.02); for (const [a, c] of [[P(0.68, 0.6), P(0.73, 0.625)], [P(0.66, 0.665), P(0.722, 0.7)], [P(0.615, 0.72), P(0.68, 0.782)], [P(0.545, 0.76), P(0.59, 0.835)], [P(0.475, 0.785), P(0.49, 0.845)]] as const) wax(bow(a, c, 0.15), tone(green, -0.05), 0.0095);
  wax(body, dark, 0.018, true);
  wing(P(0.505, 0.6), P(0.3, 0.135), [P(0.185, 0.27), P(0.135, 0.4), P(0.2, 0.52)], P(0.375, 0.635), orange);
  // An arm that waves, the face, and the fire.
  const arm = [P(0.7, 0.6), P(0.775, 0.625), P(0.83, 0.585), P(0.85, 0.61), P(0.79, 0.675), P(0.7, 0.655)]; s.shape(arm, paper); scribble(arm, green, 0.4, 0.018); wax(arm, dark, 0.013, true); for (const [x, y] of [[0.845, 0.565], [0.872, 0.585], [0.872, 0.615]] as const) wax([P(0.843, 0.596), P(x, y)], black, 0.009);
  for (const [x, lean] of [[0.7, -0.04], [0.735, -0.025]] as const) { const horn = [P(x - 0.018, 0.308), P(x + lean, 0.225), P(x + 0.022, 0.296)]; s.shape(horn, yellow, 1, true); wax(horn, rust, 0.01, true); }
  s.shape(s.round(...P(0.772, 0.352), 0.034), '#ffffff'); wax(s.round(...P(0.772, 0.352), 0.034), black, 0.0085, true); s.shape(s.round(...P(0.781, 0.356), 0.0155), black); s.dot(...P(0.777, 0.35), 0.0045, '#ffffff'); wax([P(0.742, 0.302), P(0.775, 0.298), P(0.803, 0.313)], dark, 0.01); s.shape(s.round(...P(0.868, 0.368), 0.0085), black);
  wax([P(0.9, 0.402), P(0.835, 0.412), P(0.772, 0.415), P(0.748, 0.395)], black, 0.01); for (const x of [0.805, 0.842, 0.875]) { const tooth = [P(x - 0.011, 0.409), P(x + 0.011, 0.407), P(x, 0.435)]; s.shape(tooth, '#ffffff', 1, true); wax(tooth, black, 0.0055, true); }
  const fire = (k: number): Point[] => ([[0.888, 0.43], [0.94, 0.385], [0.945, 0.415], [1.015, 0.37], [0.99, 0.425], [1.03, 0.45], [0.98, 0.462], [1.0, 0.52], [0.938, 0.478]] as const).map(([x, y]) => P(0.89 + (x - 0.89) * k, 0.435 + (y - 0.435) * k)); s.shape(fire(1), paper, 1, true); scribble(fire(1), red, 0.1, 0.014, 0.017); s.shape(fire(0.55), yellow, 0.95, true); wax(fire(1), rust, 0.008, true);
  // Grass in quick strokes up and down, two flowers in it.
  let up = false; const blades = s.times(58, (_, t): Point => { up = !up; return P(-0.03 + t * 1.06, up ? s.between(0.985, 1.03) : s.between(1.075, 1.11)); }); for (let i = 0; i + 1 < blades.length; i++) wax([blades[i]!, blades[i + 1]!], i % 3 ? tone(green, s.about(0.06)) : dark, 0.014);
  for (const [x, y, color] of [[0.13, 0.93, red], [0.89, 0.925, '#7b4bb0']] as const) { wax([P(x, y), P(x + 0.006, y + 0.1)], green, 0.011); for (let i = 0; i < 5; i++) { const q = i * 1.257; s.shape(s.round(P(x, y)[0] + Math.cos(q) * 0.021, P(x, y)[1] + Math.sin(q) * 0.021, 0.0145), color, 0.9); } s.shape(s.round(...P(x, y), 0.0125), yellow); }
  // Wax only takes hold on the raised grain of the sheet.
  const { c } = s; c.fillStyle = paper; for (let i = 0; i < 26000; i++) { const x = s.random() * w, y = s.random() * h; if (s.noise.value(x * 70, y * 70) < 0.42) continue; const r = s.between(0.0012, 0.0034); c.globalAlpha = s.between(0.35, 0.8); c.fillRect(x, y, r, r); } c.globalAlpha = 1;
  s.surface = { tooth: 0.7, pigment: 0.6, impasto: 0 };
};

/** One fern frond in pencil, leaflet by leaflet, over the faint lines that placed it. */
const fern: Painter = (s) => {
  const [paper, lead] = s.inks, { w, h } = s, stem = smoothed(([[0.36, 0.975], [0.372, 0.85], [0.41, 0.66], [0.475, 0.44], [0.555, 0.25], [0.625, 0.135], [0.685, 0.085]] as const).map(([x, y]): Point => [x * w, y * h]), 16), n = stem.length;
  const on = (t: number): { at: Point; turn: number } => { const v = clamp(t) * (n - 1), i = Math.min(n - 2, Math.floor(v)), a = stem[i]!, c = stem[i + 1]!; return { at: [a[0] + (c[0] - a[0]) * (v - i), a[1] + (c[1] - a[1]) * (v - i)], turn: Math.atan2(c[1] - a[1], c[0] - a[0]) }; };
  const pencil = (path: readonly Point[], width: number, alpha: number): void => { s.pen(path, width, lead, { alpha, taper: 0.5, uneven: 0.45 }); };
  s.fill(s.fade([0, 0], [w, h], tone(paper, 0.008), tone(paper, -0.02)));
  // The first light lines: where it goes, and how far its sides reach.
  const reach = (t: number): number => 0.37 * w * clamp((t - 0.1) / 0.2) ** 0.55 * (t > 0.34 ? clamp((1.02 - t) / 0.68) ** 0.92 : 1), pairs = 21, base = 0.16;
  pencil([on(0).at, on(0.3).at, on(0.6).at, [0.72 * w, 0.03 * h]], 0.002, 0.28); for (const sign of [-1, 1]) pencil(s.times(9, (_, t) => { const q = base + t * 0.84, { at, turn } = on(q), a = turn + sign * 1.05; return [at[0] + Math.cos(a) * (reach(q) + 0.03), at[1] + Math.sin(a) * (reach(q) + 0.03)] as Point; }), 0.0019, 0.22);
  for (let i = 0; i < pairs * 2; i++) {
    const sign = i % 2 ? 1 : -1, k = (Math.floor(i / 2) + (i % 2) * 0.35) / pairs, t = base + (0.985 - base) * k ** 0.93, { at, turn } = on(t), long = reach(t) * s.between(0.94, 1.05), a = turn + sign * (1.2 - 0.4 * k) + s.about(0.05), bend = -sign * 0.34, shade = sign > 0 ? 0.3 : 0.15;
    const rib = s.times(9, (_, u): Point => { const q = a + bend * u; return [at[0] + Math.cos(q) * long * u, at[1] + Math.sin(q) * long * u]; }), m = Math.max(3, Math.round(4 + long * 32));
    for (let j = 0; j < m; j++) for (const flank of [-1, 1]) {
      const u = 0.07 + 0.9 * (j + (flank > 0 ? 0.3 : 0)) / m, f = u * 8, e = Math.min(7, Math.floor(f)), x = rib[e]![0] + (rib[e + 1]![0] - rib[e]![0]) * (f - e), y = rib[e]![1] + (rib[e + 1]![1] - rib[e]![1]) * (f - e), size = (0.012 + long * 0.17) * (1 - 0.8 * u ** 1.3) * s.between(0.9, 1.1), q = a + bend * u + flank * (1.02 - 0.25 * u), c = Math.cos(q), d = Math.sin(q), wide = Math.min(size * 0.27, long * 0.42 / m), L = (p: number, r: number): Point => [x + c * p * size - d * r * wide, y + d * p * size + c * r * wide];
      const leaf = [L(0, -0.55), L(0.3, -1), L(0.72, -0.8), L(1, 0), L(0.72, 0.8), L(0.3, 1), L(0, 0.55)]; s.shape(leaf, tone(paper, 0.004), 0.9); s.shape(leaf, lead, shade * s.between(0.7, 1.25)); s.line(leaf, 0.0019, lead, s.between(0.6, 0.9), { closed: true }); s.line([L(0.05, 0), L(0.85, 0)], 0.0014, lead, 0.5);
      if (flank > 0 && size > 0.022) for (const r of [0.35, 0.6]) s.line([L(0.2, r), L(0.75, r * 0.85)], 0.0013, lead, 0.4);
    }
    pencil(rib, 0.0042, 0.85);
  }
  // The stem, round by its shaded side, a few scales at its foot, its tip still rolled up.
  for (const [off, width, alpha] of [[-0.0034, 0.003, 0.8], [0.0034, 0.0046, 0.95], [0.0012, 0.0036, 0.45]] as const) pencil(stem.map(([x, y], i): Point => [x + off * (1.5 - i / n) * 1.5, y]), width, alpha);
  for (let i = 0; i < 46; i++) { const { at } = on(s.random() ** 1.5 * 0.9), r = 0.0052; s.line([[at[0] + r * 0.1, at[1] + s.about(0.003)], [at[0] + r, at[1] - 0.004]], 0.0014, lead, 0.55); }
  for (let i = 0; i < 16; i++) { const { at } = on(s.random() * 0.12), side = s.random() < 0.5 ? -1 : 1; pencil([at, [at[0] + side * 0.012, at[1] - 0.004], [at[0] + side * 0.018, at[1] - 0.016]], 0.0024, 0.6); }
  const [x, y] = stem[n - 1]!; pencil(s.times(26, (_, t): Point => { const q = -2.2 + t * 10.5, r = 0.021 * (1 - t * 0.85); return [x + 0.014 + Math.cos(q) * r, y + 0.013 + Math.sin(q) * r]; }), 0.0036, 0.9);
  // Where the hand lay and rubbed.
  for (let i = 0; i < 5; i++) s.shape(s.round(w * s.between(0.62, 0.9), h * s.between(0.62, 0.92), s.between(0.04, 0.09), { wobble: 0.05 }), lead, 0.014);
  s.surface = { tooth: 0.95, pigment: 0.75, impasto: 0 };
};

const holds = (shape: readonly Point[], x: number, y: number): boolean => { let inside = false; shape.forEach(([ax, ay], i) => { const [bx, by] = shape[(i + 1) % shape.length]!; if (ay > y !== by > y && x < ax + (bx - ax) * (y - ay) / (by - ay)) inside = !inside; }); return inside; };

/** A white house in its garden in evening light, in oil. */
const house: Painter = (s) => {
  const [paper, a, b, , dark] = s.inks, { w, h } = s, P = (x: number, y: number): Point => [x * w, y * h / 1.12], L = (color: string): Lab => lab(color), salt = s.random() * 40;
  const gable = [P(0.2, 0.83), P(0.2, 0.545), P(0.335, 0.39), P(0.475, 0.56), P(0.475, 0.86)], flank = [P(0.475, 0.86), P(0.475, 0.56), P(0.83, 0.545), P(0.83, 0.81)], roof = [P(0.335, 0.365), P(0.7, 0.375), P(0.862, 0.552), P(0.505, 0.578)], stack = [P(0.585, 0.29), P(0.645, 0.29), P(0.645, 0.42), P(0.585, 0.42)];
  const lit = L(blend('#f6ead2', paper, 0.3)), dim = L('#b9a9a4'), tile = L(blend('#b34a2f', a, 0.25)), glowing = L('#d9774a'), brick = L('#8c4835'), high = L(blend('#6f9dbd', b, 0.12)), low = L('#f6d9a4'), cloud = L('#fbeed8'), under = L('#b9a7b4'), hill = L('#8c9fa9'), wood = L('#3f5238'), leafy = L('#6d8245'), gold = L('#c3b254'), lawn = L('#8fa04b'), shadow = L('#4a5b3c'), sand = L('#dcc39b');
  const horizon = h * 0.6, ridge = (x: number): number => horizon - h * (0.03 + 0.07 * s.noise.fbm(x * 1.7 + salt, 3, 3)), woods = (x: number): number => horizon - h * (0.045 + 0.15 * s.noise.fbm(x * 3.4 + salt, 9, 3) * (0.55 + 0.45 * Math.sin(x * 5 + 0.6))), way = (y: number): Point => { const d = clamp((y - h * 0.735) / (h * 0.265)); return [w * (0.665 - 0.05 * d - 0.16 * d * d), w * (0.03 + 0.12 * d ** 1.4)]; };
  const shade = [P(0.83, 0.81), P(1.05, 0.83), P(1.05, 0.9), P(0.86, 0.905), P(0.475, 0.915), P(0.475, 0.86)];
  const color = (x: number, y: number): Lab => {
    if (holds(roof, x, y)) return mixed(tile, glowing, clamp((x / w - 0.35) * 0.5 + s.noise.value(x * 26, y * 60) * 0.55));
    if (holds(stack, x, y)) return mixed(brick, glowing, x / w < 0.612 ? 0.5 : 0);
    if (holds(gable, x, y)) return mixed(lit, L('#efc98d'), clamp((y / h - 0.4) * 0.6) + s.noise.value(x * 14, y * 40) * 0.16);
    if (holds(flank, x, y)) return mixed(dim, L('#8f8794'), clamp((0.615 - y / h) * 5) * 0.7 + s.noise.value(x * 14, y * 40) * 0.2);
    if (y < woods(x)) { if (y > ridge(x)) return mixed(hill, low, 0.25 + s.noise.value(x * 20, y * 30) * 0.12); const t = clamp(y / horizon), n = s.noise.fbm(x * 1.7 + salt, y * 4.4, 4), top = s.noise.fbm(x * 1.7 + salt - 0.1, y * 4.4 - 0.32, 4); return mixed(mixed(high, low, t ** 1.5), mixed(under, cloud, clamp(0.6 + (n - top) * 3.5)), clamp((n - 0.44) * 6) * 0.92); }
    if (y < horizon + h * 0.012) return mixed(wood, mixed(leafy, gold, 0.35), clamp((s.noise.value(x * 24, y * 30) - 0.35) * 1.3));
    const [middle, half] = way(y), off = Math.abs(x - middle) / half; if (y > h * 0.735 && off < 1) return mixed(sand, L('#b08f70'), clamp(off - 0.45) + (s.noise.value(x * 34, y * 60) > 0.6 ? 0.18 : 0));
    const near = clamp((y - horizon) / (h - horizon)), ground = mixed(mixed(gold, lawn, 0.35 + near * 0.5), shadow, clamp((s.noise.fbm(x * 3 + salt, y * 9, 3) - 0.46) * 2.4) + near * 0.16); return holds(shade, x, y) ? mixed(ground, shadow, 0.78) : ground;
  };
  const flow = (x: number, y: number): number => (holds(roof, x, y) ? 0.83 : holds(stack, x, y) || holds(gable, x, y) || holds(flank, x, y) ? 0.02 : y < woods(x) ? s.noise.fbm(x * 2 + salt, y * 3, 2) * 1.4 - 0.7 : y < horizon ? -1.2 + s.about(0.8) : -0.06);
  const built = (x: number, y: number): boolean => holds(roof, x, y) || holds(stack, x, y) || holds(gable, x, y) || holds(flank, x, y);
  s.oil(color, [{ width: 0.05, length: 0.14, gap: 0.03, angle: flow, jitter: 0.02 }, { width: 0.022, length: 0.066, gap: 0.0165, angle: flow, jitter: 0.03 }, { width: 0.0095, length: 0.034, gap: 0.0125, angle: flow, jitter: 0.045, bristles: 3 }, { width: 0.0085, length: 0.02, gap: 0.0085, angle: flow, jitter: 0.03, bristles: 3, where: built }]);
  const put = (path: readonly Point[], width: number, tint: string, bristles = 5): void => { s.brush(path, width, tint, { bristles, dry: 0.08, streak: 0.05, alpha: 0.9, taper: 0.1 }); };
  // Smoke, then the edges that a small brush sets.
  for (let i = 0; i < 190; i++) { const t = s.random() ** 0.8, q = s.random() * 6.3, r = (0.008 + 0.034 * t) * Math.sqrt(s.random()); s.dab(...P(0.615 + 0.035 * Math.sin(t * 5.2) + 0.075 * t * t + Math.cos(q) * r, 0.28 - 0.215 * t + Math.sin(q) * r * 0.8), 0.016 + 0.022 * t, 0.009, -0.9 + s.about(1.1), mixed(cloud, under, clamp(0.35 + Math.sin(q) * 0.35 + s.about(0.3))), 0.75 - 0.45 * t); }
  for (const x of [0.206, 0.822]) put([P(x, x < 0.5 ? 0.55 : 0.552), P(x, x < 0.5 ? 0.83 : 0.81)], 0.013, x < 0.5 ? '#fff6e4' : '#d2c6c2', 5);
  for (const x of [0.186, 0.502]) { put([P(x + (0.335 - x) * 0.04, 0.6 - 0.025), P(0.335, 0.4)], 0.007, '#6f5a55', 3); put([P(x, x < 0.3 ? 0.572 : 0.584), P(0.335, 0.379)], 0.0145, '#f7efdf'); } put([P(0.5, 0.584), P(0.68, 0.57), P(0.865, 0.557)], 0.0115, '#f0e2cb'); put([P(0.482, 0.598), P(0.66, 0.585), P(0.835, 0.57)], 0.011, '#6d6470'); put([P(0.335, 0.366), P(0.52, 0.369), P(0.702, 0.374)], 0.0085, '#e59a6c');
  for (let i = 1; i < 6; i++) { const t = i / 6; put([P(0.335 + 0.17 * t, 0.365 + 0.213 * t), P(0.7 + 0.162 * t, 0.375 + 0.177 * t)], 0.0042, i % 2 ? '#8a3524' : '#cf6f49', 3); } put([P(0.578, 0.292), P(0.652, 0.292)], 0.012, '#d9a088'); put([P(0.475, 0.575), P(0.475, 0.855)], 0.006, '#fbf3e2', 3);
  for (let i = 1; i < 9; i++) { const y = 0.6 + i * 0.027; put([P(0.482, y), P(0.826, y - 0.012)], 0.0024, '#8d818a', 2); put([P(0.205, y - 0.022), P(0.47, y + 0.004)], 0.0022, '#d8bf9c', 2); }
  const pane = (x: number, y: number, wide: number, tall: number, skew: number, frame: string): void => { const at = (u: number, v: number): Point => P(x + u * wide, y + v * tall + u * skew); s.shape([at(-0.1, -0.08), at(1.1, -0.08), at(1.1, 1.08), at(-0.1, 1.08)], frame, 1, true); s.shape([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], '#4d4a55', 1, true); for (let i = 0; i < 5; i++) put([at(0.05, 0.1 + i * 0.2), at(0.95, 0.08 + i * 0.2)], tall * 0.21, blend('#ffd77e', '#d98a3a', clamp(i / 5 + s.about(0.3))), 5); put([at(0.5, 0), at(0.5, 1)], 0.0052, frame, 3); put([at(0, 0.5), at(1, 0.5)], 0.0052, frame, 3); put([at(-0.16, 1.1), at(1.16, 1.1)], 0.008, tone(frame, 0.03), 3); };
  pane(0.292, 0.625, 0.088, 0.115, 0.008, '#fffaf0'); pane(0.316, 0.482, 0.04, 0.055, 0.003, '#fffaf0'); pane(0.515, 0.65, 0.065, 0.095, -0.002, '#d8cbc4'); pane(0.735, 0.642, 0.062, 0.092, -0.002, '#d8cbc4');
  const door = blend('#2f6673', b, 0.2); s.shape([P(0.628, 0.632), P(0.702, 0.629), P(0.702, 0.833), P(0.628, 0.84)], '#d8cbc4', 1, true); s.shape([P(0.637, 0.643), P(0.693, 0.641), P(0.693, 0.832), P(0.637, 0.838)], door, 1, true); for (let i = 0; i < 4; i++) put([P(0.644 + i * 0.014, 0.65), P(0.644 + i * 0.014, 0.83)], 0.013, tone(door, s.about(0.07)), 5); s.dot(...P(0.685, 0.745), 0.0052, '#f3c65c'); put([P(0.612, 0.848), P(0.718, 0.838)], 0.017, '#cdbda9'); put([P(0.606, 0.862), P(0.724, 0.851)], 0.01, '#7f7472');
  // The tree beside it, dabbed from dark to light, its trunk in front of the wall's corner.
  const tree = (x: number, y: number, r: number, foot: number, count: number): void => {
    put([P(x + 0.01, foot), P(x - 0.004, (foot + y) / 2), P(x + 0.006, y)], r * 0.17, '#4b3a30', 9); put([P(x + 0.004, (foot + y * 1.2) / 2.2), P(x + r * 0.5, y + r * 0.1)], r * 0.08, '#57443a'); for (let i = 0; i < count; i++) { const q = s.random() * 6.3, d = Math.sqrt(s.random()), u = Math.cos(q) * d, v = Math.sin(q) * d, light = clamp(0.5 - u * 0.5 - v * 0.45 + s.about(0.35)), k = 1 + 0.18 * Math.sin(q * 5 + salt); s.dab(...P(x + u * r * k, y + v * r * 1.08 * k), s.between(0.018, 0.036), 0.0125, s.random() * 3, light > 0.66 ? mixed(gold, leafy, 0.35) : light > 0.38 ? leafy : wood, 0.9); }
  };
  tree(0.075, 0.42, 0.17, 0.92, 620); tree(0.945, 0.6, 0.1, 0.83, 230);
  // Hedge and flowers along the walls and the path, long grass at the front.
  for (let i = 0; i < 260; i++) { const x = s.between(0.2, 0.62), y = (x < 0.475 ? 0.835 + (x - 0.2) * 0.12 : 0.868 - (x - 0.475) * 0.1) + s.about(0.026); s.dab(...P(x, y), 0.021, 0.01, s.random() * 3, s.random() < 0.55 ? wood : leafy, 0.9); }
  for (let i = 0; i < 210; i++) { const y = s.between(0.86, 1.1) * h / 1.12, [middle, half] = way(y), side = s.random() < 0.5 ? -1 : 1, x = middle + side * (half + 0.012 + s.random() ** 1.6 * 0.12), k = 0.5 + (y / h - 0.76) * 2.6; s.dab(x, y, 0.016 * k, 0.0125 * k, s.random() * 3, s.pick(['#d8452f', '#f4eee2', '#e9b93a', '#c9508a', '#d8452f']), 0.95); s.dab(x + s.about(0.01), y + 0.016 * k, 0.026 * k, 0.005 * k, -1.4 + s.about(0.4), leafy, 0.8); }
  for (let i = 0; i < 170; i++) { const x = s.random() * w, y = h * s.between(0.93, 1.02), [middle, half] = way(y); if (Math.abs(x - middle) > half * 0.95) s.dab(x, y, 0.05, 0.0042, -1.5 + s.about(0.6), s.pick([gold, lawn, shadow, leafy]), 0.85); }
  put([P(0.33, 1.105), P(0.36, 1.1)], 0.004, dark, 2);
  s.surface = { tooth: 0.55, pigment: 0.1, impasto: 1 };
};

export const SKETCHES: Readonly<Record<(typeof NAMES)[number], Painter>> = { dragon, fern, house };
