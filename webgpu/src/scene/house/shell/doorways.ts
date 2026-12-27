import type { Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Rect } from '../../schema/HomeSpec';
import type { House, HouseRoom } from '../context';
import { PIECES } from '../../furniture/registry';
import { PARTITION } from '../metric';
import { flightBox, landingBox, planStairs, storeyOf } from '../stairs/plan';
import { blend, floorSurface } from '../surfaces';
import { lengthwise } from '../walls';
import { doorSurface, glazedLook, handleOf, hang, solidLook, type LeafKind } from './doors';
import { sidesOf, skinOf } from './inside';
import type { Doorway, Interior, Screen } from './interior';
import { underRoofs } from './partitions';
import { footing, headOf, headPoints, loopUnder, part, rim, surround, trimOf, trimSurface, type Head } from './joinery';
import { alike, thresholdOf } from './meetings';
import { face } from './regions';
import { floorsOf, roomKind } from './scheme';
import { slide } from './sliding';

/** Thickness of the boards that line a doorway. */
export const LINING = 0.018;
/** What hangs in a doorway: what its partition says, or else a door in a narrow one and nothing in a wide one. */
export function kindOf({ screen: { spec, style }, w }: Doorway): LeafKind | 'sliding' | 'pocket' {
  if (style !== 'solid' && style !== 'glass') return 'none';
  return spec.doorSlides ?? (spec.doorStyle === 'cased' ? 'none' : spec.doorStyle ?? (w > 1.1 ? 'none' : 'single'));
}
/** Whether a doorway is lined with boards, rather than left as plain plaster. */
export const lined = (house: House, door: Doorway): boolean => door.screen.style === 'solid' && (kindOf(door) !== 'none' || !['modern', 'industrial', 'mediterranean'].includes(house.palette.style.key));

/** Where a leaf stands open: the face of the partition it opens from, the end it hangs at, and how far it is turned. */
interface Stand { face: 1 | -1; hinge: 1 | -1; angle: number }
const rad = (deg: number): number => deg * Math.PI / 180;
const inside = (r: Rect, x: number, z: number, by: number): boolean => x > r.x - by && x < r.x + r.w + by && z > r.z - by && z < r.z + r.d + by;

/** What doors should not be opened onto: stairs, furniture and what hangs on the walls. */
class Obstacles {
  private readonly hung: { rect: Rect; y0: number; y1: number }[] = [];
  private readonly stairs: Rect[];
  private readonly thing: (x: number, z: number) => number;
  constructor(private readonly interior: Interior) {
    const { house, level } = interior, storey = storeyOf(house, level);
    this.thing = (x, z) => storey.thing(x, z);
    this.stairs = planStairs(house).filter((s) => s.from === level).flatMap((s) => [...s.flights.map((f) => flightBox(f)), ...s.landings.map((l) => landingBox(l)), ...(s.winding ? [{ x: s.winding.at[0] - s.winding.radius, z: s.winding.at[1] - s.winding.radius, w: s.winding.radius * 2, d: s.winding.radius * 2 }] : [])]);
    for (const room of level.rooms) for (const item of room.spec.items ?? []) {
      const def = PIECES[item.type], { at, rot = 0 } = item as { at?: Vec2; rot?: number };
      if (!at || def?.mount !== 'wall') continue;
      const size = (key: 'w' | 'h' | 'd' | 'y', usual: number): number => { const v = (item as Record<string, unknown>)[key]; return typeof v === 'number' ? v : usual; }, w = size('w', def.size[0]), d = Math.max(0.1, size('d', def.size[2])), y = size('y', def.mountY ?? 1.2), across = Math.abs(Math.sin(rad(rot))) > 0.7, [sx, sz] = across ? [d, w] : [w, d];
      this.hung.push({ rect: { x: at[0] - sx / 2, z: at[1] - sz / 2, w: sx, d: sz }, y0: y, y1: y + size('h', def.size[1]) });
    }
  }
  /** What it costs a leaf to stand over a point. */
  at(x: number, z: number, room: HouseRoom): number {
    const cell = this.interior.cellAt(x, z);
    if (!cell || cell.door || cell.over) return 100;
    return (cell.floored ? 0 : 40) + (this.thing(x, z) > 0.04 ? 12 : 0) + (this.stairs.some((r) => inside(r, x, z, 0)) ? 30 : 0) + (this.hung.some((h) => h.y0 < 2.1 && h.y1 > 0.05 && inside(h.rect, x, z, 0.02)) ? 5 : 0) + (cell.room === room ? 0 : 1);
  }
  /** Whether the slope of a roof leaves a leaf no room there. */
  low(x: number, z: number, head: number): boolean { const { house, level, attic } = this.interior; return Boolean(attic) && underRoofs(house, level, x, z) < head + 0.02; }
  solid(x: number, z: number): boolean { const cell = this.interior.cellAt(x, z); return !cell || cell.over !== null; }
  /** Whether a doorway or a window opens in the wall behind a point. */
  opening(x: number, z: number): number {
    const { interior } = this, cell = interior.cellAt(x, z);
    if (cell?.door) return 40;
    const hole = interior.holes().find(({ run, at, w }) => { const [u, v] = lengthwise(run.side) === 'x' ? [x, z] : [z, x]; return Math.abs(v - run.line) < 0.12 && Math.abs(u - at) < w / 2; });
    return !hole ? 0 : hole.kind === 'window' ? 3 : 40;
  }
}

