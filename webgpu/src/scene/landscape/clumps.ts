import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType } from 'three/webgpu';
import { seeded } from '../noise';

/** Clumps along one side of the tile. */
export const CLUMPS = 12;
const SIZE = 256;
let pixels: Uint8Array<ArrayBuffer> | null = null;

/** Rounded clumps on a tile that repeats: slope in x and y (0.5 is level), height, and a tone of its own for each. */
function draw(): Uint8Array<ArrayBuffer> {
  const random = seeded(23), n = CLUMPS, height = new Float32Array(SIZE * SIZE), tone = new Float32Array(SIZE * SIZE), data = new Uint8Array(SIZE * SIZE * 4);
  const all = Array.from({ length: n * n }, (_, k) => ({ x: k % n + 0.5 + (random() - 0.5) * 0.9, y: Math.floor(k / n) + 0.5 + (random() - 0.5) * 0.9, r: 0.4 + random() * 0.38, tall: 0.62 + random() * 0.38, tone: random(), a: random() * 6.3, b: random() * 6.3 }));
  // Leaves: noise of a few texels, repeating with the tile.
  const grain = Array.from({ length: 64 * 64 }, () => random()), leaf = (x: number, y: number): number => { const u = x * 64 / n, v = y * 64 / n, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, g = (a: number, b: number): number => grain[((b % 64) + 64) % 64 * 64 + ((a % 64) + 64) % 64]!; return (g(i, j) * (1 - s) + g(i + 1, j) * s) * (1 - t) + (g(i, j + 1) * (1 - s) + g(i + 1, j + 1) * s) * t; };
  for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
    const x = (i + 0.5) / SIZE * n, y = (j + 0.5) / SIZE * n, cx = Math.floor(x), cy = Math.floor(y), rough = leaf(x, y), o = j * SIZE + i;
    let best = 0, which = 0.5;
    for (let v = cy - 1; v <= cy + 1; v++) for (let u = cx - 1; u <= cx + 1; u++) {
      const c = all[(v + n) % n * n + (u + n) % n]!, dx = x - c.x - (u - (u + n) % n), dy = y - c.y - (v - (v + n) % n), d = Math.hypot(dx, dy);
      if (d > c.r * 1.3) continue;
      const a = Math.atan2(dy, dx), t = d / (c.r * (1 + 0.14 * Math.sin(3 * a + c.a) + 0.09 * Math.sin(5 * a + c.b)));
      if (t >= 1) continue;
      const h = c.tall * Math.sqrt(1 - t * t) * (0.8 + 0.3 * rough);
      if (h > best) { best = h; which = c.tone; }
    }
    height[o] = best; tone[o] = which;
  }
  const h = (i: number, j: number): number => height[((j + SIZE) % SIZE) * SIZE + (i + SIZE) % SIZE]!, pack = (v: number): number => Math.round(Math.min(1, Math.max(0, v)) * 255);
  for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
    const o = (j * SIZE + i) * 4, k = SIZE / n / 2 * 0.5;
    data[o] = pack((h(i + 1, j) - h(i - 1, j)) * k * 0.35 + 0.5); data[o + 1] = pack((h(i, j + 1) - h(i, j - 1)) * k * 0.35 + 0.5); data[o + 2] = pack(height[o / 4]!); data[o + 3] = pack(tone[o / 4]!);
  }
  return data;
}

/** Tufts, shrubs or treetops, by how large the tile is laid. */
export function createClumpTexture(): DataTexture {
  const map = new DataTexture((pixels ??= draw()).slice(), SIZE, SIZE, RGBAFormat, UnsignedByteType);
  map.name = 'land.clumps';
  map.wrapS = map.wrapT = RepeatWrapping;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}
