import { AdditiveBlending, Color, DataArrayTexture, DataTexture, DataUtils, DoubleSide, HalfFloatType, InterpolationSamplingMode, InterpolationSamplingType, LinearFilter, MeshBasicNodeMaterial, MeshStandardNodeMaterial, RGBAFormat, RGFormat, UnsignedByteType, Vector2, type LightsNode, type Material, type Node, type NodeMaterial, type Scene, type Texture, type TextureNode, type WebGPURenderer } from 'three/webgpu';
import { Fn, attribute, context, float, lights, luminance, min, mix, mx_noise_float, normalView, normalWorldGeometry, pow, smoothstep, texture, time, toneMappingExposure, uniform, uv, varying, vec3, vec4 } from 'three/tsl';
import type { TierFeatures } from '../core/features';
import type { LightField, LightState } from '../light/LightField';
import { nits } from '../core/photometry';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { MaterialLibrary } from '../rendering/materials/ArchitecturalMaterials';
import type { FinishNodes, V4 } from '../rendering/materials/finishSurface';
import type { F, V2, V3 } from '../rendering/materials/patterns';
import { ProbeManager } from '../rendering/pipeline/ProbeManager';
import { paneNormal } from '../rendering/tsl/panes';
import { PlanarReflection } from '../rendering/tsl/planarReflection';
import { windowFilm } from '../rendering/toneMapping';
import { causticLight, focusedSun, shimmerLight, type CausticOptions } from '../rendering/tsl/waterNode';
import { LeafMaterial } from './foliage/plantMaterial';
import { Cutaway } from '../rendering/tsl/cutaway';
import { lamplightMaterial } from '../rendering/tsl/lamplightNode';
import { windowMaterial } from '../rendering/tsl/windowNode';
import { ZoneLighting, type ZoneLightOptions } from '../rendering/tsl/zoneLighting';
import { GroundLight } from './GroundLight';
import { kelvinToLinear } from './atmosphere';
import type { BatchKind, Finish } from './geometry/MeshBuilder';
import { createPrintAtlas, metresOnSurface, printColor, type PrintAtlas } from './prints';
import type { PlacedPrint } from './prints/places';
import type { SkyAndLightingSystem } from './SkyAndLightingSystem';
import { FINISH_BITS } from './walls';

export const warmColor = (kelvin: number): Color => new Color(...kelvinToLinear(kelvin));
const WARM = 2700;
/** Share of the sun's rays that two sheets of glass let into a room. */
const GLAZED = 0.76;
/** Prints are seen from across a room, seldom from close by. */
const PRINT_SIZE = 1024;
/** Firelight that stands for a surface without light on file: it takes that of the open sky. */
export const NOT_COMPUTED = -1;
/** Mixes the light of a moment. The first chart belongs to everything that stands in the open, for which none is on file; every mix wipes its mark away. */
export function mixLight(light: Pick<LightField, 'width' | 'map' | 'mix'>, slots: ArrayLike<number>, now: LightState): void {
  light.mix(now);
  const open = DataUtils.toHalfFloat(NOT_COMPUTED);
  for (let row = slots[1]!, end = row + slots[3]!; row < end; row++) for (let i = 0; i < slots[2]!; i++) light.map[(row * light.width + slots[0]! + i) * 4 + 3] = open;
}

/** Kinds whose surfaces enclose something: cut open, they show a solid face. */
const HOLLOW: ReadonlySet<BatchKind> = new Set(['surface', 'floor', 'print', 'mirror', 'cove', 'screen']);
/** Those that give light themselves. */
const SHINES: ReadonlySet<BatchKind> = new Set(['lens', 'cove', 'led', 'flame', 'shade']);
/** Metres that curtains go down farther than the wall they hang on, so that no fringe of them is left standing. */
const HEM = 0.35;
interface Lights { shade: LightsNode; solid: LightsNode; floor: LightsNode; glass: LightsNode; mirror: LightsNode }

/** The pool whose light plays on its own shell and on soffits nearby. */
export interface PoolLight { surface: number; center: readonly [number, number]; reach: number }

