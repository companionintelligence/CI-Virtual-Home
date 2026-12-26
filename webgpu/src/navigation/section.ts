import type { HomeCut } from '../scene/OpenHome';
import type { HomePlan } from '../scene/plan';

/** Metres of a room behind the plane at which one begins to see something of it, and from which on more of them add nothing. */
const LEAST = 0.7, DEEP = 2;
/** Metres before the end of a room at which its wall may begin. */
const WALL = 0.25;
/** The nearest a cut comes to the ends of the home, and how much less it is worth there, both as a share. */
const END = 0.25, ASIDE = 0.15;
/** Metres from one place to the next that is tried. */
const STEP = 0.1;
/** Width in metres of the strips in which one looks past what stands in a room. */
const STRIP = 0.25;

/** Metres over a floor and under a ceiling from which on a cut from above shows a room, and the height over a floor at which it does so best. */
const OVER = 0.35, UNDER = 0.2, BEST = 1.5;

/** The ground a home covers. */
interface Ground { min: { x: number; z: number }; max: { x: number; z: number } }

/**
 * Where to cut a home across an axis: near its middle, but where one looks into its rooms, and not at a wall between them or at the back of what parts one or
 * stands in it taller than the eyes. `flip` as in the cut itself.
 */
export function sectionOf({ rooms, storeys, colliders = [] }: Pick<HomePlan, 'rooms'> & Partial<Pick<HomePlan, 'storeys' | 'colliders'>>, { min, max }: Ground, axis: 'x' | 'z', flip: boolean): HomeCut {
  const along = axis === 'x' ? 0 : 2, across = 2 - along, low = min[axis], length = max[axis] - low, others = new Set(storeys?.flatMap((s) => (s.empty ? s.levels : [])));
  const own = rooms.filter((r) => r.indoor && !others.has(r.level)).map(({ box: { min: a, max: b } }) => {
    const eyes = a[1] + BEST, tall = colliders.filter((c) => c.min[1] < eyes && c.max[1] > eyes && [along, across].every((k) => c.min[k]! < b[k]! && c.max[k]! > a[k]!));
    // In strips across the view, each with how far what stands in it reaches along it.
    const n = Math.max(1, Math.round((b[across]! - a[across]!) / STRIP)), wide = (b[across]! - a[across]!) / n;
    return { a, b, weight: wide * (b[1] - a[1]), strips: Array.from({ length: n }, (_, i) => { const x = a[across]! + (i + 0.5) * wide; return tall.filter((c) => c.min[across]! < x && c.max[across]! > x).map((c) => [c.min[along]!, c.max[along]!] as const); }) };
  });
  const seen = (place: number): number => own.reduce((sum, { a, b, weight, strips }) => {
    const before = place - a[along]!, after = b[along]! - place, deep = flip ? after : before;
    if ((flip ? before : after) <= WALL || deep <= LEAST) return sum;
    return sum + weight * strips.reduce((open, stands) => open + Math.min(1, Math.max(0, (stands.reduce((free, [from, to]) => Math.min(free, flip ? (to > place ? Math.max(0, from - place) : free) : from < place ? Math.max(0, place - to) : free), deep) - LEAST) / (DEEP - LEAST))), 0);
  }, 0);
  let at = 0.5, most = -1;
  for (let i = 0, n = Math.ceil(length * (0.5 - END) / STEP); i <= 2 * n; i++) {
    // From the middle outward, so that the nearer one of two equal places is taken.
    const aside = Math.ceil(i / 2) / n * (0.5 - END), share = 0.5 + (i % 2 ? aside : -aside), worth = seen(low + length * share) * (1 - ASIDE * aside / (0.5 - END));
    if (worth > most + 1e-6) { most = worth; at = share; }
  }
  return { axis, at, flip };
}

/**
 * The height at which to cut a home from above, the nearest to the one asked for at which one looks into rooms: between a ceiling and the floor over it, and
 * in the roof, there is nothing to see. Without one it is the best for the highest storey anybody lives in. `top` is that of the home, where nothing is cut.
 * Whoever goes up or down in steps comes `from` another height, and is not held where the rooms end.
 */
export function levelOf({ storeys }: Pick<HomePlan, 'storeys'>, top: number, asked: number | null = null, from: number | null = null): number {
  const open = storeys.map(({ floor, ceiling }): readonly [number, number] => [floor + OVER, Math.max(floor + OVER, ceiling - UNDER)]);
  if (asked === null) { const at = Math.max(0, storeys.findLastIndex((s) => !s.empty)); return Math.min(open[at]![1], storeys[at]!.floor + BEST); }
  if (asked >= top || open.some(([low, high]) => asked >= low && asked <= high)) return Math.min(top, asked);
  const ends = [...open.flat(), top], onward = from === null ? [] : ends.filter((end) => (asked > from ? end > asked : end < asked));
  return (onward.length > 0 ? onward : ends).reduce((a, b) => (Math.abs(b - asked) < Math.abs(a - asked) ? b : a));
}
