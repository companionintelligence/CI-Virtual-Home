import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { core } from '../src/scene/furniture/core';
import { decor } from '../src/scene/furniture/decor';
import type { PieceSet, PlacedItem, RoomPalette } from '../src/scene/furniture/kit';
import { greenery } from '../src/scene/furniture/greenery';
import { CASE, FEET } from '../src/scene/furniture/parts/c/companion';
import { outOfView } from '../src/scene/furniture/parts/c/corners';
import { added, cast, soFar, within, type Stretch } from '../src/scene/furniture/parts/c/probe';
import { Settler, meet, type Standing } from '../src/scene/furniture/parts/c/settle';
import { mirrors, usable } from '../src/scene/furniture/parts/c/usable';
import { PIECES, placeItem } from '../src/scene/furniture/registry';
import { wallArt } from '../src/scene/furniture/wallArt';
import { MeshBuilder, PART, type Aabb, type Vec2, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { clearCaptures } from '../src/scene/house/captures';
import { createHouse, type House, whoseIs } from '../src/scene/house/context';
import { buildFacade } from '../src/scene/house/facade';
import { buildFeatures } from '../src/scene/house/features';
import { buildFixtures } from '../src/scene/house/fixtures';
import { furnish, MEAL } from '../src/scene/house/furnish';
import { fitToMetric } from '../src/scene/house/metric';
import { buildRoofs } from '../src/scene/house/roofs';
import { buildShell } from '../src/scene/house/shell';
import { buildSite } from '../src/scene/house/site';
import { buildStairs } from '../src/scene/house/stairs';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room, RoomItem, StyleKey } from '../src/scene/house/types';
import { packBatches, type Luminaire, type PlanItem, type PlanRoom } from '../src/scene/plan';
import { ART, RUG_PRINTS, SKETCHES, WALLPAPERS } from '../src/scene/prints/names';
import { canPaint } from '../src/scene/prints/paint';
import { flaws } from './support/flaws';

const pieces: PieceSet = { ...core, ...wallArt, ...decor }, types = Object.keys(pieces);
const STYLES: readonly StyleKey[] = ['modern', 'farmhouse', 'cottage', 'mediterranean', 'mid-century', 'industrial', 'scandi', 'tropical', 'craftsman'];
const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] };
const paletteOf = (styleKey: StyleKey): RoomPalette => { const spec = { id: 'test', styleKey, palette: {} } as unknown as HouseSpec; return roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room); };