/**
 * Every material a home is drawn with, one per kind of surface. None belongs to a room, a finish or a home: the vertices say which zone lights them and what they
 * are made of, and a new home only swaps the textures behind the materials. So each is compiled once, and the next home appears at once.
 */
export class HomeMaterials implements Disposable {
  readonly library: MaterialLibrary;
  readonly zones: ZoneLighting;
  readonly probes: ProbeManager;
  /** The one true mirror image in a picture: of a looking glass, a polished floor or water. */
  readonly mirror: PlanarReflection | null;
  /** The sun alone, for the land and the plants. */
  readonly sunlight: LightsNode;
  /** What else reaches the land around the home. */
  readonly groundLight: GroundLight;
  readonly sunLux = uniform(0);
  private readonly scope = new ResourceScope();
  private readonly made = new Map<string, Material>();
  private readonly blank: DataTexture;
  private readonly dark: DataTexture;
  private readonly straight: DataTexture;
  /** Red: how open the surroundings are. Green: the share of the room's lamplight that arrives. */
  private readonly occlusion: TextureNode;
  /** Light computed beforehand, for surfaces with a place in the home's atlas; small parts carry theirs in the vertices. */
  private readonly light: { map: TextureNode; bent: TextureNode } | null;
  private readonly finish: FinishNodes;
  /** The relief of what a picture is printed on, in the colors of the picture. */
  private readonly printed: FinishNodes;
  private readonly unpainted: DataArrayTexture;
  private readonly pictures: TextureNode;
  private prints: PrintAtlas | null = null;
  private readonly lights: Lights;
  /** The same for the opened home, whose storeys are lit where they belong. */
  private opened: Lights | null = null;
  private readonly options: ZoneLightOptions;
  /** What the opened home leaves out. */
  readonly cutaway = new Cutaway();
  private readonly surface = uniform(0);
  private readonly center = uniform(new Vector2());
  private readonly reach = uniform(1);
  private readonly caustics: CausticOptions;

  /** `baked`: homes come with a LightField, and no lamp or soft light is worked out while drawing. */
  constructor(private readonly renderer: WebGPURenderer, scene: Scene, private readonly features: TierFeatures, lighting: SkyAndLightingSystem, baked: boolean) {
    this.library = this.scope.own(new MaterialLibrary(renderer, { textureSize: features.materialSize, parallaxSteps: features.parallaxSteps, parallaxFadeEnd: features.parallaxFadeEnd, anisotropy: Math.min(8, renderer.getMaxAnisotropy()) }));
    this.probes = this.scope.own(new ProbeManager(renderer, features.roomProbeSize, lighting, { setProbe: (...args) => { this.zones.setProbe(...args); } }));
    this.zones = this.scope.own(new ZoneLighting(this.probes.maps, lighting.sun, lighting.lampLevel as unknown as F, features.diffuseCones));
    this.mirror = features.planarReflection ? this.scope.own(new PlanarReflection(features.planarReflection.resolutionScale, { temporal: features.screenSpace?.temporalAntialiasing ?? false })) : null;
    this.mirror?.add(scene);
    this.sunlight = lights([lighting.sun]) as unknown as LightsNode;
    this.groundLight = this.scope.own(new GroundLight());
    this.blank = this.scope.own(occlusionTexture(new Uint8Array([255, 255]), 1, 1));
    this.occlusion = texture(this.blank, uv(1)) as unknown as TextureNode;
    this.dark = this.scope.own(lightTexture(new Uint16Array(4), 1, 1));
    this.straight = this.scope.own(directionTexture(new Uint8Array([128, 255, 128, 0]), 1, 1));
    // Read inside the covered part of a pixel: past the edge of a surface lies the light of another one.
    const inside = <T extends Node>(value: T): T => (varying(value as never) as unknown as { setInterpolation(type: string, mode: string): T }).setInterpolation(InterpolationSamplingType.PERSPECTIVE, InterpolationSamplingMode.CENTROID), place = inside(uv(1)) as unknown as V2;
    this.light = baked ? { map: texture(this.dark, place) as unknown as TextureNode, bent: texture(this.straight, place) as unknown as TextureNode } : null;
    this.options = this.light ? { baked: { light: (this.light.map as unknown as V4).add(inside(attribute<'vec4'>('light', 'vec4'))).max(vec4(0, 0, 0, NOT_COMPUTED)) as unknown as V4, bent: this.light.bent as unknown as V4, fire: uniform(warmColor(1900)) as unknown as V3 } } : { reached: (this.occlusion as unknown as { g: F }).g };
    this.lights = this.lightsFor(null);
    const finish = attribute<'vec4'>('normal', 'vec4').w.mul(32767).round().toInt().bitAnd((1 << FINISH_BITS) - 1);
    this.finish = this.library.finishSurface({ finish, paint: attribute<'vec4'>('paint', 'vec4') as unknown as V4 });
    this.unpainted = this.scope.own(new DataArrayTexture(new Uint8Array(8).fill(255), 1, 1, 2));
    this.unpainted.needsUpdate = true;
    this.pictures = texture(this.unpainted) as unknown as TextureNode;
    // The place in the picture takes the coordinate the weave would use, so that follows from the world; its paint is white.
    const relief = this.library.finishSurface({ finish, uv: metresOnSurface(), paint: vec4(0.5, 0.5, 0.5, 64 / 255) as unknown as V4 });
    this.printed = { ...relief, color: relief.color.mul(printColor(this.pictures)) as unknown as V3 };
    this.caustics = { sky: lighting.sky, sunLux: this.sunLux as unknown as F, lamps: lighting.lampLevel as unknown as F, surface: this.surface as unknown as F };
  }

