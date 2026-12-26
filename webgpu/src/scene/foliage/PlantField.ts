import {
  BufferAttribute, DataTexture, DirectionalLight, DynamicDrawUsage, FloatType, Frustum, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, NearestFilter, RGBAFormat, RGBAIntegerFormat, Sphere, UnsignedIntType, Vector2, Vector3,
  type Camera, type DataArrayTexture, type LightsNode, type Material, type PerspectiveCamera, type WebGPURenderer,
} from 'three/webgpu';
import type { TierFeatures } from '../../core/features';
import { ResourceScope, type Disposable } from '../../core/ResourceScope';
import { DETAIL_LAYER, SHADE_LAYER } from '../../rendering/layers';
import { SunShadow } from '../../rendering/sunShadow';
import type { SkyUniforms } from '../../rendering/tsl/skyNode';
import type { WinterState } from '../../rendering/tsl/winterNode';
import type { Aabb } from '../geometry/MeshBuilder';
import type { Picture } from './detail';
import { createDetailTexture } from './detailTexture';
import { CLUSTER_QUADS, CLUSTER_VERTICES, TEXELS_WIDE, type Clusters } from './meshlets';
import { bigness, extentOf, growModel, variantFor, type PlantModel, type Seed } from './models';
import { COARSE, FADED, GOING, HUNG, packColor, plantMaterial, PLANT_TEXELS, PLANTS_WIDE, preparesOcclusion, THIN, type Cut, type PlantPass } from './plantMaterial';
import { speciesInfo, type SpeciesName } from './species';
import { Walls } from './walls';

/** A plant set down in the world. */
export interface Standing { species: SpeciesName; x: number; y: number; z: number; yaw: number; height: number; /** Crown width against the species' usual one. */ spread: number; tone: number; leaf: readonly [number, number, number]; bloom: readonly [number, number, number]; /** Picks its model, 0-1. */ pick: number; /** Stands or hangs on something that was built, not on the ground. */ hung?: boolean }

export interface PlantFieldContext { features: TierFeatures; sky: SkyUniforms; lights: LightsNode; /** Solid boxes of the home, which hide what is behind them. */ solid: readonly Aabb[]; /** Triangles all plants together may take, at most and in the view of a camera. */ budget: { most: number; now(camera: Camera, /** What they take when all are at their coarsest. */ least: number): number }; /** Metres at which a tree of this height has turned into its picture, for a lens that shows a metre `lens` pixels large from a metre away and is `zoom` times as long as the usual one; Infinity for plants without one. */ pictured(species: SpeciesName, height: number, lens: number, zoom: number): number; /** Pictures of twigs or grass that others will read from `detail`. */ also: readonly Picture[]; cut?: Cut | undefined; winter?: WinterState | null | undefined }

/** Whether plants keep to what phones and headsets can draw: fewer of them, one model for each species, and no light on the relief of bark and veins. */
export const isLight = ({ treeLeaves }: TierFeatures): boolean => treeLeaves < 9000;
/** What the model of a plant grows from at a tier. */
export const seedOf = ({ species, height, pick }: Pick<Standing, 'species' | 'height' | 'pick'>, features: TierFeatures): Seed => { const light = isLight(features); return [species, variantFor(species, height, pick, light ? 1 : 2), features.treeLeaves / 9000, light ? 1 : bigness(species, height)]; };
/** Pixels one quad should cover at least, before the budget has its say, and the share of them that is enough while the budget has room. */
const PIXELS_PER_QUAD = { full: 9, light: 22 } as const, FINEST = { full: 0.4, light: 1 } as const;
/** How many quads of leaves one of a card stands for, and one that shows a piece of a frond, whose leaflets are single blades up close. */
const CARD_WORTH = 2, FROND_WORTH = 9;
/** Seconds a plant takes to change its level. */
const TURN = 0.3;
/** A plant keeps its level until its size on screen is this far past the switch. */
const SLACK = 1.22;
/** A plant this small on screen, in pixels, is gone, and one of which no more than this share is left. */
const SMALLEST = 4, FAINTEST = 0.02;
/** A plant of which less than this share is left casts no shadow. */
export const SHADELESS = 0.5;
/** The level of a plant that has none here: its picture has taken over, or it is too small to be seen. */
const GONE = 4;
/** Half the height of a usual view a metre away, in metres. */
const USUAL = 0.4;
/** What the budget takes from a plant right before the lens, as a power of what it takes from one farther off than the second number of metres. */
const SPARED = 0.25, BEYOND = 7;
/** Metres added to what is tested against the edges of the view, for the wind. */
const MARGIN = 0.25;

