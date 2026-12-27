import {
  CubeCamera, CubeRenderTarget, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, NodeMaterial, QuadMesh, RenderTarget, Vector4, Color, type CubeTexture, type Node, type Object3D, type PerspectiveCamera, type Scene, type Texture, type TextureNode,
  type WebGPURenderer,
} from 'three/webgpu';
import { Fn, Loop, cos, cross, cubeTexture, dot, float, log2, max, normalize, sin, sqrt, uniform, uniformArray, uv, vec3, vec4 } from 'three/tsl';
import { LIGHT_SCALE } from '../../core/photometry';
import type { Disposable } from '../../core/ResourceScope';
import { luminance } from '../../scene/atmosphere';
import { CLOSED_LAYER, DETAIL_LAYER, FLOOR_LAYER } from '../layers';
import { roughnessOfMip, type ProbeMaps } from '../tsl/bpcemNode';
import { openShade, roomsHeld, withoutFilm } from '../toneMapping';
import { placed } from '../tsl/placed';
import { drawPlain, prepareMirrors } from '../tsl/planarReflection';
import { SMALLEST_MIP, octaDirection, octaUv } from '../tsl/octahedral';
import type { Aabb, Vec3 } from '../../scene/geometry/MeshBuilder';
import { CELLS, GOLDEN, RoomMeter } from './roomMeter';

type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type F = Node<'float'>;

/** The light a capture depends on: the filtered sky, the disc it must not contain, and the color of daylight indoors and out. */
export interface ProbeLight { readonly skyCube: CubeTexture; readonly sky: { sunLuminance: { value: Color } }; readonly ambience: { indoor: Color; outdoor: Color }; readonly fog: { indoors: { value: number }; brightest: { value: number } } }
export interface ProbeSpot { zone: number; indoor: boolean; capture: Vec3; /** The walls around it. */ box: Aabb }
export interface ProbeTable { setProbe(zone: number, layer: number, gain: readonly [number, number, number]): void }

/** What a camera in a zone would measure: the usual luminance around it in scene units, and the color of that light. */
export interface Reading { level: number; color: Vec3 }

interface Probe extends ProbeSpot { layer: number; meter: RoomMeter; /** Light at the time of the capture; null until then. */ taken: Color | null; /** What of it arrived on the walls, in scene units, or 0 where that is not known. */ arrived: number; /** Logarithms of the luminance in each direction, and the color of all of it. */ seen: { levels: Float32Array; color: Vec3; /** Light at the time of the capture that was measured: the answer comes later than the next capture may. */ taken: Color; arrived: number } | null }

const SAMPLES = 48, SKY_LAYER = 0;
/** The brightest thing a capture holds, in scene units: some five times what sunlit white sends out. A pane or a tap that mirrors the sun would light the whole zone from one pixel. */
const GLINT = 100;
/** What a room gets of the sky's light before its first capture. */
const UNSEEN = 0.12;
/** The share of its light that a room is taken to give back, with which white in it looks white by day and as dim as evenings are by lamplight. The most that is made up for is a white room with its windows. */
const GIVEN_BACK = { day: 0.44, night: 0.75 } as const, MOST_GIVEN = 0.85;
/** Stops by which the camera is set darker toward the bright side of a room, and brighter away from it. */
const TOWARD_LIGHT = 0.4, TOWARD_DARK = 1;
/** Samples around each direction of a reading, how far off it they reach, and the most layers it covers at once. */
const SPREAD = 32, REACH = 0.256, LAYERS_READ = 64;

