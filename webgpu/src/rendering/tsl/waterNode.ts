import { DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshBasicNodeMaterial, RepeatWrapping, RGBAFormat, UnsignedByteType, type CubeTexture, type Node, type Texture } from 'three/webgpu';
import { Fn, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, cos, cubeTexture, dFdx, dFdy, dot, exp, exp2, float, floor, fract, length, log2, max, mix, mod, normalWorldGeometry, normalize, positionLocal, positionWorld, pow, reflect, screenUV, sin, smoothstep, texture, time, vec2, vec3, vec4 } from 'three/tsl';
import { lux } from '../../core/photometry';
import { seeded } from '../../scene/noise';
import type { RoomProbe } from './bpcemNode';
import { lapping, pelted, rainRings } from '../../scene/living/wet';
import { windowLight } from '../toneMapping';
import type { HeightFog } from './heightFogNode';
import type { SkyUniforms } from './skyNode';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>;
type ReceivedShadow = NonNullable<MeshBasicNodeMaterial['receivedShadowNode']>;
export type WaterVariant = 'mobile' | 'desktop';

/** A small tiling map of overlapping swells: slope in x and z, so layers add up without unpacking a normal each time. */
export function createRippleTexture(size = 256, seed = 7): DataTexture {
  const random = seeded(seed), data = new Uint8Array(size * size * 4);
  // Whole cycles per tile in every direction keep the seams invisible, and a wave meets no more heights than a tile has columns.
  const waves = Array.from({ length: 26 }, () => {
    const angle = random() * 2 * Math.PI, cycles = 2 + random() ** 1.6 * 15, kx = Math.round(Math.cos(angle) * cycles), ky = Math.round(Math.sin(angle) * cycles), k = Math.hypot(kx, ky) || 1, phase = random() * 2 * Math.PI, slope = 1 / k ** 0.35;
    return { kx, ky, k, slope, heights: Float64Array.from({ length: size }, (_, i) => Math.cos(i / size * 2 * Math.PI + phase) * slope) };
  });
  const total = Math.sqrt(waves.reduce((sum, w) => sum + w.slope ** 2, 0) / 2), sx = new Float64Array(size), sy = new Float64Array(size), pack = (s: number): number => Math.round(Math.min(1, Math.max(0, s / total / 3 * 0.5 + 0.5)) * 255);
  for (let y = 0; y < size; y++) {
    sx.fill(0); sy.fill(0);
    for (const { kx, ky, k, heights } of waves) for (let x = 0, i = ((ky * y) % size + size) % size; x < size; x++) {
      const c = heights[i]!;
      sx[x]! += c * kx / k; sy[x]! += c * ky / k;
      i += kx;
      if (i >= size) i -= size; else if (i < 0) i += size;
    }
    for (let x = 0; x < size; x++) { const at = (y * size + x) * 4; data[at] = pack(sx[x]!); data[at + 1] = pack(sy[x]!); data[at + 3] = 255; }
  }
  const map = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
  map.name = 'water.ripples';
  map.wrapS = map.wrapT = RepeatWrapping;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

/** Slope of the surface from scrolling layers: two on mobile and in XR, four on desktop. */
const rippleSlope = (ripples: Texture, at: V2, metres: number, speed: number, variant: WaterVariant): V2 => {
  const layer = (scale: number, x: number, y: number): V2 => texture(ripples, at.div(metres * scale).add(vec2(x, y).mul(time.mul(speed / (metres * scale))))).xy.sub(0.5) as unknown as V2;
  const broad = layer(1, 0.7, 0.4).add(layer(0.61, -0.5, 0.8));
  return (variant === 'mobile' ? broad : broad.add(layer(0.23, 0.3, -0.9).mul(0.6)).add(layer(0.11, -0.8, -0.3).mul(0.35)).mul(0.8)) as unknown as V2;
};

/**
 * How much of the light water throws back, IOR 1.33. `rough` is the spread of the slopes too small for a pixel, which hold the mirror back
 * at grazing angles (after Bruneton et al. 2010).
 */
const mirroring = (cosine: F, rough: F): F => pow(cosine.oneMinus().clamp(0, 1), rough.mul(-2.69).exp().mul(5)).div(pow(rough, 1.5).mul(22.7).add(1)).mul(0.98).add(0.02) as unknown as F;

/** What the moon of a clear night lays across its rays, in scene units, and the lobe it leaves on water: over the long exposure of a night its sparks run together. */
const MOONLIGHT = [0.93, 1.12, 1.4].map(lux) as [number, number, number], MOON_LOBE = 48;

/**
 * The glitter of the sun or the moon: a lobe of pi / sharpness steradians around the mirrored ray. The sun's capped disc covers 6.8e-5 sr;
 * `sparks` breaks its light up. Once there is any night the sun's own rays are gone.
 */
const glint = (reflected: V3, sky: SkyUniforms, sharpness: F, sparks: F = float(1) as unknown as F): V3 => {
  const byMoon = sky.night.greaterThan(0), sharp = byMoon.select(float(MOON_LOBE), sharpness).toVar(), lobe = exp(dot(reflected, sky.lightDirection).oneMinus().max(0).mul(sharp).negate());
  return byMoon.select(vec3(...MOONLIGHT).mul(sky.night), sky.sunLuminance.mul(sparks).mul(6.8e-5)).mul(lobe).mul(sharp).mul(1 / Math.PI) as unknown as V3;
};

export interface PoolWaterOptions {
  variant: WaterVariant; ripples: Texture; sky: SkyUniforms; court: RoomProbe; depth: number;
  /** 0-1 level of the pool's own lights. */
  lamps: F;
  /** Water in the ground itself, whose bed the land colors by how deep it lies: calmer than a pool, and green. */
  pond?: boolean;
  /** Mirror image of the terrace, sampled with the ripples' offset; null reflects the court's probe. */
  planar?: ((offset: V2) => V3) | null;
  /** Whether rain falls on it. */ living?: boolean;
}

/** What `planar` multiplies its offset by, see `HomeGenerator.buildWater`. */
const PLANAR = [0.35, 0.5] as const;
/** How far ripples move what they mirror, as a share of how far they would move the sky. */
const NEARBY = 0.55;
/** Rays that one pixel of the water sends into the mirror image, across the slopes too small for it to show. */
const RAYS = [-1.25, -0.52, 0, 0.52, 1.25] as const;

/**
 * Pool surface. Reflection and in-scattered light are composited over the tiles below with premultiplied alpha, which needs no
 * copy of the frame, so both eyes and tile-based GPUs are safe. What the water takes out of the color of the tiles is in their own.
 */
export function poolWaterMaterial({ variant, ripples, sky, court, depth, lamps, pond = false, planar = null, living = false }: PoolWaterOptions): MeshBasicNodeMaterial {
  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, fog: false });
  material.name = 'pool-water';
  material.outputNode = Fn(() => {
    const toEye = normalize(cameraPosition.sub(positionWorld)).toVar(), at = positionWorld.xz as unknown as V2, span = max(length(dFdx(at)), length(dFdy(at))).toVar();
    const slope = rippleSlope(ripples, at, pond ? 3.4 : 2.6, pond ? 0.07 : 0.11, variant).mul(pond ? 0.075 : 0.19).add(living ? rainRings(at, span as unknown as F) : 0).toVar();
    const normal = normalize(vec3(slope.x.negate(), 1, slope.y.negate())).toVar(), cosine = max(dot(normal, toEye), 0.02).toVar();
    // Ripples too small for the pixel hold the mirror back where one looks along the water, and smear what it shows.
    const rough = smoothstep(0.004, 0.14, span).mul(pond ? 0.045 : 0.06).add(0.012).add(living ? pelted(span as unknown as F).mul(0.06) : 0).toVar(), f = mirroring(cosine as unknown as F, rough as unknown as F).toVar();
    const bounced = reflect(toEye.negate(), normal).toVar(), up = normalize(vec3(bounced.x, bounced.y.abs().add(planar ? 0 : rough), bounced.z)).toVar();
    let mirrored: V3;
    if (planar) {
      // Where the viewer would have to look into a still mirror to see what each ray meets.
      const into = (ray: V3): V2 => { const clip = cameraProjectionMatrix.mul(cameraViewMatrix).mul(vec4(ray.x, ray.y.abs().negate(), ray.z, 0)); return clip.xy.div(max(clip.w, 1e-3)) as unknown as V2; };
      const ahead = normalize(vec3(toEye.x, 0, toEye.z)), straight = into(toEye.negate() as unknown as V3).toVar(), bent = into(bounced as unknown as V3).toVar(), smear = into(reflect(toEye.negate(), normalize(normal.add(ahead.mul(rough)))) as unknown as V3).sub(bent).toVar();
      const base = vec2(screenUV.x.oneMinus(), screenUV.y).toVar(), ray = (k: number): V3 => {
        // What is mirrored stands near the water, so it moves less than the sky would. The image ends with the screen and is folded back there.
        const seen = base.sub(bent.sub(straight).add(smear.mul(k)).mul(0.5 * NEARBY)).abs();
        return planar(seen.sub(1).abs().oneMinus().sub(base).div(vec2(...PLANAR)) as unknown as V2);
      };
      mirrored = RAYS.map(ray).reduce((sum, c) => sum.add(c) as unknown as V3).mul(1 / RAYS.length) as unknown as V3;
    } else {
      mirrored = court.radiance(up as unknown as V3, rough.mul(1.6).add(0.03) as unknown as F);
      // The probe stands too far off to see the banks as the pond does: whatever grows there is dark in the water below the sky.
      // Its edge against the sky lies where a still pond would show it, and ripples only fray it.
      if (pond) mirrored = mix(vec3(0.034, 0.062, 0.03).mul(sky.groundLuminance.mul(1 / 0.17)), mirrored, smoothstep(0.1, 0.46, mix(toEye.y, up.y, 0.3))) as unknown as V3;
    }
    // Light bends to at most 48.6 degrees below the surface, so the path through the water stays short even at grazing views.
    const bent = float(1).sub(cosine.mul(cosine).oneMinus().div(1.777)).sqrt(), clear = exp(bent.reciprocal().mul(pond ? -0.24 : -0.11 * depth)).toVar();
    // groundLuminance is the light on open ground times an albedo near 0.17. More of it comes back through the side of a ripple that faces the sun. The pool's own lamps show the ripples too.
    const facing = dot(slope, sky.lightDirection.xz).mul(pond ? -4 : -3.2).clamp(-0.4, 0.8).add(1), body = (pond ? vec3(0.02, 0.034, 0.02) : vec3(0.012, 0.13, 0.18)).mul(facing).mul(sky.groundLuminance.mul(1 / 0.17)).add(vec3(0.005, 0.055, 0.082).mul(lamps).mul(slope.x.add(slope.y.mul(0.6)).mul(5.5).add(1).clamp(0.4, 2))).mul(clear.oneMinus());
    const color = vec3(mirrored).mul(f).add(body.mul(f.oneMinus())).add(glint(up as unknown as V3, sky, float(variant === 'mobile' ? 900 : 2600) as unknown as F).mul(f));
    // It lies outdoors, and from a room all of that is held back.
    return vec4(color.mul(windowLight), clear.mul(f.oneMinus()).oneMinus());
  })();
  return material;
}

