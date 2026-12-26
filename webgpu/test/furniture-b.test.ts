import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bathroom } from '../src/scene/furniture/bathroom';
import type { LampShape, PieceSet, PlacedItem, RoomPalette } from '../src/scene/furniture/kit';
import { kitchen } from '../src/scene/furniture/kitchen';
import { lamps } from '../src/scene/furniture/lamps';
import { cast, soFar, within } from '../src/scene/furniture/parts/c/probe';
import { PIECES, placeItem } from '../src/scene/furniture/registry';
import { FINISHES, SPECS } from '../src/rendering/materials/finishes';
import { MeshBuilder, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { contains, createHouse, type House } from '../src/scene/house/context';
import { buildFixtures, MAX_CANS, propped } from '../src/scene/house/fixtures';
import { furnish } from '../src/scene/house/furnish';
import { fitToMetric } from '../src/scene/house/metric';
import { buildRoofs } from '../src/scene/house/roofs';
import { buildShell } from '../src/scene/house/shell';
import { Interior, type Panel } from '../src/scene/house/shell/interior';
import { buildSite } from '../src/scene/house/site';
import { floorHoles } from '../src/scene/house/stairs';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room, StyleKey } from '../src/scene/house/types';
import { packBatches, type Luminaire, type PackedBatch, type PlanItem, type PlanRoom } from '../src/scene/plan';
import { flaws } from './support/flaws';
import { finishPart } from '../src/scene/walls';

const pieces: PieceSet = { ...kitchen, ...bathroom, ...lamps }, types = Object.keys(pieces);
const STYLES: readonly StyleKey[] = ['modern', 'farmhouse', 'cottage', 'mediterranean', 'mid-century', 'industrial', 'scandi', 'tropical', 'craftsman'];
const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] };
const paletteOf = (styleKey: StyleKey): RoomPalette => { const spec = { id: 'test', styleKey, palette: {} } as unknown as HouseSpec; return roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room); };

interface Built { b: MeshBuilder; luminaires: Luminaire[]; items: PlanItem[] }
function built(item: PlacedItem, style: StyleKey = 'cottage', { quality = 1, seed = 'a', palette = paletteOf(style) }: { quality?: number; seed?: string; palette?: RoomPalette } = {}): Built {
  const out: Built = { b: new MeshBuilder(quality), luminaires: [], items: [] };
  if (!placeItem({ ...out, zone: 'room', level: 'l1', item, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3.1, seed })) throw new Error(`nothing builds ${item.type}`);
  return out;
}
const pack = (b: MeshBuilder): readonly PackedBatch[] => packBatches(b, [room], { texelsPerMetre: 2 }).batches;
const wrong = (b: MeshBuilder): string[] => pack(b).filter((m) => flaws(m) > 0).map((m) => `${m.kind} ${m.finishes.join('+')}: ${flaws(m)}`);
const triangles = (b: MeshBuilder): number => [...b.batches.values()].reduce((n, m) => n + m.indexCount / 3, 0);
/** What a type can look like, by the options that change its shape. */
const LOOKS: Record<string, Partial<PlacedItem>[]> = {
  'counter-run': [{ w: 0.6 }, { w: 3.2, top: 'butcher' }], 'corner-run': [{ hand: 'left' }, { hand: 'right' }], 'sink-run': [{ w: 2.4 }, { w: 1 }, { bare: true }], worktop: [{ free: true }, { cuts: [{ at: -0.3, half: 0.29, back: 0.335, notch: false }] }, { w: 3, top: 'butcher', cuts: [{ at: 0.4, half: 0.4, back: 0.112, notch: true }] }],
  'upper-cabinets': [{ glass: true, w: 1.8 }, { w: 0.6 }, { open: true, w: 1.8 }], 'counter-filler': [{ w: 0.01, blank: true }, { w: 0.3 }], 'kitchen-island': [{ w: 3, stools: 4 }], 'breakfast-bar': [{ w: 2.4 }],
  fridge: [{ finish: 'steel' }, { finish: 'cabinet' }], dishwasher: [{ finish: 'steel' }, { color: '#dcdcd8' }], 'range-hood': [{ finish: 'steel' }, { color: '#e6e0d4' }], 'place-setting': [{ variant: 0 }, { variant: 1 }, { variant: 2 }],
  'table-lamp': [{ variant: 0 }, { variant: 1 }, { variant: 2 }, ...['globe', 'cone', 'mushroom', 'tripod', 'drum'].map((lamp) => ({ lamp }))], 'floor-lamp': ['globe', 'cone', 'mushroom', 'tripod', 'drum'].map((lamp) => ({ lamp })), 'candle-trio': [{ variant: 0 }, { variant: 1 }, { variant: 2 }], 'pendant-lamp': [{ w: 0.2 }, { color: '#22262a' }, { color: '#efe8da', w: 0.5 }, { color: '#efe8da', w: 0.3 }, { color: '#8fa66a' }, { color: '#b08d57', w: 0.3 }, { color: '#d9e6cf', w: 0.46, y: 4.9, drop: 1 }, { color: '#d9e6cf', y: 4.9, crook: [0.2, 0.5] }],
};
const looks = (type: string): PlacedItem[] => [{ type }, ...(LOOKS[type] ?? []).map((o) => ({ ...o, type }))];

