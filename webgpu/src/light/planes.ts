import { MODELS, type Coder } from './coder';
import type { Grid, Layout } from './layout';

/**
 * How finely a plane is told: the steps, in its whole numbers, by which it may be corrected at texels that are 1, 2, 4, 8 and more apart, zero where they are not
 * told at all, and at vertices by the size of their triangles. Without steps for vertices it holds nothing but the charts.
 */
export interface Fineness { charts: readonly [number, number, number, number]; mesh: readonly number[] }

/** Models of the coder: those of meshes, then those of each distance on a chart, and of the first texels of one. */
export const MESH = 90;
const LEVEL = 54;
if (MESH + LEVEL * 5 > MODELS) throw new Error('Too few models');

const least = (a: number, b: number): number => (a < b ? a : b);

/**
 * Codes planes of whole numbers, one per point. A chart is told from coarse to fine, each texel as a correction of what its coarser neighbors make likely; a mesh
 * vertex by vertex, as a correction of its earlier neighbors. Whoever reads makes the same guesses as whoever wrote, out of the same numbers.
 */
export class PlaneCoder {
  readonly points: number;
  /** Steps that the plane at hand was corrected by at each point, and what is left of those of the planes before it. */
  private readonly steps: Uint8Array;
  private readonly busy: Uint8Array;
  private from: Int16Array | null = null;
  private to: Int16Array<ArrayBuffer> = new Int16Array(0);

  /** `pick`: how many steps a writer corrects a point by that is `off` steps from what is likely, given the model that will code it. */
  constructor(private readonly coder: Coder, private readonly layout: Layout, private readonly grid: Grid, private readonly pick: (model: number, off: number) => number = () => 0) {
    this.points = layout.texels + layout.vertices + grid.columns * grid.rows;
    this.steps = new Uint8Array(this.points); this.busy = new Uint8Array(this.points);
  }

  /** Gives back the plane as a reader will have it. `from`: what it should be, when writing. */
  plane({ charts: fine, mesh }: Fineness, from: Int16Array | null = null): Int16Array<ArrayBuffer> {
    const { layout: { charts, texels, vertices }, grid: { columns, rows }, steps, busy } = this, count = mesh.length > 0 ? this.points : texels;
    this.from = from; this.to = new Int16Array(count);
    for (let c = 0; c < charts.length; c += 4) this.chart(charts[c]!, charts[c + 1]!, charts[c + 2]!, fine);
    if (mesh.length > 0) { this.mesh(mesh); this.chart(texels + vertices, columns, rows, fine); }
    for (let p = 0; p < count; p++) busy[p] = Math.max(busy[p]! >> 1, steps[p]!);
    return this.to;
  }

  private put(p: number, guess: number, step: number, model: number): number {
    const own = model + least(2, this.busy[p]!), q = this.coder.number(own, this.from ? this.pick(own, (this.from[p]! - guess) / step) : 0);
    this.to[p] = guess + q * step;
    return this.steps[p] = least(255, q < 0 ? -q : q);
  }

  /** A texel `t` of the way from one that is known to another. */
  private between(p: number, a: number, b: number, t: number, step: number, base: number, near: number): number {
    const { to } = this, from = to[a]!, til = to[b]!, guess = Math.floor(from + (til - from) * t + 0.5), apart = Math.abs(til - from);
    if (step === 0) { to[p] = guess; return 0; }
    return this.put(p, guess, step, base + (apart < step * 1.5 ? 0 : apart < step * 6 ? 18 : 36) + least(5, near) * 3);
  }

  private chart(o: number, w: number, h: number, fine: Fineness['charts']): void {
    const { to, steps } = this, right = w - 1, bottom = h - 1;
    let level = 0;
    while (2 << level < Math.max(right, bottom) && level < 5) level++;

    // A coarse net that always has the edges in it.
    const net = 1 << level, broad = fine[least(3, level + 1)]! || fine[3];
    for (let y = 0, above = -1; ; above = y, y = least(bottom, y + net)) {
      for (let x = 0, before = -1; ; before = x, x = least(right, x + net)) {
        const p = o + y * w + x, l = o + y * w + before, u = o + above * w + x;
        let guess = o > 0 ? to[o - 1]! : 0, near = 5;
        if (before >= 0 && above >= 0) {
          const a = to[l]!, b = to[u]!, d = to[o + above * w + before]!, low = least(a, b), high = a + b - low;
          guess = d >= high ? low : d <= low ? high : a + b - d; near = least(4, steps[l]! + steps[u]! >> 1);
        } else if (before >= 0 || above >= 0) { const q = before >= 0 ? l : u; guess = to[q]!; near = least(4, steps[q]!); }
        this.put(p, guess, broad, MESH + 4 * LEVEL + near * 3);
        if (x === right) break;
      }
      if (y === bottom) break;
    }

    // Then what lies between, at half the distance each time.
    for (level--; level >= 0; level--) {
      const s = 1 << level, step = fine[least(3, level)]!, base = MESH + least(3, level) * LEVEL;
      for (let y = 0; ; y = least(bottom, y + s * 2)) {
        let last = 0;
        for (let x = s, row = o + y * w; x < right; x += s * 2) { const a = row + x - s, b = row + least(right, x + s); last = this.between(row + x, a, b, s / (b - a), step, base, last * 2 + steps[a]! + steps[b]!); }
        if (y === bottom) break;
      }
      for (let y = s; y < bottom; y += s * 2) {
        const row = o + y * w, up = row - s * w, down = o + least(bottom, y + s) * w, t = s * w / (down - up);
        let last = 0;
        for (let x = 0; ; x = least(right, x + s * 2)) { last = this.between(row + x, up + x, down + x, t, step, base, last * 2 + steps[up + x]! + steps[down + x]!); if (x === right) break; }
        for (let x = s; x < right; x += s * 2) {
          const a = up + x, b = down + x, l = row + x - s, r = row + least(right, x + s), from = to[a]!, til = to[b]!, left = to[l]!, guess = Math.floor((from + (til - from) * t + left + (to[r]! - left) * (s / (r - l))) / 2 + 0.5), apart = Math.abs(til - from);
          if (step === 0) to[row + x] = guess; else this.put(row + x, guess, step, base + (apart < step * 1.5 ? 0 : apart < step * 6 ? 18 : 36) + least(5, steps[a]! + steps[b]! + steps[l]! + steps[r]!) * 3);
        }
      }
    }
  }

  private mesh(sizes: readonly number[]): void {
    const { layout: { texels, vertices, ends, near, pull, size, turned }, to, steps } = this;
    for (let v = 0, i = 0; v < vertices; v++) {
      const step = sizes[size[v]!]!;
      let guess = 0, rough = 0, low = 1e9, high = -1e9;
      for (; i < ends[v]!; i++) { const q = near[i]!, own = to[texels + q]!; guess += own * pull[i]!; rough += steps[texels + q]! * sizes[size[q]!]! * pull[i]!; low = least(low, own); high = -least(-high, -own); }
      if (turned[v]! < 2 && high - low > rough * 2) rough = (high - low) / 2;
      rough /= step;
      this.put(texels + v, Math.floor(guess + 0.5), step, ((rough < 0.15 ? 0 : rough < 0.4 ? 1 : rough < 0.8 ? 2 : rough < 1.6 ? 3 : rough < 3 ? 4 : 5) * 5 + turned[v]!) * 3);
    }
  }
}
