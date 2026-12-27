import type { Vec2 } from '../geometry/MeshBuilder';
import { PlaneNoise } from '../noise';
import type { LotPlan } from '../plan';
import { ease, naturalGround, OUT, STREET_LEVEL, STREET_REACH, streetHeight, type Country as Wanted } from './land';
import { mesasOf, rockOver, rubbleOver, type Mesa } from './mesas';
import { freeOf, settle as settlePeople, type Settled } from './settlements';
import { shapedByRivers, type Ground, type Relief } from './rivers';

/** Metres from the middle of the lot to where the country ends, in the haze. */
export const COUNTRY_REACH = 9000;

/** Everything a country is made of, with what its kind says where its file says nothing. */
export type Made = Required<Omit<Wanted, 'shore'>> & Pick<Wanted, 'shore'>;
type Kind = Wanted['kind'];
const KINDS: Readonly<Record<Kind, Omit<Made, 'kind' | 'opens' | 'seed' | 'calm'>>> = {
  plain: { drop: 2, rise: 40, water: 'none', woods: 0.13, fields: 'open', rock: 'limestone', snow: Infinity, settled: 'farms' },
  rolling: { drop: 20, rise: 78, water: 'none', woods: 0.26, fields: 'hedged', rock: 'limestone', snow: Infinity, settled: 'farms' },
  valley: { drop: 55, rise: 210, water: 'river', woods: 0.42, fields: 'pasture', rock: 'limestone', snow: Infinity, settled: 'village' },
  mountains: { drop: 70, rise: 1350, water: 'river', woods: 0.5, fields: 'pasture', rock: 'granite', snow: 720, settled: 'farms' },
  canyon: { drop: 130, rise: 150, water: 'river', woods: 0, fields: 'none', rock: 'sandstone', snow: Infinity, settled: 'none' },
  bluff: { drop: 48, rise: 45, water: 'sea', woods: 0.14, fields: 'pasture', rock: 'limestone', snow: Infinity, settled: 'farms' },
  lakeside: { drop: 9, rise: 330, water: 'lake', woods: 0.62, fields: 'pasture', rock: 'granite', snow: Infinity, settled: 'farms' },
  cityhill: { drop: 95, rise: 60, water: 'none', woods: 0.1, fields: 'none', rock: 'granite', snow: Infinity, settled: 'town' },
};
/** What lies around a lot whose land is not level and whose file does not say. */
const USUAL: Readonly<Record<LotPlan['context'], Kind | null>> = { suburb: 'rolling', rural: 'rolling', forest: 'valley', hillside: 'valley', waterfront: 'lakeside', desert: 'canyon', city: null };

type Lot = Pick<LotPlan, 'w' | 'd' | 'grade' | 'street' | 'context' | 'cuts' | 'land'>;

/** What a lot's country is, with every value it has; null where the land is level or a city's. */
export function madeOf({ context, land, w, d, street }: Lot): Made | null {
  if (!land) return null;
  const kind = land.country?.kind ?? USUAL[context];
  if (!kind) return null;
  const opens = land.country?.opens ?? fallsToward(land.heights, street);
  return { ...KINDS[kind], ...(Object.fromEntries(Object.entries(land.country ?? {}).filter(([, v]) => v !== undefined)) as unknown as Wanted), kind, opens, seed: land.country?.seed ?? Math.round(w * 7 + d * 13) } as Made;
}
/** Bearing toward which the places on a lot fall, or away from its street where they are level. */
function fallsToward(heights: readonly (readonly [number, number, number])[], street: LotPlan['street']): number {
  const n = heights.length, mx = heights.reduce((s, h) => s + h[0], 0) / n, mz = heights.reduce((s, h) => s + h[1], 0) / n;
  let x = 0, z = 0;
  for (const [px, pz, y] of heights) { x -= (px - mx) * y; z -= (pz - mz) * y; }
  if (Math.hypot(x, z) < 1) { const out = street ? OUT[street] : OUT.S; x = -out[0]; z = -out[1]; }
  return Math.atan2(x, -z) * 180 / Math.PI;
}