interface Built { b: MeshBuilder; items: PlanItem[] }
function built(item: PlacedItem, { quality = 1, seed = 'a', palette = paletteOf('cottage') }: { quality?: number; seed?: string; palette?: RoomPalette } = {}): Built {
  const out = { b: new MeshBuilder(quality), luminaires: [] as Luminaire[], items: [] as PlanItem[] };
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
/** Every object of these kinds that the homes list. */
const listed = homes.flatMap((spec) => {
  const house = housePalette(spec);
  return spec.levels.flatMap((l) => l.rooms ?? []).flatMap((r) => ((r.items ?? []) as readonly PlacedItem[]).filter((i) => i.type in pieces).map((item, i) => ({ item, palette: roomPalette(spec, house, r), seed: `${spec.id}:${r.name}:${i}` })));
});

describe('the Core, pictures and decor', () => {
  it('are what the homes get', () => {
    for (const type of types) expect(PIECES[type], type).toBe(pieces[type]);
    expect(new Set(listed.map((l) => l.item.type)).size).toBeGreaterThan(18);
  });

  it.each(types)('%s is sound in every style and on both tiers', (type) => {
    for (const style of STYLES) for (const variant of [undefined, 0, 1, 2]) expect(wrong(built({ type, variant }, { palette: paletteOf(style), seed: `${style}${variant}` })), `${style} ${variant}`).toEqual([]);
    for (const seed of ['a', 'b', 'c', 'd']) expect(wrong(built({ type }, { quality: 0.5, seed })), `low tier ${seed}`).toEqual([]);
  });

  it('are built the same from the same seed', () => {
    const points = (type: string): number[][] => [...built({ type }).b.batches.values()].map((m) => [...m.positions.subarray(0, m.vertices * 3)]);
    for (const type of types) expect(points(type), type).toEqual(points(type));
  });

  it('are sound and keep to their sizes and budgets in every home', () => {
    const found = new Set<string>();
    for (const { item, palette, seed } of listed) for (const quality of [1, 0.5]) {
      const got = built(item, { palette, seed, quality }), { min, max } = bounds(got), { size: [w, h, d], type } = got.items[0]!, name = `${type} of ${seed}`, count = triangles(got), small = pieces[type]!.mount === 'top';
      if (wrong(got).length > 0) found.add(`${name}: ${wrong(got).join()}`);
      if (count > (/flower|vase|gallery|telescope|record/.test(type) ? 6000 : small || type === 'wall-hanging' ? 3000 : 2500)) found.add(`${name}: ${count} triangles`);
      if (min[1] < -0.012) found.add(`${name}: ${min[1].toFixed(3)} below its base`);
      if (min[1] > 0.02 && pieces[type]!.mount !== 'wall') found.add(`${name}: ${min[1].toFixed(3)} above its base`);
      // Twigs, and the cord a hanging hangs by, reach past the size a home gives.
      if (!/vase|jug|centerpiece/.test(type) && Math.max(max[0] - w / 2, -min[0] - w / 2, max[1] - h - (/tray|hanging/.test(type) ? 0.16 : 0), max[2] - d / 2, -min[2] - d / 2) > 0.1) found.add(`${name}: ${[min, max].map((v) => v.map((q) => q.toFixed(2)).join()).join(' to ')}, not ${[w, h, d].join()}`);
    }
    expect([...found]).toEqual([]);
  }, 120_000);

  it('make a Core of its real size, lying or standing, that glows', () => {
    const [w, h, d] = CASE;
    expect([w, h, d]).toEqual([0.232, 0.09, 0.205]);
    for (const finish of ['chalk', 'charcoal']) for (const pose of ['prone', 'upright']) {
      const upright = pose === 'upright', got = built({ type: 'companion-core', finish, pose, ...(upright ? { w: h, h: w } : {}) }), { min, max } = bounds(got), [x, y, z] = max.map((v, k) => v - min[k]!) as [number, number, number];
      expect(upright ? y : x, `${finish} ${pose}`).toBeGreaterThan(w - 0.002); expect(upright ? y : x, `${finish} ${pose}`).toBeLessThan(w + FEET + 0.02);
      expect(upright ? x : y, `${finish} ${pose}`).toBeLessThan(h + (upright ? 0.12 : FEET + 0.004)); expect(z, `${finish} ${pose}`).toBeLessThan(d + 0.02);
      expect([...got.b.batches.values()].some((m) => m.kind === 'led' && m.indexCount > 0), `${finish} ${pose}`).toBe(true);
    }
  });
});

type Put = Parameters<Settler['put']>;
/** Settles a home's things and keeps the settler, with all it has put down and how it was told to, and what of the home was `built` before, the `fitted` shelves and racks among it. */
function settled(spec: HouseSpec): { house: House; s: Settler; told: Map<Standing, Put>; built: Stretch[]; fitted: Stretch[] } {
  const house = createHouse(fitToMetric(spec), new MeshBuilder(0.5));
  for (const build of [buildSite, buildShell, buildStairs, buildFacade, buildRoofs]) build(house);
  const fitted = added(house.b, () => buildFeatures(house)), built = soFar(house.b);
  const put = vi.spyOn(Settler.prototype, 'put');
  furnish(house);
  const s = put.mock.contexts[0] as Settler, told = new Map(put.mock.calls.map((call, i) => [put.mock.results[i]!.value as Standing, call]));
  put.mockRestore();
  return { house, s, told, built, fitted };
}
const mountOf = ({ type }: Standing): string => PIECES[type]!.mount ?? 'floor';
/** What rests on more than a flat top: it sinks into cushions, hangs on a bar or stands on a grate. */
const APART = /^(cushion-set|throw-blanket|teddy-bear|roll-holder|pot-on-hob|worktop)$/;
/** Pieces of a window or a worktop, which keep the place they were drawn in. */
const FIXED = /^(curtains|cafe-curtain|upper-cabinets|range-hood|core-shelf)$/;

/** Where people work, cook and eat, and what the last step of furnishing adds there. */
const USED = /^(kitchen-island|breakfast-bar|writing-desk|core-desk|farmhouse-table|coffee-table)$|dining-table$/, ADDED = /:(laid:\d+|work|cup|(?<!:hero:)books)$/;
/** Seats that are drawn up to a table, and what they are drawn up to. */
const SEAT = /^(task|shell|conference|ladderback|bentwood|dining|windsor|gaming)-chair$|stool$/, TABLE = /desk$|table$|bar$|island$/;
/** What one looks down on or into, so that cloth running through it shows. */
const OPEN = /^(toy-box|nightstand|sideboard)$|dresser$|desk$/;

describe.each(homes.map((spec) => [spec.id, spec] as const))('%s', (_, spec) => {
  // What the stories bring along may take the place of small things that only fill it: staged-*.test.ts look at those.
  const { house, s, told, built: before, fitted } = settled({ ...spec, stage: [] }), name = (o: Standing): string => `${o.type} of ${o.room.name} at ${o.spot.at.map((v) => v.toFixed(2)).join()}`;
  /** Speakers beside a television hang on the wall as it does. */
  const onBrackets = (o: Standing): boolean => o.type === 'speakers' && s.standing.some((q) => q.type === 'wall-tv' && q.room === o.room && Math.abs(o.spot.from(q.spot.at)[1]) < 0.1 && told.get(o)![3] - o.room.floor > 1.2);

  it('has all its things, and none that finds no place', () => {
    expect(house.problems.filter((p) => p.startsWith('furniture'))).toEqual([]);
    const count = (list: readonly string[]): Map<string, number> => list.reduce((m, type) => m.set(type, (m.get(type) ?? 0) + 1), new Map<string, number>()), there = count(s.standing.map((o) => o.type)), missing: string[] = [];
    /** A table that is a desk is cleared of the meal that is listed on it. */
    const cleared = (items: readonly RoomItem[], { type, at }: RoomItem): boolean => MEAL.test(type) && items.some((t) => t.laid === false && Math.hypot(...(t.at as Vec2).map((v, k) => v - (at as Vec2)[k]!)) < 1.4);
    /** A print that fills a wall stays away where only shelves are free, a bed with shelves of its own has no nightstands with lamps beside it, a lobby without plumbing nothing to wash with, and a narrow passage no lamp on a foot. */
    const spared = ({ name: called, bounds }: Room, items: readonly RoomItem[], { type, dk, src }: RoomItem): boolean => (type === 'wall-art' && String(src ?? '').startsWith('art@') && /library|study|office/i.test(called)) || (items.some((i) => i.type === 'platform-bed') && /nightstand|^bedside|-lamp$/.test(type)) || (dk !== undefined && ((/lobby|hall|cloak|entry|foyer/i.test(called) && /^(roll-holder|towel-ring-set|robe-hook)$/.test(type)) || (Math.min(bounds.w, bounds.d) <= 1.6 && /floor-lamp$/.test(type))));
    for (const [type, n] of count(house.rooms.flatMap((r) => (r.spec.items ?? []).filter((i, _i, all) => !cleared(all, i) && !spared(r.spec, all, i)).map((i) => i.type)))) if ((there.get(type) ?? 0) < n && !/^(walnut-desk|task-chair|curved-monitor|chalk-tower|charcoal-tower|strix-mini|speakers)$/.test(type)) missing.push(`${n} ${type}, not ${there.get(type) ?? 0}`);
    expect(missing).toEqual([]);
  });

  it('shows its Core where the file puts it', () => {
    // A design lists its Core among the things of a room; the point one is told about it at is set by planHouse, see kit.test.ts.
    const own = spec.levels.flatMap((l) => (l.rooms ?? []).flatMap((r) => (r.items ?? []).filter((i) => i.type === 'companion-core').map((i) => ({ level: l.id, at: i.at })))), hero = (spec.hero ?? own[0]) as { level: string; at: [number, number] }, cores = s.standing.filter((o) => o.type === 'companion-core'), anchor = house.anchors.find((a) => a.id === 'core')!;
    expect(cores).toHaveLength(1); expect(cores[0]!.room.level.id).toBe(hero.level);
    if (!spec.hero) return;
    expect(Math.hypot(anchor.at[0] - hero.at[0], anchor.at[2] - hero.at[1])).toBeLessThan(1.6);
    expect(anchor.at[1]).toBeGreaterThan(cores[0]!.box.min[1]); expect(anchor.at[1]).toBeLessThan(cores[0]!.box.max[1]);
  });

  it('stands small things right on what is below them', () => {
    const floating: string[] = [];
    // The open lot is ground, not geometry.
    for (const o of s.standing.filter((q) => mountOf(q) === 'top' && !APART.test(q.type) && !onBrackets(q) && !(!q.room.indoor && told.get(q)![3] === house.grade))) {
      const others = Object.create(s, { standing: { value: s.standing.filter((q) => q !== o) } }) as Settler, base = told.get(o)![3];
      // A cloth on pegs has what it covers right behind it, and nothing below.
      if (o.type === 'pegged-towel') {
        const [w, h, d] = o.size, { min, max } = o.box, solid = others.standing.flatMap((q) => within(q.parts, { min: [min[0] - 0.1, min[1], min[2] - 0.1], max: [max[0] + 0.1, max[1], max[2] + 0.1] }));
        if (![-0.42, 0, 0.42].every((u) => [0.15, 0.85].every((v) => { const [x, z] = o.spot.to(u * w, d / 2); return cast(solid, [x, base + v * h, z], o.spot.dir(0, -1), d + 0.02).length > 0; }))) floating.push(name(o));
        continue;
      }
      if (!s.footOf(o.room, { type: o.type, at: [0, 0], w: o.size[0], h: o.size[1], d: o.size[2] }, 'foot').some(([u, v]) => { const [x, z] = o.spot.to(u, v), on = others.rest(o.room, new (o.spot.constructor as new (at: [number, number], turn: number) => typeof o.spot)([x, z], 0), [[0, 0]], 0.02, base, { up: 0.012, down: 0.02, roam: 0 }); return on !== null && Math.abs(on.y - base) < 0.009; })) floating.push(name(o));
    }
    expect(floating).toEqual([]);
  });

  it('hangs things flat on the wall, with wall behind both their ends', () => {
    const loose: string[] = [];
    for (const o of s.standing.filter((q) => mountOf(q) === 'wall' && !FIXED.test(q.type))) {
      // A line with washing or pages reaches far out into the room.
      const [w, h, d] = o.size, base = told.get(o)![3], wall = s.backing(o.room, o.spot, w, base, base + h, { reach: Math.max(1, 0.5 + d / 2) });
      // Where built-in shelves take the whole wall, a picture hangs on one of their uprights.
      const post = wall && wall.back - d / 2 > 0.003 ? s.upright(o.room, o.spot, w, base, base + h) : null;
      if (post && Math.abs(post.along) < 0.02 && Math.abs(post.back - d / 2) < 0.003) continue;
      // A robe or a towel falls over the rail of a paneled wall.
      if (!wall || wall.back - d / 2 > 0.003 || d / 2 - wall.back > (/hook|towel|hanging/.test(o.type) ? 0.035 : 0.003)) loose.push(`${name(o)}: ${wall ? (wall.back - d / 2).toFixed(3) : 'no wall'}`);
    }
    for (const o of s.standing.filter((q) => /^(core-shelf|wall-art|framed-print|canvas-art|triptych|gallery-wall|round-mirror|arch-mirror|wall-tv|whiteboard|pin-board)$/.test(q.type))) {
      const [w, h] = o.size, base = told.get(o)![3];
      if (s.shelved(o.room, o.spot, w)) continue;
      for (const end of [-1, 1]) if (!((s.backing(o.room, o.spot.moved(end * (w / 2 - 0.05), 0), 0.08, base, base + h)?.covered ?? 0) >= 6)) loose.push(`${name(o)} reaches past the end of its wall`);
    }
    expect(loose).toEqual([]);
  });

  it('lays rugs clear of stairs, each over the edge of the one beneath it', () => {
    const sunk: string[] = [], rugs = s.standing.filter((o) => mountOf(o) === 'rug');
    rugs.forEach((o, i) => {
      const [w, , d] = o.size, from = told.get(o)![3] + 0.2, own = within(o.parts, o.box), top = (t: readonly number[], [x, z]: Vec2): number => cast(t, [x, from, z], [0, -1, 0], 0.4)[0]?.away ?? Infinity;
      if (s.overHole(o.room, o.spot, w, d)) sunk.push(`${name(o)} reaches over a stair`);
      for (const p of rugs.slice(0, i)) {
        const { min, max } = p.box, under = within(p.parts, p.box);
        if (!meet(o.box, { min: [min[0], min[1] - 0.05, min[2]], max: [max[0], max[1] + 0.05, max[2]] })) continue;
        let low = 0;
        for (let u = -0.47; u < 0.48; u += 0.047) for (let v = -0.47; v < 0.48; v += 0.047) { const at = o.spot.to(u * w, v * d), below = top(under, at); if (below < Infinity && top(own, at) < Infinity && top(own, at) > below - 0.001) low++; }
        if (low > 0) sunk.push(`${name(o)} lies in ${name(p)} at ${low} of 441 places`);
      }
    });
    expect(sunk).toEqual([]);
  });

  it('turns seats to their tables and keeps their backs out of them', () => {
    const odd: string[] = [];
    for (const o of s.standing.filter((q) => SEAT.test(q.type))) {
      const near = (t: Standing, spot: Standing['spot'], at: Vec2): { off: number; edge: Vec2 } => { const [w, , d] = t.size, [u, v] = spot.from(at), edge: Vec2 = [Math.max(-w / 2, Math.min(w / 2, u)), Math.max(-d / 2, Math.min(d / 2, v))]; return { off: Math.hypot(u - edge[0], v - edge[1]), edge: spot.to(...edge) }; };
      const [table] = s.standing.filter((t) => t.room.level === o.room.level && TABLE.test(t.type) && t.size[1] > 0.6 && near(t, t.listed, o.listed.at).off < 0.5).sort((p, q) => near(p, p.listed, o.listed.at).off - near(q, q.listed, o.listed.at).off);
      if (!table) continue;
      const { off, edge } = near(table, table.spot, o.spot.at), [aside, ahead] = o.spot.from(off > 0.05 ? edge : table.spot.at);
      if (ahead < 0.2 * Math.hypot(aside, ahead)) odd.push(`${name(o)} looks away from the ${table.type}`);
      if (o.type.endsWith('chair') && near(table, table.spot, o.spot.to(0, 0.04 - o.size[2] / 2)).off === 0) odd.push(`${name(o)} has its back in the ${table.type}`);
    }
    expect(odd).toEqual([]);
  });

  it('hangs a lamp clear of heads where nothing stands beneath it', () => {
    const low = s.standing.filter((o) => o.room.indoor && /^(pendant-lamp|chandelier)$/.test(o.type)).filter((o) => {
      const [x, z] = o.spot.at, over = s.standing.some((q) => q.room.level === o.room.level && mountOf(q) === 'floor' && q.box.max[1] > o.room.floor + 0.5 && x > q.box.min[0] - 0.2 && x < q.box.max[0] + 0.2 && z > q.box.min[2] - 0.2 && z < q.box.max[2] + 0.2);
      return !over && o.box.min[1] < o.room.floor + 1.8;
    });
    expect(low.map((o) => `${name(o)}: ${(o.box.min[1] - o.room.floor).toFixed(2)} m`)).toEqual([]);
  });

  it('keeps what stands outdoors clear of the building and its railings', () => {
    const stuck = s.standing.filter((o) => !o.room.indoor && mountOf(o) === 'floor' && /chair$|stool$|table$|bench$|sofa$|lounger$/.test(o.type)).filter((o) => { const [w, h, d] = o.size, base = told.get(o)![3]; return s.struck(o.room, o.spot, w - 0.04, d - 0.04, base + 0.12, base + h - 0.04); });
    expect(stuck.map(name)).toEqual([]);
  });

  it('leaves the inner doors room to stand open', () => {
    const caught = new Set<string>(), all: [string, readonly Stretch[]][] = [['something built in', fitted], ...s.standing.filter((o) => mountOf(o) !== 'rug').map((o): [string, readonly Stretch[]] => [name(o), o.parts])];
    for (const { from: [ax, az], to: [bx, bz], y, high } of house.leaves) {
      const long = Math.hypot(bx - ax, bz - az), n: Vec3 = [(bz - az) / long, 0, -(bx - ax) / long], box: Aabb = { min: [Math.min(ax, bx) - 0.03, y + 0.1, Math.min(az, bz) - 0.03], max: [Math.max(ax, bx) + 0.03, y + high - 0.05, Math.max(az, bz) + 0.03] };
      for (const [what, parts] of all) {
        const t = within(parts, box);
        if (t.length > 0) for (let k = 0.1; k < 1; k += 0.08) for (let h = 0.2; h < high - 0.05; h += 0.1) if (cast(t, [ax + (bx - ax) * k - n[0] * 0.02, y + h, az + (bz - az) * k - n[2] * 0.02], n, 0.04).length > 0) caught.add(`${what} in the leaf at ${[ax, az].map((v) => v.toFixed(2)).join()}`);
      }
    }
    expect([...caught]).toEqual([]);
  });

  it('keeps the leaves of plants on their own side of a wall', () => {
    const through: string[] = [];
    for (const o of s.standing.filter((q) => q.type in greenery && mountOf(q) === 'floor')) {
      const [x, z] = o.spot.at, walls = within(before, o.box), points = within(o.soft, o.box);
      if (walls.length === 0) continue;
      let out = 0;
      for (let i = 0; i < points.length; i += 9 * 7) { const [px, py, pz] = [points[i]!, points[i + 1]!, points[i + 2]!], away = Math.hypot(px - x, pz - z); if (away > 0.05 && cast(walls, [x, py, z], [(px - x) / away, 0, (pz - z) / away], away - 0.01).length > 0) out++; }
      if (out > 0) through.push(`${name(o)}: ${out} of ${Math.ceil(points.length / 63)}`);
    }
    expect(through).toEqual([]);
  });

  it('keeps the floor open over its stairs, and the corners clear for whoever looks round', () => {
    const inTheWay: string[] = [];
    for (const o of s.standing.filter((q) => q.room.indoor && mountOf(q) === 'floor' && q.type !== 'column' && Math.abs(q.box.min[1] - q.room.floor) < 0.05)) {
      const [w, h, d] = o.size;
      if (s.overHole(o.room, o.spot, w * 0.8, d * 0.8)) inTheWay.push(`${name(o)} over a stair`);
      if (h > 1.2 && o.type in greenery) { const [, item, , base, seed] = told.get(o)!, better = outOfView(s, { room: o.room, item, def: PIECES[o.type]!, size: o.size, seed }, o.spot, base, () => false); if (better.item !== item || better.spot !== o.spot) inTheWay.push(`${name(o)} before a visitor's face`); }
    }
    expect(inTheWay).toEqual([]);
  });

  it('leaves the ways onto its stairs free', () => {
    const inTheWay = s.standing.filter((o) => o.room.indoor && mountOf(o) === 'floor' && Math.abs(o.box.min[1] - o.room.floor) < 0.05 && s.hinders(o.room, o.spot, o.size[0], o.size[2]));
    expect(inTheWay.map(name)).toEqual([]);
  });

  it('stands what opens or has pipes against a wall, with room before it', () => {
    const idle: string[] = [];
    for (const o of s.standing.filter((q) => mountOf(q) === 'floor')) {
      const [, item, , base, seed] = told.get(o)!, others = s.standing.filter((q) => q !== o && q.room.level === o.room.level && mountOf(q) !== 'rug'), better = usable(s, { room: o.room, item, def: PIECES[o.type]!, size: o.size, seed }, o.spot, o.size, base, others);
      if (better && Math.hypot(...o.spot.from(better.spot.at)) > 0.1) idle.push(`${name(o)} would do at ${better.spot.at.map((v) => v.toFixed(2)).join()}`);
    }
    expect(idle).toEqual([]);
  });

  it('keeps seats at their tables and mirrors over their basins', () => {
    const apart: string[] = [];
    for (const o of s.standing) {
      const [, item] = told.get(o)!, near = s.standing.filter((q) => q !== o && q.room.level === o.room.level);
      const table = /chair$|stool$/.test(o.type) ? near.filter((q) => /desk$|table$|bar$|island$/.test(q.type) && q.size[1] > 0.6).find((q) => { const [u, v] = q.listed.from(item.at); return Math.abs(u) < q.size[0] / 2 + 0.4 && Math.abs(v) < q.size[2] / 2 + 0.4; }) : undefined;
      if (table) { const [u, v] = table.listed.from(item.at), [x, z] = table.spot.from(o.spot.at); if (Math.hypot(x - u, z - v) > 0.45) apart.push(`${name(o)} is ${Math.hypot(x - u, z - v).toFixed(2)} m from its place at the ${table.type}`); }
      const basin = near.find((q) => /-sink$|double-vanity/.test(q.type) && mirrors(q.listed, q.size, item));
      if (basin && !mirrors(basin.spot, basin.size, { ...item, at: o.spot.at, rot: o.spot.turn })) apart.push(`${name(o)} is not over its ${basin.type}`);
    }
    expect(apart).toEqual([]);
  });

  it('leaves no table, desk or island bare, and sets down what it adds whole and clear', () => {
    const on = (o: Standing): Standing[] => s.standing.filter((q) => { const [u, v] = o.spot.from(q.spot.at); return mountOf(q) === 'top' && q.type !== 'worktop' && Math.abs(u) < o.size[0] / 2 && Math.abs(v) < o.size[2] / 2 && q.box.min[1] > o.box.min[1] + 0.25 && q.box.min[1] < o.box.max[1] + 0.03; });
    expect(s.standing.filter((o) => o.room.indoor && !whoseIs(o.room.spec) && USED.test(o.type) && on(o).length === 0).map(name)).toEqual([]);
    const loose: string[] = [], [hero] = s.standing.filter((o) => o.type === 'companion-core');
    s.standing.forEach((o, i) => {
      if (!ADDED.test(o.seed)) return;
      const [, item, , base, seed] = told.get(o)!, before = Object.create(s, { standing: { value: s.standing.slice(0, i) } }) as Settler, foot = s.footOf(o.room, item, seed), under = before.rest(o.room, o.spot, foot, 0.02, base, { up: 0.012, down: 0.012, roam: 0 }), [w, h, d] = o.size;
      if (!under || under.held < foot.length || Math.abs(under.y - base) > 0.006) loose.push(`${name(o)} stands over an edge`);
      if (before.struck(o.room, o.spot, w, d, base + 0.008, base + h, true)) loose.push(`${name(o)} touches what is beside it`);
      if (o.room === hero!.room && meet(o.box, hero!.box, -0.06)) loose.push(`${name(o)} crowds the Core`);
    });
    expect(loose).toEqual([]);
  });

  it('gives each desk one seat, at a height that goes with it', () => {
    const odd: string[] = [];
    for (const o of s.standing.filter((q) => /^(kids|standing)-desk$/.test(q.type))) {
      const [, item] = told.get(o)!, near = s.standing.filter((q) => q.room === o.room && /chair$|stool$/.test(q.type) && Math.hypot(q.listed.at[0] - o.listed.at[0], q.listed.at[1] - o.listed.at[1]) < 0.9);
      if (o.type === 'kids-desk' ? (item.seat === false) !== near.length > 0 : near.some((q) => q.type.endsWith('chair')) && !(item.h! < 0.8)) odd.push(name(o));
    }
    for (const o of s.standing.filter((q) => q.type === 'bar-stool')) {
      const table = s.standing.find((q) => q.room === o.room && /(table|desk)$/.test(q.type) && Math.hypot(q.listed.at[0] - o.listed.at[0], q.listed.at[1] - o.listed.at[1]) < 0.7);
      if (table && table.size[1] < 0.8 && told.get(o)![1].h! > table.size[1] - 0.2) odd.push(name(o));
    }
    expect(odd).toEqual([]);
  });

  it('lets curtains fall free behind what stands before them', () => {
    const pierced: string[] = [];
    for (const c of s.standing.filter((o) => o.type === 'curtains')) for (const o of s.standing.filter((q) => q.room === c.room && OPEN.test(q.type))) {
      const { min, max } = o.box, corners = [[min[0], min[2]], [max[0], min[2]], [min[0], max[2]], [max[0], max[2]]].map((q) => c.spot.from(q as [number, number])), us = corners.map(([u]) => u), vs = corners.map(([, v]) => v), half = c.size[0] / 2;
      const over = Math.max(Math.min(Math.max(...us), half) - Math.max(Math.min(...us), half * 0.36), Math.min(Math.max(...us), -half * 0.36) - Math.max(Math.min(...us), -half));
      if (over > 0.05 && Math.min(...vs) < 0.02 && Math.max(...vs) > 0 && min[1] < c.room.floor + 1) pierced.push(`${name(o)}: ${over.toFixed(2)} m of cloth in it`);
    }
    expect(pierced).toEqual([]);
  });

  it('lets all of what hangs on a wall leave with that wall', () => {
    const torn = s.standing.filter((o) => mountOf(o) === 'wall').filter((o) => { const marks = new Set(o.parts.flatMap(({ batch, from, to }) => Array.from(batch.indices.subarray(from, to), (i) => batch.normals[i * 4 + 3]!))); return o.part === PART.loose || marks.size > 1 || (marks.size === 1 && !marks.has(o.part)); });
    expect(torn.map(name)).toEqual([]);
  });

  it('sees each room from a point with air around it, clear of its lamps', () => {
    buildFixtures(house); clearCaptures(house);
    const taken: string[] = [];
    for (const { id, name: where, indoor, box: { min, max }, capture: at } of house.zones.filter((z) => z.indoor)) {
      if (!indoor || at.some((v, k) => v < min[k]! || v > max[k]!)) taken.push(`${where}: outside it`);
      for (const { zone, kind, position: [x, y, z] } of house.luminaires) if (zone === id && Math.abs(y - at[1]) < 0.8 && Math.hypot(x - at[0], z - at[2]) < 0.5) taken.push(`${where}: a ${kind} lamp`);
      if (house.b.colliders.some((c) => at.every((v, k) => v > c.min[k]! && v < c.max[k]!))) taken.push(`${where}: inside something`);
    }
    expect(taken).toEqual([]);
  });

  it('asks only for prints that can be painted', () => { expect([...new Set(house.b.prints.map((p) => p.name))].filter((n) => !canPaint(n))).toEqual([]); });
});

it('paints everything on its lists', () => { expect([...ART, ...RUG_PRINTS, ...SKETCHES, ...WALLPAPERS].filter((n) => !canPaint(n))).toEqual([]); });