/** A level of a model in the shared pool: its last `cards` clusters have holes. */
interface Range { first: number; count: number; cards: number; /** How many it is worth. */ quads: number; /** Flag of a pick. */ coarse: number; /** Middle and radius of each of its clusters. */ spheres: Float32Array }
interface Body { model: PlantModel; ranges: readonly [Range, Range, Range, Range]; /** What it casts its shadow with. */ shade: Range; height: number; radius: number }

/** One instanced draw. Its instances name a cluster and a plant each. */
class ClusterDraw {
  readonly mesh: Mesh<InstancedBufferGeometry>;
  private readonly picks: InstancedBufferAttribute;
  count = 0;

  constructor(scope: ResourceScope, material: Material, private capacity: number, name: string) {
    const geometry = scope.own(new InstancedBufferGeometry()), index = new Uint16Array(CLUSTER_QUADS * 6);
    for (let q = 0; q < CLUSTER_QUADS; q++) index.set([0, 1, 2, 0, 2, 3].map((k) => q * 4 + k), q * 6);
    geometry.setIndex(new BufferAttribute(index, 1));
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(CLUSTER_VERTICES * 3), 3));
    this.picks = new InstancedBufferAttribute(new Uint32Array(capacity * 2), 2);
    this.picks.setUsage(DynamicDrawUsage);
    geometry.setAttribute('pick', this.picks);
    geometry.instanceCount = 0;
    geometry.boundingSphere = new Sphere(new Vector3(), Infinity);
    this.mesh = new Mesh(geometry, material);
    this.mesh.name = name;
    this.mesh.frustumCulled = false;
    this.mesh.raycast = () => undefined;
  }

  clear(): void { this.count = 0; }
  add({ first, count }: Pick<Range, 'first' | 'count'>, plant: number, flags: number): void {
    const words = this.picks.array as Uint32Array;
    for (let i = 0; i < count && this.count < this.capacity; i++, this.count++) { words[this.count * 2] = first + i | plant << 16; words[this.count * 2 + 1] = flags; }
  }
  commit(): void {
    this.mesh.geometry.instanceCount = this.count;
    this.picks.clearUpdateRanges();
    if (this.count === 0) return;
    this.picks.addUpdateRange(0, this.count * 2);
    this.picks.needsUpdate = true;
  }
}

/** Has the shadows of the sun drawn again with the next frame, on the land around the home as well. */
export const recast = (lights: LightsNode): void => { for (const sun of lights.getLights()) if (sun instanceof DirectionalLight && sun.shadow.shadowNode instanceof SunShadow) sun.shadow.shadowNode.redraw(true); };
const isProbe = (camera: Camera): boolean => camera.parent?.type === 'CubeCamera';
const viewer = { size: new Vector2(), frustum: new Frustum(), matrix: new Matrix4() };

/**
 * All geometry of a home's plants in a handful of draws. Every plant picks its level of detail from the camera that is about to draw it,
 * so the triangles go where they can be seen, and a governor keeps the total within the tier's budget.
 */
