import type { Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { bulb } from '../parts/b/lampParts';
import { bar, between, cushion, jitter, leg, rod, varied } from '../parts/d/shapes';
import { blend, BRASS, chain, cloth, cord, dyed, enamel, frame, front, hoop, hung, IRON, letters, LOOSE, many, num, oneOf, outward, paint, paper, screw, sideways, spreadOut, STEEL, str, TAU, texts, wood, words, wound } from './make';

const both = [-1, 1] as const, TAR = '#2b2a29', oneIn = <T>(p: Piece, list: readonly T[]): T => list[Math.floor(p.random() * list.length)]!;

/** A wheel of a wheelbarrow across the X axis: a tyre with one groove on a pressed disc that kept the color of its barrow. */
function barrowWheel(p: Piece, [x, y, z]: Vec3, r: number, wide: number, disc: string, tyre: string): void {
  const { b } = p, t = wide / 2, rim = r * 0.6, n = b.segments(22, 14);
  sideways(b, [x, y, z], () => {
    b.lathe(p.paint({ finish: 'rubber', color: tyre }), [0, 0, 0], [[rim, -t * 0.7], [r * 0.76, -t], [r * 0.93, -t * 0.92], [r, -t * 0.42], [r, -t * 0.1], [r * 0.965, 0], [r, t * 0.1], [r, t * 0.42], [r * 0.93, t * 0.92], [r * 0.76, t], [rim, t * 0.7]], n, 40);
    b.lathe(p.paint(enamel(disc)), [0, 0, 0], [[0, -t * 0.5], [r * 0.2, -t * 0.56], [r * 0.34, -t * 0.2], [rim * 1.02, -t * 0.66], [rim * 1.02, t * 0.66], [r * 0.34, t * 0.2], [r * 0.2, t * 0.56], [0, t * 0.5]], n, 40);
  });
}

/** A garden rover somebody built from what there was, its nose to +z: six wheels of wheelbarrows on two rockers a side, a frame of bed rails, a washing-up bowl over its works and the lamp of a bicycle. The tyre at its front left is newer than the others. `on` trestles, its wheels in the air, or ground; `text` is the number on its side. */
function rover(p: Piece): void {
  const { b, w, h, d } = p, high = 0.5, up = oneOf(p, 'on', ['trestles', 'ground']) === 'trestles' ? h - high : 0, r = 0.15, x = w / 2 - 0.045, inner = x - 0.07, rail = dyed(p, 'gloss', str(p.item.color, '#5b4a3a')), steel = p.paint(STEEL), ply = p.paint(wood('#c49a63', 'plywood')), bowl = str(p.item.bowl, '#a9c6c8'), ends = [d / 2 - r - 0.005, 0, -d / 2 + r + 0.005];
  if (up > 0) {
    // Two trestles across, as every workshop has them, with what dripped on them.
    const top = up + 0.25, pine = p.paint(wood('#b98d57', 'pine'));
    for (const z of [-0.17, 0.17]) { b.box(pine, [-w / 2 + 0.02, top - 0.07, z - 0.025], [w / 2 - 0.02, top, z + 0.025], { bevel: 0.003 }); for (const s of both) { for (const e of both) leg(b, pine, [s * (w / 2 - 0.1), top - 0.07, z + e * 0.012], [s * (w / 2 - 0.03), 0, z + e * 0.13], 0.045, 0.022); bar(b, pine, [s * (w / 2 - 0.055), top * 0.42, z - 0.085], [s * (w / 2 - 0.055), top * 0.42, z + 0.085], 0.04, 0.016); } }
  }
  b.place([0, up, 0], 0, () => {
    const colors = ['#9d3f2d', '#4f6b4c', '#8b8d88', '#9d3f2d', '#c4bca2', '#4a6076'];
    both.forEach((s, side) => {
      ends.forEach((z, i) => { barrowWheel(p, [s * x, r, z], r, 0.075, colors[side * 3 + i]!, s < 0 && i === 0 ? '#1d1d1d' : varied(p, '#4d4a45', 0.08)); b.cylinder(steel, [s * (inner - 0.03), r, z], [s * (x - 0.01), r, z], 0.009, { segments: 8 }); });
      // The rockers: bent tube, one pivot each on the frame.
      for (const [i, j] of [[0, 1], [1, 2]] as const) { const m = (ends[i]! + ends[j]!) / 2; b.tube(steel, [[s * inner, r, ends[i]!], [s * inner, 0.262, m + 0.05], [s * inner, 0.262, m - 0.05], [s * inner, r, ends[j]!]], 0.011, { segments: 7, smooth: 1 }); b.cylinder(rail, [s * (inner - 0.05), 0.262, m], [s * (inner + 0.014), 0.262, m], 0.016, { segments: 10 }); }
      // A bed rail is an angle of iron with a hook at either end.
      const e = s * (inner - 0.05); b.box(rail, [Math.min(e, e - s * 0.004), 0.25, -d / 2 + 0.12], [Math.max(e, e - s * 0.004), 0.292, d / 2 - 0.12], { bevel: 0.001 }); b.box(rail, [Math.min(e, e - s * 0.036), 0.25, -d / 2 + 0.12], [Math.max(e, e - s * 0.036), 0.254, d / 2 - 0.12], { bevel: 0.001 });
      for (const k of both) b.box(rail, [e - 0.003, 0.222, k * (d / 2 - 0.135) - 0.014], [e + 0.003, 0.252, k * (d / 2 - 0.135) + 0.014], LOOSE);
      cord(p, hung([s * 0.1, 0.35, 0.1], [s * (inner - 0.02), r + 0.02, ends[0]!], -0.03), 0.004, { finish: 'rubber', color: s < 0 ? '#c9a227' : '#8c9194' }); cord(p, hung([s * 0.1, 0.34, -0.12], [s * (inner - 0.02), r + 0.02, ends[2]!], -0.02), 0.004, { finish: 'rubber', color: '#8c9194' });
    });
    for (const z of [-d / 2 + 0.15, d / 2 - 0.15]) b.box(rail, [-inner + 0.05, 0.254, z - 0.018], [inner - 0.05, 0.259, z + 0.018], { bevel: 0.001 });
    // Its works in a box of plywood, the bowl upside down over them, held by two bungees.
    b.box(ply, [-0.155, 0.259, -0.26], [0.155, 0.36, 0.2], { bevel: 0.003 });
    const R = 0.178, dome = p.paint({ finish: 'plastic', color: bowl }); b.lathe(dome, [0, 0.36, -0.03], [[R, 0], [R + 0.004, 0.006], [R - 0.006, 0.012], [0.142, 0.106], [0.128, 0.117], [0.07, 0.121], [0.066, 0.126], [0.06, 0.121], [0, 0.119]], b.segments(34, 20), 34);
    for (const k of both) b.tube(p.paint({ finish: 'rubber', color: '#7c2f2a' }), [[-0.16, 0.33, -0.03 + k * 0.06], [-R - 0.004, 0.37, -0.03 + k * 0.06], [-0.138, 0.475, -0.03 + k * 0.045], [0, 0.4885, -0.03 + k * 0.04], [0.138, 0.475, -0.03 + k * 0.045], [R + 0.004, 0.37, -0.03 + k * 0.06], [0.16, 0.33, -0.03 + k * 0.06]], 0.0035, { segments: 5, smooth: 2 });
    // The lamp of a bicycle on a bent strip, and a hand-painted number.
    b.tube(steel, [[0, 0.35, 0.2], [0, 0.4, 0.215], [0, 0.425, 0.21]], 0.006, { segments: 6 });
    outward(b, [0, 0.43, 0.205], () => { b.lathe(p.paint({ finish: 'chrome' }), [0, 0, 0], [[0, -0.012], [0.016, -0.01], [0.033, 0.012], [0.04, 0.046], [0.04, 0.054], [0.035, 0.056]], b.segments(22, 14)); b.lathe(p.paint({ finish: 'gloss', color: '#e9e6da' }), [0, 0, 0], [[0.035, 0.053], [0.02, 0.061], [0, 0.063]], b.segments(20, 12)); });
    for (const s of both) b.place([s * 0.1555, 0.31, -0.03], s * 90, () => letters(p, paint('#2c3a44'), str(p.item.text, '8'), [0, 0, 0], 0.055, { thick: 0.16 }));
  });
}

/** A lens like a pea on two metres of gray cable with six white lights round it, coiled on its hook, and its screen like a box of matches beside it. */
function inspectionCamera(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, y = h - 0.03, r = w * 0.36, gray = p.paint({ finish: 'rubber', color: '#8e9294' }), dark = p.paint({ finish: 'plastic', color: '#26292b' });
  b.box(p.paint(IRON), [-0.012, y - 0.05, z], [0.012, y + 0.02, z + 0.004], { bevel: 0.001 }); b.tube(p.paint(IRON), [[0, y, z + 0.004], [0, y - 0.012, z + 0.04], [0, y + 0.012, z + 0.056]], 0.004, { segments: 7, smooth: 1 });
  b.place([0, y - r - 0.008, z + 0.024], 0, () => outward(b, [0, 0, 0], () => wound(b, gray, [0, 0, 0], r, 0.0042, 5, 0.022)));
  // The lens hangs at the end of its cable, the screen at the other.
  const x = r * 0.72, low = 0.05; b.tube(gray, [[r, y - r, z + 0.03], [r * 0.96, y - r * 1.9, z + 0.03], [x, low + 0.05, z + 0.026]], 0.0042, { segments: 6, smooth: 2 });
  b.cylinder(p.paint(STEEL), [x, low + 0.052, z + 0.026], [x, low + 0.012, z + 0.026], 0.0085, { segments: 12 }); for (const a of many(6, (i) => i / 6 * TAU)) b.box(p.paint({ finish: 'porcelain', color: '#fffdf2' }), [x + Math.cos(a) * 0.006 - 0.0014, low + 0.009, z + 0.026 + Math.sin(a) * 0.006 - 0.0014], [x + Math.cos(a) * 0.006 + 0.0014, low + 0.013, z + 0.026 + Math.sin(a) * 0.006 + 0.0014], LOOSE);
  b.tube(gray, [[-r, y - r, z + 0.03], [-r * 0.98, y - r * 1.7, z + 0.03], [-r * 0.8, 0.13, z + 0.026]], 0.0042, { segments: 6, smooth: 2 });
  b.box(dark, [-r * 0.8 - 0.036, 0.02, z + 0.012], [-r * 0.8 + 0.036, 0.13, z + 0.036], { bevel: 0.005 }); b.box(p.paint({ finish: 'gloss', color: '#4b666c' }), [-r * 0.8 - 0.026, 0.074, z + 0.036], [-r * 0.8 + 0.026, 0.12, z + 0.0372], { ...LOOSE, bevel: 0 }); for (const i of [0, 1, 2]) b.box(p.paint({ finish: 'rubber', color: i ? '#7c8184' : '#a5432f' }), [-r * 0.8 - 0.022 + i * 0.016, 0.044, z + 0.036], [-r * 0.8 - 0.01 + i * 0.016, 0.054, z + 0.039], LOOSE);
}

/** Iron rings on iron plates in an old stable wall, `n` of them, black from hands. `names` stand over the first ones in chalk, `lamp` is the number of the one with a lamp on its cable, `scarf` that of the one with a scarf through it. */
function tyingRings(p: Piece): void {
  const { b, w, h, d } = p, n = Math.max(1, Math.round(num(p.item.n, 5))), z = -d / 2, y = h - 0.2, iron = p.paint({ finish: 'blackMetal', color: '#2a2725' }), worn = p.paint({ finish: 'blackMetal', color: '#4a4541' }), names = texts(p.item.names, []), lamp = num(p.item.lamp, 0), scarf = num(p.item.scarf, 0);
  many(n, (i) => {
    const x = n === 1 ? 0 : -w / 2 + 0.12 + i * (w - 0.24) / (n - 1), R = 0.06, tilt = jitter(p, 0.1);
    b.box(iron, [x - 0.045, y - 0.07, z], [x + 0.045, y + 0.07, z + 0.009], { bevel: 0.003 }); for (const s of both) outward(b, [x, y + s * 0.052, z + 0.009], () => b.cylinder(iron, [0, 0, 0], [0, 0.005, 0], 0.011, { segments: 8, bevel: 0.002 }));
    b.tube(iron, [[x, y + 0.026, z + 0.006], [x, y + 0.024, z + 0.028], [x, y + 0.012, z + 0.04], [x, y - 0.004, z + 0.04], [x, y - 0.016, z + 0.028], [x, y - 0.018, z + 0.006]], 0.0055, { segments: 7 });
    b.tube(worn, many(24, (k): Vec3 => { const a = k / 24 * TAU; return [x + Math.sin(a) * R + (1 - Math.cos(a)) * R * tilt, y - R - 0.002 + Math.cos(a) * R, z + 0.03 - (1 - Math.cos(a)) * 0.007]; }), 0.0075, { segments: 7, closed: true });
    if (names[i]) letters(p, paper('#d7d0c0'), names[i]!, [x, y + 0.145, z + 0.0015], 0.066, { thick: 0.09 });
    if (i + 1 === lamp) {
      // A cloth cable comes up from the floor, runs through the ring and lets a small enamelled shade hang where one reads.
      const flex: Vec3[] = [[x - 0.05, 0.01, z + 0.012], [x - 0.045, y * 0.5, z + 0.012], [x - 0.02, y - 0.2, z + 0.02], [x - 0.004, y - 2 * R + 0.012, z + 0.03], [x + 0.03, y - 2 * R + 0.02, z + 0.06], [x + 0.055, y - 2 * R - 0.02, z + 0.13], [x + 0.058, y - 0.3, z + 0.14]];
      cord(p, flex, 0.0035, cloth('#8c2f2a')); const at: Vec3 = [x + 0.058, y - 0.44, z + 0.14], skin = p.paint(enamel('#2f4d42')), pale = p.paint(enamel('#f2eee2'));
      b.lathe(skin, at, [[0.1, 0], [0.103, 0.004], [0.098, 0.012], [0.045, 0.075], [0.026, 0.09], [0.022, 0.135], [0.0, 0.14]], b.segments(28, 18), 34); b.lathe(pale, at, [[0.042, 0.072], [0.096, 0.009], [0.1, 0]], b.segments(26, 16), 34);
      bulb(p, [at[0], at[1] + 0.07, at[2]], { down: true, r: 0.022 }); p.lamp([at[0], at[1] + 0.012, at[2]], num(p.item.lumens, 320), 'dome');
    }
    if (i + 1 === scarf) {
      const wool = p.paint(cloth(str(p.item.wool, '#b5483a'), 'wool')), fold = (s: number) => (u: number, v: number): Vec3 => { const k = 1 - v; return [x + s * (0.012 + 0.034 * k) + (u - 0.5) * (0.05 + 0.075 * k), y - 2 * R + 0.01 - k * (s > 0 ? 0.5 : 0.62), z + 0.034 + Math.sin(u * TAU * 1.4 + s) * 0.009 * (0.4 + k) + (s > 0 ? 0.012 : 0)]; };
      for (const s of both) spreadOut(b, wool, 10, 8, fold(s)); b.ellipsoid(wool, [x, y - 2 * R, z + 0.038], [0.032, 0.026, 0.024], { segments: 14 });
    }
  });
}

/** Ear tags of cows on nails down the frame of a door, each with its number and a word in felt pen. `tags` from top to bottom. */
function earTags(p: Piece): void {
  const { b, w, h, d } = p, tags = texts(p.item.tags, ['17 sings', '302 hums', '63 looks out', '140 waits', '214 kicks left', '9 opens gates', '88 leans', '121 nudges', '55 naps', '46 licks', '190 comes late', '71 knows me']), each = h / tags.length, z = -d / 2, r = Math.min(0.0045, w * 0.06), tall = Math.min(each * 0.88, w * 1.25), wide = tall * 0.84;
  tags.forEach((said, i) => b.place([jitter(p, w * 0.06), h - (i + 0.5) * each, z], 0, () => {
    const color = varied(p, '#efb82a', 0.05), [number = '', ...word] = said.split(' '), t = 0.0022, skin = p.paint({ finish: 'plastic', color });
    b.box(skin, [-wide / 2, -tall / 2, 0.003], [wide / 2, tall * 0.27, 0.003 + t], { bevel: 0.0008 }); b.box(skin, [-wide * 0.24, tall * 0.26, 0.003], [wide * 0.24, tall / 2, 0.003 + t], { bevel: 0.0008 });
    front(b, words(p, 'ink+airy', `${number}\n${word.join(' ')}`, [color, '#22201c'], wide / (tall * 0.74), { finish: 'plastic' }), [0, -tall * 0.115, 0.003 + t + 0.0003], wide * 0.94, tall * 0.7);
    outward(b, [0, tall * 0.39, 0.003 + t], () => b.lathe(p.paint(STEEL), [0, 0, 0], [[r, 0], [r, 0.003], [0, 0.0042]], 8));
  }, { roll: jitter(p, 5) }));
}

/** A long painted board over the way into a yard, on two tarred posts. `text` is read from both sides; `ghost` is the word that shows through the paint of the last one. */
function yardSign(p: Piece): void {
  const { b, w, h } = p, tar = p.paint(paint(str(p.item.wood, TAR))), ground = str(p.item.color, '#274234'), ink = str(p.item.ink, '#ece2c4'), said = str(p.item.text, 'ADLER & DAUGHTER'), ghost = str(p.item.ghost, ''), t = 0.085, span = w / 2 - 2 * t - 0.06, tall = num(p.item.board, 0.62), top = h - 0.2, size = Math.min(tall * 0.56, 2 * span * 0.94 / (said.length * 0.8)), iron = p.paint(IRON);
  for (const s of both) {
    b.box(tar, [s * (w / 2 - t) - t, 0, -t], [s * (w / 2 - t) + t, h, t], { bevel: 0.012, upright: true }); b.box(iron, [s * (w / 2 - t) - t - 0.006, 0, -t - 0.006], [s * (w / 2 - t) + t + 0.006, 0.42, t + 0.006], { bevel: 0.003 });
    bar(b, tar, [s * (w / 2 - 2 * t), top - tall - 0.47, 0], [s * (w / 2 - 2 * t - 0.42), top - tall - 0.05, 0], 0.08, 0.08);
    const q = s * (span - 0.3); b.tube(iron, [[q, h - 0.16, 0], [q, top - 0.02, 0]], 0.012, { segments: 7 });
  }
  b.box(tar, [-w / 2 - 0.02, h - 0.16, -0.07], [w / 2 + 0.02, h, 0.07], { bevel: 0.01 });
  b.box(p.paint(paint(ground)), [-span, top - tall - 0.04, -0.022], [span, top - 0.04, 0.022], { bevel: 0.004 }); const line = p.paint(paint(blend(ground, ink, 0.7)));
  for (const turn of [0, 180]) b.place([0, top - 0.04 - tall / 2, 0], turn, () => {
    const z = 0.0225; for (const s of both) { b.box(line, [-span + 0.05, s * (tall / 2 - 0.055) - 0.006, z - 0.001], [span - 0.05, s * (tall / 2 - 0.055) + 0.006, z + 0.0004], LOOSE); b.box(line, [s * (span - 0.056) - 0.006, -tall / 2 + 0.055, z - 0.001], [s * (span - 0.056) + 0.006, tall / 2 - 0.055, z + 0.0004], LOOSE); }
    if (ghost) letters(p, paint(blend(ground, '#9aa39a', 0.3)), ghost, [span * 0.4, -0.012, z], size * 1.08, { thick: 0.19 });
    letters(p, paint(ink), said, [0, 0, z + 0.0008], size, { thick: 0.17 });
  });
}

/** A quilted removal blanket on brass rings, in place of a door. It hangs a hand too short. `drawn` 0 to 1 is how much of the way it covers; `y` its lower edge over the floor. */
function blanketDoor(p: Piece): void {
  const { b, w, h, d } = p, y0 = num(p.item.y, 0) || p.ceiling - h, gray = str(p.item.color, '#8d908f'), stitch = p.paint(cloth(str(p.item.stitch, '#e0a92c'))), felt = p.paint(cloth(gray, 'wool')), wide = w * (0.26 + 0.7 * Math.max(0, Math.min(1, num(p.item.drawn, 0.45)))), folds = 7 - 3 * wide / w, deep = Math.min(d / 2 - 0.004, 0.012 + 0.05 * (1 - wide / w), 0.26 * wide / folds), rail = h - 0.03, top = rail - 0.055;
  const at = (u: number, v: number): Vec3 => [-w / 2 + 0.01 + u * wide * (1 + 0.03 * (1 - v)), 0.004 + v * (top - 0.004) - 0.012 * Math.abs(Math.sin(u * Math.PI * 6)) * Math.pow(v, 6), Math.sin(u * folds * TAU + 0.4) * deep * (0.72 + 0.28 * (1 - v))];
  b.place([0, y0, 0], 0, () => {
    b.cylinder(p.paint(BRASS), [-w / 2, rail, 0], [w / 2, rail, 0], 0.009, { segments: 10 }); for (const s of both) sideways(b, [s * (w / 2 - 0.004), rail, 0], () => b.cylinder(p.paint(BRASS), [0, -0.004, 0], [0, 0.004, 0], 0.024, { segments: 14 }));
    spreadOut(b, felt, Math.round(folds * 9), 8, at, { shade: (u) => 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(u * folds * TAU + 0.4)) });
    // Wavy seams, and the tape around its edge.
    const n = b.segments(Math.round(folds * 9), Math.round(folds * 6)); for (const lift of both) for (let i = 1; i < 8; i++) b.tube(stitch, many(n + 1, (k): Vec3 => { const u = k / n, v = i / 8 + 0.01 * Math.sin(u * TAU * 3 + i), q = at(u, v); return [q[0], q[1], q[2] + lift * 0.0022]; }), 0.0016, { segments: 4, caps: false });
    for (const v of [0.001, 0.999]) b.tube(stitch, many(n + 1, (k) => at(k / n, v)), 0.005, { segments: 6 }); for (const u of [0.002, 0.998]) b.tube(stitch, many(13, (k) => at(u, k / 12)), 0.005, { segments: 6 });
    many(7, (i) => { const q = at(i / 6, 1); hoop(b, p.paint(BRASS), [q[0], rail - 0.014, 0], 0.024, 0.0024, 0, 18); rod(b, p.paint(BRASS), [q[0], rail - 0.036, 0], [q[0], q[1] - 0.006, q[2]], 0.002, 5); });
  });
}