/** The country around a lot, as a height for every place. */
export interface Country {
  made: Made;
  /** The way the view opens, as a step. */ to: Vec2;
  /** Height of the ground in the middle of the lot, and of the open water of the country, null without any. */ base: number; level: number | null;
  /** The ground around the lot, given how that of the lot itself would run on. */ ground(x: number, z: number, own: (x: number, z: number) => number): number;
  /** The country alone, as if there were neither lot nor street. */ wild(x: number, z: number): number;
  /** Rock that stands on it, see `mesas.ts`, and metres of that over the ground at a place. */ mesas: readonly Mesa[]; stands(x: number, z: number): number;
  /** Metres from the middle of the river in its lowest place, where there is one. */ river: ((x: number, z: number) => number) | null;
  /** Metres to the street, 0 on it. */ road(x: number, z: number): number;
  /** Whether something that stands `tall` metres over ground at `y` leaves the view open that the lot was chosen for. */
  clears(x: number, z: number, y: number, tall: number): boolean;
  /** What people have built in it, and whether a place is free of that. */ settled: Settled; free(x: number, z: number): boolean; /** Whether no tree of its woods can stand at a place, whatever its slope: quick to tell. */ treeless(x: number, z: number): boolean;
  /** How dense woods are at a place `y` metres high, 0 to 1, by the fall of the land there toward the east and the south. */
  woods(x: number, z: number, y: number, east: number, south: number): number;
}

/** The kinds that are lived in for their view, and how far out nothing stands up into it. */
const VIEWS: ReadonlySet<Kind> = new Set(['rolling', 'valley', 'mountains', 'canyon', 'bluff', 'lakeside', 'cityhill']), VIEW = 420;
/** How far the lowest land of a country lies over the water at its lot. */
const DRY = 1.1;
/** Up to which share of the height of its table mountains what a river cut is so shallow that they stand in it as well. */
const SHALLOW = 0.4;
/** So steep the tops of table mountains are taken to be where people look for a place to build, in metres per metre. */
const UNBUILT = 2;
/** Metres past the lot, and past its street, over which its own ground passes into the country. */
const NEAR = 5, WIDE = 105, ROADSIDE = 95;

const known = new Map<string, Country>();
/** The country around a lot; the last few are kept, since a home asks for the same one from many sides. */
export function countryOf(lot: Lot): Country | null {
  const made = madeOf(lot);
  if (!made) return null;
  const waters = lot.cuts.flatMap((c) => (c.water ? [c.water.level] : [])), { heights, mounds, street } = lot.land!, key = JSON.stringify([lot.w, lot.d, lot.street, lot.grade, heights, mounds, street, made, waters]), old = known.get(key);
  if (old) return old;
  const country = lay(lot, made, waters[0] ?? null);
  if (known.size > 2) known.delete(known.keys().next().value!);
  known.set(key, country);
  return country;
}

