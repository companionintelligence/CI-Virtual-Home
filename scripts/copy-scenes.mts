// Read the same display strings and cuts that the player and the publishing tools use.
import fs from 'node:fs';
import { beatChips } from '../assets/story/popup.js';
import { disclosure, priceLine, costNote } from '../assets/story/app-stories.js';
import { buildPlans, buildSceneVariantPlans, endModelOf } from './film/ads-lib.mts';
import { postFor } from './film/uncloud-posts.mts';

const json = (path: string) => JSON.parse(fs.readFileSync(path, 'utf8'));
const manifest = json('dist/story/manifest.json');
const houses = Object.fromEntries([...buildPlans().plans].map(([slug, { fam }]) => {
  const story = json('dist/' + manifest.byFamily[slug].story);
  const beats = Object.fromEntries(story.beats.map((beat: any) => {
    const { apps, labels } = beatChips(beat, id => story.media?.[id]?.name);
    return [beat.id, {
      chips: [...apps.map(x => x.text), ...labels], popupAt: beat.popupAt,
      body: beat.popup.body, title: beat.popup.title, t1: beat.t1,
    }];
  }));
  const variants = buildSceneVariantPlans(fam, 10).map(p => ({
    id: p.id, hook: p.hook.text,
    parts: p.parts.map(({ beat, text, card }) => ({ beat, text, chips: card.chips, note: card.note })),
    duration: p.duration, chips: p.chips, end: endModelOf(p),
  }));
  return [slug, { beats, variants, film: story.film }];
}));
const apps = Object.fromEntries(json('dist/story/directory.json').stories.map((a: any) =>
  [a.id, { disclosure: disclosure(a), priceLine, costNote }]));
const posts = Object.fromEntries(json('scripts/film/uncloud-series.json').map((e: any) => [
  e.app, postFor(e, true).post,
]));
process.stdout.write(JSON.stringify({ houses, apps, posts }));
