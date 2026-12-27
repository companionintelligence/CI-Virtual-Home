import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { hourOf, problemsOf, readAct, type Act, type Scene } from '../src/acts/act';
import { audience, block, type Blocked } from '../src/acts/blocking';
import { lookAt, shows, standing, type Seen } from '../src/acts/camera';
import { interaction } from '../src/acts/host';
import { NOBODY, Play, type Spark } from '../src/acts/Play';
import { daysOf, Residents } from '../src/acts/residents';
import type { Show } from '../src/acts/show';
import { addressOf, linkTo, readAddress } from '../src/app/address';
import { Site } from '../src/navigation/Site';
import { LENS } from '../src/navigation/WalkSpace';
import { placesIn, type Place } from '../src/people/places';
import type { People } from '../src/people/People';
import { CLOSED, spotsOf } from '../src/people/Spots';
import { Walker } from '../src/people/Walker';
import type { Aabb, Vec3 } from '../src/scene/geometry/MeshBuilder';
import type { HomePlan } from '../src/scene/plan';
import { planPlace } from '../src/scene/planPlace';

const app = join(import.meta.dirname, '..'), json = <T>(file: string): T => JSON.parse(readFileSync(join(app, file), 'utf8')) as T;
const files = readdirSync(join(app, '../content/acts')).filter((f) => f.endsWith('.json')), acts = files.map((f) => json<Act>(`../content/acts/${f}`)), actOf = (id: string): Act => acts.find((a) => a.place === id)!;
const flat = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
interface Stage { plan: HomePlan; site: Site; places: Place[] }
async function stage(id: string): Promise<Stage> {
  const answer = planPlace({ kind: readdirSync(join(app, 'public/homes')).includes(`${id}.json`) ? 'house' : 'office', source: readdirSync(join(app, 'public/homes')).includes(`${id}.json`) ? json(`public/homes/${id}.json`) : id, options: { texelsPerMetre: 2 } });
  if (!answer.ok) throw new Error(answer.message);
  const site = new Site(answer.plan, () => 0);
  return { plan: answer.plan, site, places: await placesIn(answer.plan, site.space) };
}
/** The smallest file that can be played. */
const small = (): Act => ({
  format: 'act/v1', place: 'sunnyhome', cast: { ruth: { name: 'Ruth', age: 39, body: 'f01' }, noam: { name: 'Noam', age: 41, body: 'm04' }, bo: { name: 'Bo', age: 9, child: true }, dahlia: { name: 'Dahlia', light: 'ruth' } },
  scenes: [{
    id: 'one', title: 'One', when: '18:20', room: 'dining', outcome: 'It is done.', things: { note: { is: 'a note', like: 'paper', with: 'ruth' } }, start: { ruth: { at: 'table', sits: true }, noam: { behind: 'kitchen' }, dahlia: { at: 'ruth' } },
    steps: [{ who: 'noam', does: 'comes in', to: 'table' }, { who: 'bo', says: 'Is it ready?' }, { who: 'ruth', does: 'hands over', what: 'note', to: 'noam' }, { ask: 'And now?', answers: [{ answer: 'This', steps: [{ who: 'noam', says: 'Yes.' }] }, { answer: 'That', steps: [{ who: 'noam', says: 'No.' }], outcome: 'It is not done.' }] }],
  }],
});
const broken = (change: (act: Act, scene: Scene) => void): string => { const act = small(); change(act, act.scenes[0]!); return problemsOf(act).join('\n'); };

