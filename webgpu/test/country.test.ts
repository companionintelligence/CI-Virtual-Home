import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { countryOf, type Country } from '../src/scene/landscape/country';
import { farHousesMesh } from '../src/scene/landscape/farHouses';
import { drawnAt } from '../src/scene/landscape/farLand';
import type { Country as Wanted } from '../src/scene/landscape/land';
import { lotHeight } from '../src/scene/landscape/lotGround';
import { lotMesh } from '../src/scene/landscape/lotMesh';
import { plateSides, DEEP } from '../src/scene/landscape/plate';
import { WAYS, waysPicture } from '../src/scene/landscape/settlements';
import { plotOf, type LotPlan } from '../src/scene/plan';

const KINDS: readonly Wanted['kind'][] = ['plain', 'rolling', 'valley', 'mountains', 'canyon', 'bluff', 'lakeside', 'cityhill'];
/** A lot that falls six metres away from its street. */
const walkout: LotPlan = { kind: 'lot', w: 36, d: 34, grade: 0, seed: 7, street: 'S', context: 'rural', cover: 'lawn', cuts: [], land: { heights: [[-18, 17, 1.8], [18, 17, 2.4], [0, 0, 0], [-18, -17, -3.6], [18, -17, -3]], street: { climb: 0.05 } } };
const lot = (kind: Wanted['kind']): LotPlan => ({ ...walkout, land: { ...walkout.land!, country: { kind, opens: 0 } } });

describe.each(KINDS)('a %s', (kind) => {
  const plan = lot(kind), country = countryOf(plan) as Country, ground = lotHeight(plan), mesh = lotMesh(plan, 1);

  it('begins where the lot ends, without a step', () => {
    for (let t = -16; t <= 16; t += 2) for (const [x, z, dx, dz] of [[t, -plan.d / 2, 0, -1], [-plan.w / 2, t, -1, 0], [plan.w / 2, t, 1, 0]] as const) for (let s = 0; s < 120; s += 0.5) expect(Math.abs(ground(x + dx * (s + 0.5), z + dz * (s + 0.5)) - ground(x + dx * s, z + dz * s))).toBeLessThan(kind === 'canyon' || kind === 'bluff' ? 14 : 0.9);
  });

  it('is the same every time it is asked for', () => { expect(countryOf(plan)).toBe(countryOf(lot(kind))); for (const [x, z] of [[-700, -400], [90, -1300], [2500, -5200]] as const) expect(countryOf(plan)!.wild(x, z)).toBe(country.wild(x, z)); expect(countryOf(plan)!.settled).toEqual(country.settled); });

  it('is one sheet of land that fits inside the sky', () => {
    const { positions, beyond } = mesh;
    let turned = 0;
    for (let i = 0; i < beyond.length; i += 3) { const [a, b, c] = [beyond[i]! * 3, beyond[i + 1]! * 3, beyond[i + 2]! * 3]; if ((positions[b + 2]! - positions[a + 2]!) * (positions[c]! - positions[a]!) < (positions[b]! - positions[a]!) * (positions[c + 2]! - positions[a + 2]!) - 1e-3) turned++; }
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(turned).toBeLessThan(8);
    // The walls of table mountains are a mesh of their own, on top of what the land itself may take.
    expect(beyond.length / 3).toBeLessThan(kind === 'canyon' ? 25_000 : 20_000);
    for (let i = 0; i < positions.length; i += 3) expect(Math.hypot(positions[i]!, positions[i + 2]!)).toBeLessThan(2750);
  });

  it('is settled on dry, open ground out of the view of the home', () => {
    const { settled: { houses, ways }, level, free, woods } = country;
    for (const { x, z, y, h, roof } of houses) {
      if (level !== null) expect(y).toBeGreaterThan(level);
      // It reaches into the ground on its high side and has a foot below it on the other.
      expect(y).toBeLessThan(ground(x, z) + 0.5); expect(y).toBeGreaterThan(ground(x, z) - 4.5);
      if (h < 9) expect(country.clears(x, z, y, h + roof)).toBe(true);
      if (Math.hypot(x, z) < 1400) { expect(free(x, z)).toBe(false); expect(woods(x, z, y, 0, 0)).toBe(0); }
    }
    for (const { line } of ways) for (const p of line) expect(p.every(Number.isFinite)).toBe(true);
    expect(houses.length > 0).toBe(kind !== 'canyon');
    const { positions, indices } = farHousesMesh(country, 620);
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(indices.every((i) => i * 3 < positions.length)).toBe(true);
    expect(waysPicture(country.settled, country.river)).toHaveLength(WAYS * WAYS * 4);
  });
});

