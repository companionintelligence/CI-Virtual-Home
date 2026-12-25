import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { blend } from '../../../house/surfaces';
import type { Piece, PieceSet } from '../../kit';
import { APRON, baseCabinets, bayPlan, counterSurface, counterThickness, door, drawer, edgeOf, FRONT, front, GAP, grip, holeOf, joinery, joinerySurface, OVERHANG, RECESS, rowTop, sinkIn, slats, TOE, TOE_BACK, TOP, unitTop, worktop, type CabinetRun, type Joinery, type Rect4, type SinkCut } from './joinery';
import { classic, drain, kitchenTap } from './metalwork';
import { bend, between, loft, outward, pickOf, rounded, type Ring } from './shapes';
import { bottle, bowl, farBowl, farMug, farTumbler, fruits, glaze, jar, mug } from './tableware';

/** Runs `build` as something not worth drawing from across the street. */
function detail(p: Piece, build: () => void): void { const was = p.b.small; p.b.small = true; try { build(); } finally { p.b.small = was; } }

/** The five boards of an open-fronted box, `t` thick; its inside faces are painted `inner`. */
function openBox(p: Piece, outer: Brush, inner: Brush, [x0, y0, x1, y1]: Rect4, z0: number, z1: number, t = 0.018): void {
  const { b } = p;
  b.box(outer, [x0, y0, z0], [x0 + t, y1, z1], { skip: ['N', 'E'], occlude: false }); b.box(outer, [x1 - t, y0, z0], [x1, y1, z1], { skip: ['N', 'W'], occlude: false });
  b.box(outer, [x0 + t, y1 - t, z0], [x1 - t, y1, z1], { skip: ['N', 'B', 'E', 'W'], occlude: false }); b.box(outer, [x0 + t, y0, z0], [x1 - t, y0 + t, z1], { skip: ['N', 'T', 'E', 'W'], occlude: false });
  b.quad(outer, [x1, y0, z0], [x0 - x1, 0, 0], [0, y1 - y0, 0], { bake: false });
  const d = z1 - z0 - 0.006;
  b.quad(inner, [x0 + t, y0 + t, z0 + 0.006], [x1 - x0 - 2 * t, 0, 0], [0, y1 - y0 - 2 * t, 0]);
  b.quad(inner, [x0 + t, y0 + t, z1], [0, 0, -d], [0, y1 - y0 - 2 * t, 0]); b.quad(inner, [x1 - t, y0 + t, z0 + 0.006], [0, 0, d], [0, y1 - y0 - 2 * t, 0]);
  b.quad(inner, [x0 + t, y0 + t, z1], [x1 - x0 - 2 * t, 0, 0], [0, 0, -d]); b.quad(inner, [x0 + t, y1 - t, z0 + 0.006], [x1 - x0 - 2 * t, 0, 0], [0, 0, d]);
  b.occluder([x0, y0, z0], [x1, y1, z0 + 0.012]); b.occluder([x0, y0, z0], [x0 + t, y1, z1]); b.occluder([x1 - t, y0, z0], [x1, y1, z1]);
}

/** A stack of plates seen as one ridged pile. */
function plates(p: Piece, brush: Brush, at: Vec3, r: number, count: number): void {
  const profile: Vec2[] = [[r * 0.6, 0]];
  for (let i = 0; i < count; i++) { const y = 0.012 + i * 0.0085; profile.push([r * (0.985 + 0.015 * p.random()), y], [r * 0.92, y + 0.004]); }
  p.b.lathe(brush, at, [...profile, [r * 0.62, 0.008 + count * 0.0085], [0, 0.007 + count * 0.0085]], 12, 30);
}
/** One shelf's worth of crockery between two uprights. */
function crockery(p: Piece, [x0, x1]: Vec2, y: number, z: number, room: number): void {
  const { b } = p, w = x1 - x0, set = p.paint(glaze(pickOf(['#f1eee6', '#e9e4d8', '#dfe4e2'], p.random()))), other = p.paint(glaze(blend(p.palette.accent, '#e8e2d4', 0.45))), kind = p.random(), mid = (x0 + x1) / 2;
  if (kind < 0.3) { plates(p, set, [x0 + w * 0.3, y, z], Math.min(0.125, w * 0.28), 3 + Math.floor(p.random() * 3)); if (w > 0.26) farBowl(b, other, [x0 + w * 0.76, y, z], Math.min(0.07, w * 0.19), 0.055, 2); }
  else if (kind < 0.55) { const n = Math.max(2, Math.floor(w / 0.102)); for (let i = 0; i < n; i++) farMug(b, i % 3 === 1 ? other : set, [x0 + w * (i + 0.5) / n, y, z + between(p, -0.02, 0.03)], 0.034, 0.086, between(p, -60, 60)); }
  else if (kind < 0.8) { const n = Math.max(2, Math.floor(w / 0.084)); for (let i = 0; i < n; i++) for (const back of n > 3 ? [0.5] : [0, 1]) farTumbler(p, [x0 + w * (i + 0.5) / n, y, z + 0.045 - back * 0.085], 0.032, Math.min(room - 0.04, 0.118)); }
  else { jar(b, set, p.paint({ finish: 'oak', color: '#a67c50' }), [mid - w * 0.22, y, z], Math.min(0.05, w * 0.16), Math.min(room - 0.05, 0.16), 12); farBowl(b, other, [mid + w * 0.2, y, z], Math.min(0.085, w * 0.24), 0.075); }
}