export interface OpenWaterOptions {
  variant: WaterVariant; ripples: Texture; sky: SkyUniforms; skyCube: CubeTexture; fog: HeightFog;
  /** Height of the surface. */ level: number;
  /** 1 for the sea, less for sheltered water. */ waves: number; /** Hardly a breath of wind. */ calm?: boolean;
  /** What stands around the water, caught from its middle; without it only the sky is mirrored. */ around?: RoomProbe | null;
  /** Whether the ground shows through the shallows. Needs the ground under it to be drawn, and an attribute `depth`. */ clear: boolean;
  /** Whether it laps at its bank and rain falls on it. */ living?: boolean;
}

/** Where water open to the horizon begins to rise toward the eye's own height, and where it gets there, in metres from the home. */
export const HORIZON = { from: 1350, to: 1780 } as const;
/** What deep water sends back of the light that falls into it, by its kind: fresh water green with what drifts in it, the sea blue. */
export const MURK = { fresh: [0.012, 0.033, 0.031], sea: [0.006, 0.034, 0.05] } as const;

/**
 * A lake, a river or the sea. Its ripples keep the size they really have. The long side of a pixel far out covers many of them, and what
 * is too small to see roughens the mirror instead. It hazes itself, with the very sky it runs into, so that no line is left where they
 * meet. Composited with premultiplied alpha where the ground shows through; that takes no copy of the frame.
 */
