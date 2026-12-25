import type { Surface, Vec2, Vec3 } from '../geometry/MeshBuilder';
import type { RoomPalette } from '../furniture/kit';
import { placeItem, PIECES } from '../furniture/registry';
import { flag } from '../house/site/paving';
import { bottom, right, type FurnitureSpec, type HomeSpec, type Rect } from '../schema/HomeSpec';
import { furnishing, type Furnishing } from '../schema/furnishings';
import { inside, OUTWARD, type Build } from './build/kit';

const HALF_WALL = { outer: 0.15, inner: 0.07 };

/** Sets out a home's furniture: what stands on the floor first, then what stands on that. */
export function furnish(h: Build): void {
  const list = h.spec.furniture.map((f) => ({ f, kind: furnishing(f.kind) })), tops: { box: Rect; y: number; turn: number; at: Vec2; w: number; d: number }[] = [];
  for (const c of h.spec.cabinetry) tops.push({ ...whole(c.rect), y: c.kind === 'tall' ? c.height : c.counterHeight });
  for (const pass of [false, true]) for (const { f, kind } of list) {
    if ((kind.mount === 'top') !== pass) continue;
    const floor = floorAt(h, f), under = pass ? Math.max(0, ...tops.filter((t) => over(t, f.at)).map((t) => t.y - floor)) : 0, placed = place(h, f, kind, floor, under);
    if (!pass && kind.mount === 'floor') { const { w, d, y } = placed, t = placed.turn * Math.PI / 180, c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t)); tops.push({ box: { x: f.at[0] - (w * c + d * s) / 2, z: f.at[1] - (w * s + d * c) / 2, w: w * c + d * s, d: w * s + d * c }, y, turn: placed.turn, at: f.at, w, d }); }
  }
}
const whole = (r: Rect): { box: Rect; turn: number; at: Vec2; w: number; d: number } => ({ box: r, turn: 0, at: [r.x + r.w / 2, r.z + r.d / 2], w: r.w, d: r.d });
const over = (t: { turn: number; at: Vec2; w: number; d: number }, [x, z]: Vec2): boolean => { const a = t.turn * Math.PI / 180, dx = x - t.at[0], dz = z - t.at[1]; return Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) <= t.w / 2 && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) <= t.d / 2; };

export const floorAt = ({ spec }: Build, f: Pick<FurnitureSpec, 'at'>): number => (spec.rooms.some((r) => inside(r.rect, ...f.at)) ? 0 : [...spec.terraces, ...spec.grounds].find((t) => inside(t.rect, ...f.at))?.y ?? 0);

function place(h: Build, f: FurnitureSpec, kind: Furnishing, floor: number, under: number): { turn: number; w: number; d: number; y: number } {
  const { spec, b, luminaires, items } = h, zone = h.zoneAt(...f.at), room = spec.rooms.find((r) => inside(r.rect, ...f.at)), own = f.size, [w, tall, d] = own ?? kind.size, palette = { ...paletteOf(spec) };
  if (f.surface && kind.takes) { palette[kind.takes] = f.surface; if (kind.takes === 'fabric') palette.fabric2 = f.surface; }
  const hung = kind.mount === 'wall' && room ? onWall(room.rect, spec, f.at, d) : null, turn = f.turn ?? hung?.turn ?? 0, at = hung && f.turn === undefined ? hung.at : f.at;
  if (kind.type === 'coffee-table') { b.place([at[0], floor, at[1]], turn, () => { table(h, zone, f.surface ?? { finish: 'travertine' }, w, tall, d); }); items.push({ type: f.kind, zone, level: 'ground', at: [at[0], floor, at[1]], turn, size: [w, tall, d] }); return { turn, w, d, y: floor + tall }; }
  const size = own ? { w: w - (kind.frame ?? 0), h: tall, d } : {}, raise = f.y ?? (kind.mount === 'top' ? under : undefined);
  placeItem({ b, zone, level: 'ground', item: { ...kind.options, ...f.options, ...size, type: kind.type, ...(raise !== undefined && kind.mount === 'wall' ? { y: raise } : {}) }, at, floor: floor + (kind.mount === 'wall' || kind.mount === 'ceiling' ? 0 : raise ?? 0), turn, palette, ceiling: room ? spec.ceilingHeight - (room.cove ? 0.15 : 0) : 3, seed: `${spec.seed}:${f.kind}:${f.at.join()}`, luminaires, items });
  return { turn, w, d, y: floor + (PIECES[kind.type]?.solid?.({ w, h: tall, d })[0]?.max[1] ?? tall) };
}

