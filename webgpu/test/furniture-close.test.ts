import { describe, expect, it } from 'vitest';
import type { PlacedItem, RoomPalette } from '../src/scene/furniture/kit';
import { cast, soFar, within } from '../src/scene/furniture/parts/c/probe';
import { paintable, PIECES, placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room, StyleKey } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { flaws } from './support/flaws';

const STYLES: readonly StyleKey[] = ['modern', 'farmhouse', 'cottage', 'mediterranean', 'mid-century', 'industrial', 'scandi', 'tropical', 'craftsman'];
const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] };
const paletteOf = (styleKey: StyleKey): RoomPalette => { const spec = { id: 'test', styleKey, palette: {} } as unknown as HouseSpec; return roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room); };
const palettes = STYLES.map(paletteOf);
function built(item: PlacedItem, { palette = palettes[0]!, seed = 'a', quality = 1 }: { palette?: RoomPalette; seed?: string; quality?: number } = {}): MeshBuilder {
  const b = new MeshBuilder(quality);
  if (!placeItem({ b, zone: 'room', level: 'l1', item: { ...item, y: 0 }, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed, luminaires: [], items: [] })) throw new Error(`nothing builds ${item.type}`);
  return b;
}

/** What stands on the floor but is partly fixed to the wall behind it, and what is all petals, which lie close to each other without touching, or paint on the steps of another, or hangs from the walls at its two ends. */
const ON_WALL = /sink$|vanity$|^workbench$|^fireplace$|^tape-line$|^level-shower$|^stone-trough$/, PETALS = /^(flower-(stand|buckets)|step-edges|shower-curtain)$/;
/**
 * Parts of a piece that touch nothing. Its triangles are set into cells of a centimeter, and those that hang together are followed from the floor, the wall or the ceiling it is fixed to.
 * A body without a bottom counts as standing on the legs that end inside it, and what lies in a basket as lying there.
 */
function adrift({ batches }: MeshBuilder, mounts: readonly string[]): string[] {
  const cell = 0.01, lists = [...batches.values()].filter((m) => m.indexCount > 0), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity], corner = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const { positions: p, indices, indexCount } of lists) for (let i = 0; i < indexCount * 3; i++) { const k = i % 3, v = p[indices[(i - k) / 3]! * 3 + k]!; min[k] = Math.min(min[k]!, v); max[k] = Math.max(max[k]!, v); }
  const [nx, ny, nz] = min.map((v, k) => Math.ceil((max[k]! - v) / cell) + 3) as [number, number, number], of = new Int32Array(nx * ny * nz), at = (x: number, y: number, z: number): number => x + nx * (y + ny * z);
  for (const { positions: p, indices, indexCount } of lists) for (let i = 0; i < indexCount; i += 3) {
    for (let k = 0; k < 9; k++) corner[k] = (p[indices[i + Math.floor(k / 3)]! * 3 + k % 3]! - min[k % 3]!) / cell + 1;
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = corner as [number, number, number, number, number, number, number, number, number], n = Math.max(1, Math.ceil(Math.max(Math.hypot(ax - bx, ay - by, az - bz), Math.hypot(bx - cx, by - cy, bz - cz), Math.hypot(cx - ax, cy - ay, cz - az)) / 0.7));
    for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const w = n - u - v; of[at(Math.floor((ax * w + bx * u + cx * v) / n), Math.floor((ay * w + by * u + cy * v) / n), Math.floor((az * w + bz * u + cz * v) / n))] = -1; }
  }
  const parts: { cells: number[]; low: number[]; high: number[] }[] = [];
  for (let c = 0; c < of.length; c++) if (of[c] === -1) {
    const cells = [c], low = [nx, ny, nz], high = [0, 0, 0]; of[c] = parts.length + 1;
    for (const q of cells) {
      const x = q % nx, y = Math.floor(q / nx) % ny, z = Math.floor(q / (nx * ny));
      [x, y, z].forEach((v, k) => { low[k] = Math.min(low[k]!, v); high[k] = Math.max(high[k]!, v); });
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const o = at(x + i, y + j, z + k); if (of[o] === -1) { of[o] = parts.length + 1; cells.push(o); } }
    }
    parts.push({ cells, low, high });
  }
  const fast = new Set(parts.flatMap(({ low, high }, i) => (mounts.some((mount) => (mount === 'wall' || mount === 'front' ? low[2]! < 5 : mount === 'ceiling' ? high[1]! > ny - 6 : low[1]! * cell + min[1]! < 0.045)) ? [i + 1] : [])));
  /** Whether cells of a kind lie on all four sides of a place, at its height. */
  const amid = (c: number, is: (part: number) => boolean): boolean => { const x = c % nx, y = Math.floor(c / nx) % ny, z = Math.floor(c / (nx * ny)); return ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).every(([i, k]) => { for (let u = x + i, v = z + k; u >= 0 && v >= 0 && u < nx && v < nz; u += i, v += k) if (is(of[at(u, y, v)]!)) return true; return false; }); };
  for (let grown = true; grown;) {
    grown = false;
    parts.forEach(({ cells, low, high }, i) => {
      if (fast.has(i + 1)) return;
      const inside = parts.some(({ cells: legs }, j) => fast.has(j + 1) && legs.some((c) => { const p = [c % nx, Math.floor(c / nx) % ny, Math.floor(c / (nx * ny))]; return p.every((v, k) => v >= low[k]! && v <= high[k]!) && amid(c, (o) => o === i + 1); })), middle = cells[Math.floor(cells.length / 2)]!;
      if (inside || amid(middle, (o) => fast.has(o))) { fast.add(i + 1); grown = true; }
    });
  }
  return parts.flatMap(({ cells, low, high }, i) => (fast.has(i + 1) || cells.length < 6 ? [] : [low.map((v, k) => `${((v - 1) * cell + min[k]!).toFixed(2)}..${(high[k]! * cell + min[k]!).toFixed(2)}`).join(' ')]));
}

