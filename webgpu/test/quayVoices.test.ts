import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { expect, it } from 'vitest';

it('ships a checked recording and matching activity track for every authored line', () => {
  const report = execFileSync(process.execPath, [
    '--experimental-strip-types', 'scripts/quay-voices.mjs', '--check',
  ], { cwd: join(import.meta.dirname, '..'), encoding: 'utf8' });
  expect(report).toContain('30 public voice clips verified');
});