/** Finds where a leaf is least in the way: flat beside its doorway, or against a wall that stands across from it. */
function park(house: House, obstacles: Obstacles, door: Doorway, w: number, hinges: readonly (1 | -1)[], pin: number): Stand | null {
  const { screen: s, at, rooms } = door, half = door.w / 2 - LINING, roll = house.random(`leaf:${s.level.id}:${s.index}:${at}`), sway = (roll() - 0.5) * 3, point = (u: number, v: number): Vec2 => (s.axis === 'x' ? [u, s.line + v] : [s.line + v, u]);
  let best: Stand | null = null, least = 60;
  for (const face of [1, -1] as const) for (const hinge of hinges) {
    const room = rooms[face > 0 ? 1 : 0], other = rooms[face > 0 ? 0 : 1], foot = at + hinge * half, out = PARTITION + pin;
    // How far beside the doorway a wall stands across, seen at three places along the leaf.
    const gaps = [0.3, 0.6, 0.9].map((t) => { for (let d = 0; d < 0.5; d += 0.02) if (obstacles.solid(...point(foot + hinge * d, face * (out + w * t)))) return d; return 1; }), gap = Math.min(...gaps), wall = gaps.filter((g) => g < 0.5).length >= 2;
    const against = Math.acos(Math.min(0.12, Math.max(-0.5, -(gap - 0.075 + pin) / w))) * 180 / Math.PI, turns: { angle: number; cost: number; flat: boolean }[] = [{ angle: 171 + sway, cost: 0.4, flat: true }, wall ? { angle: against, cost: 0, flat: false } : { angle: 92 + sway, cost: 4, flat: false }];
    for (const { angle, cost, flat } of turns) {
      let sum = cost + (roomKind(room.spec) === 'hall' ? 0.8 : 0) + (room.bounds.w * room.bounds.d > other.bounds.w * other.bounds.d ? 0.3 : 0) + (s.spec.doorSwing === 'out' ? -0.3 : 0) * (room.bounds.w * room.bounds.d > other.bounds.w * other.bounds.d ? 1 : 0);
      const reach = (t: number, turn: number): Vec2 => { const c = Math.cos(rad(turn)), n = Math.sin(rad(turn)); return point(foot - hinge * c * w * t - hinge * n * (pin + 0.022), face * (out + n * w * t - c * (pin + 0.022))); };
      for (const t of [0.5, 0.98]) if (obstacles.low(...reach(t, angle), door.head)) sum += 100;
      for (let i = 1; i <= 7; i++) sum += obstacles.at(...reach(i / 7, angle), room) / (i === 7 ? 1 : 2);
      for (let turn = 25; turn < angle - 12; turn += 25) for (const t of [0.5, 0.95]) { const cost2 = obstacles.low(...reach(t, turn), door.head) ? 100 : obstacles.at(...reach(t, turn), room); sum += cost2 >= 100 ? 20 : cost2 / 8; }
      if (flat) for (const t of [0.15, 0.5, 0.95]) sum += obstacles.opening(...point(foot + hinge * w * t, 0)); else if (wall) for (const t of [0.3, 0.6, 0.9]) sum += obstacles.opening(...point(foot + hinge * (gap + 0.07), face * (out + w * t)));
      // Out in the room it must leave a way past its edge.
      if (!flat && !wall) for (const d of [0.25, 0.5, 0.75]) if (obstacles.solid(...point(foot, face * (out + w + d)))) sum += 6;
      if (sum < least) { least = sum; best = { face, hinge, angle }; }
    }
  }
  return best;
}

/** A leaf that stands closed, flush with the face of the smaller room. */
const closed = ({ rooms: [back, front] }: Doorway, hinge: 1 | -1): Stand => ({ face: front.bounds.w * front.bounds.d < back.bounds.w * back.bounds.d ? 1 : -1, hinge, angle: 0 });

