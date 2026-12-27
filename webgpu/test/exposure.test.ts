import { describe, expect, it } from 'vitest';
import { ExposureController } from '../src/core/ExposureController';
import { ev100FromLux, exposureFromEV100, lux } from '../src/core/photometry';
import { spacesOf } from '../src/scene/HomeGenerator';
import type { PlanOpening, PlanRoom } from '../src/scene/plan';

const NOON = { outdoorLux: 80_800, indoorLux: 400 }, BRIGHTER = 1.2, color = [1, 1, 1] as const;
const inRoom = (light: number, scene = NOON, indoorness = 1, stops = BRIGHTER): ExposureController => {
  const c = new ExposureController(scene);
  c.setCompensation(stops); c.setIndoorness(indoorness); c.setRoom({ lux: light, color }); c.settle();
  return c;
};
/** What a white of 0.8 under so much light is before the tone curve, which shows 1 as 201 of 255, 2 as 224, 4 as 240, 5.6 as 245 and 11 as 254. */
const white = (c: ExposureController, light: number): number => lux(light) * 0.8 / Math.PI * c.exposure;

describe('sunlight in a room', () => {
  it('leaves structure in white things, however dark the room', () => {
    for (const light of [30, 120, 500, 2000, 5000]) {
      const c = inRoom(light), shown = white(c, NOON.outdoorLux) * c.film;
      expect(shown, `${light} lux`).toBeGreaterThan(2.4);
      expect(shown, `${light} lux`).toBeLessThan(5.7);
    }
  });
  it('outshines what lies in the shade beside it', () => {
    for (const light of [30, 500, 5000]) { const c = inRoom(light); expect(white(c, NOON.outdoorLux) * c.film).toBeGreaterThan(white(c, light) * 4); }
  });
  it('is shown as it is in the open, and at an hour no brighter than the room', () => {
    const open = new ExposureController(NOON); open.setCompensation(BRIGHTER); open.settle();
    expect(open.film).toBeCloseTo(1, 9);
    expect(inRoom(300, { outdoorLux: 40, indoorLux: 120 }, 1, -1.2).film).toBe(1);
  });
  it('is held back the more, the darker the room, without a step', () => {
    const films = Array.from({ length: 60 }, (_, i) => inRoom(20 * 1.15 ** i).film);
    films.slice(1).forEach((film, i) => { expect(film).toBeGreaterThanOrEqual(films[i]!); expect(film / films[i]!).toBeLessThan(1.2); });
  });
});

describe('the white of what lies behind the glass', () => {
  /** Light of lamps and of a dim north room, as the meter of a room reads it. */
  const LAMPS = [1, 0.52, 0.17] as const, NORTH = [0.8, 1, 1.25] as const;
  const room = (tint: readonly [number, number, number], scene = NOON, light = 300, indoorness = 1): ExposureController => { const c = new ExposureController(scene); c.setIndoorness(indoorness); c.setRoom({ lux: light, color: tint }); c.settle(); return c; };
  const warmth = ([r, , b]: readonly number[]): number => r! / b!;
  it('is that of the room for whoever stands in the open', () => { room(LAMPS, NOON, 300, 0).filmWhite.forEach((v) => expect(v).toBeCloseTo(1, 9)); });
  it('takes most of the blue out of a garden seen from a room of lamps, and less at dusk', () => {
    const day = room(LAMPS), dusk = room(LAMPS, { outdoorLux: 60, indoorLux: 120 }, 150);
    expect(warmth(day.filmWhite)).toBeGreaterThan(1.3);
    expect(warmth(dusk.filmWhite)).toBeGreaterThan(1.1); expect(warmth(dusk.filmWhite)).toBeLessThan(warmth(day.filmWhite));
    // Never past what it is to someone who stands in the garden.
    const open = new ExposureController(NOON); open.settle();
    expect(warmth(day.balance) * warmth(day.filmWhite)).toBeLessThan(warmth(open.balance) * 1.001);
  });
  it('comes with a camera that takes daylight for white, and leaves lamps some of their gold', () => {
    const shown = (tint: readonly [number, number, number]): number => { const c = room(tint); return warmth(tint) * warmth(c.balance); };
    expect(shown(NORTH)).toBeGreaterThan(0.85); expect(shown(NORTH)).toBeLessThan(1.15);
    expect(shown(LAMPS)).toBeGreaterThan(1.3); expect(shown(LAMPS)).toBeLessThan(3);
  });
});

