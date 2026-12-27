import { type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { between, jitter, mirror, pick } from '../parts/d/shapes';
import { blend, board, CHROME, cord, enamel, frame, front, hoop, hung, IRON, letters, LOOSE, lying, many, num, oneOf, outward, paper, screw, sideways, STEEL, str, TAU, texts, wood, words } from './make';

/** What stands in a practice of architects. */
const OLD_BRASS = { finish: 'brass', color: '#a98a4f' } as const, SHEET = '#f3f0e6', INK = '#3b444b';
type Line = readonly [x0: number, y0: number, x1: number, y1: number, thick?: number];

/** A drawing in ink on a sheet that faces +Z, `w` by `h` around `at`. The sheet is measured 0 to 1 from its lower left corner. */
function drawn(p: Piece, at: Vec3, w: number, h: number, lines: readonly Line[], { color = INK, sheet = SHEET }: { color?: string; sheet?: string } = {}): void {
  const { b } = p, ink = p.paint(paper(color)), x = at[0] - w / 2, y = at[1] - h / 2, z = at[2] + 0.0005; front(b, p.paint(paper(sheet)), at, w, h);
  for (const [x0, y0, x1, y1, t = 0.0022] of lines) {
    const ax = x + x0 * w, ay = y + y0 * h, bx = x + x1 * w, by = y + y1 * h, l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l * t / 2, ny = (bx - ax) / l * t / 2;
    b.polygon(ink, [[ax - nx, ay - ny, z], [bx - nx, by - ny, z], [bx + nx, by + ny, z], [ax + nx, ay + ny, z]], { bake: false });
  }
}
const box = (x0: number, y0: number, x1: number, y1: number, t = 0.0022): Line[] => [[x0, y0, x1, y0, t], [x1, y0, x1, y1, t], [x1, y1, x0, y1, t], [x0, y1, x0, y0, t]];
/** The field with the names, at the lower right of every sheet. */
const TITLE: readonly Line[] = [...box(0.74, 0.05, 0.96, 0.17, 0.0014), [0.74, 0.11, 0.96, 0.11, 0.0014]];
/** What the practice draws: a school as a plan, the section of a stair, a street front, the edge of a roof. */
const DRAWINGS: readonly (readonly Line[])[] = [
  [...box(0.12, 0.26, 0.88, 0.86, 0.006), [0.4, 0.26, 0.4, 0.86, 0.004], [0.62, 0.26, 0.62, 0.86, 0.004], [0.12, 0.54, 0.4, 0.54, 0.004], [0.62, 0.58, 0.88, 0.58, 0.004], ...many(6, (i): Line => [0.44 + i * 0.03, 0.4, 0.44 + i * 0.03, 0.52, 0.0014]), ...many(8, (i): Line => [0.12 + i * 0.108, 0.9, 0.12 + i * 0.108, 0.93, 0.0014]), [0.12, 0.915, 0.88, 0.915, 0.0012]],
  [[0.1, 0.24, 0.9, 0.24, 0.006], ...many(9, (i): Line[] => [[0.24 + i * 0.05, 0.24 + i * 0.05, 0.29 + i * 0.05, 0.24 + i * 0.05, 0.003], [0.29 + i * 0.05, 0.24 + i * 0.05, 0.29 + i * 0.05, 0.29 + i * 0.05, 0.003]]).flat(), [0.24, 0.34, 0.69, 0.79, 0.003], [0.69, 0.69, 0.9, 0.69, 0.006], [0.18, 0.24, 0.18, 0.88, 0.006], [0.9, 0.24, 0.9, 0.88, 0.006], [0.18, 0.88, 0.54, 0.97, 0.004], [0.54, 0.97, 0.9, 0.88, 0.004]],
  [...many(3, (k): Line[] => { const x = 0.08 + k * 0.28, y = 0.26 - k * 0.03; return [...box(x, y, x + 0.28, y + 0.5, 0.004), ...many(6, (i): Line[] => box(x + 0.035 + (i % 3) * 0.082, y + 0.09 + Math.floor(i / 3) * 0.2, x + 0.085 + (i % 3) * 0.082, y + 0.22 + Math.floor(i / 3) * 0.2, 0.0016)).flat(), [x, y + 0.5, x + 0.14, y + 0.62, 0.003], [x + 0.14, y + 0.62, x + 0.28, y + 0.5, 0.003]]; }).flat()],
  [[0.12, 0.3, 0.66, 0.84, 0.007], [0.12, 0.24, 0.72, 0.84, 0.003], [0.3, 0.12, 0.3, 0.42, 0.009], [0.38, 0.12, 0.38, 0.5, 0.004], ...many(9, (i): Line => { const a = Math.PI + i / 9 * Math.PI, c = Math.PI + (i + 1) / 9 * Math.PI; return [0.16 + Math.cos(a) * 0.055, 0.32 + Math.sin(a) * 0.075, 0.16 + Math.cos(c) * 0.055, 0.32 + Math.sin(c) * 0.075, 0.005]; }), ...many(6, (i): Line => [0.42 + i * 0.05, 0.52 + i * 0.05, 0.47 + i * 0.05, 0.5 + i * 0.05, 0.0016])],
];

/** A table with a top of glass, lit from below: an oak case on four legs, a shelf for rolls, a switch on its apron. `mark` is the color of a crayon that slipped once, or false; `sheets` lie on the glass, so many. */
function lightTable(p: Piece): void {
  const { b, w, h, d, item } = p, oak = wood(str(item.color, '#c2a06d')), leg = 0.065, low = h - 0.13, x = w / 2, z = d / 2, rim = 0.05, n = Math.round(num(item.sheets, 2)), top = h - 0.003;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) board(p, oak, [Math.min(sx * x, sx * (x - leg)), 0, Math.min(sz * z, sz * (z - leg))], [Math.max(sx * x, sx * (x - leg)), low + 0.01, Math.max(sz * z, sz * (z - leg))], 0.004, true);
  mirror((s) => { board(p, oak, [-x, low, s > 0 ? z - 0.024 : -z], [x, h, s > 0 ? z : -z + 0.024]); board(p, oak, [s > 0 ? x - 0.024 : -x, low, -z + 0.024], [s > 0 ? x : -x + 0.024, h, z - 0.024]); board(p, oak, [-x + 0.024, h - 0.018, s > 0 ? z - rim : -z + 0.024], [x - 0.024, h, s > 0 ? z - 0.024 : -z + rim], 0.0015); board(p, oak, [s > 0 ? x - rim : -x + 0.024, h - 0.018, -z + rim], [s > 0 ? x - 0.024 : -x + rim, h, z - rim], 0.0015); });
  board(p, oak, [-x + 0.03, 0.2, -z + 0.05], [x - 0.03, 0.222, z - 0.05]); b.box(p.paint({ finish: 'paint', color: '#e9e6dc' }), [-x + 0.024, low - 0.012, -z + 0.024], [x - 0.024, low, z - 0.024], { bevel: 0.001 });
  b.polygon(p.paint({ finish: 'plastic', color: str(item.light, '#fff6e2') }, 'screen'), [[-x + rim, top, z - rim], [x - rim, top, z - rim], [x - rim, top, -z + rim], [-x + rim, top, -z + rim]], { bake: false }); p.lamp([0, h + 0.09, 0], 420);
  // Paper that lets the light through, and what somebody drew on it.
  for (let i = 0; i < n; i++) { const sw = Math.min(0.84, w * 0.42), sd = Math.min(0.59, d * 0.66), cx = (i - (n - 1) / 2) * Math.min(0.88, w * 0.46) + jitter(p, 0.02), cz = jitter(p, 0.04); b.place([cx, top + 0.0012 + i * 0.0008, cz], jitter(p, 5), () => b.place([0, 0, 0], 0, () => drawn(p, [0, 0, 0], sw, sd, [...DRAWINGS[i % DRAWINGS.length]!, ...TITLE], { sheet: '#fbf4e2', color: '#2d3a48' }), { pitch: -90 })); }
  if (item.mark !== false) { const red = p.paint(paper(str(item.mark, '#b3302a'))); for (let i = 0; i < 5; i++) b.place([x - rim - 0.17 + i * 0.012, top + 0.0006, -z + rim + 0.12 + (i % 2) * 0.012], 38 + i * 4, () => lying(b, red, [0, 0, 0], 0.075 - i * 0.008, 0.0042)); }
  outward(b, [x - 0.16, low + 0.06, z], () => { b.lathe(p.paint(OLD_BRASS), [0, 0, 0], [[0.026, 0], [0.026, 0.003], [0.02, 0.006], [0, 0.006]], 18); b.lathe(p.paint({ finish: 'plastic', color: '#1f2022' }), [0, 0.006, 0], [[0.006, 0], [0.005, 0.014], [0, 0.015]], 9); });
  for (let i = 0; i < 6; i++) { const r = between(p, 0.022, 0.036), long = between(p, 0.55, Math.min(0.92, w * 0.5)), cx = -x + 0.24 + (i % 3) * (w - 0.48) / 3 + 0.18, cz = -z + 0.16 + Math.floor(i / 3) * 0.2 + jitter(p, 0.03); sideways(b, [cx - long / 2, 0.222 + r, cz], () => b.lathe(p.paint(paper(pick(p, ['#efe9d8', '#e4dcc4', '#d9e2e4', '#f4f1e6']))), [0, 0, 0], [[r * 0.72, 0.004], [r * 0.74, 0], [r, 0], [r, long], [r * 0.74, long], [r * 0.72, long - 0.004]], 14)); }
}

