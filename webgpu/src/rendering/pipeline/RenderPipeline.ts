import {
  DataTexture, LinearFilter, RGBAFormat, RenderPipeline as NodePipeline, UnsignedByteType, type Camera, type DirectionalLight, type Node, type NodeBuilder, type PassNode, type PerspectiveCamera, type Scene, type Texture, type TextureNode, type WebGPURenderer,
} from 'three/webgpu';
import {
  Fn, If, Loop, context, convertToTexture, depthToViewZ, exp, float, getViewPosition, interleavedGradientNoise, isBackgroundDepth, max, metalness, mix, mrt, mx_noise_float, normalView, output, pass, pow, roughness, rtt,
  screenCoordinate, screenUV, smoothstep, step, texture, time, toneMappingExposure, uniform, uv, vec2, vec3, vec4,
} from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { dof } from 'three/addons/tsl/display/DepthOfFieldNode.js';
import { godrays } from 'three/addons/tsl/display/GodraysNode.js';
import { ao as gtao } from 'three/addons/tsl/display/GTAONode.js';
import { lensDirt } from 'three/addons/tsl/display/lensDirt.js';
import { lensflare } from 'three/addons/tsl/display/LensflareNode.js';
import { recurrentDenoise } from 'three/addons/tsl/display/RecurrentDenoiseNode.js';
import { reprojectedBeauty } from 'three/addons/tsl/display/ReprojectedBeautyNode.js';
import { ssao } from 'three/addons/tsl/display/SSAONode.js';
import { ssr } from 'three/addons/tsl/display/SSRNode.js';
import { temporalReproject } from 'three/addons/tsl/display/TemporalReprojectNode.js';
import type { TierFeatures } from '../../core/features';
import { ResourceScope, type Disposable } from '../../core/ResourceScope';
import { seeded } from '../../scene/noise';
import { trueLight, windowLight } from '../toneMapping';
import { contactShadow } from '../tsl/contactShadow';
import { grainTexture, throughLens } from '../tsl/lensNode';
import { MIST, outdoorsOf, type HeightFog } from '../tsl/heightFogNode';
import { surfaceMotion } from '../tsl/motion';
import { drawMirrors } from '../tsl/planarReflection';
import { glowing } from '../tsl/airy';
import { steadyPicture } from '../tsl/steadyPicture';
import { StereoView } from '../../xr/StereoView';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;

/** The share of the soft light that reaches even into a narrow gap, passed on from one side of it to the other. */
const GAP_LIGHT = 0.1;
/** Metres around a point where the picture is searched for what keeps light off it, and the power by which it then darkens: feet, cups and books meet what they stand on in a narrow dark line. The wide shade of corners and tables is in the light of the room. */
const CONTACT = 0.36, CLOSING = 2.3;
/** Four places around a pixel, in pixels. Each lies between four others, so that together they read the sixteen next to it once each. */
const AROUND = [[1.5, 0.5], [-0.5, 1.5], [-1.5, -0.5], [0.5, -1.5]] as const;

/** The typings leave this reference untyped. */
const exposure = toneMappingExposure as unknown as F;

export interface PipelineContext { renderer: WebGPURenderer; scene: Scene; camera: PerspectiveCamera; sun: DirectionalLight; fog: HeightFog }
/** How much of the shafts of light is seen while the sun stands so many radians high: they belong to a low sun, and come and go with it. */
export function shaftsOf(elevation: number): number {
  const degrees = elevation * 180 / Math.PI, rise = (from: number, to: number): number => { const s = Math.min(1, Math.max(0, (degrees - from) / (to - from))); return s * s * (3 - 2 * s); };
  return rise(-1, 1) * rise(16, 13);
}

/**
 * What a pass has drawn, as the materials of the scene read it. With the pass itself in its graph, every new material would have that pass built
 * anew, and reflections stop the picture for a fifth of a second. So only the quad that puts the picture together holds on to the pass, which also has it drawn first.
 */
function read(pass: TextureNode, camera: Camera): V4 {
  const plain = texture(pass.value);
  Object.defineProperty(plain, 'value', { get: () => pass.value, set: () => { /* It is the pass's to change. */ } });
  return Fn((builder: NodeBuilder) => (builder.camera === camera ? plain : pass).sample(screenUV))() as unknown as V4;
}