describe('what a country promises', () => {
  const lowest = (kind: Wanted['kind'], reach: number): number => { const { wild, base } = countryOf(lot(kind))!; let low = Infinity; for (let a = 20; a < reach; a += 20) for (let b = -a / 2; b <= a / 2; b += 40) low = Math.min(low, wild(b, -a) - base); return low; }, highest = (kind: Wanted['kind'], from: number): number => { const { wild, base } = countryOf(lot(kind))!; let high = -Infinity; for (let a = from; a < 7800; a += 90) for (let b = -a; b <= a; b += 180) high = Math.max(high, wild(b, -a) - base); return high; };
  it('drops where it says it does', () => { expect(lowest('canyon', 900)).toBeLessThan(-105); expect(lowest('bluff', 400)).toBeLessThan(-44); expect(lowest('valley', 900)).toBeLessThan(-45); expect(lowest('cityhill', 900)).toBeLessThan(-80); });
  it('rises where it says it does', () => { expect(highest('mountains', 3000)).toBeGreaterThan(900); expect(highest('plain', 3000)).toBeLessThan(90); expect(highest('lakeside', 1500)).toBeGreaterThan(200); });
  it('keeps far land in its order when it is drawn nearer', () => { for (let far = 1000; far < 9000; far += 50) { expect(drawnAt(far + 50)).toBeGreaterThan(drawnAt(far)); expect(drawnAt(far)).toBeLessThanOrEqual(far); } });
  it('leaves a level lot alone', () => { const { land: _, ...level } = walkout; expect(countryOf(level)).toBeNull(); expect('far' in lotMesh(level, 0.5)).toBe(false); });
});

describe('a plate cut from land that is not level', () => {
  it('shows how deep each corner of its sides lies', () => {
    const plan = lot('valley'), { positions, lot: own } = lotMesh(plan, 0.6), sides = plateSides(positions, own, plotOf(plan), Infinity, DEEP, true), under = sides.getAttribute('under').array, at = sides.getAttribute('position').array;
    for (let i = 0; i + 4 < under.length; i += 4) { expect(under[i]).toBeCloseTo(at[(i + 3) * 3 + 1]! - at[i * 3 + 1]!, 4); expect(under[i]).toBeGreaterThan(DEEP - 0.01); expect(under[i + 2]).toBe(0); }
    sides.dispose();
  });
});

describe('a street that climbs', () => {
  const climb = 0.07, home = JSON.parse(readFileSync(join(import.meta.dirname, '../public/homes/onestory.json'), 'utf8')) as HouseSpec, { w, d } = home.lot, plan = planHouse({ ...home, lot: { ...home.lot, land: { heights: [[-w / 2, d / 2, -1], [w / 2, d / 2, 1.1], [0, 0, 0], [0, -d / 2, -2]], street: { climb } } } }, { texelsPerMetre: 1 });
  it('lets one walk up it', () => {
    const rising = plan.walkable.filter((w) => w.rise && w.rect.w > 60);
    expect(rising.length).toBeGreaterThan(1);
    for (const { rect, y, rise } of rising) expect((rise!.y1 - y) / rect.w).toBeCloseTo(climb, 3);
  });
  it('digs its bed along with it', () => { const bed = (plan.ground as LotPlan).cuts.find((c) => c.fall); expect(bed?.fall?.[0]).toBeCloseTo(climb, 6); });
  it('gives every neighbour a level place', () => { const { land } = plan.ground as LotPlan; expect(land!.pads!.length).toBeGreaterThan(3); });
});

describe('slopes that rivers shaped', () => {
  // One seed proves little: a jump at the foot of the slopes once stood outside the only one that was looked at.
  it.each([['valley', 1.1], ['mountains', 1.6], ['lakeside', 0.9], ['rolling', 0.6]] as const)('have no step in a %s, whatever its seed', (kind, most) => {
    for (const seed of [3, 11, 42]) {
      const { wild } = countryOf({ ...walkout, land: { ...walkout.land!, country: { kind, opens: 0, seed } } }) as Country;
      let steepest = 0;
      for (let x = -200; x <= 200; x += 20) for (let z = -320; z < 60; z += 0.5) steepest = Math.max(steepest, Math.abs(wild(x, z + 0.5) - wild(x, z)) * 2);
      expect(steepest).toBeLessThan(most);
    }
  });
});

describe('water at a lot that falls', () => {
  it('lies at its lowest edge when nothing says how high', () => {
    const file = JSON.parse(readFileSync(join(__dirname, '../public/homes/mirage.json'), 'utf8')) as HouseSpec, { w, d } = file.lot;
    const plan = planHouse({ ...file, site: [{ type: 'pond', poly: [[-4.8, 12.3], [-3.6, 10.8], [9.2, 10.8], [10.8, 12.3], [10.8, 13.4], [9.2, 14.9], [-3.6, 14.9], [-4.8, 13.4]] }], lot: { ...file.lot, street: 'S', water: { kind: 'lake', sides: ['N'], edge: 'bank' }, land: { heights: [[-w / 2, d / 2, 1.6], [w / 2, d / 2, 2], [0, 0, 0], [-w / 2, -d / 2, -3], [w / 2, -d / 2, -3]] } } }).ground as LotPlan;
    const { level } = plan.cuts.find((c) => c.water)!.water!;
    expect(level).toBeLessThan(-3);
    expect(level).toBeGreaterThan(-4.5);
    // The pond's curve of short edges once drew hundreds of lines across the whole lot.
    expect(lotMesh(plan, 1).lot.length / 3).toBeLessThan(9000);
  });
});
