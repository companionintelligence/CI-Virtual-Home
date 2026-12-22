// Neutral albedo and PBR detail for previously untextured patterned materials.
// One surfacePixels() call supplies every channel: no second noise field or colour palette.
// Row 0 is v=0, flipY=false; all maps use channel 0 and identity tile UV transforms.
// The caller maps physical UVs / period ONCE for all three maps (e.g. via worldUV).
// normalScale applies once; standard PBR roughness = baseRoughness / roughnessMean.
// Albedo is sRGB-encoded grayscale, centred near 0.96 in LINEAR light, within [0.92, 1].
// Optional material.color.multiplyScalar(1 / albedoMeanLinear) preserves its linear mean.
// albedoMean is an alias of albedoMeanLinear; both are measured AFTER byte quantisation.
// Own one library per renderer/lifetime; release materials before dispose(). No GPU work here.
import { SURFACE_PRESETS, surfacePixels } from './surface-noise.js';
import type { SurfaceOptions, SurfaceParameters, SurfaceResolution } from './surface-noise.js';

export const COUPLED_SURFACE_KINDS = Object.freeze(['wood-grain', 'wood-planks', 'brick', 'siding', 'stone'] as const);
export type CoupledSurfaceKind = typeof COUPLED_SURFACE_KINDS[number];
export type CoupledSurfaceOptions = SurfaceOptions;

