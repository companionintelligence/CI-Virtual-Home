import { describe, expect, it } from 'vitest';
import { coastalHillside } from '../src/scene/homes/coastalHillside';
import { PIECES } from '../src/scene/furniture/registry';
import { planHome } from '../src/scene/homePlan';
import { ART, RUG_PRINTS } from '../src/scene/prints/names';
import { FURNITURE_KINDS, furnishing, type Wish } from '../src/scene/schema/furnishings';
import { homeSpecJsonSchema, HomeSpecError, parseHomeSpec, type HomeSpecInput } from '../src/scene/schema/HomeSpec';

const problems = (change: (home: HomeSpecInput) => void): string => {
  const home = structuredClone(coastalHillside); change(home);
  try { parseHomeSpec(home); return ''; } catch (error) { expect(error).toBeInstanceOf(HomeSpecError); return (error as Error).message; }
};

describe('HomeSpec', () => {
  it('accepts the default residence, also after a trip through JSON', () => {
    expect(problems(() => undefined)).toBe('');
    expect(parseHomeSpec(JSON.parse(JSON.stringify(coastalHillside)))).toEqual(parseHomeSpec(coastalHillside));
  });
  it('publishes a JSON Schema', () => {
    const schema = homeSpecJsonSchema() as { type: string; required: string[] };
    expect(schema.type).toBe('object'); expect(schema.required).toContain('rooms'); expect(schema.required).not.toContain('beams');
    // Small enough to go into a prompt.
    const text = JSON.stringify(schema);
    expect(text.length).toBeLessThan(32_000); for (const kind of FURNITURE_KINDS) expect(text, kind).toMatch(new RegExp(`${kind} [\\d.]+x`));
  });
  it.each<[string, (h: HomeSpecInput) => void, RegExp]>([
    ['a low ceiling', (h) => { h.ceilingHeight = 2.7; }, /ceiling 2\.7/],
    ['a short door', (h) => { (h.openings[3] as { height: number }).height = 2.1; }, /door opening 2\.1/],
    ['a wrong counter', (h) => { (h.cabinetry![0] as { counterHeight: number }).counterHeight = 1; }, /countertop 1/],
    ['overlapping rooms', (h) => { h.rooms[1]!.rect.x = 2; }, /overlap/],
    ['an opening off the walls', (h) => { h.openings[4]!.at = [5, 0]; }, /not on the wall/],
    ['an opening wider than its wall', (h) => { h.openings[8]!.width = 2; }, /does not fit/],
    ['overlapping openings', (h) => { h.openings[7]!.at = [7.5, 0.1]; h.openings[7]!.width = 1; h.openings.push({ kind: 'door', at: [7.5, 0.6], width: 1 }); }, /overlaps openings/],
    ['an unreachable room', (h) => { h.openings.splice(6, 1); }, /"study" has no door/],
    ['a terrace over the pool', (h) => { h.terraces![0]!.rect.d = 5; }, /covers the pool/],
    ['a misspelled field', (h) => { (h as Record<string, unknown>).roofz = []; }, /roofz/],
    ['an option a piece does not know', (h) => { h.furniture!.push({ kind: 'sofa', at: [-7, 1], options: { motif: ART[0]! } }); }, /\(sofa\): has no option "motif"; it knows color/],
    ['a surface for a piece without one', (h) => { h.furniture!.push({ kind: 'vase', at: [-7, 1], surface: { finish: 'brass' } }); }, /\(vase\): takes no surface; give it options\.color/],
    ['a size for a piece that comes in one', (h) => { h.furniture!.push({ kind: 'toilet', at: [-7, 1], size: [1, 1, 1] }); }, /\(toilet\): comes in one size, 0\.39 x/],
    ['an oven under a counter', (h) => { h.cabinetry![0]!.fittings = [{ kind: 'oven' }]; }, /oven does not go into a counter/],
    ['a gate off its wall', (h) => { h.walls![0]!.gate!.at = 40; }, /gate does not fit/],
    ['steps that go up', (h) => { h.steps![0]!.bottom = 1; }, /top must be higher/],
    ['furniture in the air', (h) => { h.furniture![0]!.at = [60, 60]; }, /neither in a room/],
  ])('explains %s', (_name, change, message) => { expect(problems(change)).toMatch(message); });
});

describe('furniture kinds', () => {
  const cabin = (item: NonNullable<HomeSpecInput['furniture']>[number]): HomeSpecInput => ({
    version: 1, id: 'cabin', name: 'Cabin', seed: 3, ceilingHeight: 3, exterior: { finish: 'stucco' }, openings: [{ kind: 'door', at: [1.5, 8], width: 1 }],
    rooms: [{ id: 'room', name: 'Room', rect: { x: 0, z: 0, w: 9, d: 8 }, floor: { finish: 'oak' }, walls: { finish: 'plaster' } }], roofs: [{ rect: { x: 0, z: 0, w: 9, d: 8 }, overhang: { N: 0.5, S: 0.5, E: 0.5, W: 0.5 }, soffit: { finish: 'cedar' }, lights: null }],
    terrain: { slope: 0.2, seaLevel: -20, hills: 20 }, viewpoint: { eye: [0, 1.6, 20], target: [4, 1, 4] }, furniture: [item],
  });
  /** Everything that can be seen of the cabin, as a number. */
  const look = (item: Parameters<typeof cabin>[0]): number => {
    let sum = 2166136261;
    for (const m of planHome(parseHomeSpec(cabin(item)), 1).batches) for (const a of [m.positions, m.uvs, m.tints, m.normals]) { const bytes = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); for (let i = 0; i < bytes.length; i++) sum = Math.imul(sum ^ bytes[i]!, 16777619); }
    return sum;
  };
  const asks: Record<Wish, readonly (string | number)[]> = { color: ['#2347c8'], variant: [0, 1, 2, 3], motif: [ART[0]!, ART[3]!], pattern: RUG_PRINTS.slice(0, 2).map((n) => n.slice(4)), hand: ['left', 'right'], drop: [0.31, 1.7], seats: [2, 9], lamp: ['globe', 'cone', 'mushroom'] };
  it.each(FURNITURE_KINDS)('%s is built as asked', (kind) => {
    const { type, mount, takes, wishes, size, fixed } = furnishing(kind), item = { kind, at: mount === 'wall' ? [4.5, 0.1] : [4.5, 4] } as Parameters<typeof cabin>[0], plain = look(item);
    if (kind !== 'coffee-table') { expect(PIECES[type], type).toBeDefined(); for (const m of ['wall', 'ceiling'] as const) expect(PIECES[type]!.mount === m, m).toBe(mount === m); }
    for (const wish of wishes) expect(asks[wish].some((value) => look({ ...item, options: { [wish]: value } }) !== plain), wish).toBe(true);
    if (takes) expect(look({ ...item, surface: { finish: ({ fabric: 'velvet', wood: 'walnut', counter: 'slate', metal: 'brass' } as const)[takes], color: '#2347c8' } }), takes).not.toBe(plain);
    if (!fixed) expect(look({ ...item, size: [size[0] * 1.13, size[1] * 1.07, size[2] * 1.11] }), 'size').not.toBe(plain);
  });
});
