import type { Brush, MeshBuilder, QuadOptions, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { whoseIs, type House, type HouseRoom } from '../context';
import { WALL_IN } from '../metric';
import { TIMBER, claddingSurface, floorSurface, lightnessOf } from '../surfaces';
import type { Side } from '../../schema/HomeSpec';
import { OUTWARD, onWall, reachOf, volumeAt, wallPoint, type WallHole } from '../walls';
import { sidesOf, skinOf } from './inside';
import { footing, headOf, headPoints, part, surround, trimOf, trimSurface, type Head, type TrimStyle } from './joinery';
import { BOARDED, courseAt, type Outside } from './outside';
import { floorsOf } from './scheme';

/** Half the depth of a window or door frame. */
export const DEEP = 0.045;
/** A hole while it is being filled. Its own frame has its origin at the middle of the sill on the wall's line, +X to the right and +Z out of the house. */
export interface Fit {
  house: House; b: MeshBuilder; hole: WallHole; w: number; h: number; head: Head;
  /** Depths: the wall's outer face, its inner one, and the middle of the frame. */ out: number; in: number; mid: number;
  /** Zones on its outer and its inner side. */ yard: Zone; zone: Zone; style: TrimStyle;
  /** Frames and sashes; boards around openings outside; trim indoors. */ frame: Surface; board: Surface; trim: Surface;
  /** Boards on the outside wall, rather than masonry or render. */ boarded: boolean; /** A door, slider or archway: it starts at the floor. */ walk: boolean;
}

const TRADITIONAL = /cottage|farm|craftsman|colonial|traditional|rustic|cabin|tudor|victorian|country|bungalow|barn|chalet|mediterranean|spanish|georgian|storybook|lake/i;
/** Whether a house keeps to older ways of building, as its style's name or its masonry says. */
export const traditional = (house: House): boolean => TRADITIONAL.test(house.spec.style ?? '') || ['brick', 'stone', 'timber'].includes(house.palette.cladding);

export function fitOf(house: House, hole: WallHole): Fit {
  const { b, palette } = house, { opening, w, sill, head: top, run, beyond, kind } = hole, h = top - sill, transom = opening?.transom ?? 0, zone = hole.room?.zone ?? hole.yard, style = trimOf(house);
  const rise = opening?.head === 'arch' ? Math.min(w / 2, kind === 'window' ? h * 0.4 : transom > 0.2 ? transom : h - (opening.roundTop ? 1.85 : 2)) : opening?.head === 'segmental' ? Math.min(0.26, Math.max(0.06, w * 0.13)) : 0;
  const [x, , z] = wallPoint(run, hole.at, 0, -0.3), volume = volumeAt(run.level, x, z), cladding = volume?.material ?? run.level.spec.material ?? palette.cladding, boarded = BOARDED.has(claddingSurface(cladding).finish) || TIMBER.has(cladding);
  const trim = run.level.spec.trimColor ?? palette.trim, frame = opening?.frame ?? (traditional(house) && lightnessOf(trim) > 0.6 ? trim : '#23262a');
  return {
    house, b, hole, w, h, head: headOf(w, h, rise), out: reachOf(hole), in: -WALL_IN, mid: beyond ? 0 : boarded ? 0.12 : 0.07, yard: hole.yard, zone, style, frame: { finish: 'paintedWood', color: frame }, board: { finish: 'paintedWood', color: trim }, trim: trimSurface(house), boarded,
    walk: kind === 'door' || kind === 'slider' || kind === 'garage' || kind === 'bay',
  };
}
/** Builds in a hole's own frame. */
export const inFrame = ({ b, hole }: Fit, build: () => void): void => onWall(b, hole.run, hole.at, hole.sill, 0, build);
/** Builds against the wall's inner or outer face: +Z points out of it and +X to the right as seen from there. */
export const onFace = ({ b, hole, out }: Fit, face: 'in' | 'out', build: () => void): void => onWall(b, hole.run, hole.at, hole.sill, face === 'in' ? -WALL_IN : out, build, face);

/** A flat piece in a hole's frame, drawn in world coordinates so its pattern runs on from the wall around it. */
function piece({ b, hole: { run, at, sill } }: Fit, brush: Brush, points: readonly Vec3[], options: QuadOptions = {}): void {
  const way = run.side === 'S' || run.side === 'W' ? 1 : -1;
  b.polygon(brush, points.map(([x, y, z]) => wallPoint(run, at + way * x, sill + y, z)), options);
}

/** A face of the wall around a hole that is no rectangle, seen from outside or from the room; its pattern runs on from the wall beside it. */
export const outward = (fit: Fit, brush: Brush, points: readonly Vec3[], hole: readonly Vec3[]): void => around(fit, brush, points, hole, false);
export const inward = (fit: Fit, brush: Brush, points: readonly Vec3[], hole: readonly Vec3[]): void => around(fit, brush, points, hole, true);
function around({ b, hole: { run, at, sill } }: Fit, brush: Brush, points: readonly Vec3[], hole: readonly Vec3[], back: boolean): void {
  const way = run.side === 'S' || run.side === 'W' ? 1 : -1, put = (list: readonly Vec3[]): Vec3[] => { const out = list.map(([x, y, z]) => wallPoint(run, at + way * x, sill + y, z)); return back ? out.reverse() : out; };
  b.polygon(brush, put(points), { holes: [put(hole)] });
}

const OPPOSITE: Record<Side, Side> = { N: 'S', S: 'N', E: 'W', W: 'E' };

/** Lines a hole from the frame to both faces of the wall, and closes the corners beside an arch. Without a frame it is lined right through. */
export function lineHole(fit: Fit, outside: Outside, framed: boolean): void {
  const { house, b, hole, w, h, head, out, mid, zone, yard, style, board, boarded, trim } = fit, { run, at, sill, beyond, room } = hole, n = OUTWARD[run.side], sign = n[0] + n[2], half = w / 2, spring = head.at(half);
  const [x, , z] = wallPoint(run, at, 0, -0.1), volume = volumeAt(run.level, x, z), clad = volume && !beyond ? outside.cladding({ level: run.level, volume }, run.side, run.line, at, sill + h * 0.6) : null;
  const outer = beyond ? skinOf(house, beyond, run.side, run.line + sign * WALL_IN) : clad ?? board, inner = room ? skinOf(house, room, OPPOSITE[run.side], run.line - sign * WALL_IN) : trim;
  const lining = fit.walk || style.windows ? trim : sidesOf(inner), arcs = headPoints(b, head, -half, half);
  const jambs = (brush: Brush, z0: number, z1: number, y0: number, y1: number): void => {
    if (z1 - z0 < 1e-3 || y1 - y0 < 1e-3) return;
    piece(fit, brush, [[-half, y0, z1], [-half, y0, z0], [-half, y1, z0], [-half, y1, z1]]); piece(fit, brush, [[half, y0, z0], [half, y0, z1], [half, y1, z1], [half, y1, z0]]);
  };
  const soffit = (brush: Brush, z0: number, z1: number): void => { for (let i = 0; i + 1 < arcs.length; i++) { const [p, q] = [arcs[i]!, arcs[i + 1]!]; if (z1 - z0 > 1e-3) piece(fit, brush, [[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1]]); } };
  const front = framed ? mid + DEEP : mid, back = framed ? mid - DEEP : mid, course = beyond ? null : courseAt(house, hole), low = Math.min(spring, course ? course.top - sill : 0), returns = b.batch(yard, boarded && !beyond ? board : sidesOf(outer)), lined = b.batch(zone, lining);
  jambs(returns, front, out, Math.max(0, low), spring); soffit(returns, front, out);
  if (course && low > 0) {
    const { material, color } = run.level.spec.plinth!, stone = b.batch(yard, claddingSurface(material ?? 'stone', color ?? '#a39c90'));
    jambs(stone, front, out + course.proud, 0, low);
  }
  jambs(lined, -WALL_IN, back, 0, spring); soffit(lined, -WALL_IN, back);
  if (head.rise === 0) return;
  const middle = arcs.length >> 1, left: Vec2[] = [...arcs.slice(0, middle + 1), [-half, h]], right: Vec2[] = [...arcs.slice(middle), [half, h]].map(([u, v]): Vec2 => [u, v]), top = arcs[middle]!;
  // The two corners meet where the arch touches the top of the hole.
  const corners: Vec2[][] = [top[1] < h - 1e-4 ? [...left.slice(0, -1), [top[0], h], [-half, h]] : left, [...right, ...(top[1] < h - 1e-4 ? [[top[0], h] as Vec2] : [])]];
  for (const c of corners) { piece(fit, b.batch(yard, outer), c.map(([u, v]): Vec3 => [u, v, out])); piece(fit, b.batch(zone, inner), c.map(([u, v]): Vec3 => [u, v, -WALL_IN]).reverse()); }
}

/** Closes the bottom of a hole outside: a sill that sheds water, or the threshold of a door. */
export function sillOutside(fit: Fit): void {
  const { house, b, hole, w, out, mid, yard, boarded, board, frame, walk } = fit, { opening, beyond } = hole, course = beyond ? null : courseAt(house, hole), face = out + (course?.proud ?? 0), front = mid + DEEP - 0.004, style = house.palette.style.key;
  const metal: Surface = { finish: 'aluminium', color: '#8f9193' }, stone: Surface = { finish: 'concrete', color: '#b9b2a4' }, sleek = style === 'modern' || style === 'scandi' || style === 'mid-century';
  inFrame(fit, () => {
    if (walk) {
      if (beyond) return;
      const tread = hole.kind === 'garage' ? stone : boarded ? { finish: 'oak', color: '#8c6a48' } as Surface : sleek ? metal : stone;
      b.sweep(b.batch(yard, tread), [[mid - 0.02, 0.02], [mid + DEEP + 0.01, 0.02], [(mid + DEEP + face + 0.045) / 2, 0.012], [face + 0.035, 0.004], [face + 0.035, -0.036], [out, -0.036]], footing(w / 2));
      return;
    }
    const own = opening?.surround?.sill === undefined, thin = sleek && !boarded, brush = b.batch(yard, thin ? { finish: 'paintedWood', color: frame.color } : boarded ? board : stone), nose = own ? face + (thin ? 0.03 : 0.042) : face - 0.002, thick = thin ? 0.014 : boarded ? 0.036 : 0.055;
    // Inside the hole it runs between the jambs; in front of the wall it reaches past them. The line along the middle of a slope is where it takes its light: a frame, a deck or trim may lie over its edges.
    b.sweep(brush, [[front, 0.022], [(front + face) / 2, 0.014], [face, 0.006], [face, -0.01], [front, -0.01]], footing(w / 2), { caps: false });
    if (own) { const ear = thin ? 0.012 : 0.05; b.sweep(brush, [[face - 0.002, 0.006], [nose, 0.001], [nose, 0.001 - thick], [face - 0.002, 0.001 - thick]], [[-w / 2 - ear, 0, 0], [w / 2 + ear, 0, 0]]); }
  });
}

/** The board or strip of floor at the bottom of a hole indoors, from the frame to the room. */
export function sillInside(fit: Fit, framed: boolean): void {
  const { house, b, hole, w, in: inner, mid, zone, style, trim, walk } = fit, { room, run } = hole, back = framed ? mid - DEEP : mid;
  inFrame(fit, () => {
    if (walk) {
      const floor = room ? floorsOf(house, run.level).get(room) : undefined, wooden = floor && ['hardwood', 'herringbone', 'chevron', 'carpet'].includes(floorSurface(floor.kind).finish);
      b.sweep(b.batch(zone, wooden ? { finish: 'oak', color: '#8c6a48' } : { finish: 'honedStone' }), [[inner - 0.012, 0.0005], [inner, 0.012], [(inner + back + 0.03) / 2, 0.016], [back + 0.03, 0.02], [back + 0.03, 0]], footing(w / 2), { caps: false });
    } else if (style.windows) {
      const wide = w / 2 + style.casing.w + 0.02;
      part(b, b.batch(zone, trim), [-w / 2, -0.022, inner], [w / 2, 0.004, back + 0.01], { skip: ['N', 'S', 'B', 'E', 'W'] });
      part(b, b.batch(zone, trim), [-wide, -0.022, inner - 0.045], [wide, 0.004, inner + 0.001], { skip: ['S'], bevel: 0.004 });
      part(b, b.batch(zone, trim), [-wide + 0.02, -0.022 - 0.07, inner - style.casing.t], [wide - 0.02, -0.022, inner], { skip: ['S', 'T'], bevel: 0.003 });
    } else {
      const stone = house.palette.style.key === 'mediterranean' ? { finish: 'clay' } as Surface : { finish: 'honedStone', color: '#d9d5cc' } as Surface;
      part(b, b.batch(zone, stone), [-w / 2 + 0.001, -0.018, inner - 0.018], [w / 2 - 0.001, 0.004, back + 0.01], { skip: ['S'], bevel: 0.003 });
    }
  });
}

/** Boards around a hole on one face of the wall: right at its lining along an arch, beside the lining's edge around a square hole. `down` is how far under the sill they reach. */
export function casing(fit: Fit, face: 'in' | 'out', down = 0): void {
  const { b, w, head, zone, yard, trim, style } = fit, brush = b.batch(face === 'in' ? zone : yard, trim), half = w / 2, top = head.at(half), square = head.rise === 0;
  onFace(fit, face, () => {
    surround(b, brush, style, head, half, down, square ? 0.005 : 0);
    if (square) b.sweep(brush, [[0, 0], [0, 0.002], [0.006, 0.002]], [[half, -down, 0], [half, top, 0], [-half, top, 0], [-half, -down, 0]], { up: [0, 0, 1], caps: false });
  });
}

/** From this share of a window on, its blind is let down all the way: a slit under it shows nothing but the floor behind. */
const SHUT = 0.75;
/** Flats of other people in one building that have their blinds up. Every room that shows from the street is drawn there, so each costs 15k to 40k triangles on a phone. */
const AT_HOME = 4;
/** How far a blind is let down. Behind the fullest flats of an apartment building somebody is at home, and each blind hangs as they left it: rolled up, about half way, or now and then shut. Shops have theirs up. */
function lowered({ house, hole: { room, run, at } }: Fit, drop: number): number {
  if (!room || whoseIs(room.spec) !== 'others') return drop;
  if (/shop/i.test(room.name)) return 0.13;
  const things = (r: HouseRoom): number => r.spec.items?.length ?? 0, fuller = house.rooms.filter((r) => whoseIs(r.spec) === 'others' && !/shop/i.test(r.name) && things(r) > things(room)).length, before = house.rooms.slice(0, house.rooms.indexOf(room)).filter((r) => whoseIs(r.spec) === 'others' && !/shop/i.test(r.name) && things(r) === things(room)).length;
  if (fuller + before >= AT_HOME) return drop;
  const roll = house.random(`blind:${run.level.id}:${run.side}:${at}`)();
  return roll < 0.3 ? 0.13 : roll < 0.92 ? 0.3 + (roll - 0.3) * 0.45 : drop;
}
/** A roller blind let down over a window or part of it. More than 1 is a length in metres. */
export function blind(fit: Fit): void {
  const { b, hole: { opening }, w, h, head, in: inner, mid, zone } = fit, { color = '#e9e4da', drop: far = 0.4 } = opening?.blinds ?? {}, drop = lowered(fit, far > 1 ? far / h : far), top = head.at(w / 2), length = drop >= SHUT ? top - 0.022 : Math.max(0.12, drop * h) - (h - top), z = Math.max(inner + 0.035, mid - DEEP - 0.055), half = w / 2 - (drop >= SHUT ? 0.003 : 0.012);
  if (!opening?.blinds || length < 0.05) return;
  inFrame(fit, () => {
    const cloth = b.batch(zone, { finish: 'canvas', color }, 'thin'), rail = b.batch(zone, { finish: 'paintedWood', color: '#e6e3dc' });
    b.cylinder(cloth, [-half + 0.01, top - 0.035, z], [half - 0.01, top - 0.035, z], 0.024, { segments: 10, bevel: 0, caps: false });
    for (const side of [-1, 1]) part(b, rail, [side < 0 ? -half - 0.008 : half - 0.008, top - 0.07, z - 0.03], [side < 0 ? -half + 0.008 : half + 0.008, top - 0.004, z + 0.03]);
    b.quad(cloth, [-half + 0.012, top - length, z - 0.022], [2 * half - 0.024, 0, 0], [0, length - 0.035, 0], { bake: false });
    part(b, cloth, [-half + 0.012, top - length - 0.02, z - 0.029], [half - 0.012, top - length + 0.004, z - 0.015]);
    if (drop >= SHUT) b.screen([-w / 2, 0, z - 0.03], [w / 2, h, z + 0.03]);
  });
}
