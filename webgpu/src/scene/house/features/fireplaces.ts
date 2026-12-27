import { fixedTo, type Vec2 } from '../../geometry/MeshBuilder';
import type { PlacedItem } from '../../furniture/kit';
import { PIECES } from '../../furniture/registry';
import { wallArt } from '../../furniture/wallArt';
import { contains, type House, type HouseLevel, type HouseRoom } from '../context';
import { WALL_SIDE } from '../../walls';
import { skinOf } from '../shell/inside';
import { markOf } from '../shell/outside';
import type { Chimney, FireplaceFeature, RoomItem, Side } from '../types';
import { wallBehind } from './against';
import { skirt } from './bench';
import { buildFlue } from './chimney';
import { buildHearth, drumHearth, type Breast, type Built, type HearthStyle } from './hearth';
import { ceilingOver } from './overhead';
import { pieceIn } from './piece';

/** A hearth and the wall it stands against. */
export interface Fireplace {
  level: HouseLevel; room: HouseRoom; turn: number; /** The way it looks. */ way: Vec2; /** The side of the room it stands on. */ side: Side; /** Middle of its back, on the wall's face. */ back: Vec2;
  /** The outside wall behind it. */ wall: { side: Side; line: number } | null;
  style: HearthStyle; w: number; color: string | undefined; /** Depth of its chimney breast, 0 for none. */ breast: number;
  /** The chimney it needs, and whether that stands outside. */ chimney: Chimney | null; outside: boolean;
  /** It is one of the objects of its room. */ item: RoomItem | null; /** A round hood that hangs over it, itself an object of the room. */ hood: RoomItem | null; /** A stove stands before it instead of a fire in it. */ cold: boolean;
}
type Placed = RoomItem & PlacedItem;
const DEPTH = 0.42, wrap = (v: number): number => ((v % 360) + 540) % 360 - 180;

const known = new WeakMap<House, Fireplace[]>();
export function fireplacesOf(house: House): Fireplace[] {
  let list = known.get(house);
  if (list) return list;
  const plan = (level: HouseLevel, f: Pick<FireplaceFeature, 'at' | 'rot' | 'style' | 'w' | 'color' | 'chimney' | 'stack' | 'fire'>, item: RoomItem | null, own: HouseRoom | null): Fireplace[] => {
    const turn = f.rot ?? 0, a = turn * Math.PI / 180, way: Vec2 = [Math.round(Math.sin(a) * 1e6) / 1e6, Math.round(Math.cos(a) * 1e6) / 1e6], side: Side = Math.abs(way[0]) > Math.abs(way[1]) ? (way[0] > 0 ? 'W' : 'E') : way[1] > 0 ? 'N' : 'S', style = f.style ?? (item ? 'modern' : 'mantel');
    const behind = wallBehind(house, level, f.at, side), gap = behind?.gap ?? (item ? 0.17 : 0.2), back: Vec2 = [f.at[0] - way[0] * gap, f.at[1] - way[1] * gap], room = own ?? house.roomAt(level.id, f.at[0] + way[0] * 0.6, f.at[1] + way[1] * 0.6);
    if (!room) { house.problem(`fireplace at ${f.at}: no room in front of it`); return []; }
    const chimney = (f.chimney ?? item === null) === false ? null : typeof f.chimney === 'object' ? f.chimney : {}, hood = item && style === 'modern' ? (room.spec.items ?? []).find((o) => o.type === 'column' && Math.hypot(o.at[0] - f.at[0], o.at[1] - f.at[1]) < 0.6 && typeof o.r === 'number' && o.r > 0.3) ?? null : null;
    return [{
      level, room, turn, way, side, back, wall: behind?.wall ?? null, style, w: f.w ?? (item ? (style === 'modern' || style === 'mantel' ? 1.6 : 1.9) : 1.8), color: f.color, breast: item && (style === 'modern' || style === 'mantel') ? 0 : DEPTH, chimney, outside: behind?.wall != null && f.stack !== 'inside', item, hood, cold: f.fire === false,
    }];
  };
  list = [
    ...(house.spec.features ?? []).flatMap((f) => (f.type === 'fireplace' ? plan(house.level(f.level), f, null, null) : [])),
    ...house.rooms.flatMap((room) => (room.spec.items ?? []).flatMap((item) => (item.type === 'fireplace' ? plan(room.level, item as unknown as FireplaceFeature, item, room) : []))),
  ];
  known.set(house, list);
  return list;
}

export function buildFireplaces(house: House): void {
  for (const f of fireplacesOf(house)) {
    const { b } = house, { room, back, way, turn, side } = f, built = f.hood ? drum(house, f, f.hood) : stand(house, f);
    if (!f.cold) b.place([back[0], room.floor, back[1]], turn, () => { house.luminaires.push({ zone: room.zone, kind: 'fire', position: b.toWorld(built.fire), lumens: built.lumens, facing: [way[0], 0, way[1]] }); });
    if (f.item) (f.item as Placed).built = true;
    if (f.breast > 0 || !f.item) makeRoom(house, f, built);
    if (f.chimney) buildFlue(house, { level: f.level, floor: room.floor, back, way, side, wall: f.wall, spec: f.chimney, outside: f.outside });
  }
}