describe('a file of scenes', () => {
  it('is right as it stands', () => { expect(problemsOf(small())).toEqual([]); });
  it.each<[string, (act: Act, scene: Scene) => void, RegExp]>([
    ['a child with a body', (a) => { a.cast.bo = { name: 'Bo', age: 9, body: 'f02' }; }, /never played by a body/],
    ['a child who is seen', (_, s) => { s.start.bo = { at: 'table' }; }, /a child is not seen/],
    ['a child who does something', (_, s) => { s.steps[1] = { who: 'bo', does: 'waves' }; }, /only heard/],
    ['a light with hands', (_, s) => { s.steps[1] = { who: 'dahlia', does: 'picks up', what: 'note' }; }, /has no hands/],
    ['an unknown deed', (_, s) => { s.steps[1] = { who: 'ruth', does: 'juggles' as never }; }, /nobody can "juggles"/],
    ['a thing nobody has', (_, s) => { s.steps[2] = { who: 'ruth', does: 'hands over', what: 'cup', to: 'noam' }; }, /cup is not in things/],
    ['a thing nobody has drawn', (_, s) => { s.things!.note!.like = 'piano'; }, /like has to be one of/],
    ['no question', (_, s) => { s.steps.pop(); }, /one step has to ask/],
    ['four answers', (_, s) => { const { answers } = s.steps[3]!; answers!.push(answers![0]!, answers![1]!); }, /two or three answers/],
    ['a question in the middle', (_, s) => { s.steps.push({ wait: 1 }); }, /asked once, at the end/],
    ['a line that is too long', (_, s) => { s.steps[1] = { who: 'ruth', says: 'x'.repeat(200) }; }, /has up to/],
    ['two things at once', (_, s) => { s.steps[1] = { together: [{ who: 'ruth', does: 'nods' }, { who: 'ruth', says: 'Yes.' }] }; }, /two things at once/],
    ['somebody who is not there', (_, s) => { delete s.start.noam; }, /noam is not/],
    ['two answers that come to the same', (_, s) => { delete s.steps[3]!.answers![1]!.outcome; }, /come to something else/],
    ['a long silence at the start', (_, s) => { s.steps.splice(0, 2, { who: 'noam', does: 'comes in' }, { wait: 1 }); }, /nobody speaks in the first two steps/],
    ['somebody who reads his empty hands', (_, s) => { s.steps[1] = { who: 'noam', does: 'reads', says: 'So.' }; }, /noam has nothing in hand to read/],
    ['a body that no seat becomes', (a) => { a.cast.ruth!.body = 'f02'; }, /in no scene/],
    ['a time that is none', (_, s) => { s.when = 'evening'; }, /time of day/],
  ])('says what is wrong with %s', (_, change, words) => { expect(broken(change)).toMatch(words); });
});

describe('the scenes that are written', () => {
  it('are there for every place, each with a question and an outcome', () => {
    expect(new Set(acts.map((a) => a.place))).toEqual(new Set(json<{ places: { id: string }[] }>('public/stories/index.json').places.map((p) => p.id)));
    for (const act of acts) { expect(() => readAct(act), act.place).not.toThrow(); expect(JSON.stringify(act), act.place).not.toMatch(/[\u2013\u2014!]|\bbeta\b/); }
  });
  it('are what the page reads', () => {
    for (const { place, cast, scenes } of acts) {
      const show = json<Show>(`public/acts/${place}.json`);
      expect(show.scenes.map((s) => s.id), place).toEqual(scenes.map((s) => s.id));
      for (const s of show.scenes) if (s.app) expect(show.apps?.[s.app]?.name, `${place}/${s.id}`).toBeTruthy();
      for (const r of show.residents) { expect(cast[r.id]!.child, r.name).toBeUndefined(); expect(cast[r.id]!.age ?? 18, r.name).toBeGreaterThanOrEqual(18); }
    }
  });
  it('never have two people in one body', () => { for (const { place, scenes, cast } of acts) for (const s of scenes) { const bodies = Object.keys(s.start).flatMap((w) => cast[w]!.body ?? []); expect(new Set(bodies).size, `${place}/${s.id}`).toBe(bodies.length); } });
});

it('shares a scene by its address and leaves it out of the next one', () => {
  const link = linkTo({ home: 'aurora', scene: 'kitchen-dinner' }, 'https://example.org/tour?q=0');
  expect(readAddress(new URL(link).search)).toMatchObject({ home: 'aurora', scene: 'kitchen-dinner' });
  expect(addressOf({ office: 'garage-lab' }, link)).toBe('https://example.org/tour?office=garage-lab');
  expect(readAddress('?home=aurora&roleplay=1').roleplay).toBe(true);
});

