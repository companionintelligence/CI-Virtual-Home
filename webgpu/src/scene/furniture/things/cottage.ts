import type { Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { bit, blend, board, cell, cloth, cord, enamel, front, hung, IRON, LOOSE, lying, num, outward, paper, patch, rope, spreadOut, str, TAU, texts, wood, words } from './make';

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** A ridge tent for two put up indoors, its canvas gone pale along the ridge, with a lamp inside that makes it glow. Its opening is at +Z. `ropes`: where its cords are tied, as points from its middle; `open` 0 to 1 folds the flap back; `lit` false leaves it dark. */
function ridgeTent(p: Piece): void {
  const { b, w, h, d } = p, color = str(p.item.color, '#5f8f4e'), lit = p.item.lit !== false, open = Math.min(1, Math.max(0, num(p.item.open, 0.7))), t = d / 2, top = h - 0.03;
  const canvas = p.paint({ finish: 'canvas', color }, lit ? 'shade' : 'surface'), pale = p.paint({ finish: 'canvas', color: blend(color, '#efe9c8', 0.45) }, lit ? 'shade' : 'surface'), seam = p.paint(cloth(blend(color, '#1f2d1c', 0.35), 'canvas'));
  const sag = (z: number): number => 0.035 * (1 - Math.pow(z / t, 2));
  // Two sloping sides that hang in a little between the ridge and the pegs.
  for (const s of [-1, 1]) spreadOut(b, canvas, 10, 8, (u, v) => { const z = lerp(-t, t, s > 0 ? 1 - u : u), k = Math.sin(v * Math.PI) * 0.045; return [s * (lerp(w / 2, 0.012, v) - k), lerp(0.03, top - sag(z), v) - k * 0.4, z]; }, { shade: (_, v) => 0.7 + 0.3 * v });
  // The worn stripe along the ridge.
  spreadOut(b, pale, 10, 2, (u, v) => { const z = lerp(-t, t, u), q = (v - 0.5) * 0.11; return [q, top - sag(z) - Math.abs(q) * (top / (w / 2)) + 0.009, z]; }, { single: true });
  // The back is closed. In front two flaps meet; the right one is tied back.
  const gable = (z: number, s: -1 | 1, fold: number): void => {
    const leaf = (u: number, v: number): Vec3 => { const y = lerp(0.03, top - 0.01, v), wide = (w / 2 - 0.02) * (1 - v * 0.985), in0 = fold * wide * 0.72 * Math.sin(Math.min(1, (1 - v) * 1.4) * Math.PI / 2), x = lerp(wide, in0, u), wave = fold * 0.035 * Math.sin(u * 9 + v * 2) * (1 - v); return [s * x, y, z + Math.sign(z) * (0.006 * Math.sin(u * 5) + fold * 0.03 * u + Math.abs(wave))]; };
    spreadOut(b, canvas, 5, 7, leaf, { shade: (_, v) => 0.75 + 0.25 * v });
    // Ties, sewn to the edge where the flaps meet and left hanging.
    for (let k = 0; k < 2; k++) { const y = 0.18 + k * 0.22; if (y < top - 0.2) { const [x, , o] = leaf(1, (y + 0.1 - 0.03) / (top - 0.04)), out = Math.sign(z) * 0.005; b.box(seam, [x - 0.006, y, Math.min(o, o + out)], [x + 0.006, y + 0.1, Math.max(o, o + out)], LOOSE); } }
  };
  gable(-t, -1, 0); gable(-t, 1, 0); gable(t, -1, open * 0.25); gable(t, 1, open);
  // Poles, groundsheet, a sleeping bag and a pillow.
  for (const z of [-t + 0.02, t - 0.02]) b.cylinder(p.paint(wood('#b98f5c', 'pine')), [0, 0, z], [0, h, z], 0.011, { segments: 8 });
  b.box(p.paint(cloth('#46505a', 'canvas')), [-w / 2 + 0.03, 0.002, -t + 0.02], [w / 2 - 0.03, 0.012, t - 0.02], LOOSE);
  const bag = p.paint(cloth(str(p.item.bag, '#c4622d'), 'cotton')), bw = Math.min(0.3, w * 0.24);
  b.grid(bag, 10, 12, (u, v) => { const x = lerp(-bw, bw, u), z = lerp(t - 0.12, -t + 0.42, v); return [x - w * 0.08, 0.014 + 0.075 * Math.sin(u * Math.PI) * (0.75 + 0.25 * Math.cos(v * 22)) * Math.min(1, v * 6 + 0.3), z]; });
  b.roundedBox(p.paint(cloth('#e7e2d2')), [-w * 0.08 - 0.19, 0.014, -t + 0.1], [-w * 0.08 + 0.19, 0.09, -t + 0.38], 0.035, { puff: 0.02, occlude: false });
  if (lit) { b.ellipsoid(p.paint({ finish: 'gloss', color: '#f3e2b8' }, 'shade'), [w * 0.26, 0.1, t - 0.4], [0.055, 0.065, 0.055]); b.cylinder(p.paint(enamel('#3b4043')), [w * 0.26, 0.012, t - 0.4], [w * 0.26, 0.045, t - 0.4], 0.045, { segments: 14 }); p.lamp([w * 0.2, 0.34, t - 0.5], num(p.item.lumens, 260), 'pendant'); }
  // Cords from the ridge and the eaves to whatever stands near enough.
  const ends: Vec3[] = [[0, h - 0.02, -t], [0, h - 0.02, t], [-w / 2, 0.05, -t], [w / 2, 0.05, -t], [-w / 2, 0.05, t], [w / 2, 0.05, t]];
  if (Array.isArray(p.item.ropes)) for (const r of p.item.ropes as unknown as Vec3[]) {
    if (!Array.isArray(r) || r.length !== 3) throw new Error('ridge-tent: a rope is [x, y, z], where it is tied, from the middle of the tent');
    const from = ends.slice(0, 2).sort((a, c) => Math.hypot(a[0] - r[0], a[2] - r[2]) - Math.hypot(c[0] - r[0], c[2] - r[2]))[0]!;
    rope(p, hung(from, r, 0.03, 8), 0.0045, '#d9cfae', { plain: true }); b.cylinder(p.paint(wood('#c99a5e')), [lerp(from[0], r[0], 0.7), lerp(from[1], r[1], 0.7) - 0.045, lerp(from[2], r[2], 0.7)], [lerp(from[0], r[0], 0.7) + 0.004, lerp(from[1], r[1], 0.7) + 0.02, lerp(from[2], r[2], 0.7)], 0.009, { segments: 7 });
  }
}

/** A printer's type case hung on a wall like a picture, one small treasure in most of its compartments: `full` 0 to 1. */
function typeDrawer(p: Piece): void {
  const { b, w, h, d } = p, oak = wood(str(p.item.color, '#a07a4a')), rim = 0.022, columns = 15, rows = 7, iw = w - 2 * rim, ih = h - 2 * rim, cw = iw / columns, ch = ih / rows, full = num(p.item.full, 0.72), back = 0.006;
  b.box(p.paint(paper('#d9cba6')), [-w / 2 + 0.01, 0.01, 0], [w / 2 - 0.01, h - 0.01, back], LOOSE);
  for (const [x0, x1, y0, y1] of [[-w / 2, w / 2, 0, rim], [-w / 2, w / 2, h - rim, h], [-w / 2, -w / 2 + rim, rim, h - rim], [w / 2 - rim, w / 2, rim, h - rim]] as const) board(p, oak, [x0, y0, 0], [x1, y1, d], 0.002);
  const slat = p.paint(wood(blend(str(p.item.color, '#a07a4a'), '#e2cb9c', 0.25)));
  for (let i = 1; i < columns; i++) b.box(slat, [-iw / 2 + i * cw - 0.0018, rim, back], [-iw / 2 + i * cw + 0.0018, h - rim, d - 0.006], { ...LOOSE, skip: ['T', 'B', 'N'] });
  for (let k = 1; k < rows; k++) b.box(slat, [-iw / 2, rim + k * ch - 0.0018, back], [iw / 2, rim + k * ch + 0.0018, d - 0.007], { ...LOOSE, skip: ['E', 'W', 'N'] });
  // Two brass label holders and a pull, left from the works.
  for (const x of [-w * 0.3, w * 0.3]) b.box(p.paint({ finish: 'brass' }), [x - 0.03, 0.004, d], [x + 0.03, 0.018, d + 0.002], LOOSE);
  const colors = ['#c8432f', '#e2b23a', '#2f6a8c', '#5f8f4e', '#e9e3d2', '#8a4f7a', '#d9803a', '#3f4a52'];
  for (let k = 0; k < rows; k++) for (let i = 0; i < columns; i++) {
    const roll = p.random(), kind = Math.floor(p.random() * 7), tone = colors[Math.floor(p.random() * colors.length)]!; if (roll > full) continue;
    const x = -iw / 2 + (i + 0.5) * cw, y = rim + k * ch + 0.003, z = back + 0.012, s = Math.min(cw, ch);
    if (kind === 0) b.ellipsoid(p.paint({ finish: 'gloss', color: tone }), [x, y + s * 0.2, z], [s * 0.2, s * 0.2, s * 0.2], { segments: 10 });
    else if (kind === 1) b.box(p.paint(paper(tone)), [x - s * 0.32, y, back + 0.003], [x + s * 0.3, y + ch * 0.66, back + 0.005], LOOSE);
    else if (kind === 2) b.cylinder(p.paint({ finish: 'brass' }), [x, y + s * 0.24, back + 0.004], [x, y + s * 0.24, back + 0.007], s * 0.24, { segments: 14 });
    else if (kind === 3) { b.tube(p.paint({ finish: 'zinc', color: '#8b9094' }), [[x, y + 0.004, z], [x, y + ch * 0.46, z]], 0.0022, { segments: 5 }); b.tube(p.paint({ finish: 'zinc', color: '#8b9094' }), Array.from({ length: 9 }, (_, j): Vec3 => [x + Math.cos(j / 9 * TAU) * s * 0.13, y + ch * 0.6 + Math.sin(j / 9 * TAU) * s * 0.13, z]), 0.002, { segments: 5, closed: true }); }
    else if (kind === 4) { const g = p.paint(paper(blend(tone, '#e8e0cc', 0.6))); b.polygon(g, [[x - s * 0.02, y, z], [x + s * 0.16, y + ch * 0.4, z], [x + s * 0.05, y + ch * 0.8, z], [x - s * 0.12, y + ch * 0.42, z]], { bake: false }); }
    else if (kind === 5) b.box(p.paint(wood(tone, 'pine')), [x - s * 0.18, y, back + 0.004], [x + s * 0.18, y + s * 0.36, d - 0.012], { ...LOOSE, bevel: 0.002 });
    else b.cylinder(p.paint(enamel(tone)), [x - s * 0.1, y, z], [x - s * 0.1, y + ch * 0.4, z], s * 0.14, { segments: 10 });
  }
}

/** A tester for wiring in its yellow case: dial, two sockets, a handle, two leads with clips lying in front. `text` in white on its side. */
function tester(p: Piece): void {
  const { b, w, h, d } = p, shell = enamel(str(p.item.color, '#f0bd1c')), body = h * 0.74, back = -d / 2 + d * 0.62;
  b.roundedBox(p.paint(shell), [-w / 2, 0, -d / 2], [w / 2, body, back], 0.018, { segments: 3 });
  for (const s of [-1, 1]) b.box(p.paint(enamel('#26292b')), [s * w * 0.4 - 0.012, 0, back - 0.004], [s * w * 0.4 + 0.012, 0.03, back + 0.006], LOOSE);
  b.tube(p.paint(enamel('#26292b')), [[-w * 0.3, body - 0.004, -d * 0.2], [-w * 0.3, h - 0.012, -d * 0.2], [w * 0.3, h - 0.012, -d * 0.2], [w * 0.3, body - 0.004, -d * 0.2]], 0.009, { segments: 8, smooth: 3 });
  const z = back + 0.001, dial = p.paint({ finish: 'gloss', color: '#f3f0e4' });
  b.box(p.paint(enamel('#2b2f31')), [-w * 0.42, body * 0.46, z - 0.004], [w * 0.06, body * 0.93, z + 0.003], { ...LOOSE, bevel: 0.002 }); b.box(dial, [-w * 0.39, body * 0.52, z], [w * 0.03, body * 0.89, z + 0.004], LOOSE);
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.22 + 0.56 * i / 8), r = body * 0.27, cx = -w * 0.18, cy = body * 0.53; bit(p, enamel('#26292b'), [cx + Math.cos(a) * r - 0.0012, cy + Math.sin(a) * r - 0.004, z + 0.004], [cx + Math.cos(a) * r + 0.0012, cy + Math.sin(a) * r + 0.004, z + 0.0046], 0); }
  b.polygon(p.paint(enamel('#b5281c')), [[-w * 0.184, body * 0.54, z + 0.0055], [-w * 0.176, body * 0.54, z + 0.0055], [-w * 0.1, body * 0.8, z + 0.0055]], { bake: false });
  b.place([w * 0.26, body * 0.68, z], 0, () => outward(b, [0, 0, 0], () => { b.cylinder(p.paint(enamel('#2b2f31')), [0, 0, 0], [0, 0.016, 0], 0.024, { segments: 18 }); b.box(p.paint(enamel('#f4f1e8')), [-0.0015, 0.016, -0.021], [0.0015, 0.0165, 0], LOOSE); }));
  for (const [x, c] of [[-w * 0.3, '#b5281c'], [-w * 0.12, '#26292b']] as const) {
    b.place([x, body * 0.24, z], 0, () => outward(b, [0, 0, 0], () => b.cylinder(p.paint(enamel(c)), [0, -0.002, 0], [0, 0.012, 0], 0.011, { segments: 12 })));
    const s = x < -w * 0.2 ? -1 : 1; cord(p, [[x, body * 0.24, z + 0.012], [x + s * 0.004, body * 0.2, z + 0.036], [x + s * 0.012, 0.03, z + 0.052], [x + s * 0.03, 0.006, z + 0.066], [x + s * 0.07, 0.006, d / 2 - 0.018]], 0.0035, enamel(c), 3); bit(p, IRON, [x + s * 0.07 - 0.02, 0.002, d / 2 - 0.024], [x + s * 0.07 + 0.02, 0.014, d / 2 - 0.012]);
  }
  front(b, words(p, 'paint', str(p.item.text, '_PROPERTY OF\n_THE COLLEGE'), [str(p.item.color, '#f0bd1c'), '#f7f3e6'], 2.67), [w * 0.23, body * 0.27, z + 0.0012], w * 0.4, w * 0.15);
}

