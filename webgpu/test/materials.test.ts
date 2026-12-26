import { describe, expect, it } from 'vitest';
import { FINISHES, SPECS, WHITE, YIELD, finishIndex, kept, packPair, packSwap, packWear, wearOf, type Finish, type FinishSpec } from '../src/rendering/materials/finishes';
import { cellsFor, type Pair } from '../src/rendering/materials/patterns/noise';

const all = FINISHES.map((name) => [name, SPECS[name]] as const);
/** Pieces per tile, across and up, of finishes laid in pieces. */
const pieces = (spec: FinishSpec): Pair | null => {
  switch (spec.family) {
    case 'mineral': return (spec.look.joint ?? 0) > 0 && (spec.look.layout ?? 0) < 1 ? spec.look.units ?? null : null;
    case 'timber': return (spec.look.layout ?? 0) < 1 ? spec.look.boards ?? null : null;
    case 'profile': return spec.look.count ?? null;
    case 'weave': return spec.look.threads ?? null;
    case 'scatter': return null;
  }
};
const piece = (name: Finish): Pair => { const spec = SPECS[name], count = pieces(spec)!; return [spec.size[0] / count[0], spec.size[1] / count[1]]; };
/** Bytes of a finish's two textures with their mips. */
const bytes = (name: Finish, texels: number): number => (SPECS[name].small ? texels / 2 : texels) ** 2 * 8 * 4 / 3;

