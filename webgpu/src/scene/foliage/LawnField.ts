import {
  BufferAttribute, ClampToEdgeWrapping, DataTexture, DataUtils, DoubleSide, DynamicDrawUsage, Frustum, Group, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, Matrix4, Mesh, RGBAFormat, Sphere, Vector3, Box3,
  type Camera, type LightsNode, type Node, type NodeBuilder, type Texture, type WebGPURenderer,
} from 'three/webgpu';
import {
  Fn, attribute, bool, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, cos, cross, float, floor, fract, int, interleavedGradientNoise, mix, positionGeometry, positionWorld, screenCoordinate, screenSize, select, sin, smoothstep, texture,
  uint, uniform, varyingProperty, vec2, vec3, vec4,
} from 'three/tsl';
import type { TierFeatures } from '../../core/features';
import { ResourceScope, type Disposable } from '../../core/ResourceScope';
import { DETAIL_LAYER } from '../../rendering/layers';
import { SPECS } from '../../rendering/materials/finishes';
import { noiseAt } from '../../rendering/tsl/noise';
import type { SkyUniforms } from '../../rendering/tsl/skyNode';
import type { WinterState } from '../../rendering/tsl/winterNode';
import type { GrassPatch, HomePlan } from '../plan';
import { pictureLayer } from './detail';
import { bladesOf, chunksAt, grassMask, HANDOVER, LEAST, LEAVING, PATCH_SEED, SHRINK, SPREAD, sward, tilesOf, tufts, tuftsAt, WIDEST, type GrassMask, type Sward, type Tile, type Tufts } from './lawn';
import { coverOf, coverSamples, cutOff, LeafMaterial, preparesOcclusion, restless, softenOcclusion, swayed, within, type Cut } from './plantMaterial';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>; type U = Node<'uint'>;

const hashNode = (x: U): U => { const a = x.bitXor(x.shiftRight(16)).mul(uint(0x7feb352d)).toVar(), b = a.bitXor(a.shiftRight(15)).mul(uint(0x846ca68b)).toVar(); return b.bitXor(b.shiftRight(16)) as unknown as U; };
const chance = (x: U): F => float(hashNode(x).bitAnd(uint(0xffffff))).div(0x1000000) as unknown as F;
const keyOf = (x: unknown, z: unknown, seed: number): U => hashNode((x as Node<'int'>).toUint().mul(uint(73856093)).add((z as Node<'int'>).toUint().mul(uint(19349663))).bitXor(uint(seed >>> 0)) as unknown as U);
const latticeNoise = (p: V2): F => {
  const i = floor(p).toVar(), f = fract(p).toVar(), u = f.mul(f).mul(f.mul(-2).add(3)).toVar(), at = (x: number, z: number): F => chance(keyOf(int(i.x.add(x)), int(i.y.add(z)), PATCH_SEED));
  return mix(mix(at(0, 0), at(1, 0), u.x), mix(at(0, 1), at(1, 1), u.x), u.y) as unknown as F;
};
/** `patchiness` of lawn.ts for the shader. */
export const patchinessNode = Fn(([p]: [V2]) => latticeNoise(p.mul(0.42) as unknown as V2).mul(0.62).add(latticeNoise(p.mul(1.7).add(11.3) as unknown as V2).mul(0.38))) as unknown as (p: V2) => F;

/** Half the width of the lanes a mower leaves, and how much lighter and darker they are by turns. */
const LANE = 0.56, STRIPE = 0.05;
/** What `lawnTone` is on the whole. */
export const LAWN_TONE = [1.12, 1, 0.7] as const;
/**
 * What makes one spot of a lawn differ from the next, as a factor on its color: the warm green of light that went through leaves before it
 * came back, dry and trodden patches, clumps of other grasses and the mower's stripes. Blades and the ground under them must use the same, or
 * the blades end in a visible line. `lanes` runs across the mower's lanes in metres, null where none goes; clumps blur into each other `far`
 * off. `fresh`, 0 to 1, is how much is left of the stripes since the lawn was cut.
 */
export const lawnTone = (at: V2, lanes: F | null, far: F, fresh: F = float(1) as unknown as F): V3 => {
  const noise = (metres: number, seed: number): F => noiseAt(vec3(at.x.div(metres), seed * 7.31, at.y.div(metres))).toVar() as unknown as F, slow = noise(47, 0), middling = noise(7.7, 1);
  const patches = noise(1.9, 21).mul(smoothstep(110, 40, far)).toVar(), clumps = noise(0.38, 22).mul(smoothstep(46, 12, far)).toVar(), even = slow.mul(0.14).add(middling.mul(0.17)).add(patches.mul(0.2)).add(clumps.mul(0.26)).add(1);
  const dry = mix(vec3(1), vec3(1.5, 1.16, 0.72), smoothstep(0, 0.6, middling.mul(0.7).add(slow).add(patches.mul(0.5))).mul(0.4)), lush = mix(vec3(1), vec3(0.7, 0.88, 0.78), smoothstep(0.1, 0.5, patches.sub(middling.mul(0.6))).mul(0.55));
  // Where feet and dogs run the soil shows through straw.
  const worn = mix(vec3(1), vec3(1.62, 1.14, 0.92), smoothstep(0.3, 0.62, patches.mul(0.85).add(clumps.mul(0.5)).add(middling.mul(0.35))).mul(0.42));
  // Stripes waver, and show best where the grass is thick.
  const stripe = lanes ? smoothstep(0.36, 0.64, fract(lanes.add(patches.mul(0.22)).div(LANE * 2)).sub(0.5).abs().mul(2)).sub(0.5).mul(2 * STRIPE).mul(smoothstep(0.35, -0.35, middling.add(slow.mul(0.6)))).mul(fresh).mul(smoothstep(80, 25, far)).add(1) : float(1);
  return vec3(...LAWN_TONE).mul(dry).mul(lush).mul(worn).mul(even).mul(stripe) as unknown as V3;
};

