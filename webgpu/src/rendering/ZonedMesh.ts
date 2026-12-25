import { Box3, Frustum, Matrix4, Mesh, NodeMaterial, Vector3, type BufferGeometry, type Camera, type Material, type NodeBuilder, type PerspectiveCamera, type Scene } from 'three/webgpu';
import type { BatchRange, PlanRoom } from '../scene/plan';
import { AFTER, LOOSE, LOT, Lookout, SETUP, type PortalPlan } from '../scene/portals';
import { OPEN_SKY } from './tsl/zoneLighting';

type Vec3 = [number, number, number];

/** Zones drawn before the others, by distance. The rest keep the order of the buffer, where neighbours join into one draw. */
const FIRST = 3;

/** Tells the parts of zones apart, in the order in which they lie in a buffer. */
export const keyOf = ({ zone, part }: Pick<BatchRange, 'zone' | 'part'>): number => (part === LOOSE ? zone : (zone + 1) * 128 + part);
const isLoose = (key: number): boolean => key < 128;

/** Which zones a camera can see: those in its picture and, in a closed home, only what shows through the gaps between the rooms. Every mesh of a home asks for the same camera in turn, so the answer is worked out once. */
export class Sight {
  private readonly boxes: { zone: number; /** The room that has to be seen for it, or the garden; null for what may be seen without. */ place: number | null; /** Beyond the lot. */ far: boolean; /** Drawn only while the Core is being set up, or only when it is not. */ when: boolean | null; box: Box3; min: Vec3; max: Vec3; away: number }[];
  /** What the viewer sees through the gaps, and what a mirror does in front of them. */
  private readonly direct: Lookout | null = null;
  private readonly mirrored: Lookout | null = null;
  private readonly eye = new Vector3();
  /** Seen zones for solid surfaces: the nearest few, then the others. */
  private solid: number[] = [];
  /** Seen zones for panes, from far to near. */
  private clear: number[] = [];
  private readonly view = new Matrix4();
  private readonly last = new Matrix4();
  private readonly frustum = new Frustum();
  private camera: Camera | null = null;
  /** Metres that everything stands above its place. */
  lift = 0;
  /** Leaves out what lies beyond the lot. */
  private near = false;
  private setup = false;
  private readonly raise = new Matrix4();
  private readonly from = new Matrix4();

  /** `gaps`: those between the rooms of a closed home, past which nothing else is drawn. */
  constructor(ranges: Iterable<BatchRange>, closed: { rooms: readonly PlanRoom[]; gaps: PortalPlan } | null = null) {
    if (closed) { this.direct = new Lookout(closed.gaps, closed.rooms); this.mirrored = new Lookout(closed.gaps, closed.rooms); }
    const boxes = new Map<number, Sight['boxes'][number]>(), all = [...ranges], lot = all.some(({ zone, part }) => zone === OPEN_SKY && part === LOT);
    for (const range of all) {
      const zone = keyOf(range), known = boxes.get(zone), { box } = known ?? { box: new Box3() };
      box.expandByPoint(new Vector3(...range.bounds.min)).expandByPoint(new Vector3(...range.bounds.max));
      if (!known) boxes.set(zone, { zone, place: !closed || range.part === LOOSE ? null : closed.rooms[range.zone]?.indoor ? range.zone : closed.rooms.length, far: lot && range.zone === OPEN_SKY && range.part !== LOT && range.part !== LOOSE, when: range.part === SETUP ? true : range.part === AFTER ? false : null, box, min: [0, 0, 0], max: [0, 0, 0], away: 0 });
    }
    this.boxes = [...boxes.values()];
    for (const { box, min, max } of this.boxes) { box.min.toArray(min); box.max.toArray(max); }
  }

  get alone(): boolean { return this.near; }
  /** Draws the home and its lot without all that lies around them, or everything again. */
  set alone(on: boolean) { this.near = on; this.camera = null; }

  /** Draws what lies about while the Core is being set up, in place of what stands there later. */
  set unpacking(on: boolean) { this.setup = on; this.camera = null; }

