import { Group, Vector3 } from 'three/webgpu';
import { expect, it, vi } from 'vitest';
import { residents, type ActorPose, type Resident } from '@opencompanion/harbour';
import type { HomeSession } from '../src/app/HomeSession';
import { Site } from '../src/navigation/Site';
import { createGround } from '../src/scene/terrain';
import { waterfront } from '../src/harbour/waterfront';
import { Residents } from '../src/harbour/Residents';
import { laneHost } from '../src/harbour/marketLane';
import { stops } from '../src/harbour/layout';

const { pose } = vi.hoisted(() => ({ pose: vi.fn() }));

// Exercise the real navigation mesh and catch the pose inputs without loading the models.
vi.mock('@opencompanion/harbour', async (original) => ({
  ...await original<typeof import('@opencompanion/harbour')>(),
  createHarbourCast() {
    const actor = new Group();
    return { load: async () => actor, root: () => actor, pose, bench: () => ({ root: new Group() }), dispose: () => {} };
  },
}));

it.each(['village', 'city'] as const)('stages six conversations and releases both marks in the %s', async district => {
  const plan = waterfront(district, 2), site = new Site(plan, createGround(plan.ground));
  site.ways.prepare();
  const viewer = new Vector3(), nav = { viewer, site, onPick: () => () => {} };
  const cast = new Residents({ nav, hour: 16.9 } as unknown as HomeSession, new Group(), vi.fn(), vi.fn(), vi.fn());
  await Promise.resolve();
  const position = (id: Resident) => new Vector3(...cast.people.get(id)!.feet);
  const last = (id: Resident) => pose.mock.calls.findLast(([who]) => who === id)![1] as ActorPose;
  const partners = { rose: 'nell', nell: 'hugo', hugo: 'nadia', nadia: 'liv', liv: 'felix', felix: 'rose' } as const;
  const marks = {
    rose: stops.studio, liv: stops.yard, nell: laneHost('bakery'), hugo: laneHost('garden'),
    nadia: laneHost('charts'), felix: laneHost('shed'),
  };
  for (const id of residents) {
    const guest = partners[id], [x, y, z] = marks[id];
    const atCounter = id !== 'rose' && id !== 'liv';
    viewer.set(x, y + 1.6, z + (atCounter && z > 0 ? -3.5 : 3.5));
    cast.guideTo(id, atCounter ? marks[id] : [x - 0.83, y, z + 0.96]);
    cast.partner(guest);
    for (let t = 0; t < 40; t++) cast.update(0.1);
    cast.speak(guest, 'I’ve been waiting to show you this.', 0.2);
    cast.update(0.1);
    expect(position(id).distanceTo(position(guest)), id).toBeGreaterThan(0.75);
    expect(position(id).distanceTo(position(guest)), guest).toBeLessThan(1.95);
    expect(last(id).attention?.x, id).toBeCloseTo(position(guest).x);
    expect(last(guest).speaking, guest).toBe(true);
    expect(last(id).speaking, id).toBe(false);
    cast.update(0.15);
    expect(last(guest).speaking).toBe(false);
    cast.speak(id, 'One more second.', 3);
    cast.update(0.1);
    expect(last(id).speaking).toBe(true);
    cast.stopSpeaking();
    cast.update(0.1);
    expect(last(id).speaking).toBe(false);
    for (const other of residents) if (other !== guest && other !== id) {
      expect(position(other).distanceTo(position(guest)), id + ' / ' + other).toBeGreaterThan(0.58);
      expect(position(other).distanceTo(position(id)), id + ' / ' + other).toBeGreaterThan(0.58);
    }
    cast.partner();
    cast.update(0.1);
    expect(last(id).attention?.x).toBeCloseTo(viewer.x);
    cast.guideTo();
  }
  cast.dispose();
}, 30000);
