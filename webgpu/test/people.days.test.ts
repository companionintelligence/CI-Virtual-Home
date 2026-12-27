import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Site } from '../src/navigation/Site';
import { RADIUS } from '../src/navigation/visitor';
import { dayIn, slotAt, usualDay } from '../src/people/Day';
import { doorstep, placesOf } from '../src/people/places';
import { CLOSED, hover, spotsOf, useOf } from '../src/people/Spots';
import { APPS, roomsFor } from '../src/player/demos/xr/apps';
import { nameOf } from '../src/player/demos/xr/things';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { OFFICES, planOffice } from '../src/scene/office';
import { createGround } from '../src/scene/terrain';

const folder = join(import.meta.dirname, '../public/homes'), homes = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => f.replace('.json', ''));
const places = [...homes.map((id) => ['home', id] as const), ...OFFICES.map((o) => ['office', o.id] as const)];

describe.each(places)('%s %s', (kind, id) => {
  const plan = kind === 'home' ? planHouse(JSON.parse(readFileSync(join(folder, `${id}.json`), 'utf8')) as HouseSpec) : planOffice(id);
  const site = new Site(plan, createGround(plan.ground)), from = doorstep(plan, site.space)!, spots = spotsOf(plan, placesOf(plan, site.space, from));

  it('has places for a companion, and all of them can be walked to and stood at', () => {
    expect(spots.length).toBeGreaterThan(6);
    expect(spots.some((s) => s.thing === 'core'), 'by the Core').toBe(true);
    expect(new Set(spots.map((s) => s.id)).size).toBe(spots.length);
    for (const s of spots) {
      const [x, y, z] = s.approach;
      expect(site.space.canStand(x, z, y), `${s.id} is free`).toBe(true);
      expect(site.space.blocked(x, z, y, RADIUS - 0.01), `${s.id} has half a metre`).toBe(false);
      expect(site.space.grid.nearest(s.approach, 0.3, [...from]), `${s.id} can be reached`).not.toBeNull();
      expect(Math.hypot(s.at[0] - x, s.at[2] - z), `${s.id} is beside its thing`).toBeLessThan(2.4);
      const h = hover(s), room = plan.rooms[s.zone]!;
      expect(h[1], `${s.id} hangs in its room`).toBeLessThan(room.box.max[1]);
      if (s.thing !== 'core') expect(CLOSED.has(useOf(room)), `${s.id} is nobody's private room`).toBe(false);
    }
  });

  it('gives a household of three its days, with everybody somewhere at every hour and nobody where another is', () => {
    const missed: string[] = [], days = dayIn(spots, [0, 1, 2].map((i) => ({ hours: usualDay(kind, i, null) })), missed), by = new Map(spots.map((s) => [s.id, s]));
    expect(missed).toEqual([]);
    for (let hour = 0; hour < 24; hour += 0.25) {
      const now = days.map((day) => slotAt(day, hour));
      expect(now.every((s) => s !== null && by.has(s.spot)), `${hour}`).toBe(true);
      const busy = now.map((s) => by.get(s!.spot)!).filter((s) => s.thing !== 'core');
      busy.forEach((a, i) => busy.slice(i + 1).forEach((b) => expect(Math.hypot(a.at[0] - b.at[0], (a.at[1] - b.at[1]) * 3, a.at[2] - b.at[2]), `${hour}: ${a.id} and ${b.id}`).toBeGreaterThan(1.2)));
    }
    for (const day of days) expect(new Set(day.map((s) => s.spot)).size, 'sees more than one place a day').toBeGreaterThan(1);
  });
  it('has a room for each app that can be tried, with things in it that have a name', () => {
    for (const app of APPS.filter((a) => a.load)) {
      const [first] = roomsFor(app, plan, kind), room = plan.rooms.find((r) => r.id === first);
      expect(room, app.id).toBeDefined();
      expect(CLOSED.has(useOf(room!)), room!.name).toBe(false);
      expect(new Set(plan.items.filter((i) => i.zone === first).map(nameOf).filter(Boolean)).size, `${app.id} in ${room!.name}`).toBeGreaterThan(2);
    }
  });
});
