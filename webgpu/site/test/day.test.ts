import { describe, expect, it } from 'vitest';
import { dayIn } from '../components/day.ts';
import { daysOf, lives, minutes } from '../data/lives.ts';
import { schemeOf } from '../data/scheme.ts';
import { clockOf, doers, seats, whereIs } from '../day.ts';

const all = [...lives.values()], ctx = { root: '../', asset: (s: string) => s };
describe('the scheme of the rooms', () => {
  it('draws every room once, without gaps, and the same way each time', () => {
    for (const l of all) {
      const s = schemeOf(l);
      expect(s.rooms.map(r => r.id), l.slug).toEqual(l.home.rooms.map(r => r.id));
      expect(s.rooms.reduce((n, r) => n + r.w * r.h, 0) / (s.w * s.h), l.slug).toBeCloseTo(1, 1);
      expect(Math.min(...s.rooms.map(r => Math.min(r.w, r.h))), l.slug).toBeGreaterThan(7);
      expect(schemeOf(l)).toEqual(s);
    }
  });
  it('brings most rooms beside the rooms they lie beside', () => {
    let met = 0, missed = 0;
    for (const l of all) { const s = schemeOf(l); met += s.doors.length; missed += s.apart.length; }
    expect(met / (met + missed)).toBeGreaterThan(.8);
  });
});
describe('a day in a house', () => {
  it('knows where everybody is, and says so where nothing is told', () => {
    const rows = [{ from: 420, to: 480, who: ['a', 'b'], room: 'kitchen' }, { from: 480, to: 600, who: ['a'], room: 'away' }];
    expect(whereIs(rows, 'a', 480)).toEqual({ stay: rows[1], told: true });
    expect(whereIs(rows, 'b', 500)).toEqual({ stay: rows[0], told: false });
    expect(whereIs(rows, 'a', 100)).toEqual({ stay: rows[0], told: false });
    expect(whereIs(rows, 'c', 480)).toBeUndefined();
    expect(clockOf(440)).toBe('07:20');
    for (let n = 1; n < 9; n++) { const s = seats(n, 1.5); expect(s.length).toBe(n); expect(new Set(s.map(String)).size).toBe(n); expect(s.flat().every(v => v > 0 && v < 100)).toBe(true); }
  });
  it('says who does it when several are there', () => {
    expect(doers(['Hugo', 'Lea'], 'Lays a wall of laths.')).toEqual(['Hugo', ', with Lea']);
    expect(doers(['Hugo', 'Lea', 'Claire'], 'Has his breakfast.')).toEqual(['Hugo', ', with Lea and Claire']);
    expect(doers(['Hugo', 'Lea'], 'Look at the tram.')).toEqual(['Hugo and Lea', '']);
    expect(doers(['Hugo', 'Lea'], 'Discuss the tram.')).toEqual(['Hugo and Lea', '']);
    expect(doers(['Hugo'], 'Lays a wall.')).toEqual(['Hugo', '']);
  });
  it('is a whole table without a script, with everybody drawn once', () => {
    for (const l of all) {
      const page = dayIn(ctx, l).text, rows = daysOf(l).flatMap(([, h]) => h);
      expect(page.match(/<tr data-from/g)?.length, l.slug).toBe(rows.length);
      expect(page.match(/class="disc day-who/g)?.length, l.slug).toBe(l.people.length);
      expect(page).not.toMatch(/undefined|NaN/);
      expect(rows.every(h => minutes(h.from) < minutes(h.to))).toBe(true);
    }
  });
});
