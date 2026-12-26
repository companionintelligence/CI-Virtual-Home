import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BufferAttribute, BufferGeometry, CompressedTexture, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, RGBA_BPTC_Format, Texture, type CompressedPixelFormat, type WebGPURenderer } from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { glb, type Part } from '../scripts/samples/glb';
import { fit, fitPicture, loadModels, shapesOf } from '../src/scene/models/load';
import type { PlacedModel } from '../src/scene/models/placing';
import type { HomePlan } from '../src/scene/plan';
import { planHome } from '../src/scene/homePlan';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { planPlace } from '../src/scene/planPlace';
import { LOOSE } from '../src/scene/portals';
import { parseHomeSpec } from '../src/scene/schema/HomeSpec';

const samples = join(import.meta.dirname, '../samples'), studio = JSON.parse(readFileSync(join(samples, 'garden-studio.json'), 'utf8')) as Record<string, unknown>;
const house = (id: string): HouseSpec => JSON.parse(readFileSync(join(import.meta.dirname, `../public/homes/${id}.json`), 'utf8')) as HouseSpec;
/** A box 2 wide, 1 high and 1 deep, off the middle, with its front face, toward +Z, last. */
const box = (name = 'box', matrix?: number[]): Part => {
  const at = (x: number, y: number, z: number): number[] => [3 + x * 2, 5 + y, 7 + z], face = (a: number[], b: number[], c: number[], d: number[]): number[] => [...a, ...b, ...c, ...a, ...c, ...d];
  return { name, material: 0, ...(matrix && { matrix }), positions: [
    ...face(at(1, 0, 0), at(0, 0, 0), at(0, 1, 0), at(1, 1, 0)), ...face(at(1, 0, 1), at(1, 0, 0), at(1, 1, 0), at(1, 1, 1)), ...face(at(0, 0, 0), at(0, 0, 1), at(0, 1, 1), at(0, 1, 0)),
    ...face(at(0, 1, 1), at(1, 1, 1), at(1, 1, 0), at(0, 1, 0)), ...face(at(0, 0, 0), at(1, 0, 0), at(1, 0, 1), at(0, 0, 1)), ...face(at(0, 0, 1), at(1, 0, 1), at(1, 1, 1), at(0, 1, 1)),
  ] };
};
const plain = { name: 'plain', pbrMetallicRoughness: { baseColorFactor: [0.5, 0.5, 0.5, 1] } }, read = async (bytes: Uint8Array<ArrayBuffer>) => shapesOf((await new GLTFLoader().parseAsync(bytes.buffer, '')).scene);
const rooms = [{ id: 'room', level: 1, indoor: true, box: { min: [0, 0, 0], max: [6, 3, 6] } }] as unknown as HomePlan['rooms'];
const placed = (change: Partial<PlacedModel> = {}): PlacedModel => ({ url: 'box.glb', zone: 0, at: [2, 0.5, 3], turn: 0, size: [1, 2, 1], colliders: [], ...change });
/** Twice the volume that triangles close in, positive when they face outward. */
const volume = ({ positions: p, indices }: { positions: Float32Array; indices: ArrayLike<number> }): number => {
  let sum = 0;
  for (let i = 0; i < indices.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => [p[indices[i + k]! * 3]!, p[indices[i + k]! * 3 + 1]!, p[indices[i + k]! * 3 + 2]!]) as [number[], number[], number[]]; sum += (a[0]! * (b[1]! * c[2]! - b[2]! * c[1]!) + a[1]! * (b[2]! * c[0]! - b[0]! * c[2]!) + a[2]! * (b[0]! * c[1]! - b[1]! * c[0]!)) / 3; }
  return sum;
};