describe('finishes', () => {
  it('keeps each finish at one place', () => {
    expect(new Set(FINISHES).size).toBe(FINISHES.length);
    expect(Object.keys(SPECS).sort()).toEqual([...FINISHES].sort());
    FINISHES.forEach((name, place) => { expect(finishIndex(name)).toBe(place); });
    expect(() => finishIndex('velcro' as Finish)).toThrow('Unknown finish');
  });

  it('gives every finish a believable albedo', () => {
    for (const [name, { color, metalness = 0, coated }] of all) {
      for (const c of color) { expect(c, name).toBeGreaterThan(0.02); expect(c, name).toBeLessThan(0.9); }
      if (metalness === 1 && !coated) expect(Math.max(...color), name).toBeGreaterThan(0.3);
    }
  });

  it('lays pieces at their real size', () => {
    expect(piece('brick')).toEqual([0.225, expect.closeTo(0.075, 6)]);
    expect(piece('shingle')[1]).toBeCloseTo(0.125, 6); expect(piece('roofShingle')[1]).toBeCloseTo(0.143, 3);
    expect(piece('hardwood')[1]).toBeCloseTo(0.12, 6); expect(piece('siding')[1]).toBeCloseTo(0.15, 6); expect(piece('decking')[1]).toBeCloseTo(0.145, 6);
    expect(piece('tile')).toEqual([0.15, expect.closeTo(0.075, 6)]); expect(piece('poolTile')[0]).toBeCloseTo(0.025, 6);
    expect(piece('linen')[0]).toBeCloseTo(0.0012, 6);
  });

  it('swaps only whole pieces, so no wall shows a cut one', () => {
    for (const [name, spec] of all) if (spec.swap) {
      const count = pieces(spec), [across, up] = spec.swap;
      expect(Number.isInteger(across) && Number.isInteger(up) && up > 0, name).toBe(true);
      if (!count) continue;
      expect(count[1] % up, name).toBe(0);
      if (across > 0) expect(count[0] % across, name).toBe(0);
      if (spec.family === 'mineral') {
        // Uneven courses line up again only after a band of them.
        const [wide, high] = spec.look.band ?? [1, 1];
        expect((count[1] / up) % high, name).toBe(0);
        if (across > 0) expect((count[0] / across) % wide, name).toBe(0); else expect(wide === 0 || count[0] === 1, name).toBe(true);
      }
      if (spec.family === 'timber') expect(spec.look.ends ?? 1, name).toBe(across > 0 ? 2 : spec.look.ends ?? 1);
      if (spec.family === 'weave') { const repeat = spec.look.repeat ?? 2; if (repeat > 0) expect((count[0] / across) % repeat + (count[1] / up) % repeat, name).toBe(0); }
    }
  });

  it('packs what swaps into one number that a float holds exactly', () => {
    for (const [name, spec] of all) {
      const packed = packSwap(spec), [across, up, shift] = spec.swap ?? [0, 0, 0];
      expect(packed, name).toBeLessThan(2 ** 24);
      expect([packed & 31, (packed >> 5) & 31, (packed >> 10) & 63, packed >> 16], name).toEqual([across, up, shift < 0 ? 63 : shift * 64, spec.swap ? Math.round((spec.tone ?? 0) * 1000) : 0]);
    }
  });

  it('packs two constants into one number that survives the way to a pixel', () => {
    const back = (packed: number, share: number): number[] => { const at = Math.fround(packed * (1 + share)); return [Math.floor(at), at - Math.floor(at) - 0.25]; };
    for (const [name, { sheen = 0, far = 0, drift = 0.04 }] of all) for (const share of [-3e-7, 0, 3e-7]) {
      const [a, b] = back(packPair(sheen, far), share), [c, d] = back(packWear(name, drift), share), { rain, hands } = wearOf(name);
      expect(a! / 200, name).toBeCloseTo(sheen, 2); expect(b, name).toBeCloseTo(far, 3);
      expect((c! & 15) / 15, name).toBeCloseTo(rain, 1); expect((c! >> 4) / 15, name).toBeCloseTo(hands, 1); expect(d, name).toBeCloseTo(drift, 3);
    }
  });

  it('keeps a color within what its matter can take on', () => {
    const vivid = (c: readonly number[]): number => (Math.max(...c) - Math.min(...c)) / Math.max(...c), light = ([r, g, b]: readonly number[]): number => 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    const orange = [0.6, 0.26, 0.09] as const, most = wearOf('concrete').vivid, held = kept(orange, 'concrete');
    expect(vivid(held)).toBeCloseTo(most + (vivid(orange) - most) * YIELD, 6);
    expect(light(held)).toBeCloseTo(light(orange), 6);
    expect(kept(orange, 'paint')).toEqual([expect.closeTo(0.6, 6), expect.closeTo(0.26, 6), expect.closeTo(0.09, 6)]);
    expect(light(kept([1, 1, 1], 'paint'))).toBeLessThan(WHITE.most); expect(light(kept([1, 1, 1], 'paint'))).toBeGreaterThan(WHITE.from);
    for (const name of FINISHES) for (const c of kept([0.9, 0.02, 0.02], name)) { expect(c, name).toBeGreaterThanOrEqual(0); expect(c, name).toBeLessThanOrEqual(1); }
  });

  it('leaves room for every finish in the seven bits a vertex has for it', () => { expect(FINISHES.length).toBeLessThanOrEqual(2 ** 7); });

  it('repeats every pattern in whole cells', () => {
    for (const [name, spec] of all) {
      const count = pieces(spec);
      if (count) expect(count.every((n) => Number.isInteger(n) && n > 0), name).toBe(true);
      if (spec.family === 'weave' && (spec.look.repeat ?? 2) > 0) for (const n of spec.look.threads!) expect(n % ((spec.look.repeat ?? 2) * (spec.look.side ?? 1)), name).toBe(0);
    }
    expect(cellsFor([1.2, 0.6], 0.05)).toEqual([24, 12]);
    expect(cellsFor([0.1, 0.1], [3, 0.04])).toEqual([1, 3]);
  });

  it('reads parallax from the large textures and near detail from the small ones', () => {
    for (const [name, spec] of all) { if (spec.relief) expect(spec.small, name).toBeUndefined(); if (spec.fine) expect(spec.small, name).toBe(true); expect(spec.depth, name).toBeGreaterThan(0); }
  });

  it('resolves what each pattern draws', () => {
    for (const [name, spec] of all) {
      const texel = Math.max(...spec.size) / (spec.small ? 512 : 1024);
      expect(texel, name).toBeLessThan(0.005);
      if (spec.family === 'weave') expect(piece(name)[0] / (spec.size[0] / 512), name).toBeGreaterThan(3);
    }
  });

  it('fits a home of 45 finishes into its texture budget', () => {
    const everyday = [
      'paint', 'paintedWood', 'plaster', 'oak', 'walnut', 'whiteOak', 'hardwood', 'tile', 'squareTile', 'marble', 'honedStone', 'carpet', 'rug', 'linen', 'cotton', 'canvas', 'wool', 'boucle', 'velvet', 'leather', 'knit', 'wicker', 'ceramic', 'porcelain', 'gloss', 'plastic',
      'rubber', 'paper', 'chrome', 'brushedSteel', 'blackMetal', 'brass', 'aluminium', 'leaf', 'bark', 'soil', 'mulch', 'lawn', 'gravel', 'brick', 'siding', 'roofShingle', 'concrete', 'sidewalk', 'decking',
    ] as const satisfies readonly Finish[], total = (texels: number): number => everyday.reduce((sum, name) => sum + bytes(name, texels), 0) / 1e6;
    expect(everyday).toHaveLength(45);
    expect(total(1024)).toBeLessThan(350); expect(total(512)).toBeLessThan(90);
  });
});