const RECIPE = 'surface-coupled-v1';
const CACHE_LIMIT = 64;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
function finite(name: string, n: number, lo: number, hi: number) {
  if (!Number.isFinite(n) || n < lo || n > hi) throw new RangeError(`${name} must be finite in [${lo}, ${hi}]`);
  return n === 0 ? 0 : n;
}
function resolutionOf(n: number): SurfaceResolution {
  if (n !== 128 && n !== 256) throw new RangeError('resolution must be 128 or 256');
  return n;
}
// Match surface-noise's canonical seed/parameter representation before cache lookup, so hits
// allocate no pixel buffers. surfacePixels remains the authority for all generated fields.
function seedOf(seed: number | string) {
  if (typeof seed === 'string') {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  if (!Number.isSafeInteger(seed)) throw new RangeError('seed must be a safe integer or string');
  return seed >>> 0;
}
function parametersFor(kind: string, opts: SurfaceOptions, resolution: SurfaceResolution): SurfaceParameters {
  if (!COUPLED_SURFACE_KINDS.includes(kind as CoupledSurfaceKind)) throw new RangeError(`Unknown coupled surface kind: ${kind}`);
  if (!opts || typeof opts !== 'object') throw new TypeError('surface options must be an object');
  for (const k of ['microOnly', 'joints']) {
    if (opts[k] !== undefined && typeof opts[k] !== 'boolean') throw new TypeError(`${k} must be boolean`);
  }
  const defaults = SURFACE_PRESETS[kind], period = opts.period ?? defaults.period;
  if (!Array.isArray(period) || period.length !== 2) throw new TypeError('period must be [metres, metres]');
  const microOnly = opts.microOnly === true || opts.joints === false;
  return Object.freeze({
    seed: seedOf(opts.seed ?? defaults.seed), resolution: resolutionOf(opts.resolution ?? resolution),
    period: Object.freeze([finite('period[0]', period[0], 0.000001, 1e6), finite('period[1]', period[1], 0.000001, 1e6)]) as SurfaceParameters['period'],
    grainScale: finite('grainScale', opts.grainScale ?? defaults.grainScale, 0, 1e6),
    heightScale: finite('heightScale', opts.heightScale ?? defaults.heightScale, 0, 1),
    normalStrength: finite('normalStrength', opts.normalStrength ?? defaults.normalStrength, 0, 8),
    roughnessVariation: finite('roughnessVariation', opts.roughnessVariation ?? defaults.roughnessVariation, 0, 1),
    microOnly, joints: !microOnly
  });
}

const toSRGB = (n: number) => n <= 0.0031308 ? 12.92 * n : 1.055 * n ** (1 / 2.4) - 0.055;
const toLinear = (n: number) => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;

function albedoPixels(kind: string, pixels: ReturnType<typeof surfacePixels>) {
  const { heights, mask, parameters: p } = pixels, N = heights.length;
  // Undo only the generator's joint depression to recover the face height contribution.
  // Face differences still come exclusively from that same height field, including per-board
  // and per-brick variation. The mask supplies the separate, neutral dark joint/mortar tint.
  const depth = kind === 'siding' ? 0.7 : kind === 'brick' || kind === 'wood-planks' ? 1 : 0;
  const faceHeights = new Float32Array(N), signal = new Float32Array(N);
  let faceSum = 0, faceWeight = 0, faceLo = Infinity, faceHi = -Infinity;
  for (let i = 0; i < N; i++) {
    const m = mask[i];
    const h = p.heightScale > 0 && m > 0.000001 ? (heights[i] / p.heightScale + depth * (1 - m)) / m : 0;
    faceHeights[i] = h;
    faceSum += h * m; faceWeight += m;
    if (m > 0.5) { faceLo = Math.min(faceLo, h); faceHi = Math.max(faceHi, h); }
  }
  const faceMean = faceWeight ? faceSum / faceWeight : 0;
  const faceSpan = Math.max(faceHi - faceMean, faceMean - faceLo) || 1;
  let sum = 0, lo = Infinity, hi = -Infinity;
  for (let i = 0; i < N; i++) {
    const m = mask[i], face = clamp((faceHeights[i] - faceMean) / faceSpan, -1, 1);
    // On exposed faces, lower grain/pits are darker; joints are always darker than faces.
    const s = m * face * (depth ? 0.5 : 1) - (1 - m);
    signal[i] = s; sum += signal[i]; lo = Math.min(lo, signal[i]); hi = Math.max(hi, signal[i]);
  }
  const mean = sum / N, span = Math.max(hi - mean, mean - lo) || 1;
  const albedo = new Uint8Array(N * 4);
  let linearSum = 0;
  for (let i = 0; i < N; i++) {
    const value = Math.round(255 * toSRGB(clamp(0.96 + 0.04 * (signal[i] - mean) / span, 0.92, 1)));
    albedo[i * 4] = albedo[i * 4 + 1] = albedo[i * 4 + 2] = value; albedo[i * 4 + 3] = 255;
    linearSum += toLinear(value / 255);
  }
  return { albedo, albedoMean: linearSum / N };
}

export function createCoupledSurfaceLibrary({ THREE, resolution = 128, anisotropy = 4 }: {
  THREE: any; resolution?: SurfaceResolution; anisotropy?: number;
}) {
  resolutionOf(resolution);
  const aniso = clamp(Math.floor(finite('anisotropy', anisotropy, 0, Number.MAX_VALUE)), 1, 4);
  const cache = new Map<string, any>();
  let hits = 0, misses = 0, disposed = false, bytes = 0, mipBytes = 0, albedoMipBytes = 0, normalMipBytes = 0;

  function get(kind: CoupledSurfaceKind | string, opts: CoupledSurfaceOptions = {}) {
    if (disposed) throw new Error('Coupled surface library is disposed');
    const requested = parametersFor(kind, opts, resolution), key = `${RECIPE}:${kind}:${JSON.stringify(requested)}`;
    if (cache.has(key)) { hits++; return cache.get(key); }
    // Reject overflow: evicting or disposing an existing set could invalidate a live material.
    if (cache.size === CACHE_LIMIT) throw new RangeError(`Coupled surface cache is full (${CACHE_LIMIT} sets)`);
    const pixels = surfacePixels(kind, requested), { parameters, period, normalScale, roughnessMean } = pixels;
    const { albedo, albedoMean } = albedoPixels(kind, pixels), albedoMeanLinear = albedoMean, W = parameters.resolution;
    // Shared, inspectable recipe signature; intentionally independent of texture UUIDs / owner.
    const recipeKey = JSON.stringify({ kind, parameters });
    const shared = Object.freeze({ recipe: RECIPE, recipeKey, kind, parameters, period, key, signature: key,
      normalScale, roughnessMean, albedoMean, albedoMeanLinear });
    const created: any[] = [];
    const texture = (data: Uint8Array, role: 'map' | 'normalMap' | 'roughnessMap') => {
      const t = new THREE.DataTexture(data, W, W, role === 'roughnessMap' ? THREE.RGFormat : THREE.RGBAFormat, THREE.UnsignedByteType);
      created.push(t);
      t.name = `${RECIPE}.${kind}.${role}`;
      t.internalFormat = role === 'map' ? 'SRGB8_ALPHA8' : role === 'normalMap' ? 'RGBA8' : 'RG8';
      t.colorSpace = role === 'map' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.channel = 0; t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
      t.flipY = false; t.premultiplyAlpha = false; t.unpackAlignment = 1;
      t.generateMipmaps = true; t.anisotropy = aniso;
      t.userData = { ...t.userData, ...shared, coupledSurface: shared, packedRoughness: role === 'normalMap' };
      t.needsUpdate = true;
      return t;
    };
    let map: any, normalMap: any, roughnessMap: any;
    try {
      map = texture(albedo, 'map');
      normalMap = texture(pixels.normal, 'normalMap');
      roughnessMap = texture(pixels.roughness, 'roughnessMap');
    } catch (error) { for (const t of created) t.dispose(); throw error; }
    const out = Object.freeze({ map, normalMap, roughnessMap, period, normalScale, roughnessMean,
      albedoMean, albedoMeanLinear, parameters, packedRoughness: true as const, recipeKey, key, signature: key });
    cache.set(key, out); misses++;
    bytes += albedo.byteLength + pixels.normal.byteLength + pixels.roughness.byteLength;
    const texelsWithMips = (4 * W * W - 1) / 3;
    albedoMipBytes += 4 * texelsWithMips; normalMipBytes += 4 * texelsWithMips;
    mipBytes += 10 * texelsWithMips; // sRGB RGBA8 + linear RGBA8 + RG8, down through 1x1.
    return out;
  }
  function stats() {
    return { entries: cache.size, textures: cache.size * 3, bytes, mipBytes, albedoMipBytes, normalMipBytes,
      maxEntries: CACHE_LIMIT, hits, misses, disposed };
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const { map, normalMap, roughnessMap } of cache.values()) { map.dispose(); normalMap.dispose(); roughnessMap.dispose(); }
    cache.clear(); bytes = 0; mipBytes = 0; albedoMipBytes = 0; normalMipBytes = 0;
  }
  return { get, stats, dispose };
}