/** A barre from a dancing school, now for drawings: a rail of pale ash along the wall and a lower one for children, both worn to a shine where hands lay, and sheets on bulldog clips. `sheets` how many, `gone` which places are empty. */
function barre(p: Piece): void {
  const { b, w, h, d, item } = p, z = -d / 2, zr = z + Math.min(0.13, d - 0.03), hi = h - 0.03, lo = h * 0.6, ash = str(item.color, '#dcc39a'), rail = p.paint(wood(ash, 'whiteOak')), shine = p.paint({ finish: 'whiteOak', color: blend(ash, '#8d6a42', 0.45) }), iron = p.paint(OLD_BRASS), n = Math.max(0, Math.round(num(item.sheets, Math.floor(w / 0.68)))), gone = Array.isArray(item.gone) ? item.gone.map(Number) : [], posts = Math.max(2, Math.round(w / 1.3) + 1);
  for (const y of [hi, lo]) { b.cylinder(rail, [-w / 2, y, zr], [w / 2, y, zr], 0.021, { segments: 14, bevel: 0.004 }); for (const t of y === hi ? [0.16, 0.44, 0.71] : [0.3, 0.58]) b.cylinder(shine, [-w / 2 + w * t, y, zr], [-w / 2 + w * (t + 0.12), y, zr], 0.02135, { segments: 14, bevel: 0, caps: false }); }
  for (let i = 0; i < posts; i++) { const x = -w / 2 + 0.14 + i * (w - 0.28) / (posts - 1); for (const y of [hi, lo]) { outward(b, [x, y - 0.03, z], () => b.lathe(iron, [0, 0, 0], [[0.026, 0], [0.026, 0.004], [0.01, 0.008]], 14)); b.tube(iron, [[x, y - 0.03, z + 0.004], [x, y - 0.034, (z + zr) / 2], [x, y - 0.019, zr - 0.004]], 0.0072, { segments: 8, smooth: 2 }); } }
  for (let i = 0; i < n; i++) if (!gone.includes(i + 1)) {
    const sw = i % 3 === 1 ? 0.42 : 0.594, sh = i % 3 === 1 ? 0.594 : 0.42, x = -w / 2 + (i + 0.5) * w / n + jitter(p, 0.02), y = hi - 0.055; b.place([x, y, zr + 0.023], 0, () => {
      drawn(p, [0, -sh / 2, 0.001], sw, sh, [...DRAWINGS[(i * 3 + 2) % DRAWINGS.length]!, ...TITLE], { sheet: i % 4 === 3 ? '#e9e2cb' : SHEET }); b.polygon(p.paint(paper('#e6e2d6')), [[sw / 2, -sh, 0], [-sw / 2, -sh, 0], [-sw / 2, 0, 0], [sw / 2, 0, 0]], { bake: false });
      // The clip bites the sheet and hangs on the rail by a loop of wire.
      for (const cx of [-sw * 0.36, sw * 0.36]) { b.box(p.paint(CHROME), [cx - 0.016, -0.012, -0.003], [cx + 0.016, 0.01, 0.006], { bevel: 0.0014, occlude: false }); b.tube(p.paint(CHROME), [[cx - 0.008, 0.008, 0.003], [cx - 0.009, 0.034, 0.002], [cx, 0.078, -0.022], [cx + 0.009, 0.034, 0.002], [cx + 0.008, 0.008, 0.003]], 0.0011, { segments: 4, smooth: 2 }); }
    }, { pitch: between(p, -1.5, 0.5), roll: jitter(p, 0.5) });
  }
}