export class PlantField implements Disposable {
  readonly group = new Group();
  /** Share of each plant that its picture has taken over, 0-1. */
  readonly pictured: Float32Array;
  /** Triangles in the current selection. */
  triangles = 0;
  onPictured: (() => void) | null = null;
  /** Bark, veins and twigs, see `createDetailTexture`. */
  readonly detail: DataArrayTexture;
  private readonly scope = new ResourceScope();
  private readonly solid: ClusterDraw;
  private readonly masked: ClusterDraw;
  /** All plants at their coarsest, for cameras that look around from a room. */
  private readonly around: ClusterDraw;
  private readonly shade: ClusterDraw;
  private readonly table: DataTexture;
  /** Metres each plant is lifted off its place, and how much of it is there, 0-1. */
  private readonly lift: Float32Array;
  private readonly there: Float32Array;
  /** Whether a plant has gone and taken its shadow along. */
  private readonly shadeless: Uint8Array;
  private moved = false;
  private readonly bodies: Body[] = [];
  private readonly far: Float32Array;
  /** Quads each plant would fill well, before the budget has its say, and how much of a say that is: leaves close to a camera have to look like leaves. */
  private readonly wanted: Float32Array;
  private readonly share: Float32Array;
  /** The level each plant has or turns into, the one it comes from, how far it has turned, and the selection it was last part of. */
  private readonly level: Uint8Array;
  private readonly before: Uint8Array;
  private readonly turned: Float32Array;
  private readonly part: Uint32Array;
  /** Whether an edge of the view cuts the plant, and how many clusters each of its levels then has inside, -1 while not counted. */
  private readonly cut: Uint8Array;
  private readonly inside: Int32Array;
  /** The four sides of the view, as normal and distance each. */
  private readonly sides = new Float64Array(16);
  private selection = 1;
  private turning = 0;
  private readonly order: number[] = [];
  private readonly last = { eye: new Vector3(Infinity, 0, 0), forward: new Vector3(), lens: 0, wide: 0, frame: -1, time: 0 };
  private readonly target: number;
  private readonly finest: number;
  private pressure = 1;
  private readonly walls: Walls;
  /** Whether the home is closed, so that its walls hide what is behind them. */
  private closed = true;