describe('furniture from close by', () => {
  it.each(Object.keys(PIECES).filter((type) => !PETALS.test(type)))('%s holds together, with no part adrift', (type) => {
    expect(adrift(built({ type }), [PIECES[type]!.mount ?? 'floor', ...(ON_WALL.test(type) ? ['wall'] : [])])).toEqual([]);
  });

  it('closes the walls of vases and jugs up to their lips, whatever their form', () => {
    const open = new Set<string>();
    for (const type of ['vase', 'flower-jug', 'pampas-vase']) for (const [s, palette] of palettes.entries()) for (const seed of ['a', 'b', 'c']) for (const quality of [1, 0.5]) {
      const solid = within(soFar(built({ type }, { palette, seed, quality })), { min: [-1, -1, -1], max: [1, 3, 1] }), tall = Math.max(...solid.filter((_, i) => i % 3 === 1));
      for (let i = 1; i < 60; i++) {
        const y = tall * i / 60, inside = Array.from({ length: 8 }, (_, a) => { const turn = a * Math.PI / 4 + 0.13, x = Math.cos(turn), z = Math.sin(turn); return cast(solid, [x * 0.9, y, z * 0.9], [-x, 0, -z], 0.9)[0]?.front === false; });
        // A single look may end in the cut end of a twig.
        if (inside.filter(Boolean).length > 1) open.add(`${type} ${STYLES[s]} ${seed} ${quality}: ${(y / tall).toFixed(2)}`);
      }
    }
    expect([...open]).toEqual([]);
  });

  it('folds towels and throws without a face turned inside out', () => {
    const torn: string[] = [];
    for (const type of ['towel-rail', 'heated-towel-rail', 'towel-ladder', 'towel-ring-set', 'bathtub', 'throw-blanket']) for (let i = 0; i < 24; i++) for (const quality of [1, 0.75, 0.5]) {
      const b = built({ type }, { palette: palettes[i % palettes.length], seed: `${i}`, quality }), bad = packBatches(b, [room], { texelsPerMetre: 2 }).batches.reduce((sum, m) => sum + flaws(m), 0);
      if (bad > 0) torn.push(`${type} ${i} ${quality}: ${bad}`);
    }
    expect(torn).toEqual([]);
  });
});

describe('paint', () => {
  const shares = (color: string): number[] => [1, 3, 5].map((i) => { const c = Number.parseInt(color.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

  it('is never whiter than fresh white paint, and keeps its hue and its order', () => {
    expect(paintable('#8a7f70')).toBe('#8a7f70'); expect(paintable('#fff')).toBe(paintable('#ffffff'));
    const whites = ['#dcdcdc', '#e6e6e6', '#f0f0f0', '#fafafa', '#ffffff'].map((c) => shares(paintable(c))[0]!);
    expect(whites.at(-1)).toBeLessThan(0.81); expect([...whites].sort((p, q) => p - q)).toEqual(whites);
    const [r, g, b] = shares(paintable('#fff3d6')) as [number, number, number], [r0, g0, b0] = shares('#fff3d6') as [number, number, number];
    expect(r).toBeLessThan(0.81); expect(g / r).toBeCloseTo(g0 / r0, 1); expect(b / r).toBeCloseTo(b0 / r0, 1);
  });

  it('is what a piece listed in pure white gets', () => {
    for (const type of ['dining-table', 'coffee-table', 'desk', 'chest-of-drawers', 'sofa']) if (PIECES[type]) {
      const packed = packBatches(built({ type, color: '#ffffff' }), [room], { texelsPerMetre: 2 }).batches.filter((m) => m.kind === 'surface');
      // Three bytes hold the square root of a quarter of the color; bit 6 of the fourth marks a color of its own.
      for (const { tints } of packed) for (let i = 0; i < tints.length; i += 4) if (tints[i + 3]! & 64) expect(Math.max(tints[i]!, tints[i + 1]!, tints[i + 2]!), type).toBeLessThanOrEqual(Math.ceil(Math.sqrt(0.81 / 4) * 255));
    }
  });
});
