import { Color, DoubleSide, MeshPhysicalNodeMaterial, MeshStandardNodeMaterial, type Material, type Node, type WebGPURenderer } from 'three/webgpu';
import { Fn, attribute, cameraViewMatrix, float, int, materialReference, mix, normalView, positionViewDirection, positionWorld, sin, uniform, vec2, vec3, vec4 } from 'three/tsl';
import type { Disposable } from '../../core/ResourceScope';
import { windowFilm } from '../toneMapping';
import { finishIndex, type Finish } from './finishes';
import { FinishAtlas } from './FinishAtlas';
import { finishSurface, type FinishInputs, type FinishNodes, type V4 } from './finishSurface';
import { patternOf, type F, type V2, type V3 } from './patterns';

export interface MaterialQuality { /** Texels across the finishes with fine structure; the rest use half. */ textureSize: number; parallaxSteps: number; parallaxFadeEnd: number; anisotropy: number; wear?: 1 | 2 }

export interface SurfaceOptions {
  /** Reads each vertex's color from the `paint` attribute (see packTint in MeshBuilder). */
  painted?: boolean;
  roughnessScale?: number;
  /** Reflections and ambient light of the room the surface is in; null uses the scene environment. */
  envNode?: V3 | null;
  /** Baked contact shading. */
  aoNode?: F | null;
}

export interface GlassOptions {
  /** Reads each vertex's own tint. */
  painted?: boolean;
  /** 1 on drinking glasses and vases, 0 on panes. */
  curved?: F | null;
  /** Etched on one face: milky, and only shapes show through. A number says how milky at each place. */
  frosted?: boolean | F;
  /** 1 where a pane is lit by the open air. Seen from a room it then mirrors only as much of that as a room would send. */
  outdoors?: F | null;
  envNode?: V3 | null;
}
/** The four faces of a double pane together mirror a tenth of the light, as a single face of this index would. */
const PANE_INDEX = 1.925;
/** Share of what lies behind it that a glass keeps back at its very outline. */
const RIM = 0.62;

/**
 * Builds the TSL PBR materials. Every finish is baked once into a texture array (see FinishAtlas), so any number of finishes can share
 * one material. The library outlives a home: `use` swaps finishes in and out when another one is shown. A material belongs to
 * whoever asked for it; the library disposes only what is left when it goes itself.
 */
export class MaterialLibrary implements Disposable {
  private readonly atlas: FinishAtlas;
  private readonly materials = new Set<Material>();
  /** The graph of single-finish materials, shared so that they share pipelines too. */
  private readonly single = new Map<boolean, FinishNodes>();

  constructor(renderer: WebGPURenderer, private readonly quality: MaterialQuality) {
    this.atlas = new FinishAtlas(renderer, quality.textureSize, quality.anisotropy);
  }

  /** Bakes the finishes a home needs and lets go of the others. Await it before the home is shown. */
  async use(finishes: Iterable<Finish>): Promise<void> { this.atlas.use(finishes); }

  /** Texture memory in bytes. */
  get bytes(): number { return this.atlas.bytes; }

  /** The surface of whatever finish each vertex names, to build materials from. Its finishes must be in `use`. */
  finishSurface(inputs: FinishInputs): FinishNodes { return finishSurface(this.atlas, this.quality, inputs); }

  /** A lit material of a single finish. */
  surface(name: Finish, options: SurfaceOptions = {}): MeshStandardNodeMaterial {
    const painted = options.painted ?? false;
    let nodes = this.single.get(painted);
    if (!nodes) {
      nodes = this.finishSurface({ finish: int(materialReference('userData.finish', 'float') as unknown as F), ...(painted ? { paint: attribute<'vec4'>('paint', 'vec4') as unknown as V4 } : {}) });
      this.single.set(painted, nodes);
    }
    const material = this.track(new MeshStandardNodeMaterial());
    this.atlas.hold(name);
    material.addEventListener('dispose', () => { this.atlas.release(name); });
    material.name = name;
    material.userData.finish = finishIndex(name);
    material.colorNode = nodes.color;
    material.normalNode = nodes.normal;
    material.roughnessNode = options.roughnessScale ? nodes.roughness.mul(uniform(options.roughnessScale)) : nodes.roughness;
    material.metalnessNode = nodes.metalness;
    material.aoNode = options.aoNode ?? null;
    material.envNode = options.envNode ?? null;
    return material;
  }

