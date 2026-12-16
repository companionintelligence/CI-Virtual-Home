import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { writeScore } from './series-score.mts';

const out = process.argv[2];
if (!out) throw new Error('Specify the output directory');
const songs = JSON.parse(readFileSync(new URL('./uncloud-series.json', import.meta.url), 'utf8'));
mkdirSync(join(out,'scores'),{recursive:true});
for (const {house, number, app, kind} of songs) {
  const file = house + '-' + String(number).padStart(2, '0') + '-' + app + '.wav';
  writeScore(join(out,'scores',file), house, number, kind);
  console.log(file);
}
