import { BufferAttribute, CanvasTexture, Color, Group, LinearSRGBColorSpace, Mesh, MeshBasicNodeMaterial, MeshStandardNodeMaterial, SRGBColorSpace, Vector3, Vector4, type BufferGeometry, type LightsNode, type Material, type Node, type Side } from 'three/webgpu';
import { uniform, userData, vec4 } from 'three/tsl';
import { ResourceScope, type Disposable } from '../../core/ResourceScope';
import type { HomeSession } from '../../app/HomeSession';
import { OPEN_SKY } from '../../rendering/tsl/zoneLighting';
import type { Finish } from '../../rendering/materials/finishes';
import type { Aabb, Vec3 } from '../../scene/geometry/MeshBuilder';
import { warmColor } from '../../scene/HomeMaterials';
import type { Glazing, HomePlan } from '../../scene/plan';
import { RoomLight, type Spots } from './roomLight';

type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;

/** What a stop adds to a home while someone tries it: lit like the rest of its room, and gone without a trace afterwards. */
export class Props implements Disposable {
  readonly group = new Group();
  /** Index of the room that lights them. */
  readonly zone: number;
  private readonly scope = new ResourceScope();
  private readonly lights: LightsNode;
  /** Where the light on file is read for each of them; null until they stand where they belong. */
  private readonly things = new Map<Mesh, Spots | null>();
  private readonly light: RoomLight | null;
  private lamps = -1;

  constructor(private readonly session: HomeSession, zone: string | null) {
    const home = session.home!, at = home.plan.rooms.findIndex((r) => r.id === zone);
    this.zone = at < 0 ? OPEN_SKY : at;
    this.light = session.light && new RoomLight(home.plan, session.light, this.zone);
    this.lights = home.materials.zones.lights(this.light ? { baked: { light: userData('light', 'vec4') as unknown as V4, bent: vec4(0.5, 1, 0.5, 0) as unknown as V4, fire: uniform(warmColor(1900)) as unknown as V3 } } : {});
    if (this.light) {
      const follow = (): boolean => this.follow();
      session.animators.add(follow);
      this.scope.defer(() => { session.animators.delete(follow); });
    }
    home.group.add(this.group);
    this.scope.defer(() => { this.group.removeFromParent(); this.moved(); });
  }

  /** A finish of the home's own library. Its meshes need coordinates in metres. */
  finish(name: Finish, side?: Side): MeshStandardNodeMaterial {
    const material = this.lit(this.session.home!.materials.library.surface(name, { painted: true }));
    if (side !== undefined) material.side = side;
    return material;
  }
  /** Plain matter in the color its meshes are painted in, or with a picture on it. */
  plain(roughness: number, { metalness = 0, map }: { metalness?: number; map?: CanvasTexture } = {}): MeshStandardNodeMaterial {
    return this.lit(new MeshStandardNodeMaterial({ roughness, metalness, vertexColors: map === undefined, ...(map && { map }) }));
  }
  /** Something that shines by itself, in scene units. */
  glow(color: Node<'vec3'>): MeshBasicNodeMaterial {
    const material = this.scope.own(new MeshBasicNodeMaterial({ fog: false }));
    material.colorNode = color;
    return material;
  }
  picture(canvas: HTMLCanvasElement): CanvasTexture {
    const map = this.scope.own(new CanvasTexture(canvas));
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  }

