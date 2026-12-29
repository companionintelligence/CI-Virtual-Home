import { residents, type Resident } from '@opencompanion/harbour';
import { expect, it } from 'vitest';
import { blankCheckpoint, parseCheckpoint, QuayStorage } from '../src/harbour/checkpoint';
import { VillageLife } from '../src/harbour/villageLife';
import { completePlan, nextPlan, partnerPlan, planFor, progress, projects } from '../src/harbour/plans';

const book = () => new QuayStorage(blankCheckpoint(), () => {});

it.each(residents)('gives %s three distinct goals with one relationship visible to both participants', async id => {
  let storage = book();
  let life = new VillageLife(storage);
  const { partner, steps, ties } = planFor(life, id);
  const goal = (target: Resident) => life.chat(target, 'What are your plans for today?', { hour: 8 });
  life.remember(partner, 'Do not share this notebook');
  life.remember(id, steps[0][2]); // identical visitor text cannot earn a milestone
  expect(progress(life, id)).toBe(0);
  for (const [n, step] of steps.entries()) {
    const state = planFor(life, id);
    expect(state).toMatchObject({ count: n, done: false, bond: ties[n], step });
    const reply = await goal(id);
    expect(reply.text).toContain(step[0]);
    expect(reply.text).not.toContain('Do not share');
    expect(completePlan(life, state)).toBe(true);
    expect(completePlan(life, state)).toBe(false);
    storage = new QuayStorage(parseCheckpoint(storage.snapshot()), () => {});
    life = new VillageLife(storage);
    expect(partnerPlan(life, partner)).toMatchObject({ id, count: n + 1, bond: ties[n + 1] });
    expect(life.memories(id).filter(m => m.kind === 'private')).toHaveLength(1);
    expect(life.memories(partner).some(m => m.text === step[2])).toBe(false);
    expect(life.relationship(id)).toBe('New acquaintance');
  }
  expect(planFor(life, id).done).toBe(true);
  expect(completePlan(life, planFor(life, id))).toBe(false);
  expect((await goal(id)).text).toBe(steps[2][2]);
  life.forget(id, life.memories(id).find(m => m.kind === 'private')!.id);
  expect(partnerPlan(life, partner)?.count).toBe(0);
  expect(life.memories(id).some(m => m.kind === 'note')).toBe(true);
});

it('shares the day fairly, respects shifts and unavailable neighbours, and stops once everyone is finished', () => {
  const life = new VillageLife(book());
  expect(nextPlan(life, 2)).toBeUndefined();
  expect(nextPlan(life, 10)?.id).toBe('rose');
  expect(nextPlan(life, 18)?.id).toBe('nell');
  const substitute = nextPlan(life, 10, undefined, id => id !== 'nell')!;
  expect([substitute.id, substitute.partner]).not.toContain('nell');
  expect(nextPlan(life, 10, undefined, () => false)).toBeUndefined();
  let previous: Resident | undefined;
  for (let round = 0; round < 3; round++) {
    const seen = new Set<Resident>();
    for (let i = 0; i < residents.length; i++) {
      const meeting = nextPlan(life, 10, previous)!;
      expect(meeting.count).toBe(round);
      expect(completePlan(life, meeting)).toBe(true);
      seen.add(meeting.id);
      previous = meeting.id;
    }
    expect(seen.size).toBe(6);
  }
  expect(nextPlan(life, 10)).toBeUndefined();
  life.reset();
  expect(nextPlan(life, 10)?.count).toBe(0);
  expect(new Set(residents.map(id => projects[id].prop)).size).toBe(6);
});
