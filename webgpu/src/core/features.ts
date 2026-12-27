import type { Tier } from './tiers';

/** Where the frame is shown. It limits features independently of the tier. */
export interface RenderContext { presenting: boolean; mobile: boolean }

export interface TierFeatures {
  // Every tier: safe in stereo and cheap on tile-based GPUs.
  /** Height samples for parallax UV mapping, 4-6. */
  parallaxSteps: 4 | 5 | 6;
  /** Metres at which parallax has fully faded to plain normal mapping. */
  parallaxFadeEnd: number;
  shadowMapSize: number;
  /** Shadows of the sun with sharp edges near what casts them and soft ones far from it, not alike everywhere. */
  sunEdges: boolean;
  roomProbeSize: number;
  /** Metres beyond which trees are drawn as impostors. */
  impostorDistance: number;
  /** Leaves on a full-size tree. */
  treeLeaves: number;
  distantTrees: number;
  /** Share of the grass a home asks for. */
  grassDensity: number;
  maxPixelRatio: number;
  /** Most pixels drawn, whatever the size and density of the display. */
  maxPixels: number;
  /** Texels along each side of a baked material. */
  materialSize: 512 | 1024;
  /** Lamps shaded per room; further ones are merged into their neighbours. */
  maxRoomLamps: number;
  /** 'mobile' scrolls two normal layers; 'desktop' adds two finer ones and a live cloud reflection. */
  water: 'mobile' | 'desktop';
  clouds: boolean;
  /** Quads along each side of the hillside mesh. */
  terrainDetail: number;
  /** Rays of ambient light followed to the walls per pixel; 1 reads the room's average. */
  diffuseCones: 1 | 3 | 6;
  /** Additive window sunbeams drawn at once. */
  maxSunbeams: number;
  /** Companions drawn at once, the nearest first. */
  people: 1 | 2 | 3;
  /** What moves in a home and around it when nobody acts, see docs/LIVING.md: 0 none of it, 1 less of it, 2 all. */
  living: 0 | 1 | 2;
  // Tier 1 and up.
  /** Depth-only half-resolution SSAO on tier 1; GTAO from the MRT normals, resolved by TRAA, on tier 2. Darkens ambient light only. */
  ambientOcclusion: { method: 'ssao' | 'gtao'; resolutionScale: number; samples: number } | null;
  planarReflection: { resolutionScale: number } | null;
  bloom: { strength: number; radius: number; threshold: number } | null;
  // Tier 2 only: one MRT pass (color, depth, normals, velocity) feeds the effects below. All of them are view-dependent
  // screen-space work, so they are switched as a group and never exist in XR or on mobile.
  screenSpace: ScreenSpaceFeatures | null;
}

export interface ScreenSpaceFeatures {
  /** Short shadow rays along the depth buffer toward the sun, for mullions, baseboards, trim and furniture. Darkens the sun only. */
  contactShadows: { maxDistance: number; thickness: number } | null;
  /** Stochastic SSR for curved metal and gloss; a miss falls back to the room's box-projected cubemap. */
  reflections: { maxDistance: number; thickness: number; resolutionScale: number } | null;
  /** Hash-blurred planar reflection of honed floors, on the level the viewer stands on. */
  floorReflection: { resolutionScale: number } | null;
  temporalAntialiasing: boolean;
  /** Drifting mist, marched at low resolution and upsampled along depth edges. Replaces the analytic height fog. */
  volumetricFog: { resolutionScale: number; steps: number } | null;
  /** Shafts of light from the shadow map, built only while the sun is low. */
  godrays: { steps: number } | null;
  lensflare: { strength: number; dirt: number } | null;
  /** Photo Mode only. */
  depthOfField: { bokeh: number } | null;
}

const TIER_0: TierFeatures = {
  parallaxSteps: 4, parallaxFadeEnd: 10, shadowMapSize: 2048, sunEdges: false, roomProbeSize: 128, impostorDistance: 18, maxPixelRatio: 1.5, maxPixels: 2.4e6, maxSunbeams: 6, living: 0,
  materialSize: 512, maxRoomLamps: 2, water: 'mobile', clouds: false, terrainDetail: 112, treeLeaves: 6500, distantTrees: 260, grassDensity: 0.45, diffuseCones: 1, people: 1,
  ambientOcclusion: null, planarReflection: null, bloom: null, screenSpace: null,
};

const TIER_1: TierFeatures = {
  ...TIER_0, parallaxSteps: 5, roomProbeSize: 256, impostorDistance: 28, maxPixelRatio: 2, maxPixels: 4.2e6, maxSunbeams: 12, living: 1,
  materialSize: 1024, maxRoomLamps: 4, clouds: true, terrainDetail: 176, treeLeaves: 9000, distantTrees: 480, grassDensity: 0.8, diffuseCones: 6, people: 2,
  ambientOcclusion: { method: 'ssao', resolutionScale: 0.5, samples: 8 },
  planarReflection: { resolutionScale: 0.5 },
  bloom: { strength: 0.18, radius: 0.35, threshold: 1 },
};