/**
 * Has copies of what a pass draws into freed like any other texture. Such a copy still says that a pass owns it, so three.js does not listen for its end and left one
 * on the graphics card, as large as the picture, for every size the picture ever had.
 */
export function freeCopies(drawn: Texture, renderer: WebGPURenderer): void {
  const { _textures: textures } = renderer as unknown as { _textures: { _destroyTexture(texture: Texture): void } }, copy = drawn.clone.bind(drawn);
  drawn.clone = () => { const made = copy(); made.addEventListener('dispose', () => textures._destroyTexture(made)); return made; };
}

/** Whether a frame goes straight to the screen, without a single post pass. */
export const drawsDirectly = (features: TierFeatures): boolean => features.ambientOcclusion === null && features.bloom === null && features.screenSpace === null;

/** Faint smudges and dust on the front element. Only bright glare reveals them. */
function createDirtTexture(): DataTexture {
  const size = 256, data = new Uint8Array(size * size * 4), random = seeded(41), light = new Float64Array(size * size).fill(0.05);
  for (let i = 0; i < 90; i++) {
    const cx = random() * size, cy = random() * size, r = 2 + random() ** 3 * 26, a = 0.12 + random() * 0.4;
    for (let y = Math.max(0, Math.ceil(cy - r)); y < Math.min(size, cy + r); y++) for (let x = Math.max(0, Math.ceil(cx - r)); x < Math.min(size, cx + r); x++) {
      const d = Math.hypot(x - cx, y - cy) / r;
      if (d < 1) light[y * size + x]! += a * (1 - d) ** 0.5 * (0.55 + 0.45 * d);
    }
  }
  light.forEach((v, i) => { [235, 240, 255].forEach((tone, k) => { data[i * 4 + k] = Math.min(255, Math.round(v * tone)); }); data[i * 4 + 3] = 255; });
  const map = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
  map.minFilter = map.magFilter = LinearFilter;
  map.name = 'lens.dirt';
  map.needsUpdate = true;
  return map;
}

/** A thing is wholly soft where the reciprocals of its distance and of the one in focus, in metres, differ by one over this. */
const LENS_SPEED = 1.4;

/**
 * Builds the frame for the active tier. Tier 0 and every XR session draw straight to the screen; tier 1 adds a depth pre-pass,
 * half-resolution occlusion and a tight bloom; tier 2 traces its effects from a full MRT pre-pass, then shades the scene once with
 * their results, so occlusion darkens ambient light only and reflections replace the room probe where they found something.
 */
export class RenderPipeline implements Disposable {
  /** Metres from the camera to the plane in focus. */
  readonly focusDistance = uniform(5);
  /** 1 = the home is looked at as a model, with only a part of it sharp; 0 = through a wide lens, which has a whole room sharp unless it is focused on something near. */
  readonly model = uniform(1);
  /** 0 = everything sharp, 1 = full aperture. Open in Photo Mode only: at 0 the lens costs nothing. */
  readonly aperture = uniform(0);
  /** 0 = no shafts of light, 1 = as many as a low sun throws, see `shaftsOf`. At 0 they cost nothing. */
  readonly shafts = uniform(0);
  private graph: { pipeline: NodePipeline; scope: ResourceScope } | null = null;
  /** The passes of the graph that draw the scene. */
  private scenes: PassNode[] = [];
  private features: TierFeatures;
  private key = '';
  private readonly stereo: StereoView;

  constructor(private readonly context: PipelineContext, features: TierFeatures) {
    this.features = features;
    this.stereo = new StereoView(context.renderer);
    this.rebuild();
  }

  configure(features: TierFeatures): void {
    this.features = features;
    this.rebuild();
  }

  get direct(): boolean { return this.graph === null; }

  render(): void {
    const { renderer, scene, camera } = this.context;
    // Checked here as well as in the tier table: a post pass in stereo would show each eye the wrong half of the picture.
    if (renderer.xr.isPresenting) { this.stereo.render(scene, camera); return; }
    drawMirrors(renderer, scene, camera);
    if (this.graph === null) renderer.render(scene, camera);
    else this.graph.pipeline.render();
  }

