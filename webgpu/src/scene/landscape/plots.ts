import { PlaneNoise } from '../noise';
import type { Country, Made } from './country';

type Farmed = Exclude<Made['fields'], 'none'>;
/** What parts two fields, by the shares of all borders: hedges, some of them lined with trees, and walls laid dry; past those there is a fence that nobody sees from afar. */
export interface Parting { /** Metres of a field along the slope and up it. */ size: readonly [number, number]; hedge: number; wall: number; /** Share of the hedges that trees stand in close together, and of the places in such a hedge and in another where one does. */ lined: number; close: number; seldom: number }
export const PARTINGS: Readonly<Record<Farmed, Parting>> = {
  hedged: { size: [118, 74], hedge: 0.74, wall: 0, lined: 0.34, close: 0.7, seldom: 0.14 },
  pasture: { size: [126, 80], hedge: 0.46, wall: 0.26, lined: 0.62, close: 0.78, seldom: 0.2 },
  open: { size: [330, 170], hedge: 0.3, wall: 0, lined: 0.45, close: 0.72, seldom: 0.08 },
  vines: { size: [104, 66], hedge: 0.16, wall: 0.42, lined: 0.4, close: 0.5, seldom: 0.05 },
  orchard: { size: [104, 66], hedge: 0.5, wall: 0.1, lined: 0.5, close: 0.4, seldom: 0.1 },
};
/** Metres to which the borders of fields follow the land, and places along a side of the map that says how. */
export const REACH = 4000, SIDE = 65;
/** Metres that a border gives way for each metre that the land lies higher than all around it, at most how many, places on each side that count as around, and metres by which nobody ever plowed quite straight. */
const FOLLOWS = 1.7, MOST = 75, AROUND = 2, STRAYS = 8;
/** Metres from a river past which fields no longer lie along it. */
const RIVERSIDE = [320, 950] as const;
/** How unlike each other the fields of a row, and the rows, are in width; and the share of pairs that have been made one. */
export const UNEVEN = { along: [2.1, 0.2], across: [2.3, 0.22] } as const, JOINED = 0.34;
/** Borders across the rows run from one along them to the next: the share of hedges and walls there that stay where they meet none at either end, at one, and at both. */
export const MEETING = [0, 0.4, 1] as const;
/** Metres from one tree to the next where they stand close in a hedge, and how far out of line one may be, as a share of that; places that make a group of them, and the share of groups that are a gap. */
export const TREE_STEP = 9, LOOSE = 0.9, GROUP = 5, GAPS = 0.36;

