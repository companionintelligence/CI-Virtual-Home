import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { beds } from '../src/scene/furniture/beds';
import type { PieceSet, PlacedItem, RoomPalette } from '../src/scene/furniture/kit';
import { placeItem } from '../src/scene/furniture/registry';
import { seating } from '../src/scene/furniture/seating';
import { storage } from '../src/scene/furniture/storage';
import { tables } from '../src/scene/furniture/tables';
import { textiles } from '../src/scene/furniture/textiles';
import { FINISHES } from '../src/rendering/materials/finishes';
import { MeshBuilder, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room, StyleKey } from '../src/scene/house/types';
import { packBatches, type PackedBatch, type PlanRoom } from '../src/scene/plan';
import { flaws } from './support/flaws';
import { finishPart } from '../src/scene/walls';

const pieces: PieceSet = { ...seating, ...tables, ...beds, ...textiles, ...storage }, types = Object.keys(pieces);
const STYLES: readonly StyleKey[] = ['modern', 'farmhouse', 'cottage', 'mediterranean', 'mid-century', 'industrial', 'scandi', 'tropical', 'craftsman'];
const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] };
const paletteOf = (styleKey: StyleKey): RoomPalette => { const spec = { id: 'test', styleKey, palette: {} } as unknown as HouseSpec; return roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room); };

