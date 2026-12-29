import { vi } from 'vitest';

// A browser-like store shared across fresh instances within a test. The spies
// distinguish an ignored legacy entry from one that was read and discarded.
export function quayStorage() {
  const rows = new Map<string, string>();
  return {
    get length() { return rows.size; },
    key: (index: number) => Array.from(rows.keys())[index] ?? null,
    clear: () => rows.clear(),
    setItem: vi.fn((key: string, value: string) => { rows.set(key, value); }),
    getItem: vi.fn((key: string) => rows.get(key) ?? null),
    removeItem: vi.fn((key: string) => { rows.delete(key); }),
  } satisfies Storage;
}