/** Directions of a GGX lobe around +z with the normal and the view along it too, as [x, y, z, mip]: rarer directions read a blurrier mip, which removes the noise. */
export function ggxKernel(roughness: number, count: number, faceSize: number): Vector4[] {
  const a = Math.max(roughness * roughness, 1e-3), a2 = a * a, texel = 4 * Math.PI / (6 * faceSize * faceSize);
  return Array.from({ length: count }, (_, i) => {
    let bits = i, inverse = 0;
    for (let place = 0.5; bits > 0; bits >>= 1, place /= 2) if (bits & 1) inverse += place;
    const u = (i + 0.5) / count, turn = 2 * Math.PI * inverse, cos2 = (1 - u) / (1 + (a2 - 1) * u), cos = Math.sqrt(cos2), sin = Math.sqrt(1 - cos2);
    const density = a2 / (Math.PI * (cos2 * (a2 - 1) + 1) ** 2) / 4, solid = 1 / (count * density);
    return new Vector4(2 * cos * sin * Math.cos(turn), 2 * cos * sin * Math.sin(turn), Math.max(0, 2 * cos2 - 1), Math.max(0, 0.5 * Math.log2(solid / texel) + 0.5));
  });
}

/**
 * Captures a cubemap in every zone and filters it into one layer of an octahedral texture array; layer 0 is the open sky. All rooms share that one texture, so
 * materials need no copy per room. Rebakes are queued and run one room per call, because six scene renders for every room at once would drop many frames.
 */
export class ProbeManager implements Disposable {
  readonly maps: ProbeMaps;
  /** Hidden while capturing: moving or viewer-only things must not be frozen into a reflection. */
  readonly excluded = new Set<Object3D>();
  private readonly target: CubeRenderTarget;
  private readonly camera: CubeCamera;
  private readonly size: number;
  private readonly mips: number;
  private readonly kernel = uniformArray(Array.from({ length: SAMPLES }, () => new Vector4(0, 0, 1, 0)), 'vec4');
  private readonly weight = uniform(1);
  private readonly source: TextureNode;
  private readonly filter: QuadMesh;
  private readonly material = new NodeMaterial();
  private layers: RenderTarget;
  private probes: Probe[] = [];
  private queue: Probe[] = [];
  private skyStale = true;
  private readonly meterMaterial = new NodeMaterial();
  private readonly meter = new QuadMesh(this.meterMaterial);
  private readonly readings = new RenderTarget(CELLS * LAYERS_READ, 1, { type: HalfFloatType, depthBuffer: false, generateMipmaps: false });
  /** Counts homes, so that a reading that arrives late is not taken for the next one's. */
  private home = 0;

