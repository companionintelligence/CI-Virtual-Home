import { describe, expect, it } from 'vitest';
import { readPeople } from '../../src/scene/homes/rules';
import { markOf, type Finding, type Weight } from '../../src/scene/homes/rules';
import { usesOf } from '../../src/scene/homes/rules/uses';

describe('the people', () => {
  it('are read from the casting', () => {
    const { persons, couple, known } = readPeople({ members: [
      { name: 'Ida', age: 71, role: 'grandparent', work: 'retired teacher', needs: ['no stairs'] }, { name: 'Tom', age: 44, role: 'parent', work: 'solicitor with a small practice', room: 'Study' },
      { name: 'Eva', age: 42, role: 'parent', work: 'nurse at the hospital' }, { name: 'Kit', age: 14, role: 'teen', work: 'secondary school' }, { name: 'Bo', age: 1, role: 'baby' },
    ] });
    expect(known).toBe(true); expect(couple.map((p) => p.name)).toEqual(['Tom', 'Eva']);
    expect(persons.map((p) => p.stage)).toEqual(['adult', 'adult', 'adult', 'teen', 'baby']);
    expect(persons.filter((p) => p.worksHere).map((p) => p.name)).toEqual(['Tom']); expect(persons.filter((p) => p.clients).map((p) => p.name)).toEqual(['Tom']);
    expect(persons.filter((p) => p.level).map((p) => p.name)).toEqual(['Ida']); expect(persons.filter((p) => p.learns).map((p) => p.name)).toEqual(['Kit']);
  });
  it('are read from a life, with the rooms they ask for', () => {
    const rooms = [{ id: 'office', name: 'Tack room office', for: ['ruth'], m2: 14, beside: ['entry'], needs: 'A desk.' }, { id: 'bedroom', name: 'Bedroom', for: ['ruth', 'noam'], m2: 16, beside: [], needs: '' }, { id: 'guest-room', name: 'Guest room with a bed', for: ['noam', 'ruth'], m2: 11, beside: [], needs: '' }];
    const { persons, couple, wants } = readPeople({ people: [{ id: 'ruth', name: 'Ruth', age: 39, job: { title: 'Owner of a firm' } }, { id: 'noam', name: 'Noam', age: 41, job: { title: 'Field engineer' } }], home: { rooms } });
    expect(couple.map((p) => p.name)).toEqual(['Ruth', 'Noam']); expect(wants).toHaveLength(3);
    expect(persons.map((p) => [p.worksHere, p.room, p.sleepsIn])).toEqual([[true, 'Tack room office', 'Bedroom'], [false, null, 'Bedroom']]);
  });
  it('are unknown where nobody is cast', () => { expect(readPeople(undefined).known).toBe(false); expect(readPeople({ members: [] }).known).toBe(false); });
});

describe('the use of a room', () => {
  it.each<[string, string | undefined, string[], string]>([
    ['Upper Landing', undefined, ['writing-desk'], 'hall'], ['Kitchen & Dining', undefined, [], 'kitchen'], ['Wine Cellar', 'living', [], 'store'], ["Cleo's Den", 'bed-kid', [], 'bed'], ['Blue Room', undefined, ['platform-bed'], 'bed'], ['Blue Room', undefined, [], 'other'],
  ])('%s as %s with %s', (name, program, types, use) => { expect(usesOf(name, program, types).use).toBe(use); });
});

describe('the mark', () => {
  const found = (weight: Weight, rule = weight): Finding => ({ rule, heading: 'plan', weight, where: '', what: '', why: '', hint: '', heavy: 1 });
  it('is 10 without a fault and falls with weight and number', () => {
    const marks = [[], [found('taste')], [found('should')], [found('must')], [found('must'), found('should')]].map((list) => markOf(list, 'plan'));
    expect(marks[0]).toBe(10); expect([...marks].sort((a, b) => b - a)).toEqual(marks); expect(new Set(marks).size).toBe(5); expect(markOf([found('must')], 'land')).toBe(10);
  });
  it('counts the same fault again for less than another one', () => { expect(markOf([found('should', 'a' as Weight), found('should', 'a' as Weight)], 'plan')).toBeGreaterThan(markOf([found('should', 'a' as Weight), found('should', 'b' as Weight)], 'plan')); });
});