function lay(lot: Lot, made: Made, water: number | null): Country {
  const { street, w, d } = lot, a = made.opens * Math.PI / 180, to: Vec2 = [Math.sin(a), -Math.cos(a)], even = { ...lot, land: { ...lot.land!, uneven: 0 } }, natural = naturalGround(even), base = natural(0, 0);
  // The street as a step in the frame of the view, for the land it needs beside the lot.
  const side: Vec2 = !street ? [0, 0] : street === 'S' || street === 'N' ? [to[0], -to[1]] : [to[1], to[0]], climb = lot.land!.street?.climb ?? 0;
  // Open water at the lot is the lowest there is: the country's own lies as high, or its floor over it.
  const shape = SHAPES[made.kind]({ ...made, way: { side, climb }, drop: water === null ? made.drop : made.water !== 'none' && made.water !== 'river' ? Math.max(1, base - water) : Math.min(made.drop, Math.max(0.6, base - water - DRY)) });
  // In the frame of the view: `along` it and across.
  const open = (x: number, z: number): number => base + shape.height(x * to[0] + z * to[1], z * to[0] - x * to[1]);
  const mesas = made.kind === 'canyon' ? mesasOf(made.seed, made.rise, to, open, (x, z) => shape.deep! < SHALLOW * made.rise || open(x, z) > base - 0.06 * shape.deep!) : [];
  const wild = mesas.length === 0 ? open : (x: number, z: number): number => rubbleOver(mesas, x, z, open(x, z)), stands = (x: number, z: number): number => rockOver(mesas, x, z);
  const out = street ? OUT[street] : OUT.none, wide = street === 'S' || street === 'N', front = (wide ? d : w) / 2, way = streetHeight(lot), beside = new Float64Array(2 * STREET_REACH + 3);
  // Along the front of the lot, metre by metre: every place beside the street asks for it.
  if (street) for (let i = 0; i < beside.length; i++) { const t = i - STREET_REACH - 1; beside[i] = natural(wide ? t : out[0] * front, wide ? out[1] * front : t); }
  const before = street ? (t: number): number => { const s = t + STREET_REACH + 1, i = Math.floor(s); return beside[i]! + (beside[i + 1]! - beside[i]!) * (s - i); } : null;
  const road = (x: number, z: number): number => { if (!street) return Infinity; const beyond = x * out[0] + z * out[1] - front; return Math.hypot(Math.max(-beyond, beyond - STREET_LEVEL, 0), Math.max(Math.abs(wide ? x : z) - STREET_REACH, 0)); };
  const clears: Country['clears'] = (x, z, y, tall) => {
    const ahead = x * to[0] + z * to[1], far = Math.hypot(x, z);
    return !VIEWS.has(made.kind) || far > VIEW || ahead < far * 0.4 || y + tall < base + 1.2 + far * 0.012;
  };
  const level = shape.level === null ? null : base + shape.level, river: Country['river'] = shape.river && ((x, z) => shape.river!(x * to[0] + z * to[1], z * to[0] - x * to[1])), half = Math.hypot(w, d) / 2;
  const ground: Country['ground'] = (x, z, own) => {
    const beside = Math.hypot(Math.max(Math.abs(x) - w / 2, 0), Math.max(Math.abs(z) - d / 2, 0));
    if (beside <= NEAR) return own(x, z);
    const off = road(x, z), k = Math.min(ease(NEAR, WIDE, beside), ease(0, ROADSIDE, off));
    if (k >= 1) return wild(x, z);
    let y = own(x, z);
    if (before) {
      const t = Math.min(STREET_REACH, Math.max(-STREET_REACH, wide ? x : z));
      // Along a street that climbs, the ground beside it climbs as well, with the same fall across it as on the lot.
      y += (way(t) - before(t)) * ease(NEAR, 40, beside);
    }
    return y + (wild(x, z) - y) * k;
  };
  const near = lot.context === 'forest' ? 26 : 48;
  // Houses, roads and woods are looked for when somebody asks for them: a home is planned without.
  let people: Settled | null = null, clear: ReturnType<typeof freeOf> | null = null, trees: Country['woods'] | null = null;
  const settled = (): Settled => (people ??= settlePeople({ made, to, level, base, half, wild: (x, z) => ground(x, z, natural) + (stands(x, z) > 0 ? UNBUILT * (x + z) : 0), river, road, clears })), free: Country['free'] = (x, z) => (clear ??= freeOf(settled()))(x, z);
  return {
    made, to, base, wild, mesas, stands, road, clears, get settled() { return settled(); }, free, treeless: (x, z) => made.woods <= 0 || Math.hypot(x, z) < half + near || road(x, z) <= 14 || !free(x, z), level, river,
    woods: (x, z, y, east, south) => (trees ??= woodsOf(made, { base, level, river, road, wild, clears, free, near, half }))(x, z, y, east, south),
    ground,
  };
}

/** Metres that trees end under the snow that never melts, over the lot at least, since snow that lies lower is that of a winter and falls on woods as well, and over which they thin out. */
const TREE_LINE = { under: 180, least: 420, over: 340 } as const;
/** Where trees stand: in gullies, on north sides and wherever it is too steep to farm, but not on bare rock, over their line, on the shore or before the windows. */
function woodsOf(made: Made, { base, level, river, road, wild, clears, free, near, half }: Pick<Country, 'base' | 'level' | 'river' | 'road' | 'wild' | 'clears' | 'free'> & { near: number; half: number }): Country['woods'] {
  if (made.woods <= 0) return () => 0;
  const noise = new PlaneNoise(made.seed + 83), farmed = made.fields !== 'none', line = base + Math.max(made.snow - TREE_LINE.under, TREE_LINE.least);
  const likes = (x: number, z: number, east: number, south: number): number => { const slope = Math.hypot(east, south); return noise.fbm(x / 210, z / 210, 3) * 0.8 + noise.fbm(x / 900 + 7, z / 900, 2) * 0.35 + 0.11 * Math.min(1, Math.max(-0.6, south / 0.4)) + (farmed ? 0.17 : 0.05) * ease(0.1, 0.42, slope); };
  // As much of the land is wooded as was asked for: what the places that like trees best have in common is taken from a few hundred of them.
  const seen: number[] = [];
  for (let k = 0; k < 420; k++) { const a = k * 2.399963, r = 140 + 2600 * (k / 420), x = Math.cos(a) * r, z = Math.sin(a) * r, y = wild(x, z); if (level !== null && y < level) continue; seen.push(likes(x, z, (wild(x + 12, z) - y) / 12, (wild(x, z + 12) - y) / 12)); }
  seen.sort((p, q) => q - p);
  const least = seen[Math.min(seen.length - 1, Math.floor(made.woods * seen.length))] ?? 1;
  return (x, z, y, east, south) => {
    const far = Math.hypot(x, z);
    if (far < half + near) return 0;
    const slope = Math.hypot(east, south);
    let v = ease(half + near, half + near + 45, far) * ease(least - 0.012, least + 0.035, likes(x, z, east, south)) * (1 - ease(0.95, 1.35, slope)) * ease(14, 34, road(x, z));
    if (v > 0 && (!free(x, z) || !clears(x, z, y, 13))) return 0;
    if (v > 0 && level !== null) v *= ease(0.6, 2.4, y - level);
    if (v > 0 && Number.isFinite(line)) v *= ease(line, line - TREE_LINE.over, y + 240 * (noise.value(x / 330, z / 330 + 60) - 0.5));
    if (v > 0 && river && y < base) v *= ease(12, 26, Math.abs(river(x, z)));
    return v;
  };
}