  constructor(private readonly plants: readonly Standing[], private readonly context: PlantFieldContext) {
    const { features, sky, lights } = context, light = isLight(features);
    this.target = light ? PIXELS_PER_QUAD.light : PIXELS_PER_QUAD.full;
    this.finest = light ? FINEST.light : FINEST.full;
    this.walls = new Walls(context.solid, plants.length);
    this.pictured = new Float32Array(plants.length);
    this.far = new Float32Array(plants.length);
    this.wanted = new Float32Array(plants.length);
    this.share = new Float32Array(plants.length).fill(1);
    this.level = new Uint8Array(plants.length).fill(GONE);
    this.before = new Uint8Array(plants.length).fill(GONE);
    this.turned = new Float32Array(plants.length).fill(1);
    this.part = new Uint32Array(plants.length);
    this.cut = new Uint8Array(plants.length);
    this.inside = new Int32Array(plants.length * 4);
    this.lift = new Float32Array(plants.length);
    this.there = new Float32Array(plants.length).fill(1);
    this.shadeless = new Uint8Array(plants.length);
    // Models are laid end to end in one texture.
    const models = new Map<PlantModel, Body>(), words: Uint32Array[] = [];
    let clusters = 0;
    const lay = ({ words: own, clusters: count, cards, quads, spheres }: Clusters, level: number, worth = 1): Range => { words.push(own); clusters += count; return { first: clusters - count, count, cards, quads: quads * worth, coarse: level > 0 ? COARSE : 0, spheres }; };
    for (const p of plants) {
      const model = growModel(...seedOf(p, features));
      let body = models.get(model);
      if (!body) {
        const ranges = model.levels.map((own, level) => lay(own, level, own.cards > 0 && model.levels[0]!.cards === 0 ? FROND_WORTH : 1)) as unknown as Body['ranges'];
        models.set(model, body = { model, ranges, shade: model.shade ? lay(model.shade, 2) : ranges[speciesInfo(p.species).kind === 'tree' && !light ? 1 : 2], ...extentOf(model.levels[0]!.words, model.levels[0]!.quads) });
      }
      this.bodies.push(body);
    }
    const across = TEXELS_WIDE / CLUSTER_VERTICES, rows = Math.max(1, Math.ceil(clusters / across)), vertexData = new Uint32Array(TEXELS_WIDE * rows * 4);
    let at = 0;
    for (const own of words) { vertexData.set(own, at); at += own.length; }
    const vertices = this.scope.own(new DataTexture(vertexData, TEXELS_WIDE, rows, RGBAIntegerFormat, UnsignedIntType)), plantRows = Math.max(1, Math.ceil(plants.length / PLANTS_WIDE)), plantData = new Float32Array(PLANTS_WIDE * PLANT_TEXELS * plantRows * 4);
    vertices.name = 'plants.vertices'; vertices.minFilter = vertices.magFilter = NearestFilter; vertices.needsUpdate = true;
    plants.forEach((p, i) => { plantData.set([p.x, p.y, p.z, packColor(p.leaf), Math.cos(p.yaw), Math.sin(p.yaw), p.tone, packColor(p.bloom), ...this.sizeOf(p, this.bodies[i]!), 0], i * PLANT_TEXELS * 4); });
    const table = this.table = this.scope.own(new DataTexture(plantData, PLANTS_WIDE * PLANT_TEXELS, plantRows, RGBAFormat, FloatType));
    table.name = 'plants.table'; table.minFilter = table.magFilter = NearestFilter; table.needsUpdate = true;

    this.detail = this.scope.own(createDetailTexture(new Set([...context.also, ...[...models.keys()].flatMap((model) => [...model.pictures])])));
    const source = { vertices, plants: table, detail: this.detail, sky, lights, fine: !light, smooth: features.screenSpace === null, cut: context.cut, winter: context.winter }, material = (pass: PlantPass): Material => this.scope.own(plantMaterial(source, pass));
    const total = (of: (i: number) => Range): number => Math.max(1, plants.reduce((n, _, i) => n + of(i).count, 0)), most = Math.ceil(context.budget.most / 2 / CLUSTER_QUADS * 1.5) + plants.length * 2;
    const cast = (i: number): Range => this.bodies[i]!.shade, distant = (i: number): Range => this.bodies[i]!.ranges[speciesInfo(plants[i]!.species).kind === 'tree' ? 2 : 3];
    this.solid = new ClusterDraw(this.scope, material('solid'), most, 'plants');
    this.masked = new ClusterDraw(this.scope, material('masked'), most, 'plants.masked');
    this.around = new ClusterDraw(this.scope, this.masked.mesh.material as Material, total(distant), 'plants.around');
    this.shade = new ClusterDraw(this.scope, material('shade'), total(cast), 'plants.shade');
    plants.forEach((_, i) => { this.around.add(distant(i), i, FADED | COARSE); });
    this.around.commit();
    this.cast();
    this.around.mesh.geometry.instanceCount = 0;
    for (const { mesh } of [this.solid, this.masked, this.around]) { mesh.layers.set(DETAIL_LAYER); mesh.receiveShadow = true; mesh.onBeforeRender = (renderer, _, camera) => { this.prepare(renderer as unknown as WebGPURenderer, camera); }; this.group.add(mesh); }
    this.shade.mesh.layers.set(SHADE_LAYER);
    this.shade.mesh.castShadow = true;
    this.group.add(this.shade.mesh);
    for (const sun of lights.getLights()) if (sun instanceof DirectionalLight) sun.shadow.camera.layers.enable(SHADE_LAYER);
  }

  /** Runs before each draw, with the camera that is about to draw. */
  prepare(renderer: WebGPURenderer, camera: Camera): void {
    const probe = isProbe(camera), left = probe || preparesOcclusion(renderer, this.context.features);
    this.solid.mesh.geometry.instanceCount = left ? 0 : this.solid.count;
    this.masked.mesh.geometry.instanceCount = left ? 0 : this.masked.count;
    this.around.mesh.geometry.instanceCount = probe ? this.around.count : 0;
    if (!left) this.select(camera as PerspectiveCamera, renderer.getDrawingBufferSize(viewer.size).y, renderer.info.frame);
  }