const folder = new URL('../public/homes/', import.meta.url), homes = readdirSync(folder).filter((name) => name.endsWith('.json') && name !== 'index.json').map((name) => JSON.parse(readFileSync(new URL(name, folder), 'utf8')) as HouseSpec);
/** Every object of these kinds that the homes list, with its room's palette. */
const listed = homes.flatMap((spec) => { const house = housePalette(spec); return spec.levels.flatMap((l) => (l.rooms ?? []).flatMap((r) => ((r.items ?? []) as readonly PlacedItem[]).filter((i) => i.type in pieces).map((item, i) => ({ item, palette: roomPalette(spec, house, r), seed: `${spec.id}:${r.name}:${i}` })))); });

describe('kitchens, bathrooms, laundry and lamps', () => {
  it('are what the homes get', () => { for (const type of types) expect(PIECES[type], type).toBe(pieces[type]); });

  it.each(types)('%s is sound in every style and on both tiers', (type) => {
    for (const item of looks(type)) { for (const style of STYLES) expect(wrong(built(item, style).b), `${style} ${JSON.stringify(item)}`).toEqual([]); expect(wrong(built(item, 'modern', { quality: 0.5 }).b), 'low tier').toEqual([]); }
  });

  it('are built the same from the same seed', () => {
    const points = (type: string, seed: string): number[][] => [...built({ type }, 'cottage', { seed }).b.batches.values()].map((m) => [...m.positions]);
    for (const type of types) expect(points(type, 'a'), type).toEqual(points(type, 'a'));
    expect(points('fruit-bowl', 'b')).not.toEqual(points('fruit-bowl', 'a'));
  });

  it('keep to their sizes and budgets in every home', () => {
    const over: string[] = [];
    for (const { item, palette, seed } of listed) {
      const { b, items: [placed] } = built(item, 'modern', { palette, seed }), [w, h, d] = placed!.size, most = Math.max(w, d) >= 1.1 || h >= 1.6 || item.type === 'chandelier' ? 6700 : item.type === 'wine-rack' ? 4200 : item.type === 'fruit-bowl' ? 2400 : item.type === 'kitchen-cart' ? 4500 : Math.max(w, h, d) >= 0.45 ? 3750 : 1500, n = triangles(b), low = [9, 9, 9], high = [-9, -9, -9];
      for (const m of b.batches.values()) for (let i = 0; i < m.vertices * 3; i++) { low[i % 3] = Math.min(low[i % 3]!, m.positions[i]!); high[i % 3] = Math.max(high[i % 3]!, m.positions[i]!); }
      if (n > most) over.push(`${item.type} has ${n} triangles: ${JSON.stringify(item)}`);
      if (pieces[item.type]!.mount !== 'ceiling' && Math.max(-low[0]! - w / 2, high[0]! - w / 2) > 0.12) over.push(`${item.type} is ${(high[0]! - low[0]!).toFixed(2)} m wide instead of ${w}`);
      if (pieces[item.type]!.mount === undefined && low[1]! < -0.005) over.push(`${item.type} reaches ${low[1]} m below its floor`);
    }
    expect(over).toEqual([]);
  });

  it('line up where homes set them side by side', () => {
    const edge = (item: PlacedItem, style: StyleKey, y: number): number => Math.max(...[...built(item, style).b.batches.values()].flatMap((m) => Array.from({ length: m.vertices }, (_, i) => (Math.abs(m.positions[i * 3 + 1]! - y) < 0.0035 && m.kind === 'surface' ? m.positions[i * 3 + 2]! : -9))));
    for (const style of STYLES) for (const d of [0.6, 0.62, 0.64]) {
      const back = -d / 2, tops = ['counter-run', 'dishwasher', 'sink-run'].map((type) => edge({ type, d, w: type === 'sink-run' ? 1.4 : 0.6 }, style, 0.9) - back);
      for (const z of tops) expect(z, `${style} ${d}`).toBeCloseTo(tops[0]!, 3);
    }
  });
});

