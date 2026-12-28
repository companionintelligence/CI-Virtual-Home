import { afterEach, expect, it, vi } from 'vitest';
import { Festival, festival, readChoices } from '../src/harbour/festival';
import { addressOf, linkTo } from '../src/app/address';
afterEach(() => vi.unstubAllGlobals());

it('restores each festival ending and never stores a message or an account identifier', () => {
  const rows = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => rows.get(key),
    setItem: (key: string, v: string) => rows.set(key, v),
  });
  for (let bits = 0; bits < 256; bits++) {
    const f = new Festival();
    f.clear();
    expect(f.choose(2, 1)).toBe('');
    expect(f.choose(0, 7)).toBe('');
    for (let step = 0; step < festival.length; step++) {
      const choice = (bits >> step) & 1;
      expect(f.choose(step, choice)).toBe(festival[step].after[choice]);
      expect(f.choose(step, choice)).toBe('');
    }
    const restored = new Festival();
    expect(restored.done).toBe(true);
    expect(restored.line()).toContain(bits & 8 ? 'sea green' : 'amber');
    expect(restored.line()).toContain(bits & 32 ? 'oat cakes' : 'lemon buns');
    expect(restored.line()).toContain(bits & 128 ? 'family keeps' : 'postcard');
    expect([...rows.values()][0]).toMatch(/^\[[01](,[01]){7}\]$/);
  }
});
it('rejects invalid local choices', () => {
  for (const input of ['[]', '[0,"0"]', '[-1]', '[1,1,1,1,1,1,1,1,1]', '[{}]', '<html>'])
    expect(readChoices(input)).toEqual([]);
});
it('keeps only valid village destinations through the tour address writer', () => {
  const base = 'https://homes.ci.computer/tour?harbour=village';
  for (const hash of ['#festival', '#festival-garden', '#festival-bakery', '#festival-shed', '#festival-charts']) {
    expect(addressOf({}, base + hash)).toBe(base + hash);
    expect(linkTo({}, base + hash)).toBe(base + hash);
  }
  expect(linkTo({}, base + '#festival-notes')).toBe(base);
  expect(linkTo({}, 'https://homes.ci.computer/tour#festival')).toBe('https://homes.ci.computer/tour');
});

it('keeps only the six resident invitations and drops unknown fragments', () => {
  const base = 'https://homes.ci.computer/tour?harbour=village';
  for (const host of new Set(festival.map((chapter) => chapter.host))) {
    const url = base + '#meet-' + host;
    expect(addressOf({}, url)).toBe(url);
    expect(linkTo({}, url)).toBe(url);
  }
  expect(linkTo({}, base + '#meet-nell?message=secret')).toBe(base);
});
