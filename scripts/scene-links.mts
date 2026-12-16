// Printed in the films, so these paths must survive future changes to the player.
import fs from 'node:fs';
import path from 'node:path';
import { showcase } from '../assets/showcase.ts';

type Film = { house: string; number: number; app: string; shots: string[]; hook: string; subject: string; payoff: string; alternative: string };
type Beat = { id: string; app?: { id: string } };

export function scenePath(app: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(app)) throw new Error(`Invalid scene slug ${app}`);
  return '/s/' + app;
}

// For a montage, prefer the filmed stop that best matches the activity.
const preferred: Record<string, string> = {
  jellyfin: 'living-couch', rallly: 'living-week', donetick: 'garden-planter',
  'open-webui': 'study-easel', nextcloud: 'table-columns', homebox: 'office-letter',
  miniflux: 'suite-manual', docuseal: 'shelf-playbook',
  // The HomeHub film opens on the children setting the table. The kitchen
  // stop in the longer tour is a separate shopping-list story.
  homehub: 'table-clearing',
};

export function sceneLinks(out: string, films: Film[]) {
  const read = (file: string) => JSON.parse(fs.readFileSync(path.join(out, file), 'utf8'));
  const { byFamily } = read('story/manifest.json');
  const episodes: Record<string, Film & { family: string; beat: string }> = {};
  const routes = new Map<string, string>();
  const slots = new Set<string>();
  for (const home of showcase) {
    const family = home.slug;
    const entry = byFamily[family];
    if (!entry?.story || entry.house !== home.id) throw new Error(`Missing story for ${home.id}`);
    const beats: Beat[] = read(entry.story).beats;
    for (const film of films.filter(f => f.house === home.id)) {
      const { house, number, app, shots } = film;
      const route = scenePath(app);
      const slot = house + '-' + String(number).padStart(2, '0');
      const id = slot + '-' + app;
      if (!Number.isInteger(number) || number < 1 || number > 10 || slots.has(slot) || routes.has(route)) {
        throw new Error(`Invalid or duplicate scene ${id}`);
      }
      slots.add(slot);
      const filmed = number === 1 ? [home.beat] : shots.filter(s => s !== 'outro-street');
      const stops = filmed.map(shot => {
        const stop = beats.find(b => b.id === shot);
        if (!stop) throw new Error(`Unknown shot ${id}/${shot}`);
        return stop;
      });
      const stop = stops.find(s => s.id === preferred[app]) ?? stops.find(s => s.app?.id === app) ?? stops[0];
      if (!stop || (number === 1 && stop.app?.id !== app)) throw new Error(`No matching stop for ${id}`);
      const beat = stop.id;
      episodes[id] = { ...film, family, beat };
      const search = new URLSearchParams({ mode: 'view', house, family, beat, entry: 'gallery',
        utm_source: 'uncloud', utm_medium: 'social', utm_campaign: 'uncloud', utm_content: id });
      routes.set(route, '/room-creator?' + search);
    }
  }
  if (slots.size !== showcase.length * 10 || slots.size !== films.length) throw new Error('Expected ten films per home');
  const redirects = [...routes].map(([from, to]) => `${from} ${to} 302\n`).join('');
  return { episodes, redirects };
}
