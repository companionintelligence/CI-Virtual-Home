import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { opening, room } from '../src/scene/office/layout';
import type { LandSpec } from '../src/scene/landscape/land';
import { misfitsOf } from './support/slopes';

const text = readFileSync(new URL('../docs/LAND.md', import.meta.url), 'utf8'), examples = [...text.matchAll(/```json\n([\s\S]*?)```/g)].map((m) => [text.slice(0, m.index).split('\n').findLast((line) => line.startsWith('**'))!.split('**')[1]!, JSON.parse(m[1]!) as { land: LandSpec; site?: HouseSpec['site'] }] as const);

/** The plainest home there is, on the lot of an example. */
const home = ({ land, site = [] }: { land: LandSpec; site?: HouseSpec['site'] }): HouseSpec => ({
  id: 'land-example', name: 'Example', author: 'Companion Intelligence', styleKey: 'modern', lot: { w: 30, d: 36, ground: 'lawn', context: 'suburb', street: 'S', land },
  palette: { wall: '#e9e4d8', trim: '#3a3d3d', roof: '#4b4845', accent: '#5e6f58', material: 'stucco', door: '#5e6f58', interior: '#efe9de' },
  levels: [{
    id: 'main', name: 'Main', y: 0, height: 3, floor: 'oak', footprint: [{ x: -5, z: -4, w: 10, d: 8, material: 'stucco', color: '#e9e4d8' }],
    openings: [opening('S', 0, 'door', 1.05, 2.4, 0, { style: 'entry', leaf: 'single', id: 'front' }), opening('N', 0, 'slider', 3, 2.4, 0)],
    partitions: [], rooms: [room('01', 'Room', [-5, -4, 5, 4], { style: 'modern', palette: { wood: '#8a6242', fabric: '#7a6a5a', accent: '#5e6f58' }, floor: { kind: 'oak' }, walls: { kind: 'paint', color: '#efe9de' }, program: 'living' }, [])],
  }],
  roofs: [{ over: { x: -5, z: -4, w: 10, d: 8 }, y: 3, type: 'gable', ridge: 'x', pitch: 30, overhang: 0.4, finish: 'shingle', color: '#4b4845', trim: '#3a3d3d' }], features: [], site, entry: { level: 'main', side: 'S', at: 0 }, hero: { level: 'main', at: [-4, 0], rot: 90 },
}) as unknown as HouseSpec;

describe('the examples of docs/LAND.md', () => {
  it('are all here', () => { expect(examples).toHaveLength((text.match(/```json/g) ?? []).length); });
  it('fit on 200 lines', () => { expect(text.trimEnd().split('\n').length).toBeLessThanOrEqual(200); });
  it.each(examples)('%s', (_, example) => {
    const spec = home(example), plan = planHouse(spec, { texelsPerMetre: 1 });
    expect(plan.problems).toEqual([]);
    expect(misfitsOf(plan, spec)).toEqual([]);
  });
});
