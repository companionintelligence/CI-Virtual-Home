import { PART, type MeshBuilder, type Surface, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import { SKY, type House, type HouseRoom } from '../../context';
import type { Stove } from '../../parts';
import { roofsOf, within } from '../../roofs/model';
import { LOOSE, mixed } from '../../site/parts/kit';
import { GLASS } from '../../shell/windows';
import { blend } from '../../surfaces';
import type { Side } from '../../types';
import { wallBehind } from '../against';
import { logFire } from '../hearth';
import { ceilingOver } from '../overhead';
import { pieceIn } from '../piece';

const PIPE = 0.075, /** From the middle of a tiled stove to its back. */ DEEP = 0.36, IRON: Surface = { finish: 'blackMetal', color: '#26282a' };

export function buildStove(house: House, f: Stove): void {
  const { b } = house, level = house.level(f.level), room = house.roomAt(level.id, ...f.at), { rot = 0, style = 'round', plate = style === 'tiled' ? 'tile' : 'slate' } = f;
  if (!room) { house.problem(`stove at ${f.at}: no room there`); return; }
  const piece = pieceIn(house, room, `stove ${f.at}`, { w: 0.6, h: 1.1, d: 0.5 }, { type: 'fireplace' }, ceilingOver(house, room, ...f.at) - room.floor), a = rot * Math.PI / 180;
  // One of tiles is built against its wall.
  const o: Vec2 = [Math.sin(a), Math.cos(a)], side: Side = Math.abs(o[0]) > Math.abs(o[1]) ? (o[0] > 0 ? 'W' : 'E') : o[1] > 0 ? 'N' : 'S', gap = style === 'tiled' ? wallBehind(house, level, f.at, side)?.gap : undefined, by = gap === undefined ? 0 : DEEP - gap, at: Vec2 = [f.at[0] + o[0] * by, f.at[1] + o[1] * by];
  let top = 0, back = 0;
  b.place([at[0], room.floor, at[1]], rot, () => {
    if (style !== 'tiled') under(b, room, plate, style);
    ({ top, back } = style === 'round' ? round(b, room, f.color ?? IRON.color!, piece) : style === 'box' ? box(b, room, f.color ?? IRON.color!, piece) : tiled(b, house, room, f, piece));
    house.luminaires.push({ zone: room.zone, kind: 'fire', position: b.toWorld([0, 0.62, 0.34]), lumens: 520, facing: [Math.sin(a), 0, Math.cos(a)] });
  });
  if (style !== 'tiled') pipe(house, room, [f.at[0] - Math.sin(a) * back, f.at[1] - Math.cos(a) * back], room.floor + top);
}

/** The plate that sparks fall on. */
function under(b: MeshBuilder, { zone }: HouseRoom, plate: NonNullable<Stove['plate']>, style: string): void {
  const x = style === 'round' ? 0.5 : 0.6, z0 = -0.42, z1 = 0.72, surface: Surface = plate === 'slate' ? { finish: 'roofSlate', color: '#4b5054' } : plate === 'steel' ? { finish: 'blackMetal', color: '#3a3d3f' } : plate === 'tile' ? { finish: 'ceramic', color: '#b9a58c' } : { finish: 'gloss', color: '#8fa09c' };
  b.box(b.batch(zone, plate === 'slate' ? { finish: 'honedStone', color: '#4b5054' } : surface), [-x, 0, z0], [x, 0.014, z1], { bevel: 0.004, bake: false, skip: ['B'] });
}

type Piece = ReturnType<typeof pieceIn>;
interface Stands { top: number; back: number }
/** A door of glass in an iron frame, with a handle of wound steel. */
function door(b: MeshBuilder, room: HouseRoom, x: number, y0: number, y1: number, z: number, glassAt = z - 0.012): void {
  const iron = b.batch(room.zone, IRON), steel = b.batch(room.zone, { finish: 'brushedSteel', color: '#a9adad' }), t = 0.034;
  for (const [p, q, r, s] of [[-x, y0, x, y0 + t], [-x, y1 - t, x, y1], [-x, y0 + t, -x + t, y1 - t], [x - t, y0 + t, x, y1 - t]] as const) b.box(iron, [p, q, z - 0.03], [r, s, z], { ...LOOSE, bevel: 0.004 });
  b.quad(b.batch(room.zone, GLASS, 'glass', false), [-x + t, y0 + t, glassAt], [2 * (x - t), 0, 0], [0, y1 - y0 - 2 * t, 0], LOOSE);
  b.cylinder(steel, [x - 0.017, (y0 + y1) / 2 - 0.05, z + 0.03], [x - 0.017, (y0 + y1) / 2 + 0.09, z + 0.03], 0.009, { segments: 8 }); b.cylinder(steel, [x - 0.017, (y0 + y1) / 2 + 0.06, z - 0.002], [x - 0.017, (y0 + y1) / 2 + 0.06, z + 0.03], 0.006, { segments: 6 });
}
/** The chamber behind the door, black, with a small fire of logs. */
function chamber(b: MeshBuilder, room: HouseRoom, piece: Piece, x: number, y0: number, y1: number, z0: number, z1: number, wide: number): void {
  const soot = b.batch(room.zone, { finish: 'plastic', color: '#2a2320' }), P = (px: number, y: number, z: number): Vec3 => [px, y, z];
  b.polygon(soot, [P(-x, y0, z0), P(x, y0, z0), P(x, y1, z0), P(-x, y1, z0)], { bake: false }); b.polygon(soot, [P(-x, y0, z1), P(-x, y0, z0), P(-x, y1, z0), P(-x, y1, z1)], { bake: false }); b.polygon(soot, [P(x, y0, z0), P(x, y0, z1), P(x, y1, z1), P(x, y1, z0)], { bake: false });
  b.polygon(soot, [P(-x, y0, z1), P(x, y0, z1), P(x, y0, z0), P(-x, y0, z0)], { bake: false }); b.polygon(soot, [P(-x, y1, z0), P(x, y1, z0), P(x, y1, z1), P(-x, y1, z1)], { bake: false });
  const scale = wide / 0.62;
  b.place([0, y0, (z0 + z1) / 2], 0, () => logFire(piece, 0, 0, 0.62), { scale });
}

function round(b: MeshBuilder, room: HouseRoom, color: string, piece: Piece): Stands {
  const R = 0.24, H = 1.12, y0 = 0.46, y1 = 0.98, zone = room.zone, body = b.batch(zone, { finish: 'blackMetal', color }), iron = b.batch(zone, IRON), n = 32, open = 0.62;
  b.cylinder(iron, [0, 0.012, 0], [0, 0.05, 0], R - 0.02, { segments: n });
  const at = (t: number, y: number, r = R): Vec3 => [Math.sin(t) * r, y, Math.cos(t) * r];
  // A drum around a chamber that is open to the front.
  const side = (y: number, z: number, from: number, to: number): void => { const count = Math.max(2, Math.round((to - from) / (2 * Math.PI) * n)); for (let k = 0; k < count; k++) { const p = from + (to - from) * k / count, q = from + (to - from) * (k + 1) / count; b.polygon(body, [at(p, y), at(q, y), at(q, z), at(p, z)], { bake: false }); } };
  side(0.05, y0, 0, 2 * Math.PI); side(y1, H - 0.03, 0, 2 * Math.PI); side(y0, y1, open, 2 * Math.PI - open);
  b.lathe(body, [0, 0, 0], [[R, H - 0.03], [R + 0.012, H - 0.026], [R + 0.012, H - 0.006], [R + 0.006, H], [0, H]], n);
  chamber(b, room, piece, Math.sin(open) * R - 0.004, y0, y1, -0.13, Math.cos(open) * R + 0.004, 0.32);
  const pane = b.batch(zone, GLASS, 'glass', false), steps = 6;
  for (let k = 0; k < steps; k++) { const p = -open + 2 * open * k / steps, q = -open + 2 * open * (k + 1) / steps; b.polygon(pane, [at(p, y0), at(q, y0), at(q, y1), at(p, y1)], { bake: false }); }
  for (const y of [y0, y1 - 0.022]) b.tube(iron, Array.from({ length: 9 }, (_, k) => at(-open + 2 * open * k / 8, y + 0.011, R + 0.004)), 0.013, { segments: 6 });
  for (const s of [-1, 1]) b.box(iron, [s * Math.sin(open) * R - 0.013, y0, Math.cos(open) * R - 0.012], [s * Math.sin(open) * R + 0.013, y1, Math.cos(open) * R + 0.014], { ...LOOSE, bevel: 0.004 });
  const steel = b.batch(zone, { finish: 'brushedSteel', color: '#a9adad' }); b.cylinder(steel, [at(open, 0)[0] + 0.012, 0.66, at(open, 0)[2] + 0.034], [at(open, 0)[0] + 0.012, 0.8, at(open, 0)[2] + 0.034], 0.009, { segments: 8 });
  // The store for logs under it shows as a dark slot.
  b.box(b.batch(zone, { finish: 'plastic', color: '#1b1a19' }), [-0.12, 0.13, R - 0.03], [0.12, 0.38, R - 0.006], LOOSE); for (const y of [0.115, 0.38]) b.box(iron, [-0.13, y, R - 0.034], [0.13, y + 0.012, R + 0.004], LOOSE);
  b.occluder([-R * 0.8, 0, -R * 0.8], [R * 0.8, H, R * 0.8]); b.collider([-R, 0, -R], [R, H, R]);
  return { top: H, back: 0 };
}

function box(b: MeshBuilder, room: HouseRoom, color: string, piece: Piece): Stands {
  const X = 0.33, Z = 0.21, y0 = 0.2, H = 0.78, zone = room.zone, body = b.batch(zone, { finish: 'blackMetal', color }), iron = b.batch(zone, IRON), d0 = y0 + 0.09, d1 = H - 0.09;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cylinder(iron, [sx * (X - 0.03), 0.01, sz * (Z - 0.03)], [sx * (X - 0.05), y0, sz * (Z - 0.05)], 0.017, { segments: 8 });
  b.box(body, [-X, y0, -Z], [X, d0, Z], { ...LOOSE, bevel: 0.006 }); b.box(body, [-X, d1, -Z], [X, H, Z], { ...LOOSE, bevel: 0.006 }); b.box(body, [-X - 0.015, H, -Z - 0.015], [X + 0.015, H + 0.022, Z + 0.02], { ...LOOSE, bevel: 0.007 });
  for (const s of [-1, 1]) b.box(body, [s > 0 ? X - 0.05 : -X, d0, -Z], [s > 0 ? X : -X + 0.05, d1, Z], { ...LOOSE, skip: ['T', 'B'] });
  b.box(body, [-X + 0.05, d0, -Z], [X - 0.05, d1, -Z + 0.03], { ...LOOSE, skip: ['T', 'B', 'E', 'W'] });
  chamber(b, room, piece, X - 0.051, d0, d1, -Z + 0.031, Z, 0.5); door(b, room, X - 0.035, d0 - 0.015, d1 + 0.015, Z + 0.026);
  b.cylinder(iron, [-0.05, y0 + 0.04, Z], [-0.05, y0 + 0.04, Z + 0.02], 0.02, { segments: 12 });
  // A kettle keeps warm on it.
  const pot = b.batch(zone, { finish: 'gloss', color: '#5d7a73' }); b.lathe(pot, [-0.17, H + 0.022, 0.02], [[0.075, 0], [0.09, 0.02], [0.088, 0.07], [0.06, 0.115], [0.03, 0.125], [0, 0.128]], 20); b.lathe(iron, [-0.17, H + 0.148, 0.02], [[0.006, 0], [0.012, 0.012], [0, 0.022]], 10); b.tube(iron, [[-0.245, H + 0.12, 0.02], [-0.22, H + 0.2, 0.02], [-0.12, H + 0.2, 0.02], [-0.095, H + 0.12, 0.02]], 0.006, { segments: 6, smooth: 3 }); b.tube(pot, [[-0.09, H + 0.07, 0.02], [-0.05, H + 0.11, 0.02], [-0.035, H + 0.135, 0.02]], 0.012, { segments: 7 });
  b.occluder([-X, y0, -Z], [X, H, Z]); b.collider([-X, 0, -Z], [X, H, Z]);
  return { top: H + 0.022, back: 0.06 };
}

/** A tall stove of glazed tiles on a plinth, warm for a day after one fire, with a bench along the wall. */
function tiled(b: MeshBuilder, house: House, room: HouseRoom, { color = '#5f7f74', h = 2.1, bench = 0 }: Stove, piece: Piece): Stands {
  const X = 0.46, Z = DEEP, zone = room.zone, high = Math.min(h, piece.ceiling - 0.12), tile = mixed(b, zone, { finish: 'gloss', color }, house.random(`tiles ${room.name}`), 0.07), joint = b.batch(zone, { finish: 'stucco', color: blend(color, '#cfc8b8', 0.7) }), stone = b.batch(zone, { finish: 'honedStone', color: '#b8ad9b' }), y0 = 0.5, d0 = 0.56, d1 = 0.92, D = 0.235;
  const clad = (x0: number, x1: number, a: number, c: number, z: number, turn: number, hole: boolean): void => {
    const n = Math.max(1, Math.round((x1 - x0) / 0.2)), rows = Math.max(1, Math.round((c - a) / 0.2)), w = (x1 - x0) / n, t = (c - a) / rows;
    b.place([0, 0, 0], turn, () => { for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) { const px = x0 + i * w, py = a + k * t; if (hole && px + w > -D - 0.03 && px < D + 0.03 && py + t > d0 - 0.03 && py < d1 + 0.03) continue; b.box(tile(), [px + 0.003, py + 0.003, z - 0.004], [px + w - 0.003, py + t - 0.003, z + 0.012], { ...LOOSE, bevel: 0.006 }); } });
  };
  b.box(stone, [-X - 0.03, 0, -Z], [X + 0.03, 0.12, Z + 0.03], { bevel: 0.008, bake: false, skip: ['B'] }); b.box(joint, [-X, 0.12, -Z], [X, y0, Z], { ...LOOSE, skip: ['B', 'T'] }); b.box(stone, [-X - 0.035, y0 - 0.05, -Z], [X + 0.035, y0, Z + 0.035], { ...LOOSE, bevel: 0.012 });
  // Its body stands back above the shelf, around the mouth of the fire.
  const x = X - 0.03, z = Z - 0.03;
  for (const [p, q, r, s] of [[-x, y0, x, d0 - 0.02], [-x, d1 + 0.02, x, high], [-x, d0 - 0.02, -D - 0.02, d1 + 0.02], [D + 0.02, d0 - 0.02, x, d1 + 0.02]] as const) b.box(joint, [p, q, -Z], [r, s, z], { ...LOOSE, skip: ['B', 'T'] });
  chamber(b, room, piece, D + 0.02, d0 - 0.02, d1 + 0.02, -0.02, z, 0.42); door(b, room, D + 0.03, d0 - 0.03, d1 + 0.03, z + 0.03);
  clad(-X + 0.002, X - 0.002, 0.13, y0 - 0.055, Z, 0, false); clad(-x, x, y0 + 0.005, high - 0.1, z, 0, true);
  for (const turn of [90, 270]) { clad(-Z + 0.002, Z - 0.002, 0.13, y0 - 0.055, X, turn, false); clad(turn === 90 ? -z : -Z, turn === 90 ? Z : z, y0 + 0.005, high - 0.1, x, turn, false); }
  b.sweep(stone, [[-0.1, 0], [0.055, 0], [0.05, -0.03], [0.022, -0.05], [0.012, -0.09], [0, -0.09]], [[-x, high, -Z], [-x, high, z], [x, high, z], [x, high, -Z]], { caps: false });
  b.polygon(stone, [[-x - 0.05, high, z + 0.05], [x + 0.05, high, z + 0.05], [x + 0.05, high, -Z], [-x - 0.05, high, -Z]], { bake: false });
  if (bench > 0) { const q = -X - bench; b.box(joint, [q, 0, -Z], [-X, 0.4, 0.12], { ...LOOSE, skip: ['B', 'T', 'E'] }); clad(q + 0.004, -X, 0.02, 0.39, 0.12, 0, false); b.box(stone, [q - 0.02, 0.4, -Z], [-X, 0.45, 0.16], { bevel: 0.012, bake: false }); b.collider([q, 0, -Z], [-X, 0.45, 0.14]); }
  b.occluder([-x, 0, -Z], [x, high, z]); b.collider([-X, 0, -Z], [X, high, Z]);
  return { top: high, back: 0 };
}