/** Jam jars in a row with a paper label each, and coins in them: `text` the labels, `fill` how full each is, 0 to 1. A label of nothing is an empty one. */
function coinJars(p: Piece): void {
  const { b, w, h } = p, list = texts(p.item.text, ['RENT', 'Food', 'Light', 'Shoes', 'Sea', 'Stamps']), n = list.length, r = Math.min(w / n * 0.44, h * 0.36), fills = Array.isArray(p.item.fill) ? p.item.fill.map(Number) : [0.75, 0.5, 0.3, 0.42, 0.12, 0.24], lids = ['#b5392c', '#e9e3d2', '#2f6a8c', '#d8b23c', '#6f9f6a', '#e9e3d2'];
  const glass = p.paint({ finish: 'gloss', color: '#e6eeea' }, 'glass'), sheet = words(p, 'ink', list.map((t) => t || ' '), ['#f3ecd8', '#2b2622'], 1.5, { columns: 2 });
  for (let i = 0; i < n; i++) b.place([(i + 0.5 - n / 2) * w / n, 0, 0], (p.random() - 0.5) * 14, () => {
    b.lathe(glass, [0, 0, 0], [[0, 0.001], [r * 0.9, 0.001], [r, 0.01], [r, h * 0.74], [r * 0.82, h * 0.84], [r * 0.82, h * 0.88]], 18);
    const f = Math.min(0.95, fills[i % fills.length]!), coin = p.paint({ finish: i % 3 === 1 ? 'zinc' : 'brass', color: i === 3 ? '#8a5a34' : i % 3 === 1 ? '#a9adae' : '#b98d3e' });
    if (f > 0) { b.lathe(coin, [0, 0, 0], [[0, 0.004], [r * 0.9, 0.004], [r * 0.93, 0.012], [r * 0.93, h * 0.68 * f], [r * 0.5, h * 0.72 * f], [0, h * 0.73 * f]], 12, 20); for (let k = 0; k < 5; k++) { const a = k * 1.3 + i, q = r * 0.5; b.place([Math.cos(a) * q, h * 0.71 * f, Math.sin(a) * q], k * 50, () => b.cylinder(coin, [0, 0, 0], [0, 0.0025, 0], 0.011, { segments: 10 }), { roll: 18 - k * 9 }); } }
    b.cylinder(p.paint(enamel(lids[i % lids.length]!)), [0, h * 0.86, 0], [0, h, 0], r * 0.88, { segments: 18, bevel: 0.002 });
    if (list[i]) for (let k = 0; k < 5; k++) { const c = cell(i, 2, Math.ceil(n / 2)), a0 = (k / 5 - 0.5) * 1.35, a1 = ((k + 1) / 5 - 0.5) * 1.35, q = r + 0.0012, x0 = Math.sin(a0) * q, z0 = Math.cos(a0) * q, x1 = Math.sin(a1) * q, z1 = Math.cos(a1) * q; b.place([0, h * 0.2, 0], 0, () => patch(b, sheet, [x0, 0, z0], [x1 - x0, 0, z1 - z0], [0, h * 0.4, 0], [lerp(c[0], c[2], k / 5), c[1], lerp(c[0], c[2], (k + 1) / 5), c[3]])); }
    else front(b, p.paint(paper('#f3ecd8')), [0, h * 0.4, r + 0.0012], r, h * 0.34);
  });
}

