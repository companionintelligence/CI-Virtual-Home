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

  // What is upholstered bends everywhere, so what it may have grows with its surface: about 1020 triangles a square metre, facets of 4 to 5 cm.
  it.each(types)('%s keeps to its size and its budget', (type) => {
    const [w, h, d] = sizeOf({ type }), { mount } = pieces[type]!;
    for (const style of ['cottage', 'mid-century', 'modern'] as const) {
      const { batches } = built({ type }, style), low = [9, 9, 9], high = [-9, -9, -9];
      for (const { positions } of batches) for (let i = 0; i < positions.length; i++) { low[i % 3] = Math.min(low[i % 3]!, positions[i]!); high[i % 3] = Math.max(high[i % 3]!, positions[i]!); }
      const [x, y, z] = [0, 1, 2].map((i) => high[i]! - low[i]!) as [number, number, number], big = Math.max(x, z) >= 1.4 || y >= 1.6, small = Math.max(x, y, z) < 0.44, surface = x * z + 2 * y * (x + z);
      expect(triangles(batches), style).toBeLessThanOrEqual(small ? 740 : Math.max(big ? 6000 : 2500, 500 + 1020 * surface));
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
      // Straight down on the middle of every piece of it that faces up: nothing of the duvet may be above.
      for (const { at: [p, q, r], wool: over } of faces) {
        if (!over || (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]) < 6e-4) continue;
        const px = (p[0] + q[0] + r[0]) / 3, pz = (p[2] + q[2] + r[2]) / 3;
        const top = faces.reduce<{ y: number; wool: boolean }>((best, { at: [a, b, c], wool: is }) => {
          if (Math.min(a[0], b[0], c[0]) > px || Math.max(a[0], b[0], c[0]) < px || Math.min(a[2], b[2], c[2]) > pz || Math.max(a[2], b[2], c[2]) < pz) return best;
          const area = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]), u = ((px - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (pz - a[2])) / area, v = ((b[0] - a[0]) * (pz - a[2]) - (px - a[0]) * (b[2] - a[2])) / area, y = a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v;
          return Math.abs(area) > 1e-9 && u >= 0 && v >= 0 && u + v <= 1 && y > best.y ? { y, wool: is } : best;
        }, { y: 0, wool: false });
        expect(top.wool, `${type} ${seed} at ${px.toFixed(2)}, ${pz.toFixed(2)}`).toBe(true);
      }
    }
    expect(worn).toBeGreaterThanOrEqual(36);
  });

  it('keeps no straight piece on a bend that lies more than the error it was given off the curve', () => {
    const b = new MeshBuilder(1), coarse = new MeshBuilder(0.5), off = (r: number, turn: number, n: number): number => r * (1 - Math.cos(turn / n / 2));
    for (const r of [0.004, 0.02, 0.07, 0.3]) for (const turn of [Math.PI / 2, 2 * Math.PI]) {
      const n = b.facets(r, turn); expect(off(r, turn, n)).toBeLessThanOrEqual(0.0015 + 1e-9);
      if (n > 1) expect(off(r, turn, n - 1)).toBeGreaterThan(0.0015); expect(coarse.facets(r, turn)).toBeLessThanOrEqual(n);
    }
    // Slim things get fewer than were asked for, broad ones more.
    expect(b.turns(14, 0.003)).toBeLessThan(14); expect(b.turns(14, 0.2)).toBeGreaterThan(20); expect(b.turns(14, 0.05)).toBe(14);
  });

  it('lays out scatter pillows that differ from each other and from the next home', () => {
    const cloth = (seed: string): string => built({ type: 'sofa' }, 'cottage', 1, seed).batches.map((m) => m.finishes.join()).join(), looks = new Set(['a', 'b', 'c', 'd', 'e', 'f'].map((seed) => `${cloth(seed)} ${triangles(built({ type: 'sofa' }, 'cottage', 1, seed).batches)}`));
    expect(looks.size).toBeGreaterThanOrEqual(5);
  });

  it('sews the two sides of every scatter pillow together all the way round', () => {
    for (const quality of [1, 0.5]) for (const seed of Array.from({ length: 12 }, (_, i) => `s${i}`)) for (const { positions: p, indices } of built({ type: 'cushion-set' }, 'cottage', quality, seed).batches) {
      // Where cloth is closed, every edge has a face on either side of it.
      const known: number[] = [], name = Array.from({ length: p.length / 3 }, (_, i) => { const same = known.find((j) => Math.hypot(p[i * 3]! - p[j * 3]!, p[i * 3 + 1]! - p[j * 3 + 1]!, p[i * 3 + 2]! - p[j * 3 + 2]!) < 5e-5); if (same === undefined) known.push(i); return same ?? i; }), sides = new Map<string, number>();
      for (let f = 0; f < indices.length; f += 3) for (const [a, c] of [[0, 1], [1, 2], [2, 0]] as const) { const at = name[indices[f + a]!]!, to = name[indices[f + c]!]!; if (at !== to) { const edge = `${Math.min(at, to)} ${Math.max(at, to)}`; sides.set(edge, (sides.get(edge) ?? 0) + 1); } }
      expect([...sides].filter(([, n]) => n % 2 !== 0), `${quality} ${seed}`).toEqual([]);
    }
  });

  it('hangs curtains without a slit in them, however their folds fall', () => {
    for (const type of ['curtains', 'cafe-curtain']) for (const seed of Array.from({ length: 40 }, (_, i) => `s${i}`)) for (const w of [0.7, 1.6, 3]) {
      for (const { positions: p, indices } of built({ type, w }, 'cottage', 1, seed).batches.filter(({ kind }) => kind === 'thin')) {
        // A whole panel has one more point and triangle than edges, a sash as many, and a panel with a slit no more than that.
        const name = (i: number): string => [0, 1, 2].map((k) => Math.round(p[i * 3 + k]! * 1e4)).join(), over = new Map<string, string>(), root = (v: string): string => { let at = v; while (over.get(at) !== at) at = over.get(at)!; return at; }, edges = new Set<string>(), faces: string[] = [];
        for (let f = 0; f < indices.length; f += 3) {
          const names = [0, 1, 2].map((k) => name(indices[f + k]!)) as [string, string, string];
          for (const v of names) if (!over.has(v)) over.set(v, v);
          for (const [a, c] of [[0, 1], [1, 2], [2, 0]] as const) { edges.add([names[a], names[c]].sort().join(' ')); over.set(root(names[a]), root(names[c])); }
          faces.push(names[0]);
        }
        const count = new Map<string, { points: number; sum: number }>(), add = (v: string, by: number, points = 0): void => { const at = root(v), had = count.get(at) ?? { points: 0, sum: 0 }; count.set(at, { points: had.points + points, sum: had.sum + by }); };
        for (const v of over.keys()) add(v, 1, 1);
        for (const e of edges) add(e.split(' ')[0]!, -1);
        for (const v of faces) add(v, 1);
        for (const { points, sum } of count.values()) if (points > 100) expect(sum, `${type} ${w} ${seed}`).toBe(1);
      }
    }
  }, 40_000);

  it('hangs the sheers behind the curtains, not through them', () => {
    let veiled = 0;
    for (const seed of Array.from({ length: 24 }, (_, i) => `s${i}`)) {
      const veil = new Map<number, number>(), heavy = new Map<number, number>();
      for (const m of built({ type: 'curtains', w: 2.2 }, 'modern', 1, seed).batches.filter(({ kind }) => kind === 'thin')) for (let i = 0; i < m.positions.length / 3; i++) {
        const z = m.positions[i * 3 + 2]!, sheer = FINISHES[finishPart(m.normals[i * 4 + 3]!)] === 'sheer';
        if (sheer) veil.set(0, Math.max(veil.get(0) ?? -9, z)); else heavy.set(0, Math.min(heavy.get(0) ?? 9, z));
      }
      if (veil.size > 0) { veiled++; expect(heavy.get(0)! - veil.get(0)!, seed).toBeGreaterThan(0.001); }
    }
    expect(veiled).toBeGreaterThan(5);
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
  it('leaves the lowest boards of a bookcase clear for whoever climbs, and curtains without their sheers', () => {
    const on = (item: PlacedItem): number => built(item).batches.reduce((n, { positions }) => { for (let i = 0; i < positions.length; i += 3) if (Math.abs(positions[i]!) < 0.5 && positions[i + 1]! > 0.12 && positions[i + 1]! < 1.05) n++; return n; }, 0);
    expect(on({ type: 'bookshelf' })).toBeGreaterThan(200); expect(on({ type: 'bookshelf', clear: 3 } as PlacedItem)).toBe(0);
    const veils = (item: PlacedItem): number => ['a', 'b', 'c', 'd', 'e', 'f'].filter((seed) => built(item, 'cottage', 1, seed).batches.some((m) => m.finishes.includes('sheer'))).length;
    expect(veils({ type: 'curtains' })).toBeGreaterThan(0); expect(veils({ type: 'curtains', sheer: false } as PlacedItem)).toBe(0);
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