/** A country in the frame of its view: `a` metres along it, `b` across, to its right. Heights are over the lot. */
interface Shape { height(a: number, b: number): number; /** Of its open water. */ level: number | null; river: ((a: number, b: number) => number) | null; /** Metres from a plateau down to what cut it. */ deep?: number }

/** Noise folded at its middle into a ridge, 0 to 1. */
const ridge = (v: number, round: number): number => 1 - (Math.hypot(2 * v - 1, round) - round);
/** Whether something lies within a band, 1 in the middle of it. */
const bump = (v: number, r: number): number => Math.exp(-(v * v) / (r * r));

/** Hills and ranges on the horizon, from `from` metres on. */
function horizon(seed: number, rise: number, from: number): (a: number, b: number) => number {
  const noise = new PlaneNoise(seed + 71);
  return (a, b) => {
    const far = Math.hypot(a, b);
    if (far < from) return 0;
    const u = a + 700 * (noise.value(a / 1500, b / 1500) - 0.5), v = b + 700 * (noise.value(a / 1500 + 20, b / 1500) - 0.5), crest = ridge(noise.fbm(u / 2600, v / 2600, 3), 0.2);
    return rise * ease(from, 7600, far) * (0.18 + 0.95 * crest * crest * (0.7 + 0.5 * noise.fbm(a / 640, b / 640, 3)));
  };
}

/**
 * High mountains, from `ALPS.from` metres on: a few large masses, from whose crests ridges branch off, and from those again. Each generation of ridges is laid only over what the one
 * before raised, so that valleys stay wide and smooth while the heights are cut up.
 */
const ALPS = { from: 2300, to: 5400, /** Metres from one of the largest ridges to the next, how many times closer together each generation is, and what share of the height the first has. */ apart: 2700, closer: 2.13, share: 0.5, /** Generations. */ times: 4, /** Metres that crests wander. */ wander: 620, /** Radians by which each is turned against the last. */ turned: 0.66, /** How much of the smaller ridges is left between the larger ones. */ valleys: 0.3, /** The share of the height of each generation against the one before. */ finer: 0.58, /** How far weather has rounded the crests, 0 for the edge of a knife. */ round: 0.12,
  /** The masses in the frame of the view: metres along it and across, how far each reaches, and how high it is against the others. Before the first gap in the hills stands the highest. */
  masses: [[5700, -900, 3300, 1.05], [6900, 2500, 3000, 1], [5200, 5200, 2900, 0.86], [4900, -4900, 3000, 0.92], [8300, -3600, 2800, 1.12], [900, 6800, 3000, 0.8], [600, -7000, 3000, 0.84], [-5600, 3300, 3200, 0.8], [-6200, -2600, 3300, 0.85]] };
