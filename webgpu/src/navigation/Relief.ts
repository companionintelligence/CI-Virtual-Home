import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { groundNormal } from '../scene/groundNormal';
import type { Walkable } from '../scene/plan';
import { STEP } from './visitor';

type Rect = Walkable['rect'];
export type Height = (x: number, z: number) => number;

/** Metres between the places where the ground is measured. */
const CELL = 0.25;
/** Where the ground between them is this far from a smooth sheet through them, or rises this much from one to the next, it is asked for every time: at walls, pools and light wells. */
const ROUGH = 0.02, BROKEN = 0.3;
/** Nobody walks where the ground rises more than one step within this many metres. That is a slope of 35 degrees, and a wall that is higher than a step. */
export const STRIDE = 0.64;
/** Rises per metre up to which nothing within a stride can be too steep. */
const GENTLE = 0.45;
/** How finely a ray feels for the ground where that is broken. */
const FEEL = 0.04;
const HALF = STRIDE / 2, SLANT = HALF * Math.SQRT1_2;

/**
 * The open ground of a lot as it lies: a flat grid of heights that is filled in where it is asked about, so that a question costs about as
 * much as one about a level floor. Around walls and holes, where a grid would draw a ramp, it goes back to the ground itself.
 */
export class Relief {
  /** Heights of the corners of the cells, and what the cells are: 0 not known yet, 1 a gentle sheet, 2 a steeper one, 3 broken. */
  private readonly heights: Float32Array;
  private readonly kinds: Uint8Array;
  private readonly wide: number; private readonly deep: number;
  private readonly x0: number; private readonly z0: number;

  constructor(private readonly ground: Height, { x, z, w, d }: Rect) {
    // One cell more on each side, for whoever stands on the edge.
    this.x0 = x - CELL; this.z0 = z - CELL; this.wide = Math.ceil(w / CELL) + 2; this.deep = Math.ceil(d / CELL) + 2;
    this.heights = new Float32Array((this.wide + 1) * (this.deep + 1)).fill(NaN);
    this.kinds = new Uint8Array(this.wide * this.deep);
  }

  at(x: number, z: number): number {
    const u = (x - this.x0) / CELL, v = (z - this.z0) / CELL, i = Math.floor(u), j = Math.floor(v);
    if (i < 0 || j < 0 || i >= this.wide || j >= this.deep || this.kind(i, j) === 3) return this.ground(x, z);
    return this.sheet(i, j, u - i, v - j);
  }

  /** Which way is up from the ground, as it feels under a foot. */
  normal(x: number, z: number, reach = 0.15): Vec3 { return groundNormal((x, z) => this.at(x, z), x, z, reach); }

  /** Whether the ground is too steep to stand on: a bank, or the edge of a wall that is higher than a step. */
  steep(x: number, z: number): boolean {
    const i = Math.floor((x - this.x0) / CELL), j = Math.floor((z - this.z0) / CELL);
    // A stride reaches into the cells around this one and those beyond.
    let gentle = i > 1 && j > 1 && i < this.wide - 2 && j < this.deep - 2;
    for (let b = -2; gentle && b <= 2; b++) for (let a = -2; a <= 2; a++) if (this.kind(i + a, j + b) !== 1) { gentle = false; break; }
    if (gentle) return false;
    return Math.abs(this.at(x + HALF, z) - this.at(x - HALF, z)) > STEP || Math.abs(this.at(x, z + HALF) - this.at(x, z - HALF)) > STEP
      || Math.abs(this.at(x + SLANT, z + SLANT) - this.at(x - SLANT, z - SLANT)) > STEP || Math.abs(this.at(x + SLANT, z - SLANT) - this.at(x - SLANT, z + SLANT)) > STEP;
  }