  /** Points the shared materials at a home's own textures and bakes the finishes it needs. */
  load({ occlusion, light = null, finishes = [], prints = [], pool }: { occlusion: Texture | null; light?: { map: Texture; bent: Texture } | null; finishes?: Iterable<Finish>; prints?: readonly PlacedPrint[]; pool?: PoolLight | undefined }): void {
    this.prints?.dispose();
    this.prints = prints.length > 0 ? createPrintAtlas(prints, { size: Math.min(PRINT_SIZE, this.features.materialSize), renderer: this.renderer }) : null;
    this.pictures.value = this.prints?.texture ?? this.unpainted;
    void this.library.use(finishes);
    this.occlusion.value = occlusion ?? this.blank;
    if (this.light) { this.light.map.value = light?.map ?? this.dark; this.light.bent.value = light?.bent ?? this.straight; }
    this.surface.value = pool?.surface ?? 0;
    this.center.value.set(...(pool?.center ?? [0, 0]));
    this.reach.value = pool?.reach ?? 1;
  }

  /** Resolves when the home's pictures are painted; until then each shows its ground color. */
  get painted(): Promise<void> { return this.prints?.ready ?? Promise.resolve(); }

  /** `shimmer`: the surface may catch light thrown up from the pool. */
  get(kind: BatchKind, shimmer = false, open = false): Material {
    const key = kind + (shimmer ? '/shimmer' : '') + (open ? '/open' : '');
    let material = this.made.get(key);
    if (!material) {
      this.made.set(key, material = this.scope.own(this.build(kind, shimmer, open ? this.opened ??= this.lightsFor(this.cutaway.place) : this.lights)));
      material.name = key;
      // Panes and flames are seen from inside, whichever zone they belong to.
      material.userData.outdoors = kind === 'glass' || kind === 'frosted' || kind === 'flame' || kind === 'lens' ? float(0) : this.zones.outdoors;
      if (open) {
        this.cutaway.open(material as NodeMaterial, { samples: this.features.screenSpace ? 1 : 4, solid: HOLLOW.has(kind), sinking: kind === 'thin' ? HEM : 0 });
        // Panes mirror the sky as brightly as they are.
        if (kind !== 'glass' && kind !== 'frosted') material.userData.raised = this.cutaway.raised(this.zones.own, this.zones.metered, SHINES.has(kind));
      } else if (!material.transparent) (material as NodeMaterial).maskShadowNode = this.cutaway.standing as unknown as NodeMaterial['maskShadowNode'];
    }
    return material;
  }

  dispose(): void {
    this.prints?.dispose();
    this.made.clear();
    this.scope.dispose();
  }