describe('lamps', () => {
  /** Lumens in all, from and to, and the ways a type may throw them. */
  const LAMPS: Record<string, readonly [number, number, ...LampShape[]]> = {
    'floor-lamp': [800, 1100, 'shade', 'dome', 'pendant'], 'tripod-floor-lamp': [800, 1100, 'shade'], 'arc-floor-lamp': [800, 1100, 'dome'], 'column-lamp': [450, 600, 'shade'], 'table-lamp': [450, 600, 'shade', 'dome', 'pendant'], 'ginger-lamp': [450, 600, 'shade'],
    'globe-lamp': [450, 600, 'pendant'], 'mushroom-lamp': [450, 600, 'dome'], 'tripod-table-lamp': [450, 600, 'shade'], 'desk-lamp': [450, 600, 'dome'], 'wall-sconce': [250, 400, 'shade', 'dome', 'pendant'], 'pendant-lamp': [300, 800, 'dome', 'shade', 'pendant'],
    'ceiling-light': [600, 1000, 'pendant'], chandelier: [1500, 2500, 'pendant'], 'ceiling-fan': [600, 1000, 'pendant'], 'range-hood': [200, 400, 'dome'],
  };
  /** The shape of light each head for a floor or table lamp gives. */
  const HEADS: Record<string, LampShape> = { globe: 'pendant', cone: 'dome', mushroom: 'dome', tripod: 'shade', drum: 'shade', undefined: 'shade' };
  it.each(Object.keys(LAMPS))('%s shines from its bulb, in its own shape and clear of anything solid', (type) => {
    for (const style of STYLES) for (const item of looks(type)) {
      const { b, luminaires } = built(item, style), [from, to, ...shapes] = LAMPS[type]!, total = luminaires.reduce((sum, l) => sum + l.lumens, 0), name = `${style} ${JSON.stringify(item)}`;
      expect(total, name).toBeGreaterThanOrEqual(from); expect(total, name).toBeLessThanOrEqual(to);
      for (const { kind } of luminaires) expect(type === 'floor-lamp' || type === 'table-lamp' ? [HEADS[String(item.lamp)]] : shapes, name).toContain(kind);
      for (const { position: p } of luminaires) {
        for (const { min, max } of b.occluders) expect(Math.hypot(...p.map((v, k) => Math.max(0, min[k]! - v, v - max[k]!))), name).toBeGreaterThan(0.03);
        const low = [9, 9, 9], high = [-9, -9, -9];
        for (const m of b.batches.values()) if (m.kind === 'lens' || m.kind === 'shade') for (let i = 0; i < m.vertices * 3; i++) { low[i % 3] = Math.min(low[i % 3]!, m.positions[i]!); high[i % 3] = Math.max(high[i % 3]!, m.positions[i]!); }
        for (const [k, v] of p.entries()) { expect(v, name).toBeGreaterThan(low[k]! - (type === 'range-hood' ? 0.06 : 0.02)); expect(v, name).toBeLessThan(high[k]! + 0.02); }
      }
    }
  });

  it('are as high as a home asks for, with few corners where they are small', () => {
    const heads = [{}, ...['globe', 'cone', 'mushroom'].map((lamp) => ({ lamp })), ...[0, 1, 2].map((variant) => ({ variant }))];
    for (const style of STYLES) for (const head of heads) for (const h of [0.36, 0.53, 0.66]) {
      const item: PlacedItem = { type: 'table-lamp', h, ...head }, { b, luminaires: [light] } = built(item, style), top = Math.max(...[...b.batches.values()].flatMap((m) => Array.from({ length: m.vertices }, (_, i) => m.positions[i * 3 + 1]!))), usual = Math.max(...[...built({ type: 'table-lamp', ...head }, style).b.batches.values()].flatMap((m) => Array.from({ length: m.vertices }, (_, i) => m.positions[i * 3 + 1]!)));
      expect(top / usual, `${style} ${JSON.stringify(item)}`).toBeCloseTo(h / 0.53, 1); expect(light!.position[1]).toBeLessThan(top);
    }
    for (const item of [{ type: 'table-lamp', h: 0.36 }, { type: 'laundry-basket', w: 0.4, d: 0.36, h: 0.4 }]) for (const style of STYLES) for (const variant of [0, 1, 2]) expect(triangles(built({ ...item, variant }, style).b), `${style} ${item.type} ${variant}`).toBeLessThanOrEqual(1500);
  });

  it('hang white light over every room, whatever color their shade is painted', () => {
    const dyed = new Set<string>();
    for (const { item, palette, seed } of listed) if (item.type === 'pendant-lamp' && !(typeof item.y === 'number' && item.y > 3.45)) for (const m of pack(built(item, 'modern', { palette, seed }).b)) if (m.kind === 'shade') for (let v = 0; v < m.tints.length; v += 4) {
      const own = m.tints[v + 3]! & 64 ? [1, 1, 1] : SPECS[FINISHES[finishPart(m.normals[v + 3]!)]!].color, [red, green, blue] = [0, 1, 2].map((k) => (m.tints[v + k]! / 255) ** 2 * own[k]!) as [number, number, number];
      if (blue < 0.6 * red || Math.max(green, blue) > 1.02 * red) dyed.add(JSON.stringify(item));
    }
    expect([...dyed]).toEqual([]);
  });
});

