// node --experimental-strip-types scripts/refresh-wall-art.mts --top 1.8288 [--write] [--house id,id] [--out /tmp/review.json]
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { ROOT, houseIds } from './portal-lib.mts';
import { planHomeArt, ART_TOP } from './wall-art-layout.mts';
import { refreshArtDressAdjustments } from './refresh-art-dress-adjustments.mts';
const { values } = parseArgs({ options: { top: { type: 'string', default: String(ART_TOP) }, write: { type: 'boolean' }, house: { type: 'string' }, out: { type: 'string' } } });
const top = Number(values.top); if (!(top > .1 && top < 3)) throw new Error('A valid top-edge height in metres is required');
const reports = [], pending = [];
for (const id of values.house?.split(',') || houseIds()) {
  const file = path.join(ROOT, 'content/houses', id + '.json'), before = JSON.parse(fs.readFileSync(file, 'utf8'));
  const { spec, report } = planHomeArt(before, top); reports.push(report); pending.push({ file, spec });
  console.log(`${id}: ${report.existing} existing, ${report.moved.length} remounted, ${report.added.length} added, ${report.unresolved.length} unresolved`);
}
if (values.out) fs.writeFileSync(values.out, JSON.stringify(reports, null, 2) + '\n');
const unresolved = reports.flatMap(r => r.unresolved.map(u => ({ house: r.house, ...u })));
if (values.write) {
  if (unresolved.length) throw new Error(`${unresolved.length} unresolved placements; no house files were changed`);
  for (const { file, spec } of pending) fs.writeFileSync(file, JSON.stringify(spec, null, 2) + '\n');
  refreshArtDressAdjustments(reports.map(r => r.house));
}
console.log(`${reports.length} homes, ${reports.reduce((n, r) => n + r.added.length, 0)} new prints, ${unresolved.length} unresolved`);
if (unresolved.length) process.exitCode = 1;
