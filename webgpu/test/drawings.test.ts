import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DRAWINGS } from '../src/scene/prints/names';
import { canPaint } from '../src/scene/prints/paint';
import { OFFICES } from '../src/scene/office';
import { planPlace } from '../src/scene/planPlace';

const root = new URL('../', import.meta.url), read = (path: string): unknown => JSON.parse(readFileSync(new URL(path, root), 'utf8'));

describe('pictures that the tours show', () => {
  it('has every drawing it knows a name for', () => { expect(DRAWINGS.filter((name) => !canPaint(`drawing:${name}`))).toEqual([]); });

  it('can paint whatever lies about in the homes and offices', () => {
    const homes = readdirSync(new URL('public/homes/', root)).filter((f) => f.endsWith('.json') && f !== 'index.json'), lost = new Set<string>();
    const planned = [...homes.map((f) => planPlace({ kind: 'house', source: read(`public/homes/${f}`), options: {} })), ...OFFICES.map(({ id }) => planPlace({ kind: 'office', source: id, options: {} }))];
    for (const place of planned) {
      if (!place.ok) throw new Error(place.message);
      for (const { name } of place.plan.prints ?? []) if (!canPaint(name)) lost.add(name);
    }
    expect([...lost]).toEqual([]);
  }, 300_000);
});
