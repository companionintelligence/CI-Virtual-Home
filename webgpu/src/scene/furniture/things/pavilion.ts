import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { jitter, mirror, pick, varied } from '../parts/d/shapes';
import { bit, blend, board, BRASS, cloth, cord, enamel, hoop, hung, IRON, letters, LOOSE, many, num, outward, paper, STEEL, str, TAU, wood } from './make';
import { guitarOf } from './wall';

const INK = { finish: 'paint', color: '#2b2d30' } as const;

/** A steel beam of a pavilion that was put up from numbered parts: painted white, and on both sides the number and the arrow the fitters followed, sprayed through a plate. `text` the number, `arrow` left | right | none as one reads it from the front, `n` how often it stands on it. */
function numberedBeam(p: Piece): void {
  const { b, w, h, d, item } = p, up = Math.min(num(item.y, 0) || 9, p.ceiling - h), white = p.paint(enamel(str(item.color, '#f2f1ec'))), t = 0.007, text = str(item.text, '14'), way = item.arrow === 'left' ? -1 : item.arrow === 'none' ? 0 : 1, n = Math.max(1, Math.round(num(item.n, 1))), size = h * 0.56;
  b.place([0, up, 0], 0, () => {
    for (const y of [0, h - t]) b.box(white, [-w / 2, y, -d / 2], [w / 2, y + t, d / 2], { bevel: 0.0015 });
    b.box(white, [-w / 2, t - 0.001, -t / 2], [w / 2, h - t + 0.001, t / 2]);
    // Plates at its ends with two bolts each.
    mirror((s) => { b.box(white, [s > 0 ? w / 2 - 0.008 : -w / 2, 0.004, -d / 2 + 0.002], [s > 0 ? w / 2 : -w / 2 + 0.008, h - 0.004, d / 2 - 0.002]); });
    for (const turn of [0, 180]) b.place([0, 0, 0], turn, () => many(n, (i) => {
      const x = ((i + 0.5) / n - 0.5) * w * 0.94, z = t / 2 + 0.0006, ink = p.paint(INK), k = turn ? -way : way, a = size * 0.5, wide = text.length * size * 0.62;
      letters(p, INK, text, [x - k * a * 1.4, h / 2, z], size, { thick: 0.17, stencil: true });
      if (k === 0) return;
      const at = x + k * wide * 0.72, y = h / 2, tip = (u: number, v: number): Vec3 => [at + k * u * size, y + v * size, z + 0.0002], face = (q: Vec3[]): void => { b.polygon(ink, k > 0 ? q : q.reverse(), { bake: false }); };
      face([tip(-0.3, -0.08), tip(0.28, -0.08), tip(0.28, 0.08), tip(-0.3, 0.08)]); face([tip(0.24, -0.3), tip(0.74, 0), tip(0.24, 0.3)]);
    }));
  });
}

/** A beam out of an old roof, hewn by hand, with a strap of iron at either end and a few nails that once held harness. `y` is its lower edge over the floor. `holds: 'guitar'` hangs the unfinished one from it by a loop of felt, `along` metres from its middle, turned by `turn` degrees. */
function oldBeam(p: Piece): void {
  const { b, w, h, d, item } = p, up = num(item.y, 0) || p.ceiling - h, tone = str(item.color, '#86694a'), oak = p.paint(wood(tone, 'oak')), iron = p.paint(IRON), felt = p.paint(cloth('#7c2f2a', 'wool'));
  b.place([0, up, 0], 0, () => {
    b.box(oak, [-w / 2, 0, -d / 2], [w / 2, h, d / 2], { bevel: Math.min(h, d) * 0.09 });
    mirror((s) => { const x = s * (w / 2 - 0.42), t = 0.004; b.box(iron, [x - 0.022, -t, -d / 2 - t], [x + 0.022, 0, d / 2 + t], LOOSE); for (const e of [-1, 1]) b.box(iron, [x - 0.022, -t, e > 0 ? d / 2 : -d / 2 - t], [x + 0.022, h * 0.82, e > 0 ? d / 2 + t : -d / 2], LOOSE); });
    for (const u of [-0.31, -0.12, 0.23, 0.38]) b.tube(iron, [[u * w, h * 0.4, d / 2 - 0.01], [u * w, h * 0.42, d / 2 + 0.035]], 0.0035, { segments: 6 });
    if (item.holds !== 'guitar') return;
    // A loop of felt over the beam and under the head of the guitar.
    const x = num(item.along, 0), long = 0.24, out = d / 2 + 0.006, head = -long;
    b.tube(felt, [[x, head, 0], [x, -0.04, -out * 0.7], [x, h * 0.5, -out], [x, h + 0.006, -out * 0.8], [x, h + 0.006, out * 0.8], [x, h * 0.5, out], [x, -0.04, out * 0.7], [x, head, 0.002]], 0.006, { segments: 8, smooth: 2 });
    b.place([x, head - 0.93, 0], num(item.turn, 18), () => b.place([0, 0, -0.05], 0, () => guitarOf(p, 1)));
  });
}

