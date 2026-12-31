import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Color, Group, PerspectiveCamera, Vector3, Vector4 } from 'three/webgpu';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Company } from '../src/app/Company';
import type { HomeSession } from '../src/app/HomeSession';
import { NavigationController } from '../src/navigation/NavigationController';
import { doorstep, placesOf } from '../src/people/places';
import { Companions, type Memory } from '../src/people/Companions';
import type { Vec3 } from '../src/scene/geometry/MeshBuilder';
import type { Bearing, Sculptor } from '../src/people/shape';
import type { Words } from '../src/people/words';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { createGround } from '../src/scene/terrain';
import { standIn } from './support/standIn';

const node = (): HTMLElement => Object.assign(new EventTarget(), { style: { setProperty: () => {} }, dataset: {}, classList: { add: () => {}, remove: () => {}, toggle: () => {} }, append: () => {}, remove: () => {}, setAttribute: () => {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 800 }), clientWidth: 1280, clientHeight: 800 }) as unknown as HTMLElement;
let calm = false;
beforeEach(() => {
  vi.stubGlobal('window', Object.assign(new EventTarget(), { matchMedia: (query: string) => ({ get matches() { return calm && query.includes('reduced-motion'); }, addEventListener: () => {}, removeEventListener: () => {} }), setTimeout: (f: () => void) => setTimeout(f, 0), clearTimeout, innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1 }));
  vi.stubGlobal('document', Object.assign(new EventTarget(), { createElement: node, head: node(), body: node(), pointerLockElement: null, visibilityState: 'visible' }));
  vi.stubGlobal('navigator', { getGamepads: () => [] });
});
afterEach(() => { vi.unstubAllGlobals(); calm = false; });

const file = (path: string): string => readFileSync(join(import.meta.dirname, '../public', path), 'utf8');
const plan = planHouse(JSON.parse(file('homes/aurora.json')) as HouseSpec, { texelsPerMetre: 2 }), words = JSON.parse(file('companions/aurora.json')) as Words;

/** A home with its companions and a visitor, as far as they need one. */
function home({ sculptor = null, people = 3, told = () => null, memory = null }: { memory?: Memory | null; sculptor?: Sculptor | null; people?: 1 | 2 | 3; told?: () => { person: string | null; at: Vec3 | null } | null } = {}) {
  const camera = new PerspectiveCamera(50, 1.6, 0.05, 4000), nav = new NavigationController({ camera, element: node(), overlay: node(), veil: { out: () => Promise.resolve(), in: () => Promise.resolve() } } as unknown as ConstructorParameters<typeof NavigationController>[0]);
  const group = new Group(), views = new Set<(v: { mode: string }) => void>(), excluded = new Set();
  nav.setHome({ plan, ground: createGround(plan.ground), group });
  const state = { hour: 14, quiet: 0, view: { mode: 'whole' }, immersive: false };
  const session = {
    nav, camera, place: { plan }, animators: new Set(), living: new Set(), features: { people, ambientOcclusion: null, screenSpace: false }, wake() {}, onView(f: (v: { mode: string }) => void) { views.add(f); return () => views.delete(f); },
    home: { plan, group, probes: { excluded }, materials: { zones: { floater: { place: { value: new Vector3() }, light: { value: new Color() }, shine: { value: new Color() }, reach: { value: 0 }, size: { value: 0 }, rooms: { value: new Vector4() } } } }, opened: null },
    get hour() { return state.hour; }, get quiet() { return state.quiet; }, get view() { return state.view; }, get immersive() { return state.immersive; },
  } as unknown as HomeSession;
  const company = new Companions({ places: placesOf(plan, session.nav.site!.space, doorstep(plan, session.nav.site!.space)!), session, camera, words, sculptor, memory, free: () => ({ x: 0, y: 0 }), told });
  const run = async (seconds: number, until: () => boolean = () => false): Promise<void> => { for (let t = 0; t < seconds && !until(); t += 1 / 30) { nav.update(1 / 30); company.update({ delta: 1 / 30, elapsed: t, xrFrame: null }); await Promise.resolve(); } };
  /** Stands beside a companion, some metres off. */
  const stand = async (id: string, metres: number): Promise<void> => {
    const at = company.whereabouts(id)!, { space } = nav.site!, floor = space.floorBelow(at.x, at.z, at.y)!;
    for (let a = 0; a < 6.28; a += 0.2) { const x = at.x + Math.sin(a) * metres, z = at.z + Math.cos(a) * metres, long = Math.hypot(metres, at.y - floor - 1.6); if (space.canStand(x, z, floor) && (space.raycast([x, floor + 1.6, z], [(at.x - x) / long, (at.y - floor - 1.6) / long, (at.z - z) / long], long)?.distance ?? long) > long - 0.2) { void nav.stand({ feet: [x, floor, z], yaw: a, pitch: 0 }); await run(12, () => Math.hypot(nav.viewer.x - x, nav.viewer.z - z) < 0.05); return; } }
    throw new Error('no place to stand');
  };
  return { company, nav, session, state, group, excluded, views, run, stand, first: company.present[0]!.id };
}