/** An iron beam under a roof with a hand chain hoist on it that lifted pianos; what its hook holds now is a lamp of `n` dented milk pails. The beam runs along its depth, `y` is the height of the pails over the floor. */
function chainHoist(p: Piece): void {
  const { b, w, h, d } = p, y0 = num(p.item.y, 0) || p.ceiling - h, n = Math.max(1, Math.round(num(p.item.n, 3))), iron = p.paint({ finish: 'blackMetal', color: '#35332f' }), cast = p.paint({ finish: 'gloss', color: str(p.item.color, '#46524a') }), r = Math.min(0.15, w * 0.24), top = h - 0.16;
  b.place([0, y0, 0], 0, () => {
    // The beam, its trolley on four wheels and the block in its cast case.
    b.box(iron, [-0.006, top + 0.01, -d / 2], [0.006, h - 0.01, d / 2], { bevel: 0 }); for (const y of [top, h - 0.012]) b.box(iron, [-0.05, y, -d / 2], [0.05, y + 0.012, d / 2], { bevel: 0.002 });
    for (const s of both) { for (const e of both) sideways(b, [s * 0.03, top + 0.03, e * 0.06], () => b.cylinder(p.paint(STEEL), [0, -0.01, 0], [0, 0.01, 0], 0.02, { segments: 14 })); b.box(cast, [s * 0.062 - 0.005, top - 0.14, -0.09], [s * 0.062 + 0.005, top + 0.055, 0.09], { bevel: 0.003 }); }
    const gear = top - 0.17; sideways(b, [0, gear, 0], () => b.lathe(cast, [0, 0, 0], [[0, -0.09], [0.07, -0.09], [0.1, -0.07], [0.105, -0.03], [0.105, 0.03], [0.1, 0.07], [0.07, 0.09], [0, 0.09]], b.segments(28, 18))); for (const s of both) sideways(b, [s * 0.1, gear, 0], () => hoop(b, iron, [0, 0, 0], 0.09, 0.009, 1, 24)); for (const s of both) for (const a of [0, 1, 2]) { const c = Math.cos(a / 3 * TAU) * 0.088, e = Math.sin(a / 3 * TAU) * 0.088; rod(b, iron, [s * 0.1, gear, 0], [s * 0.1, gear + c, e], 0.006); }
    // Its load chain, the endless one for the hands, and the hook.
    const bow = 0.5, link = b.quality < 0.7 ? 0.09 : 0.055, black = { finish: 'blackMetal', color: '#262422' } as const, low = Math.max(0.1, gear - 1.5); chain(p, [[0, gear - 0.1, 0], [0, bow + 0.13, 0]], link, black);
    for (const e of both) chain(p, [[0.1, gear, e * 0.088], [0.105, low, e * 0.05]], link * 0.7, black); chain(p, [[0.105, low, -0.05], [0.105, low - 0.07, 0], [0.105, low, 0.05]], link * 0.7, black);
    b.cylinder(cast, [0, bow + 0.14, 0], [0, bow + 0.085, 0], 0.022, { segments: 14, top: 0.03 }); b.tube(iron, [[0, bow + 0.09, 0], [0, bow + 0.055, 0], [0.028, bow + 0.03, 0], [0.026, bow - 0.004, 0], [0, bow - 0.018, 0], [-0.028, bow - 0.004, 0], [-0.034, bow + 0.022, 0]], 0.0105, { segments: 9, smooth: 3 });
    // A ring of iron on three chains, and the pails around it.
    const R = n === 1 ? 0 : w / 2 - r, hoopAt = 0.33, ear = (i: number): Vec3 => [Math.sin(i / 3 * TAU) * R * 0.98, hoopAt, Math.cos(i / 3 * TAU) * R * 0.98]; if (R) { hoop(b, iron, [0, hoopAt, 0], R, 0.008, 1, b.segments(36, 20)); for (let i = 0; i < 3; i++) chain(p, [[0, bow - 0.012, 0], ear(i + 0.5)], link * 0.6, black); }
    many(n, (i) => {
      const a = i / n * TAU + 0.35, c: Vec3 = [Math.sin(a) * R, 0, Math.cos(a) * R], tin = p.paint({ finish: 'brushedSteel', color: varied(p, '#a9aca6', 0.08) }), high = 0.27, k = b.segments(30, 18), dent = 1 - 0.02 * p.random();
      b.lathe(tin, c, [[r, 0], [r + 0.004, 0.004], [r, 0.01], [r * 0.93 * dent, 0.09], [r * 0.95, 0.096], [r * 0.92, 0.102], [r * 0.74, high - 0.008], [r * 0.73, high], [0, high]], k, 30); b.lathe(p.paint(enamel('#f3efe3')), c, [[0, high - 0.006], [r * 0.7, high - 0.006], [r * 0.97, 0.01], [r, 0]], k, 34);
      for (const s of both) b.box(iron, [c[0] + s * r * 0.96 - 0.004, 0.02, c[2] - 0.014], [c[0] + s * r * 0.96 + 0.008, 0.06, c[2] + 0.014], LOOSE); rod(b, iron, [c[0], high - 0.002, c[2]], [c[0], hoopAt, c[2]], 0.006);
      bulb(p, [c[0], high - 0.08, c[2]], { down: true, r: 0.034 }); p.lamp([c[0], 0.05, c[2]], num(p.item.lumens, 520), 'dome');
    });
  });
}