/** Lines the doorways of a storey's partitions and hangs their doors, standing open unless their partition has them shut. */
export function hangInside(house: House, interior: Interior): void {
  const { b } = house, { level } = interior, style = trimOf(house), trim = trimSurface(house), floors = floorsOf(house, level), obstacles = new Obstacles(interior), floorOf = (r: HouseRoom) => { const f = floors.get(r)!; return floorSurface(f.kind, f.color); };
  for (const s of interior.screens) for (const door of s.doors) {
    const { at, w, sill, head, rooms: [back, front] } = door, h = head - sill, kind = kindOf(door), origin: Vec3 = s.axis === 'x' ? [at, sill, s.line] : [s.line, sill, at], turn = s.axis === 'x' ? 0 : 90, half = w / 2 - LINING, P = PARTITION, boards = lined(house, door);
    b.place(origin, turn, () => {
      if (boards) {
        const loop = loopUnder(b, headOf(w, h, 0), -w / 2, w / 2, 0), top = headOf(w, h - LINING, 0);
        for (const [room, side] of [[front, 'front'], [back, 'back']] as const) rim(b, b.batch(room.zone, trim), loop, LINING, side === 'front' ? 0 : -P - 0.002, side === 'front' ? P + 0.002 : 0, side, { open: true, edge: 0.0015 });
        b.place([0, 0, P], 0, () => surround(b, b.batch(front.zone, trim), style, top, half)); b.place([0, 0, -P], 180, () => surround(b, b.batch(back.zone, trim), style, top, half));
      }
      if (s.solid) saddle(house, door, boards ? half : w / 2, floorOf(back), floorOf(front));
    });
    if (s.solid && !boards && s.style !== 'half') returns(house, door);
    if (kind === 'sliding' || kind === 'pocket') slide(house, obstacles, door, kind); else if (kind !== 'none') hangLeaves(house, obstacles, door, kind);
  }
}

/** The head of a doorway without boards, over its foot. */
export const archOf = ({ style }: Screen, { w, sill, head }: Pick<Doorway, 'w' | 'sill' | 'head'>): Head => headOf(w, head - sill, style === 'arch' ? Math.min(w / 2, head - sill - 1.85) : 0);
/** Plaster around a doorway without boards, under a level head or an arch, and the wall's two corners beside an arch. */
function returns(house: House, { screen: s, at, w, sill, head, rooms }: Doorway): void {
  const { b } = house, x = s.axis === 'x', arch = archOf(s, { w, sill, head }), arcs = headPoints(b, arch, -w / 2, w / 2).map(([u, y]): Vec2 => [at + u, sill + y]), spring = sill + arch.at(w / 2), larger = rooms[0].bounds.w * rooms[0].bounds.d > rooms[1].bounds.w * rooms[1].bounds.d ? 0 : 1;
  const skins = ([[0, x ? 'N' : 'W', -PARTITION], [1, x ? 'S' : 'E', PARTITION]] as const).map(([i, facing, v]) => ({ facing, line: s.line + v, room: rooms[i], skin: skinOf(house, rooms[i], facing, s.line + v, { kind: 'screen', screen: s }) })), { skin } = skins[larger]!;
  for (const { facing, line, room, skin: own } of skins) {
    const brush = b.batch(room.zone, sidesOf(skin)), [v0, v1] = [Math.min(line, s.line), Math.max(line, s.line)], jamb: Vec2[] = [[v0, sill], [v1, sill], [v1, spring], [v0, spring]];
    face(b, brush, { facing: x ? 'E' : 'S', at: at - w / 2 }, { outline: jamb, holes: [] }); face(b, brush, { facing: x ? 'W' : 'N', at: at + w / 2 }, { outline: jamb, holes: [] });
    for (let i = 0; i + 1 < arcs.length; i++) { const [p, q] = [arcs[i]!, arcs[i + 1]!]; b.polygon(brush, x ? [[p[0], p[1], v0], [q[0], q[1], v0], [q[0], q[1], v1], [p[0], p[1], v1]] : [[v0, p[1], p[0]], [v1, p[1], p[0]], [v1, q[1], q[0]], [v0, q[1], q[0]]]); }
    if (arch.rise === 0) continue;
    const middle = arcs.length >> 1, top = arcs[middle]![1] < head - 1e-4 ? [[arcs[middle]![0], head] as Vec2] : [];
    for (const outline of [[...arcs.slice(0, middle + 1), ...top, [at - w / 2, head]], [...arcs.slice(middle), [at + w / 2, head], ...top]] as Vec2[][]) face(b, b.batch(room.zone, own), { facing, at: line }, { outline, holes: [] });
  }
}

