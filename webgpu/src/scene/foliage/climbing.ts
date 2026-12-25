import { seeded } from '../noise';
import type { Plant } from '../plan';
import { plantOf, type SpeciesName } from './species';

type Point = readonly [x: number, z: number];
/** An upright rectangle for a climber, looked at in cells: `at` is its lower left corner as seen from the side the climber grows on, `along` the unit way to the right. */
export interface Trellis { at: Point; along: Point; y: number; /** Size of a cell, metres. */ cell: readonly [w: number, h: number]; columns: number; rows: number }
export interface Paint { leaf?: string | undefined; bloom?: string | undefined }

/** About how large a cell is, metres. */
export const CELL = 0.1;
/** Share of its size that a section covers without gaps. */
export const SOLID = 0.77;
/** Cells along the sides of the smallest and the largest section, whose leaves are as large as the section makes them; how much longer one side may be, and the fewest new cells that are worth one more. */
const LEAST = 3, MOST = 7, SLIM = 1.4, WORTH = 4;

/**
 * Covers the `wanted` cells, row by row from the lower left, with sections of a climber. `off` says how many metres the leaves stand before
 * the plane at each cell, and is negative where none may grow.
 */
export function climb(species: SpeciesName, { at, along, y, cell: [w0, h0], columns, rows }: Trellis, wanted: Uint8Array, off: Float32Array, random: () => number, paint: Paint = {}): Plant[] {
  const wide = columns + 1, out: Plant[] = [], left = wanted.slice(), turn = Math.atan2(-along[1], along[0]) * 180 / Math.PI, least = Math.min(LEAST, columns, rows);
  const sums = (of: (k: number) => number): Int32Array => { const s = new Int32Array(wide * (rows + 1)); for (let j = 0; j < rows; j++) for (let i = 0, run = 0; i < columns; i++) { run += of(j * columns + i); s[(j + 1) * wide + i + 1] = s[j * wide + i + 1]! + run; } return s; };
  const open = sums((k) => (off[k]! >= 0 ? 1 : 0)), within = (s: Int32Array, i: number, j: number, w: number, h: number): number => s[(j + h) * wide + i + w]! - s[j * wide + i + w]! - s[(j + h) * wide + i]! + s[j * wide + i]!;
  for (;;) {
    const rest = sums((k) => left[k]!);
    let best = 0, gained = 0, box: readonly [number, number, number, number] = [0, 0, 0, 0];
    for (let w = least; w <= Math.min(MOST, columns); w++) for (let h = Math.max(least, Math.ceil(w / SLIM)); h <= Math.min(MOST, rows, Math.floor(w * SLIM)); h++) {
      // A liking of its own for each size keeps the sections from falling into rows.
      const liking = 0.8 + 0.4 * random();
      for (let j = 0; j + h <= rows; j++) for (let i = 0; i + w <= columns; i++) {
        const gain = within(rest, i, j, w, h), score = (gain - 0.3 * (w * h - gain)) * liking;
        if (score > best && within(open, i, j, w, h) === w * h) { best = score; gained = gain; box = [i, j, w, h]; }
      }
    }
    if (gained < Math.min(WORTH, columns * rows)) return out;
    const [i, j, w, h] = box, u = (i + w / 2) * w0, tall = h * h0 / SOLID;
    let before = 0;
    for (let b = j; b < j + h; b++) for (let a = i; a < i + w; a++) { left[b * columns + a] = 0; before = Math.max(before, off[b * columns + a]!); }
    const { tone, ...plant } = plantOf(species, { x: at[0] + along[0] * u - along[1] * before, z: at[1] + along[1] * u + along[0] * before, y: y + (j + h / 2) * h0 - tall / 2 }, random, paint);
    // One climber has one color; its sections would show if each had its own.
    out.push({ ...plant, tone: 1 + ((tone ?? 1) - 1) * 0.3, height: tall, spread: w * w0 / SOLID, turn });
  }
}

/**
 * A climber over an upright rectangle: a trellis or the side of a pergola. `from` and `to` lie on its face, and the plant grows on the left of
 * the way from one to the other, wherever a point of the face is `open`.
 */
export function climberOver(species: SpeciesName, from: Point, to: Point, { y, height, leaf, bloom, seed = 1, open }: { y: number; height: number; seed?: number; open?: ((x: number, y: number, z: number) => boolean) | undefined } & Paint): Plant[] {
  const long = Math.hypot(from[0] - to[0], from[1] - to[1]);
  if (long < 1e-3 || height < 1e-3) return [];
  const columns = Math.max(1, Math.round(long / CELL)), rows = Math.max(1, Math.round(height / CELL)), along: Point = [(from[0] - to[0]) / long, (from[1] - to[1]) / long], cell = [long / columns, height / rows] as const, off = new Float32Array(columns * rows);
  if (open) for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) { const u = (i + 0.5) * cell[0]; if (!open(to[0] + along[0] * u, y + (j + 0.5) * cell[1], to[1] + along[1] * u)) off[j * columns + i] = -1; }
  return climb(species, { at: to, along, y, cell, columns, rows }, Uint8Array.from(off, (v) => (v < 0 ? 0 : 1)), off, seeded(seed), { leaf, bloom });
}
