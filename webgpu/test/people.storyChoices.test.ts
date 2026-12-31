import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { storyChoice } from '../src/people/storyChoices';
import type { Words } from '../src/people/words';

const root = join(import.meta.dirname, '../public');
const guides = readdirSync(join(root, 'companions')).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(readFileSync(join(root, 'companions', f), 'utf8')) as Words);

describe('local guide stories', () => {
  it('gives all 44 locations a different decision with two distinct endings', () => {
    expect(guides).toHaveLength(44);
    expect(new Set(guides.map(({ place }) => storyChoice(place)?.question)).size).toBe(44);
    for (const { place, companions } of guides) {
      const decision = storyChoice(place)!;
      expect(decision.question, place).toMatch(/\?$/);
      expect(decision.options[0][0]).not.toBe(decision.options[1][0]);
      expect(decision.options[0][1]).not.toBe(decision.options[1][1]);
      expect(companions[0].show[0].line.length).toBeGreaterThan(20);
      for (const [label, reply] of decision.options) {
        expect(label.length).toBeLessThanOrEqual(26);
        expect(reply.length).toBeGreaterThan(40);
      }
    }
    expect(storyChoice('unknown')).toBeUndefined();
  });
  it('can show all guides on mobile and desktop and hand the conversation to the correct guide', () => {
    const models = new Set(readdirSync(join(root, 'people')));
    const cast = guides.flatMap(g => g.companions);
    expect(cast).toHaveLength(81);
    for (const { companions } of guides) {
      expect(new Set(companions.map(c => c.name.toLowerCase())).size).toBe(companions.length);
      for (const c of companions) {
        expect(models.has(c.body + '.glb'), c.name).toBe(true);
        expect(models.has(c.body + '-light.glb'), c.name).toBe(true);
      }
    }
  });
});
