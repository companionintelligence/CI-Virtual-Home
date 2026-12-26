import type { Surface, Vec3 } from '../../geometry/MeshBuilder';
import type { House, HouseRoom } from '../context';
import { blend, floorSurface, lightnessOf } from '../surfaces';
import { OUTWARD, lengthwise } from '../walls';
import { OPPOSITE, markOn, surfaceOf, type WallFace } from './inside';
import type { Cell, Interior, Panel } from './interior';
import { part, trimOf, trimSurface } from './joinery';
import { floorRoom } from './floors';
import { floorsOf } from './scheme';

/** Half the width of a strip over the joint of two floors, and its height. */
const STRIP = 0.022, RISE = 0.006;
/** The shortest joint that is covered, on a floor and on a wall, and how far from a window or a door a board has to stay. */
const LEAST = 0.3, TALL = 0.8, CLEAR = 0.14;
/** Masonry on a wall that ends at a corner shows its side there: how far that reaches round the corner, and how much it stands off. */
const LAID = /brick|stone/i, REACH = 0.1, PROUD = 0.005;
const SOFT = new Set(['hardwood', 'herringbone', 'chevron', 'carpet']);
const same = (p: Surface, q: Surface): boolean => p.finish === q.finish && p.color === q.color;
const PLAIN = '#b9b2a5', rgbOf = (color = PLAIN): number[] => [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16));
/** Whether two floors are of one kind and so near in color that the one goes on in the other. */
export const alike = (p: Surface, q: Surface): boolean => p.finish === q.finish && Math.hypot(...rgbOf(p.color).map((v, i) => v - rgbOf(q.color)[i]!)) < 40;
/** The stone between two floors: between them in color, and a little darker, as a sill is that everybody steps on. */
export const thresholdOf = (p: Surface, q: Surface): Surface => ({ finish: 'honedStone', color: blend(blend(p.color ?? PLAIN, q.color ?? PLAIN, 0.5), '#6d665c', 0.35) });
const stands = ({ behind }: Panel): boolean => behind.kind === 'outer' || behind.kind === 'screen';

/** Where two rooms meet with no wall between them, what covers the joints of their finishes: a strip on the floor, and an upright board where the walls run on in another paint. Round a corner masonry gets its side. */
export function coverJoints(house: House, interior: Interior, walls: readonly WallFace[]): void {
  coverFloors(house, interior);
  if (interior.attic) return;
  coverWalls(house, interior, walls); turnCorners(house, interior, walls);
}

function coverFloors(house: House, interior: Interior): void {
  const { b } = house, floors = floorsOf(house, interior.level), looks = new Map<HouseRoom, Surface>();
  const lookOf = (room: HouseRoom): Surface => { let look = looks.get(room); if (!look) { const f = floors.get(room)!; looks.set(room, look = floorSurface(f.kind, f.color)); } return look; };
  const middles = (line: readonly number[]): number[] => line.slice(1).map((v, i) => (line[i]! + v) / 2);
  for (const axis of ['x', 'z'] as const) {
    const [across, along] = axis === 'x' ? [interior.zs, interior.xs] : [interior.xs, interior.zs], sides = middles(across), places = middles(along), cell = (v: number, u: number): Cell | null => (axis === 'x' ? interior.cellAt(u, v) : interior.cellAt(v, u));
    for (let k = 1; k < sides.length; k++) {
      let from = NaN, wears: Surface | null = null, zone: HouseRoom | null = null, y = 0;
      const lay = (to: number): void => {
        if (wears && zone && to - from >= LEAST) { const v = across[k]!, at = (u: number): Vec3 => (axis === 'x' ? [u, y, v] : [v, y, u]); b.sweep(b.batch(zone.zone, wears), [[-STRIP, 0.0005], [0.01 - STRIP, RISE], [STRIP - 0.01, RISE], [STRIP, 0.0005]], [at(from), at(from + (to - from) * 0.3), at(from + (to - from) * 0.7), at(to)], { caps: false }); }
        wears = zone = null;
      };
      places.forEach((u, i) => {
        const p = cell(sides[k - 1]!, u), q = cell(sides[k]!, u), open = p && q && p.floored && q.floored && !p.door && !q.door && !p.over && !q.over && Math.abs(p.y0 - q.y0) < 1e-3 ? [floorRoom(p), floorRoom(q)] as const : null, look = open && open[0] !== open[1] ? [lookOf(open[0]), lookOf(open[1])] as const : null;
        if (!look || alike(...look)) { lay(along[i]!); return; }
        const wood = look.filter(({ finish }) => SOFT.has(finish) && finish !== 'carpet').sort((s, t) => lightnessOf(s.color ?? '#a5805a') - lightnessOf(t.color ?? '#a5805a'))[0], next: Surface = wood ? { finish: 'oak', color: blend(wood.color ?? '#a5805a', '#2a1d14', 0.2) } : thresholdOf(...look);
        if (wears && (!same(wears, next) || y !== p!.y0)) lay(along[i]!);
        if (!wears) { from = along[i]!; wears = next; zone = open![0]; y = p!.y0; }
      });
      lay(along.at(-1)!);
    }
  }
}