/** A thick beech top with fine knife cuts on two trestles. `cut` how many of them show, `color` of the top. */
function trestleBench(p: Piece): void {
  const { b, w, h, d } = p, top = 0.045, beech = str(p.item.color, '#c79a63'), leg = p.paint(wood('#b98f5c', 'pine')), y = h - top;
  b.box(p.paint(wood(beech)), [-w / 2, y, -d / 2], [w / 2, h, d / 2], { bevel: 0.004 });
  const line = p.paint(wood(blend(beech, '#5b3b1e', 0.5))), n = Math.round(num(p.item.cut, 46) * Math.min(1, b.quality));
  for (let i = 0; i < n; i++) { const x = (p.random() - 0.5) * w * 0.82, z = (p.random() - 0.5) * d * 0.7, l = 0.05 + p.random() * 0.22; b.quad(line, [x - l / 2, h + 0.0006, z + 0.0008], [l, 0, 0], [0, 0, -0.0016], { bake: false }); }
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.24); b.box(leg, [x - 0.035, y - 0.07, -d / 2 + 0.04], [x + 0.035, y, d / 2 - 0.04], { bevel: 0.003 });
    for (const q of [-1, 1]) for (const t of [-1, 1]) { const z = q * (d / 2 - 0.12); b.along([x + t * 0.15, 0, z + q * 0.03], [x + t * 0.02, y - 0.03, z], (l) => b.box(leg, [-0.02, 0, -0.02], [0.02, l, 0.02], { ...LOOSE, bevel: 0.002 })); }
    for (const q of [-1, 1]) b.box(leg, [x - 0.12, 0.2, q * (d / 2 - 0.105) - 0.01], [x + 0.12, 0.24, q * (d / 2 - 0.105) + 0.01], LOOSE);
  }
}

