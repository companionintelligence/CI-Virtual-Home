/** Seeded value noise over the plane. Deterministic, so a home's hillside is the same on every device. */
export class PlaneNoise {
  private readonly salt: number;
  constructor(seed: number) { this.salt = Math.imul(seed + 1, 1274126177); }

  value(x: number, y: number): number {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    // The four corners share what their columns and rows bring in: a home on a slope asks for millions of these.
    const west = Math.imul(ix, 374761393), east = Math.imul(ix + 1, 374761393), north = Math.imul(iy, 668265263) ^ this.salt, south = Math.imul(iy + 1, 668265263) ^ this.salt;
    const a = shuffled(west ^ north), b = shuffled(east ^ north), c = shuffled(west ^ south), d = shuffled(east ^ south);
    return a + (b - a) * sx + (c - a + (a - b - c + d) * sx) * sy;
  }

  /** Fractal noise in 0-1, centered on 0.5. */
  fbm(x: number, y: number, octaves: number): number {
    let sum = 0, amplitude = 0.5, total = 0;
    for (let o = 0, k = 1; o < octaves; o++, k *= 2) {
      sum += this.value(x * k + o * 17.3, y * k - o * 9.1) * amplitude;
      total += amplitude;
      amplitude *= 0.5;
    }
    return sum / total;
  }
}
/** A number from 0 to 1 that has nothing to do with the one beside it. */
function shuffled(h: number): number { h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

/** A small seeded generator (mulberry32) for scattering. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable landscape seed shared by planting, navigation and terrain. */
export const hashSeed = (id: string): number => [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5);