describe.each(['sunnyhome', 'startup-loft', 'asymmetry', 'aurora', 'garage-lab'])('scenes in %s', (id) => {
  let home: Stage, played: Blocked[];
  const act = actOf(id);
  beforeAll(async () => { home = await stage(id); played = act.scenes.map((s) => block(act, s, { plan: home.plan, space: home.site.space, places: home.places })); }, 60_000);

  it('have everybody on the floor or on a seat of his own, never in one another', () => {
    for (const { scene, start, cues, endings, cast } of played) for (const ending of endings) {
      const at = new Map([...start].flatMap(([who, { mark }]) => (mark ? [[who, mark] as const] : [])));
      for (const cue of [...cues, ...ending.cues]) {
        for (const { moves } of cue) for (const m of moves) if (m.gone) at.delete(m.who); else if (m.mark) at.set(m.who, m.mark);
        const bodies = [...at].filter(([who]) => cast[who]!.body);
        for (const [who, mark] of bodies) {
          if (!mark.sits) expect(!home.site.space.blocked(mark.at[0], mark.at[2], mark.at[1], 0.18), `${scene.id}: ${who} at ${mark.at}`).toBe(true); else expect(mark.place!.kind).toBe('seat');
          for (const [other, o] of bodies) if (other < who && Math.abs(o.at[1] - mark.at[1]) < 1) expect(flat(o.at, mark.at), `${scene.id}: ${who} and ${other}`).toBeGreaterThan(0.5);
        }
      }
    }
  });
  it('last from a quarter of a minute to a minute and a quarter, and have an ending for each answer', () => {
    for (const { scene, seconds, endings } of played) { expect(endings.length).toBeGreaterThanOrEqual(2); for (const e of endings) { expect(seconds + e.seconds, scene.id).toBeGreaterThan(12); expect(seconds + e.seconds, scene.id).toBeLessThan(75); expect(e.cues.length).toBeGreaterThan(0); } }
  });
  it('play in no room where people keep to themselves', () => { const closed = new Set(home.plan.rooms.filter((r) => r.whose).map((r) => r.id)); for (const { room } of played) expect(closed.has(room.id), room.name).toBe(false); });
  it('are seen from inside the room, not from within a wall or a face', () => {
    let looked = 0;
    for (const { scene, start, cues } of played) {
      const at = new Map([...start].flatMap(([who, { mark }]) => (mark && act.cast[who]!.body ? [[who, mark] as const] : [])));
      for (const cue of cues) {
        for (const { moves } of cue) for (const m of moves) if (m.gone) at.delete(m.who); else if (m.mark && act.cast[m.who]!.body) at.set(m.who, m.mark);
        const all: Seen[] = [...at.values()].map((m) => ({ eye: [m.at[0], m.at[1] + (m.sits ? 0.72 : 1.6), m.at[2]], yaw: m.yaw, floor: m.place?.approach[1] ?? m.at[1] }));
        if (all.length === 0) continue;
        for (const kind of ['wide', 'two', 'over'] as const) for (const free of [{ x: 0, y: 0.24, w: 1, h: 0.76 }, { x: 0.4, y: 0, w: 0.6, h: 1 }]) {
          const look = lookAt(home.site, { kind, who: all, thing: null, all, free }, { tan: 0.42, aspect: free.x ? 2.16 : 1.6 });
          expect(look, `${scene.id}, ${kind}`).not.toBeNull();
          const { eye } = look!; looked++;
          expect(home.site.space.blocked(eye[0], eye[2], eye[1], 0.2, LENS), scene.id).toBe(false);
          expect(home.site.air.indoors(eye), scene.id).toBe(home.site.air.indoors(all[0]!.eye));
          for (const o of all) expect(flat(eye, o.eye), scene.id).toBeGreaterThan(0.65);
        }
      }
    }
    expect(looked).toBeGreaterThan(20);
  }, 60_000);
  it('are told to a host of avatars, with a way to walk', () => {
    const told = played.flatMap(({ scene, room }) => interaction(home.site, home.plan, act, scene, room.id) ?? []);
    for (const t of told) { expect(t.pair[0]).not.toBe(t.pair[1]); expect(t.prompt).toBeTruthy(); expect(t.action).toBeTruthy(); expect(t.approach.path.length).toBeGreaterThan(0); expect(t.approach.path.flat().every(Number.isFinite)).toBe(true); }
    expect(told.length).toBeGreaterThan(act.scenes.length / 2);
  });
});