/** The pipe from a stove up through every room over it and the roof, with a hood. */
function pipe(house: House, room: HouseRoom, [x, z]: Vec2, from: number): void {
  const { b } = house, over = roofsOf(house).filter((m) => m.plate > room.floor + 1.5 && within(m.over, x, z)).sort((p, q) => q.top(x, z) - p.top(x, z))[0], end = over ? over.top(x, z) : null;
  let y = from, own: HouseRoom | null = room;
  while (own) {
    // Through the room's air, with a collar where it goes into the ceiling.
    const lid = Math.min(ceilingOver(house, own, x, z), end ?? Infinity), iron = b.batch(own.zone, IRON);
    b.cylinder(iron, [x, y - 0.02, z], [x, lid + 0.03, z], PIPE, { segments: 18, bevel: 0 });
    for (let v = y + 0.9; v < lid - 0.3; v += 0.95) b.cylinder(iron, [x, v, z], [x, v + 0.022, z], PIPE + 0.004, { segments: 18 });
    b.lathe(iron, [x, lid - 0.05, z], [[PIPE + 0.004, 0], [PIPE + 0.05, 0.045], [PIPE + 0.052, 0.052]], 18);
    const above = house.levels.filter((l) => l.floor > lid - 0.05).sort((p, q) => p.floor - q.floor)[0], next: HouseRoom | null = above ? house.roomAt(above.id, x, z) : null;
    if (!next || next.floor < lid - 0.05 || (end !== null && next.floor > end)) break;
    y = next.floor; own = next;
    b.collider([x - PIPE, y, z - PIPE], [x + PIPE, y + 2, z + PIPE]);
  }
  if (!over || end === null) { house.problem(`stove in ${room.name}: no roof over its pipe`); return; }
  const { part } = b, steel = b.batch(SKY, { finish: 'brushedSteel', color: '#8e9496' }), lead = b.batch(SKY, { finish: 'aluminium', color: '#5e6467' }), lean = over.faceAt(x, z).tan, tall = Math.max(end + 0.75, Math.min(over.type === 'flat' ? end + 0.9 : over.top((over.walls.x0 + over.walls.x1) / 2, (over.walls.z0 + over.walls.z1) / 2) + 0.5, end + 1.9)), r = 0.1;
  b.part = PART.lid;
  b.cylinder(steel, [x, end - 0.12, z], [x, tall, z], r, { segments: 20, bevel: 0 });
  b.lathe(lead, [x, end, z], [[r + 0.13 + lean * 0.06, -(r + 0.1) * lean - 0.01], [r + 0.05, 0.05 + lean * 0.08], [r + 0.006, 0.14 + lean * 0.1]], 20);
  for (const k of [0, 1, 2]) { const a = k * 2.1; b.cylinder(steel, [x + Math.cos(a) * r * 0.9, tall - 0.02, z + Math.sin(a) * r * 0.9], [x + Math.cos(a) * r * 0.9, tall + 0.09, z + Math.sin(a) * r * 0.9], 0.006, { segments: 5 }); }
  b.lathe(steel, [x, tall + 0.08, z], [[0, 0.005], [r + 0.07, 0], [r + 0.07, 0.008], [0, 0.08]], 20); b.cylinder(steel, [x, tall - 0.05, z], [x, tall - 0.02, z], r + 0.008, { segments: 20 });
  b.part = part;
}
