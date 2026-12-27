// The dev harness shared by the sandbox pages. Query: preset, hour, tier, off, webgl, fov, eye=x,y,z, at=x,y,z, photo, lean, t (seconds on the one clock: the same
// address gives the same frame), pass=clay (one plain gray on everything built, to judge shape and light by themselves) or probe (what the room's probe holds, north at both edges, south in the middle;
// level=0..1 blurs it), and any option of ExposureController by its name.
// view=dollhouse, floors or cut opens the home: storey=0.. the highest one shown, cut=x:0.5 or z:0.3:flip where the plane is, focus=<room>, az and el the degrees to look from
// (0 = from the front, turning to the east) and near=1 how close, moved=<seconds> a moment on the way there instead of the end.
import { GPUTimer, MeshStandardNodeMaterial, NodeMaterial, PCFShadowMap, PerspectiveCamera, QuadMesh, Scene, Vector3, WebGPURenderer, type Mesh, type Node } from 'three/webgpu';
import { float, uv, vec3, vec4 } from 'three/tsl';
import { textureLimits } from '../src/core/detect';
import { ExposureController } from '../src/core/ExposureController';
import { resolveFeatures, withoutEffects, type Effect } from '../src/core/features';
import type { Tier } from '../src/core/tiers';
import type { LightField } from '../src/light/LightField';
import { DETAIL_LAYER, FLOOR_LAYER } from '../src/rendering/layers';
import { installToneMapping, toneMappingFor } from '../src/rendering/toneMapping';
import { RenderPipeline, shaftsOf } from '../src/rendering/pipeline/RenderPipeline';
import { HeightFog } from '../src/rendering/tsl/heightFogNode';
import { readProbe } from '../src/rendering/tsl/bpcemNode';
import { loadImpostorAtlas, type ImpostorAtlas } from '../src/scene/FoliageImpostorSystem';
import { HomeGenerator, type Home } from '../src/scene/HomeGenerator';
import type { HomeCut, HomeView, HomeViewMode } from '../src/scene/OpenHome';
import type { HomePlan } from '../src/scene/plan';
import { SkyAndLightingSystem, type LightingPreset } from '../src/scene/SkyAndLightingSystem';

export const query = new URLSearchParams(location.search);
type Point = [number, number, number];
export const point = (name: string, fallback: Point): Point => (query.has(name) ? query.get(name)!.split(',').map(Number) as Point : fallback);

/** Samplers per fragment shader, to keep materials within the 16 every device grants. */
const samplers = new Map<string, number>(), createShader = GPUDevice.prototype.createShaderModule;
GPUDevice.prototype.createShaderModule = function (d) { if (query.has('shaders')) ((window as unknown as { shaders: Record<string, string> }).shaders ??= {})[d.label ?? ''] = d.code; if (d.label?.startsWith('fragment')) samplers.set(d.label, Math.max(samplers.get(d.label) ?? 0, [...d.code.matchAll(/var (\w+) : (sampler\w*)/g)].length)); return createShader.call(this, d); };

export interface View { eye: Point; at: Point; preset?: LightingPreset }

/** The view of an opened home that the address asks for. */
function opened(plan: HomePlan): HomeView | null {
  if (!query.has('view')) return null;
  const [axis, at, flip] = (query.get('cut') ?? 'x:0.5').split(':'), wanted = query.get('focus')?.toLowerCase(), room = wanted ? plan.rooms.find((r) => r.indoor && (r.id === wanted || r.name.toLowerCase().includes(wanted)))?.id ?? null : null;
  return { mode: query.get('view') as HomeViewMode, ...(query.has('storey') ? { storey: Number(query.get('storey')) } : {}), cut: { axis: axis as HomeCut['axis'], at: Number(at), flip: flip === 'flip' }, room };
}

/** Renderer, light, generator and pipeline of one page. Scripts find it as `window.lab`. */
export class Lab {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(Number(query.get('fov') ?? 55), innerWidth / innerHeight, 0.05, 4000);
  readonly fog = new HeightFog();
  readonly exposure = new ExposureController({ outdoorLux: 1000, indoorLux: 100 }, Object.fromEntries(['whiteAdaptation', 'tintAdaptation', 'indoorAdaptation', 'windowFilm', 'windowStops', 'windowWhite'].flatMap((name) => (query.has(name) ? [[name, Number(query.get(name))]] : []))));
  readonly features = withoutEffects(resolveFeatures(Number(query.get('tier') ?? 1) as Tier, { presenting: false, mobile: query.has('mobile') }), new Set((query.get('off') ?? '').split(',')) as Set<Effect>);
  readonly lighting: SkyAndLightingSystem;
  readonly pipeline: RenderPipeline;
  private readonly generator: HomeGenerator;
  private time = 0;
  private readonly toward = new Vector3();
  /** What the probe of the viewer's room holds, all around from north to north. */
  private panorama: QuadMesh | null = null;