/** Half a footprint, heel at 0 and toes at 1, as wide as it is drawn for a shoe of one metre. */
const SOLE: readonly Vec2[] = [[0.05, 0], [0.1, 0.02], [0.125, 0.09], [0.115, 0.17], [0.09, 0.26]], TREAD: readonly Vec2[] = [[0.085, 0.36], [0.115, 0.5], [0.15, 0.66], [0.155, 0.78], [0.125, 0.91], [0.06, 0.99], [0, 1]];
/** A strip of paper rolled out on the floor with footprints drawn round a shoe, left and right, one for each step of a walk up an aisle. The rest of the roll lies at its end. `n` steps, `text` is written at its beginning. */
function stepStrip(p: Piece): void {
  const { b, w, h, d, item } = p, n = Math.max(2, Math.round(num(item.n, 22))), sheet = p.paint(paper(str(item.color, '#f4f1e8'))), pencil = p.paint(paper(str(item.ink, '#6d8296'))), y = 0.0014, from = d / 2 - 0.22, step = (d - 0.42) / (n - 1), long = Math.min(0.27, step * 1.3), rows = Math.max(6, Math.round(d * 2.2));
  // It never lies quite flat again: low waves, and an edge that lifts at the start.
  const lift = (x: number, z: number): number => y + 0.0022 * (1 + Math.sin(z * 5.1 + x * 3)) * (0.35 + Math.abs(x) / w) + 0.02 * Math.pow(Math.max(0, (z - d / 2 + 0.12) / 0.12), 2);
  b.grid(sheet, 4, rows, (u, v): Vec3 => { const x = (u - 0.5) * w, z = (0.5 - v) * d; return [x, lift(x, z), z]; });
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? -1 : 1, z0 = from - i * step, x0 = s * w * 0.14, print = (half: readonly Vec2[]): void => {
      const inner = half.map(([x, z]): Vec2 => [-x * 0.72, z]).reverse(), ring = [...half, ...inner].map(([x, z]): Vec3 => { const a = x0 + s * x * long * 0.98, c = z0 - z * long; return [a, lift(a, c) + 0.0012, c]; });
      b.polygon(pencil, s > 0 ? ring : ring.reverse(), { bake: false });
    };
    print(SOLE); print(TREAD);
  }
  // What is left on the roll.
  const r = Math.min(0.032, Math.max(0.012, h)), z = -d / 2 + 0.004; b.cylinder(sheet, [-w / 2, r, z], [w / 2, r, z], r, { segments: 16, bevel: 0.0006 }); mirror((s) => { hoop(b, p.paint(paper('#b99c72')), [s * (w / 2 + 0.0004), r, z], r * 0.5, 0.0014, 0, 18); });
}

/** A salt cellar of pressed glass on a folded napkin, and half buried in the salt a brass curtain ring that has to stand in for a better one. `ring` false leaves it out; `color` is the napkin's. */
function saltRing(p: Piece): void {
  const { b, w, h, d, item } = p, linen = p.paint(cloth(str(item.color, '#e8e2d3'), 'linen')), glass = p.paint({ finish: 'gloss', color: '#dfe7e6' }, 'glass'), R = Math.min(w, d) * 0.23, y0 = 0.009;
  b.place([0, 0, 0], jitter(p, 12), () => { b.roundedBox(linen, [-w / 2, 0, -d / 2], [w / 2, 0.005, d / 2], 0.0024); b.place([0.004, 0.0046, -0.004], 2, () => b.roundedBox(linen, [-w / 2 + 0.006, 0, -d / 2], [w / 2 - 0.03, 0.0046, d / 2 - 0.02], 0.0022)); });
  b.lathe(glass, [0, y0, 0], [[0, 0], [R * 0.8, 0], [R * 0.86, 0.004], [R * 0.94, h * 0.34], [R, h * 0.62], [R * 0.99, h * 0.64], [R * 0.9, h * 0.6], [R * 0.8, 0.012], [0, 0.009]], 16, 20);
  // Salt, with a hollow where fingers went in.
  b.lathe(p.paint({ finish: 'plaster', color: '#fbfaf6' }), [0, y0, 0], [[R * 0.86, h * 0.42], [R * 0.6, h * 0.5], [R * 0.3, h * 0.47], [0, h * 0.44]], 18);
  if (item.ring !== false) b.place([R * 0.1, y0 + h * 0.52, R * 0.05], 34, () => { hoop(b, p.paint(BRASS), [0, 0.006, 0], 0.0125, 0.0017, 2, 26, 8); b.tube(p.paint(BRASS), many(9, (i): Vec3 => { const a = i / 8 * TAU; return [Math.cos(a) * 0.0032, 0.0217 + Math.sin(a) * 0.0032, 0]; }), 0.0009, { segments: 5 }); }, { pitch: -28 });
}