/** A line from wall to wall with the trees of a model hung up to dry: sponge on twisted wire, each by its foot in a wooden peg. `n` how many; `drop` metres below the ceiling. */
function treeLine(p: Piece): void {
  const { b, w, item } = p, y = p.ceiling - num(item.drop, 0.02), n = Math.max(1, Math.round(num(item.n, 20))), sag = num(item.sag, w * 0.016), greens = texts(item.colors, ['#6d8f4e', '#8aa55a', '#567a48', '#a3a24f', '#c28a3c']);
  b.tube(p.paint({ finish: 'canvas', color: '#d8cfb4' }), hung([-w / 2, y, 0], [w / 2, y, 0], sag, 16), 0.002, { segments: 5 }); for (const s of [-1, 1]) sideways(b, [s > 0 ? w / 2 - 0.02 : -w / 2, y, 0], () => b.lathe(p.paint(IRON), [0, 0, 0], [[0.013, 0], [0.013, 0.003], [0.004, 0.005], [0.004, 0.02]], 9));
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n + jitter(p, 0.004), tall = between(p, 0.085, 0.15), r = tall * between(p, 0.26, 0.36), green = p.paint({ finish: 'moss', color: pick(p, greens) }); b.place([-w / 2 + t * w, y - sag * 4 * t * (1 - t), 0], jitter(p, 40), () => {
    mirror((s) => b.box(p.paint(wood('#d9bd8a', 'pine')), [-0.0045, -0.03, s > 0 ? 0.0008 : -0.0058], [0.0045, 0.022, s > 0 ? 0.0058 : -0.0008], { ...LOOSE, bevel: 0.0008 })); b.tube(p.paint({ finish: 'pine', color: '#6f5638' }), [[0, -0.02, 0], [0.002, -0.05, 0], [0, -0.03 - tall * 0.8, 0]], 0.0022, { segments: 5 });
    for (let k = 0; k < (b.quality > 0.6 ? 4 : 2); k++) { const a = k * 2.4 + i, o = k ? r * 0.42 : 0; b.ellipsoid(green, [Math.cos(a) * o, -0.045 - tall * (0.42 + 0.13 * k), Math.sin(a) * o], [r * (k ? 0.68 : 1), r * (k ? 0.72 : 0.95), r * (k ? 0.68 : 1)], { segments: 8 }); }
  }, { roll: jitter(p, 5) }); }
}