  constructor(private readonly renderer: WebGPURenderer, face: number, private readonly light: ProbeLight, private readonly table: ProbeTable) {
    // Captured twice as fine as it is kept, so that edges in it have no steps.
    this.target = new CubeRenderTarget(face * 2, { type: HalfFloatType, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true });
    this.camera = new CubeCamera(0.05, 3000, this.target);
    this.camera.layers.enable(DETAIL_LAYER);
    this.camera.layers.enable(FLOOR_LAYER);
    this.camera.layers.enable(CLOSED_LAYER);
    // An octahedral map this wide has about as many texels as the cube has.
    this.size = face * 2;
    this.mips = Math.log2(this.size / SMALLEST_MIP) + 1;
    this.layers = this.allocate(2);
    this.maps = { map: placed(this.layers.texture), lastMip: uniform(this.mips - 1) as unknown as F, size: uniform(this.size) as unknown as F };
    this.source = cubeTexture(this.target.texture as CubeTexture) as unknown as TextureNode;
    this.material.fragmentNode = Fn(() => {
      const n = octaDirection(uv() as unknown as V2).toVar(), helper = n.y.abs().lessThan(0.99).select(vec3(0, 1, 0), vec3(1, 0, 0)), t = normalize(cross(helper, n)).toVar(), b = cross(n, t).toVar(), sum = vec3(0).toVar();
      Loop(SAMPLES, ({ i }: { i: Node<'int'> }) => {
        const s = (this.kernel.element(i) as unknown as Node<'vec4'>).toVar(), along = t.mul(s.x).add(b.mul(s.y)).add(n.mul(s.z)) as unknown as V3;
        sum.addAssign((this.source.sample(along as unknown as V2).level(s.w as unknown as F) as unknown as { rgb: V3 }).rgb.mul(s.z));
      });
      return vec4(sum.div(this.weight), 1);
    })();
    this.filter = new QuadMesh(this.material);
    // The mean of the logarithm lets the walls count and not the bright sky in a window.
    this.meterMaterial.fragmentNode = Fn(() => {
      const at = uv().x.mul(CELLS * LAYERS_READ).floor().toInt().toVar(), layer = at.div(CELLS).toVar(), cell = at.sub(layer.mul(CELLS)).toFloat().toVar(), sum = vec4(0).toVar();
      // The same directions as in `cellDirection`, and a disc around each.
      const y = cell.add(0.5).mul(2 / CELLS).oneMinus().toVar(), turn = cell.mul(GOLDEN).toVar(), flat = sqrt(y.mul(y).oneMinus()).toVar(), d = vec3(flat.mul(cos(turn)), y, flat.mul(sin(turn))).toVar();
      const across = normalize(cross(y.abs().lessThan(0.99).select(vec3(0, 1, 0), vec3(1, 0, 0)), d)).toVar(), up = cross(d, across).toVar();
      // From the sharp picture: in a blurred one a patch of sun lights the walls all around it, and the room reads up to three stops too bright.
      Loop(SPREAD, ({ i }: { i: Node<'int'> }) => {
        const r = sqrt(i.toFloat().add(0.5).div(SPREAD)).mul(REACH).toVar(), a = i.toFloat().mul(GOLDEN).toVar();
        const seen = (this.maps.map.sample(octaUv(normalize(d.add(across.mul(r.mul(cos(a)))).add(up.mul(r.mul(sin(a))))) as unknown as V3)).depth(layer).level(float(0)) as unknown as { rgb: V3 }).rgb.toVar();
        const level = max(dot(seen, vec3(0.2126, 0.7152, 0.0722)), 1e-6).toVar();
        // Color counts by the logarithm too, or one orange sunset patch would tint the whole room.
        sum.addAssign(vec4(seen.div(level), log2(level)));
      });
      return sum.div(SPREAD);
    })();
  }

  /** The zones of a new home. Each keeps the open sky's light, dimmed indoors, until it has been captured. */
  load(spots: readonly ProbeSpot[]): void {
    this.queue = [];
    this.home++;
    this.probes = spots.map((spot, i) => ({ ...spot, layer: i + 1, meter: new RoomMeter(spot.box, spot.capture), taken: null, arrived: 0, seen: null }));
    if (this.layers.depth < spots.length + 1) {
      const previous = this.layers;
      this.layers = this.allocate(spots.length + 1);
      this.maps.map.value = this.layers.texture;
      previous.dispose();
    }
    this.skyStale = true;
    this.relight();
  }

  /** The light in a zone at this hour, up to a factor of the zone's own, where it is known better than from the sky and the lamps in general. */
  known: ((zone: number) => readonly [number, number, number] | null) | null = null;

  get pending(): number { return this.queue.length + (this.skyStale ? 1 : 0); }

  /** The average color of what a zone is made of, for homes whose light was not worked out beforehand. */
  paint: ((zone: number) => readonly [number, number, number] | null) | null = null;

  /**
   * The light in a zone, brought up to date with the sky since it was measured: all of it, or what an eye in it sees, most of all `toward` where it looks. Null before the first measurement.
   * A meter takes whatever it sees for gray, and a white room would come out as one, so rooms that give back more of their light than most are read as if they did not.
   */
  reading(zone: number, eye: Vec3 | null = null, toward: Vec3 | null = null): Reading | null {
    const probe = this.probes.find((p) => p.zone === zone);
    if (!probe?.seen) return null;
    const { meter, seen: { levels, color, taken, arrived }, indoor } = probe, now = this.now(probe), change = (now.r + now.g + now.b) / Math.max(1e-6, taken.r + taken.g + taken.b);
    if (!indoor) return { level: 2 ** meter.mean(levels, eye, toward) * change, color };
    const around = meter.mean(levels), turned = eye ? Math.min(TOWARD_LIGHT, Math.max(-TOWARD_DARK, meter.mean(levels, eye, toward) - around)) : 0;
    const paint = this.paint?.(zone), given = arrived > 0 ? 2 ** around * Math.PI / arrived : paint ? luminance(paint) : 0, wanted = GIVEN_BACK.night + (GIVEN_BACK.day - GIVEN_BACK.night) * openShade.value.y;
    return { level: 2 ** (around + turned) * change * Math.min(1, wanted / Math.min(MOST_GIVEN, Math.max(given, 1e-6))), color };
  }

