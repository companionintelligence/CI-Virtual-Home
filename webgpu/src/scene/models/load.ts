import { Box3, CompressedTexture, LoaderUtils, LoadingManager, Matrix4, Vector3, type InstancedMesh, type Material, type Mesh, type MeshStandardMaterial, type Object3D, type SkinnedMesh, type Texture, type WebGPURenderer } from 'three/webgpu';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import type { Disposable } from '../../core/ResourceScope';
import { OPEN_SKY } from '../../rendering/tsl/zoneLighting';
import type { Vec3 } from '../geometry/MeshBuilder';
import type { HomePlan, PackedBatch } from '../plan';
import { LOOSE } from '../portals';
import type { PlacedModel } from './placing';

/** What a device is given of a model: the longest side of its pictures in texels, which are made smaller to fit, and the triangles that all models of a home should stay under. */
export const MODEL_LIMITS = { /** Phones and headsets. */ light: { picture: 1024, triangles: 60_000 }, full: { picture: 2048, triangles: 400_000 } } as const;

/** Everything of a model that is made of one material, in the home's own form of vertices and in its place. */
export interface ModelBatch extends PackedBatch { source: Material; /** Paint in the vertices, three numbers each. */ colors: Float32Array<ArrayBuffer> | null; /** A second set of coordinates for its pictures. */ second: Float32Array<ArrayBuffer> | null }
/** The models of a home. Its owner disposes them once no home shows them any more. */
export interface ModelSet extends Disposable { batches: ModelBatch[]; /** What could not be loaded, in words. */ problems: string[]; /** Said when they are too heavy for this device. */ note: string | null }

export interface ModelOptions { renderer: WebGPURenderer; /** The address that theirs are seen from. */ base: string; /** For a phone or a headset. */ light: boolean; /** For a home that has no address of its own: the files that were dropped on the page together with its file, by name. Without them a link opened the home, and nothing of it is taken from another site. */ files?: ReadonlyMap<string, File> }

/** A model as its file has it: meshes by material, before it is fitted to a place. */
interface Shape { source: Material; positions: Float32Array; normals: Float32Array; uvs: Float32Array; second: Float32Array | null; colors: Float32Array | null; indices: Uint32Array }