  constructor(readonly renderer: WebGPURenderer, private readonly atlas: ImpostorAtlas, preset: LightingPreset) {
    const { scene, camera, fog, features } = this;
    renderer.setSize(innerWidth, innerHeight); installToneMapping(renderer); renderer.toneMapping = toneMappingFor('agx'); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; document.body.append(renderer.domElement);
    scene.fogNode = fog.node; camera.layers.enable(DETAIL_LAYER); camera.layers.enable(FLOOR_LAYER);
    this.lighting = new SkyAndLightingSystem(renderer, scene, fog, this.exposure, { shadowMapSize: features.shadowMapSize, skySize: 256, clouds: features.clouds, sunEdges: features.sunEdges }, preset);
    this.setHour();
    this.generator = new HomeGenerator(renderer, scene, this.lighting, atlas);
    this.pipeline = new RenderPipeline({ renderer, scene, camera, sun: this.lighting.sun, fog }, features);
    this.pipeline.shafts.value = shaftsOf(this.lighting.sunPosition.elevation);
    this.pipeline.focusDistance.value = Number(query.get('photo') || 5); this.pipeline.model.value = query.has('view') ? 1 : 0; this.pipeline.aperture.value = query.has('photo') ? 1 : 0;
    renderer.info.autoReset = false;
    renderer.frameAutoUpdate = false;
    this.advance(Number(query.get('t') ?? 2) - this.settling / 60);
  }

  /** Frames until the passes that build on earlier frames have come to rest. */
  private get settling(): number { return this.features.screenSpace ? 24 : 8; }

  /** Builds a home, lights its rooms, stands the camera in it and draws until the picture rests. */
  async visit(plan: HomePlan, { eye, at }: View, light: LightField | null = null): Promise<{ built: number; probed: number }> {
    await this.atlas.load(plan);
    const { renderer, scene, exposure } = this, t0 = performance.now(), home = this.generator.show(plan, this.features, light), built = performance.now() - t0;
    if (query.get('pass') === 'clay') mold(home);
    await home.ready;
    // Lights hand their color on once in a frame: without a new one the rooms and the land would be caught in the light of the picture before.
    this.advance(0);
    home.probes.invalidate(query.has('lean') ? 1 : 2);
    while (home.probes.update(scene));
    const probed = performance.now() - t0 - built, room = this.stand(plan, { eye, at });
    // The room's light is measured on the GPU; the picture waits for the answer, or it would depend on when that comes.
    for (let i = 0; i < 120 && room >= 0 && !home.probes.reading(room); i++) await new Promise(requestAnimationFrame);
    renderer.toneMappingExposure = exposure.settle();
    this.open(plan, home);
    if (query.get('pass') === 'probe') this.panorama = panorama(home, plan.rooms.findIndex((r, i) => i === room || (room < 0 && !r.indoor)));
    this.setHour();
    for (let i = 0; i < this.settling; i++) { this.frame(); await new Promise(requestAnimationFrame); }
    if (query.has('then')) await this.pass(home, Number(query.get('then')));
    return { built: Math.round(built), probed: Math.round(probed) };
  }

  /** Another hour comes while the home stands, as it does under a visitor's hand: the picture must end as if it had been that hour all along. */
  private async pass({ probes }: Home, hour: number): Promise<void> {
    const { lighting, scene } = this;
    lighting.setHour(hour);
    lighting.onSettled(() => { probes.invalidate(2); });
    // Long enough for the light to be mixed, every room to be captured again and the eye to follow. With `still`, only what a dragged sun shows is waited for.
    for (let i = 0; i < (query.has('still') ? 20 : 240); i++) { if (probes.pending > 0) probes.update(scene); this.frame(); if (i % 4 === 0) await new Promise(requestAnimationFrame); }
  }

  /** Opens the home as the address asks, and frames it. */
  private open(plan: HomePlan, home: Home): void {
    const view = opened(plan), { camera } = this, moved = Number(query.get('moved') ?? 0);
    if (!view) return;
    home.camera = camera;
    home.open(view, moved === 0, camera.position);
    if (query.has('eye')) return;
    const box = home.opened!.rest(), center = box.getCenter(new Vector3()), reach = box.getSize(new Vector3()).length() / 2, az = Number(query.get('az') ?? 32) / 57.3, el = Number(query.get('el') ?? 42) / 57.3;
    const fit = Math.min(Math.tan(camera.fov / 114.6), Math.tan(camera.fov / 114.6) * camera.aspect), away = reach / fit * 0.92 / Number(query.get('near') ?? 1);
    this.stand(plan, { eye: [center.x + Math.sin(az) * Math.cos(el) * away, center.y + Math.sin(el) * away, center.z + Math.cos(az) * Math.cos(el) * away], at: center.toArray() as Point });
    home.open(view, moved === 0, camera.position);
    for (let t = 0; t < moved; t += 1 / 60) home.opened!.update(1 / 60, camera.position);
  }