  /** Puts a shape into the room. `userData.place` of the mesh says where in the world its light is read, when that is not its own middle. */
  add(geometry: BufferGeometry, material: Material, color: string | Color = '#ffffff', at: Vec3 = [0, 0, 0], parent: Group = this.group): Mesh {
    const n = geometry.getAttribute('position').count, paint = new Uint8Array(n * 4), { r, g, b } = new Color(color), byte = (c: number): number => Math.round(Math.sqrt(c / 4) * 255);
    for (let i = 0; i < n; i++) paint.set([byte(r), byte(g), byte(b), 64 + this.zone], i * 4);
    geometry.setAttribute('paint', new BufferAttribute(paint, 4, true));
    if (!geometry.hasAttribute('color') && (material as MeshStandardNodeMaterial).vertexColors) geometry.setAttribute('color', new BufferAttribute(new Float32Array(n * 3).map((_, i) => [r, g, b][i % 3]!), 3));
    const mesh = new Mesh(this.scope.own(geometry), material);
    mesh.position.set(...at);
    mesh.userData.light = new Vector4(0, 0, 0, -1);
    this.things.set(mesh, null);
    mesh.castShadow = mesh.receiveShadow = !(material instanceof MeshBasicNodeMaterial);
    parent.add(mesh);
    return mesh;
  }

  /** The shadows have to be drawn again. */
  moved(): void { this.session.lighting?.invalidateShadow(); this.session.wake(); }
  dispose(): void { this.scope.dispose(); }

  /** Reads the light on file for what is new, and for everything once the lamps have changed. */
  private follow(): boolean {
    const { light, things, session } = this, lamps = session.lighting!.daylight.lamps, dimmed = lamps !== this.lamps, middle = new Vector3(), facing = new Vector3();
    if (!light || (!dimmed && [...things.values()].every((spots) => spots !== null))) return false;
    this.lamps = lamps;
    for (const [mesh, known] of things) {
      if (known && !dimmed) continue;
      let spots = known;
      if (!spots) {
        const { geometry } = mesh, normals = geometry.getAttribute('normal');
        geometry.computeBoundingBox();
        mesh.updateWorldMatrix(true, false);
        facing.set(0, 0, 0);
        for (let i = 0; i < normals.count; i++) facing.add(middle.fromBufferAttribute(normals, i));
        // Round things face every way.
        const flat = facing.length() / normals.count > 0.5;
        if (mesh.userData.place) middle.copy(mesh.userData.place as Vector3); else geometry.boundingBox!.getCenter(middle).applyMatrix4(mesh.matrixWorld);
        things.set(mesh, spots = light.around(middle, flat ? facing.transformDirection(mesh.matrixWorld) : null));
      }
      light.read(spots, mesh.userData.light as Vector4);
    }
    return true;
  }

  private lit<T extends MeshStandardNodeMaterial>(material: T): T {
    this.scope.own(material);
    material.lightsNode = this.lights;
    material.userData.outdoors = this.session.home!.materials.zones.outdoors;
    // The room's own light comes with its lamps; the open sky's must stay out.
    (material as unknown as { setupEnvironment(): null }).setupEnvironment = () => null;
    return material;
  }
}

/** A flat place that shows something: its middle, which way it faces and how large it is. */
export interface Face { center: Vec3; facing: Vec3; width: number; height: number }

/** Metres that the wall around a window, with its casing, stands into the room from the pane. */
export function wallAt(plan: Pick<HomePlan, 'batches' | 'rooms'>, { zone, center: [cx, cy, cz], outward: [ox, , oz], width }: Glazing): number {
  const index = plan.rooms.findIndex((r) => r.id === zone);
  let face = 0;
  for (const { kind, ranges, indices, positions, normals } of plan.batches) {
    if (kind !== 'surface') continue;
    for (const range of ranges) if (range.zone === index) for (let i = range.start; i < range.start + range.count; i += 3) {
      const corners = [indices[i]!, indices[i + 1]!, indices[i + 2]!], v = corners[0]!;
      if (-(normals[v * 4]! * ox + normals[v * 4 + 2]! * oz) < 32767 * 0.98) continue;
      const deep = -((positions[v * 3]! - cx) * ox + (positions[v * 3 + 2]! - cz) * oz), along = corners.map((c) => (positions[c * 3]! - cx) * -oz + (positions[c * 3 + 2]! - cz) * ox), heights = corners.map((c) => positions[c * 3 + 1]!);
      const broad = Math.abs((along[1]! - along[0]!) * (heights[2]! - heights[0]!) - (along[2]! - along[0]!) * (heights[1]! - heights[0]!)) > 0.03;
      // Above the middle of the window nothing else is so close to the wall but the rail of a curtain, which is not broad.
      if (broad && deep > face && deep < 0.42 && Math.max(...heights) > cy + 0.2 && Math.min(...along) < width / 2 + 0.25 && Math.max(...along) > -width / 2 - 0.25) face = deep;
    }
  }
  return face;
}

