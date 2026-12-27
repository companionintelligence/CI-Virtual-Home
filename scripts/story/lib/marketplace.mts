// The manifests of the store, out of the git objects of a CI-Marketplace checkout on this computer. Its working tree and the branch it is on do not
// matter, and nothing is fetched: run `git fetch` there first.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT } from './context.mts';

export interface StoreManifest { id: string; name?: string; available?: boolean; quarantined?: boolean; hidden?: boolean; visibility?: string; replaces?: string[] }
export interface StoreState { repo: string; /** The commit, short. */ commit: string; /** The day of that commit. */ day: string; manifests: Map<string, StoreManifest> }

/** Offered is what a visitor of the store finds there. That an app is one of our own (`internal`) says nothing about it. */
export const isOffered = (m: StoreManifest | undefined): boolean => m?.available === true && !m.quarantined && !m.hidden && (m.visibility ?? 'public') === 'public';

/** The checkout: the one that is named, or else the one beside this repository, also when this is a worktree of it somewhere else. */
export function findStore(named: string | null = process.env.CI_MARKETPLACE_DIR ?? null): string | null {
  const common = spawnSync('git', ['-C', ROOT, 'rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' }).stdout?.trim(), beside = [ROOT, ...(common ? [path.dirname(common)] : [])];
  const places = named ? [named] : beside.flatMap((dir) => [path.join(dir, '..', 'CI-Marketplace'), path.join(dir, '..', 'HUB', 'CI-Marketplace'), path.join(dir, '..', '..', 'HUB', 'CI-Marketplace')]);
  return places.find((dir) => fs.existsSync(path.join(dir, '.git'))) ?? null;
}

export function readStore(repo: string, ref = 'origin/main'): StoreState {
  const git = (args: string[], input?: string): Buffer => {
    const { status, stdout, stderr } = spawnSync('git', ['-C', repo, ...args], { input, maxBuffer: 1 << 28 });
    if (status !== 0) throw new Error(`git ${args[0]} ${ref} failed in ${repo}: ${stderr}`);
    return stdout;
  };
  const ids = git(['ls-tree', '-r', '--name-only', ref, 'apps/']).toString().split('\n').flatMap((l) => /^apps\/([^/]+)\/config\.json$/.exec(l)?.[1] ?? []);
  const [commit, day] = git(['log', '-1', '--format=%h %cs', ref]).toString().trim().split(' '), manifests = new Map<string, StoreManifest>();
  // `cat-file --batch` answers "<sha> blob <size>\n<bytes>\n" for each object, in order.
  const all = git(['cat-file', '--batch'], ids.map((id) => `${ref}:apps/${id}/config.json\n`).join(''));
  let at = 0;
  for (const id of ids) {
    const end = all.indexOf(10, at), [, kind, size] = all.subarray(at, end).toString().split(' ');
    at = end + 1;
    if (kind !== 'blob') continue;
    try { manifests.set(id, JSON.parse(all.subarray(at, at + Number(size)).toString())); } catch { /* what is not JSON is no manifest, and the app is not offered */ }
    at += Number(size) + 1;
  }
  return { repo, commit, day, manifests };
}
