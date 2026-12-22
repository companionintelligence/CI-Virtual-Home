#!/usr/bin/env -S node --experimental-strip-types
// Check the portal's publication list, or specific campaign URLs passed as
// arguments. Use --all-homes only for a portal built with the same option.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { showcase } from '../assets/showcase.ts';
import { beatFromQuery, memberFromQuery } from '../assets/story/url.ts';
import type { Story } from '../assets/story/types.ts';

type Options = { root: string; allHomes?: boolean };
type Home = { slug: string; house: string; beat?: string };
type CampaignItem = { cutId: string; family: string; house: string; campaignLinks?: string[] };

export const SERVER_ON_A_STICK_URL = 'https://ci.computer/store/p/server-on-a-stick';

// Use the portal's source selection, never a possibly stale local dist/.
function publishedHomes({ root, allHomes }: Options): Home[] {
  if (!allHomes) return showcase.map(({ slug, id, beat }) => ({ slug, house: id, beat }));
  const casting = JSON.parse(fs.readFileSync(path.join(root, 'content/story/casting.json'), 'utf8'));
  const index = JSON.parse(fs.readFileSync(path.join(root, 'content/houses/index.json'), 'utf8'));
  const ids = new Set(index.houses.map(h => h.id));
  return casting.families.filter((f: Home) => ids.has(f.house));
}

function readStory(root: string, home: Home): Story {
  const story = JSON.parse(fs.readFileSync(path.join(root, 'content/families', home.slug + '.json'), 'utf8'));
  if (story.slug !== home.slug || story.house !== home.house) throw new Error(`Wrong family/home pairing for ${home.slug}/${home.house}`);
  return story;
}

function checkLink(link: string, homes: Home[], root: string): void {
  const url = new URL(link, 'https://homes.ci.computer/');
  if (url.origin === 'https://ci.computer' && !url.username && !url.password) {
    if (/^\/(core|download)?\/?$/.test(url.pathname)) return;
    // Allow campaign tags, but require the literal product URL before them.
    // URL.pathname alone normalises dot segments and backslashes.
    if (link.split(/[?#]/, 1)[0] === SERVER_ON_A_STICK_URL) return;
  }
  const route = decodeURIComponent(url.pathname).replace(/\/$/, '').replace(/\.html$/, '');
  const page = /^\/(family|homes)\/([^/]+)$/.exec(route);
  const player = route === '/room-creator';
  if (!link.trim() || url.origin !== 'https://homes.ci.computer' || (!page && !player && route && route !== '/index')) {
    throw new Error(`Unknown campaign destination: ${link}`);
  }
  const q = url.searchParams;
  const family = q.get('family') ?? (page?.[1] === 'family' ? page[2] : null);
  const house = q.get('house') ?? (page?.[1] === 'homes' ? page[2] : null);
  if (!page && !player && family === null && house === null) return; // gallery
  const home = homes.find(h => (family === null || family === h.slug) && (house === null || house === h.house)
    && (!page || page[2] === (page[1] === 'family' ? h.slug : h.house)));
  if (!home || (player && !house) || q.getAll('family').length > 1 || q.getAll('house').length > 1) {
    throw new Error(`Unpublished or mismatched campaign destination: ${link}`);
  }
  if (q.has('beat') || q.has('member')) {
    const story = readStory(root, home);
    if (q.has('beat') && beatFromQuery(q, story.beats) < 0) throw new Error(`Unknown campaign beat: ${link}`);
    if (q.has('member') && memberFromQuery(q, story.members, story.chapters, story.beats) < 0) throw new Error(`Unknown campaign member: ${link}`);
  }
}

/** Validate the entire selected batch before the first Brand Studio request. */
export function assertCampaignHomes(items: readonly CampaignItem[], options: Options): void {
  const homes = publishedHomes(options);
  for (const item of items) {
    const home = homes.find(h => h.slug === item.family && h.house === item.house);
    if (!home) {
      const hint = options.allHomes ? '' : ' Select a published --family or use --all-homes for a full-catalogue portal.';
      throw new Error(`${item.cutId}: unpublished or mismatched family/home ${item.family}/${item.house}.${hint}`);
    }
    for (const link of item.campaignLinks ?? []) checkLink(link, [home], options.root);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { values, positionals } = parseArgs({ options: { 'all-homes': { type: 'boolean' } }, allowPositionals: true });
    const root = process.cwd();
    const homes = publishedHomes({ root, allHomes: values['all-homes'] });
    for (const home of homes) {
      const story = readStory(root, home);
      if (home.beat && !story.beats.some(b => b.id === home.beat)) throw new Error(`Missing campaign stop ${home.slug}/${home.beat}`);
    }
    for (const link of positionals) checkLink(link, homes, root);
    console.log(`Checked ${homes.length} published homes and ${positionals.length} campaign links.`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
