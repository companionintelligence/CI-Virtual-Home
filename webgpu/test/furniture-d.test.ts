import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { greenery } from '../src/scene/furniture/greenery';
import { hobby } from '../src/scene/furniture/hobby';
import { kids } from '../src/scene/furniture/kids';
import type { PieceSet, PlacedItem, RoomPalette } from '../src/scene/furniture/kit';
import { outdoor } from '../src/scene/furniture/outdoor';
import { PIECES, placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder, type Aabb } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room, StyleKey } from '../src/scene/house/types';
import { packBatches, type Luminaire, type PlanItem, type PlanRoom } from '../src/scene/plan';
import { flaws } from './support/flaws';

const pieces: PieceSet = { ...greenery, ...kids, ...hobby, ...outdoor }, types = Object.keys(pieces), plants = new Set(Object.keys(greenery));
/** How far a piece reaches past the size its list gives: chairs round a table, a tub's steps, a car's mirrors. */
const BEYOND: Readonly<Record<string, number>> = { 'patio-set': 0.66, hottub: 0.66, car: 0.2 };
/** Triangles of a car, and what a rack over its roof may add to them as long as nothing rides on it. */
const CAR = 12900, RACK = 750;
/** What gardens hold, under the names the site places it by. A plain `bench` in a garden list is the garden bench. */
const GARDEN = ['car', 'mailbox', 'garden-bench', 'loungers', 'umbrella-table', 'picnic-table', 'swing-set', 'monkeybars', 'hammock', 'turtle-pool', 'bird-bath', 'garden-fountain', 'sandbox', 'hottub', 'firepit', 'bicycle', 'wheelbarrow', 'patio-set', 'lounger-set', 'outdoor-sofa', 'bbq-grill', 'fire-bowl', 'street-lamp', 'bin'];
const STYLES: readonly StyleKey[] = ['modern', 'farmhouse', 'cottage', 'mediterranean', 'mid-century', 'industrial', 'scandi', 'tropical', 'craftsman'];
const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] };
const paletteOf = (styleKey: StyleKey): RoomPalette => { const spec = { id: 'test', styleKey, palette: {} } as unknown as HouseSpec; return roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room); };

