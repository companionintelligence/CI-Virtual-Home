/** Seeded value noise over the plane. Deterministic, so a home's hillside is the same on every device. */
export class PlaneNoise {
  constructor(private readonly seed: number) {}

  value(x: number, y: number): number {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = this.hash(ix, iy), b = this.hash(ix + 1, iy), c = this.hash(ix, iy + 1), d = this.hash(ix + 1, iy + 1);
    return a + (b - a) * sx + (c - a + (a - b - c + d) * sx) * sy;
  }

  /** Fractal noise in 0-1, centered on 0.5. */
  fbm(x: number, y: number, octaves: number): number {
    let sum = 0, amplitude = 0.5, total = 0;
    for (let o = 0; o < octaves; o++) {
      sum += this.value(x * Math.pow(2, o) + o * 17.3, y * Math.pow(2, o) - o * 9.1) * amplitude;
      total += amplitude;
      amplitude *= 0.5;
    }
    return sum / total;
  }

  private hash(x: number, y: number): number {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(this.seed + 1, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1103515245);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
}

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