describe('the place of a model', () => {
  it('is kept free in the home of a file, on the floor or on a table', () => {
    const plan = planHome(parseHomeSpec(studio), 0.5), [stool, , outdoors, lantern] = plan.models!;
    expect(plan.models).toHaveLength(6);
    expect(stool).toMatchObject({ url: 'stool.glb', at: [1.9, 0, 1.55], turn: 0 }); expect(plan.rooms[stool!.zone]!.id).toBe('studio');
    expect(plan.rooms[outdoors!.zone]?.indoor ?? false).toBe(false); expect(outdoors!.at[1]).toBeCloseTo(0, 5);
    expect(lantern!.at[1]).toBeCloseTo(0.74, 5); expect(lantern!.colliders).toEqual([]);
    expect(plan.colliders).toEqual(expect.arrayContaining(stool!.colliders)); expect(stool!.colliders[0]).toEqual({ min: [1.9 - 0.21, 0, 1.55 - 0.21], max: [1.9 + 0.21, 0.46, 1.55 + 0.21] });
  });
  it('is on the storey that the file of a house names, and turned with the model', () => {
    // The hall upstairs.
    const plan = planHouse({ ...house('aurora'), models: [{ url: 'a.glb', at: [4, -2.4], size: [1, 1, 0.2], turn: 90, level: 'l2' }, { url: 'b.glb', at: [4, -2.4], size: [1, 1, 1], level: 'cellar-of-nobody' }] }, { quality: 0.3 }), [a] = plan.models!;
    expect(plan.models).toHaveLength(1); expect(plan.rooms[a!.zone]).toMatchObject({ name: 'Hall', level: 1 }); expect(a!.at[1]).toBeCloseTo(plan.storeys[1]!.floor, 5);
    const [min, max] = [0, 2].map((k) => [Math.min(...a!.colliders.map((c) => c.min[k]!)), Math.max(...a!.colliders.map((c) => c.max[k]!))]) as [number[], number[]];
    expect(min[1]! - min[0]!).toBeCloseTo(0.2, 5); expect(max[1]! - max[0]!).toBeCloseTo(1, 5);
    expect(plan.problems.join()).toMatch(/models\.1: there is no storey "cellar-of-nobody"/);
  }, 120_000);
  it('is explained when the file has it wrong', () => {
    expect(() => parseHomeSpec({ ...studio, models: [{ url: 'a.glb', at: [1, 1] }] })).toThrow(/models\.0\.size/);
    expect(planPlace({ kind: 'custom', source: { ...house('cutestarter'), models: [{ url: 'a.glb', at: [1, 1], size: [1, 1, 1], turned: 3 }] }, options: {} })).toMatchObject({ ok: false, problems: ['models.0: Unrecognized key: "turned"'] });
  });
});

describe('the shape of a model', () => {
  it('fits its place, stands on its foot in the middle of it, and keeps its proportions', async () => {
    const [batch] = fit(await read(glb([box()], [plain])), placed(), rooms);
    expect(batch!.bounds).toEqual({ min: [1.5, 0.5, 2.75], max: [2.5, 1, 3.25] });
    expect(batch).toMatchObject({ level: 1, castShadow: true, small: false, ranges: [{ zone: 0, part: 0, start: 0, count: 36 }] });
    expect(volume(batch!)).toBeCloseTo(1 * 0.5 * 0.5 * 2, 5);
    // It is lit as a thing in its room, in its own colors.
    expect([...batch!.tints.slice(0, 4)]).toEqual([128, 128, 128, 64]);
  });
  it('is turned counter-clockwise from above, with its light', async () => {
    const [batch] = fit(await read(glb([box()], [plain])), placed({ turn: 90 }), rooms), front = batch!.indices.at(-1)!;
    expect(batch!.bounds).toEqual({ min: [expect.closeTo(1.75, 5), 0.5, expect.closeTo(2.5, 5)], max: [expect.closeTo(2.25, 5), 1, expect.closeTo(3.5, 5)] });
    // What faced south faces east now.
    expect([...batch!.normals.slice(front * 4, front * 4 + 3)].map((v) => Math.round(v / 32767))).toEqual([1, 0, 0]);
  });
  it('may be seen from elsewhere when it reaches out of its room, or stands in the garden', async () => {
    const shapes = await read(glb([box()], [plain]));
    expect(fit(shapes, placed({ at: [0.2, 0, 3] }), rooms)[0]!.ranges[0]!.part).toBe(LOOSE);
    expect(fit(shapes, placed({ zone: 63 }), rooms)[0]).toMatchObject({ level: -1, ranges: [{ zone: 63, part: LOOSE }] });
  });
  it('comes out right side out from a mirrored node, and whole from several', async () => {
    const [shape] = await read(glb([box('mirrored', [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), box('other', [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 40, 0, 0, 1])], [plain]));
    expect(shape!.positions).toHaveLength(2 * 36 * 3); expect(volume(shape!)).toBeCloseTo(8, 3);
  });
  it('takes instances and bent things as they stand', () => {
    const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3)), many = new InstancedMesh(geometry, new MeshStandardMaterial(), 3), root = new Group();
    for (let i = 0; i < 3; i++) many.setMatrixAt(i, new Matrix4().makeTranslation(i * 2, 0, 0));
    const bent = new Mesh(geometry.clone(), new MeshStandardMaterial());
    bent.geometry.morphAttributes.position = [new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 3, 0]), 3)]; bent.updateMorphTargets(); bent.morphTargetInfluences![0] = 1;
    root.add(many, bent);
    const [instances, other] = shapesOf(root);
    expect(instances!.positions).toHaveLength(27); expect(Math.max(...instances!.positions)).toBe(5); expect([...instances!.normals.slice(0, 3)]).toEqual([0, 0, 1]);
    expect(other!.positions[7]).toBeCloseTo(3, 5);
  });
  it('is that of the samples: closed, lit from outside and light enough for a phone', async () => {
    // Pictures need a browser; the shapes do not.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    for (const [name, high] of [['lantern.glb', 0.36]] as const) {
      const bytes = Uint8Array.from(readFileSync(join(samples, name))), shapes = await read(bytes), batches = fit(shapes, placed({ size: [0.5, high, 0.5] }), rooms);
      expect(batches.reduce((n, b) => n + b.indices.length / 3, 0)).toBeLessThan(6000);
      for (const batch of batches) expect(volume(batch), name).toBeGreaterThan(0);
      expect(Math.max(...batches.map((b) => b.bounds.max[1])) - 0.5).toBeCloseTo(high, 4);
    }
  });
});

