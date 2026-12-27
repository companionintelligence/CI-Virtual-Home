import { DetachedBindMode, BufferAttribute, BufferGeometry, InstancedBufferAttribute, LinearMipmapLinearFilter, Matrix4, Bone, NoColorSpace, Skeleton, SkinnedMesh, Sphere, SRGBColorSpace, Texture, Vector3, type Material } from 'three/webgpu';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { openGlb } from './glb';
import type { Pictures } from './figureMaterial';
import { COUNT, JOINTS, PARENT, times, type Quat, type Rig } from './rig';
import type { Vec3 } from '../scene/geometry/MeshBuilder';

/** Every shape that a face can take on, from 0 to 1. Several add up. */
export type Shape = 'blinkL' | 'blinkR' | 'lower' | 'wide' | 'squint' | 'frown' | 'raise' | 'worry' | 'smile' | 'cheek' | 'press' | 'jaw' | 'PP' | 'FF' | 'DD' | 'CH' | 'SS' | 'aa' | 'E' | 'O' | 'U';
interface Extras { height: number; ankle: number; heel: number; tip: number; eyes: number; reach: number; lively: number; shapes: { names: Shape[]; counts: number[]; places: number; moves: number } }

/** What a body measures, in metres: its height, from the ankle down to the ground, back to the heel and on to the tip of the shoe, and from the ground to the eyes. */
export type Measures = Pick<Extras, 'height' | 'ankle' | 'heel' | 'tip' | 'eyes'>;

/** Bones that nobody asks: the matrices are written straight into the skeleton. */
const BONES = Array.from({ length: COUNT }, () => new Bone()), INVERSES = BONES.map(() => new Matrix4());
/** A skeleton whose matrices come from a `Rig`. */
class Bare extends Skeleton {
  readonly next = new Float32Array(COUNT * 16);
  constructor() { super(BONES, INVERSES); }
  /** Called by the renderer once a frame, after it has put the last ones aside for the motion of the picture. */
  override update(): void { this.boneMatrices?.set(this.next); if (this.boneTexture) this.boneTexture.needsUpdate = true; }
}

/** One figure as the graphics card has it: one mesh and one material. */
export class Body implements Disposable {
  readonly mesh: SkinnedMesh;
  readonly pictures: Pictures;
  readonly measures: Measures;
  /** From joint to joint at rest. */
  readonly offsets = new Float32Array(COUNT * 3);
  /** The turn of each joint at rest, facing south with the arms held out. */
  readonly rest: readonly Quat[];
  private readonly skeleton = new Bare();
  private readonly scope = new ResourceScope();
  /** Turn and place that lead from the frame of the body at rest to that of each joint. */
  private readonly inverse: Float32Array;
  private readonly still: Int16Array;
  private readonly places: BufferAttribute;
  private readonly shapes: ReadonlyMap<Shape, { at: Uint32Array; by: Int16Array }>;
  private readonly weights = new Map<Shape, number>();
  private readonly shown = new Map<Shape, number>();
  private readonly lively: number;
  private readonly paint: InstancedBufferAttribute;
  private zone = -1;