/** An arch in an old wall that somebody bricked up: a ring of bricks on edge, younger bricks within it that keep a finger behind, the stone the gates struck against and the iron pins they hung on. `text` is the year on its stone. The wall is behind it. */
function blindArch(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, ring = 0.22, R = w / 2 - ring, spring = Math.max(0.2, h - w / 2), n = Math.max(12, Math.round(Math.PI * (R + ring) / 0.078)), old = str(p.item.color, '#6b3829'), young = str(p.item.fill, '#8a5a45'), iron = p.paint(IRON), arc = (r: number, a: number, zz: number): Vec3 => [-Math.cos(a) * r, spring + Math.sin(a) * r, zz];
  const face: Vec3[] = [[-R, 0, z + 0.006], [R, 0, z + 0.006], ...many(21, (i) => arc(R, Math.PI - i / 20 * Math.PI, z + 0.006))]; b.polygon(p.paint({ finish: 'handBrick', color: young }), face, { bake: false });
  // Voussoirs, one by one, and the jambs below them in long and short.
  many(n, (i) => { const a0 = i / n * Math.PI + 0.0035, a1 = (i + 1) / n * Math.PI - 0.0035, f = d - 0.004, clay = p.paint({ finish: 'terracotta', color: varied(p, old, 0.09) }), q = [arc(R, a0, 0), arc(R + ring, a0, 0), arc(R + ring, a1, 0), arc(R, a1, 0)] as const, on = (v: Vec3, zz: number): Vec3 => [v[0], v[1], zz]; b.polygon(clay, [...q].reverse().map((v) => on(v, z + f)), { bake: false }); q.forEach((v, k) => { const o = q[(k + 1) % 4]!; b.polygon(clay, [on(v, z), on(v, z + f), on(o, z + f), on(o, z)], { bake: false }); }); });
  const course = 0.225, rows = Math.max(1, Math.round(spring / course)); for (const s of both) many(rows, (i) => { const long = i % 2 ? ring : ring * 0.55, e = s * R; b.box(p.paint({ finish: 'terracotta', color: varied(p, old, 0.09) }), [Math.min(e, e + s * long), i * spring / rows + 0.004, z], [Math.max(e, e + s * long), (i + 1) * spring / rows - 0.004, z + d - 0.004], { ...LOOSE, bevel: 0.003 }); });
  // Pins of the gates, still in the jambs, and the stone they struck against with its year.
  for (const s of both) for (const y of [0.42, spring - 0.12]) { const x = s * (R + 0.05); b.box(iron, [x - 0.02, y - 0.03, z + d - 0.006], [x + 0.02, y + 0.03, z + d + 0.004], LOOSE); b.cylinder(iron, [x, y - 0.02, z + d + 0.018], [x, y + 0.055, z + d + 0.018], 0.011, { segments: 9 }); }
  const year = str(p.item.text, ''); if (year) { const y = h - ring / 2; b.box(p.paint({ finish: 'plaster', color: '#b9ae97' }), [-0.15, y - 0.13, z], [0.15, y + 0.13, z + d + 0.006], { bevel: 0.006 }); letters(p, paint('#4a4238'), year, [0, y, z + d + 0.0065], 0.085, { thick: 0.13 }); }
}

