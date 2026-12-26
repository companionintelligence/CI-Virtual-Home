import { DataTexture, FloatType, NearestFilter, RepeatWrapping, RGBAFormat } from 'three/webgpu';
import { PlaneNoise, seeded } from '../../scene/noise';
import { kindsFor } from './cloudShapes';

/** Metres after which the field of clouds repeats, and the texels that hold it. */
export const FIELD_SPAN = 40_960, FIELD_SIZE = 512;
const TEXEL = FIELD_SPAN / FIELD_SIZE, BUCKETS = 11;
interface Cloud { x: number; z: number; r: number; kind: number }
/** Radii in metres from the largest down, and the share of the cover each takes. */
const SIZES = [[1350, 0.3], [950, 0.27], [620, 0.2], [390, 0.13], [240, 0.07], [140, 0.03]] as const;

/**
 * Which cloud stands over a place, seen from above: its center east and south, its radius and, in the last channel, its shape with the share of a full turn it is
 * rotated by. In the open the radius is negative and tells how far the nearest cloud is at least.
 */
export const cloudField = (): DataTexture => new DataTexture(new Float32Array(FIELD_SIZE * FIELD_SIZE * 4), FIELD_SIZE, FIELD_SIZE, RGBAFormat, FloatType, undefined, RepeatWrapping, RepeatWrapping, NearestFilter, NearestFilter);

/** Fills the field with clouds over this share of the ground. */
export function arrangeClouds(cover: number, texture: DataTexture): void {
  const random = seeded(20_260_404), patches = new PlaneNoise(11), data = texture.image.data as Float32Array, placed: Cloud[] = [];
  // Buckets wider than two of the largest clouds, so that only the nine around a place can hold one in its way.
  const buckets = Array.from({ length: BUCKETS * BUCKETS }, (): Cloud[] => []), wrap = (d: number): number => d - FIELD_SPAN * Math.round(d / FIELD_SPAN);
  const near = (x: number, z: number, i: number, j: number): Cloud[] => buckets[(Math.floor(z / FIELD_SPAN * BUCKETS) + j + BUCKETS) % BUCKETS * BUCKETS + (Math.floor(x / FIELD_SPAN * BUCKETS) + i + BUCKETS) % BUCKETS]!;
  const free = (x: number, z: number, r: number): boolean => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const other of near(x, z, i, j)) if (Math.hypot(wrap(other.x - x), wrap(other.z - z)) < (other.r + r) * 0.98 + TEXEL * 1.5) return false; return true; };
  for (const [size, share] of SIZES) {
    let open = FIELD_SPAN * FIELD_SPAN * cover * share;
    for (let tries = 0; open > 0 && tries < 6000; tries++) {
      const x = random() * FIELD_SPAN, z = random() * FIELD_SPAN, r = size * (0.78 + random() * 0.44), [first, count] = kindsFor(r), kind = first + Math.floor(random() * count) + random() * 0.999;
      // Clouds gather in some places and leave others open; the noise is folded, so that it meets itself where the field repeats.
      const fold = (v: number): number => Math.abs(v / FIELD_SPAN * 2 - 1) * 4.4;
      if (patches.fbm(fold(x), fold(z), 3) < 0.66 - cover * 0.42 + (random() - 0.5) * 0.12) continue;
      if (!free(x, z, r)) continue;
      const cloud = { x, z, r, kind };
      placed.push(cloud);
      near(x, z, 0, 0).push(cloud);
      open -= Math.PI * r * r;
    }
  }
  // Texels to the nearest cloud, kept with a margin of one around the field so that the sweeps need not wrap.
  const wide = FIELD_SIZE + 2, away = new Float32Array(wide * wide).fill(1e6), at = (i: number): number => ((i % FIELD_SIZE) + FIELD_SIZE) % FIELD_SIZE;
  data.fill(0);
  for (const { x, z, r, kind } of placed) {
    const reach = Math.ceil(r / TEXEL) + 1, cx = Math.floor(x / TEXEL), cz = Math.floor(z / TEXEL);
    for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) {
      if (Math.hypot((cx + i + 0.5) * TEXEL - x, (cz + j + 0.5) * TEXEL - z) > r + TEXEL * 0.75) continue;
      const column = at(cx + i), row = at(cz + j);
      away[(row + 1) * wide + column + 1] = 0;
      data.set([x, z, r, kind], (row * FIELD_SIZE + column) * 4);
    }
  }
  const meet = (): void => {
    for (let i = 1; i <= FIELD_SIZE; i++) { away[i] = away[FIELD_SIZE * wide + i]!; away[(FIELD_SIZE + 1) * wide + i] = away[wide + i]!; }
    for (let j = 0; j < wide; j++) { away[j * wide] = away[j * wide + FIELD_SIZE]!; away[j * wide + FIELD_SIZE + 1] = away[j * wide + 1]!; }
  };
  // Two sweeps there and two back carry the distances once around the repeat.
  for (let sweep = 0; sweep < 2; sweep++) {
    meet();
    for (let j = 1; j <= FIELD_SIZE; j++) for (let k = j * wide + 1, end = k + FIELD_SIZE; k < end; k++) away[k] = Math.min(away[k]!, away[k - 1]! + 1, away[k - wide]! + 1, away[k - wide - 1]! + Math.SQRT2, away[k - wide + 1]! + Math.SQRT2);
    meet();
    for (let j = FIELD_SIZE; j >= 1; j--) for (let k = j * wide + FIELD_SIZE, end = k - FIELD_SIZE; k > end; k--) away[k] = Math.min(away[k]!, away[k + 1]! + 1, away[k + wide]! + 1, away[k + wide + 1]! + Math.SQRT2, away[k + wide - 1]! + Math.SQRT2);
  }
  // The sweeps overrate a distance by up to a twelfth.
  for (let j = 0; j < FIELD_SIZE; j++) for (let i = 0; i < FIELD_SIZE; i++) { const d = away[(j + 1) * wide + i + 1]!; if (d > 0) data[(j * FIELD_SIZE + i) * 4 + 2] = -Math.max(1, (d * 0.92 - Math.SQRT2) * TEXEL); }
  texture.needsUpdate = true;
}
