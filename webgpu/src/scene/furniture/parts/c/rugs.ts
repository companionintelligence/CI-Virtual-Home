import type { Vec2 } from '../../../geometry/MeshBuilder';
import { contains, type HouseRoom } from '../../../house/context';
import { ease } from '../a/shape';
import { Spot, type Job, type Listed, type Settler } from './settle';

/** What a rug covers in plan: a circle as wide as `w`, or a rectangle. */
interface Outline { spot: Spot; w: number; d: number; round: boolean }
/** A rug in its place. `top` is how high it lies above the floor at a point, and `flat` tells that this is the same everywhere. */
interface Laid extends Outline { room: HouseRoom; woven: boolean; floor: number; listed: Outline; flat: boolean; top: (at: Vec2) => number }

/** Metres two rugs are listed over each other when that is meant; with less they lie side by side, this far apart: room for both fringes, or for mats and lines a gap that shows. */
const LAPPED = 0.35, FRINGES = 0.16, APART = 0.05;
/** Metres past the edge of the rug beneath it where the one above begins to slope down, and how far on it reaches the floor. */
const NEAR = 0.03, SLOPE = 0.08;
/** What a binding adds to a rug's thickness, and how thick one is at most that lies over the edge of another. */
const BINDING = 0.0015, THIN = 0.009;
/** Heights above the floor between which nothing of the building may stand in a rug: above a threshold's strip and below a door leaf. */
const FOOT = [0.0045, 0.0075] as const;
/** Shares of its size a rug may shrink to, how far it may slide, and what a metre of lost size counts against a metre of the way. */
const SIZES = [1, 0.92, 0.84, 0.76, 0.68], SLIDE = 0.64, LOST = 0.8;
/** Boxes that together make up a circle, as shares of its width. */
const ROUND: readonly Vec2[] = [[1, 0.38], [0.92, 0.7], [0.7, 0.92], [0.38, 1]], SQUARE: readonly Vec2[] = [[1, 1]];
/** Mats that stay flat whatever they lie on. */
const STIFF = /^(bath|door)-/;

const isRound = ({ type, shape }: Listed): boolean => type === 'circular-rug' || type === 'concentric-rug' || (type === 'patterned-rug' && shape === 'round');
const area = ({ w, d, round }: Outline): number => w * d * (round ? Math.PI / 4 : 1);
/** Metres from an outline to a point; negative inside it. */
function beyond({ spot, w, d, round }: Outline, at: Vec2): number {
  const [u, v] = spot.from(at), x = Math.abs(u) - w / 2, z = Math.abs(v) - d / 2;
  return round ? Math.hypot(u, v) - w / 2 : x > 0 && z > 0 ? Math.hypot(x, z) : Math.max(x, z);
}
/** How far two outlines reach into each other; negative when they are apart. */
function lap(a: Outline, b: Outline): number {
  if (a.round) return a.w / 2 - beyond(b, a.spot.at);
  if (b.round) return b.w / 2 - beyond(a, b.spot.at);
  const dx = a.spot.at[0] - b.spot.at[0], dz = a.spot.at[1] - b.spot.at[1], reach = ({ spot, w, d }: Outline, [x, z]: Vec2): number => (Math.abs(spot.right[0] * x + spot.right[1] * z) * w + Math.abs(spot.ahead[0] * x + spot.ahead[1] * z) * d) / 2;
  return Math.min(...[a.spot.right, a.spot.ahead, b.spot.right, b.spot.ahead].map((n) => reach(a, n) + reach(b, n) - Math.abs(dx * n[0] + dz * n[1])));
}
/** Whether an outline lies within another, or as good as. */
const holds = (outer: Outline, { spot, w, d, round }: Outline): boolean => (round ? Array.from({ length: 16 }, (_, i) => spot.to(Math.cos(i * Math.PI / 8) * w / 2, Math.sin(i * Math.PI / 8) * w / 2)) : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => spot.to(u! * w / 2, v! * d / 2))).every((at) => beyond(outer, at) < 0.04);