  /** Lifts a plant off its place by some metres and leaves a share of it. What stands on the home keeps its shadow, for the rooms stay lit as in a closed one; what goes from the ground takes it along. */
  move(i: number, lift: number, there: number): void {
    this.lift[i] = lift; this.there[i] = there;
    (this.table.image.data as Float32Array)[(i * PLANT_TEXELS + 2) * 4 + 3] = lift;
    this.table.needsUpdate = true;
    this.moved = true;
    const shadeless = there < SHADELESS && !this.plants[i]!.hung ? 1 : 0;
    if (shadeless === this.shadeless[i]) return;
    this.shadeless[i] = shadeless;
    this.cast();
    recast(this.context.lights);
  }

  /** Lists the clusters that cast shadows. */
  private cast(): void {
    this.shade.clear();
    this.plants.forEach(({ hung }, i) => { if (this.shadeless[i] === 0) this.shade.add(this.bodies[i]!.shade, i, FADED | COARSE | (hung ? HUNG : 0)); });
    this.shade.commit();
  }

  /** Tells whether the home is closed. */
  enclose(closed: boolean): void { if (closed !== this.closed) { this.closed = closed; this.moved = true; } }

  dispose(): void {
    this.group.clear();
    this.scope.dispose();
  }

  private sizeOf({ species, height, spread }: Standing, { model }: Pick<Body, 'model'>): [number, number, number] {
    const { kind } = speciesInfo(species), tall = height / model.height;
    return kind === 'hedge' ? [1, tall, spread] : kind === 'climber' ? [spread, tall, 1] : [spread, tall, spread];
  }

  private select(camera: PerspectiveCamera, pixels: number, frame: number): void {
    const e = camera.matrixWorld.elements, p = camera.projectionMatrix.elements, { eye, forward } = this.last, x = e[12]!, y = e[13]!, z = e[14]!, fx = -e[8]!, fy = -e[9]!, fz = -e[10]!, lens = p[5]! * pixels / 2, wide = p[0]!;
    const moved = Math.hypot(eye.x - x, eye.y - y, eye.z - z), still = moved < 0.004 && fx * forward.x + fy * forward.y + fz * forward.z > 0.999995 && Math.abs(lens - this.last.lens) < 1 && Math.abs(wide - this.last.wide) < 1e-3;
    // All passes of a frame see the same plants.
    if (still && !this.moved && (this.turning === 0 || frame === this.last.frame)) return;
    const time = performance.now(), step = (time - this.last.time) / 1000 / TURN;
    this.last.frame = frame; this.last.time = time;
    if (!still || this.moved) {
      this.moved = false;
      eye.set(x, y, z); forward.set(fx, fy, fz); this.last.lens = lens; this.last.wide = wide;
      this.look(camera, lens);
      // Whoever comes into view, or is seen from somewhere else at once, has its level straight away.
      const known = moved < 3 ? this.selection++ : -1, limit = this.context.budget.now(camera, this.least() * 2) / 2;
      // Raises the pixels a quad must cover until the view fits its budget; eases back slowly, so that levels do not flicker.
      this.pressure = known < 0 ? this.finest : Math.max(this.finest, this.pressure * 0.985);
      let quads = this.sum(known);
      for (let tries = 0; quads > limit && tries < 10; tries++) { this.pressure *= Math.max(1.05 + tries * 0.06, (quads / Math.max(1, limit)) ** (1.15 + tries * 0.4)); quads = this.sum(known); }
      for (const i of this.order) {
        const fresh = this.part[i] !== known, to = this.aim(i, fresh);
        if (fresh) { this.level[i] = this.before[i] = to; this.turned[i] = 1; } else if (to > this.level[i]! || (to < this.level[i]! && this.turned[i] === 1)) { this.before[i] = this.level[i]!; this.level[i] = to; this.turned[i] = 0; }
        this.part[i] = this.selection;
      }
      // Whoever changes its level is there twice for a moment. The nearest may, as long as the budget has room for it; the others switch at once.
      let room = limit - quads;
      for (const i of this.order) if (this.turned[i]! < 1 && this.before[i] !== GONE) { const extra = this.countOf(i, this.before[i]!) * CLUSTER_QUADS; if (extra > room) this.turned[i] = 1; else room -= extra; }
    }
    this.fill(step);
  }