describe('the pictures of a model', () => {
  it('lose their finest steps, or are drawn smaller, until a device can hold them', () => {
    const step = (width: number) => ({ width, height: width / 2, data: new Uint8Array(16) }), packed = new CompressedTexture([4096, 2048, 1024, 512].map(step), 4096, 2048, RGBA_BPTC_Format as CompressedPixelFormat);
    fitPicture(packed, 1024);
    expect(packed.mipmaps).toHaveLength(2); expect(packed.image).toMatchObject({ width: 1024, height: 512 });
    const small = new Texture({ width: 256, height: 256 } as HTMLImageElement), version = small.version;
    fitPicture(small, 1024);
    expect(small.version).toBe(version);
  });
});

describe('loading', () => {
  beforeEach(() => { vi.stubGlobal('ProgressEvent', class extends Event {}); });
  afterEach(() => { vi.unstubAllGlobals(); });
  const renderer = { isWebGPURenderer: true, hasFeature: () => false } as unknown as WebGPURenderer;
  const wish = (...urls: string[]): Pick<HomePlan, 'models' | 'rooms' | 'colliders'> => { const boxes = urls.map((_, i) => ({ min: [i, 0, 0], max: [i + 1, 1, 1] }) as unknown as HomePlan['colliders'][number]); return { rooms, colliders: [...boxes], models: urls.map((url, i) => placed({ url, colliders: [boxes[i]!] })) }; };
  it('takes files that were dropped with the home, once for all the places they stand in', async () => {
    const plan = wish('models/box.glb', 'models/box.glb'), get = vi.fn(fetch);
    vi.stubGlobal('fetch', get);
    const set = await loadModels(plan, { renderer, base: 'https://example.com/homes/mine.json', light: true, files: new Map([['box.glb', new File([glb([box()], [plain])], 'box.glb')]]) });
    expect(set.problems).toEqual([]); expect(set.batches).toHaveLength(2); expect(get).toHaveBeenCalledTimes(1); expect(plan.colliders).toHaveLength(2);
    set.dispose();
  });
  it('takes a dropped file whatever signs are in its name', async () => {
    for (const [url, name] of [['chair 50%.glb', 'chair 50%.glb'], ['models/100%25.glb', '100%.glb'], ['st%C3%BChl%.glb', 'stühl%.glb']] as const) {
      const set = await loadModels(wish(url), { renderer, base: 'https://example.com/homes/mine.json', light: true, files: new Map([[name, new File([glb([box()], [plain])], name)]]) });
      expect({ problems: set.problems, batches: set.batches.length }, url).toEqual({ problems: [], batches: 1 });
      set.dispose();
    }
    expect((await loadModels(wish('chair 50%.glb'), { renderer, base: 'https://example.com/', light: true, files: new Map() })).problems).toEqual(['“chair 50%.glb” is missing. Drop it together with the home’s file.']);
  });
  /** This site with some files on it, and another one that `moved` leads to. As in a browser, blobs are fetched as well. */
  const site = (files: Record<string, BodyInit>, moved: string[] = []): { asked: string[] } => {
    const asked: string[] = [], real = fetch;
    vi.stubGlobal('fetch', async (what: Request | URL | string, init?: RequestInit) => {
      const url = what instanceof Request ? what.url : String(what), path = url.replace('https://example.com/', '');
      if (url.startsWith('blob:')) return real(what, init);
      asked.push(url);
      if (moved.includes(path)) { if (init?.redirect === 'error') throw new TypeError('Failed to fetch'); asked.push(`https://elsewhere.test/${path}`); return new Response(glb([box()], [plain])); }
      return path in files ? new Response(files[path]) : new Response(null, { status: 404 });
    });
    return { asked };
  };
  /** The same model as text, with its shape in a file beside it. */
  const text = (uri: string): string => { const file = glb([box()], [plain]), n = new DataView(file.buffer).getUint32(12, true), all = JSON.parse(new TextDecoder().decode(file.subarray(20, 20 + n))) as { buffers: object[] }; return JSON.stringify({ ...all, buffers: [{ ...all.buffers[0], uri }] }); };
  const shape = (): Uint8Array<ArrayBuffer> => { const file = glb([box()], [plain]); return file.slice(28 + new DataView(file.buffer).getUint32(12, true)); };

  it('follows no redirect for a home that a link opened, and says so', async () => {
    const { asked } = site({ 'homes/box.glb': glb([box()], [plain]) }, ['homes/moved.glb']), plan = wish('box.glb', 'moved.glb', 'gone.glb'), set = await loadModels(plan, { renderer, base: 'https://example.com/homes/linked.json', light: true });
    expect(asked.sort()).toEqual(['https://example.com/homes/box.glb', 'https://example.com/homes/gone.glb', 'https://example.com/homes/moved.glb']);
    expect(set.batches).toHaveLength(1); expect(plan.colliders).toHaveLength(1);
    expect(set.problems.sort()).toEqual(['“gone.glb” could not be loaded: its address answered 404', '“moved.glb” could not be loaded: its address gave no file of this site']);
    set.dispose();
  });
  it('takes what such a model is made of from this site as well, as seen from the model', async () => {
    const { asked } = site({ 'homes/a/box.gltf': text('../parts/box%20one.bin'), 'homes/parts/box%20one.bin': shape(), 'homes/off.gltf': text('https://elsewhere.test/box.bin'), 'homes/led.gltf': text('moved.bin') }, ['homes/moved.bin']);
    const set = await loadModels(wish('a/box.gltf', 'off.gltf', 'led.gltf'), { renderer, base: 'https://example.com/homes/linked.json', light: true });
    expect(set.batches).toHaveLength(1); expect(set.batches[0]!.indices).toHaveLength(36);
    expect(asked.filter((url) => !url.startsWith('https://example.com/'))).toEqual([]);
    expect(set.problems.sort()).toEqual(['“led.gltf” could not be loaded: it needs “moved.bin”, and its address gave no file of this site', '“off.gltf” could not be loaded: it needs “box.bin”, and its address is not on this site']);
    set.dispose();
  });
  it('lets a home of one’s own name a model anywhere on the web', async () => {
    const { asked } = site({}, ['chair.glb']), set = await loadModels(wish('https://example.com/chair.glb'), { renderer, base: 'https://example.com/', light: true, files: new Map() });
    expect(set.problems).toEqual([]); expect(asked).toContain('https://elsewhere.test/chair.glb');
    set.dispose();
  });
  it('names a file that was left behind, and asks no address for it', async () => {
    const get = vi.fn(fetch), plan = wish('models/gone.glb');
    vi.stubGlobal('fetch', get);
    const set = await loadModels(plan, { renderer, base: 'https://example.com/', light: true, files: new Map() });
    expect(set.problems).toEqual(['“gone.glb” is missing. Drop it together with the home’s file.']); expect(get).not.toHaveBeenCalled(); expect(plan.colliders).toEqual([]);
  });
  it('says what it could not load, and leaves no invisible thing in the way', async () => {
    const { asked } = site({}), plan = wish('gone.glb', 'javascript:alert(1)'), set = await loadModels(plan, { renderer, base: 'https://example.com/homes/mine.json', light: false });
    expect(set.batches).toEqual([]); expect(plan.colliders).toEqual([]); expect(asked).toEqual(['https://example.com/homes/gone.glb']);
    expect(set.problems.sort()).toEqual(['“gone.glb” could not be loaded: its address answered 404', '“javascript:alert(1)” could not be loaded: its address is not one of the web']);
  });
});
