// One verified draft for the review folder, editorial book and offline Brand Studio export.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { hubAlternatives, compareLabel } from '../../assets/story/uncloud.ts';
import { SIGNOFF } from '../../assets/story/types.ts';
import { scenePath } from '../scene-links.mts';
import posts from './uncloud-posts.json' with { type: 'json' };
import feed from '../../content/story/hub-listings.json' with { type: 'json' };

type Film = { app: string; name: string; alternative: string; hook: string; cta: string; url: string };
const listings = new Map(feed.apps.map(row => [row.id, row]));

export function postFor(film: Film, synthetic: boolean) {
  const { app, name, alternative, hook, cta, url } = film;
  const listing = listings.get(app);
  const result = posts[app];
  if (!listing || listing.name !== name || !listing.alternatives.includes(alternative) ||
      listing.price !== 0 || listing.currency !== 'USD' || listing.model !== 'free' || listing.deprecated ||
      !result?.includes(name) || !result.includes(alternative)) {
    throw new Error('Check the Hub listing, comparison and post for ' + app);
  }
  const sceneUrl = 'https://homes.ci.computer' + scenePath(app);
  const privacy = listing.tracking.length ? 'Check the tracking disclosure.' : 'Check the privacy label.';
  const post = [
    hook, result,
    `Companion Hub lists the app at $0. Other costs can apply. ${privacy}`,
    `${SIGNOFF} ${compareLabel} ${hubAlternatives}`,
    `Try the interactive scene ${sceneUrl}`,
    `${cta} ${url}`,
    'Fictional family. Real software. Scripted scene, stylised 3D art.' + (synthetic ? ' Synthetic narration.' : ''),
  ].join('\n\n');
  return { post, result, sceneUrl, alternative, alternativesUrl: hubAlternatives };
}

// The Python desktop packager supplies the actual films it is pairing with the copy.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const films: Film[] = JSON.parse(readFileSync(0, 'utf8'));
  process.stdout.write(JSON.stringify(Object.fromEntries(films.map(f => [f.app, postFor(f, true)]))));
}