/** Everything the furniture registry wants to know about a room's materials. */
export function paletteOf({ palette: p, rooms }: Pick<HomeSpec, 'palette' | 'rooms'>): RoomPalette {
  return { wood: p.wood, cabinet: p.cabinet, counter: p.counter, fabric: p.fabric, fabric2: p.fabric2, rug: p.rug, accent: p.accent, metal: p.metal, trim: '#f2efe8', wall: rooms[0]!.walls.color ?? '#efebe3', style: p.style };
}

/** The place on the nearest wall of a room, and the way to face it. */
function onWall(r: Rect, spec: HomeSpec, [x, z]: Vec2, deep: number): { at: Vec2; turn: number } {
  const walls = ([['N', z - r.z], ['S', bottom(r) - z], ['W', x - r.x], ['E', right(r) - x]] as const).toSorted((p, q) => p[1] - q[1]), side = walls[0]![0], line = side === 'N' ? r.z : side === 'S' ? bottom(r) : side === 'W' ? r.x : right(r);
  const [nx, , nz] = OUTWARD[side].normal, beyond = spec.rooms.some((o) => o.rect !== r && inside(o.rect, side === 'W' || side === 'E' ? line + nx * 0.2 : x, side === 'N' || side === 'S' ? line + nz * 0.2 : z)), off = (beyond ? HALF_WALL.inner : HALF_WALL.outer) + deep / 2 + 0.002;
  return { at: side === 'N' || side === 'S' ? [x, line - nz * off] : [line - nx * off, z], turn: (OUTWARD[side].turn + 180) % 360 };
}

/** A thick slab of stone with softened corners on three drums of the same block. */
function table(h: Build, zone: string, stone: Surface, w: number, y: number, d: number): void {
  const { b } = h, brush = b.batch(zone, stone), t = 0.07, r = Math.min(0.16, d * 0.2), n = b.segments(7, 4), outline: Vec2[] = [];
  for (const [cx, cz, from] of [[w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, 1], [-w / 2 + r, -d / 2 + r, 2], [w / 2 - r, -d / 2 + r, 3]] as const) for (let i = 0; i <= n; i++) { const a = (from + i / n) * Math.PI / 2; outline.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
  flag(b, brush, outline, y - t + 0.008, y, 0.008);
  b.polygon(brush, outline.map(([x, z]): Vec3 => [x, y - t + 0.008, z]), { bake: false });
  const leg = Math.min(0.17, d * 0.19), profile: Vec2[] = [[leg - 0.012, 0], [leg - 0.006, 0.008], [leg, 0.014], [leg, y - t - 0.004], [leg - 0.004, y - t + 0.004]];
  for (const [x, z] of [[-w * 0.29, -d * 0.12], [w * 0.05, d * 0.17], [w * 0.31, -d * 0.16]] as const) b.lathe(brush, [x, 0, z], profile, b.segments(28, 14), 50);
  b.occluder([-w / 2, y - t, -d / 2], [w / 2, y, d / 2]); b.collider([-w / 2, 0, -d / 2], [w / 2, y, d / 2]);
  for (const x of [-w * 0.29, w * 0.31]) b.occluder([x - leg * 0.8, 0, -d * 0.3], [x + leg * 0.8, y - t, d * 0.05]);
}
