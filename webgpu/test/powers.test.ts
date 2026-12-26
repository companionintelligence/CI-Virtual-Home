import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseSync } from 'vite';
import { expect, it } from 'vitest';

const root = join(import.meta.dirname, '..');

it('planning asks for powers by name, as an operator cannot be made steady', () => {
  const seen = new Set<string>(), found: string[] = [];
  const follow = (file: string): void => {
    if (seen.has(file)) return;
    seen.add(file);
    const text = readFileSync(file, 'utf8');
    const look = (n: unknown): void => {
      if (Array.isArray(n)) { n.forEach(look); return; }
      if (typeof n !== 'object' || n === null) return;
      const { type, operator, left, right, start } = n as { type?: string; operator?: string; left?: { value?: unknown }; right?: { value?: unknown }; start?: number };
      if ((operator === '**' && !(Number.isInteger(left?.value) && Number.isInteger(right?.value))) || (type === 'AssignmentExpression' && operator === '**=')) found.push(`${file.slice(root.length + 1)}: ${text.slice(start, start! + 60)}`);
      Object.values(n).forEach(look);
    };
    look(parseSync(file, text).program);
    for (const [, to] of text.matchAll(/(?:from|import) ?\(?'(\.[^']+)'/g)) for (const next of [join(dirname(file), `${to}.ts`), join(dirname(file), to!, 'index.ts')]) try { readFileSync(next); follow(next); break; } catch (error) { if ((error as { code?: string }).code !== 'ENOENT' && (error as { code?: string }).code !== 'ENOTDIR') throw error; }
  };
  follow(join(root, 'src/scene/planPlace.ts'));
  expect(seen.size).toBeGreaterThan(150);
  expect(found).toEqual([]);
});