/** A framed glass door; its bars follow the house's style. */
function glassDoor(j: Joinery, r: Rect4, z: number, hinge: 'left' | 'right'): void {
  const { p, p: { b }, face } = j, [x0, y0, x1, y1] = [r[0] + GAP / 2, r[1] + GAP / 2, r[2] - GAP / 2, r[3] - GAP / 2], old = classic(p), rail = old ? 0.052 : 0.03, back = z - FRONT, path: Vec3[] = [[x0, y0, back], [x1, y0, back], [x1, y1, back], [x0, y1, back]];
  b.sweep(face, [[-rail, 0.002], [-rail, FRONT - 0.005], [-rail + 0.005, FRONT], [-0.002, FRONT], [0, FRONT - 0.002], [0, 0.002]], path, { closed: true, up: [0, 0, 1] });
  b.quad(p.paint({ finish: 'steel', color: '#cfdcd8' }, 'glass'), [x0 + rail - 0.004, y0 + rail - 0.004, back + 0.01], [x1 - x0 - 2 * rail + 0.008, 0, 0], [0, y1 - y0 - 2 * rail + 0.008, 0], { bake: false });
  if (old) {
    const bar: Vec2[] = [[-0.008, -0.004], [-0.008, 0.002], [-0.004, 0.006], [0.004, 0.006], [0.008, 0.002], [0.008, -0.004]], mid = (x0 + x1) / 2, at = back + 0.012;
    if (x1 - x0 > 0.3) b.sweep(face, bar, [[mid, y0 + rail, at], [mid, y1 - rail, at]], { up: [0, 0, 1], caps: false });
    for (const k of [1 / 3, 2 / 3]) b.sweep(face, bar, [[x0 + rail, y0 + (y1 - y0) * k, at], [x1 - rail, y0 + (y1 - y0) * k, at]], { up: [0, 0, 1], caps: false });
  }
  grip(j, j.door === 'none' || j.door === 'lip' ? 'bar' : j.door, hinge === 'left' ? x1 - rail / 2 : x0 + rail / 2, y0 + 0.11, z, 'y', 0.12);
}

/** A stepped moulding along the top of a tall or wall unit, returning to the wall at both ends. */
function crown(p: Piece, brush: Brush, x0: number, x1: number, y: number, back: number, face: number, high = 0.05): void {
  p.b.sweep(brush, [[-0.012, high], [0.034, high], [0.034, high * 0.84], [0.03, high * 0.8], [0.016, high * 0.34], [0.006, high * 0.2], [0.004, 0], [-0.012, 0]], [[x0, y, back], [x0, y, face], [x1, y, face], [x1, y, back]], {});
  p.b.quad(brush, [x0, y + high - 0.002, face], [x1 - x0, 0, 0], [0, 0, back - face], { bake: false });
}

/** Tall fronts over a plinth, in `columns`, split into rows at the given heights. */
function tall(p: Piece, columns: number, rows: readonly number[], color?: string): void {
  const { b, w, h, d } = p, j = joinery(p, color), old = classic(p), z = d / 2 - (old ? 0.034 : 0), back = -d / 2, body = z - FRONT - 0.001, foot = 0.08, trim = old ? 0.05 : 0, top = h - trim, x0 = -w / 2, stops = [foot + 0.002, ...rows.map((r) => foot + (top - foot) * r), top - 0.003];
  b.box(j.dark, [x0 + 0.002, 0, back + 0.02], [w / 2 - 0.002, foot + 0.01, body - 0.045], { skip: ['N', 'T', 'B'], occlude: false });
  b.box(j.face, [x0, foot, back], [w / 2, top, body], { skip: ['S'], upright: true });
  b.quad(j.dark, [x0, foot, body], [w, 0, 0], [0, top - foot, 0]);
  if (old) crown(p, j.face, x0, w / 2, top, back, z);
  for (let i = 0; i < columns; i++) for (let k = 0; k + 1 < stops.length; k++) {
    const r: Rect4 = [x0 + w * i / columns, stops[k]!, x0 + w * (i + 1) / columns, stops[k + 1]!], hinge = columns === 1 ? 'left' : i % 2 === 0 ? 'left' : 'right';
    door(j, r, z, hinge, stops[k + 1]! - stops[k]! > 1 ? 'tall' : stops[k]! > 1.2 ? 'high' : 'low');
  }
}