/** Bins side by side with a large white label on each lid that can be read from the pavement: `text` the labels, `colors` of the bins. */
function labelledBins(p: Piece): void {
  const { b, w, h, d } = p, list = texts(p.item.text, ['PAPER\n_yes: boxes, flat\n_no: pizza', 'GLASS\n_yes: jars\n_no: mirrors', 'PEELINGS\n_yes: tea bags\n_no: snails', 'THE REST\n_yes: all else\n_no: batteries']), n = list.length, cw = w / n, colors = Array.isArray(p.item.colors) ? p.item.colors.map(String) : ['#33618a', '#3f7a52', '#7a5a3c', '#4b4f52'], sheet = words(p, 'paint', list, ['#f4f2ea', '#22262a'], 1.35, { columns: 2 });
  for (let i = 0; i < n; i++) b.place([(i + 0.5 - n / 2) * cw, 0, 0], 0, () => {
    const color = colors[i % colors.length]!, shell = p.paint({ finish: 'plastic', color }), lid = p.paint({ finish: 'plastic', color: blend(color, '#1c1f20', 0.22) }), a = cw / 2 - 0.035, z0 = -d / 2 + 0.1, z1 = d / 2 - 0.05, tall = h - 0.1, low = 0.82;
    b.grid(shell, 4, 1, (u, v) => { const k = Math.round(u * 4) % 4, q = v > 0.5 ? 1 : low, m = (z0 + z1) / 2, z = (z1 - z0) / 2 * q, x = a * q; return [[-x, x, x, -x][k]!, lerp(0.03, tall, v), m + [z, z, -z, -z][k]!]; }, { closed: true });
    // The lid slopes to the front, so that its label can be read from the pavement.
    b.polygon(lid, [[-a - 0.02, tall, z1 + 0.03], [a + 0.02, tall, z1 + 0.03], [a + 0.02, h - 0.02, z0 - 0.02], [-a - 0.02, h - 0.02, z0 - 0.02]], {}); b.box(lid, [-a - 0.02, tall - 0.035, z1 + 0.01], [a + 0.02, tall, z1 + 0.03], LOOSE);
    for (const s of [-1, 1]) { const f: Vec3[] = [[s * (a + 0.02), tall - 0.035, z1 + 0.03], [s * (a + 0.02), tall - 0.035, z0 - 0.02], [s * (a + 0.02), h - 0.02, z0 - 0.02], [s * (a + 0.02), tall, z1 + 0.03]]; b.polygon(lid, s > 0 ? f : [...f].reverse(), { bake: false }); }
    b.polygon(lid, [[a + 0.02, tall - 0.035, z0 - 0.02], [-a - 0.02, tall - 0.035, z0 - 0.02], [-a - 0.02, h - 0.02, z0 - 0.02], [a + 0.02, h - 0.02, z0 - 0.02]], { bake: false });
    const c = cell(i, 2, Math.ceil(n / 2)), rise = h - 0.02 - tall, run = z1 - z0 + 0.05, k0 = 0.14, k1 = 0.86, at = (k: number): Vec3 => [-a + 0.03, tall + rise * k + 0.003, z1 + 0.03 - run * k], p0 = at(k0), p1 = at(k1); patch(b, sheet, p0, [2 * a - 0.06, 0, 0], [0, p1[1] - p0[1], p1[2] - p0[2]], c);
    // The same words once more on the front, where a child reads them.
    b.place([0, tall * 0.68, lerp((z0 + z1) / 2 + (z1 - z0) / 2 * low, z1, 0.66) + 0.012], 0, () => front(b, sheet, [0, 0, 0], a * 1.3, a * 0.96, c));
    // The bar one pulls it by, between two ears of the lid.
    b.cylinder(p.paint(enamel('#2b2e30')), [-a, h - 0.05, z0 - 0.05], [a, h - 0.05, z0 - 0.05], 0.014, { segments: 8 }); for (const s of [-1, 1]) b.box(lid, [s * (a - 0.012) - 0.012, h - 0.072, z0 - 0.068], [s * (a - 0.012) + 0.012, h - 0.03, z0 - 0.018], LOOSE); for (const s of [-1, 1]) b.cylinder(p.paint({ finish: 'rubber' }), [s * (a - 0.03) - 0.02, 0.1, z0 - 0.0], [s * (a - 0.03) + 0.02, 0.1, z0 - 0.0], 0.1, { segments: 16 });
  });
}

