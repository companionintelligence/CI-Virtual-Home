import { describe, expect, it } from 'vitest';
import { ATMOSPHERE, kelvinToLinear, luminance, skyIlluminance, sunAt, transmittance } from '../src/scene/atmosphere';

describe('atmosphere', () => {
  it('puts the sun due south at noon and in the west in the evening', () => {
    const noon = sunAt(12), evening = sunAt(17);
    expect(noon.elevation * 180 / Math.PI).toBeCloseTo(42, 0);
    expect(noon.direction[0]).toBeCloseTo(0, 6); expect(noon.direction[2]).toBeGreaterThan(0.7);
    expect(evening.direction[0]).toBeLessThan(-0.8); expect(evening.direction[2]).toBeGreaterThan(0.1);
    expect(Math.hypot(...evening.direction)).toBeCloseTo(1, 6);
  });
  it('gives realistic daylight levels', () => {
    const sun = sunAt(12), direct = ATMOSPHERE.solarLux * luminance(transmittance(0.12, Math.sin(sun.elevation), 1));
    expect(direct).toBeGreaterThan(75_000); expect(direct).toBeLessThan(115_000);
    const sky = luminance(skyIlluminance(sun, 1));
    expect(sky).toBeGreaterThan(5_000); expect(sky).toBeLessThan(25_000);
  });
  it('reddens a low sun and keeps twilight blue and dim', () => {
    const low = transmittance(0.12, Math.sin(sunAt(17.1).elevation), 1);
    expect(low[0]).toBeGreaterThan(low[2] * 2.5);
    const dusk = sunAt(17.78), sky = skyIlluminance(dusk, 0.7);
    expect(dusk.elevation).toBeLessThan(0); expect(sky[2]).toBeGreaterThan(sky[0]);
    expect(luminance(sky)).toBeGreaterThan(1); expect(luminance(sky)).toBeLessThan(400);
    expect(transmittance(0, -0.1, 1)).toEqual([0, 0, 0]);
  });
  it('makes 2700 K warm', () => {
    const [r, g, b] = kelvinToLinear(2700);
    expect(r).toBe(1); expect(g).toBeGreaterThan(0.35); expect(g).toBeLessThan(0.5); expect(b).toBeLessThan(0.12);
  });
});