  /** Queues every zone, `bounces` times over: each pass lights the next with what the last one captured. */
  invalidate(bounces = 1): void {
    this.queue = [];
    for (let i = 0; i < bounces; i++) this.queue.push(...this.probes);
  }

  /** Queues one zone, unless others wait. */
  renew(zone: number): void { if (this.pending === 0) this.queue.push(...this.probes.filter((probe) => probe.zone === zone)); }

  /** The sun or the weather changed: filters the sky again and scales the captured rooms to the new light until their turn comes. */
  relight(): void {
    this.skyStale = true;
    this.rescale();
  }

  /** Scales the captured rooms to the light of this hour. */
  rescale(): void {
    for (const probe of this.probes) {
      const now = this.now(probe), before = probe.taken;
      if (before) this.table.setProbe(probe.zone, probe.layer, [now.r / Math.max(before.r, 1e-6), now.g / Math.max(before.g, 1e-6), now.b / Math.max(before.b, 1e-6)]);
      else this.table.setProbe(probe.zone, SKY_LAYER, probe.indoor ? [UNSEEN, UNSEEN, UNSEEN] : [1, 1, 1]);
    }
  }

  /** Builds the shaders with which zones are captured, in pieces, so that the page goes on meanwhile. What the camera culls is left out. */
  async prepare(scene: Scene): Promise<void> {
    const { renderer, camera, target } = this, before = renderer.getRenderTarget(), hidden = [...this.excluded].filter((object) => object.visible);
    if (renderer.xr.isPresenting) return;
    for (const object of hidden) object.visible = false;
    camera.updateMatrixWorld();
    renderer.setRenderTarget(target, 0);
    // What stands in the scene is listed at once, and only the shaders take their time.
    let built: Promise<unknown> | undefined;
    drawPlain(renderer, () => { built = renderer.compileAsync(scene, camera.children[0] as PerspectiveCamera); });
    renderer.setRenderTarget(before);
    for (const object of hidden) object.visible = true;
    await built;
    await prepareMirrors(renderer, scene);
  }

  /** Captures the next queued zone. Returns false when nothing was waiting. */
  update(scene: Scene): boolean {
    if (this.skyStale) {
      this.skyStale = false;
      this.project(this.light.skyCube, SKY_LAYER);
    }
    const probe = this.queue.shift();
    if (!probe) return false;
    const hidden = [...this.excluded].filter((object) => object.visible), disc = this.light.sky.sunLuminance.value, seen = disc.clone(), restore = withoutFilm(), shade = openShade.value.y, { indoors, brightest } = this.light.fog, inside = indoors.value, limit = brightest.value;
    openShade.value.y = roomsHeld.value = 0;
    indoors.value = probe.indoor ? 1 : 0;
    brightest.value = GLINT;
    for (const object of hidden) object.visible = false;
    // The sun lights surfaces directly; caught by a probe as well, its disc would count twice.
    disc.setRGB(0, 0, 0);
    try {
      this.camera.position.set(...probe.capture);
      drawPlain(this.renderer, () => { this.camera.update(this.renderer, scene); });
    } finally {
      for (const object of hidden) object.visible = true;
      disc.copy(seen);
      restore();
      openShade.value.y = shade;
      roomsHeld.value = 1;
      indoors.value = inside;
      brightest.value = limit;
    }
    this.project(this.target.texture as CubeTexture, probe.layer);
    probe.taken = this.now(probe);
    probe.arrived = probe.indoor && this.known?.(probe.zone) ? luminance([probe.taken.r, probe.taken.g, probe.taken.b]) * LIGHT_SCALE : 0;
    this.table.setProbe(probe.zone, probe.layer, [1, 1, 1]);
    if (this.queue.length === 0) this.measure();
    return true;
  }