/** A garden snail 6 cm long on its way to +X, its foot at a height `g`. */
function snail(p: Piece, sx: number, g: number, sz: number): void {
  const { b } = p, shell = p.paint({ finish: 'gloss', color: '#9a6a3c' }), body = p.paint({ finish: 'gloss', color: '#8f8468' });
  b.tube(body, [[sx - 0.026, g, sz], [sx, g + 0.002, sz], [sx + 0.024, g + 0.004, sz], [sx + 0.034, g + 0.014, sz]], 0.0055, { segments: 7, smooth: 3, taper: (k) => 0.4 + 0.7 * Math.sin(Math.min(1, k + 0.25) * Math.PI * 0.62) });
  for (const s of [-1, 1]) b.tube(body, [[sx + 0.034, g + 0.015, sz + s * 0.002], [sx + 0.041, g + 0.028, sz + s * 0.006]], 0.0011, { segments: 5 });
  b.tube(shell, Array.from({ length: 26 }, (_, i): Vec3 => { const q = i / 25, r = 0.0125 * (1 - q * 0.86), k = q * TAU * 2.2; return [sx - 0.002 + Math.cos(k) * r, g + 0.017 + Math.sin(k) * r, sz + 0.002 + q * 0.005]; }), 0.0062, { segments: 8, taper: (k) => 1 - 0.7 * k });
}

