// Colour-free, deterministic detail for existing PBR materials. One library per renderer/owner.
// Coordinates, period, grainScale (target grain spacing) and heightScale (amplitude) are in metres.
// Grain frequencies snap to whole cycles, capped at 48 per axis; 128 and 256 sample the same field.
// Row 0 is v=0, flipY=false. RGB normals come ONLY from wrapped height derivatives in metres;
// normalStrength is returned as normalScale, to apply once in the material/overlay shader.
// RGBA8 normal alpha duplicates RG8 roughness G: packedRoughness=true. A detail overlay can
// sample normalMap.rgba once, decode RGB, and use alpha / roughnessMean as its multiplier.
// Standard PBR can instead use roughnessMap and baseRoughness / roughnessMean. The exact mean
// is measured AFTER byte quantisation. No albedo, canvas, global cache, clock or frame work.
// microOnly:true (alias joints:false) removes plank/brick/siding joints and coarse stone relief,
// retaining fine grain/pitting so an overlay preserves the existing material's macro pattern.

export type SurfaceResolution = 128 | 256;
type Period = readonly [number, number];
export type SurfaceParameters = Readonly<{
  seed: number; resolution: SurfaceResolution; period: Period; grainScale: number;
  heightScale: number; normalStrength: number; roughnessVariation: number;
  microOnly: boolean; joints: boolean;
}>;
export type SurfaceOptions = Partial<Omit<SurfaceParameters, 'seed'>> & { seed?: number | string };

function preset(period: Period, grainScale: number, heightScale: number, normalStrength: number, roughnessVariation: number): SurfaceParameters {
  return Object.freeze({ seed: 1, resolution: 128, period: Object.freeze(period), grainScale,
    heightScale, normalStrength, roughnessVariation, microOnly: false, joints: true });
}

export const SURFACE_PRESETS = Object.freeze({
  'wood-grain': preset([0.12, 0.48], 0.004, 0.000025, 0.35, 0.35),
  'wood-planks': preset([0.36, 0.72], 0.009, 0.00025, 0.35, 0.45),
  'brushed-metal': preset([0.04, 0.04], 0.0009, 0.000006, 0.3, 0.3),
  'fabric-smooth': preset([0.024, 0.024], 0.0012, 0.000025, 0.3, 0.35),
  'fabric-rough': preset([0.048, 0.048], 0.0024, 0.00009, 0.45, 0.5),
  plastic: preset([0.02, 0.02], 0.001, 0.000004, 0.25, 0.2),
  'powder-coat': preset([0.012, 0.012], 0.00035, 0.000018, 0.3, 0.35),
  brick: preset([0.46, 0.30], 0.009, 0.0007, 0.45, 0.55),
  stone: preset([0.24, 0.24], 0.008, 0.00025, 0.45, 0.5),
  siding: preset([0.60, 0.48], 0.013, 0.0003, 0.35, 0.4),
  paint: preset([0.06, 0.06], 0.0025, 0.000008, 0.25, 0.25),
  ceramic: preset([0.06, 0.06], 0.003, 0.000003, 0.2, 0.15),
  leather: preset([0.04, 0.04], 0.0012, 0.00002, 0.3, 0.3)
});
export type SurfaceKind = keyof typeof SURFACE_PRESETS;

