import { describe, expect, it } from 'vitest';
import { homes } from '../data/homes.ts';
import { offices } from '../data/directory.ts';
import { MONTHS, appOf, broken, calendarOf, calledOf, cast, crossings, crossingsOf, daysOf, everyLife, faultsOf, fits, lacking, lifeAt, lives, minutes, personIn, printOf, shownLives, whenOf } from '../data/lives.ts';
import type { Life } from '../data/lives.ts';

const all = [...lives.values()], one = all[0];
describe('the lives', () => {
  it('reads every life that is written', () => {
    expect([...broken]).toEqual([]);
    expect(all.length).toBeGreaterThanOrEqual(16);
  });
  it('knows every home and office of the site', () => {
    const places = new Set([...cast.values()].map(c => c.place));
    for (const { id } of [...homes, ...offices]) expect(places, id).toContain(id);
    for (const h of homes) expect(cast.get(h.family.slug)?.place).toBe(h.id);
  });
  it('shows a life only where every scene has its place in the home, or when it is told to show all', () => {
    for (const l of all) {
      expect(fits(l), l.slug).toBe(lacking(l)?.length === 0);
      expect(!!lifeAt(l.place), l.slug).toBe(everyLife || fits(l));
    }
    expect(shownLives.every(l => everyLife || fits(l))).toBe(true);
  });
  it('says what is wrong with half a file instead of breaking', () => {
    expect(faultsOf({} as Life)).not.toEqual([]);
    expect(faultsOf({ ...one, scenes: [{ ...one.scenes[0], at: 'nowhere' }] })).toEqual([`scenes.${one.scenes[0].id}: nowhere is unknown`]);
  });
  it('knows when a scene happens', () => {
    expect(minutes('07:20')).toBe(440);
    expect(whenOf('07:20 on the first Monday in January')).toEqual({ minutes: 440, month: 'January' });
    expect(whenOf('06:15 on the morning of 12 March')).toEqual({ minutes: 375, month: 'March' });
    expect(whenOf('10:30 on the Saturday after the gale').month).toBe('March');
    const dated = all.flatMap(l => l.scenes).filter(s => whenOf(s.when).month);
    expect(dated.length / all.flatMap(l => l.scenes).length).toBeGreaterThan(0.95);
  });
  it('has one calendar for the county, with every beat and every crossing in it once', () => {
    const { months, timeless } = calendarOf(all);
    expect(months.map(m => m.month)).toEqual([...MONTHS]);
    expect(months.flatMap(m => m.events).filter(e => e.kind === 'thread').length).toBe(all.reduce((n, l) => n + l.thread.beats.length, 0));
    const here = new Set(all.map(l => l.slug));
    expect(months.flatMap(m => m.crossings).length + timeless.length).toBe(crossings.filter(c => c.who.some(w => here.has(w))).length);
    expect(crossingsOf('haddad').map(c => c.with.join())).toContain('petrov');
  });
  it('names people, homes and software the way a page may', () => {
    expect(calledOf('haddad')).toBe('The Haddads');
    expect(calledOf('voss')).toBe('The Vosses');
    expect(calledOf('reelwick')).toBe('Reelwick');
    expect(appOf({ app: 'jellyfin', service: 'netflix' })).toEqual({ id: 'jellyfin', name: 'Jellyfin', against: 'Netflix' });
    // On hold in content/story/lander.json: the app is named, the comparison is not made.
    expect(appOf({ app: 'jellyfin', service: 'plex' })).toEqual({ id: 'jellyfin', name: 'Jellyfin' });
  });
  it('puts the fine print beside the scenes that need it', () => {
    for (const l of all) for (const s of l.scenes) {
      const print = printOf(l, s), runtimes = s.agent ? [personIn(l, s.agent)?.companion?.runtime] : [];
      expect(print.includes('hermes')).toBe(s.app === 'ci-hermes' || runtimes.includes('Hermes'));
      expect(print.includes('openclaw')).toBe(s.app === 'ci-openclaw' || runtimes.includes('OpenClaw'));
      expect(print.includes('drawn')).toBe(!!s.xr);
    }
  });
  it('has nobody under sixteen with a companion, and two days for everybody', () => {
    for (const l of all) { for (const p of l.people) if (p.age < 16) expect(p.companion, `${l.slug} ${p.id}`).toBeNull(); expect(daysOf(l).length).toBe(2); }
  });
});
