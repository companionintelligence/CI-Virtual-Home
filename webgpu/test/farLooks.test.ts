import { describe, expect, it } from 'vitest';
import { countryOf, type Country } from '../src/scene/landscape/country';
import { FACE, STRETCH, STRETCHES } from '../src/scene/landscape/farFacade';
import { farHousesMesh } from '../src/scene/landscape/farHouses';
import type { Country as Wanted } from '../src/scene/landscape/land';
import { lotMesh } from '../src/scene/landscape/lotMesh';
import { boundsOf, distanceToOutline, outlineOf, OutlineField, reaching } from '../src/scene/landscape/outline';
import { PARTINGS, Plots, plotsOf } from '../src/scene/landscape/plots';
import { TREES_TO, woodTrees } from '../src/scene/landscape/woods';
import { seeded } from '../src/scene/noise';
import type { Vec2 } from '../src/scene/geometry/MeshBuilder';
import type { LotPlan } from '../src/scene/plan';

const lot = (kind: Wanted['kind'], seed = 7): LotPlan => ({ kind: 'lot', w: 36, d: 34, grade: 0, seed, street: 'S', context: 'rural', cover: 'lawn', cuts: [], land: { heights: [[-18, 17, 1.8], [18, 17, 2.4], [0, 0, 0], [-18, -17, -3.6], [18, -17, -3]], street: { climb: 0.05 }, country: { kind, opens: 0 } } });
const countryAt = (kind: Wanted['kind']): Country => countryOf(lot(kind)) as Country;

describe('far houses', () => {
  const country = countryAt('cityhill'), { houses } = country.settled, { uvs, paints, positions, indices } = farHousesMesh(country, 40);
  /** Corners of all walls that have windows, four to a face: a new one begins where the corners of the last are used up. */
  const walls: number[][] = [];
  for (let k = 0; k < indices.length; k += 3) { const a = indices[k]!, what = paints[a * 4 + 3]!; if ((Math.abs(what - FACE.house) < 0.01 || Math.abs(what - FACE.block) < 0.01) && indices[k + 1] === a + 1 && indices[k + 2] === a + 2) walls.push([a, a + 1, a + 2, a + 3]); }

  it('are all there, the far ones without the shade of their eaves', () => {
    expect(new Set(Array.from({ length: uvs.length / 2 }, (_, i) => Math.floor(uvs[i * 2]! / (STRETCH * STRETCHES)))).size).toBe(97);
    expect(houses.length).toBeGreaterThan(900);
    expect(farHousesMesh(country, houses.length).indices.length).toBeGreaterThan(indices.length * 1.2);
    expect(indices.length / 3 / houses.length).toBeLessThan(18);
  });
  it('have no window that a corner or an eave cuts through', () => {
    expect(walls.length).toBeGreaterThan(houses.length * 3);
    for (const wall of walls) {
      const along = wall.map((i) => uvs[i * 2]!), up = wall.map((i) => uvs[i * 2 + 1]!), top = Math.max(...wall.map((i) => positions[i * 3 + 1]!)), edge = wall.find((i) => positions[i * 3 + 1] === top)!;
      for (const u of along) expect(Math.abs(u - Math.round(u))).toBeLessThan(1e-3);
      expect(Math.max(...along) - Math.min(...along)).toBeLessThan(STRETCH);
      // Walls that end in the shade of the eaves go on with a second face.
      if (up.every((v) => v <= 0 || Math.abs(v - Math.round(v)) < 1e-3)) expect(uvs[edge * 2 + 1]).toBeGreaterThan(0.99);
    }
  });
});