export function openWaterMaterial({ variant, ripples, sky, skyCube, fog, level, waves, calm = false, around = null, clear, living = false }: OpenWaterOptions): MeshBasicNodeMaterial {
  const material = new MeshBasicNodeMaterial({ transparent: clear, depthWrite: !clear, premultipliedAlpha: true, fog: false }), desktop = variant === 'desktop', open = waves > 0.5;
  material.name = 'open-water';
  // Looking along the water, a pixel is many times as deep as it is wide.
  if (desktop) ripples.anisotropy = 16;
  if (open) material.positionNode = vec3(positionLocal.x, mix(positionLocal.y, max(cameraPosition.y.add(9), positionLocal.y), smoothstep(HORIZON.from, HORIZON.to, length(positionLocal.xz))), positionLocal.z);
  const above = (direction: V3): V3 => cubeTexture(skyCube, direction).level(0 as unknown as F).rgb as unknown as V3;
  material.outputNode = Fn(() => {
    const away = cameraPosition.sub(positionWorld).toVar(), distance = (length(away) as unknown as F).toVar(), toEye = away.div(distance).toVar(), at = positionWorld.xz as unknown as V2, depth = clear ? attribute<'float'>('depth', 'float').add(living ? lapping(at) : 0).toVar() : float(9);
    // The sides of a pixel on the water. The gradients are taken once and scaled, or they would jump where the wave size does.
    const dx = dFdx(at).toVar(), dy = dFdy(at).toVar(), wide = length(dx).toVar(), tall = length(dy).toVar(), span = max(wide, tall).toVar(), octave = log2(max(wide.mul(tall).sqrt().mul(open ? 2.2 : 1.3), 1)).toVar(), size = exp2(floor(octave)).toVar();
    const read = (tile: F, x: number, y: number, speed: number): Node<'vec4'> => texture(ripples, at.div(tile).add(vec2(x, y).mul(time.mul(speed).div(tile)))).grad(dx.div(tile), dy.div(tile)) as unknown as Node<'vec4'>;
    const swell = (scale: number, x: number, y: number, speed: number): V2 => mix(read(size.mul(scale * 5.3) as unknown as F, x, y, speed), read(size.mul(scale * 10.6) as unknown as F, x, y, speed), fract(octave)).xy.sub(0.5) as unknown as V2;
    const rolling = swell(1, 0.8, 0.45, 0.75).add(desktop ? swell(open ? 2.9 : 0.43, -0.5, 0.85, 0.6) : vec2(0));
    // Close by, wavelets a hand's breadth long.
    const near = smoothstep(open ? 6 : 20, open ? 46 : 120, distance).oneMinus().toVar(), fine = rippleSlope(ripples, at, open ? 4.3 : 1.7, open ? 0.32 : 0.2, variant).mul(near);
    // Breezes roughen whole patches while others lie like glass.
    const gust = texture(ripples, at.div(open ? 260 : 118).add(time.mul(0.0009))).x.mul(0.62).add(texture(ripples, at.div(open ? 97 : 47).sub(time.mul(0.0014))).y.mul(0.38)), breeze = smoothstep(0.36, 0.66, gust).toVar(), wind = breeze.mul(calm ? 0.24 : 0.95).add(calm ? 0.07 : 0.2).mul(smoothstep(0, 0.35, depth).mul(0.8).add(0.2)).toVar();
    // Far off, where a pixel holds many ripples, the long ones have to show by themselves.
    // From above there is no far shore to mirror, and the flanks of the ripples alone tell that it is water.
    const slope = rolling.mul(open ? float(0.2 + waves * 0.22) : smoothstep(22, 90, distance).mul(0.3).add(0.2).mul(smoothstep(0.3, 0.75, toEye.y).mul(1.6).add(1))).add(fine.mul(0.29)).mul(wind).add(living ? rainRings(at, span as unknown as F) : 0).toVar(), normal = normalize(vec3(slope.x.negate(), 1, slope.y.negate())).toVar(), cosine = max(dot(normal, toEye), 0.012).toVar();
    // Slopes too small for the pixel also turn the mirror toward higher sky.
    const rough = float(0.03 + waves * 0.12).mul(wind).mul(smoothstep(0.02, 1.6, span).mul(0.8).add(0.2)).add(living ? pelted(span as unknown as F).mul(0.13) : 0).toVar(), many = smoothstep(0.05, 2.4, span).toVar();
    // Of the ripples in a far pixel the eye sees the sides that face it. They mirror less, and a sky higher up, so water is dark where the wind is and bright where it lies still.
    const f = mirroring(cosine.add(rough.mul(many).mul(1.7)) as unknown as F, rough as unknown as F).toVar();
    const bounced = reflect(toEye.negate(), normal).toVar(), rise = bounced.y.abs().add(rough.mul(many.mul(0.7).add(0.9))).add(0.004).add(open ? 0 : breeze.mul(0.42).add(0.08).mul(many)).max(open ? 0 : toEye.y.mul(0.85)).toVar(), toward = (y: Node<'float'>): V3 => normalize(vec3(bounced.x, y, bounced.z)) as unknown as V3, up = toward(rise).toVar() as unknown as V3, light = sky.groundLuminance.mul(1 / 0.17).toVar();
    // A ripple smears what it mirrors upright: rays along that streak, each a little blurred.
    const blur = rough.mul(1.3).add(0.025) as unknown as F, seen = (y: Node<'float'>): V3 => (around ? around.radiance(toward(y), blur) : above(toward(y))), mirrored = desktop && around ? seen(rise).mul(0.44).add(seen(rise.mul(0.5)).mul(0.28)).add(seen(rise.add(rough.mul(1.6)).add(0.012)).mul(0.28)) : seen(rise);
    // Sparks: facets that happen to face the light, as large as a pixel can show wherever it looks.
    const grain = size.mul(0.9), spark = texture(ripples, at.div(grain).add(time.mul(0.11))).grad(dx.div(grain), dy.div(grain)).x.mul(texture(ripples, vec2(at.y, at.x.negate()).div(grain.mul(1.37)).sub(time.mul(0.083))).grad(vec2(dx.y, dx.x.negate()).div(grain.mul(1.37)), vec2(dy.y, dy.x.negate()).div(grain.mul(1.37))).y), glitter = smoothstep(0.3, 0.46, spark).mul(5).add(0.3);
    const sharp = float(desktop ? 700 : 420).mul(exp(rough.mul(-26))).add(16), sheen = glint(up, sky, sharp as unknown as F, glitter.mul(mix(float(5), float(1), smoothstep(40, 300, sharp))) as unknown as F);
    // Light that comes back out of the water: brighter through the side of a ripple that faces the sun, and uneven with what drifts in it.
    const facing = dot(slope, sky.lightDirection.xz).mul(open ? -2.6 : -4.8).add(slope.x.add(slope.y).mul(0.5)).clamp(-0.45, 0.8), drift = texture(ripples, at.div(71).add(0.37)).x.sub(0.5).mul(0.3).add(breeze.mul(0.12)), murk = vec3(...(open ? MURK.sea : MURK.fresh)).mul(open ? breeze.mul(0.7).add(0.65) : drift.add(0.92)).mul(facing.add(1));
    // The bed shows through the shallows alone, and with it the shadows that lie on it.
    const solid = clear ? smoothstep(260, 900, distance).max(smoothstep(0.25, 1.05, depth).mul(open ? 0 : 0.86)) : float(1), body = murk.mul(light);
    let color = vec3(mirrored).add(sheen).mul(f).add(body.mul(f.oneMinus()).mul(solid)), alpha = f.oneMinus().mul(solid.oneMinus()).oneMinus() as unknown as F;
    if (clear && open) {
      // Breakers: foam runs up to the beach behind a sharp front and tears into lace, higher along some stretches than others.
      const stretch = texture(ripples, vec2(at.y, at.x).div(88).add(time.mul(0.0011))).x, behind = fract(depth.mul(2.2).add(time.mul(0.3)).add(texture(ripples, at.div(170)).x.mul(2.2)).add(texture(ripples, at.div(23)).y.mul(0.16))).toVar();
      const crest = smoothstep(0, 0.03, behind).mul(exp(behind.mul(-5))).mul(smoothstep(1.2, 0.25, depth)).mul(smoothstep(0.28, 0.6, stretch).mul(0.65).add(0.35)), strong = max(crest, smoothstep(0.05, 0, depth).mul(0.4)).toVar();
      const threads = texture(ripples, at.div(1.9).add(time.mul(0.02))).x.sub(0.5).abs().min(texture(ripples, at.div(0.7).sub(time.mul(0.03))).y.sub(0.5).abs()), lace = mix(threads.mul(-5).add(1), float(0.5), smoothstep(0.06, 0.4, span));
      const foam = smoothstep(-0.09, 0.09, lace.add(strong).sub(1)).mul(smoothstep(0, 0.12, strong)).mul(smoothstep(-0.02, 0.012, depth)).mul(0.9).toVar();
      color = mix(color, vec3(0.75, 0.78, 0.78).mul(light), foam) as unknown as typeof color; alpha = max(alpha, foam) as unknown as F;
    }
    // Toward the horizon the path through the air grows without end, whatever the mesh does.
    const path = max(distance, max(cameraPosition.y.sub(level), 0.5).div(max(toEye.y, 1e-5))), air = above(normalize(vec3(toEye.x.negate(), 0.014, toEye.z.negate())) as unknown as V3), hazed = exp(path.mul(fog.density).mul(-0.9)).oneMinus().mul(smoothstep(HORIZON.from, HORIZON.to, distance).mul(0.22).add(0.78));
    color = mix(color, air.mul(alpha), hazed).mul(windowLight) as unknown as typeof color;
    // Where the bed comes up the sheet fades out instead of ending in a line.
    const edge = clear ? smoothstep(-0.005, 0.05, depth) : float(1);
    return vec4(color.mul(edge), alpha.mul(edge));
  })();
  return material;
}