it('has no lampshade and no light before a face, wherever else there is a view', async () => {
  const { site, plan } = await stage('asymmetry'), room = plan.rooms.find((r) => r.name === 'Dining')!, face: Seen = { eye: [(room.box.min[0] + room.box.max[0]) / 2, 4.4, (room.box.min[2] + room.box.max[2]) / 2], yaw: 0, floor: 3.22 }, ask = { kind: 'over' as const, who: [face], thing: null, all: [face], free: { x: 0, y: 0.24, w: 1, h: 0.76 } }, lens = { tan: 0.42, aspect: 1.6 };
  const plain = lookAt(site, ask, lens)!, between = (t: number): Vec3 => [plain.eye[0] + (face.eye[0] - plain.eye[0]) * t, plain.eye[1] + (face.eye[1] - plain.eye[1]) * t, plain.eye[2] + (face.eye[2] - plain.eye[2]) * t];
  const off = (eye: Vec3, at: Vec3): number => { const d = face.eye.map((v, k) => v - eye[k]!), o = at.map((v, k) => v - eye[k]!), l = Math.hypot(...d), along = (o[0]! * d[0]! + o[1]! * d[1]! + o[2]! * d[2]!) / l; return Math.sqrt(Math.max(0, Math.hypot(...o) ** 2 - along ** 2)); };
  const lamp = between(0.6), light: Seen = { eye: between(0.6), yaw: 0, floor: 3.22, light: true };
  expect(off(lookAt(site, { ...ask, lamps: [lamp] }, lens)!.eye, lamp)).toBeGreaterThan(0.3);
  expect(off(lookAt(site, { ...ask, all: [face, light] }, lens)!.eye, light.eye)).toBeGreaterThan(0.2);
}, 60_000);
it('does not look at a face through the leaf of an open door, straight or askew', async () => {
  const { site, plan } = await stage('asymmetry'), room = plan.rooms.find((r) => r.name === 'Dining')!, [x, z] = [(room.box.min[0] + room.box.max[0]) / 2, (room.box.min[2] + room.box.max[2]) / 2], face: Seen = { eye: [x, 4.4, z], yaw: 0, floor: 3.22 };
  const ask = { kind: 'over' as const, who: [face], thing: null, all: [face], free: { x: 0, y: 0.24, w: 1, h: 0.76 } }, lens = { tan: 0.42, aspect: 1.6 }, { eye } = lookAt(site, ask, lens)!, [dx, dz] = [eye[0] - x, eye[2] - z], l = Math.hypot(dx, dz);
  // Half a metre before the face, across the line to it.
  const across = (askew: number): { from: [number, number]; to: [number, number] } => { const a = Math.atan2(dx, dz) + Math.PI / 2 + askew, m = [x + dx / l * 0.6, z + dz / l * 0.6] as const, [sx, sz] = [Math.sin(a) * 0.4, Math.cos(a) * 0.4]; return { from: [m[0] - sx, m[1] - sz], to: [m[0] + sx, m[1] + sz] }; };
  for (const askew of [0, 0.5, -0.5]) {
    const leaf = { ...across(askew), y: 3.22, high: 2 }, about = standing({ items: [], leaves: [leaf] }), free = { all: [], free: ask.free, about };
    expect(shows(site, lookAt(site, ask, lens)!, face, free, lens)).toBe(false);
    const other = lookAt(site, { ...ask, about }, lens)!;
    expect(shows(site, other, face, free, lens)).toBe(true); expect(flat(other.eye, eye)).toBeGreaterThan(0.2);
  }
}, 60_000);