  static async read(file: ArrayBuffer): Promise<Body> {
    const packed = await openGlb(file), images = await Promise.all([0, 1].map((i) => createImageBitmap(packed.picture(i), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })));
    return new Body(packed, images as [ImageBitmap, ImageBitmap]);
  }

  private constructor({ json, read, view }: Awaited<ReturnType<typeof openGlb>>, images: readonly [ImageBitmap, ImageBitmap]) {
    const { shapes, lively, reach: _, ...measures } = json.extras as unknown as Extras, { attributes, indices } = (json.meshes as { primitives: { attributes: Record<string, number>; indices: number }[] }[])[0]!.primitives[0]!, geometry = this.scope.own(new BufferGeometry());
    const nodes = json.nodes as { name: string; translation: Vec3; rotation: Quat }[], bytes = (name: string): Uint8Array => read(attributes[name]!), short = (b: Uint8Array): Int16Array => new Int16Array(b.buffer, b.byteOffset, b.length / 2);
    if (JOINTS.some((name, i) => nodes[i]?.name !== name)) throw new Error('This body has other joints');
    this.measures = measures; this.lively = lively;
    nodes.slice(0, COUNT).forEach(({ translation }, i) => this.offsets.set(translation, i * 3));
    const rest: Quat[] = [];
    for (let i = 0; i < COUNT; i++) rest.push(i === 0 ? nodes[0]!.rotation : times(rest[PARENT[i]!]!, nodes[i]!.rotation));
    this.rest = rest;
    const matrices = read((json.skins as { inverseBindMatrices: number }[])[0]!.inverseBindMatrices);
    this.inverse = new Float32Array(matrices.buffer, matrices.byteOffset, COUNT * 16);
    const place = short(bytes('POSITION')), n = place.length / 4, sheet = bytes('TEXCOORD_0'), normals = new Int8Array(bytes('NORMAL').buffer), corners = read(indices);
    this.still = place.slice(0, lively * 4);
    this.places = new BufferAttribute(place, 4, true);
    geometry.setAttribute('position', this.places);
    geometry.setAttribute('normal', new BufferAttribute(normals, 4, true));
    geometry.setAttribute('uv', new BufferAttribute(new Uint16Array(sheet.buffer, sheet.byteOffset, n * 2), 2, true));
    geometry.setAttribute('skinIndex', new BufferAttribute(bytes('JOINTS_0'), 4));
    geometry.setAttribute('skinWeight', new BufferAttribute(bytes('WEIGHTS_0'), 4, true));
    geometry.setAttribute('shade', new BufferAttribute(bytes('_SHADE'), 4, true));
    // The room that lights a figure is one number for all of it, so walking into another writes four bytes.
    this.paint = new InstancedBufferAttribute(new Uint8Array([255, 255, 255, 0]), 4, true);
    geometry.setAttribute('paint', this.paint);
    geometry.setIndex(new BufferAttribute(new Uint16Array(corners.buffer, corners.byteOffset, corners.length / 2), 1));
    geometry.boundingSphere = new Sphere(new Vector3(), measures.height * 0.62);
    const at = view(shapes.places), by = short(view(shapes.moves));
    let first = 0;
    this.shapes = new Map(shapes.names.map((name, i) => { const count = shapes.counts[i]!, from = first; first += count; return [name, { at: new Uint32Array(at.buffer, at.byteOffset + from * 4, count), by: by.subarray(from * 4, (from + count) * 4) }]; }));
    const [color, detail] = images.map((image) => { const map = this.scope.own(new Texture(image)); map.flipY = false; map.generateMipmaps = true; map.minFilter = LinearMipmapLinearFilter; map.anisotropy = 4; map.needsUpdate = true; this.scope.defer(() => image.close()); return map; }) as [Texture, Texture];
    color.colorSpace = SRGBColorSpace; detail.colorSpace = NoColorSpace;
    this.pictures = { color, detail };
    this.mesh = new SkinnedMesh(geometry);
    // Three would else work out a sphere of its own once, bone by bone, and keep it wherever the figure goes.
    this.mesh.boundingSphere = geometry.boundingSphere;
    this.mesh.name = 'figure';
    // Its bones are in the frame of the home, so it goes along when that is lifted, or shrunk to a model on a table.
    this.mesh.bindMode = DetachedBindMode;
    this.mesh.bind(this.skeleton, new Matrix4());
    this.mesh.receiveShadow = true;
    this.scope.defer(() => { this.skeleton.boneTexture?.dispose(); (this.skeleton as unknown as { previousBoneTexture: Texture | null }).previousBoneTexture?.dispose(); });
  }

  set material(material: Material) { this.mesh.material = material; }
  /** The zone of the room that lights the figure. */
  light(zone: number): void {
    if (zone === this.zone) return;
    this.zone = zone;
    this.paint.setW(0, (64 + zone) / 255);
    this.paint.needsUpdate = true;
  }

  /** How much of it is there: 0 while its companion is only a light. */
  set presence(share: number) { if (Math.abs(this.paint.getX(0) - share) < 0.002) return; this.paint.setX(0, share); this.paint.needsUpdate = true; this.mesh.castShadow &&= share > 0.5; }

  /** Takes over how a rig stands. */
  wear(rig: Rig): void {
    const { inverse: b } = this, m = this.skeleton.next, { scale } = rig;
    for (let j = 0; j < COUNT; j++) {
      const [x, y, z, w] = rig.turn(j), i = j * 16, k = j * 3, xx = 2 * x * x, yy = 2 * y * y, zz = 2 * z * z, xy = 2 * x * y, xz = 2 * x * z, yz = 2 * y * z, wx = 2 * w * x, wy = 2 * w * y, wz = 2 * w * z;
      const a0 = (1 - yy - zz) * scale, a1 = (xy + wz) * scale, a2 = (xz - wy) * scale, a4 = (xy - wz) * scale, a5 = (1 - xx - zz) * scale, a6 = (yz + wx) * scale, a8 = (xz + wy) * scale, a9 = (yz - wx) * scale, a10 = (1 - xx - yy) * scale;
      for (let c = 0; c < 4; c++) {
        const p = b[i + c * 4]!, q = b[i + c * 4 + 1]!, r = b[i + c * 4 + 2]!, last = c === 3;
        m[i + c * 4] = a0 * p + a4 * q + a8 * r + (last ? rig.at[k]! : 0); m[i + c * 4 + 1] = a1 * p + a5 * q + a9 * r + (last ? rig.at[k + 1]! : 0); m[i + c * 4 + 2] = a2 * p + a6 * q + a10 * r + (last ? rig.at[k + 2]! : 0); m[i + c * 4 + 3] = last ? 1 : 0;
      }
    }
    this.mesh.geometry.boundingSphere!.center.set(rig.at[0]!, rig.at[1]!, rig.at[2]!);
    this.mesh.geometry.boundingSphere!.radius = this.measures.height * scale * 0.62;
  }

  /** Has the face take on a shape by this much. */
  shape(name: Shape, weight: number): void { this.weights.set(name, weight); }
  /** Moves the corners of the face if a shape has changed. */
  face(): void {
    let changed = false;
    for (const [name, weight] of this.weights) if (Math.abs((this.shown.get(name) ?? 0) - weight) > 0.004) { changed = true; this.shown.set(name, weight); }
    if (!changed) return;
    const out = this.places.array as Int16Array;
    out.set(this.still);
    for (const [name, weight] of this.shown) {
      if (weight < 0.004) continue;
      const { at, by } = this.shapes.get(name)!;
      for (let i = 0; i < at.length; i++) { const o = at[i]! * 4, k = i * 4; out[o] = out[o]! + by[k]! * weight; out[o + 1] = out[o + 1]! + by[k + 1]! * weight; out[o + 2] = out[o + 2]! + by[k + 2]! * weight; }
    }
    this.places.clearUpdateRanges();
    this.places.addUpdateRange(0, this.lively * 4);
    this.places.needsUpdate = true;
  }

  dispose(): void { this.mesh.removeFromParent(); this.scope.dispose(); }
}
