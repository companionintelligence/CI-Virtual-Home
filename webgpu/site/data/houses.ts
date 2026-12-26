// The little house of each home, its mark in every list: scripts/houses.mjs draws it from the home's own plan. The opened drawing and the roof have the same size and are fetched by a script.
import fs from 'node:fs';
import path from 'node:path';
import { APP } from './repo.ts';

export interface Drawing { src: string; width: number; height: number }
const known = new Map<string, Drawing | null>();
/** A drawing by its home's id, or null while there is none. */
export function houseOf(id: string): Drawing | null {
  if (!known.has(id)) {
    const src = `brand/houses/${id}.svg`, file = path.join(APP, 'public', src), size = fs.existsSync(file) && /width="(\d+)" height="(\d+)"/.exec(fs.readFileSync(file, 'utf8'));
    known.set(id, size ? { src, width: Number(size[1]), height: Number(size[2]) } : null);
  }
  return known.get(id)!;
}