function place(b: MeshBuilder, item: PlacedItem, palette: RoomPalette, seed = 'a'): void {
  if (!placeItem({ b, zone: 'room', level: 'l1', item, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed, luminaires: [], items: [] })) throw new Error(`nothing builds ${item.type}`);
}
const pack = (b: MeshBuilder): readonly PackedBatch[] => packBatches(b, [room], { texelsPerMetre: 2 }).batches;
const built = (item: PlacedItem, style: StyleKey = 'cottage', quality = 1, seed?: string): { b: MeshBuilder; batches: readonly PackedBatch[] } => { const b = new MeshBuilder(quality); place(b, item, paletteOf(style), seed); return { b, batches: pack(b) }; };
const wrong = (batches: readonly PackedBatch[]): string[] => batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind} ${m.finishes.join('+')}: ${flaws(m)}`);
const triangles = (batches: readonly PackedBatch[]): number => batches.reduce((n, m) => n + m.indices.length / 3, 0);
/** [width, height, depth] an item takes in a home. */
const sizeOf = (item: PlacedItem): [number, number, number] => { const [w, h, d] = pieces[item.type]!.size, r = item.r ? item.r * 2 : undefined; return [item.w ?? r ?? w, item.h ?? h, item.d ?? r ?? d]; };

describe('seating, tables, beds, textiles and storage', () => {
  it.each(types)('%s is sound in every style and on both tiers', (type) => {
    for (const style of STYLES) expect(wrong(built({ type }, style).batches), style).toEqual([]);
    expect(wrong(built({ type }, 'modern', 0.5).batches), 'low tier').toEqual([]);
  });

  it.each(types)('%s keeps to its size and its budget', (type) => {
    const [w, h, d] = sizeOf({ type }), { mount } = pieces[type]!;
    for (const style of ['cottage', 'mid-century', 'modern'] as const) {
      const { batches } = built({ type }, style), low = [9, 9, 9], high = [-9, -9, -9];
      for (const { positions } of batches) for (let i = 0; i < positions.length; i++) { low[i % 3] = Math.min(low[i % 3]!, positions[i]!); high[i % 3] = Math.max(high[i % 3]!, positions[i]!); }
      const [x, y, z] = [0, 1, 2].map((i) => high[i]! - low[i]!) as [number, number, number], big = Math.max(x, z) >= 1.4 || y >= 1.6, small = Math.max(x, y, z) < 0.44;
      expect(triangles(batches), style).toBeLessThanOrEqual(big ? 6000 : small ? 700 : 2500);
      expect(Math.max(-low[0]!, high[0]!) - w / 2, `${style} width`).toBeLessThan(0.1); expect(Math.max(-low[2]!, high[2]!) - d / 2, `${style} depth`).toBeLessThan(0.08);
      if (mount !== 'wall') { expect(low[1]!, `${style} foot`).toBeGreaterThan(-0.01); expect(high[1]! - h, `${style} height`).toBeLessThan(mount === 'rug' ? 0.02 : 0.24); }
    }
  });

  it('lays the throw on every bed clear of the duvet under it', () => {
    let worn = 0;
    for (const type of Object.keys(beds)) for (const quality of [1, 0.5]) for (const seed of ['a', 'b', 'c']) {
      const faces = built({ type }, 'mid-century', quality, seed).batches.filter((m) => m.kind === 'surface').flatMap((m) => Array.from({ length: m.indices.length / 3 }, (_, f) => {
        const at = [0, 1, 2].map((k): Vec3 => { const i = m.indices[f * 3 + k]! * 3; return [m.positions[i]!, m.positions[i + 1]!, m.positions[i + 2]!]; }) as [Vec3, Vec3, Vec3];
        return { at, wool: ['wool', 'knit'].includes(FINISHES[finishPart(m.normals[m.indices[f * 3]! * 4 + 3]!)]!) };
      })).filter(({ at }) => at.every(([, y, z]) => y < 0.9 && z > 0.1)), wool = faces.filter((face) => face.wool).flatMap((face) => face.at);
      if (wool.length < 60) continue;
      worn++;
      const x = Math.max(...wool.map((q) => q[0])) * 0.9, z0 = Math.min(...wool.map((q) => q[2])) + 0.015, z1 = Math.max(...wool.map((q) => q[2])) - 0.015;
      for (let i = 0; i <= 20; i++) for (let j = 0; j <= 8; j++) {
        const px = -x + 2 * x * i / 20, pz = z0 + (z1 - z0) * j / 8;
        const top = faces.reduce<{ y: number; wool: boolean }>((best, { at: [a, b, c], wool: is }) => {
          const area = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]), u = ((px - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (pz - a[2])) / area, v = ((b[0] - a[0]) * (pz - a[2]) - (px - a[0]) * (b[2] - a[2])) / area, y = a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v;
          return Math.abs(area) > 1e-9 && u >= 0 && v >= 0 && u + v <= 1 && y > best.y ? { y, wool: is } : best;
        }, { y: 0, wool: false });
        expect(top.wool, `${type} ${seed} at ${px.toFixed(2)}, ${pz.toFixed(2)}`).toBe(true);
      }
    }
    expect(worn).toBeGreaterThanOrEqual(36);
  });

  it('builds the same thing from the same seed, and another from another', () => {
    const points = (seed: string): number[][] => built({ type: 'bookshelf' }, 'cottage', 1, seed).batches.map((m) => [...m.positions]);
    expect(points('a')).toEqual(points('a')); expect(points('b')).not.toEqual(points('a'));
  });

  it('leaves floors, rugs and the inside of a corner sofa free to walk on', () => {
    const blocks = (item: PlacedItem, x: number, z: number): boolean => built(item).b.colliders.some(({ min, max }) => x > min[0] && x < max[0] && z > min[2] && z < max[2] && min[1] < 1.6 && max[1] > 0.25);
    for (const type of types.filter((t) => pieces[t]!.mount === 'rug')) expect(blocks({ type }, 0, 0), type).toBe(false);
    expect(blocks({ type: 'curtains' }, 0, 0)).toBe(false); expect(blocks({ type: 'sofa' }, 0, 0)).toBe(true); expect(blocks({ type: 'bunk-bed' }, 0, 0)).toBe(true);
    for (const [hand, x] of [['left', 0.9], ['right', -0.9]] as const) { expect(blocks({ type: 'l-sectional', hand }, x, 0.5), hand).toBe(true); expect(blocks({ type: 'l-sectional', hand }, -x, 0.5), hand).toBe(false); }
  });
});

interface Listed extends PlacedItem { dk?: string }
const folder = new URL('../public/homes/', import.meta.url), homes = readdirSync(folder).filter((name) => name.endsWith('.json') && name !== 'index.json').map((name) => JSON.parse(readFileSync(new URL(name, folder), 'utf8')) as HouseSpec);
describe('every home', () => {
  it('is here', () => { expect(homes.length).toBe(36); });
  it.each(homes.map((spec) => [spec.id, spec] as const))('%s is furnished soundly', (_id, spec) => {
    const b = new MeshBuilder(), house = housePalette(spec);
    for (const level of spec.levels) for (const r of level.rooms ?? []) for (const [i, item] of ((r.items ?? []) as readonly Listed[]).entries()) if (item.type in pieces) place(b, item, roomPalette(spec, house, r), `${spec.id}:${r.name}:${i}`);
    expect(wrong(pack(b))).toEqual([]);
  });
});