/** A table made from the tailboard of a van: planks of oak with ribs against slipping, the old paint still in the grooves, on two trestles bolted together from the same boards. */
function rampTable(p: Piece): void {
  const { b, w, h, d } = p, oak = str(p.item.color, '#a2794c'), red = p.paint(paint(str(p.item.paint, '#8f2f26'))), iron = p.paint(IRON), t = 0.048, planks = 5, each = d / planks, top = h - 0.012, ribs = Math.max(3, Math.round(w / 0.3));
  many(planks, (i) => { const z = -d / 2 + i * each, g = 0.004; b.box(p.paint(wood(varied(p, oak, 0.08))), [-w / 2, top - t, z + (i ? g : 0)], [w / 2, top, z + each - (i < planks - 1 ? g : 0)], { bevel: 0.004 }); if (i) b.box(red, [-w / 2 + 0.002, top - t + 0.004, z - g], [w / 2 - 0.002, top - 0.006, z + g], LOOSE); });
  // Ribs across it, worn low where the plates stand, with a line of paint on either side of each.
  many(ribs, (i) => { const x = -w / 2 + (i + 0.5) * w / ribs; for (const s of both) b.box(red, [x + s * 0.024 - 0.005, top - 0.002, -d / 2 + 0.02], [x + s * 0.024 + 0.005, top + 0.0012, d / 2 - 0.02], LOOSE); b.box(p.paint(wood(blend(varied(p, oak, 0.06), '#e2c08c', 0.18))), [x - 0.019, top - 0.002, -d / 2 + 0.012], [x + 0.019, h - 0.003 * p.random(), d / 2 - 0.012], { ...LOOSE, bevel: 0.004 }); });
  for (const s of both) { b.box(iron, [s > 0 ? w / 2 - 0.004 : -w / 2 - 0.004, top - t, -d / 2], [s > 0 ? w / 2 + 0.004 : -w / 2 + 0.004, top - 0.004, d / 2], { bevel: 0.001 }); for (const e of both) outward(b, [s * (w / 2 - 0.28), top - t / 2, e > 0 ? d / 2 : -d / 2 - 0.006], () => b.cylinder(iron, [0, 0, 0], [0, 0.006, 0], 0.016, { segments: 8, bevel: 0.002 })); }
  // The eyes that hooked it to the van.
  for (const e of [-0.36, 0.36]) hoop(b, iron, [w / 2 + 0.022, top - t / 2, e * d], 0.018, 0.006, 2, 14);
  const beam = p.paint(wood(blend(oak, '#3a2415', 0.25))), at = w / 2 - Math.min(0.72, w * 0.2), under = top - t;
  for (const s of both) { const x = s * at; b.box(beam, [x - 0.045, under - 0.08, -d / 2 + 0.08], [x + 0.045, under, d / 2 - 0.08], { bevel: 0.005 }); b.box(beam, [x - 0.045, 0, -d / 2 + 0.05], [x + 0.045, 0.075, d / 2 - 0.05], { bevel: 0.006 }); for (const e of both) leg(b, beam, [x, under - 0.07, e * (d / 2 - 0.2)], [x, 0.07, e * (d / 2 - 0.15)], 0.085, 0.06); }
  // A rail from leg to leg in each trestle, and the long one between them, which goes through and is held by a bolt.
  for (const s of both) b.box(beam, [s * at - 0.028, 0.19, -d / 2 + 0.14], [s * at + 0.028, 0.31, d / 2 - 0.14], { bevel: 0.005 });
  b.box(beam, [-at - 0.012, 0.205, -0.024], [at + 0.012, 0.295, 0.024], { bevel: 0.004 }); for (const s of both) screw(p, [s * (at + 0.029), 0.25, 0], 0.01, IRON);
}