  private lightsFor(place: V3 | null): Lights {
    const { zones, options, mirror, features } = this, film = place ? null : mix(windowFilm, 1, zones.outdoors) as unknown as F, own = { ...options, place, film, sunshine: film ? film.mul(mix(GLAZED, 1, zones.outdoors)) as unknown as F : this.cutaway.sunshine(zones.metered) }, solid = zones.lights(own);
    return { solid, shade: zones.lights({ ...own, even: true }), floor: mirror && features.screenSpace?.floorReflection ? zones.lights({ ...own, mirror }) : solid, glass: zones.lights({ pane: true, place, film }), mirror: zones.lights({ ...own, glass: true, mirror: place ? null : mirror && { over: (room) => mirror.glass(room) } }) };
  }

  private build(kind: BatchKind, shimmer: boolean, lights: Lights): Material {
    const lampLevel = this.zones.lamps, warm = uniform(warmColor(WARM));
    const lit = (light = lights.solid, material = new MeshStandardNodeMaterial(), { color, normal, roughness, metalness } = this.finish): MeshStandardNodeMaterial => {
      material.colorNode = this.weathered(color);
      material.normalNode = normal;
      material.roughnessNode = roughness;
      material.metalnessNode = metalness;
      // Light computed beforehand is already dimmer where the surroundings close in.
      if (!this.light) material.aoNode = (this.occlusion as unknown as { r: F }).r;
      material.lightsNode = light;
      return ownAmbience(material);
    };
    /** Lamps glow in their own paint, warmed to 2700 K, and no brighter in the picture than leaves their cloth and glass to be seen. A little less where they turn away, which makes them round. */
    const glowing = (level: number): MeshStandardNodeMaterial => {
      const material = lit(), cloth = material.colorNode as unknown as V3;
      material.emissiveNode = cloth.mul(warm).mul(lampLevel.mul(upTo(level, float(SHADE.most).div(luminance(cloth).max(0.2)) as unknown as F))).mul(mix(SHADE.rim, 1, (normalView as unknown as V3).z.abs()));
      return material;
    };
    switch (kind) {
      case 'glass': case 'frosted': {
        const material = this.library.glass({ painted: true, frosted: kind === 'frosted', outdoors: this.zones.outdoors });
        if (kind === 'glass') material.normalNode = paneNormal();
        material.lightsNode = lights.glass;
        return ownAmbience(material);
      }
      case 'mirror': {
        const material = lit(lights.mirror);
        material.colorNode = vec3(0.92, 0.93, 0.92);
        material.metalnessNode = float(1);
        material.roughnessNode = float(0.02);
        material.normalNode = material.aoNode = null;
        // What rays along the screen find of the room lies beside the picture for the most part, and no corner darkens a mirror.
        material.contextNode = context({ indirectSpecular: null, ao: null }) as unknown as typeof material.contextNode;
        return material;
      }
      case 'lens': return this.library.emitter(warmColor(WARM), lampLevel.mul(nits(26_000)).add(nits(40)) as unknown as Node<'float'>);
      case 'shade': { const material = glowing(600); material.lightsNode = lights.shade; return material; }
      case 'cove': {
        const material = lit();
        // Bright beside the hidden strip, falling off across the recess.
        material.emissiveNode = warm.mul(pow(uv().y.clamp(0, 1), 2.2).mul(0.94).add(0.06)).mul(lampLevel).mul(nits(1500));
        return material;
      }
      case 'screen': {
        const material = lit(), picture = material.colorNode as unknown as V3;
        // Dark by itself under a matte coat, which lets no lamp or window show in it. It dims itself with the light around it, as screens do.
        material.colorNode = picture.mul(0.05);
        material.roughnessNode = (material.roughnessNode as unknown as F).max(0.32);
        material.emissiveNode = picture.mul(upTo(400, 0.3));
        return material;
      }
      case 'led': {
        const material = lit();
        material.emissiveNode = (material.colorNode as unknown as V3).mul(nits(900));
        return material;
      }
      case 'flame': return this.flame();
      case 'pool': {
        const material = lit();
        material.emissiveNode = causticLight(material.colorNode as unknown as V3, this.caustics);
        material.receivedShadowNode = focusedSun(this.caustics);
        return material;
      }
      case 'thin': {
        const material = new LeafMaterial({ side: DoubleSide });
        lit(lights.solid, material);
        material.passed = (material.colorNode as unknown as V3).mul(this.finish.through) as unknown as V3;
        return material;
      }
      case 'window': { const material = windowMaterial(lampLevel); material.lightsNode = lights.solid; return ownAmbience(material); }
      case 'glow': return lamplightMaterial(lampLevel);
      case 'floor': return lit(lights.floor);
      case 'print': return lit(lights.solid, new MeshStandardNodeMaterial(), this.printed);
      case 'surface': {
        const material = lit();
        if (shimmer) material.emissiveNode = shimmerLight(material.colorNode as unknown as V3, this.center as unknown as V2, this.reach as unknown as F, this.caustics);
        return material;
      }
    }
  }