const planned = new Map<string, House>(), plan = (spec: HouseSpec): House => {
  const found = planned.get(spec.id);
  if (found) return found;
  const house = createHouse(fitToMetric(spec), new MeshBuilder(0.5));
  // Garden lanterns stand on the site's decks.
  if (house.rooms.some((r) => !r.indoor && r.spec.items?.some((i) => i.type === 'pendant-lamp'))) buildSite(house);
  buildShell(house); buildRoofs(house); furnish(house); buildFixtures(house); planned.set(spec.id, house);
  return house;
};

describe('fitted kitchens', () => {
  const UNIT = /^(counter-run|sink-run|corner-run|dishwasher|counter-filler)$/, MEETS = /^(counter-run|sink-run|corner-run|dishwasher|counter-filler|range|fridge|tall-cabinet|pantry)$/;
  /** What an item covers in plan: x and z from and to. */
  const box = ({ at: [x, , z], turn, size: [w, , d] }: PlanItem): readonly [number, number, number, number] => { const a = turn * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), X = (w * c + d * s) / 2, Z = (w * s + d * c) / 2; return [x - X, x + X, z - Z, z + Z]; };
  const shared = (a: readonly number[], b: readonly number[]): readonly [number, number] => [Math.min(a[1]!, b[1]!) - Math.max(a[0]!, b[0]!), Math.min(a[3]!, b[3]!) - Math.max(a[2]!, b[2]!)];

  it.each(homes.map((spec) => [spec.id, spec] as const))('%s has one worktop over each row, no gaps in it and no open backs', (_id, spec) => {
    const house = plan(spec), faults: string[] = [], panels = new Map<string, Panel[]>();
    for (const r of house.rooms) {
      const here = house.items.filter((i) => i.zone === r.zone), low = here.filter((i) => i.at[1] < r.floor + 0.3 && i.size[1] > 0.05), units = low.filter((i) => UNIT.test(i.type)), tops = here.filter((i) => i.type === 'worktop'), name = (i: PlanItem): string => `the ${i.type} of ${r.name} at ${i.at[0].toFixed(2)}, ${i.at[2].toFixed(2)}`;
      for (const u of units) {
        const own = box(u), long = u.turn % 180 === 0 ? 0 : 1, over = tops.filter((t) => { const [x, z] = shared(own, box(t)); return x > 0.004 && z > 0.004; });
        if (over.length !== 1) faults.push(`${name(u)} has ${over.length} worktops`);
        for (const o of low.filter((q) => q !== u && MEETS.test(q.type))) {
          const both = shared(own, box(o)), apart = -both[long]!, between = [...own];
          if (both[1 - long]! < 0.3 || apart < 0.006 || apart > 0.34) continue;
          const [p, q] = [own, box(o)].sort((a, b) => a[long * 2]! - b[long * 2]!); between[long * 2] = p![long * 2 + 1]!; between[long * 2 + 1] = q![long * 2]!;
          if (!low.some((i) => { const by = shared(between, box(i)); return i !== u && i !== o && by[long]! > 0.004 && by[1 - long]! > 0.02; })) faults.push(`${(apart * 1000).toFixed(0)} mm lie open between ${name(u)} and ${name(o)}`);
        }
        if (u.type === 'counter-filler') { for (const o of low) { const [x, z] = shared(own, box(o)); if (o !== u && x > 0.006 && z > 0.006 && o.type !== 'counter-back' && (PIECES[o.type]!.mount ?? 'floor') === 'floor') faults.push(`${name(u)} stands in ${name(o)}`); } continue; }
        if (r.level.spec.knee !== undefined) continue;
        const a = u.turn * Math.PI / 180, out = [Math.round(Math.sin(a)), Math.round(Math.cos(a))] as const, [x, z] = [u.at[0] - out[0] * u.size[2] / 2, u.at[2] - out[1] * u.size[2] / 2], facing = out[1] > 0 ? 'S' : out[1] < 0 ? 'N' : out[0] > 0 ? 'E' : 'W', along = out[1] ? x : z, line = out[1] ? z : x, y = r.floor + 0.5;
        if (!panels.has(r.level.id)) panels.set(r.level.id, [...new Interior(house, r.level).panels()]);
        const walled = r.indoor && panels.get(r.level.id)!.some((p) => p.facing === facing && Math.abs(p.at - line) < 0.25 && along > p.u0 - 0.35 && along < p.u1 + 0.35 && y > p.y0 && y < p.y1), backed = low.some((o) => { const [x0, x1, z0, z1] = box(o), bx = x - out[0] * 0.02, bz = z - out[1] * 0.02; return o !== u && o.size[1] > 0.8 && bx > x0 && bx < x1 && bz > z0 && bz < z1; });
        if (!walled && !backed) faults.push(`${name(u)} shows an open back`);
      }
    }
    expect(faults).toEqual([]);
  });
});