/** Boxes of one removal firm, all of a size, `columns` beside each other and `rows` high: brown card, the stripe of the firm round each, tape over the flaps, and on their fronts what somebody wrote with a thick pen. `text` is one line for all or a list for each from the lower left. */
function firmBoxes(p: Piece): void {
  const { b, w, h, d } = p, columns = Math.max(1, Math.round(num(p.item.columns, 3))), rows = Math.max(1, Math.round(num(p.item.rows, 3))), said = texts(p.item.text, ['Kitchen', 'Books', 'Hall', 'Bath', 'Misc', 'Loft']), band = str(p.item.color, '#e9a51f'), bw = w / columns, bh = h / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) b.place([-w / 2 + (i + 0.5) * bw, j * bh, jitter(p, 0.008)], jitter(p, 1.1), () => {
    const brown = varied(p, '#b48a5c', 0.06), x = bw / 2 - 0.006, z = d / 2 - 0.01, card = p.paint({ finish: 'paper', color: brown }), stripe = p.paint({ finish: 'paper', color: band }), y0 = bh * 0.68, y1 = bh * 0.84, tape = p.paint({ finish: 'plastic', color: blend(brown, '#7a5630', 0.35) });
    b.box(card, [-x, 0.001, -z], [x, bh - 0.003, z], { bevel: 0.006 }); b.box(stripe, [-x - 0.0008, y0, -z - 0.0008], [x + 0.0008, y1, z + 0.0008], LOOSE); b.box(tape, [-x - 0.0014, bh - 0.05, -0.028], [x + 0.0014, bh - 0.0022, 0.028], LOOSE);
    const line = said[(j * columns + i) % said.length] ?? ''; if (line) letters(p, { finish: 'paper', color: '#26221d' }, line, [jitter(p, bw * 0.06), bh * 0.36 + jitter(p, 0.01), z + 0.0012], Math.min(bh * 0.24, bw * 1.15 / Math.max(3, line.length)), { thick: 0.12 });
  });
}