export interface LawnContext {
  plan: HomePlan; features: TierFeatures; ground(x: number, z: number): number; sky: SkyUniforms; lights: LightsNode; /** Triangles all grass may take. */ budget: number;
  /** `createDetailTexture` with the picture `tuft`. */ detail: Texture; cut?: Cut | undefined; winter?: WinterState | null | undefined;
}

type Triple = readonly [number, number, number];
/** Colors of a lawn at the foot and the tip of a blade, as factors on that of the ground. */
const LAWN = { foot: [0.5, 0.56, 0.44], tip: [1.36, 1.38, 1.0], mean: SPECS.lawn.color } as const satisfies Record<string, Triple>;
/**
 * What a tuft is like, by kind of tall grass. Metres and radians: how far its blades stand apart at the root, how far they lean and curl over,
 * and how wide they are; `leaf` is their length against that of the stalks, `broad` the width of the whole tuft against its height.
 */
interface Kind { root: number; lean: number; curl: number; wide: number; leaf: number; stalks: number; broad: number; /** Colors of fresh and of dry leaves, and of the heads. */ fresh: Triple; dry: Triple; head: Triple; /** Share of tufts that are dry. */ parched: number }
const TALL: Record<Exclude<GrassPatch['kind'], 'lawn'>, Kind> = {
  meadow: { root: 0.1, lean: 0.5, curl: 1, wide: 0.0032, leaf: 0.82, stalks: 2, broad: 1.15, fresh: [0.115, 0.16, 0.042], dry: [0.3, 0.25, 0.105], head: [0.36, 0.29, 0.15], parched: 0.35 },
  ornamental: { root: 0.045, lean: 0.75, curl: 1.4, wide: 0.0036, leaf: 0.74, stalks: 3, broad: 1.15, fresh: [0.17, 0.175, 0.07], dry: [0.36, 0.285, 0.142], head: [0.37, 0.29, 0.155], parched: 0.62 },
  reed: { root: 0.15, lean: 0.16, curl: 0.5, wide: 0.013, leaf: 0.94, stalks: 3, broad: 0.6, fresh: [0.12, 0.17, 0.05], dry: [0.3, 0.26, 0.12], head: [0.15, 0.085, 0.045], parched: 0.2 },
};
const KINDS = [TALL.meadow, TALL.ornamental, TALL.reed] as const;

