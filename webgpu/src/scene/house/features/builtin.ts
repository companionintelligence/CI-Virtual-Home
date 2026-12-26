import type { Brush, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../../furniture/kit';
import { casework } from '../../furniture/parts/a/cases';
import { furnishShelf, ornament } from '../../furniture/parts/a/fillers';
import { cabinet, slab, type CaseOptions } from '../../furniture/parts/a/joinery';
import { made, type Shop } from '../../furniture/parts/a/shape';
import { television } from '../../furniture/parts/c/television';
import { PIECES } from '../../furniture/registry';
import type { House, HouseLevel, HouseRoom } from '../context';
import { cased } from '../shell/doors';
import { skinOf } from '../shell/inside';
import { trimOf } from '../shell/joinery';
import { blend } from '../surfaces';
import type { BuiltinFeature, Side } from '../types';
import { crossing, wallBehind } from './against';
import { baysOf } from './bay';
import { benchFront, cushions, skirt } from './bench';
import { ceilingOver } from './overhead';
import { pieceIn } from './piece';

export interface Builtin { spec: BuiltinFeature; level: HouseLevel; room: HouseRoom; /** Middle of its back, on the wall's face. */ back: Vec2; turn: number; side: Side; w: number; h: number; d: number;
  /** Top of furniture that stands against the same wall, which a rack then hangs over. */ over: number;
}

const DEPTH: Record<BuiltinFeature['kind'], number> = { 'window-seat': 0.55, 'media-wall': 0.45, niche: 0.25, 'bookcase-wall': 0.38, 'wine-wall': 0.38 }, OLD = new Set<Piece['palette']['style']>(['farmhouse', 'cottage', 'craftsman', 'mediterranean']);
const PLINTH: Surface = { finish: 'paintedWood', color: '#1b1714' };

const known = new WeakMap<House, Builtin[]>();
/** Furniture that is part of the house, except the benches that a bay window makes for itself. */
export function builtinsOf(house: House): Builtin[] {
  let list = known.get(house);
  if (list) return list;
  const bays = baysOf(house);
  list = (house.spec.features ?? []).flatMap((f): Builtin[] => {
    if (f.type !== 'builtin' || bays.some((b) => b.seat === f)) return [];
    const level = house.level(f.level), [ax, az] = f.from, [cx, cz] = f.to, long = Math.hypot(cx - ax, cz - az), s = f.face === 'right' ? -1 : 1, way: Vec2 = [s * (cz - az) / long, -s * (cx - ax) / long], along = Math.abs(way[1]) > Math.abs(way[0]), side: Side = along ? (way[1] > 0 ? 'N' : 'S') : way[0] > 0 ? 'W' : 'E';
    const mid: Vec2 = [(ax + cx) / 2, (az + cz) / 2], gap = wallBehind(house, level, mid, side, 0.4)?.gap ?? 0, d = f.d ?? DEPTH[f.kind], axis = along ? 'x' : 'z', i = along ? 0 : 1, line = mid[1 - i]! + way[1 - i]! * (d / 2 - gap);
    // Its ends stop at the faces of the walls it was drawn into.
    let lo = Math.min(f.from[i], f.to[i]), hi = Math.max(f.from[i], f.to[i]);
    for (const [p, q] of crossing(house, level, axis, line)) { if (q > lo && p < lo + 0.2) lo = q; if (p < hi && q > hi - 0.2) hi = p; }
    // And at the boards around the windows and doors beside it.
    const face = mid[1 - i]! - way[1 - i]! * gap, boards = trimOf(house).casing.w + 0.025;
    for (const h of house.holes) {
      if (h.run.level !== level || h.run.side !== side || Math.abs(h.run.line - face) > 0.3 || !cased(house, h)) continue;
      const p = h.at - h.w / 2 - boards, q = h.at + h.w / 2 + boards;
      if (p < lo && q > lo && q < lo + 0.2) lo = q; if (q > hi && p < hi && p > hi - 0.2) hi = p;
    }
    const back: [number, number] = along ? [(lo + hi) / 2, mid[1] - way[1] * gap] : [mid[0] - way[0] * gap, (lo + hi) / 2], room = house.roomAt(level.id, back[0] + way[0] * (d + 0.1), back[1] + way[1] * (d + 0.1));
    if (!room) { house.problem(`${f.kind} at ${mid}: no room in front of it`); return []; }
    const clear = ceilingOver(house, room, back[0] + way[0] * d, back[1] + way[1] * d) - room.floor, usual = f.kind === 'window-seat' ? 0.45 : f.kind === 'media-wall' ? 2.2 : f.kind === 'niche' ? clear : clear - 0.2;
    const host = f.kind === 'wine-wall' ? under(room, back, way, hi - lo, d) : null;
    // A rack over a sideboard is no wider than the sideboard, and ends clear of a door that stands open against its wall.
    if (host) {
      const middle = back[i] + host.along * (along ? way[1] : -way[0]); let from = lo, to = hi;
      for (const leaf of house.leaves) {
        const off = [leaf.from, leaf.to].map((p) => (p[1 - i]! - back[1 - i]!) * way[1 - i]!), ends = [leaf.from[i], leaf.to[i]], near = Math.min(...ends) - 0.05, far = Math.max(...ends) + 0.05;
        if (Math.abs(leaf.y - room.floor) > 1 || Math.min(...off) > d || Math.max(...off) < 0 || far < from || near > to) continue;
        if (near + far < from + to) from = far; else to = near;
      }
      const wide = Math.min(host.w, to - from), at = Math.max(from + wide / 2, Math.min(to - wide / 2, middle));
      if (wide > 0.6) { [lo, hi] = [at - wide / 2, at + wide / 2]; back[i] = at; }
    }
    return [{ spec: f, level, room, back, turn: Math.atan2(way[0], way[1]) * 180 / Math.PI, side, w: hi - lo, h: f.kind === 'niche' ? Math.min(f.h ?? clear, clear) : Math.min(f.h ?? usual, clear - 0.02), d, over: host?.h ?? 0 }];
  });
  known.set(house, list);
  return list;
}

/** A sideboard or the like listed where a rack goes, pushed against the wall below it: its height, width and place along the wall. */
function under(room: HouseRoom, back: Vec2, way: Vec2, w: number, d: number): { h: number; w: number; along: number } | null {
  for (const item of room.spec.items ?? []) {
    const def = PIECES[item.type], iw = item.w ?? def?.size[0] ?? 0, id = item.d ?? def?.size[2] ?? 0, ih = item.h ?? def?.size[1] ?? 0, dx = item.at[0] - back[0], dz = item.at[1] - back[1], out = dx * way[0] + dz * way[1], along = dx * way[1] - dz * way[0];
    if (!def || (def.mount !== undefined && def.mount !== 'floor') || iw < 0.7 || ih < 0.5 || ih > 1.2 || out < 0 || out - id / 2 > d || Math.abs(along) > w / 2) continue;
    (item as { at: Vec2 }).at = [back[0] + way[0] * (id / 2 + 0.006) + way[1] * along, back[1] + way[1] * (id / 2 + 0.006) - way[0] * along];
    return { h: ih, w: iw, along };
  }
  return null;
}

export function buildBuiltins(house: House): void {
  const { b } = house;
  for (const { spec, room, back, turn, side, w, h, d, over } of builtinsOf(house)) {
    const { kind, color } = spec, piece = pieceIn(house, room, `${kind} ${back.map((v) => v.toFixed(2))}`, { w, h, d }, { type: kind, ...(color ? { color } : {}) }, h + 0.2), a = turn * Math.PI / 180;
    // Furniture has its back at -d/2.
    b.place([back[0] + Math.sin(a) * d / 2, room.floor, back[1] + Math.cos(a) * d / 2], turn, () => {
      if (kind === 'bookcase-wall') bookcase(piece);
      else if (kind === 'wine-wall') wine(piece, over);
      else if (kind === 'media-wall') media(piece);
      else if (kind === 'niche') { niche(piece, skinOf(house, room, side, side === 'N' || side === 'S' ? back[1] : back[0])); skirt(house, room.zone, [[-w / 2, 0, -d / 2], [-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2]]); }
      else seat(piece);
      if (over === 0) b.collider([-w / 2, 0, -d / 2], [w / 2, h, d / 2]);
    });
  }
}

/** A board along the foot, set back under a modern case and carried around an old one; and a cornice or a plain rail along the top. */
function dress(k: Shop, p: Piece, body: Brush, foot: number, crown: number): void {
  const { b } = k, { w, h, d } = p, x = w / 2, front = d / 2, old = OLD.has(p.palette.style), y = h - crown;
  if (old) {
    b.box(body, [-x - 0.004, 0, -front], [x + 0.004, foot, front + 0.01], { bevel: 0.004, skip: ['N', 'B'], occlude: false });
    b.box(body, [-x, y - 0.002, -front], [x, h, front - 0.004], { bevel: 0, skip: ['N', 'B'], occlude: false });
    const c = crown; b.sweep(body, [[-0.004, 0], [-0.004, c], [0.05, c], [0.05, c - 0.009], [0.042, c * 0.72], [0.03, c * 0.44], [0.014, c * 0.3], [0.014, c * 0.12], [0.004, 0]], [[-x, y, -front], [-x, y, front - 0.004], [x, y, front - 0.004], [x, y, -front]], { caps: false });
  } else {
    b.box(k.paint(PLINTH), [-x + 0.004, 0, -front], [x - 0.004, foot, front - 0.05], { bevel: 0, skip: ['N', 'B', 'T'], occlude: false });
    b.box(body, [-x, y, -front], [x, h, front - 0.004], { bevel: 0.002, skip: ['N'], occlude: false });
  }
}
/** Open rows as near `each` metres high as they fit. */
const rowsOf = (high: number, each: number, cells: number): CaseOptions['rows'] => { const n = Math.max(1, Math.round(high / each)); return Array.from({ length: n }, () => ({ h: high / n, cells, kind: 'open' as const })); };

/** Shelves of books up the wall, over cupboards where it is tall enough. */
const bookcase = made((k, p) => {
  const { w, h, d, palette: { style } } = p, old = OLD.has(style), set = casework(k, p, false), foot = old ? 0.1 : 0.06, crown = old ? 0.085 : 0.03, cells = Math.max(1, Math.round(w / 0.85)), low = h > 1.9 && (old || w > 1.2) ? 0.6 : 0, high = h - foot - crown;
  const bays = cabinet(k, { w, d }, foot, h - crown, { ...set, inset: old, rows: [...rowsOf(high - low, 0.345, cells), ...(low > 0 ? [{ h: low, cells: w / cells > 0.62 ? cells * 2 : cells, kind: 'door' as const }] : [])] });
  dress(k, p, set.body, foot, crown);
  // Not every shelf is a row of books.
  const roll = Math.floor(p.random() * 5);
  bays.forEach((bay, i) => { if (k.weight < 5600) furnishShelf(k, p, bay, bay.y0 < 0.3 ? 'baskets' : (['books', 'books', 'mixed', 'books', 'mixed'] as const)[(i + roll) % 5]!); });
});

const GLASS = ['#1b2413', '#1b2413', '#26301a', '#2b1a12', '#14181a'], FOIL = ['#5a1a22', '#23211f', '#7a6233', '#1d2b3a', '#6d6a64'];
/** Bottles lying in a grid of pigeonholes, over a counter with cupboards or over furniture as high as `over`. */
const wine = (p: Piece, over: number): void => made((k) => {
  const { b } = k, { w, h, d, palette, random } = p, set = casework(k, p, false), old = OLD.has(palette.style), counter = h > 1.6 && over === 0, y0 = counter ? 0.92 : over > 0 ? over + 0.38 : 0.08, crown = old ? 0.085 : 0.03, t = 0.022, deep = counter || over > 0 ? Math.min(d, 0.31) : d, back = -d / 2, front = back + deep;
  if (counter) {
    cabinet(k, { w, d }, 0.08, 0.89, { ...set, inset: old, rows: [{ h: 1, cells: Math.max(2, Math.round(w / 0.5)), kind: 'door' }] });
    slab(k, k.paint(palette.counter), [[w / 2, d / 2 + 0.015], [w / 2, back], [-w / 2, back], [-w / 2, d / 2 + 0.015]], 0.89, y0, { edge: 0.004, room: true, bottom: true });
    b.box(k.paint(PLINTH), [-w / 2 + 0.004, 0, back], [w / 2 - 0.004, 0.08, d / 2 - 0.05], { bevel: 0, skip: ['N', 'B', 'T'], occlude: false });
  } else if (over === 0) b.box(set.body, [-w / 2, 0, back], [w / 2, y0, d / 2 - 0.02], { bevel: 0, skip: ['N', 'B', 'T'], occlude: false });
  // A gap over the counter to stand glasses in.
  const y = y0 + (counter ? 0.36 : 0), top = h - crown, columns = Math.max(3, Math.round((w - 2 * t) / 0.128)), rows = Math.max(2, Math.round((top - y - t) / 0.128)), cw = (w - 2 * t) / columns, ch = (top - y - t) / rows;
  k.board(set.body, [-w / 2, y0, back], [-w / 2 + t, top, front], { upright: true, room: true }); k.board(set.body, [w / 2 - t, y0, back], [w / 2, top, front], { upright: true, room: true });
  b.box(set.body, [-w / 2 + t, y0, back], [w / 2 - t, top, back + 0.008], { bevel: 0, skip: ['N', 'T', 'B', 'E', 'W'], upright: true });
  k.board(set.body, [-w / 2 + t, y, back], [w / 2 - t, y + t, front], { skip: ['N', 'E', 'W'] });
  for (let i = 1; i < columns; i++) { const x = -w / 2 + t + cw * i; b.box(set.body, [x - 0.005, y + t, back], [x + 0.005, top, front - 0.006], { bevel: 0, skip: ['N', 'T', 'B'], bake: false, occlude: false, upright: true }); }
  for (let j = 1; j < rows; j++) { const v = y + t + ch * j; b.box(set.body, [-w / 2 + t, v - 0.005, back], [w / 2 - t, v + 0.005, front - 0.0075], { bevel: 0, skip: ['N', 'E', 'W'], bake: false, occlude: false }); }
  k.board(set.body, [-w / 2, top, back], [w / 2, h - (old ? 0.004 : 0), front], { skip: ['N'] });
  if (old) { const c = crown; b.sweep(set.body, [[-0.004, 0], [-0.004, c], [0.05, c], [0.05, c - 0.009], [0.042, c * 0.72], [0.03, c * 0.44], [0.014, c * 0.3], [0.014, c * 0.12], [0.004, 0]], [[-w / 2, top, back], [-w / 2, top, front], [w / 2, top, front], [w / 2, top, back]], { caps: false }); }
  // Two thirds of the holes are taken; the shade inside them hides where the bottles end.
  b.quad(k.paint({ finish: 'paint', color: blend(p.item.color ?? '#5b4636', '#0c0a09', 0.82) }), [-w / 2 + t, y + t, front - 0.17], [w - 2 * t, 0, 0], [0, top - y - t, 0], { bake: false });
  for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) {
    if (random() > 0.68) continue;
    const r = 0.0375, x = -w / 2 + t + cw * (i + 0.5), v = y + t + ch * j + 0.006 + r, z = front - 0.012 - random() * 0.012, glass = k.paint({ finish: 'plastic', color: GLASS[Math.floor(random() * GLASS.length)]! }), foil = k.paint({ finish: random() < 0.5 ? 'brushedSteel' : 'plastic', color: FOIL[Math.floor(random() * FOIL.length)]! });
    b.place([x, v, z], 0, () => { b.lathe(glass, [0, 0, 0], [[r, -0.155], [r, -0.115], [r * 0.88, -0.096], [r * 0.56, -0.078], [0.0148, -0.055]], 12, 60); b.lathe(foil, [0, 0, 0], [[0.0155, -0.057], [0.0155, -0.002], [0.013, 0], [0, 0]], 9, 50); }, { pitch: 90 });
  }
  if (counter) { ornament(k, p, -w * 0.3, y0, 0.02, 0.26); ornament(k, p, w * 0.24, y0, 0, 0.24); }
})(p);