/** Somebody's furniture as a removal firm keeps it: packed in quilted gray blankets with yellow webbing round them and a label on a string, its feet showing. `look` is what one guesses under them, `text` what the label says. */
function wrapped(p: Piece): void {
  const { b, w, h, d } = p, look = oneOf(p, 'look', ['wardrobe', 'chair', 'clock', 'table', 'mirror', 'blankets']), felt = p.paint(cloth(varied(p, str(p.item.color, '#8d908f'), 0.07), 'wool')), web = p.paint(cloth('#dfa52a', 'canvas')), foot = p.paint(wood(varied(p, '#5f412a', 0.15), 'walnut')), lift = look === 'mirror' ? 0.03 : look === 'table' ? 0.34 : 0.09;
  /** A block in its blanket, and webbing round it at some heights. */
  const pack = (min: Vec3, max: Vec3, at: readonly number[] = []): void => {
    cushion(b, felt, min, max, { radius: 0.045, corner: 0.05, crown: 0.012, whole: true });
    for (const t of at) { const y = min[1] + (max[1] - min[1]) * t, e = 0.0035; b.box(web, [min[0] - e, y - 0.022, min[2] - e], [max[0] + e, y + 0.022, max[2] + e], { ...LOOSE, bevel: 0.03, upright: true }); }
    // The blanket's edges overlap down the front, and each has its tape.
    const x = min[0] + (max[0] - min[0]) * between(p, 0.58, 0.7), z = max[2] + 0.002; b.tube(web, [[x, min[1] + 0.05, z], [x + jitter(p, 0.02), (min[1] + max[1]) / 2, z + 0.004], [x + jitter(p, 0.012), max[1] - 0.05, z]], 0.004, { segments: 5, smooth: 3 });
  };
  const x = w / 2 - 0.012, z = d / 2 - 0.012;
  if (look === 'blankets') {
    // What is left when the furniture is gone: blankets folded in four, their round folds to the front, on two battens.
    const n = Math.max(2, Math.round((h - 0.05) / 0.062)), each = (h - 0.05) / n; for (const s of both) b.box(foot, [-x, 0, s * z * 0.6 - 0.035], [x, 0.05, s * z * 0.6 + 0.035], { bevel: 0.004 });
    many(n, (i) => { const y = 0.05 + i * each, a = between(p, 0, 0.022), skin = p.paint(cloth(varied(p, i % 5 === 3 ? '#4f5f6a' : str(p.item.color, '#8d908f'), 0.09), 'wool')); b.place([jitter(p, 0.012), y, 0], jitter(p, 1.4), () => { for (const k of [0, 1]) cushion(b, skin, [-x + a, k * each / 2, -z + 0.012], [x - a, (k + 1) * each / 2 + 0.001, z - a * 0.7 - k * 0.006], { radius: Math.min(0.014, each * 0.24), corner: 0.02, crown: 0.003, whole: true }); b.box(web, [-x + a + 0.03, each / 2 - 0.0016, z - a * 0.7 - 0.012], [x - a - 0.03, each / 2 + 0.0016, z - a * 0.7 + 0.001], LOOSE); }); });
    return;
  }
  if (look === 'chair') { pack([-x, lift, -z], [x, h * 0.5, z], [0.6]); pack([-x, h * 0.4, -z], [x, h, -z + d * 0.32], [0.62]); for (const s of both) pack([s > 0 ? x - w * 0.2 : -x, h * 0.42, -z + 0.03], [s > 0 ? x : -x + w * 0.2, h * 0.68, z - 0.02]); }
  else if (look === 'clock') { pack([-x, lift, -z], [x, h * 0.3, z], [0.5]); pack([-x * 0.72, h * 0.27, -z], [x * 0.72, h * 0.76, z - 0.03], [0.5]); pack([-x, h * 0.73, -z], [x, h, z], [0.4]); }
  else if (look === 'table') { pack([-x, lift, -z], [x, h, z], [0.5]); }
  else pack([-x, lift, -z], [x, h, z], look === 'mirror' ? [0.24, 0.76] : [0.2, 0.52, 0.84]);
  if (look !== 'mirror') for (const s of both) for (const e of both) b.lathe(foot, [s * (x - 0.07), 0, e * (z - 0.06)], [[0.016, 0], [0.024, lift * 0.3], [0.028, lift * 0.8], [0.03, lift + 0.03]], 12);
  const said = str(p.item.text, ''), y = h * (look === 'chair' ? 0.8 : look === 'clock' ? 0.6 : look === 'table' ? 0.72 : 0.66), face = look === 'chair' ? -z + d * 0.32 : look === 'clock' ? z - 0.03 : z;
  if (said) b.place([-x * 0.3, y, face + 0.007], jitter(p, 3), () => { cord(p, [[0, 0.075, -0.003], [0.004, 0.05, 0.002], [0, 0.034, 0.001]], 0.0014, cloth('#e8e0cc'), 1); b.box(p.paint(paper('#d8bd8a')), [-0.062, -0.034, 0], [0.062, 0.034, 0.001], LOOSE); front(b, words(p, 'ink+airy', said, ['#d8bd8a', '#26221d'], 1.82), [0, -0.001, 0.0014], 0.118, 0.065); });
}