/** A counter stool with a dished seat, splayed legs and a ring for the feet. */
function stool(p: Piece, at: Vec3, turn: number, high = 0.66): void {
  const { b, palette } = p, seat = p.paint(palette.wood), leg = p.paint(classic(p) || palette.style === 'scandi' ? palette.wood : palette.metal);
  b.place(at, turn, () => {
    b.lathe(seat, [0, high - 0.036, 0], [[0, 0], [0.13, 0.001], [0.165, 0.01], [0.176, 0.024], [0.17, 0.035], [0.15, 0.036], [0.08, 0.026], [0, 0.024]], 24, 50);
    const foot = (k: number, y: number): Vec3 => { const a = (k + 0.5) * Math.PI / 2, r = 0.2 - 0.09 * y / high; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
    for (let k = 0; k < 4; k++) { b.tube(leg, [foot(k, 0), foot(k, high - 0.03)], 0.0135, { segments: 7, taper: (t) => 0.8 + 0.3 * t }); b.tube(leg, [foot(k, k % 2 ? 0.2 : 0.23), foot(k + 1, k % 2 ? 0.2 : 0.23)], 0.008, { segments: 6, caps: false }); }
    b.occluder([-0.15, high - 0.03, -0.15], [0.15, high, 0.15]);
  });
}

/** A steel or enamel bowl under an opening in a worktop, with its waste. */
export function sinkBowl(p: Piece, brush: Brush, hole: Ring, y: number, deep = 0.17): void {
  const r = Math.min(0.045, hole.z * 0.3), plug = Math.min(0.042, hole.z * 0.36), wall: Ring = { ...hole, y: y - deep + r, x: hole.x - 0.004, z: hole.z - 0.004, light: 0.7 }, floor: Ring = { ...wall, y: y - deep, x: wall.x - r, z: wall.z - r, light: 0.58 };
  loft(p.b, brush, [{ ...hole, y, x: hole.x + 0.006, z: hole.z + 0.006, light: 0.86 }, { ...hole, y: y - 0.004, x: hole.x + 0.002, z: hole.z + 0.002, light: 0.86 }, wall, ...rounded(wall, floor, 3), { ...floor, y: floor.y - 0.004, x: plug + 0.008, z: plug + 0.008, n: 2, light: 0.62 }, { ...floor, y: floor.y - 0.005, x: 0.0001, z: 0.0001, n: 2, light: 0.62 }], 32);
  drain(p, p.paint({ finish: 'chrome' }), [hole.cx ?? 0, floor.y - 0.0045, hole.cz ?? 0], plug);
}

function sinkRun(p: Piece): void {
  const { b, w, d, palette } = p, j = joinery(p), top = counterSurface(p), edge = edgeOf(d), back = -d / 2, face = edge - OVERHANG, y1 = TOP - counterThickness(top), cut = sinkIn(w, palette.style), { middle, notch: apron } = cut;
  const side = (w - middle) / 2, kind = apron ? 'apron' as const : 'sink' as const, sides = side > 0.7 ? 2 : 1;
  const flank = (mirrored: boolean): CabinetRun['bays'] => Array.from({ length: sides }, (_, i) => ({ w: side / sides, kind: i === (mirrored ? 0 : sides - 1) && side / sides > 0.34 ? 'drawers' as const : classic(p) ? 'drawer-door' as const : 'door' as const, hinge: mirrored ? 'right' as const : 'left' as const }));
  const bays: CabinetRun['bays'] = side > 0.17 ? [...flank(false), { w: middle, kind }, ...flank(true)] : apron && side > 0.01 ? [{ w: side, kind: 'post' }, { w: middle, kind }, { w: side, kind: 'post' }] : [{ w, kind }];
  baseCabinets(j, { x0: -w / 2, x1: w / 2, front: face, back, y1, bays });
  unitTop(p, top, [cut]);
  if (!apron) sinkBowl(p, p.paint({ finish: 'brushedSteel' }), holeOf(cut, back, TOP), y1);
  else {
    const sx = middle / 2 - GAP, sz = [back + 0.1, edge + 0.006] as const, clay = p.paint({ finish: 'porcelain', color: '#f3f0e8' }), mid = (sz[0] + sz[1]) / 2, half = (sz[1] - sz[0]) / 2, out: Ring = { y: y1 - APRON, x: sx - 0.002, z: half - 0.003, n: 26, cz: mid }, wall = 0.024;
    const lip: Ring = { ...out, y: y1 - 0.006, x: sx, z: half }, inner: Ring = { ...lip, x: sx - wall, z: half - wall, n: 14, light: 0.9 }, low: Ring = { ...inner, y: y1 - 0.17, x: sx - wall - 0.006, z: half - wall - 0.006, light: 0.74 }, floor: Ring = { ...low, y: y1 - 0.205, x: low.x - 0.035, z: low.z - 0.035, light: 0.66 };
    loft(b, clay, [{ ...out, x: 0.2, z: 0.15, n: 8 }, { ...out, x: out.x - 0.006, z: out.z - 0.006 }, { ...out, y: out.y + 0.008 }, lip, { ...lip, y: y1 - 0.0015, x: sx - 0.002, z: half - 0.002 }, { ...lip, y: y1, x: sx - 0.007, z: half - 0.007 }, { ...inner, y: y1, x: inner.x + 0.007, z: inner.z + 0.007 }, { ...inner, y: y1 - 0.006 }, low, ...rounded(low, floor, 3), { ...floor, y: floor.y - 0.006, x: 0.05, z: 0.05, n: 2 }, { ...floor, y: floor.y - 0.007, x: 0.0001, z: 0.0001, n: 2 }], 44);
    drain(p, p.paint({ finish: 'chrome' }), [0, floor.y - 0.0065, mid], 0.042);
  }
  kitchenTap(p, j.metal, [0, TOP, back + 0.07]);
}

/** An end of stone under a worktop of the same stone, `side` of it: its face runs on over the edge that the worktop has below, so both read as one. */
function fall(b: MeshBuilder, stone: Brush, side: number, [thick, end]: Vec2, [z0, z1]: Vec2, under: number): void {
  const x = [side * (end - thick), side * (end + 0.0004)];
  b.box(stone, [Math.min(...x), 0, z0], [Math.max(...x), under + 0.007, z1], { bevel: 0.003, skip: ['T', 'B'], upright: true });
}

function island(p: Piece): void {
  const { b, w, d, item, palette } = p, high = 0.94, thick = 0.06, stone = p.paint({ finish: 'honedStone', color: item.color ?? '#e4e1da' }), oak = palette.style === 'modern' || palette.style === 'scandi' || palette.style === 'mid-century' || palette.style === 'tropical';
  const seats = typeof item.stools === 'number' ? item.stools : 0, x = w / 2 - thick, knee = seats > 0 ? d / 2 - 0.3 : d / 2 - 0.03, back = -d / 2 + 0.03, cx = Math.min(0.45, w * 0.22), hole: Ring = { y: high, x: 0.21, z: 0.18, n: 9, cx, cz: -0.06 };
  worktop(p, { finish: 'honedStone', color: item.color ?? '#e4e1da' }, [-w / 2, -d / 2, w / 2, d / 2], high, { hole, thick, free: true });
  for (const s of [-1, 1]) fall(b, stone, s, [thick, w / 2], [-d / 2, d / 2], high - thick);
  // Cooks work from the back; the front is paneled for whoever sits there.
  const j = joinery(p, oak ? palette.wood.color : palette.cabinet.color), bays = [{ w: 1, kind: 'drawers' as const }, { w: 1, kind: 'drawers' as const }, { w: 1, kind: 'door' as const }, { w: 0.8, kind: 'door' as const, hinge: 'right' as const }];
  b.place([0, 0, 0], 180, () => baseCabinets(j, { x0: -x + 0.001, x1: x - 0.001, front: -back, back: -knee + FRONT, y1: high - thick, free: true, bays }));
  if (oak) slats(j, [-x + 0.001, TOE, x - 0.001, high - thick - 0.002], knee, 0.03, 0.012);
  else { const n = Math.round((2 * x) / 0.6); for (let i = 0; i < n; i++) front(j, [-x + 2 * x * i / n, TOE, -x + 2 * x * (i + 1) / n, high - thick - 0.002], knee, j.look === 'slab' ? 'slab' : 'shaker'); }
  sinkBowl(p, p.paint({ finish: 'brushedSteel' }), hole, high - thick);
  kitchenTap(p, j.metal, [cx, high, -0.06 - 0.18 - 0.05], 0.36, 0.2);
  hob(p, [-Math.min(0.4, w * 0.2), high, -0.05], 0.7, 0.48);
  for (let i = 0; i < seats; i++) stool(p, [(i - (seats - 1) / 2) * Math.min(0.62, (2 * x - 0.3) / seats), 0, d / 2 + 0.06], 180 + between(p, -14, 14));
}

/** An induction hob let into a worktop: black glass, its zones drawn on it. */
export function hob(p: Piece, [x, y, z]: Vec3, w: number, d: number): void {
  const { b } = p, glass = p.paint({ finish: 'gloss', color: '#121315' }), mark = p.paint({ finish: 'gloss', color: '#5b5e61' });
  b.box(glass, [x - w / 2, y, z - d / 2], [x + w / 2, y + 0.005, z + d / 2], { bevel: 0.002, skip: ['B'], occlude: false });
  const ring = (dx: number, dz: number, r: number): void => b.lathe(mark, [x + dx * w, y + 0.0052, z + dz * d], [[r, 0], [r - 0.003, 0.0001]], 24);
  ring(-0.31, -0.2, 0.075); ring(-0.31, 0.2, 0.1); ring(0.31, -0.2, 0.1); ring(0.31, 0.2, 0.075); ring(0, -0.08, 0.12);
  for (let i = 0; i < 5; i++) b.lathe(mark, [x + (i - 2) * 0.035, y + 0.0052, z + d * 0.42], [[0.006, 0], [0, 0.0001]], 8);
}

function breakfastBar(p: Piece): void {
  const { b, w, d } = p, j = joinery(p), top = counterSurface(p), thick = 0.04, end = 0.04, deep = Math.min(0.5, d * 0.62), back = -d / 2, slab = p.paint(top), knee = back + deep;
  worktop(p, top, [-w / 2, back, w / 2, d / 2], TOP, { thick, free: true });
  for (const s of [-1, 1]) fall(b, slab, s, [end, w / 2], [back + 0.02, d / 2 - 0.02], TOP - thick);
  b.place([0, 0, 0], 180, () => baseCabinets(j, { x0: -w / 2 + end, x1: w / 2 - end, front: -back - OVERHANG, back: -knee + FRONT, y1: TOP - thick, free: true, bays: bayPlan(j, w - 2 * end) }));
  const x = w / 2 - end - 0.001, n = Math.max(1, Math.round(2 * x / 0.62));
  if (j.look === 'slats') slats(j, [-x, TOE, x, TOP - thick - 0.002], knee, 0.03, 0.012); else for (let i = 0; i < n; i++) front(j, [-x + 2 * x * i / n, TOE, -x + 2 * x * (i + 1) / n, TOP - thick - 0.002], knee, j.look === 'slab' ? 'slab' : j.look === 'raised' ? 'raised' : 'shaker');
  const rail = knee + 0.1;
  b.cylinder(j.metal, [-x + 0.001, 0.2, rail], [x - 0.001, 0.2, rail], 0.0125, { segments: 10, caps: false });
  for (const s of [-1, 1]) outward(b, [s * x * 0.62, 0.2, knee], () => { b.lathe(j.metal, [0, 0, 0], [[0.02, 0], [0.02, 0.005], [0.008, 0.008], [0.008, 0.09]], 10); });
}

function cart(p: Piece): void {
  const { b, w, d } = p, steel = p.paint(p.palette.metal), wood = p.paint(p.palette.wood), top = 0.9, x = w / 2 - 0.035, z = d / 2 - 0.035, j = joinery(p, p.item.color ?? p.palette.cabinet.color);
  b.box(p.paint({ finish: 'oak', color: '#a9794c' }), [-w / 2, top - 0.035, -d / 2], [w / 2, top, d / 2], { bevel: 0.004 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.cylinder(steel, [sx * x, 0.075, sz * z], [sx * x, top - 0.035, sz * z], 0.0125, { segments: 8, caps: false });
    b.lathe(steel, [sx * x, 0.05, sz * z], [[0.006, 0], [0.016, 0.004], [0.017, 0.024], [0.0125, 0.03]], 8);
    b.cylinder(p.paint({ finish: 'rubber', color: '#26272a' }), [sx * x - 0.011, 0.028, sz * z + 0.012], [sx * x + 0.011, 0.028, sz * z + 0.012], 0.028, { segments: 12, bevel: 0 });
  }
  for (const y of [0.14, 0.48]) {
    b.box(wood, [-x - 0.012, y, -z - 0.012], [x + 0.012, y + 0.018, z + 0.012], { bevel: 0.003 });
    for (const s of [-1, 1]) b.tube(steel, [[-x, y + 0.07, s * z], [x, y + 0.07, s * z]], 0.0045, { segments: 6, caps: false });
  }
  b.box(j.face, [-x + 0.008, top - 0.165, -z], [x - 0.008, top - 0.036, z - 0.006], { occlude: false }); drawer(j, [-x + 0.012, top - 0.16, x - 0.012, top - 0.04], z + 0.012);
  b.tube(steel, bend([[w / 2, top - 0.05, -z * 0.7], [w / 2 + 0.055, top - 0.05, -z * 0.7], [w / 2 + 0.055, top - 0.05, z * 0.7], [w / 2, top - 0.05, z * 0.7]], 0.02, 2), 0.007, { segments: 7, caps: false });
  // A slatted crate below, a heap of plates and a bowl of fruit on the middle shelf.
  const crate = p.paint({ finish: 'pine', color: '#c39a66' }), cw = w * 0.36, at = -w * 0.18;
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.box(crate, [at - cw / 2, 0.165 + i * 0.058, s * d * 0.3 - 0.005], [at + cw / 2, 0.21 + i * 0.058, s * d * 0.3 + 0.005], { bevel: 0.002, occlude: false, bake: false });
  for (const s of [-1, 1]) b.box(crate, [at + s * cw / 2 - 0.006, 0.159, -d * 0.3], [at + s * cw / 2 + 0.006, 0.33, d * 0.3], { bevel: 0.002, bake: false });
  detail(p, () => { plates(p, p.paint(glaze('#efebe1')), [-w * 0.2, 0.498, 0], 0.125, 7); bowl(b, p.paint(glaze(blend(p.palette.accent, '#e8e2d4', 0.35))), [w * 0.2, 0.498, 0], 0.12, 0.085, 20); fruits(p, [w * 0.2, 0.498, 0], 0.115, 5, 0.085); bottle(b, p.paint({ finish: 'gloss', color: '#2c3a24' }), [w * 0.22, 0.158, -0.05], 0.037, 0.29); bottle(b, p.paint({ finish: 'gloss', color: '#3a2415' }), [w * 0.33, 0.158, 0.04], 0.037, 0.29); });
}

function wineRack(p: Piece): void {
  const { b, w, h, d } = p, wood = p.item.color ? joinerySurface(p.item.color) : p.palette.wood, oak = p.paint(wood), dark = p.paint({ finish: wood.finish, color: blend(wood.color ?? '#7a5a3c', '#120d08', 0.62) }), top = h - 0.028, t = 0.022, rows = 4, columns = Math.max(2, Math.round((w - 2 * t) / 0.125)), foot = 0.05, cellW = (w - 2 * t) / columns, cellH = (top - foot - t) / rows;
  b.box(oak, [-w / 2 - 0.012, top, -d / 2], [w / 2 + 0.012, h, d / 2 + 0.012], { bevel: 0.004 });
  openBox(p, oak, dark, [-w / 2, foot, w / 2, top], -d / 2, d / 2, t);
  b.box(dark, [-w / 2 + 0.03, 0, -d / 2 + 0.03], [w / 2 - 0.03, foot, d / 2 - 0.04], { skip: ['T', 'B'], occlude: false });
  for (let i = 1; i < rows; i++) b.box(oak, [-w / 2 + t, foot + t + i * cellH - 0.0125, -d / 2 + 0.01], [w / 2 - t, foot + t + i * cellH - 0.0005, d / 2 - 0.004], { skip: ['E', 'W', 'N'], occlude: false });
  for (let i = 1; i < columns; i++) b.box(oak, [-w / 2 + t + i * cellW - 0.006, foot + t, -d / 2 + 0.01], [-w / 2 + t + i * cellW + 0.006, top - t, d / 2 - 0.006], { skip: ['T', 'B', 'N'], occlude: false, upright: true });
  const glassy = ['#1c2618', '#22301c', '#2a1710'].map((color) => p.paint({ finish: 'gloss', color })), foils = ['#5d1a20', '#1e2430', '#b08d4a', '#2c2c2a'].map((color) => p.paint({ finish: 'gloss', color }));
  for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
    if (p.random() < 0.18) continue;
    const at: Vec3 = [-w / 2 + t + (c + 0.5) * cellW, foot + t + r * cellH + 0.0405, d / 2 - 0.028 + between(p, -0.012, 0.012)], body = pickOf(glassy, p.random()), foil = pickOf(foils, p.random());
    b.place(at, 0, () => { b.lathe(body, [0, -0.17, 0], [[0.0375, 0], [0.0365, 0.042], [0.019, 0.084], [0.0145, 0.105]], 12, 60); b.lathe(foil, [0, -0.17, 0], [[0.0152, 0.1], [0.0152, 0.158], [0.0172, 0.16], [0.0172, 0.168], [0, 0.17]], 8, 60); }, { pitch: 90 });
  }
}

/** A child's kitchen in painted wood: hob, oven, sink, cupboard and a shelf of pots. */
function playKitchen(p: Piece): void {
  const { b, w, h, d } = p, body = p.paint({ finish: 'paintedWood', color: p.item.color ?? '#e9e4da' }), accent = p.paint({ finish: 'paintedWood', color: p.palette.accent }), wood = p.paint({ finish: 'pine', color: '#cba36e' }), black = p.paint({ finish: 'gloss', color: '#1d1f22' }), steel = p.paint({ finish: 'brushedSteel' }), top = h * 0.55, z = d / 2 - 0.02, t = 0.018;
  b.box(body, [-w / 2, 0, -d / 2 + 0.02], [w / 2, top - 0.016, z], { bevel: 0.006, skip: ['B', 'T'] });
  const hole: Ring = { y: top, x: 0.1, z: 0.09, n: 4, cx: w * 0.24, cz: 0.01 };
  worktop(p, { finish: 'pine', color: '#cba36e' }, [-w / 2 - 0.01, -d / 2 + 0.01, w / 2 + 0.01, d / 2], top, { hole, thick: 0.022, free: true, columns: 24 });
  sinkBowl(p, steel, hole, top - 0.022, 0.07); b.tube(steel, [[w * 0.24, top, -0.13], [w * 0.24, top + 0.13, -0.13], [w * 0.24, top + 0.16, -0.09], [w * 0.24, top + 0.13, -0.05]], 0.008, { segments: 7, smooth: 3 });
  b.box(body, [-w / 2, top, -d / 2 + 0.01], [w / 2, h, -d / 2 + 0.028], { bevel: 0.005 }); b.box(wood, [-w / 2 + 0.02, h - 0.13, -d / 2 + 0.028], [w / 2 - 0.02, h - 0.112, -d / 2 + 0.16], { bevel: 0.004 });
  for (const s of [-1, 1]) b.box(body, [s < 0 ? -w / 2 : w / 2 - t, top, -d / 2 + 0.028], [s < 0 ? -w / 2 + t : w / 2, h, -d / 2 + 0.17], { bevel: 0.005 });
  for (const s of [-1, 1]) { b.lathe(black, [-w * 0.25 + s * 0.095, top + 0.0005, 0.01], [[0.074, 0], [0.074, 0.003], [0.07, 0.005], [0, 0.005]], 24); b.lathe(accent, [-w * 0.25 + s * 0.095, top + 0.0056, 0.01], [[0.05, 0], [0.046, 0.0002]], 22); }
  const fronts: readonly [number, number, boolean][] = [[-w / 2 + 0.02, -0.01, true], [0.01, w / 2 - 0.02, false]];
  for (const [x0, x1, oven] of fronts) {
    const y0 = 0.05, y1 = top - 0.12, mid = (x0 + x1) / 2;
    b.box(accent, [x0, y0, z], [x1, y1, z + 0.016], { bevel: 0.006, skip: ['N'] });
    if (oven) b.box(black, [x0 + 0.06, y0 + 0.07, z + 0.012], [x1 - 0.06, y1 - 0.09, z + 0.0185], { bevel: 0.003, skip: ['N'], occlude: false });
    if (oven) b.tube(wood, bend([[x0 + 0.06, y1 - 0.045, z + 0.014], [x0 + 0.06, y1 - 0.045, z + 0.046], [x1 - 0.06, y1 - 0.045, z + 0.046], [x1 - 0.06, y1 - 0.045, z + 0.014]], 0.016, 2), 0.009, { segments: 7, caps: false }); else outward(b, [x0 + 0.04, (y0 + y1) / 2 + 0.06, z + 0.016], () => b.lathe(wood, [0, 0, 0], [[0.007, 0], [0.007, 0.01], [0.019, 0.018], [0.017, 0.03], [0, 0.033]], 12));
    if (oven) for (let i = 0; i < 4; i++) outward(b, [x0 + (x1 - x0) * (i + 0.5) / 4, top - 0.068, z], () => { b.lathe(wood, [0, 0, 0], [[0.022, 0], [0.021, 0.016], [0.018, 0.02], [0, 0.021]], 14); b.box(accent, [-0.002, 0.0205, -0.017], [0.002, 0.0225, 0.004], { bake: false, occlude: false }); }); else b.box(wood, [mid - 0.12, top - 0.09, z], [mid + 0.12, top - 0.046, z + 0.008], { bevel: 0.003, skip: ['N'], occlude: false });
  }
  const shelf = h - 0.112;
  for (const [x, r, high, tone] of [[-w * 0.3, 0.05, 0.07, accent], [-w * 0.12, 0.04, 0.055, steel]] as const) { b.lathe(tone, [x, shelf, -d / 2 + 0.095], [[r * 0.96, 0], [r, 0.006], [r, high], [r * 1.04, high + 0.002], [r * 0.7, high + 0.016], [0, high + 0.02]], 18); b.lathe(wood, [x, shelf + high + 0.018, -d / 2 + 0.095], [[0.005, 0], [0.011, 0.01], [0, 0.018]], 10); }
  for (const x of [w * 0.12, w * 0.22, w * 0.32]) mug(b, x < w * 0.2 ? accent : body, [x, shelf, -d / 2 + 0.09], 0.026, 0.05, 30);
}

/** Shelves on rods from the ceiling: what a cupboard is where a window lies behind it. */
function hungShelves(p: Piece): void {
  const { b, w, h, d, ceiling } = p, top = counterSurface(p), wood = p.paint(top.finish === 'oak' ? top : p.palette.wood), metal = p.paint(p.palette.metal), back = -d / 2 + 0.06, front = Math.min(d / 2, back + 0.26), x = w / 2 - 0.06, n = Math.max(1, Math.round(w / 0.42)), levels = [0.05, 0.05 + h * 0.5], pairs = w > 1.4 ? [-x, 0, x] : [-x, x];
  for (const y of levels) b.box(wood, [-w / 2, y - 0.032, back], [w / 2, y, front], { bevel: 0.004 });
  detail(p, () => {
    for (const rx of pairs) for (const z of [back + 0.03, front - 0.03]) {
      b.cylinder(metal, [rx, levels[0]! - 0.05, z], [rx, ceiling, z], 0.0055, { segments: b.segments(8, 5), caps: false });
      for (const y of levels) b.cylinder(metal, [rx, y - 0.044, z], [rx, y - 0.032, z], 0.012, { segments: b.segments(10, 6) });
      b.cylinder(metal, [rx, ceiling - 0.007, z], [rx, ceiling, z], 0.024, { segments: b.segments(16, 8), bevel: 0.002 });
    }
    for (const y of levels) for (let i = 0; i < n; i++) crockery(p, [-w / 2 + w * i / n + 0.05, -w / 2 + w * (i + 1) / n - 0.05], y, (back + front) / 2, h * 0.5 - 0.05);
  });
}

/** What carries a worktop on to its neighbor: a slim cupboard where there is room for one, else a strip of front. */
function filler(p: Piece): void {
  const { b, w, d } = p, j = joinery(p), top = counterSurface(p), edge = edgeOf(d), back = -d / 2, z = edge - OVERHANG, y1 = TOP - counterThickness(top), x = w / 2;
  if (w >= 0.15 && p.item.blank !== true) baseCabinets(j, { x0: -x, x1: x, front: z, back, y1, bays: [{ w: 1, kind: 'door' }] });
  else {
    b.box(j.dark, [-x, 0, back + 0.02], [x, TOE + 0.01, z - FRONT - TOE_BACK - 0.001], { skip: ['N', 'T', 'B', 'E', 'W'], occlude: false });
    b.box(j.face, [-x, TOE + 0.002, back], [x, y1, z - 0.004], { skip: ['T', 'E', 'W'], upright: true });
  }
  unitTop(p, top);
}

/** The finished back of units that stand in the open. */
function counterBack(p: Piece): void {
  const { b, w } = p, j = joinery(p), back = -p.d / 2, z = back + FRONT, x = w / 2, n = Math.max(1, Math.round(w / 0.62)), y1 = TOP - counterThickness(counterSurface(p));
  b.box(j.face, [-x, 0, back], [x, TOE, z - 0.002], { skip: ['N', 'B'], occlude: false });
  if (j.look === 'slats') slats(j, [-x, TOE, x, y1 - 0.002], z + 0.012, 0.03, 0.012); else for (let i = 0; i < n; i++) front(j, [-x + w * i / n, TOE, -x + w * (i + 1) / n, y1 - 0.002], z, j.look);
}

export const cabinets: PieceSet = {
  'counter-filler': { size: [0.15, 0.9, 0.62], build: filler },
  'counter-back': { size: [1.8, 0.9, 0.04], build: counterBack },
  worktop: { size: [1.8, 0.03, 0.62], mount: 'top', build: (p) => rowTop(p, counterSurface(p), [-p.w / 2, -p.d / 2, p.w / 2, p.d / 2], p.h, p.item.cuts as readonly SinkCut[] | undefined, p.item.free === true) },
  'counter-run': { size: [1.8, 0.9, 0.62], build(p) {
    const { w, d } = p, j = joinery(p), top = counterSurface(p), edge = edgeOf(d);
    baseCabinets(j, { x0: -w / 2, x1: w / 2, front: edge - OVERHANG, back: -d / 2, y1: TOP - counterThickness(top), bays: bayPlan(j, w) });
    unitTop(p, top);
  } },
  'corner-run': { size: [0.62, 0.9, 0.62], build(p) {
    const { w, d } = p, j = joinery(p), top = counterSurface(p), edge = edgeOf(d), left = p.item.hand !== 'right';
    baseCabinets(j, { x0: -w / 2, x1: w / 2, front: edge - OVERHANG, back: -d / 2, y1: TOP - counterThickness(top), bays: [{ w: 1, kind: 'door', hinge: left ? 'left' : 'right' }] });
    unitTop(p, top);
  } },
  'sink-run': { size: [1.8, 0.9, 0.64], build: sinkRun },
  'upper-cabinets': { size: [1.2, 0.7, 0.37], mount: 'wall', mountY: 1.4, build(p) {
    if (p.item.open === true) { hungShelves(p); return; }
    const { b, w, h, d } = p, j = joinery(p), old = classic(p), z = d / 2 - (old ? 0.034 : 0), back = -d / 2, body = z - FRONT - 0.001, trim = old ? 0.05 : 0, top = h - trim, n = Math.max(1, Math.round(w / 0.42)), glazed = p.item.glass === true, x0 = -w / 2;
    if (glazed) {
      const pale = p.paint({ finish: 'paintedWood', color: blend(j.color, '#f3efe6', 0.6) }), levels = [0.018, ...[1 / 3, 2 / 3].map((k) => top * k)];
      openBox(p, j.face, pale, [x0, 0, w / 2, top], back, body);
      for (const y of levels.slice(1)) b.box(pale, [x0 + 0.019, y - 0.016, back + 0.007], [w / 2 - 0.019, y, body - 0.014], { skip: ['N', 'E', 'W'] });
      detail(p, () => { for (const [k, y] of levels.entries()) for (let i = 0; i < n; i++) crockery(p, [x0 + w * i / n + 0.03, x0 + w * (i + 1) / n - 0.03], y, (back + body) / 2 + 0.01, (levels[k + 1] ?? top - 0.02) - y - 0.02); });
    } else { b.box(j.face, [x0, 0, back], [w / 2, top, body], { skip: ['N', 'S'], upright: true, occlude: false }); b.quad(j.dark, [x0, 0, body], [w, 0, 0], [0, top, 0]); b.occluder([x0, 0, back], [w / 2, top, z - RECESS]); }
    if (old) { crown(p, j.face, x0, w / 2, top, back, z); b.box(j.face, [x0, -0.026, z - 0.03], [w / 2, 0, z - 0.012], { bevel: 0.002, occlude: false }); }
    for (let i = 0; i < n; i++) { const r: Rect4 = [x0 + w * i / n, 0.002, x0 + w * (i + 1) / n, top - 0.003], hinge = n === 1 || i < n / 2 ? 'left' : 'right'; if (glazed) glassDoor(j, r, z, hinge); else door(j, r, z, hinge, 'high'); }
  } },
  'tall-cabinet': { size: [0.8, 2, 0.49], build: (p) => tall(p, p.w > 0.6 ? Math.max(2, Math.round(p.w / 0.5)) : 1, p.h > 2.2 ? [0.82] : []) },
  pantry: { size: [0.9, 2.1, 0.62], build: (p) => tall(p, p.w >= 0.75 ? 2 : 1, [0.72]) },
  'kitchen-island': { size: [2.2, 0.94, 0.9], build: island, solid: ({ w, d }) => [{ min: [-w / 2, 0, -d / 2], max: [w / 2, 0.94, d / 2] }] },
  'breakfast-bar': { size: [1.8, 0.9, 0.77], build: breakfastBar },
  'kitchen-cart': { size: [0.77, 0.9, 0.45], build: cart },
  'wine-rack': { size: [0.5, 0.89, 0.32], build: wineRack },
  'play-kitchen': { size: [0.92, 0.96, 0.46], build: playKitchen },
};