function alps(seed: number, rise: number): (a: number, b: number) => number {
  const noise = new PlaneNoise(seed + 73), warp = new PlaneNoise(seed + 79), side = ALPS.masses.map(([a, b, reach, tall], k) => [a! * (0.94 + 0.12 * warp.value(k * 3.7, 0.5)), (seed % 2 ? -b! : b!) + 700 * (warp.value(k * 3.7, 5.5) - 0.5), reach!, tall!] as const), c = Math.cos(ALPS.turned) * ALPS.closer, s = Math.sin(ALPS.turned) * ALPS.closer;
  return (a, b) => {
    const far = Math.hypot(a, b), stands = ease(ALPS.from, ALPS.to, far);
    if (stands <= 0) return 0;
    const u = a + ALPS.wander * 2 * (warp.fbm(a / 1900, b / 1900, 2) - 0.5), v = b + ALPS.wander * 2 * (warp.fbm(a / 1900 + 30, b / 1900, 2) - 0.5), mass = side.reduce((most, [ma, mb, reach, tall]) => { const d = Math.hypot(u - ma, v - mb) / reach; return d >= 1 ? most : Math.max(most, tall * (1 - d * d) * (1 - d * d)); }, 0);
    let x = u / ALPS.apart, y = v / ALPS.apart, sum = 0, on = 1, share = ALPS.share;
    for (let k = 0; k < ALPS.times; k++) {
      const e = 2 * noise.value(x + k * 17.3, y - k * 9.1) - 1, n = 1 + ALPS.round - Math.sqrt(e * e + ALPS.round * ALPS.round), crest = n * n * on;
      sum += crest * share; on = Math.min(1, crest * 1.8 + ALPS.valleys); share *= ALPS.finer;
      [x, y] = [x * c - y * s, x * s + y * c];
    }
    // Under a summit the mass itself is high, whatever its ridges do.
    return rise * stands * (0.16 + 0.24 * noise.fbm(u / 3100 + 9, v / 3100, 2) + mass * (0.5 + 0.8 * sum)) * (0.68 + 0.45 * sum);
  };
}
/** A land with others behind it, far enough from the lot that nothing near it changes. */
const behind = (other: (a: number, b: number) => number, near: Shape): Shape => ({ ...near, height: (a, b) => { const far = Math.hypot(a, b), k = ease(BEHIND.from, BEHIND.to, far); return k <= 0 ? near.height(a, b) : (k >= 1 ? 0 : near.height(a, b) * (1 - k)) + k * (BEHIND.over + other(a, b)); } });
/** Where the land behind takes over, in metres, and how high its valleys lie over the lot. */
const BEHIND = { from: 1500, to: 2500, over: 40 };

/** A land that rivers have shaped around one that runs across the view. */
interface Rivers {
  /** Half the width of the valley's floor. */ floor(b: number): number; /** How far the river wanders. */ wander: number; /** Lift, slope and softness of the land by its distance from the floor, below 0 on the side of the lot. */
  lift(off: number, b: number): number; stands(off: number): number; soft(off: number): number;
  /** Height of the lot over the floor, of the land around over the lot, and the reach of floor in which that is measured. */ drop: number; rise: number; within: number;
  /** Metres that the floor lies under where the water stands. */ under?: number; /** Changes heights over the floor before they are used. */ over?(h: number, a: number, b: number): number; /** How rugged slopes are close by. */ rough: number; river: boolean; level: number | null; way: Way;
}

/** The grid of the rivers is turned against the view, so that no line of it is seen from its end. */
const TURNED = 0.46, TC = Math.cos(TURNED), TS = Math.sin(TURNED);

function rivers(seed: number, r: Rivers): Shape {
  const wind = new PlaneNoise(seed + 3), bend = new PlaneNoise(seed + 13), fine = new PlaneNoise(seed + 29);
  // Where the valley runs is asked for several times in a row at one place.
  let across = NaN, runs = 0;
  const axis = (b: number): number => { if (b !== across) { across = b; runs = r.wander * 2 * (wind.fbm(b / 1150 + 5, 0.5, 2) - 0.5); } return runs; };
  const ground: Ground = {
    reach: COUNTRY_REACH + 900, seed,
    lift: (u, v) => { const a = u * TC - v * TS, b = u * TS + v * TC; return r.lift(a - axis(b), b); },
    held: (u, v) => { const a = u * TC - v * TS, b = u * TS + v * TC; return Math.abs(a - axis(b)) < r.floor(b) ? 0 : null; },
    stands: (u, v) => r.stands(u * TC - v * TS), soft: (u, v) => r.soft(u * TC - v * TS),
  };
  const relief = shapedByRivers(ground), { scale, site: [sa, sb] } = settle(relief, r), under = r.under ?? 0;
  /** Heights over the floor, bent a little everywhere, for nothing in nature runs straight. */
  const over = (a: number, b: number): number => {
    const u = a * TC + b * TS + 70 * (bend.fbm(a / 330, b / 330, 2) - 0.5), v = b * TC - a * TS + 70 * (bend.fbm(a / 330 + 40, b / 330, 2) - 0.5), h = toe(relief.at(u, v) * scale);
    return r.over ? r.over(h, a, b) : h;
  };
  const own = r.over ? over(sa, sb) : r.drop + under, river = (a: number, b: number): number => a + sa - axis(b + sb) - r.floor(b + sb) * 0.5 * Math.sin((b + sb) / 190 + 2 * wind.value((b + sb) / 400, 7.5));
  return {
    level: r.level === null ? null : under - own + r.level, river: r.river ? river : null,
    height: (a, b) => {
      const pa = a + sa, pb = b + sb, h = over(pa, pb), far = Math.hypot(a, b), y = h - own;
      // Gullies and ribs too fine for the grid, where it is steep. They begin at the foot of a slope: cut off there, they would leave a step.
      const s = r.rough > 0 && h > 0 ? Math.min(1.2, relief.steepness(pa * TC + pb * TS, pb * TC - pa * TS) * scale) * ease(0, 14, h) : 0;
      return y + (s > 0 ? r.rough * s * ease(0.04, 0.16, s) * (30 * (ridge(fine.fbm(pa / 88, pb / 88, 2), 0.1) - 0.62) + ease(700, 2600, far) * 60 * (ridge(fine.fbm(pa / 260 + 9, pb / 260, 2), 0.06) - 0.62)) : 0) + 2.4 * (fine.fbm(a / 47, b / 47 + 30, 2) - 0.5) * ease(0, 9, h);
    },
  };
}