/** Rows of a blade from its foot up, and a tip. x is the side, y the height, z the number of the blade. */
function bladeGeometry(rows: number, count: number): InstancedBufferGeometry {
  const position: number[] = [], index: number[] = [];
  for (let b = 0; b < count; b++) {
    const o = position.length / 3;
    for (let r = 0; r < rows; r++) position.push(-1, r / rows, b, 1, r / rows, b);
    position.push(0, 1, b);
    for (let r = 0; r < rows - 1; r++) { const a = o + r * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    index.push(o + rows * 2 - 2, o + rows * 2 - 1, o + rows * 2);
  }
  return instanced(position, index);
}
function cardGeometry(count: number): InstancedBufferGeometry {
  const position: number[] = [], index: number[] = [];
  for (let b = 0; b < count; b++) { const o = b * 4; position.push(-1, 0, b, 1, 0, b, 1, 1, b, -1, 1, b); index.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  return instanced(position, index);
}
function instanced(position: number[], index: number[]): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  g.setIndex(index);
  g.boundingSphere = new Sphere(new Vector3(), Infinity);
  g.instanceCount = 0;
  return g;
}

/** The grass of a home: lawns, and one more field for whatever stands tall. */
export class LawnField implements Disposable {
  readonly group = new Group();
  private readonly scope = new ResourceScope();
  private readonly fields: Field[] = [];

  constructor(context: LawnContext) {
    const { plan, features, budget, ground } = context, x = (plan.bounds.min[0] + plan.bounds.max[0]) / 2, z = (plan.bounds.min[2] + plan.bounds.max[2]) / 2, [low, tall] = [true, false].map((lawn) => plan.grass.filter((g) => (g.kind === 'lawn') === lawn && g.outline.length > 2)) as [GrassPatch[], GrassPatch[]], share = budget / (low.length > 0 && tall.length > 0 ? 2 : 1);
    if (low.length > 0) {
      const s = sward(features.grassDensity), source = new Source(context, grassMask(low, ground, features.materialSize, { x, z, reach: 48 })), shrink = uniform(s.full);
      this.add(source, new Field('lawn', source, s.tile, s.reach, share, shrink, s.full, [
        { geometry: bladeGeometry(s.rows[0], s.chunk), triangles: s.chunk * (s.rows[0] * 2 - 1), material: lawnMaterial(context, source, s, shrink as unknown as F), needs: (d, full) => (d < s.near ? chunksAt({ ...s, full }, d) : 0) },
        { geometry: bladeGeometry(s.rows[1], s.chunk), triangles: s.chunk * (s.rows[1] * 2 - 1), material: lawnMaterial(context, source, s, shrink as unknown as F), needs: (d, full) => (d < s.near ? 0 : chunksAt({ ...s, full }, d)) },
      ]));
    }
    if (tall.length > 0) {
      const t = tufts(features.grassDensity), source = new Source(context, grassMask(tall, ground, features.materialSize, { x, z, reach: 90 })), shrink = uniform(t.full);
      this.add(source, new Field('tall', source, t.tile, t.reach, share, shrink, t.full, [
        { geometry: bladeGeometry(t.rows, t.chunk), triangles: t.chunk * (t.rows * 2 - 1), material: tuftMaterial(context, source, t, shrink as unknown as F), needs: (d, full) => tuftsAt(t, full, d)[0] },
        { geometry: cardGeometry(t.cards), triangles: t.cards * 2, material: cardMaterial(context, source, t, shrink as unknown as F), needs: (d, full) => tuftsAt(t, full, d)[1] },
      ]));
    }
  }
  /** Triangles in the view last drawn. */
  get triangles(): number { return this.fields.reduce((sum, f) => sum + f.triangles, 0); }
  /** Lists what a camera will see of the grass, ahead of its draw and in no more than `room` triangles, and says how many it takes. */
  prepare(camera: Camera, room: number): number { for (const field of this.fields) field.select(camera, room / this.fields.length); return this.triangles; }
  /** Lifts the tall grass that stands higher than `above` by some metres, and leaves a share of it. */
  move(above: number, lift: number, there: number): void { for (const field of this.fields) field.move(above, lift, there); }
  dispose(): void { this.group.clear(); this.scope.dispose(); }

  private add(source: Source, field: Field): void {
    this.scope.own(source); this.scope.own(field);
    this.fields.push(field);
    this.group.add(...field.meshes);
  }
}

/** One of the forms a field is drawn in. `needs` says how many instances a tile takes at a distance, given how far every blade still stands. */
interface Layer { geometry: InstancedBufferGeometry; triangles: number; material: LeafMaterial; needs(distance: number, full: number): number }
const frustum = new Frustum(), matrix = new Matrix4(), box = new Box3();

/** Tiles of grass around the viewer, listed anew whenever the camera moves. */
class Field implements Disposable {
  readonly meshes: Mesh<InstancedBufferGeometry>[];
  triangles = 0;
  private readonly scope = new ResourceScope();
  private readonly tiles: Tile[];
  private readonly spots: InstancedBufferAttribute[];
  /** Instances of each form in the view. */
  private readonly counts: number[];
  private readonly order: { tile: Tile; far: number }[] = [];
  private readonly seen = new Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  private room = Infinity;
  private readonly aloft: Vector3;

  /** `shrink` is the distance up to which every blade stands: `full`, or less while the view holds more grass than the budget. */
  constructor(name: string, { mask, aloft: { value: aloft }, context: { features } }: Source, private readonly side: number, private readonly reach: number, private readonly budget: number, private readonly shrink: { value: number }, private readonly full: number, private readonly layers: readonly Layer[]) {
    this.tiles = tilesOf(mask, side);
    this.aloft = aloft;
    this.spots = layers.map(({ triangles, needs }) => new InstancedBufferAttribute(new Float32Array(3 * Math.ceil(Math.min(budget / triangles * 1.3 + 64, this.tiles.length * needs(0, Infinity) + this.tiles.length * needs(reach * 0.6, Infinity)))), 3));
    this.counts = layers.map(() => 0);
    this.meshes = layers.map(({ geometry, material }, i) => {
      this.scope.own(geometry); this.scope.own(material);
      this.spots[i]!.setUsage(DynamicDrawUsage);
      geometry.setAttribute('spot', this.spots[i]!);
      const mesh = new Mesh(geometry, material);
      mesh.name = `grass.${name}.${i}`;
      mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.raycast = () => undefined;
      mesh.layers.set(DETAIL_LAYER);
      mesh.onBeforeRender = (renderer, _scene, camera) => { this.select(camera); geometry.instanceCount = preparesOcclusion(renderer as unknown as WebGPURenderer, features) ? 0 : this.counts[i]!; };
      return mesh;
    });
  }

  move(above: number, lift: number, there: number): void {
    if (this.aloft.x === above && this.aloft.y === lift && this.aloft.z === there) return;
    this.aloft.set(above, lift, there);
    this.seen.elements.fill(0);
  }

  dispose(): void { this.scope.dispose(); }

  /** Lists the tiles in view, each with as many blades as its distance calls for. */
  select(camera: Camera, room = this.room): void {
    // A room's reflections are too coarse to show blades.
    if (camera.parent?.type === 'CubeCamera') { this.counts.fill(0); this.seen.elements.fill(0); return; }
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const most = Math.min(this.budget, this.room = room);
    if (this.seen.equals(matrix) && this.triangles <= most) return;
    this.seen.copy(matrix);
    frustum.setFromProjectionMatrix(matrix, camera.coordinateSystem, (camera as unknown as { reversedDepth?: boolean }).reversedDepth ?? false);
    const { side, order, shrink, aloft } = this, e = camera.matrixWorld.elements, x = e[12]!, y = e[13]!, z = e[14]!;
    order.length = 0;
    for (const tile of this.tiles) {
      const y0 = tile.y0 > aloft.x ? tile.y0 + aloft.y : tile.y0, y1 = tile.y1 > aloft.x ? tile.y1 + aloft.y : tile.y1;
      const x0 = tile.x * side, z0 = tile.z * side, dx = Math.max(x0 - x, 0, x - x0 - side), dz = Math.max(z0 - z, 0, z - z0 - side), dy = Math.max(y0 - y, 0, y - y1 - tile.tall), far = Math.hypot(dx, dy, dz);
      if (far > this.reach || (aloft.z === 0 && tile.y0 > aloft.x)) continue;
      box.min.set(x0 - tile.tall * 0.6, y0 - 0.05, z0 - tile.tall * 0.6); box.max.set(x0 + side + tile.tall * 0.6, y1 + tile.tall * 1.4, z0 + side + tile.tall * 0.6);
      if (frustum.intersectsBox(box)) order.push({ tile, far });
    }
    order.sort((a, b) => a.far - b.far);
    // Blades shrink and grow with this distance, so it may change from one frame to the next without a jump.
    shrink.value = Math.min(this.full, shrink.value * 1.01);
    const all = (): number => this.layers.reduce((sum, { triangles, needs }) => sum + triangles * order.reduce((n, { far }) => n + needs(far, shrink.value), 0), 0);
    for (let tries = 0, sum = all(); sum > most && tries < 8; tries++) { shrink.value = Math.max(this.full * LEAST, shrink.value * Math.min(0.97, Math.sqrt(most / sum))); sum = all(); }
    this.triangles = 0;
    this.layers.forEach(({ triangles, needs }, i) => {
      const spots = this.spots[i]!, words = spots.array as Float32Array, room = words.length / 3;
      let count = 0;
      for (const { tile, far } of order) for (let c = 0, n = needs(far, shrink.value); c < n && count < room; c++, count++) { words[count * 3] = tile.x; words[count * 3 + 1] = tile.z; words[count * 3 + 2] = c; }
      this.triangles += count * triangles;
      this.counts[i] = count;
      spots.clearUpdateRanges();
      if (count > 0) { spots.addUpdateRange(0, count * 3); spots.needsUpdate = true; }
    });
  }
}

/** What the shaders of a field read: where grass grows, and which hash belongs to which blade. */
class Source implements Disposable {
  /** Grass on ground higher than x is lifted by y metres, and z is the share of it that is there. */
  readonly aloft = uniform(new Vector3(1e6, 0, 1));
  private readonly map: DataTexture;
  constructor(readonly context: LawnContext, readonly mask: GrassMask) { this.map = maskTexture(mask); }
  dispose(): void { this.map.dispose(); }

  /** Blade or tuft `number` of the `count` on the instance's tile: its own hash, and where it stands. */
  stand(number: F, tile: number): { key: U; at: V2 } {
    const spot = attribute<'vec3'>('spot', 'vec3'), own = keyOf(int(spot.x), int(spot.y), this.context.plan.seed).toVar() as unknown as U, key = hashNode(own.bitXor(uint(number).mul(uint(0x9e3779b1))) as unknown as U).toVar() as unknown as U, luck = lots(key);
    const at = spot.xy.add(fract(vec2(...SPREAD).mul(number).add(vec2(chance(own.add(uint(1)) as unknown as U), chance(own.add(uint(2)) as unknown as U))).add(vec2(luck(1), luck(2)).sub(0.5).mul(0.9).div(number.add(1).sqrt())))).mul(tile).toVar() as unknown as V2;
    return { key, at };
  }
  /** Whether a plane that opens the home has cut off what is there. */
  cutOff(place: V3): Node<'bool'> { return this.context.cut ? cutOff(this.context.cut, place) : bool(false); }
  /** What the mask says of a place. */
  read(at: V2): { cover: F; ground: F; height: F; kind: F; density: F } {
    const { x, z, w, h, texel } = this.mask, size = vec2(w, h), uv = at.sub(vec2(x, z)).div(size.mul(texel)), here = (texture(this.map, uv as unknown as V2).level(float(0)) as unknown as V4).toVar();
    // The kind is not a quantity to blend, so it comes from the middle of a texel. Neither is a step in the ground: nothing grows on the way from a raised bed to the lawn below it.
    const middle = (texture(this.map, floor(uv.mul(size)).add(0.5).div(size) as unknown as V2).level(float(0)) as unknown as V4).toVar(), exact = middle.w, kind = floor(exact).toVar(), even = here.y.sub(middle.y).abs().lessThan(texel * 0.45);
    return { cover: select(even, here.x, float(0)) as unknown as F, ground: here.y as unknown as F, height: here.z as unknown as F, kind: kind as unknown as F, density: exact.sub(kind).mul(2) as unknown as F };
  }
}
/** The random numbers of one blade or tuft. */
const lots = (key: U) => (n: number): F => chance(key.add(uint(n)) as unknown as U);
/** Metres a pixel spans at a distance. */
const pixelAt = (far: F): F => far.mul(2).div((cameraProjectionMatrix as unknown as { element(i: number): V4 }).element(1).y.mul(screenSize.y)) as unknown as F;

/** Blades on a square metre from which on they hide each other's dark feet. */
const DENSE = 5000;
function lawnMaterial(context: LawnContext, source: Source, s: Sward, full: F): LeafMaterial {
  const { plan, lights } = context;
  const { tile, chunk, reach, width } = s, blades = bladesOf(s), thick = Math.min(1, s.density / DENSE), material = new LeafMaterial({ side: DoubleSide, metalness: 0 }), lot = plan.ground.kind === 'lot' && plan.ground.cover === 'lawn' ? plan.ground : null, lanes = (at: V2): F | null => (lot ? (lot.street === 'E' || lot.street === 'W' ? at.y : at.x) as unknown as F : null);
  const paint = varyingProperty('vec4', 'vPaint') as unknown as V4, facing = varyingProperty('vec3', 'vFacing') as unknown as V3, foot = varyingProperty('vec4', 'vFoot') as unknown as V4;
  material.name = 'grass.lawn';
  material.grown = true;
  material.positionNode = Fn((builder: NodeBuilder) => {
    const y = positionGeometry.y, side = positionGeometry.x, number = attribute<'vec3'>('spot', 'vec3').z.mul(chunk).add(positionGeometry.z).toVar() as unknown as F, { key, at } = source.stand(number, tile), luck = lots(key), here = source.read(at);
    const base = vec3(at.x, here.ground, at.y).toVar() as unknown as V3, away = base.sub(cameraPosition).toVar(), far = away.length().toVar() as unknown as F, flat = away.xz.length().toVar();
    // Blades leave one by one with distance, the last-numbered first; each shrinks into the ground before it goes.
    const thin = full.div(far.max(1e-3)).min(1).toVar(), share = thin.mul(thin).mul(float(reach).sub(far).div(reach * 0.45).clamp(0, 1)).toVar(), rank = number.add(0.5).div(blades), stands = share.mul(1 + SHRINK).sub(rank).div(share.mul(SHRINK).add(1e-4)).clamp(0, 1);
    const patch = patchinessNode(at).toVar(), covered = smoothstep(0.5, 0.95, here.cover).toVar(), grows = luck(4).lessThan(covered.mul(here.density.min(1))), low = smoothstep(0.6, 1.8, cameraPosition.y.sub(here.ground)).oneMinus().toVar(), short = mix(float(1), smoothstep(0.12, 0.35, far), low);
    const h = select(grows, here.height.mul(luck(5).mul(0.36).add(0.74)).mul(patch.mul(0.22).add(0.89)).mul(stands).mul(covered.mul(0.4).add(0.6)).mul(short).mul(context.winter ? context.winter.bare(at, here.height) : 1), float(0)).toVar();
    // The widest that keeps a blade above a pixel; thinner ones would sparkle.
    const broad = luck(6).mul(0.4).add(0.8).mul(width).div(thin.max(float(s.full).div(far).min(1).div(WIDEST))).max(pixelAt(far).mul(0.9)).toVar();
    const turn = luck(7).mul(2 * Math.PI), across = vec2(cos(turn), sin(turn)).toVar(), push = smoothstep(0, 0.7, flat).oneMinus().mul(low).mul(0.9).toVar(), lead = mix(vec2(across.y.negate(), across.x), away.xz.div(flat.max(1e-3)), push.min(1)).toVar();
    const up = y.mul(y), lean = luck(8).mul(0.5).add(0.12).add(push).mul(up).toVar(), wide = up.mul(-0.55).add(1).mul(broad).mul(0.5).mul(side);
    const still = base.add(vec3(across.x.mul(wide).add(lead.x.mul(lean).mul(h)), y.mul(h).mul(lean.min(1).mul(-0.28).add(1)).sub(0.008), across.y.mul(wide).add(lead.y.mul(lean).mul(h)))).toVar() as unknown as V3;
    // Light from tip to foot, straw among the green, and what the whole lawn does at this spot. Where few stand or are left, and on its way out, a blade takes the ground's tone.
    const flatter = smoothstep(2.2, reach * 0.7, far).mul(0.85).max(share.mul(thick).oneMinus()).max(stands.oneMinus()).toVar(), tone = mix(y, float(0.52).add(y.mul(0.2)), flatter), dried = smoothstep(0.5, 0.8, patch).mul(0.45).max(select(luck(11).lessThan(0.07), float(0.95), float(0)));
    const green = vec3(...LAWN.mean).mul(mix(vec3(...LAWN.foot), vec3(...LAWN.tip), tone)).mul(lawnTone(at, lanes(at), far)).mul(luck(9).sub(0.5).mul(flatter.mul(-0.28).add(0.44)).add(1)).toVar();
    paint.assign(vec4(mix(green, green.mul(vec3(1.55, 1.12, 0.66)), dried.mul(tone.mul(0.6).add(0.4))), mix(float(0.42), float(1), mix(y, float(1), flatter))));
    // Each blade leans its own way, which shows less where several share a pixel.
    const tilt = mix(float(-0.55), float(-0.08), flatter);
    facing.assign(cameraViewMatrix.mul(vec4(vec3(lead.x.mul(tilt).add(across.x.mul(side).mul(0.3)), 1, lead.y.mul(tilt).add(across.y.mul(side).mul(0.3))), 0)).xyz);
    foot.assign(vec4(base.x, base.y.add(0.04), base.z, y));
    return swayed(builder, still, h.mul(up).mul(0.3).toVar() as unknown as F);
  })() as unknown as V3;
  const seen = within(paint), y = within(foot).w, white = context.winter ? context.winter.onLeaves(y.mul(0.35).add(0.7) as unknown as F, true) : null;
  material.colorNode = white ? context.winter!.blanched(context.winter!.dormant(seen.rgb as unknown as V3), white) : seen.rgb;
  material.aoNode = seen.a;
  material.normalNode = facing.normalize();
  material.roughnessNode = float(0.78);
  material.passed = seen.rgb.mul(vec3(1.2, 1.3, 0.5)).mul(y.mul(y)).mul(0.9) as unknown as V3;
  material.receivedShadowPositionNode = foot.xyz.add(context.sky.lightDirection.mul(0.06)) as unknown as V3;
  material.lightsNode = lights;
  softenOcclusion(material);
  return material;
}

/** What the blades and the card of a tuft share: its place, its size and its colors. */
function tuftNode(source: Source, { count, tile }: Tufts, number: F) {
  const { key, at } = source.stand(number, tile), luck = lots(key), here = source.read(at), patch = patchinessNode(at).toVar(), covered = smoothstep(0.35, 0.8, here.cover).toVar();
  const by = (of: (k: Kind) => number): F => { const [a, b, c] = KINDS.map(of) as [number, number, number]; return select(here.kind.lessThan(1.5), float(a), select(here.kind.lessThan(2.5), float(b), float(c))) as unknown as F; };
  const color = (of: (k: Kind) => Triple): V3 => { const [a, b, c] = KINDS.map(of) as [Triple, Triple, Triple]; return select(here.kind.lessThan(1.5), vec3(...a), select(here.kind.lessThan(2.5), vec3(...b), vec3(...c))) as unknown as V3; };
  const { aloft } = source, up = here.ground.greaterThan(aloft.x).toVar(), gone = up.and(source.cutOff(vec3(at.x, here.ground, at.y) as unknown as V3));
  const root = vec3(at.x, here.ground.add(select(up, aloft.y, float(0))), at.y).toVar() as unknown as V3, size = select(luck(3).lessThan(covered.mul(here.density.min(1))).and(number.lessThan(count)).and(gone.not()), here.height.mul(luck(5).mul(0.42).add(0.66)).mul(patch.mul(0.34).add(0.83)).mul(covered.mul(0.35).add(0.65)), float(0)).mul(select(up, aloft.z, float(1))).toVar() as unknown as F;
  // Tufts are green or dry as a whole, more of them dry where the ground is.
  const dry = smoothstep(-0.18, 0.18, by((k) => k.parched).add(patch.sub(0.5).mul(0.7)).sub(luck(6))).toVar(), leaf = mix(color((k) => k.fresh), color((k) => k.dry), dry).mul(luck(7).mul(0.3).add(0.85)).toVar() as unknown as V3;
  return { key, root, size, by, leaf, dry, head: color((k) => k.head) };
}

/** Blades of tall grass close by, each an arc that leans out of its tuft and curls over. The first few are stalks with a head. */
function tuftMaterial(context: LawnContext, source: Source, t: Tufts, full: F): LeafMaterial {
  const { count, blades, chunk } = t, near = full.mul(t.near / t.full), material = new LeafMaterial({ side: DoubleSide, metalness: 0 }), paint = varyingProperty('vec4', 'vPaint') as unknown as V4, facing = varyingProperty('vec4', 'vFacing') as unknown as V4;
  material.name = 'grass.tufts';
  material.grown = true;
  material.positionNode = Fn((builder: NodeBuilder) => {
    const number = attribute<'vec3'>('spot', 'vec3').z.mul(chunk).add(positionGeometry.z).toVar(), rank = floor(number.div(count)).toVar(), { key, root, size, by, leaf, dry, head } = tuftNode(source, t, number.sub(rank.mul(count)).toVar() as unknown as F);
    const luck = lots(hashNode(key.bitXor(uint(rank).mul(uint(0x85ebca6b))) as unknown as U).toVar() as unknown as U), stalk = rank.lessThan(by((k) => k.stalks)).toVar(), spread = luck(2).sqrt().toVar(), turn = luck(1).mul(2 * Math.PI).toVar(), side = positionGeometry.x;
    const base = root.add(vec3(cos(turn), 0, sin(turn)).mul(spread).mul(by((k) => k.root))).toVar(), far = base.sub(cameraPosition).length().toVar() as unknown as F;
    const thin = full.div(far.max(1e-3)).min(1).toVar(), share = thin.mul(thin).mul(smoothstep(near.mul(HANDOVER.blades[0]), near.mul(HANDOVER.blades[1]), far).oneMinus()).toVar(), stands = share.mul(1 + SHRINK).sub(rank.add(0.5).div(blades)).div(share.mul(SHRINK).add(1e-4)).clamp(0, 1);
    const long = size.mul(select(stalk, luck(5).mul(0.22).add(0.84), luck(5).mul(0.45).add(0.62).mul(spread.mul(-0.2).add(1)).mul(by((k) => k.leaf)))).mul(stands).toVar();
    // Rows of a stalk crowd toward its head.
    const y = select(stalk, positionGeometry.y.mul(1.56).min(positionGeometry.y.mul(0.44).add(0.56)), positionGeometry.y).toVar();
    const start = select(stalk, luck(6).mul(0.24), spread.mul(0.85).add(0.15).mul(luck(6).mul(0.7).add(0.5)).mul(by((k) => k.lean))), curl = select(stalk, luck(8).mul(0.45).add(0.05), luck(8).mul(1.1).add(0.3).mul(by((k) => k.curl))).toVar(), now = start.add(curl.mul(y)).toVar();
    const way = turn.add(luck(7).sub(0.5).mul(1.6)), out = vec3(cos(way), 0, sin(way)).toVar(), rise = sin(now).sub(sin(start)).div(curl), drift = cos(start).sub(cos(now)).div(curl), spine = base.add(out.mul(drift.mul(long))).add(vec3(0, rise.mul(long).sub(0.01), 0)).toVar();
    // Blades turn their width to the viewer, as thin ones seem to.
    const along = out.mul(sin(now)).add(vec3(0, cos(now), 0)).toVar(), across = cross(along, cameraPosition.sub(spine)).normalize().toVar(), profile = select(stalk, select(y.greaterThan(0.72), y.sub(0.72).mul(3.6).min(1).mul(0.75).add(0.45), float(0.42)), y.pow(1.7).mul(-0.75).add(1));
    const broad = by((k) => k.wide).mul(luck(9).mul(0.5).add(0.75)).mul(profile).div(thin.max(float(t.full).div(far).min(1).div(WIDEST))).max(pixelAt(far).mul(0.7)).mul(stands.mul(3).min(1)).mul(0.5).toVar(), still = spine.add(across.mul(side.mul(broad))).toVar() as unknown as V3;
    const tone = mix(float(0.5), float(1.12), y.sqrt()).mul(luck(10).mul(0.5).add(0.75)), straw = luck(11).lessThan(dry.mul(0.25).add(0.12)), blade = select(straw, leaf.mul(vec3(1.35, 1.12, 0.95)), leaf);
    paint.assign(vec4(select(stalk, mix(leaf, head, smoothstep(0.3, 0.75, y)), blade).mul(tone), mix(float(0.3), float(1), y.mul(1.5).min(1))));
    facing.assign(vec4(cameraViewMatrix.mul(vec4(out.mul(cos(now).mul(-0.35)).add(vec3(0, sin(now).mul(0.4).add(0.6), 0)).add(across.mul(side.mul(0.4))), 0)).xyz, y));
    return swayed(builder, still, long.mul(y.mul(y)).mul(0.36).toVar() as unknown as F);
  })() as unknown as V3;
  return finished(context, source, material, paint, facing);
}

/** The same tufts farther off, as pictures on cards that turn to the viewer and lean back when seen from above. */
function cardMaterial(context: LawnContext, source: Source, t: Tufts, full: F): LeafMaterial {
  const { count, cards, reach } = t, near = full.mul(t.near / t.full), smooth = context.features.screenSpace === null, material = new LeafMaterial({ side: DoubleSide, metalness: 0 }), paint = varyingProperty('vec4', 'vPaint') as unknown as V4, facing = varyingProperty('vec4', 'vFacing') as unknown as V4, spot = varyingProperty('vec4', 'vSpot') as unknown as V4, aside = varyingProperty('vec3', 'vAside') as unknown as V3;
  material.name = 'grass.cards';
  material.grown = true;
  material.positionNode = Fn((builder: NodeBuilder) => {
    const number = attribute<'vec3'>('spot', 'vec3').z.mul(cards).add(positionGeometry.z).toVar() as unknown as F, { key, root, size, by, leaf } = tuftNode(source, t, number), luck = lots(key), eye = cameraPosition.sub(root).toVar(), far = eye.length().toVar(), sight = eye.div(far).toVar(), y = positionGeometry.y;
    // Toward the end tufts leave one by one, and those that stay grow a little to close the gaps.
    const leaves = far.sub(reach * LEAVING).div(reach * (1 - LEAVING)).clamp(0, 1).toVar(), stands = leaves.oneMinus().mul(1 + SHRINK).sub(number.add(0.5).div(count)).div(SHRINK).clamp(0, 1), tall = size.mul(stands).mul(leaves.mul(0.3).add(1.08)).toVar();
    const across = vec3(sight.z, 0, sight.x.negate()).normalize().toVar(), level = cross(sight, across), upward = mix(vec3(0, 1, 0), level, smoothstep(0.1, 0.85, sight.y).mul(0.8)).add(across.mul(luck(13).sub(0.5).mul(0.35))).normalize().toVar();
    const still = root.add(across.mul(positionGeometry.x.mul(tall).mul(0.5).mul(by((k) => k.broad)))).add(upward.mul(y.mul(tall))).sub(vec3(0, 0.015, 0)).toVar() as unknown as V3, flip = select(luck(14).lessThan(0.5), float(-1), float(1));
    paint.assign(vec4(leaf.mul(mix(float(0.52), float(1.14), y.sqrt())), mix(float(0.36), float(1), y.mul(1.7).min(1))));
    spot.assign(vec4(positionGeometry.x.mul(flip).mul(0.5).add(0.5), y, select(luck(15).lessThan(0.6), float(pictureLayer('tuft', false)), float(pictureLayer('tuft', true))), smoothstep(near.mul(HANDOVER.cards[0]), near.mul(HANDOVER.cards[1]), far)));
    facing.assign(vec4(cameraViewMatrix.mul(vec4(vec3(sight.x.mul(0.35), 0.85, sight.z.mul(0.35)), 0)).xyz, y));
    aside.assign(cameraViewMatrix.mul(vec4(across.mul(flip), 0)).xyz);
    return swayed(builder, still, tall.mul(y.mul(y)).mul(0.36).toVar() as unknown as F);
  })() as unknown as V3;
  const seen = (texture(context.detail, spot.xy) as unknown as { depth(layer: unknown): V4 & { toVar(): V4 } }).depth(spot.z.add(0.5).toInt()).toVar(), at = spot.xy.mul(256), wide = at.dFdx().length().max(at.dFdy().length()).max(1).toVar();
  // Blades thinner than a pixel fade into the air around them; the finer the picture gets, the more of that is given back. The picture repeats, so its last row before the top already holds some of the foot.
  const alpha = seen.a.mul(wide.log2().mul(0.42).add(1.15)).mul(spot.y.oneMinus().mul(256 * 0.7).div(wide).clamp(0, 1)) as unknown as F, grain = smooth ? interleavedGradientNoise(screenCoordinate.xy) : restless(), cover = coverOf(alpha).toVar(), there = spot.w.greaterThan(grain);
  finished(context, source, material, vec4(paint.rgb.mul(seen.r.mul(2)), paint.a) as unknown as V4, vec4(facing.xyz.add(aside.mul(seen.y.sub(0.5).mul(1.6))), facing.w) as unknown as V4);
  material.maskNode = there.and(smooth ? cover.greaterThan(0.04) : alpha.greaterThan(grain.mul(0.8).add(0.1))) as unknown as typeof material.maskNode;
  if (smooth) coverSamples(material, cover);
  return material;
}

/** What tall grass does with light. `facing.w` is the height along the blade. */
function finished(context: LawnContext, { aloft }: Source, material: LeafMaterial, paint: V4, facing: V4): LeafMaterial {
  const seen = within(paint);
  material.colorNode = seen.rgb;
  material.aoNode = seen.a;
  material.normalNode = facing.xyz.normalize();
  material.roughnessNode = float(0.7);
  material.passed = seen.rgb.mul(vec3(1.2, 1.12, 0.72)).mul(within(facing).w.mul(0.75).add(0.25)) as unknown as V3;
  material.receivedShadowPositionNode = positionWorld.add(context.sky.lightDirection.mul(0.1)).sub(vec3(0, select(positionWorld.y.greaterThan(aloft.x), aloft.y, float(0)), 0)) as unknown as V3;
  material.lightsNode = context.lights;
  material.unknown = context.features.screenSpace === null;
  return material;
}

function maskTexture({ w, h, data }: GrassMask): DataTexture {
  const texels = new Uint16Array(data.length);
  for (let i = 0; i < texels.length; i++) texels[i] = DataUtils.toHalfFloat(data[i]!);
  const map = new DataTexture(texels, w, h, RGBAFormat, HalfFloatType);
  map.name = 'grass.mask';
  map.minFilter = map.magFilter = LinearFilter; map.wrapS = map.wrapT = ClampToEdgeWrapping;
  map.needsUpdate = true;
  return map;
}