function stand(house: House, { room, back, way, turn, side, wall, style, w, color, breast: d, item, cold }: Fireplace): Built {
  const { b } = house, right: Vec2 = [way[1], -way[0]], top = (x: number, z: number): number => ceilingOver(house, room, back[0] + right[0] * x + way[0] * z, back[1] + right[1] * x + way[1] * z) - room.floor, breast: Breast | null = d > 0 ? { d, top } : null;
  const plaster = skinOf(house, room, side, side === 'N' || side === 'S' ? back[1] : back[0]), name = `hearth ${room.zone} ${back.map((v) => v.toFixed(2))}`, piece = pieceIn(house, room, name, { w, h: 2.4, d: 0.4 }, item ?? { type: 'fireplace' }, top(0, 0.2));
  let built!: Built;
  // However far its breast stands out, it goes with the wall behind it.
  const { part } = b, u = side === 'N' || side === 'S' ? back[0] : back[1];
  b.part = wall ? markOf(house, wall.side, wall.line, [u - w / 2, u + w / 2], room.floor, room.floor + 2) : fixedTo(WALL_SIDE.partition);
  b.place([back[0], room.floor, back[1]], turn, () => {
    built = buildHearth(piece, { style, w, breast, plaster, color, cold });
    if (breast && (style === 'mantel' || style === 'modern' || style === 'tv-breast')) {
      // The skirting goes around its sides.
      const x = w / 2;
      skirt(house, room.zone, [[-x, 0, 0], [-x, 0, d], [-x + 0.07, 0, d]]); skirt(house, room.zone, [[x - 0.07, 0, d], [x, 0, d], [x, 0, 0]]);
    }
    // Closes the breast inside, just under the ceiling: without that one, its back makes the breast look solid from above.
    if (breast) b.polygon(b.batch(room.zone, plaster), ([[-1, 0.005], [1, 0.005], [1, d - 0.02], [-1, d - 0.02]] as const).map(([k, z]) => [k * (w / 2 - 0.02), top(k * (w / 2 - 0.02), z) - 0.035, z]), { bake: false });
  });
  b.part = part;
  return built;
}
/** An open round hearth in front of the wall, under a hood that is listed as a column. */
function drum(house: House, { room, back, way, turn, color }: Fireplace, hood: RoomItem): Built {
  const { b } = house, r = hood.r as number, out = (hood.at[0] - back[0]) * way[0] + (hood.at[1] - back[1]) * way[1], piece = pieceIn(house, room, `drum ${room.zone}`, { w: r * 2, h: 2.4, d: r * 2 }, { type: 'fireplace' }, ceilingOver(house, room, hood.at[0], hood.at[1]) - room.floor);
  (hood as Placed).built = true;
  let built!: Built;
  b.place([hood.at[0], room.floor, hood.at[1]], turn, () => { built = drumHearth(piece, { r, y0: 1.05, y1: piece.ceiling }, color ?? hood.color ?? '#eceae4'); });
  return { ...built, fire: [built.fire[0], built.fire[1], built.fire[2] + out] };
}

/** Seats what hung where the breast now is on its face, over the shelf, and slides furniture out of it. What fits neither finds its own place on the wall. */
function makeRoom(house: House, { room, level, back, way, turn, w, breast: d, style }: Fireplace, { face, shelf }: Built): void {
  const right: Vec2 = [way[1], -way[0]], ledge = style === 'stone' || style === 'painted-brick' ? 0.44 : style === 'mantel' ? 0.12 : 0.3, size = (v: unknown, usual: number): number => (typeof v === 'number' && v > 0 ? v : usual);
  for (const r of level.rooms) for (const item of r.spec.items ?? []) {
    const def = PIECES[item.type];
    if (!def || item.type === 'fireplace' || (item as Placed).built === true || (item as { kept?: boolean }).kept === true) continue;
    const dx = item.at[0] - back[0], dz = item.at[1] - back[1], along = dx * right[0] + dz * right[1], out = dx * way[0] + dz * way[1], round = typeof item.r === 'number' ? item.r * 2 : undefined, iw = size(item.w, round ?? def.size[0]), id = size(item.d, round ?? def.size[2]), ih = size(item.h, round ?? def.size[1]);
    const put = (u: number, v: number): void => { (item as { at: Vec2 }).at = [back[0] + right[0] * u + way[0] * v, back[1] + right[1] * u + way[1] * v]; };
    if (item.type in wallArt && item.type !== 'wall-hanging') {
      if (d === 0 || style === 'tv-breast' || Math.abs(wrap((item.rot ?? 0) - turn)) > 1 || out < -0.12 || out > d + 0.2 || Math.abs(along) > w / 2 || iw > w - 0.1) continue;
      // Its height is that of its middle.
      const y = Math.max(typeof item.y === 'number' ? item.y : 1.52, shelf + 0.1 + ih / 2), reach = (w - iw) / 2 - 0.05;
      if (y + ih / 2 > ceilingOver(house, room, back[0] + way[0] * d, back[1] + way[1] * d) - room.floor - 0.08) continue;
      put(reach < 0.22 || iw > w * 0.45 ? 0 : Math.max(-reach, Math.min(reach, along)), face + 0.02); (item as Placed).y = y;
    } else if (r === room && (def.mount === undefined || def.mount === 'floor')) {
      if (out < -0.3 || out - id / 2 > d + (Math.abs(along) < w / 2 ? ledge : 0) - 0.03 || Math.abs(along) > w / 2 + iw / 2 - 0.02) continue;
      const u = Math.sign(along || 1) * (w / 2 + iw / 2 + 0.12);
      if (fits(room, back, right, u, iw)) put(u, Math.max(out, id / 2 + 0.05)); else if (fits(room, back, right, -u, iw)) put(-u, Math.max(out, id / 2 + 0.05)); else put(along, d + ledge + id / 2 + 0.05);
    }
  }
}
/** Whether a stretch of wall beside a hearth is still in its room. */
function fits(room: HouseRoom, back: Vec2, right: Vec2, u: number, w: number): boolean { return [-0.5, 0.5].every((k) => { const t = u + k * (w + 0.1); return contains(room.bounds, back[0] + right[0] * t, back[1] + right[1] * t, 0.05); }); }
