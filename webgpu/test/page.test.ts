import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { openPage } from './support/page';

afterEach(() => { vi.doUnmock('../src/app/App'); vi.unstubAllGlobals(); });

/** The files a page loads at once: everything its first one imports, and what that imports, but not what is only loaded when it is needed. */
function loadedBy(first: string): Map<string, string | null> {
  const from = new Map<string, string | null>([[first, null]]), next = [first];
  for (let file = next.shift(); file; file = next.shift()) {
    for (const [, names = '', path] of readFileSync(file, 'utf8').matchAll(/(?:^|\n)\s*(?:import|export)\s+(?!type\b)([^;'"]*?\sfrom\s+)?['"](\.[^'"]+)['"]/g)) {
      const braces = /^\s*\{([^}]*)\}\s*from\s+$/.exec(names)?.[1]?.split(',').filter((name) => name.trim());
      if (braces && braces.length > 0 && braces.every((name) => name.trim().startsWith('type '))) continue;
      const at = normalize(join(dirname(file), path!)), found = [at, `${at}.ts`, `${at}/index.ts`].find((f) => f.endsWith('.ts') && existsSync(f));
      if (found && !from.has(found)) { from.set(found, file); next.push(found); }
    }
  }
  return from;
}

it('opens the 3D page without the builders of homes, which run in a worker', () => {
  const from = loadedBy('src/main.ts'), chain = (file: string | null | undefined): string => (file ? `${file} < ${chain(from.get(file))}` : ''), builders = [...from.keys()].filter((file) => /furniture\/|house\/(planHouse|furnish|shell|roofs|stairs)|prints\/paint/.test(file));
  expect(from.size).toBeGreaterThan(80);
  expect(builders.map(chain)).toEqual([]);
});

it('plans and paints homes without the 3D engine: whatever draws stays out of those workers', () => {
  for (const [worker, least] of [['src/scene/plan.worker.ts', 200], ['src/scene/planPlace.ts', 200], ['src/scene/prints/worker.ts', 5]] as const) {
    const from = loadedBy(worker), chain = (file: string | null | undefined): string => (file ? `${file} < ${chain(from.get(file))}` : '');
    expect(from.size, worker).toBeGreaterThan(least);
    expect([...from.keys()].filter((file) => /(?:^|\n)\s*(?:import|export)\s+(?!type\b)(?!\{\s*type [^,}]*(?:,\s*type [^,}]*)*\}\s*from)[^;'"]*?['"]three\b/.test(readFileSync(file, 'utf8'))).map(chain), worker).toEqual([]);
  }
});

it('does not start without its style sheet: the card in its head stays', async () => {
  const open = vi.fn(() => new Promise(() => {}));
  vi.doMock('../src/app/App', () => ({ App: { open } }));
  for (const bare of [true, false]) {
    const { dataset } = (openPage() as unknown as Document).documentElement;
    if (bare) dataset.bare = '';
    vi.resetModules();
    await import('../src/main');
    expect({ starts: open.mock.calls.length, app: dataset.app }).toEqual(bare ? { starts: 0, app: undefined } : { starts: 1, app: '' });
  }
});