  /** A finish's color alone, at any coordinate in metres. */
  albedo(name: Finish, at: V2): V3 {
    const { size, layer } = this.atlas.hold(name);
    return this.atlas.classes[size].color.sample(at.div(vec2(...patternOf(name).size))).depth(int(layer)).rgb as unknown as V3;
  }

  /**
   * Architectural glass. What a pane mirrors lies over what shows through it, however clear it is, so by day a window holds the sky and
   * at night the lit room. It is alpha blended; true transmission needs a copy of the frame per eye, which tile-based GPUs cannot afford.
   */
  glass({ painted = false, frosted = false, curved = null, outdoors = null, envNode = null }: GlassOptions = {}): MeshPhysicalNodeMaterial {
    const material = this.track(new MeshPhysicalNodeMaterial({ transparent: true, depthWrite: false, side: DoubleSide, forceSinglePass: true, premultipliedAlpha: true, roughness: frosted ? 0.55 : 0.02, metalness: 0, ior: PANE_INDEX }));
    material.name = 'glass';
    // The color below already carries its share, and the mirrored light keeps all of its own.
    material.setupPremultipliedAlpha = (_builder, output) => output;
    const base = ((PANE_INDEX - 1) / (PANE_INDEX + 1)) ** 2, stored = attribute<'vec4'>('paint', 'vec4');
    const body = (painted ? stored.rgb.mul(stored.rgb).mul(4) : uniform(new Color('#0d1c18'))) as unknown as V3;
    // A film that lies on a pane in places mirrors nothing where it is not.
    const lies = typeof frosted === 'object' ? frosted : float(1), mirrored = normalView.dot(positionViewDirection).abs().clamp(0, 1).oneMinus().pow(5).mul(1 - base).add(base).mul(lies);
    // Clear glass only takes light away, the more the darker it is; an etched face scatters some of its own.
    const left = (typeof frosted === 'object' ? frosted.mul(0.8) : frosted ? float(0.8) : body.dot(vec3(0.2126, 0.7152, 0.0722)).oneMinus().clamp(0, 1).mul(0.1)) as unknown as F;
    // Seen from the side a glass is as thick as it is round, and bends what is behind it aside: it draws itself with dark edges. Panes have none, see `hangPanes`.
    const rim = (curved ? curved.mul(normalView.dot(positionViewDirection).abs().clamp(0, 1).oneMinus().pow(3)).mul(RIM) : float(0)) as unknown as F, held = left.add(left.oneMinus().mul(rim)) as unknown as F;
    material.colorNode = frosted ? mix(body, vec3(0.74, 0.78, 0.76), 0.6).mul(held) : vec3(0);
    material.opacityNode = mirrored.oneMinus().mul(held.oneMinus()).oneMinus();
    // The film falls with the root of the light in the viewer's room, so its square is about that light. It is 1 while the viewer is outside.
    if (outdoors) material.specularIntensityNode = typeof frosted === 'object' ? mix(float(1), windowFilm.mul(windowFilm), outdoors).mul(frosted) : mix(float(1), windowFilm.mul(windowFilm), outdoors);
    // No sheet is quite flat: the seal around it draws it in.
    material.normalNode = Fn(() => {
      const at = positionWorld, bow = sin(vec3(at.y.mul(2.7).add(at.x.mul(1.1)), at.x.add(at.z).mul(2.3), at.y.mul(3.1).sub(at.z.mul(1.4)))).mul(0.006);
      return normalView.add(cameraViewMatrix.mul(vec4(bow, 0)).xyz).normalize();
    })();
    material.envNode = envNode;
    return material;
  }

  /** A lamp or lens that glows; `level` is in scene luminance units and may be animated. */
  emitter(color: Color, level: Node<'float'>): MeshStandardNodeMaterial {
    const material = this.track(new MeshStandardNodeMaterial({ color: 0x222222, roughness: 0.6 }));
    material.name = 'emitter';
    material.emissiveNode = uniform(color).mul(level);
    return material;
  }

  dispose(): void {
    for (const material of [...this.materials]) material.dispose();
    this.single.clear();
    this.atlas.dispose();
  }

  private track<T extends Material>(material: T): T {
    this.materials.add(material);
    material.addEventListener('dispose', () => { this.materials.delete(material); });
    return material;
  }
}