interface Options { quality?: number; seed?: string; palette?: RoomPalette; walls?: readonly Aabb[] }
interface Built { b: MeshBuilder; luminaires: Luminaire[]; items: PlanItem[] }
function built(item: PlacedItem, { quality = 1, seed = 'a', palette = paletteOf('cottage'), walls = [] }: Options = {}): Built {
  const out: Built = { b: new MeshBuilder(quality), luminaires: [], items: [] };
  out.b.colliders.push(...walls);
  if (!placeItem({ ...out, zone: 'room', level: 'l1', item: { ...item, y: 0 }, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3.1, seed })) throw new Error(`nothing builds ${item.type}`);
  return out;
}
const wrong = ({ b }: Built): string[] => packBatches(b, [room], { texelsPerMetre: 2 }).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind} ${m.finishes.join('+')}: ${flaws(m)}`);
const triangles = ({ b }: Built): number => [...b.batches.values()].reduce((n, m) => n + m.indexCount / 3, 0);
function bounds({ b }: Built): Aabb {
  const min: [number, number, number] = [Infinity, Infinity, Infinity], max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (const { positions, vertices } of b.batches.values()) for (let i = 0; i < vertices * 3; i++) { min[i % 3] = Math.min(min[i % 3]!, positions[i]!); max[i % 3] = Math.max(max[i % 3]!, positions[i]!); }
  return { min, max };
}

const folder = new URL('../public/homes/', import.meta.url), homes = readdirSync(folder).filter((name) => name.endsWith('.json') && name !== 'index.json').map((name) => JSON.parse(readFileSync(new URL(name, folder), 'utf8')) as HouseSpec);
interface Listed { item: PlacedItem; palette: RoomPalette; seed: string }
/** Every object of these kinds that the homes list, indoors and in the garden. */
const listed = homes.flatMap((spec): Listed[] => {
  const house = housePalette(spec), rooms = spec.levels.flatMap((l) => l.rooms ?? []), first = roomPalette(spec, house, rooms[0]!);
  const garden = ((spec.site ?? []) as readonly PlacedItem[]).map((item) => (item.type === 'bench' ? { ...item, type: 'garden-bench' } : item)).filter((i) => GARDEN.includes(i.type));
  return [...rooms.flatMap((r) => ((r.items ?? []) as readonly PlacedItem[]).filter((i) => i.type in pieces).map((item, i) => ({ item, palette: roomPalette(spec, house, r), seed: `${spec.id}:${r.name}:${i}` }))), ...garden.map((item, i) => ({ item, palette: first, seed: `${spec.id}:garden:${i}` }))];
});

describe('plants, children\'s rooms, hobbies and gardens', () => {
  it('are what the homes and their gardens get', () => {
    for (const type of types) expect(PIECES[type], type).toBe(pieces[type]);
    for (const type of GARDEN) expect(outdoor[type], type).toBeDefined();
    expect(new Set(listed.map((l) => l.item.type)).size).toBeGreaterThan(55);
  });

  it.each(types)('%s is sound in every style and on both tiers', (type) => {
    for (const style of STYLES) for (const variant of type === 'car' ? [0, 1, 2] : [undefined]) expect(wrong(built({ type, variant }, { palette: paletteOf(style), seed: style })), `${style} ${variant}`).toEqual([]);
    expect(wrong(built({ type }, { quality: 0.5 })), 'low tier').toEqual([]);
  });

  it('are built the same from the same seed, and no two plants alike', () => {
    const points = (type: string, seed: string): number[][] => [...built({ type }, { seed }).b.batches.values()].map((m) => [...m.positions.subarray(0, m.vertices * 3)]);
    for (const type of types) expect(points(type, 'a'), type).toEqual(points(type, 'a'));
    for (const type of plants) expect(points(type, 'b'), type).not.toEqual(points(type, 'a'));
  });

  it('are sound, stand on the ground, and keep to their sizes and budgets in every home', () => {
    const found: string[] = [];
    for (const { item, palette, seed } of listed) {
      const got = built(item, { palette, seed }), { min, max } = bounds(got), { size: [w, h, d], type } = got.items[0]!, name = `${type} of ${seed}`, count = triangles(got), hung = pieces[type]!.mount === 'ceiling', most = plants.has(type) ? 5000 : type === 'car' ? CAR + (item.rack === 'empty' ? RACK : 0) : 6600;
      if (wrong(got).length > 0) found.push(`${name}: ${wrong(got).join()}`);
      if (count > most) found.push(`${name}: ${count} triangles`);
      if (min[1] < -0.012 && type !== 'turtle-pool' && type !== 'hottub') found.push(`${name}: ${min[1].toFixed(3)} below the ground`);
      if (min[1] > 0.02 && !hung) found.push(`${name}: ${min[1].toFixed(3)} above the ground`);
      if (!hung && max[1] > (type === 'car' ? 1.9 : h * 1.12 + 0.08)) found.push(`${name}: ${max[1].toFixed(2)} tall, not ${h}`);
      if (!plants.has(type) && Math.max(max[0] - w / 2, -min[0] - w / 2, max[2] - d / 2, -min[2] - d / 2) > (BEYOND[type] ?? 0.14)) found.push(`${name}: ${[min, max].map((v) => v.map((q) => q.toFixed(2)).join()).join(' to ')}, not ${w} by ${d}`);
    }
    expect([...new Set(found)]).toEqual([]);
  }, 60_000);

  it('bends leaves back along a wall instead of growing through it', () => {
    const wall: Aabb = { min: [0.42, 0, -3], max: [0.56, 3, 3] }, corner: Aabb = { min: [-3, 0, -0.5], max: [3, 3, -0.36] };
    for (const type of ['indoor-palm', 'bird-of-paradise', 'monstera', 'zz-plant', 'peace-lily', 'fern']) {
      const free = built({ type }), beside = built({ type }, { walls: [wall, corner] }), { min, max } = bounds(beside);
      expect(bounds(free).max[0], type).toBeGreaterThan(type === 'fern' ? 0.3 : 0.36);
      expect(max[0], type).toBeLessThan(0.42); expect(min[2], type).toBeGreaterThan(-0.36);
      expect(wrong(beside), type).toEqual([]); expect(triangles(beside), type).toBe(triangles(free));
    }
    // A sofa ends below the leaves, and a doorway beside the plant leaves them alone.
    expect(bounds(built({ type: 'indoor-palm' }, { walls: [{ min: [0.42, 0, -1], max: [1.3, 0.85, 1] }] })).max[0]).toBeCloseTo(bounds(built({ type: 'indoor-palm' })).max[0], 5);
  });

  it('gives lamps and fire a light of their own', () => {
    for (const type of ['street-lamp', 'firepit', 'fire-bowl']) expect(built({ type }).luminaires.length, type).toBeGreaterThan(0);
    const flames = (type: string): boolean => [...built({ type }).b.batches.values()].some((m) => m.kind === 'flame' && m.indexCount > 0);
    expect(flames('firepit')).toBe(true); expect(flames('fire-bowl')).toBe(true);
  });
});