/** What came down a slope lies at its foot and leads over into the floor. */
const TOE = 7, toe = (h: number): number => (h <= 0 ? 0 : h * h / (h + TOE));

/** The most that it is worth to a place that the ground falls before it, and that it lies on a spur. */
const FALLS = 14, SPUR = 12;
/** Finds where in a land its lot lies: on the side of the valley, as high over it as wanted, on a spur from which one sees along and across. Scales the land so that it is as high as wanted. */
function settle(relief: Relief, { drop, rise, within, under = 0, over, way: { side, climb } }: Rivers): { scale: number; site: Vec2 } {
  const at = (a: number, b: number): number => relief.at(a * TC + b * TS, b * TC - a * TS), tops: number[] = [];
  for (let a = 200; a < within; a += within / 26) for (let b = -within; b <= within; b += within / 20) tops.push(at(a, b));
  tops.sort((p, q) => p - q);
  const scale = (drop + rise + under) / Math.max(1, tops[Math.floor(tops.length * 0.97)]!), of = (a: number, b: number): number => { const h = toe(at(a, b) * scale); return over ? over(h, a, b) : h; }, wanted = drop + under;
  // Places about as high as wanted, each with the most that it can still be worth: that much is known from where it lies.
  const places: { a: number; b: number; h: number; most: number; k: number }[] = [];
  let k = 0;
  for (let b = -1100; b <= 1100; b += 55) for (let a = -60; a > -1500; a -= 22) {
    const h = of(a, b);
    if (h >= wanted * 0.86 && h <= wanted * 1.14 + 1) places.push({ a, b, h, k: k++, most: FALLS + SPUR - Math.abs(b) / 120 - Math.abs(h - wanted) * 30 / wanted + a / 90 });
  }
  let best = -Infinity, first = 0, site: Vec2 = [-400, 0], own = wanted;
  // The best of them is found when none that is left can be worth more. Of two that are worth the same the first one counts.
  for (const { a, b, h, most, k } of places.sort((p, q) => q.most - p.most)) {
    if (most < best - 1e-6) break;
    const down = h - of(a + 60, b), aside = Math.abs(of(a, b + 60) - of(a, b - 60)), spur = h - (of(a, b - 130) + of(a, b + 130)) / 2, sees = [140, 260, 420].reduce((s, t) => s + Math.min(0, h + 4 - of(a + t, b)), 0), score = Math.min(down, FALLS) - aside * 0.8 + Math.max(-20, Math.min(SPUR, spur)) + sees * 0.6 - Math.abs(b) / 120 - Math.abs(h - wanted) * 30 / wanted + a / 90 - [-240, -120, 120, 240].reduce((s, t) => s + Math.abs(of(a + side[0] * t, b + side[1] * t) - h - climb * t), 0) * (side[0] === 0 && side[1] === 0 ? 0 : 0.2);
    if (score > best || (score === best && k < first)) { best = score; first = k; site = [a, b]; own = h; }
  }
  // Then it lies exactly as high as wanted.
  const before = (y: number): number => (y + Math.sqrt(y * y + 4 * TOE * y)) / 2;
  return { scale: over ? scale : scale * before(wanted) / before(own), site };
}