  /** Metres along a ray to where it goes through the ground within the lot, from above or from below, or infinity. */
  meets([ox, oy, oz]: Vec3, [dx, dy, dz]: Vec3, far: number): number {
    const x1 = this.x0 + this.wide * CELL, z1 = this.z0 + this.deep * CELL;
    let from = 0, to = far;
    for (const [o, d, low, high] of [[ox, dx, this.x0, x1], [oz, dz, this.z0, z1]] as const) {
      if (Math.abs(d) < 1e-9) { if (o < low || o > high) return Infinity; continue; }
      from = Math.max(from, Math.min((low - o) / d, (high - o) / d)); to = Math.min(to, Math.max((low - o) / d, (high - o) / d));
    }
    if (!(from < to)) return Infinity;
    const flat = Math.hypot(dx, dz);
    // Straight down there is one place to look at.
    if (flat < 1e-6) { const t = (this.at(ox, oz) - oy) / dy; return t > from && t < to ? t : Infinity; }
    const over = (t: number): number => oy + dy * t - this.at(ox + dx * t, oz + dz * t);
    const between = (a: number, b: number, above: boolean, height: (t: number) => number): number => {
      for (let k = 0; k < 24 && b - a > 1e-5; k++) { const m = (a + b) / 2; if (height(m) > 0 === above) a = m; else b = m; }
      return (a + b) / 2;
    };
    let t = from + 1e-6;
    const above = over(t) > 0;
    while (t < to) {
      const i = Math.floor((ox + dx * t - this.x0) / CELL), j = Math.floor((oz + dz * t - this.z0) / CELL);
      if (i < 0 || j < 0 || i >= this.wide || j >= this.deep) return Infinity;
      // To the far side of this cell in one step, or feeling the way through a broken one.
      const nx = Math.abs(dx) < 1e-9 ? Infinity : (this.x0 + (i + (dx > 0 ? 1 : 0)) * CELL - ox) / dx, nz = Math.abs(dz) < 1e-9 ? Infinity : (this.z0 + (j + (dz > 0 ? 1 : 0)) * CELL - oz) / dz, broken = this.kind(i, j) === 3;
      const end = Math.min(to, Math.max(t, broken ? Math.min(nx, nz, t + FEEL) : Math.min(nx, nz)));
      // The end is measured on the sheet of this very cell: past its edge the ground may drop away, and the ray would seem to have stayed above it.
      if (!broken) {
        const own = (at: number): number => oy + dy * at - this.sheet(i, j, (ox + dx * at - this.x0) / CELL - i, (oz + dz * at - this.z0) / CELL - j);
        if (own(end) > 0 !== above) return between(t, end, above, own);
      }
      const next = end + 1e-6;
      if (over(next) > 0 !== above) return between(t, next, above, over);
      t = next;
    }
    return Infinity;
  }

  private corner(i: number, j: number): number {
    const n = j * (this.wide + 1) + i, y = this.heights[n]!;
    return y === y ? y : (this.heights[n] = this.ground(this.x0 + i * CELL, this.z0 + j * CELL));
  }

  private sheet(i: number, j: number, s: number, t: number): number {
    const n = j * (this.wide + 1) + i, m = n + this.wide + 1, h = this.heights;
    return (h[n]! * (1 - s) + h[n + 1]! * s) * (1 - t) + (h[m]! * (1 - s) + h[m + 1]! * s) * t;
  }

  private kind(i: number, j: number): number {
    const n = j * this.wide + i, known = this.kinds[n]!;
    if (known !== 0) return known;
    const a = this.corner(i, j), b = this.corner(i + 1, j), c = this.corner(i, j + 1), d = this.corner(i + 1, j + 1), rise = Math.max(a, b, c, d) - Math.min(a, b, c, d);
    const broken = rise > BROKEN || Math.abs(this.ground(this.x0 + (i + 0.5) * CELL, this.z0 + (j + 0.5) * CELL) - (a + b + c + d) / 4) > ROUGH;
    return this.kinds[n] = broken ? 3 : rise > GENTLE * CELL ? 2 : 1;
  }
}
