import fs from 'node:fs';
import path from 'node:path';
import { displayName } from '../assets/home-names.ts';
import { type AppStory, type Directory, type Listing, type Place, listing, disclosure } from '../assets/story/app-stories.ts';
import { scenePath } from './scene-links.mts';
import { showcase } from '../assets/showcase.ts';
import { ROOT } from './portal-lib.mts';

const work = {
  cinema: ['startup-loft', 'Cinema software loft'],
  battery: ['garage-lab', 'Cargo bike lab'],
  museum: ['dev-shop-unit', 'Museum guide studio'],
  design: ['agency-printworks', 'Print workshop'],
  architect: ['practice-townhouse', 'Architecture practice'],
  florist: ['shop-backoffice', 'Wedding florist'],
  joinery: ['contractor-yard', 'Joinery yard'],
  sensors: ['hub-courtyard', 'Soil sensor lab'],
};
const rooms = { living: 'Living room', bedroom: 'Bedroom', kitchen: 'Kitchen', garden: 'Garden',
  garage: 'Garage', office: 'Home office', dining: 'Dining room', kids: 'Kids’ room' };
export const stations = { desk: 'Desk', table: 'Team table', studio: 'Workshop', server: 'Server' };
type Film = { app: string; family: string; house: string; beat: string; hook: string; subject: string; payoff: string; alternative: string };
const read = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8'));
const content = path.join(ROOT, 'content/story');
const homeTypes = new Set(Object.keys(rooms));
type Stop = { place: string; family: string; room: string; beat: string; app: string; category: string };
function authored() {
  const rows = new Map<string, { setting: string; hook: string; action: string; outcome: string; tip: string }>();
  const folder = path.join(content,'scenes');
  for (const file of fs.readdirSync(folder).filter(f => f.endsWith('.tsv')).sort()) {
    for (const line of fs.readFileSync(path.join(folder,file),'utf8').trim().split(/\r?\n/)) {
      const fields = line.split('\t').map(f => f.trim());
      const [id, setting, hook, action, outcome, tip] = fields;
      if (fields.length !== 6 || fields.some(v => !v) || rows.has(id) ||
          (!Object.hasOwn(work, setting) && !homeTypes.has(setting))) throw new Error('Invalid story in '+file+' for '+id);
      rows.set(id, { setting, hook, action, outcome, tip });
    }
  }
  return rows;
}
function station(app: Listing) {
  if (app.categories.some(c => ['network','security'].includes(c)) || /server|proxy|sql|cache|backup|influx|monitor|uptime/.test(app.id)) return 'server';
  if (app.categories.some(c => ['photography','music','media'].includes(c)) || /draw|render|image|ocr|logo|voice|scan|model|design|graph|maker|cad|avatar/.test(app.id)) return 'studio';
  if (app.categories.some(c => ['social','finance','automation'].includes(c)) || /meeting|chat|docs|wiki|task|mail|plan|calendar/.test(app.id)) return 'table';
  return 'desk';
}
export function storeScenes(out: string, episodes: Record<string, Film>, site = 'https://homes.ci.computer/') {
  const feed: { apps: Listing[]; checked: string } = read(path.join(content,'hub-listings.json'));
  const rows = authored();
  const films = new Map(Object.entries(episodes).map(([id,v]) => [v.app, { id, ...v }]));
  const built = (file: string) => read(path.join(out,file));
  const byFamily = built('story/manifest.json').byFamily;
  const houses = built('content/houses/index.json').houses;
  const places: Place[] = [];
  const stops: Stop[] = [];
  for (const [family, ref] of Object.entries<any>(byFamily)) {
    const house = houses.find(h => h.id === ref.house);
    places.push({ id: ref.house, family, name: displayName(house), work: false });
    const story = built(ref.story);
    for (const b of story.beats) {
      const ch = story.chapters.find(c => c.id === b.chapter);
      if (!['room','outside'].includes(ch?.kind) || !b.app || !Number.isFinite(b.rest) || !ch.room) continue;
      stops.push({ place: ref.house, family, room: ch.room, beat: b.id, app: b.app.id, category: b.category });
    }
  }
  const offices = read(path.join(content,'office-cast-plan.json')).companies;
  for (const [id,name] of Object.values(work)) {
    if (!offices.some(o => o.house === id)) throw new Error('Unknown office ' + id);
    places.push({ id, name, work: true });
  }
  const used = new Map<string,number>();
  const count = (k:string) => used.get(k) || 0;
  const bump = (k:string) => used.set(k,count(k)+1);
  const take = (place: string, beat: string) => { bump(place); bump(place+'/'+beat); };
  const order = [...feed.apps].sort((a,b) => Number(films.has(b.id))-Number(films.has(a.id)));
  const routes: string[] = [];
  const stories: AppStory[] = [];
  const ids = new Set<string>();
  const hooks = new Set<string>();
  for (const app of order) {
    const { id } = app;
    if (ids.has(id) || app.price !== 0 || app.model !== 'free' || !app.name || !Array.isArray(app.alternatives)) throw new Error('Check listing '+id);
    ids.add(id);
    const from = scenePath(id);
    const film = films.get(id);
    if (film) {
      const stop = stops.find(s => s.place === film.house && s.beat === film.beat);
      if (!stop || !app.alternatives.includes(film.alternative)) throw new Error('Recheck campaign '+id);
      stories.push({ ...app, film: film.id, place: film.house, family: film.family, room: rooms[stop.room] || stop.room, beat: stop.beat,
        hook: film.hook, action: film.subject, outcome: film.payoff, tip: disclosure(app) });
      take(film.house, stop.beat);
      continue;
    }
    const script = rows.get(id);
    if (!script) throw new Error('Write a story for ' + id);
    const { setting, ...copy } = script;
    if (hooks.has(copy.hook)) throw new Error('Duplicate hook for ' + id);
    hooks.add(copy.hook);
    rows.delete(id);
    let place: string, family: string | undefined, room: string, beat: string, target: string;
    if (Object.hasOwn(work,setting)) {
      place = work[setting][0];
      beat = station(app);
      room = stations[beat];
      target = '/workplace?' + new URLSearchParams({ space: place, app: id });
    } else {
      // Prefer an existing matching app, then a relevant subject at a less-used camera stop.
      const candidates = stops.filter(s => s.room === setting && !showcase.some(h => h.id === s.place && h.beat === s.beat));
      const cost = (s:Stop) => count(s.place) + 4*count(s.place+'/'+s.beat)
        - (s.app === id ? 24 : 0) - (app.categories.includes(s.category) ? 2 : 0);
      const best = candidates.sort((a,b) => cost(a)-cost(b))[0];
      if (!best) throw new Error('No camera for '+setting);
      ({ place, family, beat } = best);
      room = rooms[setting];
      target = '/room-creator?' + new URLSearchParams({ mode: 'view', house: place, family, beat, entry: 'gallery', app: id });
    }
    take(place,beat);
    routes.push(from+' '+target+' 302\n');
    stories.push({ ...app, ...copy, place, family, room, beat });
  }
  if (rows.size || stories.length !== films.size + hooks.size || films.size !== 50 ||
      places.length !== houses.length + offices.length || stories.filter(s => s.film).length !== films.size) {
    throw new Error('Catalog and story inventory disagree '+[...rows.keys()].join(', '));
  }
  for (const p of places) if (!count(p.id)) throw new Error('No stories assigned to ' + p.id);
  stories.sort((a,b) => a.name.localeCompare(b.name,'en'));
  const media = read(path.join(content, 'app-media.json')).apps;
  for (const story of stories) {
    const logo = media[story.id]?.logo?.file;
    if (logo && fs.existsSync(path.join(out,logo))) story.logo = logo;
  }
  const directory: Directory = { checked: feed.checked, places, stories };
  const links = ['app\tappId\tplace\troom\tstory\tlisting\tpriceModel\talternatives\tfilmId\tquestion\tprivacyTip\tprivacyLabel\tchecked',
    ...stories.map(a => [a.name,a.id,places.find(p=>p.id===a.place)!.name,a.room,new URL('.'+scenePath(a.id), site).href,
      listing(a.id),a.model,a.alternatives.join(' | '),a.film || '',a.hook,a.film ? '' : a.tip,disclosure(a),feed.checked].map(v => v.replace(/[\n\t\r]/g, ' ')).join('\t'))].join('\n')+'\n';
  return { directory, redirects: routes.join(''), links };
}