describe('playing', () => {
  let home: Stage;
  beforeAll(async () => { home = await stage('asymmetry'); }, 60_000);
  const act = actOf('asymmetry'), scene = act.scenes[0]!;
  const lit = (): Spark & { places: Vec3[]; on: boolean } => ({ at: [0, 0, 0] as Vec3, places: [], on: false, go(to) { this.places.push(to); }, put(at) { this.places.push(at); }, speak: () => undefined, show(on) { this.on = on; } });
  function start(still = false): { play: Play; lines: string[]; light: ReturnType<typeof lit>; told: () => number } {
    let told = 0;
    const light = lit(), lines: string[] = [], play: Play = new Play(block(act, scene, { plan: home.plan, space: home.site.space, places: home.places }), { people: NOBODY, spark: (who) => (act.cast[who]!.light ? light : null), still: () => still, changed: () => { told++; const text = play?.line?.text; if (text && lines.at(-1) !== text) lines.push(text); } });
    return { play, lines, light, told: () => told };
  }
  const run = (play: Play, seconds: number): number => { let t = 0; for (; t < seconds && (play.phase === 'plays' || play.phase === 'ends'); t += 1 / 30) play.update(1 / 30); return t; };

  it('says every line in its order, waits for the visitor and ends as was chosen, also without figures', () => {
    const { play, lines, light } = start(), said = scene.steps.flatMap((s) => (s.together ?? [s]).flatMap((o) => o.says ?? []));
    expect(run(play, 120)).toBeLessThan(80);
    expect(play.phase).toBe('asks'); expect(lines).toEqual(said);
    expect(light.on).toBe(true);
    run(play, 5); expect(play.phase).toBe('asks');
    play.answer(1); expect(play.phase).toBe('ends');
    run(play, 60);
    expect(play.phase).toBe('over'); expect(play.outcome).toBe(scene.steps.at(-1)!.answers![1]!.outcome);
    expect(lines.slice(said.length)).toEqual(scene.steps.at(-1)!.answers![1]!.steps.flatMap((s) => s.says ?? []));
  });
  it('can be paused, stepped, skipped and begun again', () => {
    const { play, lines } = start();
    play.paused = true; play.update(5); expect(lines).toEqual([]);
    play.paused = false; play.next(); play.next(); expect(lines.length).toBeGreaterThan(0);
    play.skip(); expect(play.phase).toBe('asks');
    play.answer(0); play.skip(); expect(play.phase).toBe('over');
    play.again(); expect(play.phase).toBe('plays'); expect(play.line).toBeNull(); expect(play.chosen).toBeNull();
  });
  it('goes on where it was in a home that is built again', () => {
    for (const steps of [0, 3, 99]) for (const answer of [null, 1]) {
      const { play } = start(), other = start().play, step = (n: number): void => { for (let i = 0; i < n && (play.phase === 'plays' || play.phase === 'ends'); i++) play.next(); };
      if (answer === null) step(steps); else { play.skip(); play.answer(answer); step(steps); }
      other.resume(play.place);
      expect([other.phase, other.chosen, other.outcome]).toEqual([play.phase, play.chosen, play.outcome]); expect(other.place).toEqual(play.place);
      for (const who of Object.keys(scene.start)) expect(other.markOf(who)?.at).toEqual(play.markOf(who)?.at);
    }
  });
  it('takes no time for ways with reduced motion', () => { const quick = start(true), usual = start(); expect(run(quick.play, 120)).toBeLessThan(run(usual.play, 120)); });
  it('keeps the light of a companion beside its person', () => {
    const { play } = start(); let apart = 0;
    while (play.phase === 'plays') { play.next(); const own = play.markOf('folake'), light = play.markOf('marlow'); if (own && light) apart = Math.max(apart, flat(own.at, light.at)); }
    expect(apart).toBeGreaterThan(0.3); expect(apart).toBeLessThan(1.4);
  });
  it('leaves a metre around a visitor who stands in the room', () => {
    const plain = block(act, scene, { plan: home.plan, space: home.site.space, places: home.places }), mark = plain.cues.flat().flatMap((t) => t.moves).find((m) => m.mark && !m.mark.sits && act.cast[m.who]!.body)!.mark!;
    const kept = block(act, scene, { plan: home.plan, space: home.site.space, places: home.places, keep: mark.at });
    for (const { moves } of [...kept.cues, ...kept.endings.flatMap((e) => e.cues)].flat()) for (const m of moves) if (m.mark && !m.gone && act.cast[m.who]!.body) expect(flat(m.mark.at, mark.at), m.who).toBeGreaterThan(0.95);
  });
});

