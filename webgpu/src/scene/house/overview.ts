import type { Vec2, Vec3 } from '../geometry/MeshBuilder';
import type { HomePlan } from '../plan';
import type { House } from './context';
import { roofsOf } from './roofs/model';
import type { Side } from './types';

/** Half the height of the picture as a tangent, and how far up and down in it, from its middle, the ridge, the chimneys and the foot of the home may lie. */
const TAN = 0.414, RIDGE = 0.8, STACK = 0.92, FOOT = 0.76;
/** Metres by which the camera steps back until all of it is in the picture, and that at most. */
const STEP = 0.5, MOST = 14;
/** The way to the camera from the middle of the home, where nothing beside the lot asks for another. */
const OUT: Readonly<Record<Side, Vec2>> = { S: [0.62, 1], N: [-0.62, -1], E: [1, -0.62], W: [-1, 0.62] };
/** Along each side of a roof, the places at which its height counts: a ridge need not lie in the middle. */
const PLACES = Array.from({ length: 25 }, (_, i) => i / 24);

const topOf = (house: House): number => Math.max(...house.levels.map((l) => l.top));
const middleOf = ({ footprint: f }: House): Vec2 => [f.x + f.w / 2, f.z + f.d / 2];
/** A place of work is met by someone who comes to its door, a home is seen as a whole, from as high as its upper windows. */
const onFoot = ({ spec }: House): boolean => (spec as { use?: string }).use === 'office';
/** Metres from the ground to the eyes of someone in the street, and metres before a front, for each one it is wide, from where it fills a wide picture. */
const EYES = 1.75, FILLS = 0.77;
const heightOf = (house: House, x: number, z: number): number => (onFoot(house) ? house.landAt(x, z) + EYES : Math.max(3.2 + (house.land ? house.landAt(x, z) : 0), topOf(house) * 0.72));
const eyeOf = (house: House, [ox, oz]: Vec2, reach: number): Vec3 => { const [x, z] = middleOf(house); const px = x + ox * reach, pz = z + oz * reach; return [px, heightOf(house, px, pz), pz]; };

/** What has to be in the picture: points of the home, and where in the picture each may lie. */
interface Outline { above: [Vec3, number][]; below: [Vec3, number][] }
function outlineOf(house: House): Outline {
  const { footprint: f } = house, [mx, mz] = middleOf(house), roofs = roofsOf(house);
  const ridges = roofs.flatMap(({ over: { x0, z0, x1, z1 }, top }) => PLACES.flatMap((a) => PLACES.map((b): Vec3 => { const x = x0 + (x1 - x0) * a, z = z0 + (z1 - z0) * b; return [x, top(x, z), z]; })));
  return {
    above: [...[[mx, topOf(house), mz] as Vec3, ...ridges].map((p): [Vec3, number] => [p, RIDGE]), ...roofs.flatMap(({ placed: { stack } }): [Vec3, number][] => (stack ? [[[stack.x, stack.top, stack.z], STACK]] : []))],
    below: [f.x, f.x + f.w].flatMap((x) => [f.z, f.z + f.d].map((z): [Vec3, number] => [[x, house.landAt(x, z), z], -FOOT])),
  };
}

/** Between which slopes a camera may look, up being more, to have the outline in its picture. The first is above the second where it stands too close. */
function slopes({ above, below }: Outline, [x, y, z]: Vec3, [mx, mz]: Vec2): [least: number, most: number] {
  const run = Math.hypot(mx - x, mz - z), dx = (mx - x) / run, dz = (mz - z) / run, needs = ([[px, py, pz], at]: [Vec3, number]): number => Math.atan2(py - y, (px - x) * dx + (pz - z) * dz) - Math.atan(at * TAN);
  return [above.reduce((most, p) => Math.max(most, needs(p)), -Infinity), below.reduce((least, p) => Math.min(least, needs(p)), Infinity)];
}

/** How far before the middle of the home the camera stands that opens it. */
export function standoff(house: House, side: Side): number {
  const { footprint: f } = house, [wide, deep] = side === 'S' || side === 'N' ? [f.w, f.d] : [f.d, f.w], near = onFoot(house) ? deep / 2 + wide * FILLS : Math.max(f.w, f.d, topOf(house) * 1.6) * 1.05 + 5, outline = outlineOf(house), middle = middleOf(house);
  for (let reach = near; reach < near + MOST; reach += STEP) { const [least, most] = slopes(outline, eyeOf(house, OUT[side], reach), middle); if (least <= most) return reach; }
  return near + MOST;
}

/** A three-quarter view of the front from the street, with all of the home in it. */
export function overview(house: House, side: Side): HomePlan['viewpoint'] {
  const middle = middleOf(house), top = topOf(house), at = house.sight?.[0], eye: Vec3 = at ? [at[0], heightOf(house, at[0], at[1]), at[1]] : eyeOf(house, OUT[side], standoff(house, side));
  const run = Math.hypot(middle[0] - eye[0], middle[1] - eye[2]), [least, most] = slopes(outlineOf(house), eye, middle), slope = Math.min(Math.max(Math.atan2(top * 0.42 - eye[1], run), least), Math.max(least, most));
  return { eye, target: [middle[0], eye[1] + Math.tan(slope) * run, middle[1]] };
}