function coverWalls(house: House, interior: Interior, walls: readonly WallFace[]): void {
  const { b } = house, { casing } = trimOf(house), trim = trimSurface(house), floors = floorsOf(house, interior.level), half = casing.w / 2, thick = casing.t + 0.008;
  for (const { plane: { facing, at }, us, ys, holes, at: find } of walls) for (let i = 1; i + 1 < us.length; i++) {
    const u = us[i]!, left = (us[i - 1]! + u) / 2, right = (u + us[i + 1]!) / 2;
    if (holes.some((h) => Math.abs(h.at - u) < h.w / 2 + CLEAR)) continue;
    let low = Infinity, high = -Infinity, over = 0, on: Panel | null = null;
    for (let j = 0; j + 1 < ys.length; j++) {
      const y = (ys[j]! + ys[j + 1]!) / 2, p = find(left, y), q = find(right, y);
      if (!p || !q || !stands(p) || !stands(q) || p.cell.room === q.cell.room || same(surfaceOf(house, floors, p, y), surfaceOf(house, floors, q, y))) continue;
      low = Math.min(low, ys[j]!); high = Math.max(high, ys[j + 1]!); over += ys[j + 1]! - ys[j]!; on = p;
    }
    if (!on || over < TALL) continue;
    const n = OUTWARD[facing], out = at + (n[0] + n[2]) * thick, lo = Math.min(at, out), hi = Math.max(at, out), flat = lengthwise(facing) === 'x', before = b.part;
    b.part = markOn(house, on, [u - half, u + half], low, high);
    part(b, b.batch(on.cell.room.zone, trim), flat ? [u - half, low, lo] : [lo, low, u - half], flat ? [u + half, high, hi] : [hi, high, u + half], { skip: ['T', 'B', OPPOSITE[facing]], bevel: 0.003, upright: true });
    b.part = before;
  }
}

function turnCorners(house: House, interior: Interior, walls: readonly WallFace[]): void {
  const { b } = house, floors = floorsOf(house, interior.level), planes = new Map(walls.map((w) => [`${w.plane.facing}${w.plane.at.toFixed(4)}`, w]));
  for (const { plane: { facing, at }, us, ys, at: find } of walls) {
    const n = OUTWARD[facing], out = n[0] + n[2], flat = lengthwise(facing) === 'x', back = at - out * REACH;
    for (let i = 0; i < us.length; i++) for (const way of [1, -1] as const) {
      const u = us[i]!, near = us[i - way], far = us[i + way], side = planes.get(`${flat ? (way > 0 ? 'E' : 'W') : way > 0 ? 'S' : 'N'}${u.toFixed(4)}`);
      if (near === undefined || !side || side.holes.some((h) => Math.abs(h.at - at) < h.w / 2 + REACH + CLEAR)) continue;
      let low = Infinity, high = -Infinity, wears: Surface | null = null, on: Panel | null = null;
      for (let j = 0; j + 1 < ys.length; j++) {
        const y = (ys[j]! + ys[j + 1]!) / 2, p = find((near + u) / 2, y), q = side.at((at + back) / 2, y);
        if (!p || !q || !stands(p) || !stands(q) || (far !== undefined && find((far + u) / 2, y))) continue;
        const own = surfaceOf(house, floors, p, y);
        if (!LAID.test(own.finish) || same(own, surfaceOf(house, floors, q, y)) || (wears && !same(own, wears))) continue;
        low = Math.min(low, ys[j]!); high = Math.max(high, ys[j + 1]!); wears = own; on = q;
      }
      if (!on || !wears || high - low < TALL) continue;
      const [d0, d1] = [Math.min(at, back), Math.max(at, back)], [w0, w1] = [Math.min(u, u + way * PROUD), Math.max(u, u + way * PROUD)], before = b.part;
      b.part = markOn(house, on, [d0, d1], low, high);
      part(b, b.batch(on.cell.room.zone, wears), flat ? [w0, low, d0] : [d0, low, w0], flat ? [w1, high, d1] : [d1, high, w1], { skip: ['T', 'B', OPPOSITE[side.plane.facing]] });
      b.part = before;
    }
  }
}
