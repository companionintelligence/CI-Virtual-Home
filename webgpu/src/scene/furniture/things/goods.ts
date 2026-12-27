import type { Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { between, jitter, LOOSE, varied } from '../parts/d/shapes';
import { blend, board, BRASS, cell, cloth, cord, dyed, enamel, front, IRON, letters, lying, num, oneOf, outward, paint, rubbed, screw, STEEL, str, TAU, texts, wood, words, hoop, many } from './make';

const ZINC: Surface = { finish: 'aluminium', color: '#99a1a3' };

/** A number or a short word painted on a floor through a plate, as on the car deck of a ferry. It is read by somebody who comes from its front. `text`, `color`. */
function deckNumber(p: Piece): void {
  const { b, w, d, item } = p, said = str(item.text, '3');
  b.place([0, 0, 0], 0, () => letters(p, paint(str(item.color, '#b5432e')), said, [0, 0, 0], Math.min(d * 0.94, w * 1.3 / Math.max(1, said.length)), { thick: 0.15, stencil: true, deep: 0.0018 }), { pitch: -90 });
}

/** Words that somebody screwed to a wall: enamel with a chipped corner, a painted board, a slate written on in chalk, or cast brass. `text` with a line break for each line. */
function sign(p: Piece): void {
  const { b, w, h, d } = p, look = oneOf(p, 'look', ['enamel', 'board', 'slate', 'brass']), z = -d / 2, y = h / 2, said = str(p.item.text, 'Mind the step'), slate = look === 'slate', ground = str(p.item.color, { enamel: '#24507c', board: '#2f4a38', slate: '#2c3134', brass: '#b08d4a' }[look]), ink = str(p.item.ink, look === 'brass' ? '#2b2115' : '#f3efe2'), rim = slate ? 0.028 : 0;
  b.box(p.paint(look === 'enamel' ? enamel(ground) : look === 'brass' ? BRASS : slate ? paint('#23272a') : paint(blend(ground, '#000000', 0.2))), [-w / 2 + rim / 2, rim / 2, z], [w / 2 - rim / 2, h - rim / 2, z + 0.012], { bevel: look === 'board' ? 0.002 : 0.004 });
  if (look === 'brass') said.split('\n').forEach((line, i, all) => { const pitch = (h - 0.02) / all.length, size = Math.min(pitch * 0.6, w * 1.12 / Math.max(3, line.length)); letters(p, { finish: 'blackMetal', color: ink }, line, [0, h - 0.01 - pitch * (i + 0.5), z + 0.0124], size, { thick: 0.13 }); });
  else front(b, words(p, slate ? 'chalk+airy' : 'paint+airy', said, [ground, ink], (w - rim * 2 - 0.014) / (h - rim * 2 - 0.014), { finish: look === 'enamel' ? 'gloss' : 'plaster' }), [0, y, z + 0.0123], w - rim * 2 - 0.014, h - rim * 2 - 0.014);
  if (slate) { for (const s of [-1, 1]) { board(p, wood('#a97c4c'), [s > 0 ? w / 2 - rim : -w / 2, 0, z], [s > 0 ? w / 2 : -w / 2 + rim, h, d / 2], 0.003, true); board(p, wood('#a97c4c'), [-w / 2 + rim, s > 0 ? h - rim : 0, z], [w / 2 - rim, s > 0 ? h : rim, d / 2]); } board(p, wood('#8d6539'), [-w * 0.3, rim * 0.3, d / 2], [w * 0.3, rim * 0.7, d / 2 + 0.03]); b.place([w * 0.1, rim * 0.7 + 0.005, d / 2 + 0.016], 8, () => b.box(p.paint(paint('#f4f1e8')), [-0.03, -0.005, -0.005], [0.03, 0.005, 0.005], { ...LOOSE, bevel: 0.002 })); return; }
  const m = Math.min(0.016, h * 0.12); for (const s of [-1, 1]) for (const e of h > 0.12 ? [-1, 1] : [0]) { const at: Vec3 = [s * (w / 2 - m), y + e * (h / 2 - m), z + 0.0125]; screw(p, at, m * 0.32); if (look === 'enamel' && s * e === 1) rubbed(p, { finish: 'plaster', color: '#5a3322' }, [at[0], at[1], z + 0.0124], [m * 1.05, 0, 0], [0, m * 0.8, 0], { ground: '#17191c' }); }
}

/** A row of bound volumes that belong together: ledgers, notebooks, logbooks, `n` of them. `text` labels their backs in turn, `gap` leaves out the one with that number, `flat` lays them down, seven high. */
function volumes(p: Piece): void {
  const { b, w, h, d } = p, n = Math.max(1, num(p.item.n, 12)), pitch = w / n, color = str(p.item.color, '#40624c'), gap = num(p.item.gap, 0), back = str(p.item.back, blend(color, '#20160e', 0.4)), page = dyed(p, 'paper', '#e6dcc3'), names = texts(p.item.text, many(n, (i) => String(i + 1))), tag = words(p, 'ink', names, ['#efe7d2', '#33302b'], 1.25 * names.length, { columns: names.length }), wide = Math.min(pitch * 0.82, 0.05);
  const one = (i: number, t: number, tall: number): void => { const skin = p.paint(cloth(varied(p, color, 0.1), 'canvas')), spine = p.paint(cloth(varied(p, back, 0.08), 'canvas')), z = d / 2; for (const s of [-1, 1]) b.box(skin, [s > 0 ? t / 2 - 0.0025 : -t / 2, 0, -z], [s > 0 ? t / 2 : -t / 2 + 0.0025, tall, z - 0.012], { bevel: 0.001, bake: false }); b.box(page, [-t / 2 + 0.0025, 0.004, -z + 0.004], [t / 2 - 0.0025, tall - 0.004, z - 0.008], { bake: false }); b.box(spine, [-t / 2, 0, z - 0.014], [t / 2, tall, z], { bevel: Math.min(0.005, t * 0.3), upright: true }); for (const y of [0.13, 0.3, 0.86]) b.box(spine, [-t / 2 + 0.001, tall * y, z - 0.004], [t / 2 - 0.001, tall * y + 0.003, z + 0.0014], LOOSE); if (i < names.length) front(b, tag, [0, tall * 0.68, z + 0.0004], Math.min(wide, t * 0.74), Math.min(wide, t * 0.74) * 0.8, cell(i, names.length, 1)); };
  // Lying flat, seven high, their backs to the front.
  if (p.item.flat === true) { const stacks = Math.ceil(n / 7), step = w / stacks, t = h / 7, tall = step * 0.93; for (let i = 0; i < n; i++) { if (i + 1 === gap) continue; const k = i % 7, long = tall * between(p, 0.95, 1); b.place([-w / 2 + (Math.floor(i / 7) + 0.5) * step + long / 2 + jitter(p, 0.004), (k + 0.5) * t, -p.random() * 0.012], jitter(p, 1.6), () => { b.place([0, 0, 0], 0, () => one(i, t * 0.95, long), { roll: 90 }); }); } return; }
  for (let i = 0; i < n; i++) { if (i + 1 === gap) continue; const lean = i + 2 === gap ? -Math.min(14, pitch * 220) : 0; b.place([-w / 2 + (i + 0.5) * pitch, 0, -p.random() * 0.006], jitter(p, 0.8), () => { b.place([0, 0, 0], 0, () => one(i, pitch * 0.96, h * between(p, 0.965, 1)), { roll: lean }); }); }
}

/** A tin with its lid on, ajar or off: round or square, printed on the lid, bare metal where thumbs go. */
function tin(p: Piece): void {
  const { b, w, h, d } = p, round = oneOf(p, 'shape', ['round', 'square']) === 'round', color = str(p.item.color, '#8c2f2a'), skin = dyed(p, 'gloss', color), bare: Surface = { finish: 'brushedSteel', color: '#b9b5a8' }, r = w / 2, lid = Math.min(0.022, h * 0.3), open = oneOf(p, 'lid', ['on', 'ajar', 'off']), said = str(p.item.text, ''), inside = p.paint(bare);
  if (round) { b.lathe(skin, [0, 0, 0], [[r * 0.93, 0], [r * 0.965, 0.003], [r * 0.965, h - 0.003], [r * 0.95, h]], 40, 26); b.lathe(inside, [0, 0, 0], [[r * 0.95, h], [r * 0.95, 0.004], [0, 0.004]], 32, 26); }
  else { const t = 0.0012; for (const s of [-1, 1]) { b.box(skin, [s > 0 ? r - 0.003 - t : -r + 0.003, 0, -d / 2 + 0.003], [s > 0 ? r - 0.003 : -r + 0.003 + t, h - 0.001, d / 2 - 0.003], { bevel: 0.0005, upright: true }); b.box(skin, [-r + 0.003, 0, s > 0 ? d / 2 - 0.003 - t : -d / 2 + 0.003], [r - 0.003, h - 0.001, s > 0 ? d / 2 - 0.003 : -d / 2 + 0.003 + t], { bevel: 0.0005, upright: true }); } b.box(inside, [-r + 0.004, 0.001, -d / 2 + 0.004], [r - 0.004, 0.003, d / 2 - 0.004]); }
  const top = (): void => {
    if (round) b.lathe(skin, [0, -lid, 0], [[r * 0.985, 0], [r, 0.002], [r, lid - 0.004], [r * 0.985, lid - 0.001], [r * 0.93, lid], [r * 0.91, lid - 0.0015], [0, lid - 0.0015]], 40, 26); else b.box(skin, [-r, -lid, -d / 2], [r, 0, d / 2], { bevel: 0.004 });
    const y = round ? -0.0011 : 0.0004, face = Math.min(w, d); if (said) lying(b, words(p, 'paint', said, [blend(color, '#f0dfb4', 0.82), color], 1.5, { finish: 'gloss' }), [0, y, 0], face * 0.66, face * 0.44); else { const gold = dyed(p, 'gloss', '#d6b45c'); for (const q of [0.62, 0.72]) b.tube(gold, many(28, (i): Vec3 => [Math.cos(i / 28 * TAU) * r * q, y, Math.sin(i / 28 * TAU) * r * q * (round ? 1 : d / w)]), 0.0008, { segments: 4, closed: true }); }
    for (const a of [0.5, 3.4]) rubbed(p, bare, [Math.sin(a) * w * 0.4, y + 0.0003, Math.cos(a) * d * 0.4], [w * 0.06, 0, 0], [0, 0, -d * 0.035], { ground: color });
  };
  if (open === 'on') b.place([0, h, 0], 0, top);
  else if (open === 'ajar') {
    // Pushed aside, it lies on the far rim, and on the near one with the lower edge of its side.
    const e = w * 0.13, c = round ? e / 2 : e - r, fall = lid / (r - c); b.place([e, h + lid - fall * (e - c) + 0.001, 0], 0, top, { roll: -Math.atan(fall) * 180 / Math.PI });
  }
  else b.place([w * 0.62, w * 0.47, 0], 0, top, { roll: -72 });
}

/** A vessel for carrying: a zinc or enamel pail, or a wide tub with two handles. `holds` stones, apples or nothing. */
function vessel(p: Piece): void {
  const { b } = p, kind = oneOf(p, 'kind', ['pail', 'tub']), holds = oneOf(p, 'holds', ['nothing', 'stones', 'apples']), own = str(p.item.color, ''), { wall, r, h } = pail(p, p.w, p.h, own, kind);
  if (holds !== 'nothing') { const s = holds === 'stones' ? { finish: 'honedStone', color: '#8d8f8c' } as Surface : enamel('#a8382b'), e = 0.034; b.lathe(dyed(p, 'velvet', '#1c1917'), [0, h * 0.7, 0], [[wall(0.7) - 0.004, 0], [0, 0]], 24); for (let i = 0, m = Math.round(Math.pow(r / e, 2) * 1.1); i < m; i++) { const q = Math.sqrt((i + 0.4) / m) * (wall(0.78) - e * 1.2), a = i * 2.39996; b.place([Math.cos(a) * q, h * 0.71 + (1 - q / r) * 0.05 + jitter(p, 0.006), Math.sin(a) * q], p.random() * 360, () => b.ellipsoid(p.paint({ ...s, color: varied(p, s.color!, 0.16) }), [0, 0, 0], holds === 'apples' ? [e, e * 0.88, e] : [e * between(p, 0.95, 1.2), e * 0.78, e * between(p, 0.8, 1)], { segments: 12 }), { roll: jitter(p, 25) }); } }
}

/** Its wall leans out, with a bead for stiffness and a rolled rim. Zinc is soft: it keeps every stone and doorstep. A `bucket` has no handle yet. */
export function pail(p: Piece, w: number, h: number, own = '', kind: 'pail' | 'tub' | 'bucket' = 'pail'): { wall: (t: number) => number; r: number; h: number } {
  const { b } = p, brush = p.paint(own ? enamel(own) : ZINC), r = w / 2, low = kind === 'tub' ? 0.86 : 0.72, wall = (t: number): number => r * (low + (0.98 - low) * t), side: readonly Vec2[] = [[r * low, 0.014], [wall(0.02) - 0.003, 0.018], ...many(6, (i): Vec2 => [wall(0.12 + i * 0.116), h * (0.12 + i * 0.116)]), [wall(0.72) + 0.003, h * 0.715], [wall(0.73), h * 0.73], [wall(0.86), h * 0.86], [wall(1), h - 0.008]], dents = own ? [] : Array.from({ length: 7 }, () => [p.random(), between(p, 0.1, 0.62), between(p, 0.04, 0.09) * r, between(p, 0.03, 0.07)] as const);
  const skin = (inside: boolean) => (u: number, v: number): Vec3 => { const [q0, y] = side[Math.round((inside ? 1 - v : v) * (side.length - 1))]!; let q = q0 - (inside ? 0.004 : 0); for (const [at, t, deep, size] of dents) { const near = Math.abs((u - at + 1.5) % 1 - 0.5); q -= deep * Math.exp(-Math.pow(near / size, 2) - Math.pow((y / h - t) / (size * 2.6), 2)); } return [Math.cos(u * TAU) * q, y, -Math.sin(u * TAU) * q]; };
  for (const inside of [false, true]) b.grid(brush, 56, (side.length - 1) / b.quality, skin(inside), { closed: true, shade: (_, v) => (inside ? 0.95 - v * 0.55 : 1) });
  b.lathe(brush, [0, 0, 0], [[r * low * 0.97, 0], [r * low, 0.004], [r * low, 0.014]], 44, 28); b.lathe(brush, [0, 0, 0], [[wall(1), h - 0.008], [r, h - 0.004], [wall(1), h], [wall(1) - 0.004, h - 0.008]], 44, 28); b.lathe(brush, [0, 0.02, 0], [[r * low, 0], [0, 0]], 30);
  if (own) hoop(b, dyed(p, 'gloss', '#22365c'), [0, h - 0.003, 0], r - 0.002, 0.0045, 1, 40);
  if (kind !== 'bucket') for (const s of [-1, 1]) { const q = wall(0.85); if (kind === 'pail') outward(b, [s * (q + 0.003), h * 0.9, 0], () => b.cylinder(p.paint(STEEL), [0, -0.006, 0], [0, 0.006, 0], 0.013, { segments: 10 })); else b.tube(p.paint(IRON), [[s * q, h * 0.9, -0.055], [s * (q + 0.035), h * 0.86, -0.04], [s * (q + 0.035), h * 0.86, 0.04], [s * q, h * 0.9, 0.055]], 0.006, { segments: 7, smooth: 3 }); }
  if (kind === 'pail') { const at = (a: number, k = 1): Vec3 => [Math.cos(a) * r * 1.0 * k, h * 0.9 - Math.sin(a) * h * 0.24, Math.sin(a) * r * 1.05 * k]; cord(p, many(17, (i) => at(i / 16 * Math.PI)), 0.0032, STEEL, 1); b.cylinder(p.paint(wood('#a8784a')), at(Math.PI / 2 - 0.3), at(Math.PI / 2 + 0.3), 0.012, { segments: 12 }); }
  return { wall, r, h };
}

/** Something long that is carried upright and leaned in a corner: a pole with a net, a staff with figures, or a plain one. It leans back against the wall behind it. */
function pole(p: Piece): void {
  const { b, h, d } = p, end = oneOf(p, 'end', ['net', 'figures', 'nothing']), r = num(p.item.r, end === 'figures' ? 0.02 : 0.014), l = Math.hypot(h, d - 0.04) - 0.02, shaft = str(p.item.color, end === 'figures' ? '#f1eee4' : '#a9804f'), tilt = Math.atan2(d - 0.06, h) * 180 / Math.PI; let top = l;
  b.place([0, 0.004, d / 2 - 0.02], 0, () => {
    if (end === 'net') top = l - 0.42;
    if (end === 'figures') { const m = Math.round(l / 0.1); for (let i = 0; i < m; i++) { b.box(p.paint(paint(i % 2 ? '#b3332a' : shaft)), [-0.03, i * l / m, -0.009], [0.03, (i + 1) * l / m, 0.009], { bevel: 0.001, bake: false }); if (i % 5 === 4 && l > 0.6) letters(p, paint(i % 2 ? shaft : '#1d1f22'), String((i + 1) / 10), [0, (i + 0.5) * l / m, 0.0094], 0.042, { thick: 0.16 }); } }
    else { b.cylinder(p.paint(p.item.color ? paint(shaft) : wood(shaft)), [0, 0, 0], [0, top, 0], r, { segments: 12, top: r * 0.92 }); b.cylinder(dyed(p, 'plaster', blend(shaft, '#2b2018', 0.35)), [0, 0.95, 0], [0, 1.2, 0], r * 1.02); }
    if (end === 'net') { const wire = p.paint(STEEL), mesh = p.paint(cloth(str(p.item.net, '#2f6fa0'))), n = 16, q = 0.17, at = (i: number, k: number): Vec3 => { const a = i / n * TAU, s = Math.sqrt(1 - k * k * 0.9); return [Math.sin(a) * q * s, top + 0.03 + q + Math.cos(a) * q * s - k * 0.05, 0.02 + k * 0.17]; }; b.cylinder(p.paint(STEEL), [0, top - 0.09, 0], [0, top + 0.03, 0.012], r * 1.15, { segments: 12 }); hoop(b, wire, [0, top + 0.03 + q, 0.02], q, 0.004, 2); for (let i = 0; i < n; i++) b.tube(mesh, [0, 0.3, 0.55, 0.8, 1].map((k, j) => at(i + (j % 2) * 0.5, k)), 0.0011, { segments: 3 }); for (const k of [0.3, 0.55, 0.8]) b.tube(mesh, many(n, (i) => at(i, k)), 0.0011, { segments: 3, closed: true }); }
  }, { pitch: -tilt });
}

/** A beehive for the garden: boxes with hand holes on a stand, a landing board, a roof of folded tin with a stone on it. `boxes` high, each in the next of its `colors`. */
function hive(p: Piece): void {
  const { b, w, h, d } = p, n = Math.max(1, num(p.item.boxes, 3)), colors = texts(p.item.colors, ['#e8e2cf', '#8fb0b5', '#d7b65c']), y0 = 0.3, y1 = h - 0.15, c = d / 2 - 0.05, pitch = (y1 - y0) / n, oak = wood('#8a7355'), a = w / 2 - 0.02;
  for (const s of [-1, 1]) { board(p, oak, [-a, y0 - 0.09, s * (c - 0.05) - 0.022], [a, y0 - 0.03, s * (c - 0.05) + 0.022]); for (const e of [-1, 1]) board(p, oak, [e * (a - 0.05) - 0.022, 0, s * (c - 0.05) - 0.022], [e * (a - 0.05) + 0.022, y0 - 0.09, s * (c - 0.05) + 0.022], 0.003, true); }
  board(p, paint(colors[0]!), [-a, y0 - 0.03, -c], [a, y0, c + 0.07]); b.box(dyed(p, 'velvet', '#0c0a08'), [-a * 0.55, y0, c - 0.02], [a * 0.55, y0 + 0.016, c + 0.0008], LOOSE);
  for (let i = 0; i < n; i++) { const y = y0 + i * pitch, s = paint(varied(p, colors[i % colors.length]!, 0.04)), dark = p.paint(paint(blend(s.color!, '#2a2018', 0.55))); b.box(p.paint(s), [-a, y + (i ? 0.0015 : 0), -c], [a, y + pitch, c], { bevel: 0.003 }); for (const q of [0, 90, 180, 270]) b.place([0, y + pitch * 0.66, 0], q, () => { const z = (q % 180 ? a : c) + 0.0006; b.box(dark, [-0.055, -0.013, z - 0.01], [0.055, 0.013, z], { ...LOOSE, bevel: 0.0004 }); }); }
  b.box(p.paint(ZINC), [-w / 2, y1 - 0.05, -c - 0.02], [w / 2, y1 + 0.045, c + 0.02], { bevel: 0.004 }); b.ellipsoid(dyed(p, 'fieldstone', '#8f8b80'), [0.04, y1 + 0.08, -0.02], [0.11, 0.05, 0.08], { segments: 14 });
}

/** A goal without a net, as they stand on village greens: white posts of wood set in the ground, scuffed where balls and boots have met them. `painted` it is three white lines on the wall behind it, with as many numbered `crosses` of chalk as you say, and `twice` names a post that somebody painted a second time a hand further in, because the first was wrong. */
function goal(p: Piece): void {
  const { b, w, h, d } = p, flat = p.item.painted === true, r = flat ? 0.035 : 0.05, a = w / 2 - r, z = flat ? 0.0015 - d / 2 : 0, white = p.paint({ finish: flat ? 'plaster' : 'paintedWood', color: '#efeee8' }), worn = dyed(p, 'plaster', '#a59a86');
  const post = (x0: number, y0: number, x1: number, y1: number): void => { if (flat) b.quad(white, [x0, y0, z], [x1 - x0, 0, 0], [0, y1 - y0, 0], { bake: false }); else b.box(white, [x0, y0, z - r], [x1, y1, z + r], { bevel: 0.012, upright: y1 - y0 > x1 - x0 }); };
  for (const s of [-1, 1]) { post(s * a - r, 0, s * a + r, h - r * 2); if (!flat) b.box(worn, [s * a - r - 0.0006, 0, z - r - 0.0006], [s * a + r + 0.0006, 0.16, z + r + 0.0006], { bevel: 0.012 }); } post(-w / 2, h - r * 2, w / 2, h);
  if (p.item.twice === 'left' || p.item.twice === 'right') { const s = p.item.twice === 'left' ? -1 : 1, x = s * (a - 2 * r - 0.04); if (flat) b.quad(p.paint({ finish: 'plaster', color: '#dcdad1' }), [x - r, 0, z], [2 * r, 0, 0], [0, h - r * 2, 0], { bake: false }); else post(x - r, 0, x + r, h - r * 2); }
  // Every cross is a ball that went in, and most of them low in the left corner.
  for (let k = 0, n = Math.min(40, num(p.item.crosses, 0)); k < n; k++) { const low = p.random() < 0.7, x = low ? -a + 0.12 + Math.pow(p.random(), 1.6) * w * 0.34 : (p.random() - 0.5) * (w - 0.4), y = low ? 0.12 + Math.pow(p.random(), 1.5) * h * 0.36 : 0.15 + p.random() * (h - 0.4); letters(p, { finish: 'plaster', color: '#e4e2da' }, 'x', [x, y, z + 0.001], 0.085, { thick: 0.12 }); letters(p, { finish: 'plaster', color: '#e4e2da' }, String(1 + Math.floor(p.random() * 14)), [x + 0.065, y + 0.035, z + 0.001], 0.045); }
}

/** A counter to stand at: a thick top worn pale along its edge, a front of boards, a brass rail for one foot, a shelf behind. */
function barCounter(p: Piece): void {
  const { b, w, h, d } = p, s = wood(str(p.item.wood, '#6d472c'), 'walnut'), top = wood(str(p.item.top, '#8a5c38')), z = d / 2 - 0.22, n = Math.max(2, Math.round(w / 0.55)), a = w / 2;
  b.box(p.paint(top), [-a, h - 0.05, -d / 2 + 0.02], [a, h, d / 2], { bevel: 0.012 }); for (let i = 0; i < n; i++) rubbed(p, wood(blend(top.color!, '#e0b988', 0.45)), [-a + (i + 0.5) * w / n + jitter(p, 0.08), h + 0.0004, d / 2 - 0.05], [w / n * 0.36, 0, 0], [0, 0, -0.03], { ground: top.color! });
  board(p, s, [-a + 0.04, 0.1, z - 0.03], [a - 0.04, h - 0.05, z - 0.012]); board(p, paint('#1f1b18'), [-a + 0.06, 0, z - 0.06], [a - 0.06, 0.1, z - 0.04]); for (let i = 0; i <= n; i++) { const x = -a + 0.075 + i * (w - 0.15) / n; board(p, s, [x - 0.035, 0.1, z - 0.014], [x + 0.035, h - 0.05, z + 0.008], 0.003, true); } for (const y of [0.1, h - 0.14]) board(p, s, [-a + 0.04, y, z - 0.013], [a - 0.04, y + 0.09, z + 0.004]);
  for (const e of [-1, 1]) board(p, s, [e > 0 ? a - 0.07 : -a + 0.04, 0, -d / 2 + 0.05], [e > 0 ? a - 0.04 : -a + 0.07, h - 0.05, z - 0.02], 0.003, true); board(p, s, [-a + 0.06, 0.45, -d / 2 + 0.07], [a - 0.06, 0.475, z - 0.03]);
  b.cylinder(p.paint(BRASS), [-a + 0.05, 0.18, d / 2 - 0.07], [a - 0.05, 0.18, d / 2 - 0.07], 0.019, { segments: 14 }); for (let i = 0; i < n; i++) { const x = -a + 0.16 + i * (w - 0.32) / (n - 1); b.tube(p.paint(BRASS), [[x, 0.13, z], [x, 0.13, d / 2 - 0.09], [x, 0.17, d / 2 - 0.07]], 0.009, { segments: 8, smooth: 3 }); }
}

export const kinds = { 'deck-number': deckNumber, sign, volumes, tin, vessel, pole, hive, goal, 'bar-counter': barCounter };