describe('fields', () => {
  it.each(['valley', 'rolling', 'plain', 'lakeside'] as const)('are parted along the slopes of a %s and end where nobody sees them', (kind) => {
    const country = countryAt(kind), plots = plotsOf(country)!, side = Math.sqrt(plots.map.length / 4);
    expect(plotsOf(country)).toBe(plots);
    expect([...new Plots(country).map]).toEqual([...plots.map]);
    let moved = 0;
    for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) { const across = plots.map[(j * side + i) * 4 + 1]!; moved = Math.max(moved, Math.abs(across)); if (i === 0 || j === 0 || i === side - 1 || j === side - 1) expect(Math.abs(across)).toBeLessThan(1e-6); }
    expect(moved).toBeGreaterThan(3);
    expect(plots.map.every(Number.isFinite)).toBe(true);
  });
  it('have trees in their hedges, apart from each other and not everywhere', () => {
    for (const kind of ['valley', 'rolling', 'plain'] as const) {
      const country = countryAt(kind), trees = plotsOf(country)!.trees(TREES_TO), { size: [long, deep] } = PARTINGS[country.made.fields as keyof typeof PARTINGS];
      // Every field of a square kilometre has a border on each side: if all had trees, there would be this many.
      const most = Math.PI * TREES_TO * TREES_TO * (1 / long + 1 / deep) / 9;
      expect(trees.length).toBeGreaterThan(15); expect(trees.length).toBeLessThan(most * 0.4);
      for (const { x, z, size, kind: own } of trees) { expect(Math.hypot(x, z)).toBeLessThan(TREES_TO); expect(size >= 0 && size < 1 && own >= 0 && own < 1).toBe(true); }
      let close = 0;
      for (const [i, p] of trees.entries()) if (trees.some((q, k) => k > i && Math.hypot(p.x - q.x, p.z - q.z) < 0.7)) close++;
      expect(close).toBeLessThan(trees.length * 0.02 + 2);
    }
  });
});

describe('crests', () => {
  it('have trees of their own against the sky, and only where one sees them', () => {
    const plan = lot('valley'), far = farOf(plan), without = woodTrees(plan, 5, 1), along = woodTrees(plan, 5, 1, far), crest = along.slice(without.length);
    expect(along.slice(0, without.length)).toEqual(without);
    expect(crest.length).toBeGreaterThan(40);
    for (const { x, z } of crest) { const r = Math.hypot(x, z); expect(r).toBeGreaterThan(TREES_TO - 120); expect(r).toBeLessThan(1200); }
  });
});
/** What the trees along crests are given: the land beyond the lot as it is drawn. */
const farOf = (plan: LotPlan): NonNullable<Parameters<typeof woodTrees>[3]> => { const mesh = lotMesh(plan, 1) as unknown as { far: NonNullable<Parameters<typeof woodTrees>[3]>['far'] }; return { far: mesh.far, reach: 9000 }; };

describe('outlines', () => {
  const random = seeded(3), star: Vec2[] = Array.from({ length: 23 }, (_, k) => { const a = k / 23 * 2 * Math.PI, r = 9 + random() * 14; return [Math.cos(a) * r, Math.sin(a) * r]; });
  it('are as far off as they are, and where nobody asks how deep, only outside', () => {
    const exact = new OutlineField(star, 6, 3), outside = new OutlineField(star, 6, 3, true);
    for (let k = 0; k < 6000; k++) {
      const x = (random() - 0.5) * 64, z = (random() - 0.5) * 64, true_ = distanceToOutline(star, x, z), near = Math.abs(true_) <= 6, a = exact.at(x, z), b = outside.at(x, z);
      if (near) expect(a).toBe(true_); else expect(a).toBe(true_ < 0 ? -Infinity : Infinity);
      if (true_ > 0) expect(b).toBe(a); else expect(b).toBeLessThan(0);
    }
  });
  it('are found again by the square of the ground they reach into', () => {
    const all = Array.from({ length: 60 }, (_, no) => ({ no, ...boundsOf(outlineOf({ x: (random() - 0.5) * 70, z: (random() - 0.5) * 70, w: 1 + random() * 9, d: 1 + random() * 9 }), random() * 2) })), at = reaching(all, 4);
    for (let k = 0; k < 4000; k++) {
      const x = (random() - 0.5) * 100, z = (random() - 0.5) * 100, found = at(x, z).map((p) => p.no), there = all.filter((p) => x >= p.west && x <= p.east && z >= p.north && z <= p.south).map((p) => p.no);
      expect(there.every((no) => found.includes(no))).toBe(true);
      expect(found).toEqual([...found].sort((p, q) => p - q));
    }
  });
});