  /** Has shaders built for all that stands in the scene now, in pieces, so that the page goes on meanwhile. */
  async prepare(): Promise<void> {
    const { renderer, scene, camera } = this.context, { transparent } = renderer;
    if (renderer.xr.isPresenting) return;
    // What a pass draws is listed at once, and only its shaders take their time: those of all passes side by side, or each would wait for the slowest of the one before.
    const built: Promise<unknown>[] = this.graph === null ? [renderer.compileAsync(scene, camera)] : [];
    for (const drawn of this.scenes) {
      renderer.transparent = drawn.transparent;
      built.push(drawn.compileAsync(renderer));
      renderer.transparent = transparent;
    }
    await Promise.all(built);
  }

  dispose(): void {
    this.release();
    this.stereo.dispose();
    this.key = 'disposed';
  }

  private rebuild(): void {
    const { ambientOcclusion, bloom: glow, screenSpace } = this.features, key = JSON.stringify([ambientOcclusion, glow, screenSpace]);
    if (key === this.key) return;
    this.release();
    this.key = key;
    if (drawsDirectly(this.features)) return;
    const scope = new ResourceScope();
    try {
      const pipeline = new NodePipeline(this.context.renderer, screenSpace ? this.photoreal(scope, screenSpace) : this.enhanced(scope));
      scope.own(pipeline);
      this.graph = { pipeline, scope };
    } catch (error) {
      scope.dispose();
      throw error;
    }
  }

  private release(): void {
    this.graph?.scope.dispose();
    this.graph = null;
    this.scenes = [];
    this.context.fog.amount.value = 1;
  }

  private own<T>(scope: ResourceScope, node: T): T {
    scope.own(node as T & Disposable);
    return node;
  }

  /** A pass that rests while nobody needs it. Its shaders are built with all the others, so it starts without holding up the picture, and at rest it takes neither time nor memory. */
  private resting<T>(node: T, wanted: () => boolean): T {
    const drawn = node as unknown as { updateBefore(frame: unknown): void; setSize(width: number, height: number): void }, draw = drawn.updateBefore.bind(node);
    let built = false, asleep = false;
    drawn.updateBefore = (frame) => {
      if (!built || wanted()) { built = true; asleep = false; draw(frame); } else if (!asleep) { asleep = true; drawn.setSize(1, 1); }
    };
    return node;
  }

  private scene(scope: ResourceScope, options?: { samples: number }): PassNode {
    const drawn = this.own(scope, pass(this.context.scene, this.context.camera, options));
    this.scenes.push(drawn);
    return drawn;
  }

  /** Warm lamps, flames and sun glints only: what an exposed picture would clip well beyond white. */
  private glare(color: V4, emitted: V4): V4 {
    // Clamped by the strongest channel, so a bright lamp keeps its colour.
    const clip = (c: V3): V3 => c.mul(float(30).div(max(c.x, c.y, c.z).max(30))) as unknown as V3;
    const exposed = color.rgb.mul(exposure) as unknown as V3, glints = clip(exposed).mul(smoothstep(9, 24, max(exposed.x, exposed.y, exposed.z)));
    return vec4(max(glints as unknown as V3, clip(emitted.rgb.mul(exposure) as unknown as V3)), 1) as unknown as V4;
  }