/** The cloth that hangs in a stretch of a room: its color, how high it reaches and the middle of it. Null where there is none. */
export function clothIn(plan: HomePlan, zone: string | null, { min, max }: Aabb): { color: Color; top: number; middle: Vec3 } | null {
  const index = plan.rooms.findIndex((r) => r.id === zone), colors = new Map<number, number>();
  const sum = [0, 0, 0], seen = (): number => [...colors.values()].reduce((a, b) => a + b, 0);
  let top = -Infinity, usual = 0, most = 0;
  for (const { kind, ranges, indices, positions, tints } of plan.batches) {
    if (kind !== 'thin') continue;
    for (const range of ranges) if (range.zone === index) for (let i = range.start; i < range.start + range.count; i++) {
      const v = indices[i]!, x = positions[v * 3]!, y = positions[v * 3 + 1]!, z = positions[v * 3 + 2]!;
      if (x < min[0] || x > max[0] || y < min[1] || y > max[1] || z < min[2] || z > max[2]) continue;
      const key = tints[v * 4]! << 16 | tints[v * 4 + 1]! << 8 | tints[v * 4 + 2]!, count = (colors.get(key) ?? 0) + 1;
      colors.set(key, count);
      top = Math.max(top, y);
      sum[0]! += x; sum[1]! += y; sum[2]! += z;
      if (count > most) { most = count; usual = key; }
    }
  }
  const linear = (byte: number): number => 4 * ((byte & 255) / 255) ** 2;
  return most < 24 ? null : { color: new Color().setRGB(linear(usual >> 16), linear(usual >> 8), linear(usual), LinearSRGBColorSpace), top, middle: sum.map((s) => s / seen()) as unknown as Vec3 };
}

/** The lit display of the set standing in `near`; null when nothing there has one. */
export function displayIn(plan: HomePlan, zone: string | null, near: Aabb): Face | null {
  const index = plan.rooms.findIndex((r) => r.id === zone), points: Vector3[] = [], normal = new Vector3(), at = new Vector3();
  for (const { kind, ranges, indices, positions, normals } of plan.batches) {
    if (kind !== 'screen') continue;
    for (const range of ranges) if (range.zone === index) for (let i = range.start; i < range.start + range.count; i++) {
      const v = indices[i]!;
      at.fromArray(positions, v * 3);
      if (at.x < near.min[0] - 0.1 || at.x > near.max[0] + 0.1 || at.z < near.min[2] - 0.1 || at.z > near.max[2] + 0.1 || at.y < near.min[1] || at.y > near.max[1] + 1.6) continue;
      points.push(at.clone());
      normal.add(new Vector3(normals[v * 4]!, 0, normals[v * 4 + 2]!));
    }
  }
  if (points.length === 0 || normal.lengthSq() === 0) return null;
  normal.normalize();
  const across = new Vector3(normal.z, 0, -normal.x), sides = points.map((p) => p.dot(across)), heights = points.map((p) => p.y), depth = Math.max(...points.map((p) => p.dot(normal)));
  const [a, b, c, d] = [Math.min(...sides), Math.max(...sides), Math.min(...heights), Math.max(...heights)], middle = across.clone().multiplyScalar((a + b) / 2).addScaledVector(normal, depth);
  return { center: [middle.x, (c + d) / 2, middle.z], facing: [normal.x, 0, normal.z], width: b - a, height: d - c };
}
