import { describe, expect, it } from 'vitest';
import { inAtlas, placePrints, printAt } from '../src/scene/prints/places';

const named = (n: number, name = 'landscape') => Array.from({ length: n }, (_, seed) => ({ name: `${name}-${seed}`, colors: ['#fff'], seed, aspect: 1 }));

describe('places in the print atlas', () => {
  const metres = [3, 0.5, 0.3, 0.6, 1.2, 0.2, 0.35, 0.7, 0.71, 0.1, 0.5, 2, 0], placed = placePrints(named(metres.length), metres);
  it('gives large pictures a layer each and small ones a share', () => { expect(placed.map((p) => p.span)).toEqual([1, 0.5, 0.25, 0.5, 1, 0.25, 0.25, 0.5, 0.5, 0.25, 0.5, 1, 0.25]); });
  it('keeps the order of the prints', () => { expect(placed.map((p) => p.seed)).toEqual(metres.map((_, i) => i)); });
  it('lets no two of them overlap', () => {
    for (const [i, a] of placed.entries()) for (const b of placed.slice(i + 1)) if (a.layer === b.layer) expect(a.x + a.span <= b.x || b.x + b.span <= a.x || a.y + a.span <= b.y || b.y + b.span <= a.y).toBe(true);
  });
  it('keeps each inside its layer and fills no more layers than it needs', () => {
    for (const p of placed) { expect(p.x + p.span).toBeLessThanOrEqual(1); expect(p.y + p.span).toBeLessThanOrEqual(1); }
    expect(1 + Math.max(...placed.map((p) => p.layer))).toBe(Math.ceil(placed.reduce((sum, p) => sum + p.span ** 2, 0)));
  });
  it('finds a picture again from any place in it', () => { for (const p of placed) for (const u of [0.002, 0.5, 0.998]) for (const v of [0.002, 0.998]) expect(printAt(placed, ...inAtlas(p, u, v))?.seed).toBe(p.seed); });
  it('keeps the Core sharp however small it is', () => { expect(placePrints(named(1, 'core'), [0.2])[0]!.span).toBe(0.5); });
});