  /** Tier 1. */
  private enhanced(scope: ResourceScope): V4 {
    const { camera } = this.context, { ambientOcclusion, bloom: glow } = this.features;
    const beauty = this.scene(scope);
    beauty.setMRT(mrt({ output, emissive: glowing }));
    if (ambientOcclusion) {
      const depth = this.scene(scope, { samples: 0 });
      depth.name = 'depth';
      depth.transparent = false;
      depth.setMRT(mrt({ output: vec4(normalView, 1) }));
      const occlusion = this.own(scope, ssao(depth.getTextureNode('depth') as unknown as F, depth.getTextureNode('output') as unknown as V3, camera));
      occlusion.resolutionScale = ambientOcclusion.resolutionScale;
      occlusion.samples.value = ambientOcclusion.samples;
      occlusion.radius.value = CONTACT;
      occlusion.intensity.value = CLOSING;
      // Sharpened once for the whole frame; shaders then read one texel.
      const fine = this.own(scope, rtt(this.upsample(occlusion.getTextureNode() as unknown as TextureNode, depth.getTextureNode('depth') as unknown as TextureNode), null, null, { depthBuffer: false, type: UnsignedByteType })) as unknown as TextureNode;
      beauty.contextNode = context({ ao: read(fine, camera).r }) as unknown as typeof beauty.contextNode;
    }
    const color = beauty.getTextureNode('output') as unknown as V4;
    const picture = this.photographed(scope, color, color as unknown as TextureNode);
    if (!glow) return picture;
    const halo = this.own(scope, bloom(this.glare(color, beauty.getTextureNode('emissive') as unknown as V4), glow.strength, glow.radius, glow.threshold));
    return picture.add(vec4(halo.rgb.div(exposure), 0)) as unknown as V4;
  }