/** A shoebox with a window of clear film: moss, a lettuce leaf and somebody at work inside. `text` on the card on its lid. */
function snailBox(p: Piece): void {
  const { b, w, h, d } = p, card = paper(str(p.item.color, '#c9b48c')), t = 0.004, a = w / 2, c = d / 2, y = h - 0.035;
  board(p, card, [-a, 0, -c], [a, t, c], 0); board(p, card, [-a, t, -c], [a, y, -c + t], 0); board(p, card, [-a, t, -c], [-a + t, y, c], 0); board(p, card, [a - t, t, -c], [a, y, c], 0);
  for (const [x0, x1, y0, y1] of [[-a, a, t, 0.022], [-a, -a * 0.72, 0.022, y], [a * 0.72, a, 0.022, y]] as const) board(p, card, [x0, y0, c - t], [x1, y1, c], 0);
  b.box(p.paint(paper(blend(str(p.item.color, '#c9b48c'), '#f3ead4', 0.35))), [-a - 0.004, y, -c - 0.004], [a + 0.004, h, c + 0.004], { bevel: 0.001 });
  front(b, p.paint({ finish: 'gloss', color: '#e9efec' }, 'glass'), [0, (0.022 + y) / 2, c - t - 0.001], a * 1.46, y - 0.022);
  b.grid(p.paint({ finish: 'moss', color: '#6f8a3e' }), 14, 8, (u, v) => [lerp(-a + t, a - t, u), t + 0.012 + 0.008 * Math.sin(u * 19 + v * 7) * Math.sin(v * 11 + 1), lerp(c - t * 2, -c + t, v)]);
  b.grid(p.paint({ finish: 'gloss', color: '#8fb450' }), 8, 4, (u, v) => { const x = lerp(-0.01, 0.11, u); return [x - 0.1, 0.03 + 0.018 * Math.sin(u * 3 + v) + 0.004 * Math.sin(u * 26), (v - 0.5) * 0.07 * Math.sin(Math.min(1, u * 1.2 + 0.1) * Math.PI)]; });
  snail(p, a * 0.2, 0.022, c * 0.45);
  b.place([0, h + 0.0006, 0], 0, () => lying(b, words(p, 'pencil', str(p.item.text, 'OFFICE'), ['#f4efe0', '#c2452e'], 2.2), [0, 0, c * 0.15], a * 1.1, a * 0.5));
}

