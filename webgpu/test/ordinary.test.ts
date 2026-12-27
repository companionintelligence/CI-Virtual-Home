import { describe, expect, it } from 'vitest';
import { at, coats, home, mid, playground, garden, stairLift, type Home, type HomeLook, type Room } from '../src/scene/homes/kit';
import { HOUSEHOLD, inItsForm } from '../src/scene/furniture/household';
import { PIECES } from '../src/scene/furniture/registry';
import { planHouse } from '../src/scene/house/planHouse';
import { hall as hallOfThree, tub, wash } from './fixtures/homes/households';

const LOOK = { id: 'try', name: 'Try', styleKey: 'cottage', style: 'A home for tests', people: [{ id: 'a', name: 'A', age: 40, does: 'tests', room: 'Living room' }], lot: { w: 30, d: 40, street: 'S', ground: 'lawn' }, palette: { wall: '#a9adab', trim: '#f2f1ec', roof: '#43464a', accent: '#e3ac2c', door: '#7d4a35', interior: '#f1efe6' } } as unknown as HomeLook;
const OPTIONS = { quality: 0.4, texelsPerMetre: 2 };
/** Two storeys over each other: a hall with the stair at its west wall, and a room beside it. */
function two(): { h: Home; hall: Room; room: Room; lift: () => ReturnType<typeof stairLift> } {
  const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[-5, -4.5, 5, 4.5]] }), u = h.storey('l2', { name: 'Upper floor', over: g, outline: [[-5, -4.5, 5, 4.5]] });
  const hall = g.room('Hall', [-5, -4.5, -1, 4.5], { use: 'hall' }), room = g.room('Living room', [-1, -4.5, 5, 4.5], { use: 'living' }); u.room('Landing', [-5, -4.5, 5, 4.5], { use: 'hall' });
  hall.frontDoor('S', at(-2)); const stair = hall.stairs(u, 'W', at(0), 'N'); h.roof(u, { type: 'gable', ridge: 'x', pitch: 35 });
  return { h, hall, room, lift: () => stairLift(stair) };
}
function drawn(h: Home) { process.env.KIT_DRAFT = '1'; try { const d = h.done(); return { spec: d.spec, problems: d.problems.filter((p) => !/Companion Core/.test(p)) }; } finally { delete process.env.KIT_DRAFT; } }

describe('the ordinary things of a household', () => {
  it('are pieces like all others', () => { for (const type of Object.keys(HOUSEHOLD)) expect(PIECES[type]?.size, type).toHaveLength(3); });

  it('hang and stand in a hall as the one who lives there leaves them', () => {
    const { h, hall, room } = two(); hall.door(room, at(2));
    coats(hall, 'E', at(-2.2), { w: 1.4, bench: false, wears: ['parka', 'scarf', 'denim'], pairs: ['boots', 'trainers'] });
    const { spec, problems } = drawn(h), plan = planHouse(spec, OPTIONS), hooks = plan.items.find((i) => i.type === 'coat-hooks'), shoes = plan.items.find((i) => i.type === 'shoe-line');
    expect(problems).toEqual([]); expect(plan.problems).toEqual([]);
    expect(hooks).toBeDefined(); expect(shoes).toBeDefined(); expect(Math.hypot(hooks!.at[0] - shoes!.at[0], hooks!.at[2] - shoes!.at[2])).toBeLessThan(0.5);
  }, 60_000);

  it.each(['sliding', 'pocket'] as const)('a %s door leaves its opening free', (style) => {
    const { h, hall, room } = two(); hall.door(room, mid(), { style });
    const { spec, problems } = drawn(h), plan = planHouse(spec, OPTIONS), slides = spec.levels[0]!.partitions!.flatMap((p) => ('doorSlides' in p ? [p.doorSlides] : []));
    expect(problems).toEqual([]); expect(plan.problems).toEqual([]); expect(slides).toEqual([style]);
    const hit = plan.colliders.filter(({ min, max }) => min[0] < -0.9 && max[0] > -1.1 && min[2] < 0.25 && max[2] > -0.25 && min[1] < 1.8 && max[1] > 0.2);
    expect(hit).toEqual([]);
  }, 60_000);

  it('a stair lift runs along the wall of its stair and moves neither of them', () => {
    const { h, hall, room, lift } = two(); hall.door(room, mid()); const chair = lift()!;
    const { spec, problems } = drawn(h), plan = planHouse(spec, OPTIONS), built = plan.items.find((i) => i.type === 'stair-lift')!;
    expect(problems).toEqual([]); expect(plan.problems).toEqual([]);
    expect(Math.hypot(built.at[0] - chair.p[0], built.at[2] - chair.p[1])).toBeLessThan(0.01);
    const steps = plan.walkable.filter((w) => w.rise); expect(steps.length).toBeGreaterThan(0); expect(Math.min(...steps.map((w) => w.rect.x))).toBeCloseTo(hall.inner.x0, 1);
  }, 60_000);

  it('playgrounds keep room around slides, trampolines and play houses', () => {
    const { h, hall, room } = two(); hall.door(room, mid()); playground(garden(h), [-6, -16, 6, -10], ['slide', 'trampoline', 'play-house']);
    const { spec, problems } = drawn(h), plan = planHouse(spec, OPTIONS); expect(problems).toEqual([]);
    for (const type of ['slide', 'trampoline', 'play-house']) expect(plan.items.some((i) => i.type === type), type).toBe(true);
  }, 60_000);

  it.each([['a narrow hall', hallOfThree], ['a wash-house', wash], ['a bath on wheels', tub]] as const)('%s can be furnished with them', (_, room) => {
    expect(room.problems).toEqual([]); expect(planHouse(room.spec, OPTIONS).problems).toEqual([]);
  }, 60_000);

  it('are as large as the option makes them, unless one says otherwise', () => {
    const usual = (type: string) => HOUSEHOLD[type]!, pram = inItsForm('pushchair', { look: 'pram' }), board = inItsForm('ironing-board', { leaning: true });
    expect(pram.d).toBeGreaterThan(0.8); expect(board.d!).toBeLessThan(usual('ironing-board')[3]);
    expect(inItsForm('pushchair', { look: 'pram', d: 0.9 }).d).toBe(0.9); expect(inItsForm('ironing-board', {})).toEqual({});
  });
});