describe('the companions of a home', () => {
  it('greet a visitor once, in one sentence or two, and then leave them in peace', async () => {
    const { company, run, stand, first } = home();
    await run(1);
    await stand(first, 2.2);
    await run(4, () => company.tags().some((t) => t.greeting));
    const [who] = company.tags().filter((t) => t.greeting);
    expect(who!.greeting).toContain(who!.name);
    expect(company.talk, 'nothing opens by itself').toBeNull();
    await run(20);
    const again = company.tags().find((t) => t.id === who!.id)!;
    expect(again.greeting).toBeNull();
    company.dispose();
  });

  it('answer what they are asked, and say that it was written beforehand', async () => {
    const { company, run, stand, first } = home();
    await stand(first, 2.5); await run(0.5);
    expect(company.meet(first)).toBe(true);
    expect(company.talk!.says).toMatch(/I am software/);
    expect(company.talk!.small[0]).toMatch(/Written beforehand/);
    const own = words.companions[0]!;
    for (const [id, answer] of [['do', own.answers.do], ['never', own.answers.never], ['decides', own.answers.decides], ['hears', own.answers.hears]] as const) { company.press(`companion:ask-${id}`); expect(company.talk!.says).toBe(answer.join(' ')); }
    await run(4);
    expect(company.whereabouts(first)!.distanceTo(company['options'].session.nav.viewer), 'comes to talk').toBeLessThan(2);
    company.dispose();
  });

  for (const less of [false, true]) it(`lead to three places and tell one thing at each${less ? ', at once where less motion is asked for' : ''}`, async () => {
    calm = less;
    const { company, run, stand, first } = home();
    await stand(first, 2.5); await run(0.5);
    company.meet(first); await run(1);
    company.press('companion:round');
    const heard: string[] = [];
    for (let i = 0; i < 3; i++) {
      await run(60, () => company.talk?.asks.some((a) => /next|:talk/.test(a.id)) ?? true);
      heard.push(company.talk?.says ?? '');
      if (i < 2) { expect(company.talk!.asks[0]!.id).toBe('companion:next'); company.press('companion:next'); }
    }
    words.companions[0]!.round.stops.forEach((s, i) => expect(heard[i]).toContain(s.line));
    company.press('companion:talk');
    expect(company.talk!.asks.map(a => a.id)).toEqual(['companion:story', 'companion:ask-do', 'companion:ask-hears', 'companion:ask-never', 'companion:ask-decides', 'companion:ask-show']);
    company.dispose();
  }, 60_000);

  it('come to a visitor who stands there already, and do not wait in the air for them', async () => {
    const { company, nav, run, stand, first } = home();
    await stand(first, 2.5); await run(0.5);
    company.meet(first); await run(1);
    company.press('companion:round');
    // Whoever is led goes the short way and is there first: farther from the light than it lets anybody fall behind.
    const { goal } = company['meeting']!, [x, y, z] = goal!.feet;
    void nav.stand({ feet: [x, y, z], yaw: Math.atan2(x - goal!.at[0], z - goal!.at[2]), pitch: 0 });
    await run(20, () => company['meeting']?.phase === 'there');
    expect(company['meeting']?.phase).toBe('there');
    company.dispose();
  });

  it('go when they are sent away, stay by the Core and come when they are called', async () => {
    const { company, run, stand, first } = home();
    await stand(first, 2.5); await run(0.5);
    company.meet(first); company.press('companion:away');
    expect(company.talk).toBeNull();
    await run(20);
    expect(company.tags().every((t) => t.id !== first || t.greeting === null)).toBe(true);
    company.meet(first);
    expect(company.talk!.says).toContain(words.companions[0]!.back);
    company.dispose();
  });

  it('hands the last figure slot to the current guide without dropping a resident', async () => {
    const residents = ['resident-1', 'resident-2'], used = new Set(residents), make = standIn();
    const sculptor: Sculptor = async (being) => {
      if (used.size >= 3) return null;
      const figure = (await make(being))!, dispose = figure.dispose.bind(figure);
      used.add(being.id);
      Object.defineProperty(figure, 'atCapacity', { get: () => used.size === 3 });
      figure.dispose = () => { used.delete(being.id); dispose(); };
      return figure;
    };
    const { company, stand, first, run, excluded } = home({ sculptor });
    const second = company.present[1]!.id, baseline = excluded.size;
    await stand(first, 2.5);
    for (const id of [first, second, first]) {
      company.meet(id); await run(0.5);
      expect(company.talk!.ways.map((action) => action.id)).toContain('companion:shape');
      expect([...used]).toEqual([...residents, id]);
      expect(excluded.size).toBe(baseline + 1);
      company.press('companion:shape'); await run(1);
      if (id === first) company.press('companion:shape');
    }
    company.dispose();
    expect([...used]).toEqual(residents);
    expect(excluded.size).toBe(0);
  });

  it('discards a late figure after a quick switch and keeps both guides when there is space', async () => {
    const make = standIn(), released: string[] = [];
    let finish!: () => void;
    const gate = new Promise<void>((resolve) => { finish = resolve; });
    const sculptor: Sculptor = async (being) => {
      const figure = (await make(being))!, dispose = figure.dispose.bind(figure);
      figure.dispose = () => { released.push(being.id); dispose(); };
      await gate;
      return figure;
    };
    const { company, stand, first, run, excluded } = home({ sculptor });
    const second = company.present[1]!.id, baseline = excluded.size;
    await stand(first, 2.5);
    company.meet(first); await run(0.2);
    company.meet(second); finish(); await run(1);
    expect(released).toEqual([first]);
    expect(company.talk!.ways.some((item) => item.id === 'companion:shape')).toBe(true);
    expect(excluded.size).toBe(baseline + 1);
    company.press('companion:shape'); await run(1);
    company.meet(first); await run(1);
    expect(company.memory.each.get(second)?.shaped).toBe(true);
    expect(excluded.size).toBe(baseline + 2);
    company.dispose();
    expect(released.sort()).toEqual([first, second, first].sort());
    expect(excluded.size).toBe(0);
  });

  it('take a shape when asked, where there are bodies, and are lights again after', async () => {
    const log: Bearing[] = [], { company, run, stand, first } = home({ sculptor: standIn(log) });
    await stand(first, 2.5); await run(0.5);
    company.meet(first); await run(0.5);
    expect(company.talk!.ways.map((w) => w.id)).toContain('companion:shape');
    company.press('companion:shape'); await run(4);
    expect(log.at(-1)!.presence).toBe(1); expect(company.talk!.says).toMatch(/still software/);
    company.press('companion:shape'); await run(4);
    expect(log.at(-1)!.presence).toBe(0);
    company.dispose();
    const plain = home(); await plain.stand(first, 2.5); await plain.run(0.5); plain.company.meet(first);
    expect(plain.company.talk!.ways.map((w) => w.id)).not.toContain('companion:shape');
    plain.company.dispose();
  });

  it('live their day in the shape they were given, and come out of it to talk', async () => {
    const log: Bearing[] = [], { company, run, stand, first } = home({ sculptor: standIn(log) });
    await stand(first, 2.5); await run(0.5);
    company.meet(first); await run(0.5); company.press('companion:shape'); await run(4);
    expect(log.at(-1)!.place ?? null).toBeNull();
    company.part(); await run(2);
    const { by, spot } = company['all'].find((c) => c.being.id === first)!, last = log.at(-1)!;
    expect(last.presence).toBe(1); expect(last.place?.id).toBe(spot!.id); expect(last.doing).toBe(by!.doing); expect(last.look).toBeNull();
    company.meet(first); await run(1);
    expect(log.at(-1)!.place ?? null).toBeNull(); expect(log.at(-1)!.look).not.toBeNull();
    company.press('companion:away'); await run(4);
    expect(log.at(-1)!.presence).toBe(0);
    company.dispose();
  });

  it('go ahead on foot when they have a shape, and are followed, not walked into', async () => {
    const { company, nav, run, stand, first } = home({ sculptor: standIn([], (from, to) => nav.site!.space.path(from, to)) });
    await stand(first, 2.5); await run(0.5);
    company.meet(first); await run(1); company.press('companion:shape'); await run(4);
    const body = company['meeting']!.who, from = [...body.feet];
    company.press('companion:round');
    for (let i = 0; i < 3; i++) {
      let least = Infinity, was = nav.viewer.clone();
      // How it gets by a visitor who stands in its way is the business of the figures; here it is about the visitor's own steps.
      await run(60, () => { const { viewer } = nav; if (body.flight && viewer.distanceTo(was) > 0.005) least = Math.min(least, Math.hypot(viewer.x - body.feet[0], viewer.z - body.feet[2])); was = viewer.clone(); return company.talk?.asks.some((a) => /next|:talk/.test(a.id)) ?? true; });
      expect(company.talk?.says).toContain(words.companions[0]!.round.stops[i]!.line);
      expect(least, 'keeps clear of it').toBeGreaterThan(0.45);
      expect(Math.hypot(body.orb.group.position.x - body.feet[0], body.orb.group.position.z - body.feet[2]), 'its light is worn, not sent ahead').toBeLessThan(0.4);
      if (i === 0) expect(Math.hypot(body.feet[0] - from[0]!, body.feet[2] - from[2]!), 'the body has gone there').toBeGreaterThan(1);
      await run(1.5); company.press('companion:next');
    }
    // Whoever steers goes their own way.
    company.press('companion:talk'); await run(0.4); company.press('companion:round');
    await run(20, () => company.talk!.asks[0]!.id === 'companion:next'); company.press('companion:next'); await run(20, () => company['meeting']!.taken);
    expect(company['meeting']!.phase).toBe('leads');
    nav.led = false; await run(0.1);
    expect(company.talk!.asks.map((a) => a.id)).toContain('companion:along');
    company.dispose();
  }, 60_000);

  it('come up where they lead to when somebody stands in their way for good', async () => {
    let shut = false;
    const { company, nav, run, stand, first } = home({ sculptor: standIn([], (from, to) => (shut ? [] : nav.site!.space.path(from, to))) });
    await stand(first, 2.5); await run(0.5);
    company.meet(first); await run(1); company.press('companion:shape'); await run(4);
    const body = company['meeting']!.who, from = [...body.feet];
    shut = true; company.press('companion:round');
    await run(40, () => company.talk!.asks[0]!.id === 'companion:next');
    expect(company.talk!.says).toContain(words.companions[0]!.round.stops[0]!.line);
    await run(2);
    expect(Math.hypot(body.feet[0] - from[0]!, body.feet[2] - from[2]!)).toBeGreaterThan(1);
    expect(body.presence).toBe(1);
    company.dispose();
  }, 60_000);

  it('come to rest, so that the picture can, and are no more than a device can draw', async () => {
    const { company, session, state, run, stand, first, group } = home({ people: 1 });
    await stand(first, 2.6); await run(8);
    expect(group.children.filter((c) => c.name.startsWith('orb.') && c.visible).length).toBeLessThanOrEqual(1);
    state.quiet = 60; await run(8);
    expect([...session.living].some((lives) => lives())).toBe(false);
    company.dispose();
  });

  it('show in a tour only whom it is told about, by what is told, and go back to their day after it', async () => {
    const own = words.companions[0]!, room = plan.rooms.find((r) => /living/i.test(r.name))!.box, at: Vec3 = [(room.min[0] + room.max[0]) / 2, room.min[1] + 0.8, (room.min[2] + room.max[2]) / 2];
    let told: { person: string | null; at: Vec3 | null } | null = { person: own.person.id, at };
    const { company, run, group, state, first } = home({ told: () => told }), off = (): number => { const p = company.whereabouts(first)!; return Math.hypot(p.x - at[0], p.z - at[2]); };
    await run(3);
    const shown = (): string[] => group.children.filter((c) => c.name.startsWith('orb.') && c.visible).map((c) => c.name);
    expect(shown().every((n) => n === `orb.${own.name}`)).toBe(true);
    expect(off()).toBeLessThan(0.5);
    expect(company.tags()).toEqual([]);
    // A story has an hour of its own, and between two stories nobody is told about.
    state.hour = 21; await run(2); expect(off()).toBeLessThan(0.5);
    told = { person: null, at: null }; await run(2); expect(shown()).toEqual([]);
    told = null; await run(30);
    expect(off()).toBeGreaterThan(0.5);
    company.dispose();
  });

  it('go on with a talk when the home is built again, in the middle of the sentence and in their shape', async () => {
    const sculptor: Sculptor = () => Promise.resolve({ group: new Group(), feet: [0, 0, 0] as Vec3, heart: [0, 1.2, 0.2] as Vec3, facing: 0, height: 1.7, update: () => false, dispose() {} } as never), was = home({ sculptor });
    await was.stand(was.first, 2.5); await was.run(0.5);
    was.company.meet(was.first); was.company.press('companion:shape'); await was.run(2);
    was.company.press('companion:ask-never');
    const { memory } = was.company, says = was.company.talk!.says, { viewer } = was.nav;
    const next = home({ sculptor, memory });
    void next.nav.stand({ feet: [viewer.x, viewer.y - 1.65, viewer.z], yaw: 0, pitch: 0 });
    expect(next.company.talk!.says).toBe(says);
    expect(next.company['all'].find((c) => c.being.id === was.first)!.shaped).toBe(true);
    was.company.dispose(); next.company.dispose();
  });

  it('leave nothing behind', () => {
    const { company, session, group, excluded, views } = home(), before = group.children.filter((c) => c.name.startsWith('orb.')).length;
    expect(before).toBe(words.companions.length);
    company.dispose();
    expect([group.children.filter((c) => c.name.startsWith('orb.')).length, excluded.size, views.size, session.animators.size, session.living.size]).toEqual([0, 0, 0, 0, 0]);
  });
});