  look(camera: Camera, panes: boolean): readonly number[] {
    this.view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (this.lift !== 0) this.view.multiply(this.raise.makeTranslation(0, this.lift, 0));
    if (camera === this.camera && this.view.equals(this.last)) return panes ? this.clear : this.solid;
    this.camera = camera;
    this.last.copy(this.view);
    this.frustum.setFromProjectionMatrix(this.view, camera.coordinateSystem, camera.reversedDepth);
    this.eye.setFromMatrixPosition(camera.matrixWorld);
    this.eye.y -= this.lift;
    for (const place of this.boxes) place.away = place.box.distanceToPoint(this.eye);
    this.boxes.sort((a, b) => a.away - b.away || a.zone - b.zone);
    const gaps = this.through(camera), seen = this.boxes.filter(({ box, place, far, when, min, max }) => !(far && this.near) && (when === null || when === this.setup) && this.frustum.intersectsBox(box) && (!gaps || place === null || gaps.shows(place, min, max))).map(({ zone }) => zone);
    const first = seen.filter((zone) => !isLoose(zone)).slice(0, FIRST);
    this.solid = [...first, ...seen.filter((zone) => !first.includes(zone)).sort((a, b) => a - b)];
    this.clear = seen.reverse();
    return panes ? this.clear : this.solid;
  }

  /** What the gaps let a camera see, or null for one without a place to look from, such as the sun's. */
  private through(camera: Camera): Lookout | null {
    const { direct, mirrored, eye } = this;
    if (!direct || !mirrored || !(camera as PerspectiveCamera).isPerspectiveCamera) return null;
    const viewer = camera.userData.mirrors as Camera | undefined;
    if (!viewer) { direct.look(this.view.elements, eye.x, eye.y, eye.z); return direct; }
    const [, , , , , , , , , , , , x, y, z] = viewer.matrixWorld.elements;
    direct.look(this.from.multiplyMatrices(viewer.projectionMatrix, viewer.matrixWorldInverse).elements, x!, y!, z!);
    mirrored.look(this.view.elements, eye.x, eye.y, eye.z, direct);
    return mirrored;
  }
}

/**
 * A mesh that holds many zones and draws only those in sight: one object, one pipeline and one set of bindings, with a range of the index
 * buffer per zone. It uses the renderer's path for batched meshes without their per-vertex matrix lookups. The nearest zone comes first, so its
 * walls hide the rooms behind them before those are shaded; panes are drawn from the back instead, as they are seen through.
 */
export class ZonedMesh extends Mesh {
  /** Read by the renderer; switched off while a shader is built, see below. */
  isBatchedMesh = true;
  readonly _colorsTexture = null;
  readonly _matricesTexture = { id: 0, version: 0 };
  readonly _indirectTexture = { version: 0 };
  readonly _multiDrawBytesPerElement: number;
  readonly _multiDrawStarts: Int32Array;
  readonly _multiDrawCounts: Int32Array;
  readonly _mergedDrawStarts: Int32Array;
  readonly _mergedDrawCounts: Int32Array;
  readonly _mergedDrawInstanceCounts: Int32Array;
  _multiDrawCount = 0;
  _mergedDrawCount = 0;
  private readonly byZone = new Map<number, BatchRange[]>();

  /** `ranges` in the order of the index buffer. */
  constructor(geometry: BufferGeometry, material: Material, ranges: readonly BatchRange[], private readonly sight: Sight) {
    super(geometry, material);
    this._multiDrawBytesPerElement = geometry.index!.array.BYTES_PER_ELEMENT;
    this._multiDrawStarts = this._mergedDrawStarts = new Int32Array(ranges.length);
    this._multiDrawCounts = this._mergedDrawCounts = new Int32Array(ranges.length);
    this._mergedDrawInstanceCounts = new Int32Array(ranges.length).fill(1);
    for (const range of ranges) {
      const zone = keyOf(range), here = this.byZone.get(zone);
      if (here) here.push(range); else this.byZone.set(zone, [range]);
    }
  }

  override onBeforeRender = (_renderer: unknown, _scene: Scene, camera: Camera): void => {
    const { _multiDrawStarts: starts, _multiDrawCounts: counts } = this;
    let n = 0, end = -1;
    for (const zone of this.sight.look(camera, (this.material as Material).transparent)) for (const { start, count } of this.byZone.get(zone) ?? []) {
      // Neighbours in the buffer join into one draw.
      if (start === end) counts[n - 1]! += count;
      else { starts[n] = start * this._multiDrawBytesPerElement; counts[n++] = count; }
      end = start + count;
    }
    this._multiDrawCount = this._mergedDrawCount = n;
  };
}

/** A zoned mesh has no matrices to look up, so its shaders are built as for a plain mesh. */
const setupPosition = NodeMaterial.prototype.setupPosition;
NodeMaterial.prototype.setupPosition = function (this: NodeMaterial, builder: NodeBuilder) {
  const { object } = builder;
  if (!(object instanceof ZonedMesh)) return setupPosition.call(this, builder);
  object.isBatchedMesh = false;
  try { return setupPosition.call(this, builder); } finally { object.isBatchedMesh = true; }
};