/** A curtain that parts a room: a cloth with folds on rings along a wire from wall to wall. `drawn` 0 to 1 is how far it is closed, from its left; It ends 3 cm over the floor. */
function roomCurtain(p: Piece): void {
  const { b, w, h } = p, color = str(p.item.color, '#b9694a'), drawn = Math.min(1, Math.max(0.12, num(p.item.drawn, 0.45))), stuff = p.paint(cloth(color, 'cotton')), hem = p.paint(cloth(blend(color, '#2a211c', 0.25), 'cotton')), wire = p.paint(enamel('#a9adae')), long = w * drawn, folds = Math.max(5, Math.round(w / 0.2)), top = h - 0.045;
  b.cylinder(wire, [-w / 2, h - 0.02, 0], [w / 2, h - 0.02, 0], 0.003, { segments: 6 });
  for (const s of [-1, 1]) b.cylinder(wire, [s * (w / 2 - 0.012), h - 0.02, 0], [s * w / 2, h - 0.02, 0], 0.012, { segments: 10 });
  const deep = 0.018 + 0.05 * (1 - drawn), fall = (u: number, v: number): Vec3 => [-w / 2 + 0.02 + u * (long - 0.03) + 0.006 * Math.sin(u * 23 + v * 3), lerp(0.03, top, v), Math.sin((u + 0.03 * Math.sin(u * 17)) * folds * TAU) * deep * (0.75 + 0.25 * Math.sin(u * 31)) * (1.12 - 0.3 * v) + 0.016 * Math.sin(u * 11 + v * 2.4) * (1.2 - v)];
  spreadOut(b, stuff, folds * 16, 9, fall, { shade: (_, v) => 0.86 + 0.14 * v }); spreadOut(b, hem, folds * 16, 1, (u, v) => { const q = fall(u, 0); return [q[0], 0.03 + v * 0.05, q[2] * 1.03]; });
  for (let k = 0; k <= folds; k++) { const x = -w / 2 + 0.02 + (k / folds) * (long - 0.03); b.tube(wire, Array.from({ length: 9 }, (_, i): Vec3 => [x, h - 0.03 + Math.cos(i / 8 * TAU) * 0.014, Math.sin(i / 8 * TAU) * 0.014]), 0.0016, { segments: 5 }); }
}