const TAU = 2 * Math.PI;
const CACHE_LIMIT = 64; // Hard bound; never evict/dispose textures still attached to live materials.
const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const fract = (x: number) => x - Math.floor(x);
const fade = (x: number) => x * x * x * (x * (x * 6 - 15) + 10); // C2 at lattice/joint boundaries
const smooth = (a: number, b: number, x: number) => fade(clamp((x - a) / (b - a)));
function finite(name: string, x: number, lo: number, hi: number) {
  if (!Number.isFinite(x) || x < lo || x > hi) throw new RangeError(`${name} must be finite in [${lo}, ${hi}]`);
  return x === 0 ? 0 : x;
}
function resolutionOf(x: number): SurfaceResolution {
  if (x !== 128 && x !== 256) throw new RangeError('resolution must be 128 or 256');
  return x;
}
function seedOf(seed: number | string) {
  if (typeof seed === 'string') {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  if (!Number.isSafeInteger(seed)) throw new RangeError('seed must be a safe integer or string');
  return seed >>> 0;
}
function random(seed: number, x: number, y: number, salt = 0) {
  let h = seed ^ Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ salt;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function parametersFor(kind: SurfaceKind | string, opts: SurfaceOptions, resolution?: SurfaceResolution): SurfaceParameters {
  if (!Object.hasOwn(SURFACE_PRESETS, kind)) throw new RangeError(`Unknown surface kind: ${kind}`);
  if (!opts || typeof opts !== 'object') throw new TypeError('surface options must be an object');
  const p = SURFACE_PRESETS[kind];
  for (const k of ['microOnly', 'joints']) {
    if (opts[k] !== undefined && typeof opts[k] !== 'boolean') throw new TypeError(`${k} must be boolean`);
  }
  // joints:false is an alias. Either opt-in suppresses macro relief, even if the other flag conflicts.
  const microOnly = opts.microOnly === true || opts.joints === false;
  const period = opts.period ?? p.period;
  if (!Array.isArray(period) || period.length !== 2) throw new TypeError('period must be [metres, metres]');
  return Object.freeze({
    seed: seedOf(opts.seed ?? p.seed), resolution: resolutionOf(opts.resolution ?? resolution ?? p.resolution),
    period: Object.freeze([finite('period[0]', period[0], 0.000001, 1e6), finite('period[1]', period[1], 0.000001, 1e6)]) as Period,
    grainScale: finite('grainScale', opts.grainScale ?? p.grainScale, 0, 1e6),
    heightScale: finite('heightScale', opts.heightScale ?? p.heightScale, 0, 1),
    normalStrength: finite('normalStrength', opts.normalStrength ?? p.normalStrength, 0, 8),
    // Fraction of the available +/-0.14 multiplier range; stays positive and centred on 0.85.
    roughnessVariation: finite('roughnessVariation', opts.roughnessVariation ?? p.roughnessVariation, 0, 1),
    microOnly, joints: !microOnly
  });
}

// Seeded, wrapped lattice values. Quintic interpolation makes the field and its first two
// derivatives agree at +/- whole tiles, including for noninteger physical grain spacing.
function lattice(seed: number, nx: number, ny: number) {
  const data = new Float32Array(nx * ny);
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) data[y * nx + x] = random(seed, x, y) * 2 - 1;
  return (u: number, v: number) => {
    const x = fract(u) * nx, y = fract(v) * ny, ix = Math.floor(x), iy = Math.floor(y);
    const jx = (ix + 1) % nx, jy = (iy + 1) % ny, sx = fade(x - ix), sy = fade(y - iy);
    const a = data[iy * nx + ix], b = data[iy * nx + jx], c = data[jy * nx + ix], d = data[jy * nx + jx];
    return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  };
}
type Sample = { h: number; r: number; mask: number };
type Sampler = (u: number, v: number, out: Sample) => void;
function makeSampler(kind: SurfaceKind | string, p: SurfaceParameters): Sampler {
  const seed = p.seed ^ seedOf(kind), [pu, pv] = p.period, micro = p.grainScale === 0 ? 0 : 1;
  const count = (period: number, stretch = 1) => p.grainScale === 0 ? 1 : clamp(Math.round(period / p.grainScale / stretch), 1, 48);
  const noise = (sx: number, sy: number, salt: number) => lattice(seed ^ salt, count(pu, sx), count(pv, sy));
  const finish = (out: Sample, h: number, r: number, mask = 1) => {
    out.h = h * p.heightScale; out.r = r; out.mask = mask;
  };
  // Joint bands have a flat bottom and C2 bevel. Multiplication, rather than min(distance),
  // keeps corner derivatives continuous. Per-board/brick changes vanish inside these bands.
  const edge = (cell: number, width: number, gap: number, bevel: number) =>
    smooth(gap, gap + bevel, Math.min(fract(cell), 1 - fract(cell)) * width);

  switch (kind) {
    case 'wood-grain': case 'wood-planks': {
      const fine = noise(1, 18, 11), warp = noise(8, 12, 12), nx = count(pu);
      return (u, v, o) => {
        const w = warp(u, v), line = Math.sin(TAU * (nx * u + 0.55 * w + random(seed, 0, 0)));
        const grain = micro * (0.72 * line + 0.28 * fine(u, v));
        if (kind === 'wood-grain') { finish(o, grain, grain); return; }
        if (p.microOnly) { finish(o, 0.10 * grain, grain); return; }
        const col = Math.floor(u * 2), t = v * 2 + (col % 2) * 0.5, row = Math.floor(t) % 2;
        const mask = edge(u * 2, pu / 2, pu * 0.0015, pu * 0.008) * edge(t, pv / 2, pv * 0.0008, pv * 0.004);
        const board = (random(seed, col, row, 13) - 0.5) * 0.10;
        finish(o, -(1 - mask) + mask * (board + 0.10 * grain), grain * mask + 1 - mask, mask);
      };
    }
    case 'brushed-metal': {
      const fine = noise(18, 1, 21), warp = noise(12, 9, 22), ny = count(pv);
      return (u, v, o) => {
        const scratches = Math.sin(TAU * (ny * v + 0.18 * warp(u, v) + random(seed, 1, 0)));
        const h = micro * (0.75 * scratches + 0.25 * fine(u, v));
        finish(o, h, micro * (0.65 * fine(u, v) - 0.35 * scratches));
      };
    }
    case 'fabric-smooth': case 'fabric-rough': {
      const nx = Math.max(2, 2 * Math.round(count(pu) / 2)), ny = Math.max(2, 2 * Math.round(count(pv) / 2));
      const fibre = noise(1, 1, 31), rough = kind === 'fabric-rough';
      return (u, v, o) => {
        const a = Math.cos(TAU * nx * u), b = Math.cos(TAU * ny * v);
        const over = Math.cos(Math.PI * nx * u) * Math.cos(Math.PI * ny * v);
        const weave = rough ? 0.6 * (smooth(-0.65, 0.8, a) + smooth(-0.65, 0.8, b) - 1) + 0.28 * over * (a - b)
          : 0.40 * (a + b) + 0.16 * over * (a - b);
        const h = micro * (weave + (rough ? 0.18 : 0.04) * fibre(u, v));
        finish(o, h, micro * (0.5 * fibre(u, v) - 0.5 * weave));
      };
    }
    case 'plastic': {
      const mould = noise(4, 4, 41), fine = noise(1, 1, 42);
      return (u, v, o) => {
        const a = mould(u, v), b = fine(u, v);
        finish(o, micro * (0.85 * a + 0.15 * b * b), micro * (a - 0.2 * b));
      };
    }
    case 'leather': {
      // Irregular pores and soft folds, without timber's directional grain or
      // cloth's warp/weft. Both fields share the same periodic source.
      const folds = noise(5, 5, 111), pores = noise(1, 1, 112);
      return (u, v, o) => {
        const a = folds(u, v), b = pores(u, v), pit = smooth(0.15, 0.8, -b);
        finish(o, micro * (0.3 * a - 0.7 * pit), micro * (0.35 * a + 0.65 * pit));
      };
    }
    case 'powder-coat': {
      const granules = noise(1, 1, 51), pits = noise(1.7, 1.7, 52);
      return (u, v, o) => {
        const a = granules(u, v), b = pits(u, v);
        finish(o, micro * (0.72 * a + 0.28 * (1 - 2 * b * b)), micro * (0.7 * a - 0.3 * b));
      };
    }
    case 'brick': {
      const sand = noise(1, 1, 61), pits = noise(2, 2, 62);
      return (u, v, o) => {
        const a = sand(u, v), b = pits(u, v), fine = micro * (0.10 * a - 0.12 * smooth(0.25, 0.85, -b));
        if (p.microOnly) { finish(o, fine, micro * (a - b)); return; }
        const row = Math.floor(v * 4), x = u * 2 + (row % 2) * 0.5, col = Math.floor(x) % 2;
        const mask = edge(x, pu / 2, pu * 0.005, pu * 0.009) * edge(v * 4, pv / 4, pv * 0.008, pv * 0.012);
        finish(o, -(1 - mask) + mask * (fine + 0.08 * (random(seed, col, row, 63) - 0.5)),
          micro * a * mask + 1 - mask, mask);
      };
    }
    case 'stone': {
      const strata = noise(8, 6, 71), chips = noise(2, 2, 72), pits = noise(1, 1, 73);
      return (u, v, o) => {
        const a = strata(u, v), b = chips(u, v), c = pits(u, v);
        const fine = micro * (0.12 * c - 0.18 * smooth(0.2, 0.85, -b));
        finish(o, fine + (p.microOnly ? 0 : micro * (0.55 * a + 0.15 * (1 - 2 * b * b))),
          micro * (p.microOnly ? c - b : a + c - b));
      };
    }
    case 'siding': {
      const grain = noise(16, 1, 81);
      return (u, v, o) => {
        const g = micro * grain(u, v);
        if (p.microOnly) { finish(o, 0.06 * g, g); return; }
        const row = Math.floor(v * 4), x = u * 2 + (row % 2) * 0.5, t = fract(v * 4);
        const mask = edge(x, pu / 2, pu * 0.001, pu * 0.005) * edge(v * 4, pv / 4, pv * 0.003, pv * 0.009);
        const lap = smooth(0.08, 0.78, t) * (1 - smooth(0.80, 0.98, t));
        finish(o, -0.7 * (1 - mask) + mask * (0.3 * lap + 0.06 * g), g * mask + 1 - mask, mask);
      };
    }
    case 'paint': {
      const peel = noise(2, 2, 91), stipple = noise(1, 1, 92);
      return (u, v, o) => {
        const a = peel(u, v), b = stipple(u, v);
        finish(o, micro * (0.65 * a + 0.35 * (2 * b * b - 1)), micro * (b - a));
      };
    }
    case 'ceramic': {
      const glaze = lattice(seed ^ 101, 3, 3), pores = noise(1, 1, 102);
      return (u, v, o) => {
        const a = glaze(u, v), b = pores(u, v), wave = Math.sin(TAU * (u + v) + random(seed, 2, 0) * TAU);
        finish(o, micro * (0.72 * a + 0.18 * wave - 0.10 * smooth(0.55, 0.9, b)), micro * (b + 0.2 * a));
      };
    }
  }
  throw new RangeError(`Unknown surface kind: ${kind}`);
}

// CPU-only periodic sampler, in metres, for seam/derivative checks or offline height queries.
export function surfaceHeightSampler(kind: SurfaceKind | string, opts: SurfaceOptions = {}) {
  const p = parametersFor(kind, opts), sample = makeSampler(kind, p), out: Sample = { h: 0, r: 0, mask: 1 };
  return (s: number, t: number) => {
    if (!Number.isFinite(s) || !Number.isFinite(t)) throw new RangeError('surface coordinates must be finite metres');
    sample(fract(s / p.period[0]), fract(t / p.period[1]), out);
    return out.h;
  };
}

// Pure pixels: no THREE required. heights are Float32 metres, mask is 1 on the exposed face
// and 0 in macro joints (all 1 for microOnly). grainScale:0 removes grain, retaining full-mode joints.
export function surfacePixels(kind: SurfaceKind | string, opts: SurfaceOptions = {}) {
  const parameters = parametersFor(kind, opts), { resolution: W, period, normalStrength } = parameters;
  const sample = makeSampler(kind, parameters), N = W * W;
  const heights = new Float32Array(N), mask = new Float32Array(N), signals = new Float32Array(N);
  const normal = new Uint8Array(N * 4), roughness = new Uint8Array(N * 2), out: Sample = { h: 0, r: 0, mask: 1 };
  let sum = 0, lo = Infinity, hi = -Infinity;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    sample((x + 0.5) / W, (y + 0.5) / W, out);
    heights[i] = out.h; mask[i] = out.mask; signals[i] = out.r;
    sum += signals[i]; lo = Math.min(lo, signals[i]); hi = Math.max(hi, signals[i]);
  }
  const mean = sum / N, span = Math.max(hi - mean, mean - lo) || 1, variation = 0.14 * parameters.roughnessVariation;
  const du = period[0] / W, dv = period[1] / W;
  let greenSum = 0;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, j = i * 4;
    const dx = (heights[y * W + (x + 1) % W] - heights[y * W + (x + W - 1) % W]) / (2 * du);
    const dy = (heights[((y + 1) % W) * W + x] - heights[((y + W - 1) % W) * W + x]) / (2 * dv);
    const len = Math.hypot(dx, dy, 1);
    normal[j] = Math.round((0.5 - 0.5 * dx / len) * 255);
    normal[j + 1] = Math.round((0.5 - 0.5 * dy / len) * 255);
    normal[j + 2] = Math.round((0.5 + 0.5 / len) * 255);
    const green = Math.round(255 * (0.85 + variation * (signals[i] - mean) / span));
    roughness[i * 2 + 1] = green; normal[j + 3] = green; greenSum += green;
  }
  return { width: W, height: W, normal, roughness, heights, mask, period,
    normalScale: normalStrength, roughnessMean: greenSum / (255 * N), packedRoughness: true as const, parameters };
}

