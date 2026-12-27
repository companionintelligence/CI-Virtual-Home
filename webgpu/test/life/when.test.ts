import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { heightAt, readWhen, skyHour, skyOf } from '../../src/life/when';
import { sunAt } from '../../src/scene/atmosphere';

const LIVES = join(import.meta.dirname, '../../../content/lives');
const scenes = readdirSync(LIVES).filter((f) => f.endsWith('.json') && f !== 'fleet.json').map((f) => (JSON.parse(readFileSync(join(LIVES, f), 'utf8')) as { slug: string; scenes: { id: string; when: string }[] }));

describe('when a scene is', () => {
  it('reads the hour and the month', () => {
    expect(readWhen('07:20 on the first Monday in January')).toEqual({ hour: 7 + 1 / 3, month: 0 });
    expect(readWhen('22:10 on the last night of the year').month).toBe(11);
    expect(readWhen('15:40 on a Thursday in the February half-term').month).toBe(1);
    expect(readWhen('08:10 on the morning after').month).toBeNull();
    expect(() => readWhen('on a Monday')).toThrow();
  });
  it('knows the light of the hour in that month', () => {
    // Dark at breakfast in January, light in June; dark at five in December, light at nine in June.
    expect(heightAt(0, 7.33)).toBeLessThan(-0.05);
    expect(heightAt(5, 7.33)).toBeGreaterThan(0.3);
    expect(heightAt(11, 17)).toBeLessThan(-0.1);
    expect(heightAt(5, 21)).toBeGreaterThan(-0.02);
  });
  it('puts the sun of the homes as high as it stands then, on its side of noon', () => {
    for (const [month, hour] of [[0, 7.33], [0, 16], [2, 2.5], [5, 21.5], [9, 6.67], [11, 16.17]] as const) {
      const at = skyHour(month, hour);
      expect(sunAt(at).elevation).toBeCloseTo(heightAt(month, hour), 1);
      expect(at < 12).toBe(hour < 12);
    }
    expect(Math.abs(skyHour(5, 13) - 12)).toBeLessThan(0.2);
  });
  it('has rain under cloud and a hot day under a clear sky', () => {
    expect(skyOf('16:30 on a wet Wednesday in July').overcast).toBeGreaterThan(0.9);
    expect(skyOf('21:30 on a hot evening in August').overcast).toBe(0);
    expect(skyOf('08:10 on the morning after', 2).month).toBe(2);
    expect(() => skyOf('08:10 on the morning after')).toThrow();
  });
  it('understands every scene that is written', () => {
    expect(scenes.length).toBeGreaterThan(3);
    for (const { slug, scenes: told } of scenes) {
      let month: number | null = null;
      for (const { id, when } of told) { const sky = skyOf(when, month); month = sky.month; expect(Number.isFinite(sky.hour + sky.compensation), `${slug}/${id}: ${when}`).toBe(true); }
    }
  });
});