describe('making a choice with a guide', () => {
  it('keeps XR guide controls in view and restores the room menu after Close', async () => {
    calm = true;
    const { company, run, stand, first } = home();
    await stand(first, 2.5); await run(0.5);
    const panel: Company = Object.assign(Object.create(Company.prototype), { companions: company, card: { closeAI: () => {} } });
    const base = { title: 'Home', rows: [{ title: 'Rooms', items: [{ id: 'room:hall', label: 'Hall' }] }] };
    const shown = () => panel.extend(base);
    const actions = () => shown().rows.flatMap(row => row.items.map(item => item.id));
    expect(actions()).toContain('room:hall');
    company.meet(first);
    expect(actions()).not.toContain('room:hall');
    panel.press('companion:story');
    const question = shown().caption;
    expect(actions()).toContain('companion:hint');
    panel.press('companion:hint');
    expect(shown().caption).not.toBe(question);
    expect(shown().rows[0].items.some(item => item.label === 'Repeat the question')).toBe(true);
    panel.press('companion:hint');
    expect(shown().caption).toBe(question);
    panel.press('companion:pick-0');
    expect(actions()).toContain('companion:replay');
    panel.press('companion:replay');
    expect(shown().caption).toBe(question);
    expect(shown().dock?.some(item => item.id === 'company:close')).toBe(true);
    panel.press('company:close');
    expect(shown().rows[0]).toEqual(base.rows[0]);
    expect(actions()).not.toContain('companion:hint');
    company.dispose();
  });

  it('frames a requested avatar above a phone panel without tracking or moving the visitor', async () => {
    calm = true;
    const { company, run, stand, first, nav } = home({ sculptor: standIn([]) });
    await stand(first, 2.5);
    company['options'].free = () => ({ x: 0, y: 0.6 });
    company.meet(first);
    await run(1);
    const feet = nav.standing()!.feet;
    company.press('companion:shape');
    await run(0.4);
    expect(nav.standing()!.feet).toEqual(feet);
    expect(nav.view.pitch).toBeLessThan(-0.15);
    company.dispose();
  });

  it('keeps the choice in this visit, allows a replay and leads to the original with its teller', async () => {
    calm = true;
    const { company, run, stand, first } = home();
    await stand(first, 2.5); await run(0.5);
    company.meet(company.present[1].id);
    const greeting = company.talk!.says;
    company.press('companion:pick-1');
    expect(company.talk!.says).toBe(greeting);
    expect(company.talk!.asks[0].id).toBe('companion:story');
    company.press('companion:story');
    expect(company.talk!.says).toContain('photo 90');
    const question = company.talk!.says;
    const choices = company.talk!.asks;
    expect(company.talk!.ways[0].id).toBe('companion:hint');
    company.press('companion:hint');
    expect(company.talk!.says).toContain('reflection');
    expect(company.talk!.asks).toEqual(choices);
    expect(company.talk!.guide).toBeUndefined();
    company.press('companion:hint');
    expect(company.talk!.says).toBe(question);
    company.press('companion:hint');
    company.press('companion:pick-0');
    const crop = company.talk!.says;
    expect(crop).toContain('crop');
    company.press('companion:pick-1');
    expect(company.talk!.says).toBe(crop);
    company.press('companion:replay');
    company.press('companion:pick-1');
    expect(company.talk!.says).toContain('robin');
    company.part();
    company.meet(first);
    company.press('companion:story');
    expect(company.talk!.says).toContain('robin');
    company.press('companion:ending');
    await run(60, () => company.talk?.asks.some(a => a.id === 'companion:talk') ?? false);
    expect(company.talk!.says).toBe(words.companions[0].show[0].line);
    company.press('companion:talk');
    expect(company.talk!.asks[0].id).toBe('companion:story');
    company.dispose();
  });
});