/** A taximeter in black enamel with its little flag: the drums behind the glass say what the journey cost. `flag` stands on the plate, `fare` on the drums. */
function taximeter(p: Piece): void {
  const { b, w, h, d, item } = p, body = h * 0.66, black = p.paint(enamel(str(item.color, '#1b1c1e'))), brass = p.paint(OLD_BRASS), z = d / 2, bw = w * 0.8, x0 = -w / 2, x1 = x0 + bw, cx = (x0 + x1) / 2, R = bw / 2, fare = str(item.fare, '0.60');
  // A round-shouldered case on a brass foot.
  const outline: Vec2[] = [[x0, 0.012], [x1, 0.012], [x1, body - R * 0.55], ...many(9, (i): Vec2 => { const a = i / 8 * Math.PI; return [cx + Math.cos(a) * R, body - R * 0.55 + Math.sin(a) * R * 0.55]; }), [x0, body - R * 0.55]]; outward(b, [0, 0, -z + 0.004], () => b.prism(black, outline.map(([x, y]): Vec2 => [x, -y]), 0, d - 0.008, { bottom: true })); board(p, OLD_BRASS, [x0 - 0.006, 0, -z], [x1 + 0.006, 0.013, z]);
  // The window with three drums.
  const wy = body * 0.6, ww = bw * 0.62, wh = body * 0.2; frame(p, OLD_BRASS, [cx, wy, z - 0.003], ww + 0.014, wh + 0.014, { wide: 0.008, deep: 0.008 }); front(b, words(p, 'type', fare, ['#16171a', '#f0ead6'], ww / wh), [cx, wy, z - 0.0032], ww, wh); outward(b, [cx, body * 0.27, z - 0.004], () => { b.lathe(brass, [0, 0, 0], [[body * 0.15, 0], [body * 0.15, 0.003], [body * 0.13, 0.005], [0, 0.005]], 24); }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.place([cx + Math.cos(a) * body * 0.1, body * 0.27 + Math.sin(a) * body * 0.1, z + 0.0012], 0, () => b.box(black, [-0.0012, -0.004, 0], [0.0012, 0.004, 0.0006], LOOSE), { roll: a * 57.3 + 90 }); }
  // The arm on the side and its flag.
  const ax = x1 + 0.012; sideways(b, [x1 - 0.004, body * 0.62, 0], () => b.lathe(brass, [0, 0, 0], [[0.016, 0], [0.016, 0.01], [0.009, 0.013], [0.009, 0.022], [0, 0.022]], 14)); b.place([ax, body * 0.62, 0], 0, () => { b.cylinder(brass, [0, 0, 0], [0, h - body * 0.62 - 0.06, 0], 0.0042, { segments: 8 }); const y = h - body * 0.62 - 0.062, fw = w * 0.62; b.box(p.paint(enamel('#a7291f')), [-fw * 0.8, y, -0.0022], [fw * 0.2, y + 0.062, 0.0022], { bevel: 0.0012 }); const plate = words(p, 'paint', str(item.flag, 'For hire'), ['#a7291f', '#f3ead2'], fw * 0.94 / 0.05); front(b, plate, [-fw * 0.3, y + 0.031, 0.0025], fw * 0.94, 0.05); b.place([-fw * 0.3, y + 0.031, -0.0025], 180, () => front(b, plate, [0, 0, 0], fw * 0.94, 0.05)); });
}

/** A bowl for punch in cut glass on a low foot, its ladle hooked over the rim, a label tied to it. `text` is what the label says. */
function punchBowl(p: Piece): void {
  const { b, w, h, d, item } = p, R = Math.min(w, d) / 2 - 0.01, glass = p.paint({ finish: 'gloss', color: str(item.color, '#dcebea') }, 'glass'), H = h * 0.82, cuts = 20;
  b.lathe(glass, [0, 0, 0], [[0, 0.004], [R * 0.44, 0], [R * 0.46, 0.006], [R * 0.2, 0.03], [R * 0.2, 0.045], [R * 0.6, H * 0.36], [R * 0.9, H * 0.66], [R, H]], cuts, 1); b.lathe(glass, [0, 0, 0], [[R, H], [R * 0.96, H], [R * 0.85, H * 0.68], [R * 0.54, H * 0.4], [0, 0.056]], cuts, 1); hoop(b, glass, [0, H, 0], R * 0.98, 0.004, 1, cuts);
  // The cuts catch the light: slanting facets in two directions around the belly.
  const white = p.paint({ finish: 'gloss', color: '#f6fbfa' }), at = (a: number, t: number): Vec3 => { const r = R * (0.62 + 0.3 * t) * 1.003, y = H * (0.37 + 0.3 * t); return [Math.cos(a) * r, y, -Math.sin(a) * r]; }; for (let i = 0; i < cuts; i++) for (const s of [-1, 1]) { const a = i / cuts * TAU; b.tube(white, [at(a, 0), at(a + s * 0.5 * TAU / cuts, 0.5), at(a + s * TAU / cuts, 1)], 0.0009, { segments: 4 }); }
  const silver = p.paint(CHROME); b.tube(silver, [[R * 0.2, H * 0.36, 0.01], [R * 0.62, H * 0.72, 0.012], [R * 0.98, H + 0.02, 0.012], [R * 1.02, h - 0.012, 0.012], [R * 0.98, h - 0.004, 0.012]], 0.003, { segments: 7, smooth: 3 }); b.lathe(silver, [R * 0.12, H * 0.27, 0.01], [[0, 0], [0.024, 0.006], [0.031, 0.022], [0.029, 0.022], [0.022, 0.008], [0, 0.003]], 16);
  cord(p, [[R * 0.7, H + 0.004, R * 0.7], [R * 0.74, H - 0.02, R * 0.74], [R * 0.72, H * 0.72, R * 0.76]], 0.0009, { finish: 'canvas', color: '#cbb98f' }); b.place([R * 0.72, H * 0.66, R * 0.78], 42, () => { b.box(p.paint(paper('#e9dcb9')), [-0.026, -0.03, 0], [0.026, 0.012, 0.0009], LOOSE); front(b, words(p, 'ink', str(item.text, 'P 1'), ['#e9dcb9', '#2b2a33'], 1.6), [0, -0.01, 0.0013], 0.044, 0.0275); });
}

