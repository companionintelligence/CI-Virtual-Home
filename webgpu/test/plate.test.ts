import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { planHouse, type HousePlan } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { lotMesh } from '../src/scene/landscape/lotMesh';
import { plateSides } from '../src/scene/landscape/plate';
import { PLAN_LIMITS, plotOf, type LotPlan } from '../src/scene/plan';
import { LOOSE, LOT } from '../src/scene/portals';

const folder = join(import.meta.dirname, '../public/homes'), ids = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => f.replace('.json', ''));

describe.each(ids)('%s on a table', (id) => {
  const plan: HousePlan = planHouse(JSON.parse(readFileSync(join(folder, `${id}.json`), 'utf8')) as HouseSpec, { texelsPerMetre: 1, quality: 0.5 }), lot = plan.ground as LotPlan;

  it('knows what stands on its lot from what lies around it', () => {
    let own = 0, astray = 0;
    for (const { ranges, positions: p, indices } of plan.batches) for (const { zone, part, start, count } of ranges) if (zone === PLAN_LIMITS.zones && part !== LOOSE) for (let i = start; i < start + count; i += 3) {
      const [a, b, c] = [indices[i]! * 3, indices[i + 1]! * 3, indices[i + 2]! * 3], x = (p[a]! + p[b]! + p[c]!) / 3, z = (p[a + 2]! + p[b + 2]! + p[c + 2]!) / 3, inside = Math.abs(x) < lot.w / 2 + 0.01 && Math.abs(z) < lot.d / 2 + 0.01;
      if (part === LOT) own++; else if (inside) astray++;
    }
    expect(own).toBeGreaterThan(100);
    expect(astray).toBe(0);
  });

  it('lies on a plate that is cut along all four sides', () => {
    const { positions, lot: ground } = lotMesh(lot, 0.35), sides = plateSides(positions, ground, plotOf(lot)), p = sides.getAttribute('position').array, n = sides.getAttribute('normal').array, index = sides.getIndex()!.array, long = [0, 0, 0, 0];
    // Two corners along its foot, then two along the ground, for each piece of a side; the underside comes last.
    for (let i = 0; i + 4 < p.length / 3; i += 4) {
      expect(Math.min(p[i * 3 + 7]!, p[i * 3 + 10]!)).toBeGreaterThan(p[i * 3 + 1]! + 0.6);
      long[n[i * 3 + 2]! > 0.5 ? 0 : n[i * 3]! > 0.5 ? 1 : n[i * 3 + 2]! < -0.5 ? 2 : 3]! += Math.hypot(p[i * 3]! - p[i * 3 + 3]!, p[i * 3 + 2]! - p[i * 3 + 5]!);
    }
    [lot.w, lot.d, lot.w, lot.d].forEach((length, side) => { expect(long[side]).toBeCloseTo(length, 2); });
    // Every triangle faces the way its normal says.
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [index[i]! * 3, index[i + 1]! * 3, index[i + 2]! * 3], [u, v] = [b, c].map((q) => [0, 1, 2].map((k) => p[q + k]! - p[a + k]!)) as [number[], number[]];
      expect((u[1]! * v[2]! - u[2]! * v[1]!) * n[a]! + (u[2]! * v[0]! - u[0]! * v[2]!) * n[a + 1]! + (u[0]! * v[1]! - u[1]! * v[0]!) * n[a + 2]!).toBeGreaterThan(0);
    }
    sides.dispose();
  });
});