  /** Out of doors dust and rain lie on everything, most of all on what faces up, so that no roof is as black as its paint was. */
  private weathered(color: V3): V3 { return mix(color, vec3(0.34, 0.32, 0.29), smoothstep(0, 0.6, normalWorldGeometry.y).mul(0.13).add(0.02).mul(this.zones.outdoors)) as unknown as V3; }

  private flame(): MeshBasicNodeMaterial {
    const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false });
    material.name = 'flame';
    material.colorNode = Fn(() => {
      const at = uv().toVar(), rise = time.mul(1.25);
      const sway = mx_noise_float(vec3(at.x.mul(5), at.y.mul(2.2).sub(rise), time.mul(0.35))).mul(0.12).mul(at.y);
      const tongues = mx_noise_float(vec3(at.x.add(sway).mul(13), at.y.mul(2.6).sub(rise.mul(1.5)), time.mul(0.55))).mul(0.5).add(0.5);
      const reach = mx_noise_float(vec3(at.x.mul(6), time.mul(0.9), 3)).mul(0.24).add(0.55);
      const body = tongues.mul(1.25).sub(at.y.div(reach)).add(0.18).mul(smoothstep(0, 0.09, at.x)).mul(smoothstep(1, 0.91, at.x)).clamp(0, 1).toVar();
      const heat = pow(body, 1.4).toVar();
      // No brighter in the picture than a photographer would let it be, or its color would burn out.
      return mix(vec3(1, 0.13, 0.01), vec3(1, 0.5, 0.12), heat).mul(heat).mul(this.zones.fireLevel).mul(upTo(9000, 2.6));
    })();
    return material;
  }
}

/** How many times white a lit shade is shown at most, and how much of that is left at its rim. */
const SHADE = { most: 3.4, rim: 0.5 };
/** So many nits, or as many as show at `most` times white. */
export const upTo = (bright: number, most: number | F): F => min(nits(bright), float(most as number).div((toneMappingExposure as unknown as F).max(1e-9))) as unknown as F;

/** The zone lights bring the ambient light, so the scene's own environment must stay out. */
function ownAmbience<T extends Material>(material: T): T {
  (material as unknown as { setupEnvironment(): null }).setupEnvironment = () => null;
  return material;
}

export function occlusionTexture(data: Uint8Array<ArrayBuffer>, width: number, height: number): DataTexture {
  const map = new DataTexture(data, width, height, RGFormat, UnsignedByteType);
  map.name = 'occlusion';
  map.magFilter = map.minFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}

/** Half floats: lux as color, and the lux of fires. */
export function lightTexture(data: Uint16Array<ArrayBuffer>, width: number, height: number): DataTexture {
  const map = new DataTexture(data, width, height, RGBAFormat, HalfFloatType);
  map.name = 'light';
  map.magFilter = map.minFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}

/** Where the light of each texel mainly comes from. */
export function directionTexture(data: Uint8Array<ArrayBuffer>, width: number, height: number): DataTexture {
  const map = new DataTexture(data, width, height, RGBAFormat, UnsignedByteType);
  map.name = 'light.direction';
  map.magFilter = map.minFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}