/** A library on a stair: one book on each tread, its back to the wall, a lath nailed before each to hold it. Hangs on the wall beside the flight with its lower edge on the lowest tread with a book; the flight climbs to the left. `n` treads, each `rise` high and `going` deep. */
function stepBooks(p: Piece): void {
  const { b, w, d, random } = p, n = Math.max(1, Math.round(num(p.item.n, 10))), rise = num(p.item.rise, 0.187), going = num(p.item.going, 0.25), colors = texts(p.item.colors, ['#1f2a36', '#b23a2e', '#d8b13c', '#2f4a3c', '#e4ddcb', '#5a2b45', '#20262b', '#c96a2c']), lath = p.paint(wood('#b98f5c', 'pine')), back = -d / 2;
  for (let k = 0; k < n; k++) {
    const x = w / 2 - going * (k + 0.5), y = k * rise, tall = 0.172 + random() * 0.01, wide = 0.108, thick = 0.022 + random() * 0.018, color = colors[k % colors.length]!, tilt = 0.012 + random() * 0.02;
    // It leans with its cover to the room, so that who climbs can read what comes next.
    const z0 = back + 0.012, at = (px: number, py: number, pz: number): Vec3 => [x + px, y + py, z0 + tilt * (1 - py / tall) + pz];
    b.place(at(0, 0, 0), 0, () => { const cover = p.paint(paper(color)); b.box(p.paint(paper('#e9e1cc')), [-wide / 2 + 0.002, 0.003, 0.002], [wide / 2 - 0.003, tall - 0.003, thick - 0.002], LOOSE); for (const z of [0, thick - 0.0015]) b.box(cover, [-wide / 2, 0.001, z], [wide / 2, tall, z + 0.0015], LOOSE); b.box(cover, [-wide / 2 - 0.0012, 0.001, 0], [-wide / 2, tall, thick], LOOSE); front(b, p.paint(paper(blend(color, k % 3 ? '#f4ecd8' : '#e2b13a', 0.75))), [0, tall * 0.7, thick + 0.0006], wide * 0.74, 0.03); front(b, p.paint(paper(blend(color, '#f4ecd8', 0.45))), [0, tall * 0.22, thick + 0.0006], wide * 0.5, 0.012); });
    b.box(lath, [x - going / 2 + 0.03, y + 0.035, z0 + 0.062], [x + going / 2 - 0.02, y + 0.055, z0 + 0.07], { bevel: 0.001 }); for (const s of [-1, 1]) b.box(lath, [x + s * (going / 2 - 0.035) - 0.006, y, back], [x + s * (going / 2 - 0.035) + 0.006, y + 0.055, z0 + 0.062], LOOSE);
  }
}

/** What somebody drew on a garden wall in chalk: an arrow and who lives there, over a joint with moss in it and the tenant at home. Hangs on the face of the wall. `text` under the arrow; an empty one leaves the arrow alone. */
function chalkArrow(p: Piece): void {
  const { b, w, h, d, random } = p, chalk = p.paint({ finish: 'paint', color: '#f1efe6' }), z = -d / 2 + 0.012, stroke = (from: [number, number], to: [number, number]): void => { b.tube(chalk, Array.from({ length: 6 }, (_, i): Vec3 => { const k = i / 5; return [lerp(from[0], to[0], k), lerp(from[1], to[1], k) + 0.004 * Math.sin(k * 5 + from[0] * 40), z]; }), 0.0055, { segments: 5 }); };
  stroke([-w * 0.34, h * 0.78], [w * 0.2, h * 0.6]); stroke([w * 0.2, h * 0.6], [w * 0.05, h * 0.79]); stroke([w * 0.2, h * 0.6], [w * 0.02, h * 0.53]);
  const moss = p.paint({ finish: 'moss', color: '#6f8a3e' });
  for (let k = 0; k < 9; k++) { const x = lerp(-w * 0.45, w * 0.45, k / 8), r = 0.018 + random() * 0.016; b.ellipsoid(moss, [x, h * 0.22 + random() * 0.012, -d / 2 + 0.018], [r * 1.9, r * 0.75, r * 0.5]); }
  snail(p, w * 0.24, h * 0.22 + 0.016, -d / 2 + 0.03);
}

export const kinds = { 'chalk-arrow': chalkArrow, 'step-books': stepBooks, 'room-curtain': roomCurtain, 'ridge-tent': ridgeTent, 'type-drawer': typeDrawer, tester, 'coin-jars': coinJars, 'trestle-bench': trestleBench, 'labelled-bins': labelledBins, 'snail-box': snailBox };