/** The half outline of a violin case, wide end first. */
const CASE: readonly Vec2[] = [[-0.5, 0], [-0.498, 0.32], [-0.46, 0.46], [-0.36, 0.5], [-0.1, 0.44], [0.2, 0.3], [0.42, 0.24], [0.485, 0.17], [0.5, 0]];
/** A shaped violin case. Open, it holds no violin but offcuts of dark wood, one or two from each door its owner has made into something, standing on edge by age; shut, it is what a musician brings. `open` false, `n` pieces, `color`, `lining`, `text` on a label. */
function offcutCase(p: Piece): void {
  const { b, w, h, d, item } = p, open = item.open !== false, shell = p.paint({ finish: 'leather', color: str(item.color, '#2c2a2b') }), lining = p.paint(cloth(str(item.lining, '#3d5a52'), 'velvet')), deep = open ? Math.min(0.1, h * 0.28) : h * 0.66, outline = [...CASE, ...CASE.slice(1, -1).reverse().map(([x, z]): Vec2 => [x, -z])].map(([x, z]): Vec2 => [x * w, z * (open ? 0.27 : d) * 0.98]), inner = outline.map(([x, z]): Vec2 => [x * 0.968, z * 0.93]), z0 = open ? d / 2 - 0.27 / 2 : 0;
  b.place([0, 0, z0], 0, () => {
    b.prism(shell, outline, 0, deep, { holes: open ? [inner] : [], bottom: true });
    if (open) { b.prism(lining, inner.map(([x, z]): Vec2 => [x * 0.999, z * 0.999]), 0.008, 0.014); const n = inner.length; for (let i = 0; i < n; i++) { const [x0, a] = inner[i]!, [x1, c] = inner[(i + 1) % n]!; b.polygon(lining, [[x1, 0.012, c], [x0, 0.012, a], [x0, deep, a], [x1, deep, c]] as Vec3[], { bake: false }); b.polygon(lining, [[x0, 0.012, a], [x1, 0.012, c], [x1, deep, c], [x0, deep, a]] as Vec3[], { bake: false }); } }
    else { b.prism(shell, outline.map(([x, z]): Vec2 => [x * 0.992, z * 0.985]), deep + 0.003, h, {}); b.prism(p.paint({ finish: 'brushedSteel' }), outline.map(([x, z]): Vec2 => [x * 1.002, z * 1.004]), deep - 0.002, deep + 0.005, {}); cord(p, [[-0.07, deep + 0.004, d * 0.4], [-0.055, deep + 0.012, d * 0.4 + 0.022], [0.035, deep + 0.012, d * 0.36 + 0.022], [0.05, deep + 0.004, d * 0.33]], 0.0065, { finish: 'leather', color: '#1e1c1d' }); }
    for (const x of [-0.26, 0.16]) bit(p, STEEL, [x * w - 0.014, deep - 0.022, 0.27 * 0.34 * (open ? 1 : d / 0.27) + 0.012], [x * w + 0.014, deep + 0.012, 0.27 * 0.34 * (open ? 1 : d / 0.27) + 0.03], 0.002);
    if (!open) return;
    // The offcuts: dark, dusty, each with a pale fresh cut at its end.
    const n = Math.max(3, Math.round(num(item.n, 13))), browns = ['#3b261a', '#4a2c1c', '#2f211a', '#5b3a26', '#3d2f28', '#66432b'];
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = -0.44 * w + t * w * 0.86, wide = 0.2 * (t < 0.45 ? 1 : 1 - (t - 0.45) * 0.95), long = wide * (0.6 + 0.35 * p.random()), thick = 0.015 + 0.01 * p.random(), tall = deep * (0.75 + 0.55 * p.random()), color = varied(p, pick(p, browns), 0.12); b.place([x, 0.014, jitter(p, 0.02)], 90 + jitter(p, 5), () => { b.box(p.paint(wood(color, 'walnut')), [-long / 2, 0, -thick / 2], [long / 2, tall, thick / 2], { bevel: 0.001 }); b.box(p.paint(wood(blend(color, '#d2a878', 0.6), 'pine')), [long / 2 - 0.0005, 0.001, -thick / 2 + 0.001], [long / 2 + 0.0008, tall - 0.001, thick / 2 - 0.001], LOOSE); }, { roll: jitter(p, 7) }); }
  });
  if (!open) return;
  // The lid stands open against its cord, dark velvet inside.
  b.place([0, deep - 0.012, z0 - 0.27 / 2 + 0.002], 0, () => { const up = outline.map(([x, z]): Vec2 => [x * 0.992, -z - 0.27 / 2]); outward(b, [0, 0, 0], () => { b.prism(shell, up.map(([x, z]): Vec2 => [x, z]), -0.045, 0, { bottom: true }); b.prism(lining, up.map(([x, z]): Vec2 => [x * 0.95, (z + 0.135) * 0.92 - 0.135]), 0, 0.003); }); }, { pitch: -12 });
}