describe('the camera in a room', () => {
  it('is set for the light measured there, up to its walls and in a doorway', () => {
    for (const light of [60, 500, 3000]) for (const indoorness of [1, 0.6, 0.5]) expect(inRoom(light, NOON, indoorness).ev100).toBeCloseTo(ev100FromLux(light), 6);
  });
  it('passes from the open to the room evenly', () => {
    const evs = Array.from({ length: 21 }, (_, i) => inRoom(300, NOON, i / 40).ev100);
    evs.slice(1).forEach((ev, i) => { expect(ev).toBeLessThanOrEqual(evs[i]!); expect(evs[i]! - ev).toBeLessThan(0.6); });
    expect(evs[0]).toBeCloseTo(ev100FromLux(NOON.outdoorLux) - BRIGHTER, 6);
  });
  it('shows gray walls alike in a dim room and in a bright one', () => {
    const [dim, bright] = [80, 4000].map((light) => lux(light) * 0.5 / Math.PI * exposureFromEV100(inRoom(light).ev100));
    expect(dim).toBeCloseTo(bright!, 6);
  });
  it('sees a room from outside as from within, and follows the photographer', () => {
    const c = inRoom(700);
    expect(c.settingsFor({ lux: 700, color }).ev).toBeCloseTo(c.ev100, 6);
    c.trim = 1; c.settle();
    expect(c.ev100).toBeCloseTo(ev100FromLux(700) - 1, 6);
    expect(c.settingsFor({ lux: 700, color }).ev).toBeCloseTo(c.ev100, 6);
  });
});

describe('the room next door', () => {
  const rooms = Array.from({ length: 60 }, (_, i) => 20 * 1.15 ** i);
  it('keeps structure in its white walls, seen from a dark room', () => {
    for (const [here, there] of [[60, 1500], [100, 3000], [300, 6000]] as const) {
      const c = inRoom(here), shown = white(c, there) * c.heldBack(there);
      expect(white(c, there), 'as it is').toBeGreaterThan(8);
      expect(shown).toBeGreaterThan(0.8);
      expect(shown).toBeLessThan(1.6);
    }
  });
  it('is shown as it is while it is darker, or a little brighter', () => {
    const c = inRoom(300);
    for (const there of [5, 100, 300, 420]) expect(c.heldBack(there)).toBe(1);
  });
  it('looks the brighter, the brighter it is, without a step', () => {
    const c = inRoom(100), shown = rooms.map((there) => white(c, there) * c.heldBack(there));
    shown.slice(1).forEach((level, i) => { expect(level).toBeGreaterThan(shown[i]!); expect(level / shown[i]!).toBeLessThan(1.16); });
  });
  it('is no longer held back once the camera is set for it, and never flares up on the way', () => {
    const c = inRoom(100), held = [c.heldBack(3000)], shown = [white(c, 3000) * held[0]!];
    c.setRoom({ lux: 3000, color });
    for (let i = 0; i < 180; i++) { c.update(1 / 60); held.push(c.heldBack(3000)); shown.push(white(c, 3000) * held.at(-1)!); }
    held.slice(1).forEach((share, i) => { expect(share).toBeGreaterThanOrEqual(held[i]!); expect(shown[i + 1]!).toBeLessThanOrEqual(shown[i]!); });
    expect(held.at(-1)).toBe(1);
  });
  it('shines as it does for a viewer in the open, at night too', () => {
    const c = inRoom(300, { outdoorLux: 2, indoorLux: 120 }, 0, 0);
    expect(c.ev100).toBeLessThan(ev100FromLux(300) - 3);
    expect(c.heldBack(300)).toBe(1);
  });
});

describe('spaces of a home', () => {
  const room = (id: string, indoor = true): PlanRoom => ({ id, indoor }) as PlanRoom, gap = (a: string, b: string, width: number): PlanOpening => ({ rooms: [a, b], halfWidth: width / 2 }) as unknown as PlanOpening;
  const rooms = [room('living'), room('kitchen'), room('dining'), room('den'), room('hall'), room('terrace', false)];
  it('are the rooms that flow into each other, near and far', () => {
    expect(spacesOf({ rooms, openings: [gap('kitchen', 'living', 4), gap('dining', 'kitchen', 2.5), gap('den', 'living', 1.3), gap('hall', 'den', 0.9)] })).toEqual([2, 2, 2, 3, 4, 5]);
  });
  it('end at a doorway and at the garden', () => {
    expect(spacesOf({ rooms, openings: [gap('living', 'terrace', 5), gap('hall', 'terrace', 3), gap('living', 'hall', 1.6)] })).toEqual([0, 1, 2, 3, 4, 5]);
  });
});
