import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Site } from '../src/navigation/Site';
import type { Body } from '../src/people/Body';
import { Figure } from '../src/people/Figure';
import { openGlb } from '../src/people/glb';
import { Motions } from '../src/people/Motion';
import { People } from '../src/people/People';
import { doorstep, placesOf } from '../src/people/places';
import { PARENT, times, type Quat } from '../src/people/rig';
import { bodyFor } from '../src/people/Sculptor';
import { Footing, Walker } from '../src/people/Walker';
import type { Vec3 } from '../src/scene/geometry/MeshBuilder';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';

const folder = join(import.meta.dirname, '../public/people'), BODY = 'rb-f01.glb', MOTIONS = 'rb-motions-f.glb', STEP = 1 / 60;
const plan = planHouse(JSON.parse(readFileSync(join(import.meta.dirname, '../public/homes/cocoon.json'), 'utf8')) as HouseSpec, { texelsPerMetre: 2 }), { space } = new Site(plan, () => 0), from = doorstep(plan, space)!, places = placesOf(plan, space, from);

describe('whom a companion looks like', () => {
  const bodies = ['a', 'b', 'c'];
  it('is the body it names', () => { expect(bodyFor({ id: 'x', body: 'b' }, bodies, new Set(['b']))).toBe('b'); });
  it('is otherwise always the same one, which nobody else has', () => {
    const being = { id: 'juniper', body: '' }, one = bodyFor(being, bodies, new Set())!;
    expect(bodyFor(being, bodies, new Set())).toBe(one);
    expect(bodyFor(being, bodies, new Set([one]))).not.toBe(one);
    expect(bodyFor(being, bodies, new Set(bodies))).toBeNull();
  });
});

it('does without figures where there are none', async () => {
  const real = globalThis.fetch;
  globalThis.fetch = () => Promise.resolve(new Response('', { status: 404 }));
  try { expect(await People.create({ folder: '/people/', most: 1, light: false, visitor: () => null } as unknown as Parameters<typeof People.create>[0])).toBeNull(); } finally { globalThis.fetch = real; }
});

// They are not part of the repository: scripts/build-people.mjs writes them.
describe.skipIf(!existsSync(join(folder, BODY)))('a figure', () => {
  const buffer = (file: string): ArrayBuffer => { const b = readFileSync(join(folder, file)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer; };
  const figure = async (at: Vec3): Promise<Figure> => {
    const { json } = await openGlb(buffer(BODY)), nodes = (json.nodes as { translation: Vec3; rotation: Quat }[]).slice(0, PARENT.length), offsets = new Float32Array(nodes.length * 3), rest: Quat[] = [];
    nodes.forEach((n, i) => { offsets.set(n.translation, i * 3); rest.push(i === 0 ? n.rotation : times(rest[PARENT[i]!]!, n.rotation)); });
    const nothing = (): void => { /* nothing is drawn */ };
    return new Figure({ offsets, rest, measures: json.extras, wear: nothing, shape: nothing, face: nothing } as unknown as Body, await Motions.read(buffer(MOTIONS)), new Walker(space, at, 0, []), new Footing(space, plan.colliders), 1, 0.3);
  };
  /** Metres that a foot on the ground slid in the worst frame, and how low and high the hips came over the floor. */
  const walk = (f: Figure, to: Vec3): { slid: number; low: number; high: number; seconds: number } => {
    const { gait, walker, rig } = f, seen = { slid: 0, low: 9, high: 0, seconds: 0 };
    expect(walker.go(to)).toBe(true);
    let before = gait.feet.map(({ at, swing }) => ({ at: [...at], swing }));
    while ((walker.moving || !gait.still) && seen.seconds < 90) {
      walker.update(STEP, []); f.update(STEP); seen.seconds += STEP;
      gait.feet.forEach(({ at, swing }, i) => { const last = before[i]!; if (swing === null && last.swing === null) seen.slid = Math.max(seen.slid, Math.hypot(at[0] - last.at[0]!, at[2] - last.at[2]!)); });
      before = gait.feet.map(({ at, swing }) => ({ at: [...at], swing }));
      const hip = rig.at[1]! - walker.at[1]; seen.low = Math.min(seen.low, hip); seen.high = Math.max(seen.high, hip);
    }
    return seen;
  };
  const open = places.filter((p) => p.use === 'open'), down = open.find((p) => p.at[1] < 1)!, up = open.find((p) => p.at[1] > 2)!;

  it('walks upright and keeps its feet where they stand, up the stairs and down again', async () => {
    const f = await figure(down.approach), stood = f.rig.at[1]! - f.walker.at[1];
    for (const to of [open.filter((p) => p.at[1] < 1).at(-1)!, up, down]) {
      const { slid, low, high, seconds } = walk(f, to.approach);
      expect(seconds).toBeLessThan(90); expect(slid).toBeLessThan(0.002);
      expect(low).toBeGreaterThan(stood * 0.72); expect(high).toBeLessThan(stood * 1.3);
      expect(Math.hypot(f.walker.at[0] - to.approach[0], f.walker.at[2] - to.approach[2])).toBeLessThan(0.12);
    }
  });

  it('never turns a bone into nothing', async () => {
    const f = await figure(down.approach);
    f.walker.go(up.approach);
    for (let i = 0; i < 1200; i++) { f.walker.update(STEP, []); f.update(STEP); if (i % 20 === 0) expect(f.rig.at.every(Number.isFinite)).toBe(true); }
  });
});