/** Wine glasses in a row, the low ones on the left, each with a line of nail varnish for the water. Who wets a finger and goes round the rims has a scale. `n` says how many. */
function tunedGlasses(p: Piece): void {
  const { b, w, h, d, item, random } = p, n = Math.max(1, Math.round(num(item.n, 6))), segments = b.quality < 0.75 ? 12 : 18, clear = p.paint({ finish: 'gloss', color: '#e4eeec' }, 'glass'), solid = p.paint({ finish: 'gloss', color: '#cfdcda' }), water = p.paint({ finish: 'gloss', color: '#d5e4e4' }, 'glass'), varnish = p.paint(enamel(str(item.color, '#b3202c')));
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 1, x = (i + 0.5) * w / n - w / 2, z = (random() - 0.5) * Math.max(0, d - 0.09) * 0.4, r = Math.min(w / n * 0.42, d * 0.42, 0.037), tall = h * (0.7 + 0.3 * t), stem = tall * 0.46, bowl = tall - stem, line = 0.36 + 0.3 * ((i * 5) % 6) / 5, wide = (u: number): number => r * (0.3 + 0.7 * Math.sin(Math.min(1, u * 1.9) * Math.PI / 2) - 0.14 * Math.max(0, u - 0.55) / 0.45);
    b.place([x, 0, z], 0, () => {
      b.lathe(solid, [0, 0, 0], [[r * 0.92, 0], [r * 0.92, 0.0016], [r * 0.3, 0.004], [0.0036, 0.012], [0.003, stem * 0.6], [0.0042, stem - 0.003], [r * 0.3, stem + 0.001]], segments);
      b.lathe(clear, [0, stem, 0], many(7, (k): Vec2 => [wide(k / 6), bowl * k / 6]), segments); hoop(b, solid, [0, tall - 0.0006, 0], wide(1), 0.0007, 1, segments);
      b.lathe(water, [0, stem + bowl * line, 0], [[wide(line) * 0.97, 0], [0.0004, 0]], segments); hoop(b, varnish, [0, stem + bowl * (line + 0.015), 0], wide(line) + 0.0004, 0.0009, 1, segments);
    });
  }
}

/** What serves for a bell: a tuning fork on a cord by the door, and a block of spruce to strike it on and hold it to. */
function tuningFork(p: Piece): void {
  const { b, w, h, d, item } = p, steel = p.paint(STEEL), top = h - 0.02, foot = h * 0.36;
  board(p, wood(str(item.color, '#d8b98a'), 'pine'), [-w / 2, 0, -d / 2], [w / 2, h * 0.24, d * 0.32], 0.004, true); b.lathe(p.paint({ finish: 'blackMetal', color: '#26241f' }), [0, h * 0.24, 0], [[0.008, 0], [0.007, 0.0006], [0, 0.0004]], 14);
  outward(b, [0, top, -d / 2], () => { b.lathe(steel, [0, 0, 0], [[0.006, 0], [0.004, 0.004], [0.004, d * 0.6], [0.006, d * 0.68], [0, d * 0.72]], 10); });
  // The cord goes round the hook and through the stem.
  cord(p, [[0, top + 0.004, d * 0.02], [0.004, top - 0.04, 0.004], [-0.002, foot + 0.18, 0.003], [-0.005, foot + 0.141, 0.002]], 0.0016, cloth('#b8402f')); cord(p, hung([0, top + 0.003, d * 0.04], [0.03, h * 0.62, 0.004], 0.01, 5), 0.0014, cloth('#b8402f'));
  b.place([0, foot, 0.002], 0, () => {
    b.cylinder(steel, [0, 0.088, 0], [0, 0.136, 0], 0.0035, { segments: 10 }); hoop(b, steel, [0, 0.139, 0], 0.0044, 0.0014, 2, 12);
    b.tube(steel, [[-0.0105, -0.03, 0], [-0.0105, 0.06, 0], [-0.0092, 0.078, 0], [0, 0.088, 0], [0.0092, 0.078, 0], [0.0105, 0.06, 0], [0.0105, -0.03, 0]], 0.0034, { segments: 8, smooth: 2 });
  }, { roll: 3 });
}

export const kinds: Record<string, (p: Piece) => void> = { 'numbered-beam': numberedBeam, 'old-beam': oldBeam, 'step-strip': stepStrip, 'salt-ring': saltRing, 'tuned-glasses': tunedGlasses, 'offcut-case': offcutCase, 'tuning-fork': tuningFork };