/** A kettle in enamel with a tag of brass on its handle, because every thing here has a number. `text` stands on the tag. */
function numberedKettle(p: Piece): void {
  const { b, w, h, d, item } = p, R = Math.min(w * 0.4, d / 2), H = h * 0.62, x = w * 0.06, color = str(item.color, '#b02a24'), skin = p.paint(enamel(color)), black = p.paint({ finish: 'plastic', color: '#1f1f21' });
  b.lathe(p.paint(STEEL), [x, 0, 0], [[0, 0.001], [R * 0.93, 0], [R * 0.96, 0.004]], 28); b.lathe(skin, [x, 0, 0], [[R * 0.96, 0.004], [R, 0.012], [R * 0.99, H * 0.3], [R * 0.86, H * 0.66], [R * 0.58, H * 0.9], [R * 0.52, H * 0.94]], 30); b.lathe(skin, [x, H * 0.93, 0], [[R * 0.55, 0], [R * 0.55, 0.004], [R * 0.4, 0.016], [R * 0.12, 0.022], [0, 0.022]], 26); b.lathe(black, [x, H * 0.93 + 0.021, 0], [[0.006, 0], [0.006, 0.006], [0.013, 0.012], [0.012, 0.022], [0, 0.026]], 14);
  hoop(b, black, [x, H * 0.935, 0], R * 0.56, 0.0016, 1, 26); b.tube(skin, [[x - R * 0.8, H * 0.34, 0], [x - R * 1.12, H * 0.52, 0], [x - R * 1.36, H * 0.86, 0], [x - R * 1.56, H * 0.96, 0]], R * 0.17, { segments: 12, smooth: 4, taper: (t) => 1.35 - 0.75 * t });
  // The bail stands up; its grip has gone matt.
  mirror((s) => { b.lathe(black, [x + s * R * 0.66, H * 0.8, 0], [[0.009, 0], [0.007, 0.012], [0, 0.013]], 10); }); b.tube(p.paint(STEEL), many(13, (i): Vec3 => { const a = Math.PI * i / 12; return [x + Math.cos(a) * R * 0.66, H * 0.82 + Math.sin(a) * (h - H * 0.82 - 0.012), 0]; }), 0.003, { segments: 7, smooth: 2 }); b.cylinder(p.paint(wood('#5d3d26', 'walnut')), [x - R * 0.36, h - 0.014, 0], [x + R * 0.36, h - 0.014, 0], 0.0105, { segments: 12, bevel: 0.003 });
  cord(p, [[x + R * 0.56, H * 1.08, 0.002], [x + R * 0.6, H * 0.98, R * 0.3], [x + R * 0.58, H * 0.8, R * 0.62]], 0.0009, { finish: 'canvas', color: '#bba577' }); b.place([x + R * 0.58, H * 0.66, R * 0.74], 38, () => outward(b, [0, 0, 0], () => { b.lathe(p.paint(OLD_BRASS), [0, 0, 0], [[0.019, 0], [0.019, 0.0012], [0, 0.0012]], 20); }), { pitch: -22 }); b.place([x + R * 0.58, H * 0.66, R * 0.74], 38, () => letters(p, { finish: 'blackMetal', color: '#2a251a' }, str(item.text, '1'), [0, -0.007, 0.0014], 0.015), { pitch: -22 });
}

/** A room laid out on the floor at its full size: pale laths on edge for its walls, words in chalk where its things will be. `words` are laid from [x, z] shares of its size; its door is the gap at the south. `tall` is how high the letters are. One steps over it. */
function lathRoom(p: Piece): void {
  const { b, w, d, item } = p, x = w / 2, z = d / 2, lath = 0.045, high = 0.022, said = Array.isArray(item.words) ? item.words as unknown as [string, number, number][] : [['door', 0.17, 0.9], ['stove', 0.86, 0.2], ['window', 0.5, 0.09], ['me', 0.44, 0.52]] as [string, number, number][], door = [-x + w * 0.1, -x + w * 0.1 + 0.92] as const;
  const strip = (x0: number, z0: number, x1: number, z1: number): void => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 1.9)); b.place([x0, 0, z0], -Math.atan2(z1 - z0, x1 - x0) * 57.2958, () => { for (let i = 0; i < n; i++) b.place([(i + 0.5) * l / n, 0, jitter(p, 0.004)], jitter(p, 0.22), () => b.box(p.paint(wood(pick(p, ['#dcc291', '#e2caa0', '#d3b782']), 'pine')), [-l / n / 2 + 0.003, 0, -lath / 2], [l / n / 2 - 0.003, high, lath / 2], { bevel: 0.0015 })); }); };
  strip(-x, -z, x, -z); strip(x, -z, x, z); strip(-x, z, -x, -z); strip(-x, z, door[0], z); strip(door[1], z, x, z); strip(door[0], z, door[0], z - 0.86);
  // The swing of the door, the windows and the stove in chalk.
  const chalk = p.paint(paper(str(item.chalk, '#5f7f92'))), dash = (x0: number, z0: number, x1: number, z1: number, t = 0.009): void => { const l = Math.hypot(x1 - x0, z1 - z0); b.place([(x0 + x1) / 2, 0.0012, (z0 + z1) / 2], -Math.atan2(z1 - z0, x1 - x0) * 57.2958, () => lying(b, chalk, [0, 0, 0], l, t)); };
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI / 2, c = (i + 0.8) / 9 * Math.PI / 2; dash(door[0] + Math.sin(a) * 0.9, z - Math.cos(a) * 0.9, door[0] + Math.sin(c) * 0.9, z - Math.cos(c) * 0.9); }
  for (const s of [0.36, 0.64]) for (const o of [0.07, 0.13]) dash(-x + w * s - 0.55, -z + o, -x + w * s + 0.55, -z + o); const sx = -x + w * 0.86, sz = -z + d * 0.2; for (const [a, c, e, f] of [[-0.3, -0.3, 0.3, -0.3], [0.3, -0.3, 0.3, 0.3], [0.3, 0.3, -0.3, 0.3], [-0.3, 0.3, -0.3, -0.3]] as const) dash(sx + a, sz + c, sx + e, sz + f);
  for (const [text, u, v] of said) b.place([-x + w * u, 0.0016, -z + d * v], jitter(p, 5), () => { const tall = num(item.tall, 0.24); b.place([-text.length * tall * 0.29, 0, tall / 2], 0, () => letters(p, paper(str(item.chalk, '#5f7f92')), text, [text.length * tall * 0.29, 0, 0], tall, { thick: 0.13 }), { pitch: -90 }); });
}

