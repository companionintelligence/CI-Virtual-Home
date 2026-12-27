import { describe, expect, it } from 'vitest';
import { Site } from '../src/navigation/Site';
import lakecabin from '../public/homes/lakecabin.json';
import { planPlace } from '../src/scene/planPlace';

describe('the air in a bay window', () => {
  it('belongs to the room behind it, for a camera too', () => {
    const planned = planPlace({ kind: 'house', source: lakecabin as never, options: {} });
    if (!planned.ok) throw new Error(planned.message);
    const { plan } = planned, site = new Site(plan, () => 0), [nook] = plan.nooks!, { outline, bottom } = nook!, n = outline.length, [x, z] = [0, 1].map((k) => outline.reduce((sum, p) => sum + p[k]!, 0) / n) as [number, number];
    expect(plan.nooks).toHaveLength(1);
    expect(site.air.indoors([x, bottom + 1.3, z])).toBe(true);
    // Not on its roof, nor in the garden before it.
    expect(site.air.indoors([x, nook!.top + 0.5, z])).toBe(false);
    expect(site.air.indoors([x, bottom + 1.3, z + 3])).toBe(false);
  }, 60000);
});