/** The strip under a door where one floor turns into another, between the sides of its lining. */
function saddle({ b }: House, { rooms: [back, front] }: Doorway, half: number, behind: Surface, before: Surface): void {
  if (back.floor !== front.floor) {
    // A step up inside the doorway, with a nosing.
    const up = Math.abs(front.floor - back.floor), high = front.floor > back.floor ? front : back, low = high === front ? back : front, turn = high === front ? 180 : 0;
    b.place([0, 0, 0], turn, () => { const oak = b.batch(low.zone, { finish: 'oak', color: '#8c6a48' }); part(b, oak, [-half, 0, PARTITION - 0.02], [half, up - 0.024, PARTITION], { skip: ['N', 'B', 'E', 'W', 'T'] }); part(b, oak, [-half, up - 0.024, -PARTITION], [half, up + 0.002, PARTITION + 0.025], { skip: ['E', 'W', 'N'], bevel: 0.006 }); });
    return;
  }
  if (back === front || alike(behind, before)) return;
  const wooden = ['hardwood', 'herringbone', 'chevron', 'carpet'], stone = !wooden.includes(behind.finish) || !wooden.includes(before.finish), p = PARTITION + 0.004;
  b.sweep(b.batch(back.zone, stone ? thresholdOf(behind, before) : { finish: 'oak', color: '#8c6a48' }), [[-p, 0.0005], [-p + 0.02, 0.009], [p - 0.02, 0.009], [p, 0.0005]], footing(half), { caps: false });
}

function hangLeaves(house: House, obstacles: Obstacles, door: Doorway, kind: LeafKind): void {
  const { b, palette } = house, { screen: s, at, w, sill, head } = door, style = trimOf(house), pair = kind === 'double' || kind === 'french' || (kind === 'glazed' && w > 1.15), clear = w - 2 * LINING - 0.006, wide = pair ? clear / 2 - 0.002 : clear, tall = head - sill - LINING - 0.003 - 0.008;
  const color = s.spec.doorColor ?? (style.stained && !house.spec.joinery ? palette.style.wood[0]! : blend(palette.interior, '#ffffff', 0.5)), glassy = kind === 'french' || kind === 'glazed' || s.style === 'glass', sleek = ['modern', 'scandi', 'mid-century', 'industrial'].includes(palette.style.key);
  const wood = s.style === 'glass' ? { finish: 'paintedWood' as const, color: s.spec.color ?? '#1f2226' } : doorSurface(color), look = s.spec.doorPadded ? { wood, fields: [], padded: color } : glassy ? glazedLook(wide, tall, wood, sleek ? 'none' : '2x2', sleek) : solidLook(style.doors, wide, tall, wood, false, 0), pin = Math.max(0.008, (style.casing.t + 0.005) / 2);
  const ends: (1 | -1)[][] = pair ? [[1], [-1]] : [[1, -1]], stands = ends.map((hinges) => (s.spec.doorShut ? closed(door, hinges[0]!) : park(house, obstacles, door, wide, hinges, pin)));
  // Both leaves of a pair open to the same side.
  if (pair && stands[0] && stands[1] && stands[0].face !== stands[1].face) stands[1] = { ...stands[0], hinge: -1 };
  for (const stand of stands) {
    if (!stand) continue;
    const { face, hinge, angle } = stand, room = door.rooms[face > 0 ? 1 : 0], c = Math.cos(rad(angle)), n = Math.sin(rad(angle)), off = pin + 0.022, foot = at + hinge * (w / 2 - LINING - 0.003);
    // Along the leaf and out of the face it shows when shut, as [along the partition, across it].
    const along: Vec2 = [-hinge * c, face * n], out: Vec2 = [hinge * n, face * c], u = foot - out[0] * off, v = face * (PARTITION + pin) - out[1] * off;
    const [x, z] = s.axis === 'x' ? [u, s.line + v] : [s.line + v, u], [dx, dz] = s.axis === 'x' ? along : [along[1], along[0]], [ox, oz] = s.axis === 'x' ? out : [out[1], out[0]], facing = -dz * ox + dx * oz > 0;
    // Like the shut doors of the outer walls, a closed one lets everybody through.
    if (!s.spec.doorShut) house.leaves.push({ from: [x, z], to: [x + dx * wide, z + dz * wide], y: sill, high: tall });
    b.place([x, sill + 0.008, z], Math.atan2(-dz, dx) * 180 / Math.PI, () => hang(house, { front: room.zone, back: room.zone, pane: room.zone }, wide, tall, look, { front: handleOf(house, style), back: handleOf(house, style), locked: false, pin: facing ? off : -off }));
  }
  const shown = stands.find((stand) => stand !== null);
  if (!shown || !lined(house, door)) return;
  // The stop the leaves shut against.
  const front = shown.face > 0, z = PARTITION - 0.046, loop = loopUnder(b, headOf(w, head - sill - LINING, 0), -w / 2 + LINING, w / 2 - LINING, 0), origin: Vec3 = s.axis === 'x' ? [at, sill, s.line] : [s.line, sill, at];
  b.place(origin, (s.axis === 'x' ? 0 : 90), () => {
    rim(b, b.batch(door.rooms[front ? 1 : 0].zone, trimSurface(house)), loop, 0.011, front ? z - 0.036 : -z, front ? z : 0.036 - z, front ? 'front' : 'back', { open: true });
  });
}