/** A drawing board on two columns of cast iron with a wheel to tilt it: a sheet pinned down, a rule on its cords, and in the groove below pencil stubs lie in order of their length. `tilt` in degrees. */
function columnBoard(p: Piece): void {
  const { b, w, h, d, item } = p, iron = p.paint({ finish: 'blackMetal', color: str(item.color, '#2f3a35') }), tilt = num(item.tilt, 11), pale = wood('#d9bf92', 'pine'), rad = tilt * Math.PI / 180, mid = h - Math.sin(rad) * d / 2 - 0.03;
  mirror((s) => { const x = s * w * 0.3; b.box(iron, [x - 0.03, 0, -d * 0.36], [x + 0.03, 0.035, d * 0.36], { bevel: 0.01 }); for (const e of [-1, 1]) b.tube(iron, [[x, 0.03, e * d * 0.32], [x, 0.09, e * d * 0.2], [x, 0.2, e * 0.035]], 0.017, { segments: 9, smooth: 3 }); b.lathe(iron, [x, 0.03, 0], [[0.05, 0], [0.05, 0.02], [0.034, 0.05], [0.03, mid * 0.4], [0.042, mid * 0.44], [0.026, mid * 0.5], [0.024, mid - 0.06]], 18); b.box(iron, [x - 0.022, mid - 0.075, -0.09], [x + 0.022, mid - 0.018, 0.09], { bevel: 0.008 }); });
  b.cylinder(iron, [-w * 0.3, 0.24, 0], [w * 0.3, 0.24, 0], 0.012, { segments: 10 }); sideways(b, [w * 0.3 + 0.03, mid - 0.1, 0], () => { hoop(b, iron, [0, 0.03, 0], 0.075, 0.008, 1, 24, 7); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; b.cylinder(iron, [0, 0.03, 0], [Math.cos(a) * 0.075, 0.03, Math.sin(a) * 0.075], 0.0055, { segments: 6, bevel: 0 }); } b.cylinder(iron, [0, 0, 0], [0, 0.034, 0], 0.012, { segments: 9 }); });
  b.place([0, mid, 0], 0, () => {
    board(p, pale, [-w / 2, -0.016, -d / 2], [w / 2, 0.014, d / 2], 0.003); mirror((s) => board(p, wood('#a77c4c'), [s > 0 ? w / 2 - 0.03 : -w / 2 - 0.0005, -0.018, -d / 2 - 0.0005], [s > 0 ? w / 2 + 0.0005 : -w / 2 + 0.03, 0.0155, d / 2 + 0.0005], 0.002)); const sw = w * 0.7, sd = d * 0.72;
    b.place([-w * 0.03, 0.0148, -d * 0.03], 1.2, () => b.place([0, 0, 0], 0, () => drawn(p, [0, 0, 0], sw, sd, [...DRAWINGS[1]!, ...TITLE]), { pitch: -90 })); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.lathe(p.paint(OLD_BRASS), [-w * 0.03 + sx * (sw / 2 - 0.015), 0.0156, -d * 0.03 + sz * (sd / 2 - 0.015)], [[0.0055, 0], [0.003, 0.0016], [0, 0.002]], 9);
    // The rule runs on two cords along the edges.
    b.box(p.paint(wood('#c9955a', 'cherry')), [-w / 2 + 0.035, 0.0158, d * 0.14], [w / 2 - 0.035, 0.0225, d * 0.14 + 0.052], { bevel: 0.0014, occlude: false }); mirror((s) => b.cylinder(p.paint({ finish: 'canvas', color: '#cfc6ad' }), [s * (w / 2 - 0.045), 0.0195, -d / 2 + 0.02], [s * (w / 2 - 0.045), 0.0195, d / 2 - 0.02], 0.0011, { segments: 4, bevel: 0 }));
    board(p, wood('#a77c4c'), [-w / 2 + 0.04, 0.012, d / 2 - 0.05], [w / 2 - 0.04, 0.022, d / 2 - 0.044], 0.001); const n = b.quality > 0.5 ? 14 : 7, colors = ['#2f5b4c', '#1d1f22', '#a8342b', '#d3a53a']; for (let i = 0; i < n; i++) { const l = 0.024 + 0.1 * i / (n - 1), px = -w * 0.34 + i * w * 0.62 / n; b.place([px, 0.019, d / 2 - 0.052 - l], 0, () => { b.cylinder(p.paint({ finish: 'gloss', color: colors[i % 4]! }), [0, 0, 0.012], [0, 0, l], 0.0037, { segments: 6, bevel: 0 }); b.cylinder(p.paint(wood('#dfc090', 'pine')), [0, 0, 0.012], [0, 0, 0], 0.0037, { top: 0.0005, segments: 6, bevel: 0 }); }); }
  }, { pitch: tilt });
}

