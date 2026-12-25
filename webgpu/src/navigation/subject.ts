import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';
import type { PlanItem } from '../scene/plan';
import type { Lens } from './framing';
import { clamp, headingOf, smoothstep, turnTo } from './pose';

/** What a room is about, by its name. */
const ABOUT: readonly (readonly [RegExp, RegExp])[] = [
  [/bath|ensuite|spa/i, /tub$|shower|vanity-sink|double-vanity/], [/kitchen/i, /island|breakfast-bar|^range$/], [/living|lounge|family|salon|\bden\b/i, /sofa|sectional|loveseat/],
  [/dining|breakfast/i, /(dining|trestle|farmhouse)-table/], [/study|office|desk|library/i, /desk$/], [/bed|suite|nursery|kids|guest/i, /(^|-)bed$|crib/],
  [/powder|\bwc\b|toilet|cloak/i, /sink|vanity/], [/laundry|utility/i, /washing-machine|dryer/], [/closet|dressing|wardrobe|pantry/i, /wardrobe|armoire|cabinet|storage|drawers|shel(f|v)|fridge/],
];
/** What people sit at: the chairs around it belong to it. */
const SAT_AT = /table$|desk$|island|bar$/;
/** What is worth a look in any room, and the square metres from which everything is. */
const LARGE = /(^|-)bed$|crib|sofa|sectional|loveseat|(dining|trestle|farmhouse)-table|island|breakfast-bar|tub$|desk$|piano|billiard|^car$/, BROAD = 1.5;
/** How much the thing a room is about counts in a picture, in metres of a longer view, and the others beside it. */
const FIRST = 7, OTHERS = 1.6;
/** The most one looks down for the foot of a thing, in radians, and what that costs. */
export const TILT = 0.22;
const STOOP = 0.3;
/** Share of the picture that a thing keeps from its edges. */
const RIM = 0.04;

/** A thing that a picture of a room is meant to show. */
export interface Subject {
  readonly at: Vec3; readonly high: number; /** Half its width and depth, and the direction it faces, as east and south. */ readonly half: readonly [number, number]; readonly front: readonly [number, number];
  /** Metres around it that are still its own. */ readonly around: number; /** Metres of a longer view that it is worth when all of it shows. */ readonly worth: number;
}

/** The large things of a room, first the one it is about. */
export function subjectsOf({ min, max }: Aabb, name: string, items: readonly PlanItem[]): Subject[] {
  const about = ABOUT.filter(([room]) => room.test(name)).map(([, thing]) => thing);
  return items.filter(({ at: [x, y, z], size: [, h] }) => h > 0.3 && x > min[0] && x < max[0] && z > min[2] && z < max[2] && y > min[1] - 0.3 && y < min[1] + 1)
    .map(({ type, at, size: [w, h, d], turn }) => ({ rank: about.some((thing) => thing.test(type)) ? 2 : LARGE.test(type) || w * d >= BROAD ? 1 : 0, broad: Math.min(1, w * d / BROAD), area: w * d, at, high: h, around: SAT_AT.test(type) ? 0.6 : 0.15, half: [w / 2, d / 2] as const, front: [Math.sin(turn * Math.PI / 180), Math.cos(turn * Math.PI / 180)] as const }))
    .sort((a, b) => b.rank - a.rank || b.area - a.area).slice(0, 6)
    .map(({ rank, broad, area: _, ...thing }, i) => ({ ...thing, worth: i > 0 ? OTHERS * broad : rank > 0 ? FIRST : FIRST * broad / 3 }));
}

/** How a thing shows from a place, in a picture that looks one way and a little down. */
export class Showing {
  /** Its corners on the floor and its middle from the eyes, east and south, and how far under the eyes its foot and its top are. */
  private readonly corners: readonly (readonly [number, number])[];
  private readonly middle: readonly [number, number];
  private readonly foot: number;
  private readonly top: number;
  /** What it is worth from this side and this far, whatever the picture. */
  readonly most: number;
  /** The way to look that has it in the middle of what the page leaves free, and how far from there one can look and still see much of it. */
  readonly heading: number;
  private readonly wide: number;
  /** Points on it, to see whether something is in the way. */
  readonly points: readonly Vec3[];