/** A long low unit with a screen over it, between two stacks of shelves. */
const media = made((k, p) => {
  const { b } = k, { w, h, d, palette } = p, set = casework(k, p, false), old = OLD.has(palette.style), tower = Math.min(0.6, w * 0.18), low = 0.5, back = -d / 2, deep = Math.min(0.35, d), mid = w - 2 * tower;
  cabinet(k, { w, d }, 0.07, low, { ...set, inset: old, top: { t: 0.028, over: 0.006, brush: k.paint(palette.wood) }, rows: [{ h: 1, cells: Math.max(3, Math.round(w / 0.6)), kind: 'drawer' }] });
  b.box(k.paint(PLINTH), [-w / 2 + 0.004, 0, back], [w / 2 - 0.004, 0.07, d / 2 - 0.05], { bevel: 0, skip: ['N', 'B', 'T'], occlude: false });
  for (const s of [-1, 1]) k.at([s * (w - tower) / 2, 0, back + deep / 2], () => { for (const bay of cabinet(k, { w: tower, d: deep }, low, h, { ...set, inset: old, rows: rowsOf(h - low, 0.36, 1) })) furnishShelf(k, p, bay, 'mixed'); });
  // Boards of timber behind the screen.
  const n = Math.max(6, Math.round(mid / 0.14)), wood = k.paint(palette.wood), each = mid / n;
  for (let i = 0; i < n; i++) b.box(wood, [-mid / 2 + each * i + 0.002, low, back], [-mid / 2 + each * (i + 1) - 0.002, h, back + 0.022], { bevel: 0.002, upright: true, skip: ['N', 'B'], occlude: i === 0 });
  b.quad(k.paint(PLINTH), [-mid / 2, low, back + 0.006], [mid, 0, 0], [0, h - low, 0]);
  const tw = Math.min(1.6, mid - 0.16), th = tw * 0.5625;
  k.at([0, Math.min(low + 0.3, h - th - 0.1), back + 0.047], () => television({ ...p, w: tw, h: th, d: 0.05, item: { type: 'wall-tv' } }));
});

