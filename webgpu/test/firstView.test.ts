import { describe, expect, it } from 'vitest';
import lakecabin from '../public/homes/lakecabin.json';
import onestory from '../public/homes/onestory.json';
import { Site } from '../src/navigation/Site';
import { firstView } from '../src/scene/firstView';
import { planPlace } from '../src/scene/planPlace';

const planOf = (source: unknown) => { const planned = planPlace({ kind: 'house', source: source as never, options: {} }); if (!planned.ok) throw new Error(planned.message); return planned.plan; };

describe('the first view of a home', () => {
  it('is from its best side where a design names one, while visitors still come from the street', () => {
    const plan = planOf(lakecabin), { eye } = firstView(plan), south = Math.max(...plan.rooms.filter((r) => r.indoor).map((r) => r.box.max[2]));
    // Lake Cabin has the street in the north and the lake in the south.
    expect(eye[2]).toBeGreaterThan(south);
    expect(plan.viewpoint.eye[2]).toBeLessThan(0);
    expect(new Site(plan, () => 0).arrival(plan.viewpoint.eye).z).toBeLessThan(south - 4);
  }, 60000);
  it('is from the street otherwise', () => { const plan = planOf(onestory); expect(plan.shown).toBeUndefined(); expect(firstView(plan)).toBe(plan.viewpoint); }, 60000);
});