/** Boards that lean against the wall they are meant for: skirting, primed on one side, a pencil number on each. `n`, `color` of the primer. */
function leaningBoards(p: Piece): void {
  const { b, w, h, d } = p, n = Math.max(2, Math.round(num(p.item.n, w / 0.13))), face = p.paint(paint(str(p.item.color, '#e8e3d6'))), pitch = w / n;
  many(n, (i) => { const tall = h * between(p, 0.8, 1), wide = Math.min(0.125, pitch * 0.96), out = d - 0.03 - between(p, 0, d * 0.22), lean = Math.atan2(out, tall) * 180 / Math.PI, back = i % 4 === 1, x = -w / 2 + (i + 0.5) * pitch; b.place([x, 0.004, -d / 2 + out + 0.018], jitter(p, 2), () => { b.box(back ? p.paint(wood(varied(p, '#c79f68', 0.08), 'pine')) : face, [-wide / 2, 0, -0.009], [wide / 2, tall / Math.cos(lean * Math.PI / 180) - 0.02, 0.009], { bevel: 0.004, upright: true }); if (!back) b.box(p.paint(wood('#c79f68', 'pine')), [-wide / 2 + 0.001, -0.0004, -0.008], [wide / 2 - 0.001, 0.003, 0.008], LOOSE); }, { pitch: -lean, roll: jitter(p, 1.2) }); });
}

/** A sack truck of steel tube with two fat wheels, leaning as somebody left it. `with` nothing, or the boxes of the firm. */
function sackTruck(p: Piece): void {
  const { b, w, h, d } = p, load = oneOf(p, 'with', ['nothing', 'boxes']) === 'boxes', tube = dyed(p, 'gloss', str(p.item.color, '#d99a1c')), x = w / 2 - 0.09, back = d * 0.5 - 0.13, lean = load ? 0.04 : 0.16, at = (y: number): number => 0.02 - lean * y, r = 0.115;
  for (const s of both) { b.tube(tube, [[s * x, 0.05, at(0)], [s * x, h * 0.86, at(h * 0.86)], [s * x, h * 0.97, at(h) - 0.05], [s * x * 0.92, h - 0.012, at(h) - 0.12]], 0.013, { segments: 9, smooth: 1 }); b.tube(p.paint({ finish: 'rubber', color: '#232323' }), [[s * x * 0.94, h - 0.022, at(h) - 0.07], [s * x * 0.915, h - 0.013, at(h) - 0.13]], 0.018, { segments: 9 }); barrowWheel(p, [s * (w / 2 - 0.035), r, at(0) - 0.09], r, 0.062, '#c9c4b4', '#2a2a29'); b.tube(tube, [[s * x, 0.36, at(0.36)], [s * x, r, at(0) - 0.09]], 0.009, { segments: 7 }); }
  for (const k of [0.16, 0.38, 0.6, 0.8]) b.tube(tube, [[-x, h * k, at(h * k)], [0, h * k, at(h * k) - 0.02], [x, h * k, at(h * k)]], 0.009, { segments: 7, smooth: 2 });
  b.cylinder(p.paint(STEEL), [-w / 2 + 0.03, r, at(0) - 0.09], [w / 2 - 0.03, r, at(0) - 0.09], 0.009, { segments: 8 }); b.box(p.paint(STEEL), [-x, 0.012, at(0)], [x, 0.02, back + 0.1], { bevel: 0.002 }); b.box(p.paint(STEEL), [-x, 0.012, at(0) - 0.004], [x, 0.14, at(0) + 0.004], { bevel: 0.002 });
  if (load) for (const i of [0, 1, 2]) { const tall = 0.3, deep = Math.min(0.36, back + 0.06); b.place([jitter(p, 0.01), 0.022 + i * tall, at(0.2) + 0.03 + deep / 2], jitter(p, 1.6), () => { b.box(p.paint({ finish: 'paper', color: varied(p, '#b48a5c', 0.06) }), [-w * 0.42, 0, -deep / 2], [w * 0.42, tall - 0.003, deep / 2], { bevel: 0.006 }); b.box(p.paint({ finish: 'paper', color: '#e9a51f' }), [-w * 0.42 - 0.001, tall * 0.66, -deep / 2 - 0.001], [w * 0.42 + 0.001, tall * 0.82, deep / 2 + 0.001], LOOSE); }); }
}

/** A receipt somebody framed instead of a photograph: pale carbon paper, printed lines, ballpoint on them, in a narrow frame that will not hang straight. `text` is what is written on it, `tilt` in degrees, `color` of the paper. */
function framedReceipt(p: Piece): void {
  const { b, w, h, d, item } = p, z = -d / 2, rim = 0.02, iw = w - rim * 2, ih = h - rim * 2, sheet = str(item.color, '#bcd3e2'), ink = str(item.ink, '#2b3f86'), said = texts(item.text, ['1 man', '1 chair', '1 crate of cable', 'in good order']);
  b.place([0, h / 2, 0], 0, () => {
    b.box(p.paint(paper('#e9e4d6')), [-iw / 2 - 0.004, -ih / 2 - 0.004, z], [iw / 2 + 0.004, ih / 2 + 0.004, z + 0.006], { bevel: 0 }); frame(p, wood(str(item.frame, '#5a4330'), 'walnut'), [0, 0, z], iw, ih, { wide: rim, deep: Math.min(0.018, d) });
    // Two prints edge to edge, so that no patch of another shade shows round the words.
    const pw = iw * 0.86, ph = ih * 0.88, at = z + 0.0066, top = ph * 0.2; front(b, words(p, 'type+airy', str(item.head, 'RECEIVED'), [sheet, blend(ink, '#1b1b22', 0.4)], pw / top), [0, ph / 2 - top / 2, at], pw, top);
    front(b, words(p, 'ink+left+ruled+airy', [...said, str(item.sign, 'R. Adler')].join('\n'), [sheet, ink], pw / (ph - top)), [0, -top / 2, at], pw, ph - top); b.box(p.paint(paper(blend(sheet, ink, 0.5))), [-pw / 2, ph / 2 - top - 0.0008, at], [pw / 2, ph / 2 - top + 0.0008, at + 0.0004], LOOSE);
  }, { roll: num(item.tilt, 2.2) });
}