/** A thickened piece of wall, up to the ceiling unless its height is given, with an arched recess lined in plaster and shelves across it. */
function niche(p: Piece, plaster: Surface): void {
  const { b, w, h, d, item } = p, skin = p.paint(item.color ? { finish: 'plaster', color: item.color } : plaster), inner = p.paint({ finish: 'plaster', color: blend(item.color ?? plaster.color ?? '#e9e4da', '#b8a88f', 0.22) }), x = w / 2, half = Math.max(0.14, x - 0.16), y0 = Math.min(0.8, h * 0.38), y1 = Math.min(h - 0.16, 2.15), front = d / 2, back = -d / 2 + 0.03, n = b.segments(22, 10), rise = Math.min(half, y1 - y0 - 0.2);
  const arch = Array.from({ length: n + 1 }, (_, i): Vec2 => { const a = Math.PI * i / n; return [half * Math.cos(a), y1 - rise + rise * Math.sin(a)]; }), hole: Vec2[] = [[-half, y0], [half, y0], ...arch], at = (z: number): Vec3[] => hole.map(([u, v]) => [u, v, z]);
  b.polygon(skin, [[-x, 0, front], [x, 0, front], [x, h, front], [-x, h, front]], { holes: [at(front)] });
  b.quad(skin, [x, 0, front], [0, 0, -d], [0, h, 0]); b.quad(skin, [-x, 0, -front], [0, 0, d], [0, h, 0]); b.quad(skin, [-x, h, front], [w, 0, 0], [0, 0, -d]);
  hole.forEach((q, i) => { const c = hole[(i + 1) % hole.length]!; b.polygon(inner, [[q[0], q[1], back], [q[0], q[1], front], [c[0], c[1], front], [c[0], c[1], back]]); });
  b.polygon(inner, at(back));
  b.occluder([-x, 0, -front], [-half, h, front]); b.occluder([half, 0, -front], [x, h, front]); b.occluder([-half, 0, -front], [half, y0, front]); b.occluder([-half, y1, -front], [half, h, front]);
  const board = p.paint(p.palette.wood), sill = p.paint({ finish: 'honedStone', color: '#c9c2b4' });
  b.box(sill, [-half - 0.02, y0 - 0.03, back], [half + 0.02, y0, front + 0.02], { bevel: 0.004, skip: ['N'], occlude: false });
  made((k) => {
    const gap = 0.36, count = Math.max(0, Math.floor((y1 - rise - y0) / gap)), levels = [y0, ...Array.from({ length: count }, (_, i) => y0 + gap * (i + 1))];
    levels.forEach((y, i) => { if (i > 0) k.board(board, [-half, y - 0.022, back], [half, y, front - 0.02], { skip: ['N', 'E', 'W'], bevel: 0.002 }); const each = half > 0.4 ? 2 : 1; for (let j = 0; j < each; j++) ornament(k, p, -half + 2 * half * (j + 0.5) / each, y, (back + front) / 2, Math.min(gap - 0.06, d, 0.26)); });
  })(p);
}

