import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bring } from '../src/scene/furniture/things';
import vanilla from '../src/scene/homes/vanilla';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';

const HOMES = ['aurora', 'flowerycottage', 'palms'], specOf = (id: string): HouseSpec => JSON.parse(readFileSync(new URL(`../public/homes/${id}.json`, import.meta.url), 'utf8')) as HouseSpec;
/** Seats that stand at tables, where a home lists them and where they ended up. */
const SEATS = /^(task|shell|conference|ladderback|bentwood|dining|windsor|gaming)-chair$/;

describe.each(HOMES)('%s', (id) => {
  const spec = specOf(id), plan = planHouse(specOf(id), { texelsPerMetre: 2 });
  it('has a switch or a socket in most of its rooms, on the wall and at the usual heights', () => {
    // The upper and the lower edge of a plate, one right over the other.
    const rooms = plan.rooms.filter((r) => r.indoor && !r.whose), places = (r: (typeof rooms)[number], up: number): Set<string> => new Set(plan.batches.flatMap(({ positions: p }) => Array.from({ length: p.length / 3 }, (_, i) => i * 3).filter((i) => Math.abs(p[i + 1]! - r.box.min[1] - up) < 2e-4 && p[i]! > r.box.min[0] - 0.02 && p[i]! < r.box.max[0] + 0.02 && p[i + 2]! > r.box.min[2] - 0.02 && p[i + 2]! < r.box.max[2] + 0.02).map((i) => `${p[i]!.toFixed(2)} ${p[i + 2]!.toFixed(2)}`)));
    const wired = rooms.filter((r) => [1.08, 0.32].some((middle) => { const low = places(r, middle - 0.058); return [...places(r, middle + 0.058)].some((at) => low.has(at)); }));
    expect(wired.length).toBeGreaterThan(rooms.length * 0.6);
  });
  it('has its chairs where they are listed, drawn out by a step at most', () => {
    const left = [...plan.items], off: string[] = [];
    for (const l of spec.levels) for (const r of l.rooms ?? []) for (const it of (r.items ?? []) as unknown as { type: string; at: [number, number] }[]) {
      if (!SEATS.test(it.type)) continue;
      const near = left.filter((q) => q.type === it.type && q.level === l.id).map((q) => ({ q, far: Math.hypot(q.at[0] - it.at[0], q.at[2] - it.at[1]) })).sort((p, q) => p.far - q.far)[0];
      if (near) left.splice(left.indexOf(near.q), 1);
      if (!near || near.far > 0.75) off.push(`${r.name}: ${it.type} ${near?.far.toFixed(2)}`);
    }
    expect(off).toEqual([]);
  });
  it('is left the same way every time', () => {
    const again = planHouse(specOf(id), { texelsPerMetre: 2 });
    expect(again.items).toEqual(plan.items);
    expect(again.batches.map((b) => b.positions.length)).toEqual(plan.batches.map((b) => b.positions.length));
  });
});

it('screws no switch and no socket to the leaf of a door', async () => {
  await bring(vanilla.spec);
  const { batches, openings } = planHouse(vanilla.spec, { texelsPerMetre: 2 }), ways = openings.filter((o) => o.halfWidth > 0.36 && o.halfWidth < 0.56 && o.center[1] < 1.3), on: string[] = []; expect(ways.length).toBeGreaterThan(8);
  // The upper edge of a plate over the ground floor, right behind a way through a wall.
  for (const { positions: p } of batches) for (let i = 0; i < p.length; i += 3) if ([0.378, 1.138].some((y) => Math.abs(p[i + 1]! - y) < 2e-4)) for (const { center: [x, , z], normal: [nx, , nz], halfWidth } of ways) {
    const across = (p[i]! - x) * nx + (p[i + 2]! - z) * nz, along = (p[i]! - x) * nz - (p[i + 2]! - z) * nx;
    if (Math.abs(across) < 0.3 && Math.abs(along) < halfWidth - 0.03 && p[i + 1]! < 1.2) on.push(`${x.toFixed(1)},${z.toFixed(1)}`);
  }
  expect([...new Set(on)]).toEqual([]);
});