export function createSurfaceNoiseLibrary({ THREE, resolution = 128, anisotropy = 4 }: {
  THREE: any; resolution?: SurfaceResolution; anisotropy?: number;
}) {
  resolutionOf(resolution);
  const aniso = clamp(Math.floor(finite('anisotropy', anisotropy, 0, Number.MAX_VALUE)), 1, 4);
  const cache = new Map<string, any>();
  let hits = 0, misses = 0, disposed = false, bytes = 0, mipBytes = 0, normalMipBytes = 0;
  const texture = (data: Uint8Array, W: number, channels: 2 | 4, kind: string, period: Period) => {
    const t = new THREE.DataTexture(data, W, W, channels === 4 ? THREE.RGBAFormat : THREE.RGFormat, THREE.UnsignedByteType);
    t.internalFormat = channels === 4 ? 'RGBA8' : 'RG8';
    t.name = `surface-noise.${kind}.${channels === 4 ? 'normal' : 'roughness'}`;
    t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.flipY = false; t.premultiplyAlpha = false; t.unpackAlignment = 1; t.generateMipmaps = true; t.anisotropy = aniso;
    t.userData.period = period; t.userData.packedRoughness = channels === 4; t.needsUpdate = true;
    return t;
  };
  function get(kind: SurfaceKind | string, opts: SurfaceOptions = {}) {
    if (disposed) throw new Error('Surface noise library is disposed');
    const p = parametersFor(kind, opts, resolution), key = `${kind}:${JSON.stringify(p)}`;
    if (cache.has(key)) { hits++; return cache.get(key); }
    // Reject overflow instead of silently invalidating maps held by another material. Dispose the
    // owner after its materials are released. At most 32 MiB including both maps' mip chains at 256.
    if (cache.size === CACHE_LIMIT) throw new RangeError(`Surface noise cache is full (${CACHE_LIMIT} sets)`);
    const pixels = surfacePixels(kind, p), W = p.resolution;
    let normalMap: any, roughnessMap: any;
    try {
      normalMap = texture(pixels.normal, W, 4, kind, p.period);
      roughnessMap = texture(pixels.roughness, W, 2, kind, p.period);
    } catch (error) { normalMap?.dispose(); roughnessMap?.dispose(); throw error; }
    const out = Object.freeze({ normalMap, roughnessMap, period: p.period, normalScale: pixels.normalScale,
      roughnessMean: pixels.roughnessMean, packedRoughness: true as const, parameters: p });
    normalMap.userData.roughnessMean = roughnessMap.userData.roughnessMean = out.roughnessMean;
    cache.set(key, out); misses++; bytes += pixels.normal.byteLength + pixels.roughness.byteLength;
    normalMipBytes += 4 * (4 * W * W - 1) / 3;
    mipBytes += 6 * (4 * W * W - 1) / 3; // RGBA8 + RG8, down through 1x1 (potential GPU bytes)
    return out;
  }
  function stats() {
    return { entries: cache.size, textures: cache.size * 2, bytes, mipBytes, normalMipBytes, maxEntries: CACHE_LIMIT, hits, misses, disposed };
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const { normalMap, roughnessMap } of cache.values()) { normalMap.dispose(); roughnessMap.dispose(); }
    cache.clear(); bytes = 0; mipBytes = 0; normalMipBytes = 0;
  }
  return { get, stats, dispose };
}