  /** Puts the camera there and returns the number of the room it is in, or -1 outdoors. */
  private stand(plan: HomePlan, { eye, at }: View): number {
    this.camera.position.set(...eye); this.camera.lookAt(new Vector3(...at));
    const room = plan.rooms.findIndex(({ indoor, box: b }) => indoor && eye.every((v, i) => v > b.min[i]! && v < b.max[i]!));
    this.exposure.setIndoorness(room >= 0 ? 1 : 0);
    return room;
  }

  /** What a view of the current home costs: the best of a few frames, because others may be using the GPU as well. Times in milliseconds. */
  async measure(plan: HomePlan, view: View, frames = 8): Promise<{ gpu: number | null; cpu: number; draws: number; triangles: number }> {
    this.stand(plan, view);
    for (let i = 0; i < 4; i++) this.frame();
    const timer = new GPUTimer(this.renderer), gpu: number[] = [], cpu: number[] = [];
    for (let i = 0; i < frames; i++) {
      timer.begin();
      const t0 = performance.now();
      this.frame();
      cpu.push(performance.now() - t0);
      // The renderer's own loop would ask for the answers, but here frames are drawn by hand.
      const answer = timer.end();
      (this.renderer.backend as unknown as { resolveTimestamps(): void }).resolveTimestamps();
      const time = await answer;
      if (time) gpu.push(time.delta);
    }
    const { drawCalls: draws, triangles } = this.renderer.info.render;
    return { gpu: gpu.length > 0 ? Math.min(...gpu) : null, cpu: Math.min(...cpu), draws, triangles };
  }

  frame(): void {
    const { renderer, exposure } = this;
    renderer.info.reset();
    this.advance(1 / 60);
    this.generator.current?.update(this.time, this.camera.position, this.camera.getWorldDirection(this.toward));
    renderer.toneMappingExposure = exposure.settle();
    this.lighting.update(0.016);
    if (this.panorama) this.panorama.render(this.renderer); else this.pipeline.render();
  }

  /** Milliseconds per frame, with the GPU made to finish `count` of them back to back. */
  async cost(count = 60): Promise<number> {
    const { device } = this.renderer.backend as unknown as { device: GPUDevice };
    for (let i = 0; i < 5; i++) this.frame();
    await device.queue.onSubmittedWorkDone();
    const t0 = performance.now();
    for (let i = 0; i < count; i++) this.frame();
    await device.queue.onSubmittedWorkDone();
    return (performance.now() - t0) / count;
  }

  /** The clock of the shaders and of everything moved from here is one. */
  private advance(seconds: number): void { this.renderer.updateFrame(seconds); this.time += seconds; }

  private setHour(): void { this.exposure.trim = Number(query.get('stops') ?? 0); if (query.has('hour')) { this.lighting.setHour(Number(query.get('hour'))); this.lighting.update(9); this.lighting.update(9); } }
}

function panorama({ probes }: Home, zone: number): QuadMesh {
  const material = new NodeMaterial(), at = uv(), turn = at.x.mul(2 * Math.PI), tilt = at.y.oneMinus().sub(0.5).mul(Math.PI);
  const direction = vec3(turn.sin().mul(tilt.cos()), tilt.sin(), turn.cos().mul(tilt.cos()).negate()) as unknown as Node<'vec3'>;
  material.fragmentNode = vec4(readProbe(probes.maps, float(zone + 1) as unknown as Node<'float'>, direction, float(Number(query.get('level') ?? 0)) as unknown as Node<'float'>), 1);
  return new QuadMesh(material);
}

/** Everything built becomes one plain gray, without grain or relief. Glass, water and lamps stay. */
function mold(home: Home): void {
  for (const child of home.group.children) {
    const { material } = child as Mesh;
    if (child === home.landscape || !(material instanceof MeshStandardNodeMaterial) || material.transparent) continue;
    material.colorNode = vec3(0.5);
    material.roughnessNode = float(0.85);
    material.metalnessNode = float(0);
    material.normalNode = null;
    if (!/^(lens|shade|cove|screen|led)/.test(material.name)) material.emissiveNode = null;
  }
}

/** Shows a plan and sets `window.ready` once it has settled. */
export async function stage(plan: HomePlan, { eye, at, preset = 'golden-hour' }: View, notes: object = {}, light: LightField | null = null): Promise<Lab> {
  const webgl = query.has('webgl'), renderer = new WebGPURenderer({ antialias: true, reversedDepthBuffer: !query.has('forward'), forceWebGL: webgl, requiredLimits: webgl ? {} : await textureLimits() });
  await renderer.init();
  renderer.setClearColor(0x000000, 1);
  const lab = new Lab(renderer, await loadImpostorAtlas(renderer), (query.get('preset') ?? preset) as LightingPreset), took = await lab.visit(plan, { eye: point('eye', eye), at: point('at', at) }, light), { exposure } = lab;
  Object.assign(window, { lab, ready: { ...notes, ...took, draws: renderer.info.render.drawCalls, triangles: renderer.info.render.triangles, samplers: Math.max(0, ...samplers.values()), ev: Number(exposure.ev100.toFixed(1)), film: Number(exposure.film.toFixed(2)), white: exposure.balance.map((v) => Number(v.toFixed(2))) } });
  return lab;
}