export interface CausticOptions { sky: SkyUniforms; /** Direct sun on level ground, in scene lux. */ sunLux: F; lamps: F; /** Height of the water. */ surface: F }

/** Light focused by the ripples: a mean near 0.12 with filaments near 1. Warped sine folds, no texture; repeats every 3 m. */
export const causticPattern = (at: V2, phase: F): F => Fn(() => {
  // The large offset keeps the folds in the range where they stay thin and even.
  const p = mod(vec2(at).mul(2 * Math.PI / 3), 2 * Math.PI).sub(250).toVar(), q = vec2(p).toVar(), sum = float(1).toVar(), width = 0.005;
  for (let i = 0; i < 4; i++) {
    const t = phase.mul(1 - 3.5 / (i + 1));
    q.assign(p.add(vec2(cos(t.sub(q.x)).add(sin(t.add(q.y))), sin(t.sub(q.y)).add(cos(t.add(q.x))))));
    sum.addAssign(float(1).div(length(vec2(p.x.mul(width).div(sin(q.x.add(t))), p.y.mul(width).div(cos(q.y.add(t))))).max(1e-3)));
  }
  return pow(float(1.17).sub(pow(sum.div(4), 1.4)).abs(), 8).clamp(0, 3);
})() as unknown as F;

/** Where the light that meets a surface `depth` metres under water came through: follows the bent ray back, so patterns slide down the walls instead of streaking. */
const under = ({ sky }: CausticOptions, depth: F): F => causticPattern(positionWorld.xz.add(sky.lightDirection.xz.mul(depth.mul(0.75))).add(positionWorld.y.mul(0.35)) as unknown as V2, time.mul(0.75).add(11) as unknown as F);

