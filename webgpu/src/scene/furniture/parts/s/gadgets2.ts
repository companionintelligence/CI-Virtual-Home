import { add, cross, curve, scale, subtract, unit, type BatchKind, type Finish, type PlaceOptions, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { ALLOY, BLACK, BRASS, LOOSE, STEEL, TAU, roundRect } from '../o/common';

/** Glass over a display that is off. */
export const GLASS: Surface = { finish: 'gloss', color: '#0b0d11' };
export const WHITE: Surface = { finish: 'plastic', color: '#e4e2dc' }, GRAY: Surface = { finish: 'plastic', color: '#8b9094' }, HOLE: Surface = { finish: 'plastic', color: '#0a0a0b' }, GREEN: Surface = { finish: 'gloss', color: '#58dc8c' };
export const plastic = (color: string, finish: Finish = 'plastic'): Surface => ({ finish, color });

/** One maker for each number `n` of a thing; the first also builds it without one. */
export const told = (...makes: readonly ((p: Piece) => void)[]) => (p: Piece): void => { (makes[Number(p.item.n ?? 1) - 1] ?? makes[0]!)(p); };

/** A case with round corners in plan, given as [inset, height] steps from the bottom up and on into its hollow; `lid` closes the last one. */
export function shell({ b, paint }: Piece, skin: Surface, [x, z]: Vec2, w: number, d: number, r: number, steps: readonly Vec2[], { corners = 3, lid = skin }: { corners?: number; lid?: Surface | null } = {}): void {
  const each = b.segments(corners, 1), rings = steps.map(([i, y]) => roundRect(w - 2 * i, d - 2 * i, Math.max(5e-4, r - i), each).map(([u, v]): Vec3 => [x + u, y, z + v])), m = rings[0]!.length, n = rings.length - 1, brush = paint(skin), { batch } = brush, first = batch.vertices;
  b.grid(brush, m / b.quality, n / b.quality, (u, v) => rings[Math.round(v * n)]![Math.round(u * m) % m]!, { closed: true });
  // The weave keeps its size on long sides and tight corners alike.
  const middle = rings[n >> 1]!, far = (p: Vec3, q: Vec3): number => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (let j = 0, up = 0; j <= n; up += far(rings[j]![0]!, rings[Math.min(n, ++j)]![0]!)) for (let i = 0, along = 0; i <= m; along += far(middle[i % m]!, middle[++i % m]!)) batch.uvs.set([along, up], (first + j * (m + 1) + i) * 2);
  if (lid) b.polygon(paint(lid), rings[n]!, LOOSE);
}
/** A flat patch with round corners, facing up. */
export const patch = ({ b, paint }: Piece, surface: Surface, [x, y, z]: Vec3, w: number, d: number, r: number, kind?: BatchKind): void => b.polygon(paint(surface, kind), roundRect(w, d, r, b.segments(3, 1)).map(([u, v]): Vec3 => [x + u, y, z + v]), LOOSE);
/** The same facing down: the back of a thing built lying on it. */
export const under = (p: Piece, surface: Surface, at: Vec3, w: number, d: number, r: number): void => p.b.place(at, 0, () => patch(p, surface, [0, 0, 0], w, d, r), { roll: 180 });
/** A round mark facing up: a hole, a lamp. */
export const dot = ({ b, paint }: Piece, surface: Surface, [x, y, z]: Vec3, r: number, n = 6, kind?: BatchKind): void => b.polygon(paint(surface, kind), Array.from({ length: n }, (_, i): Vec3 => [x + Math.cos(i / n * TAU) * r, y, z - Math.sin(i / n * TAU) * r]), LOOSE);
export const lit = (p: Piece, at: Vec3, r = 0.0016): void => dot(p, GREEN, at, r, 6, 'led');
/** A round button of height `h`; a flat mark where triangles are scarce. */
export function knob(p: Piece, skin: Surface, [x, y, z]: Vec3, r: number, h: number, n = 8): void {
  if (p.b.quality < 0.7) dot(p, skin, [x, y + Math.min(h, 0.0011), z], r, n); else p.b.lathe(p.paint(skin), [x, y, z], [[r, 0], [r * 0.94, h], [0, h]], n);
}
/** A small block whose underside nobody sees, its edges eased where there are triangles to spend: its sides then end `bevel` above `min`. */
export const block = ({ b, paint }: Piece, skin: Surface, min: Vec3, max: Vec3, bevel = 0): void => b.box(paint(skin), min, max, { ...LOOSE, bevel: b.quality < 0.7 ? 0 : bevel, skip: ['B'] });
/** Turns what is built lying on its back to face the viewer: +Y comes forward, +Z points down. `pitch` below 90 leans it back. */
export const facing = ({ b }: Piece, at: Vec3, build: () => void, { pitch = 90, turn = 0, ...more }: PlaceOptions & { turn?: number } = {}): void => b.place(at, turn, build, { pitch, ...more });

/** A cable lying about: only what shows of it from above. A thin one needs no more than two `sides`. */
export function cord({ b, paint }: Piece, skin: Surface, path: readonly Vec3[], r: number, spans = 3, sides = 2): void {
  const line = curve(path, b.segments(spans, 1)), n = line.length - 1;
  b.grid(paint(skin), sides / b.quality, n / b.quality, (u, v) => {
    const i = Math.round(v * n), [x, y, z] = line[i]!, d = subtract(line[Math.min(n, i + 1)]!, line[Math.max(0, i - 1)]!), l = Math.hypot(d[0], d[2]) || 1, a = u * 4.2 - 0.53, c = Math.cos(a) * r / l;
    return [x + d[2] * c, y + Math.sin(a) * r, z - d[0] * c];
  });
}
/** Points of a cable that winds around [x, z] from one angle to another, in turns; it climbs over itself by `rise`. */
export function winding([x, z]: Vec2, r: number, from: number, to: number, y: number, rise = 0, wide = 1): Vec3[] {
  const n = Math.ceil(Math.abs(to - from) * 7);
  return Array.from({ length: n + 1 }, (_, i): Vec3 => { const t = i / n, a = (from + (to - from) * t) * TAU, q = r * (1 + 0.1 * Math.sin(i * 1.9) - 0.12 * t); return [x + Math.cos(a) * q * wide, y + rise * t, z - Math.sin(a) * q]; });
}

/** A flat band along a path, `w` wide toward `up` and `t` thick. */
export function strap({ b, paint }: Piece, skin: Surface, path: readonly Vec3[], w: number, t: number, { spans = 3, up = [0, 1, 0] }: { spans?: number; up?: Vec3 } = {}): void {
  const line = curve(path, b.segments(spans, 1)), n = line.length - 1, brush = paint(skin);
  const corner = (k: number, i: number): Vec3 => { const d = unit(subtract(line[Math.min(n, i + 1)]!, line[Math.max(0, i - 1)]!)), side = unit(cross(d, up)); return add(line[i]!, add(scale(side, (k % 4 === 1 || k % 4 === 2 ? t : -t) / 2), scale(cross(side, d), (k % 4 < 2 ? w : -w) / 2))); };
  for (let k = 0; k < 4; k++) b.grid(brush, 1 / b.quality, n / b.quality, (u, v) => corner(k + Math.round(u), Math.round(v * n)));
  for (const [i, turn] of [[0, [3, 2, 1, 0]], [n, [0, 1, 2, 3]]] as const) b.polygon(brush, turn.map((k) => corner(k, i)), LOOSE);
}

/** A travelling speaker in woven cloth, its controls on top, a leather loop at one end. */
function speaker(p: Piece): void {
  const cloth = plastic('#66703f', 'canvas'), x = -0.014;
  shell(p, plastic('#23261d', 'rubber'), [x, 0], 0.18, 0.052, 0.02, [[0.003, 0], [0, 0.002], [0, 0.007]], { lid: null });
  shell(p, cloth, [x, 0], 0.2, 0.066, 0.027, [[0.01, 0.005], [0.003, 0.008], [0, 0.016], [0, 0.066], [0.003, 0.075], [0.0105, 0.0795]], { corners: 4 });
  shell(p, plastic('#4b5330', 'rubber'), [x, 0], 0.094, 0.021, 0.0105, [[0, 0.079], [0, 0.0806], [0.001, 0.0813]]);
  for (const i of [-1, 0, 1]) knob(p, plastic('#8a9465', 'rubber'), [x + i * 0.029, 0.0811, 0], 0.0062, 0.0012, 9);
  strap(p, plastic('#b9814c', 'leather'), [[0.08, 0.052, 0], [0.098, 0.055, 0.001], [0.119, 0.04, 0.003], [0.122, 0.017, 0.004], [0.106, 0.005, 0.003], [0.094, 0.019, 0.001], [0.086, 0.043, 0]], 0.014, 0.0026, { up: [0, 0, 1] });
  p.b.place([0.0868, 0.0485, 0], 0, () => knob(p, BRASS, [0, 0, 0], 0.005, 0.0028, 9), { roll: -90 });
}

/** A hand recorder on a small tripod, the capsules of its two microphones crossing over its head. */
function recorder(p: Piece): void {
  const { b } = p, metal = p.paint(plastic('#c3c6c8', 'brushedSteel')), dark = p.paint(BLACK);
  for (let i = 0; i < 3; i++) { const a = (i / 3 + 0.08) * TAU, c = Math.cos(a), s = Math.sin(a); b.tube(dark, [[c * 0.004, 0.042, s * 0.004], [c * 0.047, 0.0032, s * 0.047]], 0.0032, { segments: 5, taper: (t) => 1.25 - 0.25 * t }); }
  b.lathe(dark, [0, 0, 0], [[0.006, 0.035], [0.0085, 0.039], [0.0085, 0.049], [0.0125, 0.052], [0.0125, 0.0575]], 10);
  facing(p, [0, 0.107, -0.012], () => {
    shell(p, plastic('#1d1e20'), [0, 0], 0.052, 0.1, 0.008, [[0.004, 0], [0, 0.004], [0, 0.018], [0.0035, 0.0225]]);
    b.polygon(dark, [[-0.022, 0, 0.046], [-0.022, 0, -0.046], [0.022, 0, -0.046], [0.022, 0, 0.046]], LOOSE);
    patch(p, plastic('#2f3134', 'gloss'), [0, 0.023, -0.024], 0.04, 0.034, 0.003); patch(p, GLASS, [0, 0.0236, -0.024], 0.034, 0.027, 0.002);
    knob(p, plastic('#4a4e53'), [0, 0.0224, 0.016], 0.0125, 0.002, 14); knob(p, plastic('#b23a2e', 'gloss'), [0, 0.0242, 0.016], 0.007, 0.0022, 10);
    for (const s of [-1, 1]) knob(p, GRAY, [s * 0.0155, 0.0224, 0.0365], 0.0042, 0.0017, 7);
  });
  b.lathe(metal, [0, 0.156, 0], [[0.016, 0], [0.016, 0.004], [0.0135, 0.0065], [0, 0.007]], 14);
  for (const s of [-1, 1]) b.place([0, 0.177, s * 0.0072], 0, () => {
    b.lathe(metal, [0, -0.022, 0], [[0.0045, 0], [0.0068, 0.003], [0.0068, 0.026]], 10); b.lathe(p.paint(plastic('#6d7276', 'steel')), [0, 0.004, 0], [[0.0072, 0], [0.0072, 0.0125], [0.005, 0.0155], [0, 0.0165]], 10);
  }, { roll: s * 45 });
}

/** The clear end of a network cable, pointing to -z, and its sleeve. */
function plug(p: Piece, at: Vec3, turn: number, skin: Surface): void {
  p.b.place(at, turn, () => { block(p, plastic('#d3dadb', 'gloss'), [-0.0055, -0.004, 0], [0.0055, 0.004, 0.012]); block(p, skin, [-0.0062, -0.0046, 0.011], [0.0062, 0.0046, 0.024], 0.0014); });
}
/** A home router: a flat white case, two antennas on hinges, four lamps along the front, the cable leaving behind it. */
function router(p: Piece): void {
  const { b } = p, stick = p.paint(plastic('#d5d3cc')), z = 0.018;
  shell(p, WHITE, [0, z], 0.2, 0.125, 0.022, [[0.006, 0], [0.001, 0.004], [0, 0.009], [0, 0.015], [0.003, 0.0235], [0.011, 0.028]], { corners: 4 });
  for (let i = 0; i < 9; i++) b.quad(p.paint(plastic('#6f706d')), [-0.0456 + i * 0.011, 0.0285, z + 0.003], [0.0032, 0, 0], [0, 0, -0.042], LOOSE);
  for (let i = 0; i < 4; i++) facing(p, [-0.027 + i * 0.018, 0.0125, z + 0.063], () => { dot(p, plastic('#8f918c'), [0, 0, 0], 0.0034); dot(p, GREEN, [0, 0.0006, 0], 0.0023, 6, 'led'); });
  for (const s of [-1, 1]) {
    b.cylinder(stick, [s * 0.066 - 0.008, 0.02, -0.046], [s * 0.066 + 0.008, 0.02, -0.046], 0.0058, { segments: 8, bevel: 0 });
    b.place([s * 0.066, 0.02, -0.046], 0, () => b.lathe(stick, [0, 0, 0], [[0.0055, 0], [0.0068, 0.012], [0.0062, 0.06], [0.005, 0.112], [0.003, 0.1155], [0, 0.1165]], 9), { roll: -s * 5, pitch: -4 });
  }
  block(p, plastic('#c9c7bf'), [0.014, 0.006, -0.058], [0.026, 0.0145, -0.043]);
  cord(p, plastic('#cfcdc6'), [[0.02, 0.0095, -0.056], [0.022, 0.006, -0.071], [0.045, 0.0024, -0.083], [0.08, 0.0024, -0.077], [0.104, 0.0024, -0.066]], 0.0024); plug(p, [0.122, 0.0046, -0.054], 235, plastic('#cfcdc6'));
}

/** An opened household sensor: the case leaning on its foot, its board bare behind, its lid lying hollow side up, a tiny screwdriver. */
function sensor(p: Piece): void {
  const { b } = p, handle = p.paint(plastic('#e0a920', 'gloss'));
  b.place([-0.062, 0, 0], 8, () => {
    shell(p, plastic('#cfcdc6'), [0, -0.005], 0.052, 0.054, 0.012, [[0.001, 0], [0.003, 0.007], [0.0145, 0.0215]]);
    facing(p, [0, 0.0465, -0.006], () => {
      shell(p, WHITE, [0, 0], 0.076, 0.076, 0.016, [[0.0055, 0.0125], [0.0045, 0], [0, 0.004], [0, 0.016], [0.0012, 0.0195], [0.0045, 0.0215]], { corners: 3 });
      const holes = b.quality < 0.7 ? 12 : 20;
      for (let i = 0; i < holes; i++) dot(p, plastic('#33353a'), [(i % (holes >> 2) - ((holes >> 2) - 1) / 2) * 0.0075, 0.0221, -0.018 + (i / (holes >> 2) | 0) * 0.0075], 0.0021, b.quality < 0.7 ? 4 : 5);
      b.place([0, 0.0125, 0], 0, () => {
        b.quad(p.paint(plastic('#2d6e44', 'gloss')), [-0.0325, 0, 0.0325], [0.065, 0, 0], [0, 0, -0.065], LOOSE);
        b.cylinder(p.paint(ALLOY), [-0.02, 0.0062, 0.012], [0.02, 0.0062, 0.012], 0.0062, { segments: 7, bevel: 0 });
        for (const x of b.quality < 0.7 ? [] : [-0.013, 0.012]) block(p, BLACK, [x - 0.008, 0, -0.02], [x + 0.008, 0.0025, -0.008]);
      }, { roll: 180 });
      lit(p, [0.0245, 0.0221, 0.0245]);
    }, { pitch: 66 });
  });
  b.place([0.034, 0, -0.03], -16, () => shell(p, plastic('#dcdad3'), [0, 0], 0.074, 0.074, 0.015, [[0.004, 0], [0, 0.003], [0, 0.0085], [0.0024, 0.0032]]));
  b.place([0.058, 0.0052, 0.05], 24, () => {
    b.cylinder(handle, [-0.03, 0, 0], [0.008, 0, 0], 0.0052, { segments: 6, bevel: 0.0014 }); b.cylinder(handle, [0.008, 0, 0], [0.013, 0, 0], 0.0036, { segments: 6, bevel: 0, top: 0.0026 });
    b.cylinder(p.paint(STEEL), [0.013, 0, 0], [0.047, -0.003, 0], 0.0012, { segments: 5, bevel: 0 });
  });
}

/** Two circuit boards on a work mat; the one that failed has a burnt corner and wears a tag. */
function circuits(p: Piece): void {
  const { b } = p, CHIP = plastic('#17181b'), y = 0.0055;
  shell(p, plastic('#74797c', 'rubber'), [0, 0], 0.256, 0.176, 0.012, [[0, 0], [0, 0.0025], [0.001, 0.0034]]);
  const board = (x: number, z: number, turn: number, burnt: boolean): void => b.place([x, 0, z], turn, () => {
    const w = 0.092, d = 0.062, part = (cx: number, cz: number, bw: number, bd: number, h: number, skin = CHIP): void => block(p, skin, [cx - bw / 2, y, cz - bd / 2], [cx + bw / 2, y + h, cz + bd / 2]);
    block(p, plastic('#2d6e44', 'gloss'), [-w / 2, 0.0034, -d / 2], [w / 2, y, d / 2]);
    for (const s of [-1, 1]) for (const t of [-1, 1]) if (b.quality > 0.7 && (!burnt || s < 0 || t < 0)) dot(p, BRASS, [s * 0.0415, y + 0.0004, t * 0.0265], 0.0028);
    part(-0.006, 0.004, 0.02, 0.02, 0.0026); part(0.02, -0.007, 0.011, 0.008, 0.002); part(0.021, 0.008, 0.008, 0.011, 0.002); part(-0.03, 0.006, 0.009, 0.013, 0.0032, ALLOY);
    for (let i = 0; i < 4; i++) part(-0.034 + i * 0.0072, 0.0235, 0.0034, 0.0022, 0.0014, i % 2 ? ALLOY : BRASS);
    part(-0.003, -0.0245, 0.062, 0.0062, 0.003);
    const pins = b.quality < 0.7 ? 4 : 10;
    for (let i = 0; i < pins; i++) block(p, BRASS, [-0.0325 + i * 0.054 / (pins - 1), y + 0.003, -0.0256], [-0.0303 + i * 0.054 / (pins - 1), y + 0.0095, -0.0234]);
    if (!burnt) return;
    for (const [k, color] of [[1, '#5b4026'], [0.66, '#1c1512']] as const) b.polygon(p.paint(plastic(color)), ([[0, 0], [0, -0.024], [-0.009, -0.026], [-0.016, -0.019], [-0.0195, -0.022], [-0.026, -0.009], [-0.03, 0]] as const).map(([u, v]): Vec3 => [w / 2 + u * k, y + 0.0013 - k * 0.0008, d / 2 + v * k]), LOOSE);
  });
  board(-0.06, -0.026, 6, false); board(0.052, 0.012, -9, true);
  cord(p, plastic('#e4ddcc', 'cotton'), [[0.009, 0.0075, -0.022], [0.002, 0.0055, -0.036], [0.022, 0.0044, -0.056], [0.045, 0.0052, -0.062]], 0.0011, 3);
  b.place([0.071, 0.005, -0.0605], -8, () => { const tag: Vec3[] = [[-0.029, 0.0008, 0.005], [-0.029, 0.0008, -0.005], [-0.021, 0, -0.0125], [0.028, 0.0035, -0.0125], [0.028, 0.0035, 0.0125], [-0.021, 0, 0.0125]]; b.polygon(p.paint(plastic('#b8362c', 'paper')), tag.map(([x, , z]): Vec3 => [x, 0.0006 + (x + 0.029) * 0.06, z]).reverse(), LOOSE); });
}

/** Two small displays wired up on felt, told apart by their buttons. */
function displays(p: Piece): void {
  const { b } = p;
  shell(p, plastic('#85898b', 'velvet'), [0, 0], 0.256, 0.15, 0.003, [[0, 0], [0, 0.003], [0.001, 0.004]], { corners: 1 });
  for (const s of [-1, 1]) b.place([s * 0.062, 0.004, 0], s * -2, () => {
    b.place([0, 0.0112, -0.022], 0, () => {
      shell(p, plastic('#34373b'), [0, 0], 0.104, 0.076, 0.009, [[0.003, -0.005], [0, 0], [0, 0.008], [0.002, 0.0105]]); shell(p, GLASS, [0, 0], 0.094, 0.066, 0.006, [[0, 0.0103], [0.0008, 0.0116]], { corners: 2 });
    }, { pitch: 9 });
    for (const x of s < 0 ? [0] : [-0.018, 0.018]) {
      b.lathe(p.paint(plastic('#c4c3bd')), [x, 0, 0.046], [[0.0125, 0], [0.012, 0.004], [0.0095, 0.0045]], 12); b.lathe(p.paint(plastic('#ece9e2', 'gloss')), [x, 0, 0.046], [[0.0095, 0.0035], [0.0092, 0.0075], [0, 0.009]], 12);
      cord(p, BLACK, [[x + 0.002, 0.002, 0.035], [x + 0.005, 0.0015, 0.026], [x * 0.7, 0.0025, 0.014]], 0.0012, 2);
    }
  });
}

/** The parents' half of a baby monitor, standing in its charging foot. */
function monitor(p: Piece): void {
  const { b } = p;
  shell(p, plastic('#dedcd5'), [0, 0.004], 0.092, 0.074, 0.036, [[0.003, 0], [0, 0.003], [0, 0.009], [0.004, 0.0165], [0.012, 0.02], [0.0135, 0.0165]], { corners: 4, lid: plastic('#8c8b86') });
  facing(p, [0, 0.0695, -0.012], () => {
    shell(p, WHITE, [0, 0], 0.06, 0.112, 0.022, [[0.012, 0], [0.003, 0.004], [0, 0.011], [0, 0.017], [0.003, 0.0245], [0.011, 0.029]], { corners: 4 });
    b.lathe(p.paint(plastic('#c9c8c2')), [0, 0.0286, 0.004], [[0.0195, 0], [0.0185, 0.0014], [0, 0.0012]], 18);
    for (const [n, r] of [[1, 0], [6, 0.0062], [11, 0.0128]] as const) for (let i = 0; i < n; i++) dot(p, plastic('#3a3c3f'), [Math.cos(i / n * TAU) * r, 0.0303, 0.004 + Math.sin(i / n * TAU) * r], 0.0018, b.quality < 0.7 ? 4 : 5);
    lit(p, [0, 0.0296, -0.031], 0.0024); under(p, WHITE, [0, 0, 0], 0.036, 0.088, 0.01);
    for (const s of [-1, 1]) knob(p, plastic('#a9adb0'), [s * 0.0095, 0.0286, 0.0325], 0.0052, 0.0015);
  }, { pitch: 82 });
  b.place([0.017, 0.1195, -0.012], 0, () => b.lathe(p.paint(plastic('#c9c8c2')), [0, 0, 0], [[0.0068, 0], [0.0062, 0.008], [0.0052, 0.034], [0.0035, 0.0385], [0, 0.0395]], 9), { pitch: -8, roll: -4 });
}

/** A desk switch with three leads plugged in, their other ends lying loose before it. */
function netSwitch(p: Piece): void {
  const { b } = p, z = -0.012, pale = plastic('#dfddd6'), orange = plastic('#d9742a');
  block(p, plastic('#8f9598', 'paint'), [-0.085, 0.0012, -0.086], [0.085, 0.031, z], 0.0025);
  for (const x of [-0.07, 0.07]) for (const v of [-0.076, z - 0.01]) block(p, BLACK, [x - 0.005, 0, v - 0.005], [x + 0.005, 0.004, v + 0.005]);
  b.quad(p.paint(plastic('#2b2e31')), [-0.077, 0.008, z + 0.0006], [0.154, 0, 0], [0, 0.0185, 0], LOOSE);
  for (let i = 0; i < 8; i++) { const x = -0.069 + i * 0.0197; b.quad(p.paint(plastic('#a7a9a5')), [x - 0.0076, 0.0095, z + 0.0012], [0.0152, 0, 0], [0, 0.0125, 0], LOOSE); b.quad(p.paint(HOLE), [x - 0.0058, 0.0105, z + 0.0018], [0.0116, 0, 0], [0, 0.0095, 0], LOOSE); b.quad(p.paint([1, 4, 6].includes(i) ? GREEN : plastic('#4a4d4a'), [1, 4, 6].includes(i) ? 'led' : undefined), [x - 0.002, 0.0235, z + 0.0012], [0.004, 0, 0], [0, 0.002, 0], LOOSE); }
  for (const [i, skin, path] of [[1, pale, [[-0.055, 0.004, 0.034], [-0.085, 0.0026, 0.05], [-0.108, 0.0026, 0.03], [-0.115, 0.0026, 0.0]]], [4, pale, [[0.004, 0.004, 0.034], [-0.012, 0.0026, 0.054], [-0.045, 0.0026, 0.071]]], [6, orange, [[0.05, 0.004, 0.034], [0.066, 0.0026, 0.06], [0.1, 0.0026, 0.06], [0.112, 0.0026, 0.03], [0.09, 0.0056, 0.028], [0.07, 0.0076, 0.05], [0.058, 0.0026, 0.07]]]] as const) {
    const x = -0.069 + i * 0.0197, end = path.at(-1)! as Vec3, last = path.at(-2)! as Vec3, way = unit(subtract(end, last));
    plug(p, [x, 0.0152, z - 0.001], 0, skin);
    cord(p, skin, [[x, 0.0152, z + 0.022], [x, 0.013, z + 0.032], ...(path as unknown as Vec3[])], 0.0026, 3);
    plug(p, [end[0] + way[0] * 0.022, 0.0048, end[2] + way[2] * 0.022], Math.atan2(-way[0], -way[2]) * 360 / TAU, skin);
  }
}

/** A soil probe: a flat stake with two measuring tracks and a small sealed head. */
function soilProbe(p: Piece): void {
  const { b } = p;
  b.place([0.004, 0, 0], -27, () => {
    const side: Vec2[] = [[-0.06, 0.0105], [0.082, 0.0105], [0.118, 0.0015], [0.118, -0.0015], [0.082, -0.0105], [-0.06, -0.0105]];
    b.prism(p.paint(WHITE), side, 0.0036, 0.0068, LOOSE);
    for (const s of [-1, 1]) b.quad(p.paint(plastic('#a9a18a', 'brushedSteel')), [-0.055, 0.0073, s * 0.0055 + 0.0014], [0.138, 0, 0], [0, 0, -0.0028], LOOSE);
    b.polygon(p.paint(plastic('#8a7458', 'paper')), [[0.1, 0.0078, 0.0045], [0.118, 0.0078, 0.0013], [0.118, 0.0078, -0.0013], [0.096, 0.0078, -0.0062], [0.104, 0.0078, -0.001]], LOOSE);
    shell(p, plastic('#1f2123'), [-0.084, 0], 0.058, 0.034, 0.009, [[0.003, 0], [0, 0.003], [0, 0.0095], [0.0035, 0.013]], { corners: 4 });
    patch(p, plastic('#34373a'), [-0.086, 0.0135, 0], 0.03, 0.018, 0.005); dot(p, plastic('#dcdad3'), [-0.066, 0.0136, 0], 0.0018);
  });
}

/** A signal lamp: a ribbed green dome, burning, on a turned steel foot. */
function signalLamp(p: Piece): void {
  const { b } = p, steel = p.paint(STEEL);
  b.lathe(steel, [0, 0, 0], [[0.0455, 0], [0.046, 0.011], [0.0435, 0.0145], [0.0355, 0.016], [0.034, 0.034], [0.0365, 0.036], [0.036, 0.0415], [0.032, 0.042], [0.028, 0.0412]], 24);
  b.lathe(p.paint(plastic('#2fa35c', 'gloss'), 'led'), [0, 0.041, 0], [[0.0295, 0], [0.0295, 0.02], [0.021, 0.039], [0, 0.0485]], 14, 60);
  b.lathe(p.paint(plastic('#9fd9b4', 'gloss'), 'glass'), [0, 0.041, 0], [[0.0325, 0], [0.034, 0.013], [0.0322, 0.029], [0.0245, 0.0435], [0.0125, 0.0515], [0, 0.0535]], 16, 60);
  for (const a of [0.4, 2.5, 4.6]) knob(p, BLACK, [Math.cos(a) * 0.0405, 0.0145, Math.sin(a) * 0.0405], 0.0026, 0.001, 6);
}

/** Herbs in a long white planter with a light set into its rim. */
function planter(p: Piece): void {
  const { b, random } = p, leaves = (['#4f7f3a', '#6b9448', '#3e6c33'] as const).map((color) => p.paint(plastic(color, 'leaf'), 'thin'));
  shell(p, plastic('#e8e5dd', 'ceramic'), [0, 0], 0.224, 0.098, 0.04, [[0.013, 0], [0.01, 0.003], [0.001, 0.062], [0, 0.071], [0.002, 0.074], [0.0055, 0.0735], [0.0075, 0.064]], { corners: 4, lid: { finish: 'soil' } });
  facing(p, [0.052, 0.0605, 0.0485], () => { b.lathe(p.paint(plastic('#c7c5be')), [0, 0, 0], [[0.0082, -0.001], [0.0078, 0.002], [0.006, 0.0022]], 12); dot(p, plastic('#4fd07e', 'gloss'), [0, 0.0021, 0], 0.0062, 12, 'led'); }, { pitch: 82 });
  const herbs = b.quality < 0.7 ? 11 : 20;
  for (let i = 0; i < herbs; i++) {
    const z = (random() - 0.5) * 0.058, high = 0.03 + random() * 0.026, brush = leaves[i % 3]!;
    b.place([-0.09 + 0.18 * i / (herbs - 1) + (random() - 0.5) * 0.01, 0.062, z], random() * 360, () => {
      b.quad(brush, [-0.0009, 0, 0], [0.0018, 0, 0], [0, high, 0], LOOSE);
      for (let k = 0; k < 6; k++) { const t = 1 - (k >> 1) * 0.24, long = k < 2 ? 0.015 : 0.021, wide = long * 0.46, lift = long * (k < 2 ? 0.75 : 0.3); b.place([0, high * t, 0], k * 180 + (k >> 1) * 80, () => b.mesh(brush, [[0, 0, 0], [wide, lift, long * 0.48], [-wide, lift, long * 0.48], [0, lift * 0.75, long]], [[0, 3, 1], [0, 2, 3]], 60)); }
    }, { pitch: (random() - 0.5) * 16, roll: (random() - 0.5) * 16 });
  }
}

export const smallDevice = told(speaker, recorder, router, sensor, circuits, displays, monitor, netSwitch, soilProbe, signalLamp, planter);