describe('the people who live there', () => {
  let home: Stage;
  const show = json<Show>('public/acts/sunnyhome.json');
  beforeAll(async () => { home = await stage('sunnyhome'); }, 60_000);
  it('are met only by the hours that are written down, and in no room that is theirs alone', () => {
    const spots = spotsOf(home.plan, home.places), at = new Map(spots.map((s) => [s.id, s])), days = daysOf(home.plan, spots, show.residents, 'home');
    expect(show.residents.every((r) => (r.hours?.length ?? 0) > 3)).toBe(true);
    days.forEach((day, i) => {
      const { hours } = show.residents[i]!;
      expect(day.length).toBeGreaterThan(3);
      for (const slot of day) { expect(hours!.some((h) => slot.from >= h.from - 0.01 && slot.to <= h.to + 0.01)).toBe(true); expect(CLOSED.has(at.get(slot.spot)!.use)).toBe(false); }
      expect(day.find((s) => s.from <= 3 && s.to > 3)).toBeUndefined();
    });
  });
  it('never stand where somebody else is', () => {
    const spots = spotsOf(home.plan, home.places), at = new Map(spots.map((s) => [s.id, s])), [a, b] = daysOf(home.plan, spots, show.residents, 'home') as [ReturnType<typeof daysOf>[number], ReturnType<typeof daysOf>[number]];
    for (const x of a) for (const y of b) if (x.from < y.to && y.from < x.to) expect(flat(at.get(x.spot)!.at, at.get(y.spot)!.at) + Math.abs(at.get(x.spot)!.at[1] - at.get(y.spot)!.at[1])).toBeGreaterThan(0.55);
  });
  it('leave the home to a scene, also while they are still being fetched', async () => {
    const persons = new Map<string, unknown>(), fetched: (() => void)[] = [];
    const people = { places: home.places, persons, remove: (id: string) => persons.delete(id), add: ({ id }: { id: string }) => new Promise((done) => fetched.push(() => { persons.set(id, { id, walker: { at: [0, 0, 0] } }); done(persons.get(id)); })) } as unknown as People;
    const residents = new Residents(people, home.plan, show.residents, 'home', 4);
    residents.update(1, 12, null); expect(fetched).toHaveLength(1);
    const left = residents.clear();
    fetched[0]!(); await left;
    expect(persons.size).toBe(0);
    residents.update(60, 12, null); expect(fetched).toHaveLength(1);
  });
  it('have a usual day where no life is written yet, and none at night', () => {
    const spots = spotsOf(home.plan, home.places), days = daysOf(home.plan, spots, show.residents.map(({ hours: _, ...r }) => r), 'home');
    for (const day of days) { expect(day.some((s) => s.from <= 12 && s.to > 12)).toBe(true); expect(day.some((s) => s.from <= 3 && s.to > 3)).toBe(false); }
  });
});
it('reads times of day', () => { expect(hourOf('18:30')).toBe(18.5); });
it('the example in the guide for writers can be played', async () => {
  const act = readAct(JSON.parse(readFileSync(join(app, 'docs/ACTING.md'), 'utf8').match(/```json\n([\s\S]*?)```/)![1]!)), { plan, site, places } = await stage(act.place);
  expect(block(act, act.scenes[0]!, { plan, space: site.space, places }).cues.length).toBeGreaterThan(2);
});
it('the camera leaves a place from which somebody hides who speaks, also for the other side of the two', async () => {
  const { site } = await stage('startup-loft'), at = (x: number, y: number, z: number, yaw: number): Seen => ({ eye: [x, y, z], yaw, floor: 0 }), mina = at(-2.2, 1.33, -1.89, 3.33), joel = at(-2.62, 1.4, -1.96, 2.98), priya = at(-2.79, 1.24, -3.5, 0.03);
  const ask = { kind: 'thing' as const, who: [mina, joel], thing: null, all: [mina, joel, priya], free: { x: 0, y: 0.26, w: 1, h: 0.74 } }, look = lookAt(site, ask, { tan: 0.42, aspect: 1.78 }, { eye: [-4.52, 1.29, -2.51], target: [-2.4, 1.2, -1.9], side: 1, score: 0 })!, other = lookAt(site, ask, { tan: 0.42, aspect: 1.78 }, { eye: [-4.52, 1.29, -2.51], target: [-2.4, 1.2, -1.9], side: -1, score: 0 })!;
  for (const { eye, score } of [look, other]) { expect(score).toBeGreaterThan(0); expect(Math.hypot(eye[0] + 4.52, eye[2] + 2.51)).toBeGreaterThan(1); }
}, 60_000);
it('nobody walks right past the lens, also on a way round a table', async () => {
  const { site } = await stage('startup-loft'), at = (x: number, y: number, z: number, yaw: number): Seen => ({ eye: [x, y, z], yaw, floor: 0 }), mina = at(-2.2, 1.3, -1.9, 3.33), joel = at(-2.8, 1.35, -1.93, 2.98), priya = at(-2.79, 1.24, -3.5, 0.03);
  const picture = (way?: Vec3[]): Vec3 => { const last = { ...priya, ...(way && { way }) }; return lookAt(site, { kind: 'wide', who: [mina, joel, last], thing: null, all: [mina, joel, last], free: { x: 0, y: 0.26, w: 1, h: 0.74 } }, { tan: 0.42, aspect: 1.78 })!.eye; };
  const stands = picture(), way: Vec3[] = [[-1.4, 0, -2.7], [stands[0], 0, stands[2]], [-2.79, 0, -3.9]], other = picture(way);
  for (const [i, to] of way.slice(1).entries()) for (let t = 0; t <= 1; t += 0.05) expect(Math.hypot(way[i]![0] + (to[0] - way[i]![0]) * t - other[0], way[i]![2] + (to[2] - way[i]![2]) * t - other[2])).toBeGreaterThan(0.6);
}, 60_000);
it('people walk round a visitor in one clean way, and turn back where there is none', async () => {
  const { site } = await stage('sunnyhome'), walk = (stands: readonly Vec3[]): { walker: Walker; seconds: number; weaves: number } => {
    const walker = new Walker(site.space, [3.945, 0, 3.05]), others = stands.map((at) => ({ at, visitor: true }));
    expect(walker.go([-4.95, 0, -2.4], 0)).toBe(true);
    let seconds = 0, weaves = 0, side = 0;
    for (; seconds < 40 && walker.state === 'going'; seconds += 1 / 30) {
      const { yaw } = walker; walker.update(1 / 30, others);
      for (const { at } of others) expect(flat(walker.at, at)).toBeGreaterThan(1);
      const turn = walker.yaw - yaw, to = Math.abs(turn) > 0.004 && Math.abs(turn) < 1 ? Math.sign(turn) : side;
      if (walker.at[0] < 0 && walker.at[0] > -4.5) { if (side && to !== side) weaves++; side = to; }
    }
    return { walker, seconds, weaves };
  };
  const round = walk([[1.2, 0, -0.4]]), none = walk([-4, -3, -2, -1, 0, 1, 2, 3, 4].map((z) => [1.2, 0, z]));
  expect(round.walker.state).toBe('there'); expect(round.seconds).toBeLessThan(25); expect(round.weaves).toBeLessThan(3);
  expect(none.walker.state).toBe('blocked'); expect(none.seconds).toBeLessThan(15);
}, 60_000);