/** The street before a lot: the way it runs, as a step in the frame of the view, and what it climbs on it. */
interface Way { side: Vec2; climb: number }

const SHAPES: Readonly<Record<Kind, (made: Made & { way: Way }) => Shape>> = {
  plain: ({ seed, rise, drop }) => {
    const noise = new PlaneNoise(seed + 5), far = horizon(seed, rise, 2600);
    return { level: null, river: null, height: (a, b) => { const r = Math.hypot(a, b); return -drop * ease(30, 500, r) + (noise.fbm(a / 420, b / 420, 2) - 0.5) * 7 * ease(20, 400, r) + 1.6 * (noise.fbm(a / 74, b / 74 + 9, 2) - 0.5) + far(a, b); } };
  },
  rolling: ({ seed, drop, rise, water, way }) => rivers(seed, { way, floor: () => 24, wander: 130, lift: (off) => 40 + 30 * ease(1500, 5000, Math.abs(off)), stands: () => 0.42, soft: () => 1, drop, rise, within: 1500, rough: 0, river: water === 'river', level: null }),
  valley: ({ seed, drop, rise, water, way }) => rivers(seed, { way, floor: () => 165, wander: 210, lift: (off) => 70 + 40 * ease(1200, 4500, Math.abs(off)), stands: () => 0.75, soft: (a) => 0.85 - 0.4 * ease(1200, 4000, Math.abs(a)), drop, rise, within: 1700, rough: 0.12, river: water === 'river', level: null }),
  mountains: ({ seed, drop, rise, water, way }) => behind(alps(seed, rise), rivers(seed, {
    way, floor: () => 260, wander: 330, lift: (off) => (off < 0 ? 24 + 80 * ease(1200, 4600, -off) : 24 + 215 * ease(2900, 6200, off)), stands: (a) => 0.58 + 0.6 * ease(1500, 4800, Math.abs(a)), soft: (a) => 0.85 - 0.77 * ease(1500, 4600, Math.abs(a)),
    drop, rise, within: 7000, rough: 0.3, river: water === 'river', level: null,
  })),
  lakeside: ({ seed, drop, rise, water, way }) => rivers(seed, { way, floor: (b) => 40 + 330 * bump(b, 1500), wander: 260, lift: (off) => 52 + 95 * ease(500, 3600, Math.abs(off)), stands: (a) => 0.6 + 0.4 * ease(500, 3000, Math.abs(a)), soft: (a) => 0.85 - 0.6 * ease(700, 3200, Math.abs(a)), drop, rise, within: 2600, under: 16, rough: 0.16, river: false, level: water === 'none' ? null : 0 }),
  canyon: ({ seed, drop, water, way }) => canyon(seed, drop, water === 'river', way),
  bluff: ({ seed, drop, rise, water }) => bluff(seed, drop, rise, water),
  cityhill: ({ seed, drop, rise, water }) => cityhill(seed, drop, rise, water),
};

/** Layers of rock from the river up, each as thick as its share: what is hard stands as a wall, what is soft lies as a slope before the next. */
const LAYERS: readonly (readonly [thick: number, hard: boolean])[] = [[0.1, false], [0.2, true], [0.16, false], [0.1, true], [0.12, false], [0.26, true], [0.06, false]];
/** The way each layer takes: a wall rises over a tenth of the way that its height would take, a slope over the rest. */
const WAYS = LAYERS.map(([thick, hard]) => thick * (hard ? 0.16 : 1.9)), ALL_WAYS = WAYS.reduce((p, q) => p + q, 0), THICK = LAYERS.map(([thick]) => thick);
/** Turns even slopes into steps of walls and aprons, 0 to 1. */
function stepped(t: number): number {
  if (t <= 0 || t >= 1) return t;
  let left = t * ALL_WAYS, y = 0;
  for (let k = 0; k < WAYS.length; k++) { const way = WAYS[k]!, thick = THICK[k]!; if (left <= way) return y + thick * left / way; left -= way; y += thick; }
  return 1;
}