describe('built-in lighting', () => {
  const cansOf = (house: House, zone: string): Vec3[] => house.luminaires.filter((l) => l.zone === zone && l.kind === 'downlight').map((l) => l.position);

  /** What is built within a hand's breadth of a point, as heights over it of undersides at four places around it. */
  const above = (solid: ReturnType<typeof soFar>, [x, y, z]: Vec3, r: number, from: number, reach: number): number[] => {
    const t = within(solid, { min: [x - r, y + from, z - r], max: [x + r, y + from + reach, z + r] });
    return ([[r, 0], [-r, 0], [0, r], [0, -r]] as const).map(([u, v]) => { const hit = cast(t, [x + u, y + from, z + v], [0, 1, 0], reach).find((h) => h.front); return hit ? from + hit.away : Infinity; });
  };

  it.each(homes.map((spec) => [spec.id, spec] as const))('%s has light in every room, and downlights only in flat ceilings', (_id, spec) => {
    const house = plan(spec), solid = soFar(house.b), faults = [...house.problems.filter((p) => p.startsWith('fixtures'))];
    for (const r of house.rooms.filter((o) => o.indoor)) {
      const cans = cansOf(house, r.zone), { ceiling, fixtures } = r.spec;
      if (!house.luminaires.some((l) => l.zone === r.zone && l.kind !== 'fire')) faults.push(`${r.name} is dark`);
      if (cans.length > MAX_CANS) faults.push(`${r.name} has ${cans.length} downlights`);
      if (cans.length > 0 && (fixtures?.ceiling === 'none' || ceiling?.kind === 'vault' || ceiling?.kind === 'glass' || ceiling?.kind === 'double')) faults.push(`${r.name} has downlights but no flat ceiling for them`);
      const holes = house.levels.filter((o) => o !== r.level && Math.abs(o.floor - r.level.top) < 0.4).flatMap((o) => floorHoles(house, o));
      for (const at of cans) { const [x, y, z] = at; if (!contains(r.bounds, x, z, -0.08) || holes.some((h) => contains(h, x, z, 0.1)) || y > r.ceiling || above(solid, at, 0.09, -0.1, 0.14).some((h) => Math.abs(h - 0.02) > 0.012)) faults.push(`a downlight of ${r.name} at ${x.toFixed(2)}, ${z.toFixed(2)} has no ceiling`); }
    }
    expect(faults).toEqual([]);
  });

  it('ties what hangs in the air of a tall room to its roof', () => {
    let hung = 0;
    for (const spec of homes) {
      const house = plan(spec), solid = soFar(house.b);
      for (const r of house.rooms.filter((o) => o.indoor && /^(vault|glass|double)$/.test(o.spec.ceiling?.kind ?? ''))) for (const i of house.items.filter((o) => o.zone === r.zone && (o.type === 'pendant-lamp' || o.type === 'chandelier'))) {
        // Beside its rose, a roof or one of its bars is no more than a hand's breadth over it.
        const top = Math.max(...within(solid, { min: [i.at[0] - 0.012, r.floor + 1.8, i.at[2] - 0.012], max: [i.at[0] + 0.012, r.floor + 12, i.at[2] + 0.012] }).filter((_, k) => k % 3 === 1)), roof = above(solid, [i.at[0], r.floor + 2.7, i.at[2]], 0.08, 0, 12);
        expect(Math.min(...roof) + r.floor + 2.7, `${spec.id} ${r.name}`).toBeLessThan(top + 0.2); hung++;
      }
    }
    expect(hung).toBeGreaterThan(4);
  });

  it('holds garden lanterns by a tree, or by a crook on the boards where none reaches', () => {
    const house = createHouse(fitToMetric(homes.find((h) => h.id === 'payorote')!), new MeshBuilder(0.5)), deck = house.rooms.find((r) => r.name === 'Lantern Tree')!;
    buildSite(house); buildShell(house);
    const solid = within(soFar(house.b), { min: [-8, deck.floor - 0.1, 5], max: [6, deck.floor + 6, 11] }), lanterns = ((deck.spec.items ?? []) as unknown as (PlacedItem & { at: [number, number]; y: number })[]).filter((i) => i.type === 'pendant-lamp');
    const before = house.problems.length, crooks = lanterns.map((i) => propped(house, deck, i).crook as [number, number] | undefined);
    expect(house.problems.slice(before)).toEqual([]); expect(lanterns.length).toBe(7);
    // The edge of the crown is between two and three metres from the trunk.
    for (const [i, { at }] of lanterns.entries()) { const away = Math.hypot(at[0] + 2.5, at[1] - 7); if (away < 2 || away > 3) expect(crooks[i] !== undefined, `the lantern ${away.toFixed(1)} m from the trunk`).toBe(away > 3); }
    for (const [i, crook] of crooks.entries()) if (crook) {
      const { at, y, w = 0.4 } = lanterns[i]!, foot = [at[0] + crook[0], deck.floor + 0.05, at[1] + crook[1]] as const;
      expect(Math.hypot(...crook)).toBeGreaterThan(w / 2 + 0.2);
      for (const [dx, dz] of [[0, 0], [0.06, 0], [-0.06, 0], [0, 0.06], [0, -0.06]] as const) { const o: Vec3 = [foot[0] + dx, foot[1], foot[2] + dz]; expect(cast(solid, o, [0, -1, 0], 0.08).some((h) => h.front)).toBe(true); expect(cast(solid, o, [0, 1, 0], y).length).toBe(0); }
    }
  });

  it('hangs the pendants and chandeliers the homes ask for', () => {
    for (const spec of homes) for (const r of plan(spec).rooms.filter((o) => o.indoor)) {
      const hung = (type: string): number => plan(spec).items.filter((i) => i.zone === r.zone && i.type === type).length, wish = r.spec.fixtures;
      if (wish?.pendants) expect(hung('pendant-lamp'), `${spec.id} ${r.name}`).toBeGreaterThanOrEqual(Math.min(6, wish.pendants));
      if (wish?.ceiling === 'chandelier') expect(hung('chandelier'), `${spec.id} ${r.name}`).toBeGreaterThan(0);
      if (wish?.fan) expect(hung('ceiling-fan'), `${spec.id} ${r.name}`).toBe(1);
    }
  });

  it('comes out the same every time', () => {
    const once = (spec: HouseSpec): Luminaire[] => { planned.delete(spec.id); return plan(spec).luminaires; };
    for (const spec of homes.slice(0, 2)) expect(once(spec)).toEqual(once(spec));
    // As long as the whole suite allows: beside it a computer needs many times the four seconds that it takes alone.
  }, 120_000);
});
