import { describe, expect, it } from 'vitest';
import { bed, companionCore, desk, end, home, mid, pad, slope, type Home, type HomeLook, type Room } from '../../src/scene/homes/kit';
import { judge, readDwellers, readSpec, RULES } from '../../src/scene/homes/rules';

const PEOPLE = [{ id: 'ana', name: 'Ana', age: 41, does: 'teacher', room: 'Bedroom' }, { id: 'jo', name: 'Jo', age: 43, does: 'nurse', room: 'Bedroom' }];
const lot = { w: 24, d: 26, street: 'S', ground: 'lawn' } as const;
interface Told { because?: HomeLook['because']; behind?: number; /** A closed porch before the front door. */ porch?: boolean; name?: string }
/** One storey 1.1 m over the street, with a door on every side of it that a test asks for. */
function made(ask: (home: Home, living: Room, bedroom: Room) => void, { because, behind = -1.1, porch = false, name = 'Bedroom' }: Told = {}, ...rules: string[]) {
  const h = home({ id: 'try', name: 'Try', styleKey: 'cottage', style: 'A home for tests', people: PEOPLE, ...(because && { because }), lot: { ...lot, land: { ...slope(lot, [-1.1, -1.1, -1.1, -1.1]), pads: [pad([-5, -3, 5, porch ? 5 : 3], -0.06), pad([-6, -9, 6, -3], behind)] } }, palette: { wall: '#ddd9cc', trim: '#ffffff', roof: '#555555', accent: '#336655' } });
  const g = h.storey('l1', { name: 'Ground floor', outline: porch ? [[-5, -3, 5, 3], [0, 3, 2.4, 5]] : [[-5, -3, 5, 3]] }), east = g.room('Living room', [0, -3, 5, 3], { use: 'living' }), west = g.room(name, [-5, -3, 0, 3], { use: 'bed-primary' });
  h.roof(g, { type: 'gable', ridge: 'x', pitch: 35 });
  if (porch) { const p = g.room('Porch', [0, 3, 2.4, 5], { use: 'foyer' }); p.frontDoor('S', mid()); east.door(p, mid()); } else east.frontDoor('S', end(0.4));
  west.door(east, mid());
  ask(h, east, west);
  process.env.KIT_DRAFT = '1';
  try { const { spec, people } = h.done(); return judge(readSpec(spec, readDwellers(people)), RULES.filter((r) => rules.includes(r.id))); } finally { delete process.env.KIT_DRAFT; }
}
const says = ({ findings }: ReturnType<typeof made>): string[] => findings.map((f) => `${f.weight} ${f.rule} ${f.where}: ${f.what}`);

describe('rules and what a design says of itself', () => {
  it('knows a level way in at the back for steps at the front', () => {
    const back = (_: Home, living: Room): void => { living.outside('N', mid(), { w: 1 }); };
    expect(says(made(back, {}, 'door-climb'))[0]).toMatch(/^should .*no level way in/);
    expect(says(made(back, { behind: -0.08 }, 'door-climb'))[0]).toMatch(/^taste .*without steps one comes in by the Living room/);
  });
  it('takes a closed porch for the roof over the door', () => {
    expect(says(made(() => {}, {}, 'door-covered'))[0]).toMatch(/^should .*no roof over it/); expect(says(made(() => {}, { porch: true }, 'door-covered'))[0]).toMatch(/^taste /);
  });
  it('sets aside what a design does on purpose, with its reason, and names reasons that are not needed', () => {
    const plain = made(() => {}, {}, 'blank-wall', 'coats'), told = made(() => {}, { because: { coats: 'They hang in the car.', 'blank-wall: north front': 'The rock begins there.', alike: 'Not asked.' } }, 'blank-wall', 'coats');
    expect(plain.findings.some((f) => f.rule === 'coats')).toBe(true); expect(told.findings.some((f) => f.rule === 'coats')).toBe(false);
    expect(told.aside.find((f) => f.rule === 'coats')).toMatchObject({ because: 'They hang in the car.' }); expect(told.mean).toBeGreaterThan(plain.mean); expect(told.needless).not.toContain('alike');
    expect(made((_, living) => { living.by('N', end(0.3), 'wardrobe'); living.hang('W', end(0.4), 'wall-hooks', 1.5); living.by('W', end(0.4), 'bench'); }, { because: { 'long-look': 'None.' } }, 'coats').needless).toEqual([]);
  });
  it('never sets a must aside', () => { expect(says(made(() => {}, { because: { beds: 'They sleep outside.' } }, 'beds'))[0]).toMatch(/^must beds/); });
  it('believes the design about who sleeps where', () => {
    const { persons, couple } = readDwellers(PEOPLE); expect(persons.map((p) => p.sleepsIn)).toEqual(['Bedroom', 'Bedroom']); expect(couple).toHaveLength(2);
    expect(says(made((_, __, room) => { bed(room, 'W', mid(), 'headboard-bed', { w: 1.6 }); }, {}, 'beds'))).toEqual([]);
  });
  it('counts what the stories of a home are told at as somebody\'s own', () => {
    const own = (tell: boolean) => made((_, living, room) => { bed(room, 'W', mid(), 'headboard-bed', { w: 1.6 }); const { desk: table } = desk(living, 'E', mid()), core = companionCore(living, table), box = room.by('N', end(0.3), 'dresser'); if (tell) { room.place('letters', box); living.place('radio', table); } room.place('companion-core', core); }, {}, 'whose-room');
    expect(says(own(false))).toHaveLength(1); expect(says(own(true))).toEqual([]);
  });
});