const reasonOf = (error: unknown): string => { const answer = (error as { response?: Response } | null)?.response; return answer ? `its address answered ${answer.status}` : error instanceof Error ? error.message : String(error); };
/** The name of a file at the end of an address. A percent sign may also be just that. */
const nameOf = (url: string): string => url.split(/[?#]/)[0]!.split('/').at(-1)!.replace(/(?:%[\da-f]{2})+/gi, (coded) => { try { return decodeURIComponent(coded); } catch { return coded; } });

/** The buffers and pictures that the file of a model leaves outside of itself. */
function partsOf(file: ArrayBuffer): string[] {
  const head = new DataView(file), packed = file.byteLength > 20 && head.getUint32(0, true) === 0x46546c67, text = new TextDecoder().decode(packed ? new Uint8Array(file, 20, head.getUint32(12, true)) : file);
  const { buffers = [], images = [] } = JSON.parse(text) as Partial<Record<'buffers' | 'images', { uri?: string }[]>>;
  return [...buffers, ...images].flatMap(({ uri }) => (uri && !/^data:/i.test(uri) ? [uri] : []));
}

/** Fetches something of a home that a link opened. That home stands under our name, so all of it has to be on this site, and no redirect may lead away from it. */
async function fetchOwn(address: URL, base: string): Promise<Response> {
  if (address.origin !== new URL(base).origin) throw new Error('its address is not on this site');
  const answer = await fetch(address, { redirect: 'error' }).catch(() => { throw new Error('its address gave no file of this site'); });
  if (!answer.ok) throw Object.assign(new Error(), { response: answer });
  return answer;
}

/** Loads the models that a plan has places for. One that cannot be loaded is left out, with a word about it, and nobody walks around its empty place. */
export async function loadModels(plan: Pick<HomePlan, 'models' | 'rooms' | 'colliders'>, { renderer, base, light, files }: ModelOptions): Promise<ModelSet> {
  const placed = plan.models ?? [], batches: ModelBatch[] = [], problems: string[] = [], roots: Object3D[] = [], limits = MODEL_LIMITS[light ? 'light' : 'full'];
  const dispose = (): void => { for (const root of roots) release(root); };
  if (placed.length === 0) return { batches, problems, note: null, dispose };
  const [{ GLTFLoader }, { KTX2Loader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/loaders/KTX2Loader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
  // Files that were dropped are known by their names, those of a linked home by their addresses.
  const links = new Map([...files ?? []].map(([name, file]) => [name, URL.createObjectURL(file)])), manager = new LoadingManager().setURLModifier((url) => links.get(files ? nameOf(url) : new URL(url, base).href) ?? url);
  const pictures = new KTX2Loader(manager).setTranscoderPath(`${import.meta.env.BASE_URL}basis/`).setWorkerLimit(2).detectSupport(renderer), loader = new GLTFLoader(manager).setKTX2Loader(pictures).setMeshoptDecoder(MeshoptDecoder);
  const linked = async (address: URL): Promise<GLTF> => {
    const file = await (await fetchOwn(address, base)).arrayBuffer();
    const parts = await Promise.all(partsOf(file).map(async (uri) => {
      const part = new URL(uri, address);
      try { return [part.href, await (await fetchOwn(part, base)).blob()] as const; } catch (error) { throw new Error(`it needs “${nameOf(uri)}”, and ${reasonOf(error)}`); }
    }));
    for (const [at, blob] of parts) if (!links.has(at)) links.set(at, URL.createObjectURL(blob));
    return loader.parseAsync(file, LoaderUtils.extractUrlBase(address.href));
  };
  try {
    await Promise.all([...new Set(placed.map((m) => m.url))].map(async (url) => {
      const own = placed.filter((m) => m.url === url), left = files !== undefined && !links.has(nameOf(url)) && !/^[a-z][a-z\d+.-]*:/i.test(url);
      try {
        if (left) throw new Error('it did not come along');
        const href = new URL(url, base);
        if (!/^(https?|blob):$/.test(href.protocol)) throw new Error('its address is not one of the web');
        const { scene } = await (files ? loader.loadAsync(href.href) : linked(href));
        roots.push(scene);
        const shapes = shapesOf(scene);
        if (shapes.length === 0) throw new Error('it has no surfaces');
        for (const { source } of shapes) for (const map of mapsOf(source)) fitPicture(map, limits.picture);
        for (const place of own) batches.push(...fit(shapes, place, plan.rooms));
      } catch (error) {
        problems.push(left ? `“${nameOf(url)}” is missing. Drop it together with the home’s file.` : `“${nameOf(url)}” could not be loaded: ${reasonOf(error)}`);
        for (const { colliders } of own) for (const box of colliders) { const i = plan.colliders.indexOf(box); if (i >= 0) plan.colliders.splice(i, 1); }
      }
    }));
  } finally {
    pictures.dispose();
    for (const link of links.values()) URL.revokeObjectURL(link);
  }
  const triangles = batches.reduce((sum, { indices }) => sum + indices.length / 3, 0), count = (n: number): string => n.toLocaleString('en');
  return { batches, problems, note: triangles > limits.triangles ? `The models of this home have ${count(triangles)} triangles. With more than ${count(limits.triangles)}, movement may not be smooth on this device.` : null, dispose };
}

function release(root: Object3D): void {
  root.traverse((object) => {
    const { geometry, material } = object as Partial<Mesh>;
    geometry?.dispose();
    for (const one of [material ?? []].flat()) { for (const map of mapsOf(one)) { (map.image as Partial<ImageBitmap> | null)?.close?.(); map.dispose(); } one.dispose(); }
  });
}
const mapsOf = (material: Material): Texture[] => [...new Set(Object.values(material).filter((value): value is Texture => (value as Texture | null)?.isTexture === true))];

/** Leaves out the finest steps of a compressed picture, or draws a plain one smaller, until its longest side is no longer than `most`. */
export function fitPicture(map: Texture, most: number): void {
  const size = map.image as { width: number; height: number } | null;
  if (!size || Math.max(size.width, size.height) <= most) return;
  if (map instanceof CompressedTexture) {
    const steps = map.mipmaps as { width: number; height: number }[];
    while (steps.length > 1 && Math.max(steps[0]!.width, steps[0]!.height) > most) steps.shift();
    map.image = { width: steps[0]!.width, height: steps[0]!.height } as unknown as typeof map.image;
  } else if (typeof OffscreenCanvas !== 'undefined') {
    const k = most / Math.max(size.width, size.height), sheet = new OffscreenCanvas(Math.max(1, Math.round(size.width * k)), Math.max(1, Math.round(size.height * k))), ink = sheet.getContext('2d')!;
    ink.imageSmoothingQuality = 'high';
    ink.drawImage(size as unknown as ImageBitmap, 0, 0, sheet.width, sheet.height);
    (size as unknown as Partial<ImageBitmap>).close?.();
    map.image = sheet as unknown as typeof map.image;
  }
  map.needsUpdate = true;
}

/** Everything solid in a file, joined by material. Whatever moves in it stands as it stood when it was saved. */
export function shapesOf(root: Object3D): Shape[] {
  const parts = new Map<Material, Shape[]>();
  root.updateMatrixWorld(true);
  root.traverseVisible((object) => {
    if (!(object as Mesh).isMesh) return;
    const mesh = object as Mesh, source = [mesh.material].flat()[0], count = (mesh as InstancedMesh).isInstancedMesh ? (mesh as InstancedMesh).count : 1, own = new Matrix4();
    if (!source || !mesh.geometry.getAttribute('position')) return;
    for (let i = 0; i < count; i++) {
      if ((mesh as InstancedMesh).isInstancedMesh) (mesh as InstancedMesh).getMatrixAt(i, own);
      const list = parts.get(source) ?? [];
      list.push(shapeOf(mesh, source, new Matrix4().multiplyMatrices(mesh.matrixWorld, own)));
      parts.set(source, list);
    }
  });
  return [...parts.values()].map(join);
}

function shapeOf(mesh: Mesh, source: Material, to: Matrix4): Shape {
  const { geometry } = mesh, place = geometry.getAttribute('position'), index = geometry.index, corners = index?.count ?? place.count, at = new Vector3();
  // What has bones or bends has other normals than those on file.
  const normal = (mesh as SkinnedMesh).isSkinnedMesh || mesh.morphTargetInfluences?.some((k) => k > 0) ? undefined : geometry.getAttribute('normal'), split = !normal, n = split ? corners : place.count, from = (i: number): number => (split ? index?.getX(i) ?? i : i);
  const positions = new Float32Array(n * 3), normals = new Float32Array(n * 3), uvs = new Float32Array(n * 2), indices = new Uint32Array(corners - corners % 3), uv = geometry.getAttribute('uv'), uv1 = geometry.getAttribute('uv1'), color = geometry.getAttribute('color');
  const second = uv1 ? new Float32Array(n * 2) : null, colors = color && (source as MeshStandardMaterial).vertexColors ? new Float32Array(n * 3) : null;
  const flipped = to.determinant() < 0;
  for (let i = 0; i < n; i++) {
    const v = from(i);
    mesh.getVertexPosition(v, at).applyMatrix4(to).toArray(positions, i * 3);
    if (uv) { uvs[i * 2] = uv.getX(v); uvs[i * 2 + 1] = uv.getY(v); }
    if (second) { second[i * 2] = uv1!.getX(v); second[i * 2 + 1] = uv1!.getY(v); }
    if (colors) { colors[i * 3] = color!.getX(v); colors[i * 3 + 1] = color!.getY(v); colors[i * 3 + 2] = color!.getZ(v); }
  }
  for (let i = 0; i < indices.length; i += 3) for (let k = 0; k < 3; k++) { const corner = i + (flipped ? 2 - k : k); indices[i + k] = split ? corner : index?.getX(corner) ?? corner; }
  if (normal) for (let i = 0; i < n; i++) at.fromBufferAttribute(normal, i).transformDirection(turnOf(to)).toArray(normals, i * 3);
  else for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => new Vector3().fromArray(positions, indices[i + k]! * 3)) as [Vector3, Vector3, Vector3];
    b.sub(a).cross(c.sub(a)).normalize();
    for (let k = 0; k < 3; k++) b.toArray(normals, indices[i + k]! * 3);
  }
  return { source, positions, normals, uvs, second, colors, indices };
}
/** Turns normals the way a matrix turns surfaces, whatever it stretches. */
const turnOf = (to: Matrix4): Matrix4 => to.clone().invert().transpose();

function join(parts: Shape[]): Shape {
  if (parts.length === 1) return parts[0]!;
  const n = parts.reduce((sum, p) => sum + p.positions.length / 3, 0), all: Shape = {
    source: parts[0]!.source, positions: new Float32Array(n * 3), normals: new Float32Array(n * 3), uvs: new Float32Array(n * 2), second: parts.some((p) => p.second) ? new Float32Array(n * 2) : null,
    colors: parts.some((p) => p.colors) ? new Float32Array(n * 3).fill(1) : null, indices: new Uint32Array(parts.reduce((sum, p) => sum + p.indices.length, 0)),
  };
  let first = 0, at = 0;
  for (const { positions, normals, uvs, second, colors, indices } of parts) {
    all.positions.set(positions, first * 3); all.normals.set(normals, first * 3); all.uvs.set(uvs, first * 2);
    if (second) all.second!.set(second, first * 2);
    if (colors) all.colors!.set(colors, first * 3);
    for (const i of indices) all.indices[at++] = first + i;
    first += positions.length / 3;
  }
  return all;
}

/** Puts a model where a plan has a place for it: as large as fits in there, on its foot, and turned. */
export function fit(shapes: readonly Shape[], { at, size, turn, zone }: PlacedModel, rooms: HomePlan['rooms']): ModelBatch[] {
  const box = new Box3(), corner = new Vector3(), room = rooms[zone], inside = room?.indoor === true;
  for (const { positions } of shapes) for (let i = 0; i < positions.length; i += 3) box.expandByPoint(corner.fromArray(positions, i));
  const wide = box.getSize(new Vector3()).toArray(), k = Math.min(...size.map((most, i) => (wide[i]! > 1e-5 ? most / wide[i]! : Infinity))), middle = box.getCenter(new Vector3()), angle = turn * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
  return shapes.map(({ source, positions: p, normals: q, uvs, second, colors, indices }) => {
    const n = p.length / 3, positions = new Float32Array(n * 3), normals = new Int16Array(n * 4), tints = new Uint8Array(n * 4).fill(128), min: [number, number, number] = [Infinity, Infinity, Infinity], max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
    const place = (x: number, y: number, z: number): Vec3 => [at[0] + x * c + z * s, at[1] + y, at[2] - x * s + z * c];
    for (let i = 0; i < n; i++) {
      const world = place((p[i * 3]! - middle.x) * k, (p[i * 3 + 1]! - box.min.y) * k, (p[i * 3 + 2]! - middle.z) * k), [x, y, z] = [q[i * 3]!, q[i * 3 + 1]!, q[i * 3 + 2]!];
      positions.set(world, i * 3);
      normals[i * 4] = Math.round((x * c + z * s) * 32767); normals[i * 4 + 1] = Math.round(y * 32767); normals[i * 4 + 2] = Math.round((z * c - x * s) * 32767);
      // The six low bits name the zone that lights it.
      tints[i * 4 + 3] = 64 + zone;
      for (let axis = 0; axis < 3; axis++) { min[axis] = Math.min(min[axis]!, world[axis]!); max[axis] = Math.max(max[axis]!, world[axis]!); }
    }
    // One that reaches out of its room may be seen where the room is not.
    const within = inside && [0, 1, 2].every((axis) => min[axis]! >= room.box.min[axis]! - 0.02 && max[axis]! <= room.box.max[axis]! + 0.02), bounds = { min, max };
    return {
      level: inside ? room.level : -1, kind: 'surface', finishes: [], castShadow: !source.transparent, small: Math.max(...size) < 0.35, shimmer: false, positions, normals, uvs: Float32Array.from(uvs), tints, occlusion: new Uint16Array(0),
      indices: n > 65_535 ? Uint32Array.from(indices) : Uint16Array.from(indices), ranges: [{ zone: Math.min(zone, OPEN_SKY), part: within ? 0 : LOOSE, start: 0, count: indices.length, bounds }], bounds,
      source, colors: colors && Float32Array.from(colors), second: second && Float32Array.from(second),
    };
  });
}