const TIER_2: TierFeatures = {
  ...TIER_1, parallaxSteps: 6, shadowMapSize: 4096, sunEdges: true, impostorDistance: 45, maxPixels: 8.9e6, maxSunbeams: 24, living: 2, maxRoomLamps: 8, water: 'desktop', terrainDetail: 224, treeLeaves: 13_000, distantTrees: 800, grassDensity: 1.6, people: 3,
  ambientOcclusion: { method: 'gtao', resolutionScale: 1, samples: 16 },
  screenSpace: {
    contactShadows: { maxDistance: 0.25, thickness: 0.02 },
    reflections: { maxDistance: 6, thickness: 0.08, resolutionScale: 0.5 },
    floorReflection: { resolutionScale: 0.5 },
    temporalAntialiasing: true,
    volumetricFog: { resolutionScale: 0.33, steps: 12 },
    godrays: { steps: 40 },
    lensflare: { strength: 0.05, dirt: 0.12 },
    depthOfField: { bokeh: 1.6 },
  },
};

const TABLE: Record<Tier, TierFeatures> = { 0: TIER_0, 1: TIER_1, 2: TIER_2 };

/**
 * The features to build for a tier in a context. This is the only place that decides, so no manual override can bring
 * raymarching back in XR (the eyes would disagree) or on a mobile GPU (it breaks tile memory).
 */
export function resolveFeatures(tier: Tier, context: RenderContext): TierFeatures {
  if (context.presenting) return { ...TIER_0, maxPixelRatio: 1 };
  // GTAO is resolved by tier 2's temporal pass, which mobile does not have, so mobile keeps tier 1's SSAO. A phone shares its memory with everything else that runs,
  // so textures and geometry keep tier 0's sizes on every tier.
  if (context.mobile) {
    const { materialSize, roomProbeSize, shadowMapSize, maxPixels, terrainDetail, treeLeaves, distantTrees, grassDensity } = TIER_0;
    return { ...TABLE[tier === 2 ? 1 : tier], maxPixelRatio: 1.5, clouds: false, materialSize, roomProbeSize, shadowMapSize, maxPixels, terrainDetail, treeLeaves, distantTrees, grassDensity };
  }
  return { ...TABLE[tier] };
}

/** Effects a person may switch off. Turning one back on only ever restores what the tier allows. */
export const EFFECTS = {
  ambientOcclusion: 'Ambient occlusion', contactShadows: 'Contact shadows', planar: 'Planar reflections', reflections: 'Metal reflections', bloom: 'Bloom', volumetricFog: 'Sea mist', godrays: 'Sun shafts', lensflare: 'Lens flare',
  temporalAntialiasing: 'Temporal anti-aliasing', sunbeams: 'Window sunbeams', living: 'Living scenes',
} as const;
export type Effect = keyof typeof EFFECTS;

export function availableEffects(f: TierFeatures): Effect[] {
  const s = f.screenSpace, has: Record<Effect, boolean> = {
    ambientOcclusion: f.ambientOcclusion !== null, contactShadows: !!s?.contactShadows, planar: f.planarReflection !== null, reflections: !!s?.reflections, bloom: f.bloom !== null, volumetricFog: !!s?.volumetricFog, godrays: !!s?.godrays,
    lensflare: !!s?.lensflare, temporalAntialiasing: !!s?.temporalAntialiasing, sunbeams: f.maxSunbeams > 0, living: f.living > 0,
  };
  return (Object.keys(EFFECTS) as Effect[]).filter((name) => has[name]);
}

export function withoutEffects(f: TierFeatures, off: ReadonlySet<Effect>): TierFeatures {
  const keep = <T>(name: Effect, value: T): T | null => (off.has(name) ? null : value), s = f.screenSpace;
  return {
    ...f, ambientOcclusion: keep('ambientOcclusion', f.ambientOcclusion), planarReflection: keep('planar', f.planarReflection), bloom: keep('bloom', f.bloom), maxSunbeams: off.has('sunbeams') ? 0 : f.maxSunbeams, living: off.has('living') ? 0 : f.living,
    screenSpace: s && {
      ...s, contactShadows: keep('contactShadows', s.contactShadows), reflections: keep('reflections', s.reflections), floorReflection: keep('planar', s.floorReflection), volumetricFog: keep('volumetricFog', s.volumetricFog),
      godrays: keep('godrays', s.godrays), lensflare: keep('lensflare', s.lensflare), temporalAntialiasing: s.temporalAntialiasing && !off.has('temporalAntialiasing'),
    },
  };
}