/** The nearest place, and the size nearest to its own, where a rug lies open. */
function settled(own: Outline, open: (o: Outline) => boolean): Outline | null {
  const { spot, w, d, round } = own, tries: { o: Outline; cost: number }[] = [];
  for (const kw of SIZES) for (const kd of round ? [kw] : SIZES) for (let r = 0; r <= SLIDE; r += 0.08) for (let i = 0; i < (r ? 16 : 1); i++) {
    const a = i * Math.PI / 8;
    tries.push({ o: { spot: spot.moved(Math.cos(a) * r, Math.sin(a) * r), w: w * kw, d: d * kd, round }, cost: r + ((1 - kw) * w + (1 - kd) * d) * LOST / (round ? 2 : 1) });
  }
  return tries.sort((p, q) => p.cost - q.cost).find(({ o }) => open(o))?.o ?? null;
}

/**
 * Lays the rugs, the largest first. Each keeps clear of walls, stairs and the feet of railings. One that is listed on a larger one goes along with it and lies on top;
 * one that laps over the edge of another slopes down to the floor there; those that only brush each other lie side by side.
 */
export function layRugs(s: Settler, jobs: readonly Job[]): void {
  const laid: Laid[] = [], layer = ({ item: { y = 0 } }: Job): number => (y < 0.05 ? y : 0), outline = ({ item, size: [w, , d] }: Job): Outline => ({ spot: new Spot(item.at, item.rot ?? 0), w, d, round: isRound(item) });
  for (const j of [...jobs].sort((p, q) => layer(p) - layer(q) || area(outline(q)) - area(outline(p)))) {
    const { room, item, size: [w, h, d], seed } = j, listed = outline(j), { spot, round } = listed, woven = item.type.endsWith('-rug'), low = typeof item.y === 'number' && item.y > 0.05 ? room.level.floor + item.y : room.floor, floor = s.floorUnder(room, spot, w * 0.8, d * 0.8, low) ?? low;
    const near = laid.filter((o) => o.room.level === room.level && Math.abs(o.floor - floor) < 0.02), host = near.filter((o) => holds(o.listed, listed)).sort((p, q) => area(p) - area(q))[0];
    let place = listed;
    if (host) {
      const k = Math.min(host.w / host.listed.w, host.d / host.listed.d), [u, v] = host.listed.spot.from(item.at);
      place = { spot: new Spot(host.spot.to(u * host.w / host.listed.w, v * host.d / host.listed.d), spot.turn + host.spot.turn - host.listed.spot.turn), w: w * k, d: d * k, round };
    } else {
      const beside = near.filter((o) => lap(o.listed, listed) < LAPPED), { x, z, w: wide, d: deep } = room.bounds;
      const open = (o: Outline): boolean => (o === listed || contains({ x: x - 0.02, z: z - 0.02, w: wide + 0.04, d: deep + 0.04 }, ...o.spot.at)) && beside.every((b) => lap(o, b) < -(b.woven && woven ? FRINGES : APART)) && !s.overHole(room, o.spot, o.w, o.d) && (round ? ROUND : SQUARE).every(([kw, kd]) => !s.struck(room, o.spot, o.w * kw, o.d * kd, floor + FOOT[0], floor + FOOT[1]));
      if (!open(place)) { const freed = s.freed(room, spot, w, d, floor, h), own = { ...freed, ...(round ? { w: Math.min(freed.w, freed.d), d: Math.min(freed.w, freed.d) } : {}), round }; place = open(own) ? own : settled(listed, open) ?? own; }
    }
    const under = near.filter((o) => lap(o, place) > 0.004), level = under.every((o) => o.flat && holds(o, place)), drapes = !level && !STIFF.test(item.type), t = drapes ? Math.min(h, THIN) : h, highest = Math.max(0, ...under.map((o) => o.top(o.spot.at)));
    /** Height of what lies under it. */
    const below = (at: Vec2): number => under.reduce((most, o) => Math.max(most, o.top(at) * (1 - ease(NEAR, NEAR + SLOPE, beyond(o, at)))), 0);
    s.put(room, { ...item, ...(place.w === w ? {} : { w: place.w }), ...(place.d === d ? {} : { d: place.d }), h: t, ...(drapes ? { over: (x: number, z: number) => below(place.spot.to(x, z)) } : {}) }, place.spot, drapes ? floor : floor + highest, seed);
    laid.push({ ...place, room, woven, floor, listed, flat: !drapes, top: drapes ? (at) => below(at) + t + BINDING : () => highest + t + BINDING });
  }
}