  /** Tier 2. */
  private photoreal(scope: ResourceScope, screenSpace: NonNullable<TierFeatures['screenSpace']>): V4 {
    const { camera, sun, fog } = this.context, { ambientOcclusion, bloom: glow } = this.features;
    const before = this.scene(scope, { samples: 0 });
    before.name = 'surfaces';
    before.transparent = false;
    // One pre-pass carries everything the later passes read: depth, normals, motion, roughness, metalness, and in the same number whether the surface is outdoors.
    const outdoors = Fn((builder: NodeBuilder) => outdoorsOf(builder))() as unknown as F;
    before.setMRT(mrt({ output: vec4(normalView, roughness), velocity: vec4(surfaceMotion, metalness.mul(0.49).add(outdoors.greaterThan(0.5).select(float(0.5), float(0)))) }));
    const isOutdoors = (packed: F): F => step(0.495, packed) as unknown as F, metalOf = (packed: F): F => packed.sub(isOutdoors(packed).mul(0.5)).div(0.49) as unknown as F;
    const depth = before.getTextureNode('depth') as unknown as TextureNode, surface = before.getTextureNode('output') as unknown as TextureNode, motion = before.getTextureNode('velocity') as unknown as TextureNode;
    const beauty = this.scene(scope, { samples: 0 });
    beauty.name = 'beauty';
    beauty.setMRT(mrt({ output, emissive: glowing }));

    const shading: Record<string, unknown> = { solidDepth: read(depth, camera).r };
    let ambient = float(1) as unknown as F, direct = float(1) as unknown as F;
    if (ambientOcclusion) {
      const occlusion = this.own(scope, gtao(depth as unknown as F, surface as unknown as V3, camera));
      occlusion.resolutionScale = ambientOcclusion.resolutionScale;
      occlusion.samples.value = ambientOcclusion.samples;
      occlusion.radius.value = CONTACT;
      occlusion.useTemporalFiltering = screenSpace.temporalAntialiasing;
      ambient = pow(this.settle(occlusion.getTextureNode() as unknown as TextureNode, depth, surface), CLOSING).mul(1 - GAP_LIGHT).add(GAP_LIGHT) as unknown as F;
    }
    if (screenSpace.contactShadows) direct = contactShadow(depth, camera, sun, { ...screenSpace.contactShadows, gathered: screenSpace.temporalAntialiasing });
    // Packed into one texture: floors already sit at the 16 samplers a stage may use.
    const shade = this.own(scope, rtt(vec4(ambient, direct, 0, 1), null, null, { depthBuffer: false, type: UnsignedByteType })) as unknown as TextureNode;
    if (ambientOcclusion) shading.ao = read(shade, camera).r;
    if (screenSpace.contactShadows) { shading.shadow = read(shade, camera).g; shading.shadowLight = sun; }
    if (screenSpace.reflections) {
      const history = this.own(scope, reprojectedBeauty(beauty, before));
      const seenTruly = (): boolean => trueLight.value > 0, traced = this.resting(this.own(scope, ssr(history as unknown as V4, depth, surface as unknown as V3, { stochastic: true, roughnessNode: surface.w as unknown as F, metalnessNode: metalOf(motion.w as unknown as F), camera })), seenTruly);
      traced.resolutionScale = screenSpace.reflections.resolutionScale;
      traced.maxDistance.value = screenSpace.reflections.maxDistance;
      traced.thickness.value = screenSpace.reflections.thickness;
      // One ray per pixel sparkles. It is gathered over frames, following what is mirrored, and over neighbours whose surface is alike.
      const distances = traced.getHitDistanceNode() as unknown as TextureNode, finish = (at: V2): V2 => vec2(metalOf((motion.sample(at) as unknown as V4).w as unknown as F), (surface.sample(at) as unknown as V4).w) as unknown as V2;
      freeCopies(surface.value, this.context.renderer);
      const gathered = this.resting(this.own(scope, temporalReproject(traced.getTextureNode() as unknown as V4, depth, surface, motion, camera, { mode: 'specular', hitDistance: distances, normalDecode: (value) => value.xyz as unknown as V3 })), seenTruly);
      const settled = this.resting(this.own(scope, recurrentDenoise((gathered as unknown as { getTextureNode(): TextureNode }).getTextureNode() as unknown as V4, camera, {
        depth: depth as unknown as V4, normal: surface as unknown as V4, metalRoughness: Object.assign(finish(uv() as unknown as V2), { sample: finish }), raw: traced as unknown as V4, hitDistance: distances, mode: 'specular',
      })), seenTruly);
      gathered.setHistoryTexture(settled);
      // Nor does three.js let go of the depth of the frame before.
      const { _textures: textures } = this.context.renderer as unknown as { _textures: { _destroyTexture(texture: Texture): void } };
      scope.defer(() => textures._destroyTexture(before.getPreviousTexture('depth')));
      // Only gloss, and only where most rays found something: brushed steel smears its surroundings until the room's probe says it as well, without the clouds that scattered hits leave.
      const here = vec2(metalOf(read(motion, camera).w as unknown as F), read(surface, camera).w).toVar(), found = read(settled.getTextureNode(), camera).toVar() as unknown as V4;
      shading.indirectSpecular = found.mul(smoothstep(0.3, 0.2, here.y)).mul(smoothstep(0.35, 0.85, found.w)).mul(trueLight);
    }
    beauty.contextNode = context(shading) as unknown as typeof beauty.contextNode;

    let color = beauty.getTextureNode('output') as unknown as V4;
    if (screenSpace.volumetricFog) {
      color = this.cloudFog(scope, color, depth, screenSpace.volumetricFog, isOutdoors(motion.w as unknown as F));
      fog.amount.value = 0;
    }
    if (screenSpace.godrays) {
      const { shafts } = this, rays = this.resting(this.own(scope, godrays(depth, camera, sun)), () => shafts.value > 0);
      rays.raymarchSteps.value = screenSpace.godrays.steps;
      rays.density.value = 0.35;
      rays.maxDensity.value = 0.32;
      const clear = color, soft = this.upsample(rays.getTextureNode() as unknown as TextureNode, depth);
      color = Fn(() => {
        const seen = vec4(clear.rgb, 1).toVar();
        If(shafts.greaterThan(0), () => { seen.rgb.assign(mix(seen.rgb, fog.sunColor.rgb.mul(1.5).mul(windowLight), soft.r.mul(0.28).mul(shafts))); });
        return seen;
      })() as unknown as V4;
    }
    // What floats in the air noted down where it is, see `airy`.
    const composed = this.own(scope, convertToTexture(vec4(color.rgb, beauty.getTextureNode('output').a)));
    let picture = composed as unknown as V4;
    if (screenSpace.temporalAntialiasing) picture = (this.own(scope, steadyPicture(composed as unknown as TextureNode, depth, motion, camera)) as unknown as { getTextureNode(): TextureNode }).getTextureNode() as unknown as V4;
    const gathered = picture as unknown as TextureNode;
    if (screenSpace.depthOfField) {
      const { aperture, focusDistance } = this, sharp = picture as unknown as TextureNode, away = (before.getViewZNode() as unknown as F).negate();
      // How soft something is, below 0 before the plane in focus and above it behind: 1 is as soft as it gets. A lens goes by the difference of the reciprocal distances.
      const wide = focusDistance.reciprocal().sub(away.max(0.05).reciprocal()).mul(LENS_SPEED), soft = mix(wide, away.sub(focusDistance).div(focusDistance.mul(0.55).add(0.4)), this.model) as unknown as F;
      const blurred = this.resting(this.own(scope, dof(sharp, soft.negate(), float(0), float(1), aperture.mul(screenSpace.depthOfField.bokeh) as unknown as F)), () => aperture.value > 0);
      picture = mix(sharp as unknown as V4, blurred as unknown as V4, smoothstep(0, 0.06, aperture)) as unknown as V4;
    }
    // What the gathered picture holds in its fourth number is no opacity.
    const seen = this.photographed(scope, picture, gathered);
    if (!glow) return vec4(seen.rgb, 1) as unknown as V4;
    const halo = this.own(scope, bloom(this.glare(picture, beauty.getTextureNode('emissive') as unknown as V4), glow.strength, glow.radius, glow.threshold)), glareTexture = (halo as unknown as { getTextureNode(): TextureNode }).getTextureNode();
    let light = vec3(halo.rgb) as unknown as V3;
    if (screenSpace.lensflare) {
      const ghosts = this.own(scope, lensflare(glareTexture, { threshold: float(0.35), ghostSamples: float(4), ghostSpacing: float(0.26), ghostAttenuationFactor: float(18), downSampleRatio: 4 }));
      const spread = this.own(scope, convertToTexture(ghosts));
      light = light.add(spread.rgb.mul(vec3(0.5, 0.75, 1)).mul(screenSpace.lensflare.strength)).add((lensDirt(glareTexture as unknown as V4, this.dirt(scope), float(screenSpace.lensflare.dirt)) as unknown as V4).rgb) as unknown as V3;
    }
    return vec4(seen.rgb.add(light.div(exposure)), 1) as unknown as V4;
  }