  /** Lists the plants in view from the nearest on, and how many quads each is worth. */
  private look(camera: PerspectiveCamera, lens: number): void {
    const { eye } = this.last, { order, sides } = this;
    order.length = 0;
    viewer.frustum.setFromProjectionMatrix(viewer.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    viewer.frustum.planes.slice(0, 4).forEach(({ normal, constant }, k) => { sides.set([normal.x, normal.y, normal.z, constant], k * 4); });
    if (this.closed) this.walls.stand(eye, sides);
    const zoom = Math.max(1, camera.projectionMatrix.elements[5]! * USUAL);
    for (let i = 0; i < this.plants.length; i++) {
      if (this.there[i]! < FAINTEST) { this.part[i] = 0; continue; }
      const plant = this.plants[i]!, foot = plant.y + this.lift[i]!, { model, height, radius } = this.bodies[i]!, tall = height * plant.height / model.height, r = Math.hypot(tall / 2, radius * Math.max(1, plant.spread)), dx = plant.x - eye.x, dy = foot + tall / 2 - eye.y, dz = plant.z - eye.z, d = Math.hypot(dx, dy, dz);
      this.far[i] = d;
      const within = this.depthOf(plant.x, foot + tall / 2, plant.z);
      if (within < -r - MARGIN) continue;
      // Whoever steps out from behind a wall has its level straight away.
      if (this.closed && this.walls.hide(i, plant.x, foot, plant.z, radius * plant.spread, tall)) { this.part[i] = 0; continue; }
      if ((this.cut[i] = within < r ? 1 : 0) === 1) this.inside.fill(-1, i * 4, i * 4 + 4);
      const broad = 2 * radius * plant.spread, scale = lens / Math.max(0.35, d - Math.min(tall, broad) * 0.35), here = this.level[i] !== GONE, edge = this.context.pictured(plant.species, plant.height, lens, zoom);
      // Zero stands for a plant that its picture shows better, or that would be a dot.
      const gone = edge === Infinity ? tall * scale < SMALLEST * (here ? 1 : 1.25) : d > edge * (here ? 1.05 : 0.95);
      this.wanted[i] = gone ? 0 : tall * broad * 0.62 * scale * scale / (this.target * (model.pictures.size > 0 ? CARD_WORTH : 1));
      this.share[i] = Math.min(1, SPARED + (1 - SPARED) * Math.max(0, d - Math.max(tall, broad) / 2 - 1) / BEYOND);
      order.push(i);
    }
    order.sort((a, b) => this.far[a]! - this.far[b]!);
  }

  /** The level a plant should have. One that is in view already keeps its own near a switch. */
  private aim(i: number, fresh: boolean): number {
    const want = this.wanted[i]! / this.pressure ** this.share[i]!, { ranges } = this.bodies[i]!, now = this.level[i]!, at = (quads: number): number => (quads > ranges[1].quads ? 0 : quads > ranges[2].quads ? 1 : quads > ranges[3].quads ? 2 : 3);
    return want === 0 ? GONE : fresh || now === GONE ? at(want) : Math.min(at(want / SLACK), Math.max(at(want * SLACK), now));
  }

  /** How far a point lies inside the sides of the view, metres. */
  private depthOf(x: number, y: number, z: number): number {
    const { sides } = this;
    let least = Infinity;
    for (let k = 0; k < 16; k += 4) least = Math.min(least, sides[k]! * x + sides[k + 1]! * y + sides[k + 2]! * z + sides[k + 3]!);
    return least;
  }
  /** Calls `visit` for every run of clusters from `from` to `to` that is in view, for a plant that is cut by its edge. */
  private runs(i: number, { spheres }: Range, from: number, to: number, visit: (first: number, count: number) => void): void {
    const plant = this.plants[i]!, foot = plant.y + this.lift[i]!, [sx, sy, sz] = this.sizeOf(plant, this.bodies[i]!), c = Math.cos(plant.yaw), s = Math.sin(plant.yaw), most = Math.max(sx, sy, sz);
    let start = -1;
    for (let k = from; k <= to; k++) {
      const x = spheres[k * 4]! * sx, z = spheres[k * 4 + 2]! * sz, shown = k < to && this.depthOf(plant.x + x * c + z * s, foot + spheres[k * 4 + 1]! * sy, plant.z + z * c - x * s) > -spheres[k * 4 + 3]! * most - MARGIN;
      if (shown && start < 0) start = k; else if (!shown && start >= 0) { visit(start, k - start); start = -1; }
    }
  }
  /** Clusters of a plant's level that are in view. */
  private countOf(i: number, level: number): number {
    const range = this.bodies[i]!.ranges[level]!, at = i * 4 + level;
    if (this.cut[i] === 0) return range.count;
    if (this.inside[at]! < 0) { let n = 0; this.runs(i, range, 0, range.count, (_, count) => { n += count; }); this.inside[at] = n; }
    return this.inside[at]!;
  }

  /** Quads the view takes with every plant at its coarsest. */
  private least(): number { return this.order.reduce((n, i) => n + (this.wanted[i] === 0 ? 0 : this.countOf(i, 3)), 0) * CLUSTER_QUADS; }
  /** Quads the view takes under the current pressure. */
  private sum(known: number): number {
    let clusters = 0;
    for (const i of this.order) { const level = this.aim(i, this.part[i] !== known); if (level !== GONE) clusters += this.countOf(i, level); }
    return clusters * CLUSTER_QUADS;
  }
  /** Adds the clusters of a level that are in view, from `from` to `to`. */
  private put(draw: ClusterDraw, i: number, range: Range, from: number, to: number, flags: number): void {
    if (this.cut[i] === 0) draw.add({ first: range.first + from, count: to - from }, i, flags);
    else this.runs(i, range, from, to, (first, count) => draw.add({ first: range.first + first, count }, i, flags));
  }

  /** Lists the clusters to draw, with the plants that change their level `step` further along. */
  private fill(step: number): void {
    let pictured = false;
    this.turning = 0;
    this.solid.clear(); this.masked.clear();
    for (const i of this.order) {
      const { ranges } = this.bodies[i]!, to = this.level[i]!, from = this.before[i]!, there = this.there[i]!;
      if (this.turned[i]! < 1) this.turned[i] = there < 1 ? 1 : Math.min(1, this.turned[i]! + step);
      const share = this.turned[i]!, shown = to === GONE ? share : from === GONE ? 1 - share : 0;
      if (shown !== this.pictured[i]) { this.pictured[i] = shown; pictured = true; }
      if (share === 1) {
        if (to === GONE) continue;
        const range = ranges[to]!, solid = range.count - range.cards;
        if (there < 1) { this.put(this.masked, i, range, 0, range.count, Math.round(there * FADED) | THIN | range.coarse); continue; }
        this.put(this.solid, i, range, 0, solid, FADED); this.put(this.masked, i, range, solid, range.count, FADED | range.coarse);
        continue;
      }
      this.turning++;
      // Both are there while it lasts, one in the pixels that the other leaves out.
      if (to !== GONE) this.put(this.masked, i, ranges[to]!, 0, ranges[to]!.count, Math.round(share * FADED) | ranges[to]!.coarse);
      if (from !== GONE) this.put(this.masked, i, ranges[from]!, 0, ranges[from]!.count, (to === GONE ? Math.round((1 - share) * FADED) : Math.round(share * FADED) | GOING) | ranges[from]!.coarse);
    }
    this.solid.commit(); this.masked.commit();
    if (pictured) this.onPictured?.();
    this.triangles = (this.solid.count + this.masked.count) * CLUSTER_QUADS * 2;
  }
}
