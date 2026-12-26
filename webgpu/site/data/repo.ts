// The repository's own content, read once. Everything a page says comes from these files.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** The repository's root: the folder that holds `content/`, `portal/` and `assets/`. */
export const ROOT = path.resolve(import.meta.dirname, '../../..');
export const APP = path.join(ROOT, 'webgpu');
const cache = new Map<string, unknown>();
export function readJson<T>(file: string): T {
  const full = path.join(ROOT, file);
  if (!cache.has(full)) cache.set(full, JSON.parse(fs.readFileSync(full, 'utf8')));
  return cache.get(full) as T;
}
export const exists = (file: string): boolean => fs.existsSync(path.join(ROOT, file));
/** The one script that is not named by its contents: the start of its hash is in its address, so that no page meets a copy from before it in a cache. */
export const CAMPAIGN = `portal/campaign.js?v=${createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'portal/campaign.js'))).digest('hex').slice(0, 10)}`;
