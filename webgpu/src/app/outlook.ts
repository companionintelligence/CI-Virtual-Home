import { homeTop, type HomeCut, type HomeView } from '../scene/OpenHome';
import { firstView } from '../scene/firstView';
import type { HomePlan } from '../scene/plan';
import { riseOf, TURN, type Skyline } from './skyline';

/** From where an opened home is looked at, in degrees: `direction` around it from south toward east, `slope` over the horizon. */
export interface Outlook { direction: number; slope: number }

/** The slope each view is made for where nothing stands around the home, and the steepest that one looks down at. */
const SLOPES = { whole: 0, dollhouse: 46, floors: 27, cut: 24 } as const, PLAN = 58, STEEP = 60;
/** Degrees over what is around that show a home well. */
const CLEAR = 3;
/** Degrees beside a cut from which one looks at it, and beyond which it is not seen well. */
const BESIDE = 32, ASKANCE = 62;
/** What a degree around the home weighs against one up. */
const ROUND = 0.2;

const turned = (degrees: number): number => ((degrees + 180) % 360 + 360) % 360 - 180;
/** The direction that a cut opens a home to; null where it is open to the sky. */
const facing = ({ axis, flip = false }: HomeCut): number | null => (axis === 'y' ? null : (axis === 'x' ? 90 : 0) + (flip ? 180 : 0));

/** The lowest storey whose rooms a view shows. */
export const lowest = ({ mode, storey }: HomeView, storeys: HomePlan['storeys']): number => (mode === 'dollhouse' ? storey ?? homeTop(storeys) : Math.max(0, storeys.findIndex((s) => !s.empty)));

/** How an opened home has to stand for one to go into a room of a `storey` from above, or null when it does already: with nothing over the room, and the room there. `cutOff`: the plane has taken it away. */
export function openedFor({ mode }: HomeView, top: number, storey: number, cutOff: boolean): HomeView | null {
  return (mode === 'dollhouse' && storey !== top) || (mode === 'cut' && cutOff) ? { mode: 'dollhouse', storey } : null;
}

/** Whether one looks into a cut from a direction, and not at the back of what is left. */
export function faces(cut: HomeCut, direction: number): boolean { const side = facing(cut); return side === null || Math.abs(turned(direction - side)) <= ASKANCE; }

/** From where a view shows the home best, down to a `storey`: over the houses around it, at a cut from the side it opens, and otherwise as near as possible to `from`. `slope`: the one to begin with when the view has no say in it. */
export function outlookOn({ mode, cut }: HomeView, skyline: Skyline, storey: number, from: number, slope: number = mode === 'cut' && cut?.axis === 'y' ? PLAN : SLOPES[mode]): Outlook {
  const side = mode === 'cut' && cut ? facing(cut) : null, needed = (direction: number): number => riseOf(skyline, storey, direction) + CLEAR;
  const ways = side === null ? [0, 1, -1, 2, -2, 3, -3].map((k) => from + k * TURN) : [...(faces(cut!, from) ? [from] : []), side - BESIDE, side + BESIDE, side];
  const cost = (way: number): number => Math.max(0, needed(way) - slope) + 3 * Math.max(0, needed(way) - STEEP) + ROUND * Math.abs(turned(way - from)), direction = ways.reduce((a, b) => (cost(b) < cost(a) ? b : a));
  return { direction, slope: Math.min(STEEP, Math.max(slope, needed(direction))) };
}

/** Where one first stands to look at a home: radians around it from south toward east. */
export const frontOf = (plan: Pick<HomePlan, 'viewpoint' | 'shown'>): number => { const { eye, target } = firstView(plan); return Math.atan2(eye[0] - target[0], eye[2] - target[2]); };

/** The place of a cut at which it takes nothing away. */
export const wholeAt = ({ flip = false }: HomeCut): number => (flip ? 0 : 1);
/** The side of a cut across an axis that stays, so that it is open to a direction in radians. */
export const openTo = (axis: 'x' | 'z', direction: number): boolean => (axis === 'x' ? Math.sin(direction) : Math.cos(direction)) < 0;