/** The number `drawn` gives in a shader, for the same whole number. */
const drawnHere = (n: number): number => {
  const state = (Math.imul(n + (1 << 20), 747796405) + 2891336453) >>> 0, word = Math.imul(((state >>> ((state >>> 28) + 4)) ^ state) >>> 0, 277803737) >>> 0;
  return (((word >>> 22) ^ word) >>> 0) / 2 ** 32;
};
const within = (v: number, low: number, high: number): number => Math.min(high, Math.max(low, v)), ease = (a: number, b: number, v: number): number => { const t = within((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** The numbers under which a border, a tree in it and a field are drawn by lot: the same here and in the shader. `along` runs in fields, `row` in rows of them; under `none` nothing ever stands. */
export const NUMBERS = { row: [7, 3], pair: [13, 101, 11], field: [19, 137, 41], side: [59, 173, 7], end: [211, 37, 29], tree: [613, 3], group: [389, 5, 17], bush: [409, 11], none: 97 } as const;

/**
 * How farmed land is parted: rows of fields along the slope, each row divided at places of its own. On a map every place is moved a little across the rows, by how high it lies over its
 * surroundings and how the river bends, so that the borders run with the land. The shader works out the borders from that, and `trees` finds those of them that stand near the home.
 */
export class Plots {
  /** What is added to a place along the rows and across them, in metres, and how fast the second grows toward the east and the south. */
  readonly map = new Float32Array(SIDE * SIDE * 4);
  readonly parting: Parting;
  /** The way the rows run, as a step, and where the middle of the lot lies among them. */
  readonly rows: readonly [number, number];
  readonly home: readonly [number, number];

  constructor({ made, to, river, wild }: Pick<Country, 'made' | 'to' | 'river' | 'wild'>) {
    this.parting = PARTINGS[made.fields as Farmed];
    const noise = new PlaneNoise(made.seed + 401), step = 2 * REACH / (SIDE - 1), at = (i: number): number => i * step - REACH, high = new Float32Array(SIDE * SIDE), along = made.water === 'river' && made.kind !== 'plain' && made.kind !== 'bluff' ? river : null;
    // Rows lie across the view, and so along the river; where there is none they are turned a little, each country in its own way.
    const turn = along ? 0 : (noise.value(3.5, 7.5) - 0.5) * 1.1, [ux, uz] = [-to[1], to[0]], c = Math.cos(turn), s = Math.sin(turn), rows = this.rows = [ux * c - uz * s, ux * s + uz * c] as const, across = [-rows[1], rows[0]] as const;
    for (let j = 0, o = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++, o++) high[o] = wild(at(i), at(j));
    const sense = along ? Math.sign(along(across[0] * 150, across[1] * 150) - along(0, 0)) || 1 : 1;
    for (let j = 0, o = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++, o++) {
      let sum = 0, n = 0;
      for (let q = Math.max(0, j - AROUND); q <= Math.min(SIDE - 1, j + AROUND); q++) for (let p = Math.max(0, i - AROUND); p <= Math.min(SIDE - 1, i + AROUND); p++) { sum += high[q * SIDE + p]!; n++; }
      const x = at(i), z = at(j), edge = ease(REACH, REACH * 0.8, Math.max(Math.abs(x), Math.abs(z)));
      let v = within(FOLLOWS * (high[o]! - sum / n), -MOST, MOST);
      if (along) { const off = along(x, z), beside = ease(RIVERSIDE[1], RIVERSIDE[0], Math.abs(off)); v += (within(sense * off - (x * across[0] + z * across[1]) - sense * along(0, 0), -3 * MOST, 3 * MOST) - v) * beside; }
      this.map[o * 4] = (noise.value(i * 0.71 + 9, j * 0.71) - 0.5) * 2 * STRAYS * edge; this.map[o * 4 + 1] = (v + (noise.value(i * 0.71, j * 0.71 + 9) - 0.5) * 2 * STRAYS) * edge;
    }
    for (let j = 0, o = 1; j < SIDE; j++) for (let i = 0; i < SIDE; i++, o += 4) { const [a, b, c, d] = [Math.max(0, i - 1), Math.min(SIDE - 1, i + 1), Math.max(0, j - 1), Math.min(SIDE - 1, j + 1)]; this.map[o + 1] = (this.map[(j * SIDE + b) * 4 + 1]! - this.map[(j * SIDE + a) * 4 + 1]!) / (b - a) / step; this.map[o + 2] = (this.map[(d * SIDE + i) * 4 + 1]! - this.map[(c * SIDE + i) * 4 + 1]!) / (d - c) / step; }
    this.home = this.on(0, 0);
  }

  /** A place in metres along the rows and across them. */
  private on(x: number, z: number): [number, number] {
    const { map, rows: [ux, uz] } = this, u = within((x + REACH) / (2 * REACH), 0, 1) * (SIDE - 1), v = within((z + REACH) / (2 * REACH), 0, 1) * (SIDE - 1), i = Math.min(SIDE - 2, Math.floor(u)), j = Math.min(SIDE - 2, Math.floor(v)), fu = u - i, fv = v - j;
    const read = (k: 0 | 1): number => { const o = (j * SIDE + i) * 4 + k; return (map[o]! * (1 - fu) + map[o + 4]! * fu) * (1 - fv) + (map[o + SIDE * 4]! * (1 - fu) + map[o + SIDE * 4 + 4]! * fu) * fv; };
    return [x * ux + z * uz + read(0), z * ux - x * uz + read(1)];
  }

  /** The place that lies there on the rows. */
  private off(a: number, b: number): [number, number] {
    const [ux, uz] = this.rows;
    let u = a, v = b;
    for (let k = 0; k < 6; k++) { const [p, q] = this.on(u * ux - v * uz, u * uz + v * ux); u += a - p; v += b - q; }
    return [u * ux - v * uz, u * uz + v * ux];
  }

  /** Trees that stand in the hedges up to `far` metres off, each with two numbers of its own, 0 to 1. The shader draws those farther out. */
  trees(far: number): { x: number; z: number; size: number; kind: number }[] {
    const { size: [long, deep], hedge, wall, lined, close, seldom } = this.parting, out: { x: number; z: number; size: number; kind: number }[] = [], reach = far * 1.5, { row: R, pair: P, side: S, end: E, tree: T, group: G } = NUMBERS;
    /** Where a value that grows with `wave` and `by` passes a whole number. */
    const passes = (k: number, wave: number, by: number, shift: number): number => { let t = k; for (let n = 0; n < 24; n++) t += (k - t - by * Math.sin(wave * t + shift)) * 0.8; return t; };
    const plant = (key: number, m: number, place: (along: number) => [number, number]): void => {
      if (drawnHere(key) >= hedge) return;
      const no = m * T[0] + key * T[1];
      if (drawnHere(no) >= (drawnHere(key + 1) < lined ? close : seldom) || drawnHere(Math.floor(m / GROUP) * G[0] + key * G[1] + G[2]) < GAPS) return;
      const [x, z] = place((m + 0.5 + (drawnHere(no + 1) - 0.5) * LOOSE) * TREE_STEP);
      if (Math.hypot(x, z) < far) out.push({ x, z, size: drawnHere(no + 2), kind: drawnHere(key + 2) });
    };
    /** Whether anything stands on a border along the rows, there where one across them meets it. */
    const meets = (row: number, along: number): boolean => drawnHere(row * E[0] + Math.floor((Math.floor(along / TREE_STEP) + 0.5) * TREE_STEP / (2 * long)) * E[1] + E[2]) < hedge + wall;
    const rows = Math.ceil(reach / deep) + 1, cells = Math.ceil(reach / TREE_STEP);
    for (let row = -rows; row <= rows; row++) {
      const low = passes(row, UNEVEN.across[0], UNEVEN.across[1], 1.7) * deep, top = passes(row + 1, UNEVEN.across[0], UNEVEN.across[1], 1.7) * deep, shift = drawnHere(row * R[0] + R[1]) * 9;
      for (let m = -cells; m <= cells; m++) plant(row * E[0] + Math.floor((m + 0.5) * TREE_STEP / (2 * long)) * E[1] + E[2], m, (along) => this.off(along, low));
      for (let col = Math.floor(shift - reach / long) - 1; col <= Math.ceil(shift + reach / long) + 1; col++) {
        const odd = ((col % 2) + 2) % 2;
        // The border inside a pair that has been made one is gone.
        if (odd === 1 && drawnHere((col - 1) * P[0] + row * P[1] + P[2]) < JOINED) continue;
        const along = (passes(col, UNEVEN.along[0], UNEVEN.along[1], row * 1.3) - shift) * long;
        if (drawnHere(col * S[0] + row * S[1] + S[2] + 6) >= MEETING[Number(meets(row, along)) + Number(meets(row + 1, along))]!) continue;
        for (let m = Math.floor(low / TREE_STEP); m <= Math.floor(top / TREE_STEP); m++) plant(col * S[0] + row * S[1] + S[2], m, (up) => this.off(along, within(up, low, top)));
      }
    }
    return out;
  }
}

export const PLOTS_SIDE = SIDE;

const known = new WeakMap<object, Plots | null>();
/** The fields of a country, null where nobody farms. */
export function plotsOf(country: Country): Plots | null {
  let plots = known.get(country);
  if (plots === undefined) known.set(country, plots = country.made.fields === 'none' ? null : new Plots(country));
  return plots;
}