it('somebody in a headset stands beside all ways and seats of a scene, and stays where that is so already', async () => {
  for (const id of ['flowerycottage', 'sunnyhome', 'startup-loft']) {
    const { plan, site: { space }, places } = await stage(id), act = actOf(id);
    for (const scene of act.scenes) {
      const own = { plan, space, places }, blocked = block(act, scene, own), seat = audience(blocked, own, null)!, name = `${id}/${scene.id}`;
      expect(seat, name).not.toBeNull();
      expect(space.canStand(seat.at[0], seat.at[2], seat.at[1]), name).toBe(true);
      for (const cue of [...blocked.cues, ...blocked.endings.flatMap((e) => e.cues)]) for (const { moves } of cue) for (const m of moves) if (m.mark) expect(flat(m.mark.at, seat.at), `${name}: ${m.who}`).toBeGreaterThan(0.84);
      expect(audience(blocked, own, seat.at)!.at, name).toEqual(seat.at);
      expect(block(act, scene, { ...own, keep: seat.at }).notes, name).toEqual([]);
    }
  }
}, 60_000);
it('people pass somebody on a seat more closely than somebody who stands', async () => {
  const { site: { space } } = await stage('sunnyhome'), from: Vec3 = [3.945, 0, 3.05], to: Vec3 = [-4.95, 0, -2.4], path = space.path(from, to)!;
  const walk = (sits: boolean, at: Vec3): { least: number; there: boolean } => { const walker = new Walker(space, from); walker.go(to, 0); let least = 9; for (let t = 0; t < 40 && walker.state === 'going'; t += 1 / 30) { walker.update(1 / 30, [{ at, visitor: false, sits }]); least = Math.min(least, flat(walker.at, at)); } return { least, there: walker.state === 'there' }; };
  const beside = path.slice(1).map(([x, y, z], i): Vec3 => { const o = path[i]!, l = Math.hypot(x - o[0], z - o[2]) || 1; return [(x + o[0]) / 2 + (z - o[2]) / l * 0.45, y, (z + o[2]) / 2 - (x - o[0]) / l * 0.45]; }), seats = beside.map((at) => walk(true, at)), feet = beside.map((at) => walk(false, at));
  expect(seats.filter((s) => s.there).length).toBeGreaterThan(0);
  expect(seats.filter((s) => s.there).length).toBeGreaterThanOrEqual(feet.filter((s) => s.there).length);
  for (const [i, s] of seats.entries()) if (s.there) { expect(s.least).toBeGreaterThan(0.22); if (feet[i]!.there) expect(s.least).toBeLessThanOrEqual(feet[i]!.least + 0.02); }
}, 60_000);
it('the camera knows when the one who speaks is not to be seen', async () => {
  const { site, plan } = await stage('startup-loft'), at = (x: number, z: number): Seen => ({ eye: [x, 1.5, z], yaw: 0, floor: 0 }), who = at(-2.2, -1.9), look = lookAt(site, { kind: 'over', who: [who], thing: null, all: [who], free: { x: 0, y: 0.26, w: 1, h: 0.74 } }, { tan: 0.42, aspect: 1.78 })!, lens = { tan: 0.42, aspect: 1.78 }, free = { x: 0, y: 0.26, w: 1, h: 0.74 };
  const between = at((look.eye[0] + who.eye[0]) / 2, (look.eye[2] + who.eye[2]) / 2), middle = (by: number): Vec3 => look.eye.map((v, k) => (v + who.eye[k]!) / 2 + by) as unknown as Vec3, box: Aabb = { min: middle(-0.1), max: middle(0.1) };
  expect(shows(site, look, who, { all: [], free }, lens)).toBe(true);
  expect(shows(site, look, who, { all: [between], free }, lens)).toBe(false);
  expect(shows(site, look, who, { all: [], free, about: [box] }, lens)).toBe(false);
  expect(shows(site, look, at(look.eye[0] * 2 - who.eye[0], look.eye[2] * 2 - who.eye[2]), { all: [], free }, lens)).toBe(false);
  expect(standing(plan).length).toBeGreaterThan(0);
}, 60_000);
it('an answer takes the last line away, and the ending is another one', async () => {
  const { plan, site, places } = await stage('sunnyhome'), act = actOf('sunnyhome'), blocked = block(act, act.scenes[0]!, { plan, space: site.space, places }), play = new Play(blocked, { people: NOBODY, spark: () => null, still: () => true, changed: () => undefined });
  play.skip(); expect(play.phase).toBe('asks'); expect(play.line).not.toBeNull();
  play.answer(1); expect(play.line).toBeNull();
  play.skip(); expect(play.phase).toBe('over'); expect(play.outcome).toBe(act.scenes[0]!.steps.at(-1)!.answers![1]!.outcome ?? act.scenes[0]!.outcome);
}, 60_000);
