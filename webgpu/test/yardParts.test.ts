import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WalkSpace } from '../src/navigation/WalkSpace';
import { part, type SitePart } from '../src/scene/house/parts';
import { buildHouse, planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { cottage, example } from './fixtures/parts/base';
import { boatyard } from './fixtures/parts/boatyard';
import { haven } from './fixtures/parts/haven';
import { flaws } from './support/flaws';
import { Triangles } from './support/holes';

/** One part on a lot of its own: level, or on a bank that falls 1 in 7 toward the street and leans east. */
const LAKE = { kind: 'lake', sides: ['N'] } as const, CANAL = { kind: 'canal', sides: ['N'], width: 10, edge: 'wall', y: -1.3 } as const;
const lot = (site: SitePart[], { water, slope }: { water?: object | undefined; slope?: boolean } = {}): HouseSpec => example('one', 'One part', { ...cottage(3), lot: { w: 40, d: 32, context: 'rural', ground: 'lawn', ...(water && { water: water as never }), ...(slope && { land: { heights: [[-20, -16, 2.1], [20, -16, 1.3], [-20, 0, 0.2], [20, 0, -0.4], [-20, 16, -1.5], [20, 16, -2.1]], uneven: 0.1, pads: [{ rect: { x: -6, z: 1.6, w: 12, d: 9.2 }, y: -0.15, soft: 5 }] } }) } as never, site: site.map((s) => part(s)) });
const counts = new Map<string, number>();
const cost = (spec: HouseSpec, bare: HouseSpec, quality: number): number => { const of = (s: HouseSpec): number => planHouse(s, { quality }).batches.reduce((sum, b) => sum + b.indices.length / 3, 0); return of(spec) - of(bare); };

/** Name, the part, where it stands, and the most triangles it may have. */
type Case = [name: string, part: SitePart, on: { water?: object; land?: false }, most: number];
const CASES: Case[] = [
  ['rowing boat', { type: 'boat', at: [-9, -8], rot: 70, patch: '#c9c2ae', bailer: true, hook: true }, {}, 8000],
  ['boat turned over', { type: 'boat', at: [-9, -8], rot: 70, lies: 'over' }, {}, 8000],
  ['boat on a trailer', { type: 'boat', at: [-9, -8], rot: 70, lies: 'trailer' }, {}, 11000],
  ['flat boat', { type: 'boat', at: [-9, -8], rot: 20, kind: 'flat' }, {}, 8000],
  ['ferry', { type: 'ferry', at: [0, -30], open: true }, { water: LAKE, land: false }, 9000],
  ['landing stage', { type: 'landing-stage', from: [8, -15.6], to: [8, -23.4] }, { water: LAKE, land: false }, 12000],
  ['lock gate', { type: 'lock-gate', at: [2, -21], rot: 90, w: 5.4, walls: 2.4 }, { water: CANAL, land: false }, 8000],
  ...(['lighter', 'tug', 'smack', 'launch', 'skiff'] as const).map((hull): Case => [`moored ${hull}`, { type: 'moored', from: [-10, -16.3], to: [10, -16.3], hulls: [hull] }, { water: CANAL, land: false }, 8000]),
  ...(['boarded', 'picket', 'iron', 'farm'] as const).map((kind): Case => [`${kind} gate`, { type: 'gate', at: [-9, -6], kind, ajar: 40 }, {}, 3500]), ['farm gate of tube', { type: 'gate', at: [-9, -6], kind: 'farm', color: '#9ba1a3', posts: 'stone', double: true }, {}, 3500],
  ['stile', { type: 'stile', at: [-9, -6] }, {}, 1500], ...(['iron', 'steel', 'timber', 'stone'] as const).map((kind): Case => [`three ${kind} bollards`, { type: 'bollards', path: [[-12, -6], [-9, -6]], kind, chain: kind === 'stone' }, {}, 8000]),
  ['railings, 8 m', { type: 'railings', path: [[-14, -6], [-6, -6]], gates: [{ at: 4, ajar: 30 }] }, {}, 6000],
  ...(['hen', 'duck', 'goose'] as const).map((kind): Case => [`six of ${kind}`, { type: 'birds', at: [-9, -6], kind, cock: true }, {}, 8500]),
  ['glasshouse taller than its wall', { type: 'glasshouse', at: [-9, -6], w: 8, d: 4.6, h: 4.6, eave: 1.85, inside: 'empty', steam: 0.7, back: { h: 3.5, from: -4, to: 2 } }, {}, 16000],
  ['tomatoes in a box', { type: 'crop-rows', at: [-9, -6], w: 3, crops: ['tomatoes'], box: 0.26 }, {}, 3000],
  ['rows of vegetables', { type: 'crop-rows', at: [-9, -6], w: 4, rot: 20, crops: ['beans', 'tomatoes', 'leeks', 'lettuce', 'dahlias', 'herbs', 'hollyhocks'] }, {}, 5000],
  ...(['apple', 'pear', 'fig'] as const).map((tree): Case => [`${tree} on wires`, { type: 'espalier', from: [-13, -6], to: [-7, -6], tree, old: 1, wires: true, ...(tree === 'fig' ? { shape: 'fan' as const } : {}) }, {}, 16000]),
  // Every stone of a dry wall is a stone on both faces: about 1,100 triangles for a metre, fewer for a metre of a long wall.
  ...(['stone', 'flint', 'earth'] as const).map((material): Case => [`field wall of ${material}, 10 m`, { type: 'field-wall', path: [[-16, -6], [-6, -7]], material, fallen: true, steps: [5] }, {}, material === 'stone' ? 12000 : 8000]),
];

describe.each(CASES)('%s', (name, item, { water, land }, most) => {
  it.each([1, 0.5])('is whole at quality %d', (quality) => {
    const plan = planHouse(lot([item], { water }), { quality });
    expect(plan.problems).toEqual([]);
    for (const m of plan.batches) expect(flaws(m), `${m.level} ${m.kind}`).toBe(0);
  });
  it('costs what it may', () => {
    const n = cost(lot([item], { water }), lot([], { water }), 1), phone = cost(lot([item], { water }), lot([], { water }), 0.5);
    counts.set(name, n);
    expect(n).toBeGreaterThan(100); expect(n).toBeLessThan(most); expect(phone).toBeLessThanOrEqual(n);
    if (process.env['COSTS']) writeFileSync(process.env['COSTS'], [...counts].map(([k, v]) => `${k}: ${v}`).join('\n'));
  });
  if (land !== false) it('stands on a slope', () => {
    const plan = planHouse(lot([item], { water, slope: true }));
    expect(plan.problems).toEqual([]);
    for (const m of plan.batches) expect(flaws(m), `${m.level} ${m.kind}`).toBe(0);
  });
});

// Boards, walls and stones are drawn from one side. One the wrong way round lets people look into it and lies in its own shadow: a black band in full sun.
describe('what one walks around', () => {
  type Range = readonly [number, number];
  /** Looks through every part of a box from all around and some way off: how many looks end there, and the share of them that meet the back of something first. */
  const look = (spec: HouseSpec, [x0, x1]: Range, [y0, y1]: Range, [z0, z1]: Range, lifts: readonly number[]): { looks: number; inside: number } => {
    const solid = new Triangles(buildHouse(spec, 0.5)), { met } = solid, STEP = 0.19, FAR = 14;
    let looks = 0, backs = 0;
    for (let turn = 0; turn < 16; turn++) for (const lift of lifts) {
      const a = (turn + 0.3) / 8 * Math.PI, d = [-Math.cos(lift) * Math.sin(a), -Math.sin(lift), -Math.cos(lift) * Math.cos(a)] as const;
      for (let x = x0; x < x1; x += STEP) for (let y = y0; y < y1; y += STEP) for (let z = z0; z < z1; z += STEP) {
        const eye = [x - d[0] * FAR, y - d[1] * FAR, z - d[2] * FAR] as const;
        solid.cast(...eye, ...d);
        const [px, py, pz] = eye.map((v, k) => v + d[k]! * Math.min(met.front, met.back)) as [number, number, number];
        if (px < x0 || px > x1 || py < y0 || py > y1 || pz < z0 || pz > z1) continue;
        looks++; if (met.front - met.back > 0.03) backs++;
      }
    }
    return { looks, inside: backs / looks };
  };
  const stair = { type: 'stair', from: [-8, -6, 0], to: [-12.2, -6, 2.4], w: 1.2 }, wall = { type: 'garden-wall', path: [[-14, -6], [-7, -6]], h: 2.6, t: 0.45, piers: 0 };
  it.each<[string, object]>([
    ...['timber', 'steel', 'concrete'].map((style): [string, object] => [`a stair of ${style}`, { ...stair, style }]),
    ['a wall with ways through it', { ...wall, material: 'stone', gates: [{ at: 1.8, w: 1.4, h: 2.1, head: 'segmental', kind: 'open' }, { at: 5, w: 1.2, h: 2.1, kind: 'open' }] }],
    ['a low wall without a coping', { ...wall, h: 0.9, material: 'earth', coping: 'none' }],
  ])('%s shows no inside', (_, item) => {
    const { looks, inside } = look(lot([item as SitePart]), [-14.4, -6.6], [0.03, 3.4], [-6.8, -5.2], [0.12, 0.5, 1.1]);
    expect(looks).toBeGreaterThan(3000); expect(inside).toBeLessThan(0.015);
  });
  it('the coping between two roofs of a row shows no inside', () => {
    const { looks, inside } = look({ ...lot([]), features: [{ type: 'row', left: 1, right: 1, climb: 0.3 }] as never }, [4.4, 5.6], [2.9, 7], [2.6, 9.4], [0.5, 1.1]);
    expect(looks).toBeGreaterThan(3000); expect(inside).toBeLessThan(0.015);
  });
});

describe('ways through', () => {
  it('a hedge leaves its gaps free, and says where one lies outside it', () => {
    const plants = (gaps: object[]): number => planHouse(lot([{ type: 'hedge', path: [[-10, -6], [10, -6]], h: 1.6, w: 0.6, gaps } as never])).plants.filter((p) => p.species === 'hedge' && Math.abs(p.x) < 0.5 && Math.abs(p.z + 6) < 0.5).length;
    expect(plants([])).toBeGreaterThan(0); expect(plants([{ at: 10, w: 1.4 }])).toBe(0);
    expect(planHouse(lot([{ type: 'hedge', path: [[-10, -6], [10, -6]], gaps: [{ at: 30, w: 1 }] } as never])).problems.join()).toMatch(/gap at 30 lies outside its 20.0 m/);
  });
  it('an open gate lets people through a wall and a shut one does not', () => {
    const way = (ajar: number): boolean => { const plan = planHouse(lot([{ type: 'field-wall', path: [[-20, -4], [20, -4]], h: 1.4, gaps: [{ at: 20, w: 1.3 }] }, { type: 'gate', at: [0, -4], ajar }])), end = new WalkSpace(plan).path([0, 0, 0], [0, 0, -9])?.at(-1); return end !== undefined && Math.hypot(end[0], end[2] + 9) < 0.5; };
    expect(way(85)).toBe(true); expect(way(0)).toBe(false);
  });
  it('rows of beans grow a plant to every pole, and nothing unknown', () => {
    const plan = planHouse(lot([{ type: 'crop-rows', at: [-9, -6], w: 4, crops: ['beans'] }])); expect(plan.plants.filter((p) => p.species === 'runner-bean').length).toBeGreaterThan(9);
    expect(planHouse(lot([{ type: 'crop-rows', at: [-9, -6], crops: ['turnips'] } as never])).problems.join()).toMatch(/crops can be beans/);
  });
  it('says what cannot be built', () => {
    const said = (item: SitePart): string => planHouse(lot([item])).problems.join();
    expect(said({ type: 'gate', at: [-9, -6], w: 9 })).toMatch(/gate 0 is 9 by 1.5 m/); expect(said({ type: 'railings', path: [[-9, -6], [-5, -6]], gates: [{ at: 7 }] })).toMatch(/lies outside the line of 4.0 m/); expect(said({ type: 'field-wall', path: [[-9, -6], [-5, -6]], h: 3 })).toMatch(/3 m high/);
  });
});

describe('at the water', () => {
  it('a bridge leads down to the raft of a landing stage', () => {
    const plan = planHouse(boatyard), end = new WalkSpace(plan).path([8, 0, -13.5], [8, -0.03, -23])?.at(-1);
    expect(end && Math.hypot(end[0] - 8, end[2] + 23)).toBeLessThan(0.6);
  });
  it('boats lie on the side of the quay where the water is, and say when they do not fit', () => {
    expect(planHouse(haven).problems).toEqual([]);
    const said = (item: SitePart, water?: object): string => planHouse(lot([item], { water })).problems.join();
    expect(said({ type: 'moored', from: [-3, -16.3], to: [3, -16.3], hulls: ['lighter'] }, CANAL)).toMatch(/need 13.5 m of quay and have 6.0/);
    expect(said({ type: 'moored', from: [-10, 4], to: [10, 4] })).toMatch(/moored 0/);
    expect(said({ type: 'boat', at: [-9, -8], lies: 'water' })).toMatch(/lies on no water/);
    expect(said({ type: 'lock-gate', at: [-9, -8] })).toMatch(/stands in no water/);
    expect(said({ type: 'ferry', at: [-9, -8] })).toMatch(/lies on no water/);
  });
});