/**
 * Sunlight on the shell of a pool, which the ripples above gather into bright lines and take from what lies between them. It is what the shadow
 * leaves of the light, a material's `receivedShadowNode`, so shade stays shade.
 */
export const focusedSun = (options: CausticOptions): ReceivedShadow => (Fn as unknown as (body: (inputs: [F], builder: { context: { focused?: boolean } }) => F) => ReceivedShadow)(([shade], builder) => {
  // The shadow of the home asks the one of the land around it, which comes through here as well.
  if (builder.context.focused) return shade;
  const depth = float(options.surface).sub(positionWorld.y).toVar();
  return shade.context({ focused: true }).mul(mix(1, under(options, depth as unknown as F).mul(3).add(0.64), smoothstep(0, 0.4, depth))) as unknown as F;
});

/** What the pool's own lamps add to a surface of `albedo` after dark, by way of the ripples. */
export const causticLight = (albedo: V3, options: CausticOptions): V3 => Fn(() => {
  const depth = float(options.surface).sub(positionWorld.y).toVar();
  return vec3(albedo).mul(under(options, depth as unknown as F)).mul(vec3(0.35, 0.85, 1).mul(options.lamps).mul(0.035)).mul(depth.greaterThan(0.001).select(float(1), float(0)));
})() as unknown as V3;

/** Faint shimmer thrown up from the pool onto a soffit or ceiling nearby. */
export const shimmerLight = (albedo: V3, center: V2, reach: F, { sky, sunLux, lamps }: CausticOptions): V3 => Fn(() => {
  const near = smoothstep(reach, reach.mul(0.25), length(positionWorld.xz.sub(center))), n = normalWorldGeometry, wall = n.y.abs().oneMinus().max(0);
  // A wall takes the pattern as if it were folded down onto the water. Seen from above alone it would be the same all the way up, and draw bars.
  const focus = causticPattern(positionWorld.xz.add(n.xz.mul(wall).mul(positionWorld.y)).mul(0.6) as unknown as V2, time.mul(0.6) as unknown as F);
  return vec3(albedo).mul(focus.mul(focus)).mul(near).mul(vec3(1, 0.95, 0.85).mul(sunLux.mul(sky.lightDirection.y.max(0))).mul(0.02 / Math.PI).add(vec3(0.3, 0.8, 1).mul(lamps).mul(0.006)));
})() as unknown as V3;