  /** `picture` as a camera takes it. Only what is never seen with two eyes comes this way. */
  private photographed(scope: ResourceScope, picture: V4, sharp: TextureNode): V4 { return throughLens(picture, sharp, texture(this.own(scope, grainTexture())) as unknown as TextureNode); }

  private dirt(scope: ResourceScope): TextureNode { return texture(this.own(scope, createDirtTexture())) as unknown as TextureNode; }

  /** Drifting sea mist: optical depth marched through noise at low resolution, then laid over the picture. */
  private cloudFog(scope: ResourceScope, color: V4, depth: TextureNode, settings: { resolutionScale: number; steps: number }, outdoors: F): V4 {
    const { camera, fog } = this.context, REACH = 420, frame = time.mul(60).floor().mod(32);
    const marched = Fn(() => {
      const raw = depth.sample(uv()).r.toVar(), seen = (getViewPosition(uv(), raw as unknown as F, uniform(camera.projectionMatrixInverse)) as unknown as V3).toVar();
      const matrix = uniform(camera.matrixWorld), eye = matrix.mul(vec4(0, 0, 0, 1)).xyz.toVar(), ray = matrix.mul(vec4(seen, 1)).xyz.sub(eye).toVar(), length = ray.length().toVar(), dir = ray.div(length).toVar();
      const reach = length.min(REACH).toVar(), jitter = interleavedGradientNoise(screenCoordinate.xy.add(frame.mul(5.588))).toVar(), sum = float(0).toVar(), previous = float(0).toVar();
      const falloff = fog.falloff, base = fog.baseHeight, thickness = (y: F): F => exp(y.sub(base).mul(falloff).negate().clamp(-10, 10)) as unknown as F;
      Loop(settings.steps, ({ i }: { i: Node<'int'> }) => {
        // Steps lengthen with distance, where the eye needs less.
        const t = float(i).add(jitter).div(settings.steps), at = t.mul(t).mul(reach).toVar(), p = eye.add(dir.mul(at)).toVar();
        const cloud = mx_noise_float(p.mul(vec3(0.021, 0.055, 0.021)).add(vec3(time.mul(0.02), 0, time.mul(0.012)))).add(mx_noise_float(p.mul(0.075).add(vec3(0, time.mul(0.03), 7))).mul(0.45));
        sum.addAssign(thickness(p.y as unknown as F).mul(exp(at.div(-MIST))).mul(cloud.mul(1.5).add(1).max(0)).mul(at.sub(previous)));
        previous.assign(at);
      });
      // Past the marched stretch the mist is even, so its closed form is exact.
      const rise = dir.y.mul(falloff).add(1 / MIST).toVar(), rest = length.sub(reach).max(0).toVar(), x = rise.mul(rest).toVar();
      const slope = x.abs().greaterThan(1e-4).select(float(1).sub(exp(x.negate().clamp(-40, 40))).div(x), float(1));
      sum.addAssign(thickness(eye.y.add(dir.y.mul(reach)) as unknown as F).mul(exp(reach.div(-MIST))).mul(slope).mul(rest));
      const haze = float(1).sub(exp(sum.mul(fog.density).mul(fog.mist).negate())), toSun = pow(max(dir.dot(fog.sunDirection), 0), 8);
      // The dome already contains its own haze.
      return vec4(mix(fog.color.rgb, fog.sunColor.rgb, toSun).mul(windowLight), haze.clamp(0, 1).mul(isBackgroundDepth(raw).select(float(0), float(1))));
    })();
    const low = this.own(scope, rtt(marched as unknown as V4, null, null, { depthBuffer: false }));
    low.setResolutionScale(settings.resolutionScale);
    const mist = this.upsample(low as unknown as TextureNode, depth);
    return vec4(mix(color.rgb, mist.rgb, mist.a.mul(outdoors.oneMinus().mul(fog.indoors).oneMinus())), 1) as unknown as V4;
  }