/** What was sawn out of the middle of a model in white card: a corridor with its doors, open at both ends, now a stand for pencils. */
function cardCorridor(p: Piece): void {
  const { b, w, h, d, item } = p, card = p.paint(paper(str(item.color, '#f1eee5'))), edge = p.paint(paper('#cfc7b2')), t = 0.004, wall = h * 0.42, doors = Math.max(2, Math.round(w / 0.09)), step = w / doors;
  b.box(p.paint({ finish: 'plywood', color: '#c6a877' }), [-w / 2, 0, -d / 2], [w / 2, 0.012, d / 2], { bevel: 0.001 }); for (const z of [-d / 2 + t, d / 2 - t]) for (let i = 0; i < doors; i++) { const x0 = -w / 2 + i * step, gap0 = x0 + step * 0.36, gap1 = x0 + step * 0.64; b.box(card, [x0, 0.012, z - t / 2], [gap0, 0.012 + wall, z + t / 2], { bevel: 0.0004 }); b.box(card, [gap1, 0.012, z - t / 2], [x0 + step, 0.012 + wall, z + t / 2], { bevel: 0.0004 }); b.box(card, [gap0, 0.012 + wall * 0.72, z - t / 2], [gap1, 0.012 + wall, z + t / 2], LOOSE); }
  mirror((s) => { for (const z of [-d / 2 + t, d / 2 - t]) b.box(edge, [s > 0 ? w / 2 - 0.0004 : -w / 2 - 0.0012, 0.012, z - t / 2 - 0.0004], [s > 0 ? w / 2 + 0.0012 : -w / 2 + 0.0004, 0.012 + wall + 0.0004, z + t / 2 + 0.0004], LOOSE); });
  const colors = ['#2f5b4c', '#a8342b', '#d3a53a', '#27507a', '#1d1f22']; for (let i = 0; i < 9; i++) b.along([-w * 0.42 + i * w * 0.1, 0.0125, jitter(p, d * 0.12)], [-w * 0.42 + i * w * 0.1 + jitter(p, 0.03), h * between(p, 0.8, 0.98), (i % 2 ? 1 : -1) * (d / 2 - t * 2.4)], (l) => { b.cylinder(p.paint({ finish: 'gloss', color: colors[i % colors.length]! }), [0, 0, 0], [0, l - 0.014, 0], 0.0037, { segments: 6, bevel: 0 }); b.cylinder(p.paint(wood('#dfc090', 'pine')), [0, l - 0.014, 0], [0, l, 0], 0.0037, { top: 0.0005, segments: 6, bevel: 0 }); });
}

/** A paperweight of brass in the shape of a semicolon, for sentences that go on; it lies on a page that somebody reads. `page` false leaves the paper out. */
function brassSemicolon(p: Piece): void {
  const { b, w, h, d, item } = p, brass = p.paint(OLD_BRASS), r = item.page === false ? w * 0.46 : 0.0135, z = item.page === false ? 0 : -d * 0.1, y = item.page === false ? 0 : 0.0016;
  if (item.page !== false) { b.box(p.paint(paper('#f4f0e4')), [-w / 2, 0, -d / 2], [w / 2, 0.0014, d / 2], LOOSE); lying(b, words(p, 'type', texts(item.text, ['', '', '3.2 The contractor shall repair', 'the cornice; he shall not renew it.', '', '3.3 Nothing else may go.', '', '']).join('\n'), ['#f4f0e4', '#2c2d31'], w / d), [0, 0.0017, 0], w, d); }
  b.lathe(brass, [0, y, z - r * 1.9], [[0, 0], [r * 0.94, 0], [r, 0.002], [r, h - y - 0.003], [r * 0.88, h - y], [0, h - y]], 22); b.lathe(brass, [0, y, z + r * 0.9], [[0, 0], [r * 0.94, 0], [r, 0.002], [r, h - y - 0.003], [r * 0.88, h - y], [0, h - y]], 22);
  b.prism(brass, [[r * 0.98, z + r * 0.9], [r * 0.7, z + r * 2.4], [-r * 0.5, z + r * 3.4], [-r * 0.15, z + r * 2.1], [r * 0.1, z + r * 1.5]], y, h - 0.0006);
}

const HEN: readonly Line[] = [[0.14, 0.24, 0.86, 0.24, 0.0026], ...box(0.24, 0.36, 0.76, 0.62, 0.0026), [0.18, 0.6, 0.5, 0.82, 0.0032], [0.5, 0.82, 0.82, 0.6, 0.0032], ...many(6, (i): Line => [0.24 + (i + 1) * 0.074, 0.36, 0.24 + (i + 1) * 0.074, 0.62, 0.0009]), ...box(0.44, 0.38, 0.56, 0.52, 0.0022), [0.28, 0.24, 0.28, 0.36, 0.0026], [0.72, 0.24, 0.72, 0.36, 0.0026], [0.5, 0.38, 0.64, 0.24, 0.0022], [0.53, 0.38, 0.67, 0.24, 0.0022], ...many(4, (i): Line => [0.535 + i * 0.03, 0.352 - i * 0.03, 0.56 + i * 0.03, 0.352 - i * 0.03, 0.0014]), ...many(10, (i): Line => { const a = i / 10 * TAU, c = (i + 1) / 10 * TAU; return [0.5 + Math.cos(a) * 0.035, 0.7 + Math.sin(a) * 0.026, 0.5 + Math.cos(c) * 0.035, 0.7 + Math.sin(c) * 0.026, 0.0018]; }), [0.24, 0.92, 0.76, 0.92, 0.0009], [0.24, 0.905, 0.24, 0.935, 0.0012], [0.76, 0.905, 0.76, 0.935, 0.0012]];
/** The house of the practice, cut open along its stair: five floors, flights to and fro, a lantern on the roof. */
const HOUSE: readonly Line[] = [[0.06, 0.16, 0.94, 0.16, 0.004], [0.2, 0.08, 0.2, 0.74, 0.005], [0.8, 0.08, 0.8, 0.74, 0.005], [0.2, 0.08, 0.8, 0.08, 0.004], ...[0.16, 0.32, 0.48, 0.62].map((y): Line => [0.2, y, 0.8, y, 0.003]), [0.16, 0.72, 0.42, 0.88, 0.004], [0.84, 0.72, 0.58, 0.88, 0.004], ...box(0.42, 0.86, 0.58, 0.94, 0.0024), [0.42, 0.94, 0.5, 0.975, 0.0028], [0.5, 0.975, 0.58, 0.94, 0.0028], ...[0.16, 0.32, 0.48].flatMap((y, k): Line[] => { const up = k === 2 ? 0.07 : 0.08; return [[0.58, y, 0.4, y + up, 0.0022], [0.4, y + up, 0.34, y + up, 0.0022], [0.4, y + up, 0.58, y + 2 * up, 0.0016]]; }), ...[0.2, 0.36, 0.51].flatMap((y): Line[] => box(0.215, y, 0.235, y + 0.08, 0.0014)), ...[0.36, 0.51].flatMap((y): Line[] => box(0.7, y, 0.77, y + 0.08, 0.0012)), [0.3, 0.02, 0.7, 0.02, 0.0009]];