/** A plateau that a river and its side streams have cut to the bottom. Table mountains stand on it, see `mesas.ts`. */
function canyon(seed: number, drop: number, river: boolean, way: Way): Shape {
  const flutes = new PlaneNoise(seed + 41), top = drop * 1.02;
  const flat = (h: number, a: number, b: number): number => {
    const flute = 0.05 * ridge(flutes.fbm(a / 58, b / 58, 2), 0.05), t = h / (drop * 1.55) - flute;
    return t >= 1 ? top + (h - drop * 1.55) * 0.012 : stepped(Math.max(0, t)) * top;
  };
  const base = rivers(seed, { floor: () => 26, wander: 260, lift: () => 120, stands: () => 1.3, soft: () => 0.12, drop, rise: drop * 2.2, within: 1500, over: flat, rough: 0, river, level: null, way });
  return { ...base, deep: drop, height: (a, b) => base.height(a, b) + 1.5 * (flutes.fbm(a / 31, b / 31 + 50, 2) - 0.5) };
}

/** High ground that breaks off toward the view, along a coast with headlands and coves, or over a plain. */
function bluff(seed: number, drop: number, rise: number, water: Made['water']): Shape {
  const coast = new PlaneNoise(seed + 51), rock = new PlaneNoise(seed + 53), land = new PlaneNoise(seed + 57), hills = horizon(seed, rise * 3.4, 2300), sea = water === 'sea' || water === 'lake', foot = -drop - (sea ? 7 : 0);
  /** Metres from the edge out to the view, below 0 on the land. */
  const past = (a: number, b: number): number => {
    const coves = 330 * (coast.fbm(b / 620 + 3, 0.7, 3) - 0.5) + 60 * (coast.fbm(b / 120, 4.2, 2) - 0.5), near = 1 - bump(b, 240);
    // Before the lot the edge keeps its distance; farther along two headlands stand out into the view and show their walls.
    return a - 62 - coves * near - 780 * bump(b - 800, 270) - 330 * bump(b + 640, 210) - (13 * (ridge(rock.fbm(a / 34, b / 34, 2), 0.06) - 0.5) + 5 * (rock.fbm(a / 9, b / 9, 2) - 0.5));
  };
  const high = (a: number, b: number): number => { const r = Math.hypot(a, b); return (land.fbm(a / 260, b / 260, 3) - 0.5) * 2 * (3 + rise * 0.5 * ease(80, 900, r)) + rise * ease(120, 1500, -a + Math.abs(b) * 0.35) * (0.5 + land.fbm(a / 700, b / 700, 2)) + (a < 500 ? hills(a, b) : 0); };
  return {
    level: sea ? -drop : null, river: null,
    height: (a, b) => {
      const p = past(a, b), top = high(a, b), tall = top - foot;
      if (p < -14) return top;
      // The turf bends down to the edge, then the wall falls in two or three beds of rock onto its own rubble.
      const lip = -2.2 * ease(-14, 0, p), fall = tall * 0.3, t = p / fall;
      if (p <= 0) return top + lip;
      const wall = 0.36 * ease(0, 0.17, t) + 0.05 * ease(0.17, 0.36, t) + 0.33 * ease(0.36, 0.56, t) + 0.2 * ease(0.5, 1.9, t) + 0.06 * ease(1.5, 5, t);
      return top + lip - (tall - 2.2) * wall + (sea ? 0 : (land.fbm(a / 300, b / 300 + 9, 2) - 0.5) * 6 * ease(1, 6, t) + hills(a, b));
    },
  };
}

/** A hill that a town climbs, over the rest of it. */
function cityhill(seed: number, drop: number, rise: number, water: Made['water']): Shape {
  const noise = new PlaneNoise(seed + 61), hills = horizon(seed, 340, 2700), level = water === 'none' ? null : -drop - 1.5;
  return {
    level, river: null,
    height: (a, b) => {
      const r = Math.hypot(a, b), slope = a + 90 * (noise.fbm(b / 420, 2.5, 2) - 0.5) * ease(60, 400, Math.abs(b)), down = -drop * (0.8 * ease(-70, 400, slope) + 0.2 * ease(250, 800, slope)), up = rise * ease(-20, -420, slope) * (0.75 + 0.5 * noise.fbm(a / 380, b / 380, 2)), other = 58 * bump(a - 1150, 420) * bump(b + 900, 520) + 44 * bump(a - 1700, 480) * bump(b - 760, 600);
      return down + up + other * (noise.fbm(a / 300, b / 300 + 4, 2) + 0.5) + hills(a, b) - (level !== null ? 9 * ease(760, 900, slope) * (1 - ease(1900, 2300, slope)) * ease(0.36, 0.5, noise.fbm(b / 900, 8.5, 2) + 0.12) : 0) + (r > 80 ? 1.2 * (noise.fbm(a / 60, b / 60, 2) - 0.5) : 0);
    },
  };
}