  /** Evens out occlusion, for which a pixel looks in a few directions only, with that of its neighbors in the same plane. */
  private settle(traced: TextureNode, depth: TextureNode, surface: TextureNode): F {
    const unproject = uniform(this.context.camera.projectionMatrixInverse), placeAt = (at: V2): V3 => getViewPosition(at, depth.sample(at).r, unproject) as unknown as V3;
    return Fn(() => {
      const here = uv().toVar() as unknown as V2, size = vec2((depth as unknown as { size(level: number): V2 }).size(0)), place = placeAt(here).toVar(), plane = (surface.sample(here) as unknown as V4).xyz.normalize().toVar(), sum = traced.sample(here).r.toVar(), total = float(1).toVar();
      for (const at of AROUND) {
        const next = here.add(vec2(...at).div(size)).toVar() as unknown as V2, alike = step(0.9, (surface.sample(next) as unknown as V4).xyz.normalize().dot(plane));
        const share = step(placeAt(next).sub(place).dot(plane).abs(), place.z.abs().mul(0.003)).mul(alike).mul(4).toVar();
        sum.addAssign(traced.sample(next).r.mul(share));
        total.addAssign(share);
      }
      return sum.div(total);
    })() as unknown as F;
  }

  /** Joint bilateral upsampling: each low-resolution neighbour counts by how close its depth is to this pixel's. */
  private upsample(low: TextureNode, depth: TextureNode): V4 {
    const { camera } = this.context;
    return Fn(() => {
      const near = uniform(camera.near), far = uniform(camera.far), here = uv().toVar(), size = vec2((low as unknown as { size(level: number): V2 }).size(0)).toVar();
      const z = (d: F): F => depthToViewZ(d, near, far, camera as Camera) as unknown as F;
      const mine = z(depth.sample(here).r as unknown as F).toVar(), grid = here.mul(size).sub(0.5).toVar(), corner = grid.floor().toVar(), part = grid.fract().toVar(), sum = vec4(0).toVar(), total = float(0).toVar();
      for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
        const at = corner.add(vec2(x + 0.5, y + 0.5)).div(size).toVar(), theirs = z(depth.sample(at).r as unknown as F);
        const bilinear = (x ? part.x : part.x.oneMinus()).mul(y ? part.y : part.y.oneMinus()), alike = exp(theirs.sub(mine).abs().div(mine.abs().mul(0.04).add(0.02)).negate());
        const w = bilinear.mul(alike).add(1e-5).toVar();
        sum.addAssign(low.sample(at).mul(w));
        total.addAssign(w);
      }
      return sum.div(total);
    })() as unknown as V4;
  }
}