/** A drawing in ink in a narrow frame, its number below in the same hand. `look`: the first one ever, a hen house with its ladder and its round hole; the house of the practice cut open along its stair; or a plan, a stair, a front, the edge of a roof. */
function henDrawing(p: Piece): void {
  const { w, h, d, item } = p, z = -d / 2, look = oneOf(p, 'look', ['hen-house', 'house', 'plan', 'stair', 'front', 'roof'] as const), lines = look === 'hen-house' ? HEN : look === 'house' ? HOUSE : DRAWINGS[['plan', 'stair', 'front', 'roof'].indexOf(look)]!; frame(p, wood(str(item.color, '#3b2a1e'), 'walnut'), [0, h / 2, z], w - 0.036, h - 0.036, { wide: 0.018, deep: d });
  drawn(p, [0, h / 2, z + d * 0.4], w - 0.034, h - 0.034, lines, { color: '#2b2a33', sheet: str(item.sheet, '#ece3cb') }); if (item.text !== '') letters(p, paper('#2b2a33'), str(item.text, '1'), [look === 'hen-house' ? 0 : w * 0.36, h * 0.1, z + d * 0.4 + 0.001], 0.03, { thick: 0.09 });
}

/** Drawings pinned to a wall edge to edge, as they hang while something is being thought about: plans, a street front, a yellow sheet of tracing paper, an old blueprint, lines in red where somebody disagreed. */
function pinnedDrawings(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2 + 0.001, gap = 0.028; let x = -w / 2, k = Math.floor(p.random() * 3); const kinds = [{}, { sheet: '#ece0b4' }, {}, { sheet: '#2f5b80', color: '#e6eef0' }, {}] as const;
  while (x < w / 2 - 0.24) {
    const left = w / 2 - x, stacked = h > 0.62 && k % 3 !== 1, sh = stacked ? (h - gap) / 2 : Math.min(h, 0.84), want = sh * (stacked || h < 0.62 ? 1.41 : 0.71), sw = left < want + 0.3 ? left : Math.min(want, left);
    for (let i = 0; i < (stacked ? 2 : 1); i++) { const look = kinds[(k + i * 2) % kinds.length]!, cy = stacked ? sh / 2 + i * (sh + gap) : h / 2 + (h - sh) / 4; b.place([x + sw / 2, cy, z + between(p, 0, 0.002)], 0, () => {
      drawn(p, [0, 0, 0], sw, sh, [...DRAWINGS[(k * 3 + i) % DRAWINGS.length]!, ...TITLE], look); if ((k + i) % 4 === 2) drawn(p, [sw * 0.18, sh * 0.12, 0.0006], sw * 0.22, sh * 0.2, [[0.1, 0.2, 0.9, 0.3, 0.004], [0.9, 0.3, 0.7, 0.9, 0.004], [0.7, 0.9, 0.15, 0.75, 0.004], [0.15, 0.75, 0.1, 0.2, 0.004]], { color: '#b8392e', sheet: 'sheet' in look ? look.sheet : SHEET });
      for (const sx of [-1, 1]) outward(b, [sx * (sw / 2 - 0.014), sh / 2 - 0.014, 0], () => b.lathe(p.paint(sx > 0 ? OLD_BRASS : { finish: 'plastic', color: pick(p, ['#a8342b', '#2f5b4c', '#d3a53a']) }), [0, 0, 0], [[0.0055, 0], [0.004, 0.003], [0, 0.0035]], 8));
    }, { roll: jitter(p, 0.35) }); }
    x += sw + gap; k++;
  }
}

/** The card of a member, kept in a black frame long after: a name of a club, a number, a stamp. `text`: up to three lines. */
function gymCard(p: Piece): void {
  const { b, w, h, d, item } = p, z = -d / 2, said = texts(item.text, ['Eastside gym', 'Member 41', 'Paid until 1989']); frame(p, { finish: 'lacquer', color: '#17181a' }, [0, h / 2, z], w - 0.032, h - 0.032, { wide: 0.016, deep: d }); front(b, p.paint(paper('#efe9da')), [0, h / 2, z + d * 0.35], w - 0.03, h - 0.03);
  const cw = w * 0.62, ch = h * 0.5; b.box(p.paint(paper('#c9a24a')), [-cw / 2, h / 2 - ch / 2, z + d * 0.36], [cw / 2, h / 2 + ch / 2, z + d * 0.36 + 0.0012], LOOSE); front(b, words(p, 'type', said.join('\n'), ['#c9a24a', '#2a2118'], cw / ch), [0, h / 2, z + d * 0.36 + 0.0016], cw, ch); outward(b, [cw * 0.3, h / 2 - ch * 0.22, z + d * 0.36 + 0.0018], () => hoop(b, p.paint(paper('#7d2f2a')), [0, 0, 0], ch * 0.14, 0.0009, 1, 20, 4)); screw(p, [0, h - 0.004, z + d], 0.003, OLD_BRASS);
}

export const kinds: Record<string, (p: Piece) => void> = { 'light-table': lightTable, barre, 'tree-line': treeLine, taximeter, 'punch-bowl': punchBowl, 'numbered-kettle': numberedKettle, 'lath-room': lathRoom, 'column-board': columnBoard, 'card-corridor': cardCorridor, 'brass-semicolon': brassSemicolon, 'hen-drawing': henDrawing, 'pinned-drawings': pinnedDrawings, 'gym-card': gymCard };