  constructor(readonly subject: Subject, [x, y, z]: Vec3, private readonly lens: Lens) {
    const { at, high, half: [w, d], front: [s, c], worth } = subject, dx = at[0] - x, dz = at[2] - z, far = Math.hypot(dx, dz), size = clamp(Math.max(w, d) * 2.4, 0.8, 2), point = (u: number, v: number): readonly [number, number] => [dx + u * w * c + v * d * s, dz - u * w * s + v * d * c];
    this.middle = [dx, dz]; this.corners = [point(-1, -1), point(1, -1), point(1, 1), point(-1, 1)];
    this.foot = y - at[1]; this.top = this.foot - high;
    const middle = headingOf(dx, dz), turns = this.corners.map(([cx, cz]) => turnTo(middle, headingOf(cx, cz)));
    this.heading = turnTo(0, middle + (Math.min(...turns) + Math.max(...turns)) / 2 + Math.atan(lens.x * lens.tan * lens.aspect)); this.wide = 1.3 * Math.atan(lens.tan * lens.aspect) + Math.atan2(Math.hypot(w, d), far) / 2;
    // Little is seen of a large thing from right beside it.
    this.most = worth * smoothstep(size * 0.3, size, far) * (1 - 0.6 * smoothstep(5.5, 9, far)) * (0.85 - 0.15 * (dx * s + dz * c) / Math.max(far, 0.1));
    this.points = [[0, 0], [-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]].map(([u, v]) => { const [px, pz] = point(u!, v!); return [x + px, at[1] + Math.min(high * 0.9, 0.75), z + pz]; });
  }

  /** How far the camera has to look down for its foot, as far as it does. */
  tilt(yaw: number): number {
    const near = Math.min(...this.corners.map(([x, z]) => -x * Math.sin(yaw) - z * Math.cos(yaw)));
    return near < 0.2 ? TILT : clamp(Math.atan(this.foot / near - this.lens.tan * (1 - RIM)), 0, TILT);
  }

  /** What it is worth in a picture: all where the whole of it is in the middle, a little less beside it, less the more of it is cut off, and less under the controls of the page. */
  worth(yaw: number, tilt: number): number {
    if (this.most < 0.05 || Math.abs(turnTo(this.heading, yaw)) > this.wide) return 0;
    const { corners, foot, top, lens: { tan, aspect, x: mx, wide } } = this, c = Math.cos(yaw), s = Math.sin(yaw), up = Math.tan(tilt);
    let least = 1, all = 0, left = Infinity, right = -Infinity, low = 0;
    /** Whether a point of it is in the picture: 1 there, and less the further it lies outside. */
    const fits = ([x, z]: readonly [number, number], down: number): number => {
      const ahead = -x * s - z * c, px = (x * c - z * s) / ahead / (tan * aspect), py = (up - down / ahead) / tan;
      if (ahead < 0.2) return 0.08;
      left = Math.min(left, px); right = Math.max(right, px); low = Math.min(low, py);
      return 1 / (1 + Math.max(0, Math.abs(px) - 1 + RIM, Math.abs(py) - 1 + RIM) / 0.25);
    };
    for (const corner of corners) for (const down of [foot, top]) { const fit = fits(corner, down); least = Math.min(least, fit); all += fit; }
    const middle = fits(this.middle, (foot + top) / 2), aside = Math.min(1, Math.abs((left + right) / 2 - mx));
    const covered = right > left && low < -0.2 ? clamp((right - Math.max(left, mx + wide)) / (right - left), 0, 1) : 0;
    return this.most * (1 - 0.6 * covered) * (1 - 0.2 * aside) * (2 * least + all / 8 + middle) / 4;
  }
}

/** What looking down costs, in metres of a longer view. */
export const stoop = (tilt: number): number => tilt / TILT * STOOP;