/** A bench with a cushion, between two cupboards where there is room for them. */
function seat(p: Piece): void {
  const { b, zone, w, h, d, palette } = p, ends = w > 2.2 ? 0.55 : 0, sit = w - 2 * ends, body: Surface = p.item.color ? { finish: 'paintedWood', color: p.item.color } : { finish: 'paintedWood', color: palette.trim }, brush = p.paint(body), wood = p.paint(palette.wood), front = d / 2;
  b.place([0, 0, front - 0.02], 0, () => benchFront(b, zone, body, sit, h - 0.024));
  b.quad(brush, [sit / 2, 0, front - 0.02], [0, 0, 0.02 - d], [0, h - 0.024, 0]); b.quad(brush, [-sit / 2, 0, -front], [0, 0, d - 0.02], [0, h - 0.024, 0]);
  b.box(wood, [-sit / 2 - (ends ? 0 : 0.004), h - 0.024, -front], [sit / 2 + (ends ? 0 : 0.004), h, front + 0.006], { bevel: 0.005, skip: ['N'], occlude: false });
  b.occluder([-sit / 2, 0, -front], [sit / 2, h, front - 0.02]);
  cushions(p, [[-sit / 2 + 0.01, front - 0.012], [-sit / 2 + 0.01, -front], [sit / 2 - 0.01, -front], [sit / 2 - 0.01, front - 0.012]], h);
  if (ends > 0) made((k) => {
    const set = casework(k, { ...p, item: { ...p.item, color: body.color! } }, true);
    for (const s of [-1, 1]) k.at([s * (w - ends) / 2, 0, 0], () => { cabinet(k, { w: ends, d }, 0.08, 1, { ...set, top: { t: 0.024, over: 0.006, brush: wood }, rows: [{ h: 1, cells: 1, kind: 'door' }] }); b.box(k.paint(PLINTH), [-ends / 2 + 0.004, 0, -front], [ends / 2 - 0.004, 0.08, front - 0.05], { bevel: 0, skip: ['N', 'B', 'T'], occlude: false }); ornament(k, p, 0, 1, 0, 0.26); });
  })(p);
}