  /** Measures every zone's light. The answer comes a few frames later, so the GPU never waits for it. */
  private measure(): void {
    const previous = this.renderer.getRenderTarget(), { home } = this, measured = this.probes.map((probe) => ({ probe, taken: probe.taken, arrived: probe.arrived }));
    this.renderer.setRenderTarget(this.readings);
    this.meter.render(this.renderer);
    this.renderer.setRenderTarget(previous);
    void this.renderer.readRenderTargetPixelsAsync(this.readings, 0, 0, CELLS * LAYERS_READ, 1).then((raw) => {
      if (home !== this.home) return;
      const value = (i: number): number => (raw instanceof Uint16Array ? DataUtils.fromHalfFloat(raw[i]!) : raw[i] as number);
      for (const { probe, taken, arrived } of measured) {
        const at = probe.layer * CELLS * 4;
        if (!taken || at + CELLS * 4 > raw.length) continue;
        const levels = Float32Array.from({ length: CELLS }, (_, i) => value(at + i * 4 + 3)), sum = (k: number): number => levels.reduce((total, _, i) => total + value(at + i * 4 + k), 0) / CELLS;
        probe.seen = { levels, color: [sum(0), sum(1), sum(2)], taken, arrived };
      }
    }, () => { /* The device went away; the estimate stands. */ });
  }

  private now({ indoor, zone }: Probe): Color {
    const known = indoor && this.known?.(zone);
    return known ? new Color(...known) : (indoor ? this.light.ambience.indoor : this.light.ambience.outdoor).clone();
  }

  /** Forgets the home, and keeps the textures for the next one. */
  clear(): void {
    this.home++;
    this.queue = [];
    this.probes = [];
    this.excluded.clear();
  }

  dispose(): void {
    this.clear();
    this.layers.dispose();
    this.target.dispose();
    this.material.dispose();
    this.meterMaterial.dispose();
    this.readings.dispose();
  }

  private allocate(depth: number): RenderTarget {
    const layers = new RenderTarget(this.size, this.size, { depth, type: HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter });
    layers.texture.name = 'probes';
    // Reserves the mip levels, which are drawn one by one below.
    layers.texture.mipmaps = Array.from({ length: this.mips }, (_, i) => ({ width: this.size >> i, height: this.size >> i })) as unknown as Texture['mipmaps'];
    return layers;
  }

  /** Filters a cubemap into one layer, rougher with every mip. */
  private project(cube: CubeTexture, layer: number): void {
    const face = (cube.image as unknown as { width?: number }[] | undefined)?.[0]?.width ?? this.size / 2, previous = this.renderer.getRenderTarget(), kernel = this.kernel.array as Vector4[];
    this.source.value = cube;
    try {
      for (let mip = 0; mip < this.mips; mip++) {
        const samples = ggxKernel(roughnessOfMip(mip, this.mips - 1), SAMPLES, face);
        // The first mip is a plain copy, from a map with texels of its own size.
        kernel.forEach((k, i) => { if (mip === 0) k.set(0, 0, 1, Math.max(0, Math.log2(face * 2 / this.size))); else k.copy(samples[i]!); });
        this.weight.value = kernel.reduce((sum, k) => sum + k.z, 0);
        this.renderer.setRenderTarget(this.layers, layer, mip);
        this.filter.render(this.renderer);
      }
    } finally { this.renderer.setRenderTarget(previous); }
  }
}