/** Small prints of empty rooms, pinned in rows: a wall, a floor, the light of a window that is out of the picture or in it, pale squares where pictures hung, a door left open, never a person. `columns`, `rows`. */
function emptyRooms(p: Piece): void {
  const { b, w, h, d, item } = p, z = -d / 2, cols = Math.max(1, Math.round(num(item.columns, w / 0.17))), rows = Math.max(1, Math.round(num(item.rows, h / 0.15))), cw = w / cols, ch = h / rows, pw = cw * 0.8, ph = Math.min(ch * 0.8, pw * 0.76), WALLS = ['#d9cdb4', '#b9c4bd', '#c9b59b', '#d8d3c8', '#a9b5bf', '#cdb0a2', '#bfc09f', '#e0d8c5'], FLOORS = ['#8a6644', '#6b5140', '#9a7a55', '#7b7770', '#5f4a3a'], pin = [p.paint(enamel('#c4392f')), p.paint(enamel('#e6e0d0')), p.paint(enamel('#2f3b4d'))];
  many(rows, (r) => many(cols, (c) => {
    const white = p.paint(paper(varied(p, '#f1eee6', 0.03))), wall = oneIn(p, WALLS), floor = oneIn(p, FLOORS), way = Math.floor(p.random() * 5), x = -w / 2 + (c + 0.5) * cw + jitter(p, 0.004), y = h - (r + 0.5) * ch + jitter(p, 0.004), iw = pw - 0.008, ih = ph - 0.008, x0 = -iw / 2, y0 = -ih / 2, sky = y0 + ih * between(p, 0.26, 0.4), t = 0.0007;
    b.place([x, y, z], 0, () => {
      b.box(white, [-pw / 2, -ph / 2, 0.0002], [pw / 2, ph / 2, 0.0012], LOOSE); b.place([0, 0, 0.0012], 0, () => {
        const flat = (color: string, points: readonly (readonly [number, number])[], up: number): void => { b.polygon(p.paint({ finish: 'gloss', color }), points.map(([u, v]): Vec3 => [x0 + u * iw, y0 + v * ih, up * t]), { bake: false }); }, k = (sky - y0) / ih, bright = blend(wall, '#fff6df', 0.55), dark = blend(wall, '#2a2722', 0.3);
        flat(wall, [[0, k], [1, k], [1, 1], [0, 1]], 0.2); flat(floor, [[0, 0], [1, 0], [1, k], [0, k]], 0.2); flat(blend(wall, '#f4efe2', 0.5), [[0, k], [1, k], [1, k + 0.045], [0, k + 0.045]], 0.6);
        // The side wall that one stands beside, in its own shade.
        const left = way % 2 === 0, e = between(p, 0.16, 0.3), side = left ? [[0, k * 0.2], [e, k], [e, 1], [0, 1]] as const : [[1 - e, k], [1, k * 0.2], [1, 1], [1 - e, 1]] as const; flat(dark, side, 0.5);
        const a = left ? e + 0.1 : 0.12, span = 1 - e - 0.24;
        if (way === 0 || way === 3) { flat('#f3f1e4', [[a + span * 0.3, k + 0.2], [a + span * 0.72, k + 0.2], [a + span * 0.72, 0.88], [a + span * 0.3, 0.88]], 0.9); flat(blend(wall, '#5a5046', 0.4), [[a + span * 0.5, k + 0.2], [a + span * 0.52, k + 0.2], [a + span * 0.52, 0.88], [a + span * 0.5, 0.88]], 1.2); flat(blend(floor, '#ffe9bf', 0.5), [[a + span * 0.2, 0.06], [a + span * 0.74, 0.06], [a + span * 0.7, k * 0.72], [a + span * 0.32, k * 0.72]], 0.9); }
        else if (way === 1) { flat(bright, [[a + span * 0.12, 0.52], [a + span * 0.42, 0.52], [a + span * 0.42, 0.84], [a + span * 0.12, 0.84]], 0.9); flat(bright, [[a + span * 0.56, 0.6], [a + span * 0.8, 0.6], [a + span * 0.8, 0.84], [a + span * 0.56, 0.84]], 0.9); }
        else if (way === 2) { flat(blend(wall, '#2a2722', 0.62), [[a + span * 0.4, k], [a + span * 0.72, k], [a + span * 0.72, 0.86], [a + span * 0.4, 0.86]], 0.9); flat(blend(floor, '#ffe9bf', 0.35), [[a + span * 0.4, k * 0.3], [a + span * 0.78, k * 0.3], [a + span * 0.72, k], [a + span * 0.4, k]], 0.9); }
        else { flat(bright, [[a + span * 0.5, k + 0.05], [a + span * 0.9, k + 0.05], [a + span * 0.7, 0.94], [a + span * 0.46, 0.94]], 0.9); flat('#efe9da', [[a + span * 0.2, 0.55], [a + span * 0.25, 0.55], [a + span * 0.25, 0.63], [a + span * 0.2, 0.63]], 1.2); }
      });
      outward(b, [jitter(p, 0.004), ph / 2 - 0.007, 0.0012], () => b.lathe(pin[(r * 3 + c) % 3]!, [0, 0, 0], [[0.0036, 0], [0.0034, 0.002], [0.0015, 0.004], [0, 0.0042]], 7));
    }, { roll: jitter(p, 1.1) });
  }));
}

/** A wall papered with the labels of other people's boxes: card, tape and paper, cut out and pasted side by side like bricks, each with what somebody once wrote on it. `text` is a list, used again and again; `n` in a row. */
function boxLabels(p: Piece): void {
  const { b, w, h, d, item } = p, z = -d / 2, GROUND = ['#c49a68', '#efe9da', '#b98b58', '#e6d8b4', '#dfe5e6', '#c8a374', '#f0e2b0'], INK = ['#22262e', '#1f3f7a', '#2b2622', '#8f2f26'], said = texts(item.text, ['Misc', 'More misc', 'Kitchen 3', 'FRAGILE', 'Books', 'Do not ask', 'Hats?', 'Bathroom', 'Fragile, probably', 'Aunt Ida', 'Nursery', 'This side up', 'Cables, all', 'Winter', 'Open first', 'Piano stool', 'Garden', 'Not mine', 'Dolls (2)', 'Attic']), rows = Math.max(1, Math.round(num(item.rows, h / 0.17))), usual = Math.max(1, num(item.n, w / 0.34)), rh = h / rows;
  // Every text is one label in one look and shape, wherever it is pasted: a room papered with sixty takes as many pictures as there are texts, not sixty.
  const looks = said.map((text, i) => ({ text, ground: GROUND[(i * 3) % GROUND.length]!, ink: INK[i % INK.length]!, hand: `${i % 4 === 0 ? 'stencil' : i % 5 === 0 ? 'type' : 'ink'}+airy`, aspect: Math.round(Math.min(2.6, Math.max(1.2, 0.95 + text.length * 0.095)) * 10) / 10 }));
  let k = Math.floor(p.random() * looks.length);
  many(rows, (r) => {
    const row: (typeof looks)[number][] = [], full = usual * 1.7; let long = 0;
    do { const next = looks[k++ % looks.length]!; row.push(next); long += next.aspect; } while (long + looks[k % looks.length]!.aspect / 2 < full);
    let x = -w / 2; const y0 = h - (r + 1) * rh;
    for (const [i, { text, ground, ink, hand, aspect }] of row.entries()) {
      const x1 = i === row.length - 1 ? w / 2 : x + (aspect / long) * w, up = 0.0006 + ((k + i) % 3) * 0.0005;
      b.box(p.paint(paper(ground)), [x, y0, z], [x1, y0 + rh, z + up], { ...LOOSE, bevel: 0 });
      front(b, words(p, hand, text, [ground, ink], aspect, { seed: 262 }), [(x + x1) / 2, y0 + rh / 2, z + up + 0.0004], x1 - x - 0.002, rh - 0.002); x = x1;
    }
  });
}

export const kinds = { 'leaning-boards': leaningBoards, 'framed-receipt': framedReceipt, 'empty-rooms': emptyRooms, 'box-labels': boxLabels, rover, 'inspection-camera': inspectionCamera, 'tying-rings': tyingRings, 'ear-tags': earTags, 'yard-sign': yardSign, 'blanket-door': blanketDoor, 'chain-hoist': chainHoist, 'blind-arch': blindArch, 'ramp-table': rampTable, 'firm-boxes': firmBoxes, wrapped, 'sack-truck': sackTruck };
