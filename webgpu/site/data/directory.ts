// The app stories: one scripted example for every app in the Companion Hub store, set in a home or an office.
// Same rules as scripts/store-scenes.mts and scripts/scene-links.mts, which read the old site's build output and so cannot be called from here;
// test/directory.test.ts holds this to the published directory.
import fs from 'node:fs';
import path from 'node:path';
import type { AppStory } from '../../../assets/story/app-stories.ts';
import { appMedia, listings, privacyLabel } from './apps.ts';
import { bans } from './claims.ts';
import { homeById, homes } from './homes.ts';
import { opening } from './lived.ts';
import { fits, lifeAt, roomNameIn, shownLives } from './lives.ts';
import type { Life, Scene } from './lives.ts';
import published from './published-stories.json' with { type: 'json' };
import { ROOT, readJson } from './repo.ts';
import { OFFICES_PUBLIC } from './status.ts';

export const stationNames = { desk: 'Desk', table: 'Team table', studio: 'Workshop', server: 'Server' } as const;
export type Station = keyof typeof stationNames;
export type { AppStory };

export interface Office {
  id: string; name: string;
  /** What the room looks like, from the office scene's own description. */ look: string;
  /** Wall, floor, accent and second colour of its scene: the drawing that stands in until a render exists. */ colours: { wall: string; floor: string; accent: string; second: string; sky: string; wood: string };
}
type Work = [id: string, name: string, look: string, wall: string, floor: string, accent: string, second: string, sky: string, wood: string];
// Setting in content/story/scenes/*.tsv, then the office. Words and colours: assets/workplace-rooms.ts and scripts/store-scenes.mts.
const work: Record<string, Work> = {
  cinema: ['startup-loft', 'Cinema software loft', 'Brick cinema loft with a projector, red screening seats and arched windows', '#ac5c41', '#ba7950', '#da3545', '#f5ae2b', '#ffb678', '#edb271'],
  battery: ['garage-lab', 'Cargo bike lab', 'Converted garage with a cargo bike and battery testing bench', '#697f89', '#a4ada9', '#f55822', '#f8ba20', '#87c6ed', '#e6b471'],
  museum: ['dev-shop-unit', 'Museum guide studio', 'Studio with gallery plinths, exhibits and a mobile device lab', '#948ab6', '#d3c6b5', '#7461d7', '#ffa52a', '#b3bffa', '#f2ddbe'],
  design: ['agency-printworks', 'Print workshop', 'Print studio with a wall of poster proofs, a plotter and packaging samples', '#494050', '#c7b9ab', '#f53779', '#15c3b4', '#8ae5ef', '#f1cf9b'],
  architect: ['practice-townhouse', 'Architecture practice', 'Townhouse architecture practice with drawing cabinets and a scale model', '#f2dfbf', '#aa7147', '#137777', '#cd7731', '#9ac4e3', '#9a5531'],
  florist: ['shop-backoffice', 'Wedding florist', 'Florist’s workroom with a striped awning, bouquets and a wedding wreath', '#ffdeca', '#c1a79a', '#f3657a', '#eb9258', '#ffcf99', '#f0bd80'],
  joinery: ['contractor-yard', 'Joinery yard', 'Joinery workshop with lumber racks, a timber sash and a carpenter’s bench', '#3e636b', '#948979', '#ffad04', '#227990', '#9fcfdf', '#e0a469'],
  sensors: ['hub-courtyard', 'Soil sensor lab', 'Garden sensor lab with an indoor grove, soil probes and a timber pergola', '#c9905b', '#b9bfa8', '#169775', '#f8ac37', '#83dbe1', '#e7b37b'],
};
export const offices: readonly Office[] = Object.values(work).map(([id, name, look, wall, floor, accent, second, sky, wood]) =>
  ({ id, name, look, colours: { wall, floor, accent, second, sky, wood } }));

const rooms: Record<string, string> = {
  living: 'Living room', bedroom: 'Bedroom', kitchen: 'Kitchen', garden: 'Garden',
  garage: 'Garage', office: 'Home office', dining: 'Dining room', kids: 'Kids’ room',
};
interface Film { house: string; number: number; app: string; shots: string[]; hook: string; subject: string; payoff: string; alternative: string }
interface Stop { place: string; family: string; room: string; beat: string; app: string; category: string }

// A film that is a montage opens at the stop that matches it best.
const preferred: Record<string, string> = {
  jellyfin: 'living-couch', rallly: 'living-week', donetick: 'garden-planter', 'open-webui': 'study-easel', nextcloud: 'table-columns',
  homebox: 'office-letter', miniflux: 'suite-manual', docuseal: 'shelf-playbook', homehub: 'table-clearing',
};

function stationOf(app: { id: string; categories: string[] }): Station {
  const has = (...names: string[]): boolean => app.categories.some(c => names.includes(c));
  if (has('network', 'security') || /server|proxy|sql|cache|backup|influx|monitor|uptime/.test(app.id)) return 'server';
  if (has('photography', 'music', 'media') || /draw|render|image|ocr|logo|voice|scan|model|design|graph|maker|cad|avatar/.test(app.id)) return 'studio';
  if (has('social', 'finance', 'automation') || /meeting|chat|docs|wiki|task|mail|plan|calendar/.test(app.id)) return 'table';
  return 'desk';
}
function scripts(): Map<string, { setting: string; hook: string; action: string; outcome: string; tip: string }> {
  const folder = path.join(ROOT, 'content/story/scenes');
  const lines = fs.readdirSync(folder).filter(f => f.endsWith('.tsv')).sort()
    .flatMap(f => fs.readFileSync(path.join(folder, f), 'utf8').trim().split(/\r?\n/));
  return new Map(lines.map((line) => {
    const [id, setting, hook, action, outcome, tip] = line.split('\t').map(f => f.trim());
    return [id, { setting, hook, action, outcome, tip }];
  }));
}
function films(): Map<string, Film & { id: string; family: string; beat: string }> {
  const out = new Map<string, Film & { id: string; family: string; beat: string }>();
  for (const film of readJson<Film[]>('scripts/film/uncloud-series.json')) {
    const home = homeById.get(film.house);
    if (!home?.feature) continue;
    const shots = film.number === 1 ? [home.feature.beat] : film.shots.filter(s => s !== 'outro-street');
    const stops = shots.map(s => home.family.file.beats.find(b => b.id === s)).filter(b => b !== undefined);
    const stop = stops.find(b => b.id === preferred[film.app]) ?? stops.find(b => b.app?.id === film.app) ?? stops[0] ?? (lifeAt(film.house) && (home.family.file.beats.find(b => b.app?.id === film.app) ?? home.family.file.beats.find(b => b.id === home.feature!.beat)));
    if (!stop) throw new Error(`The film for ${film.app} has no stop in ${film.house}`);
    out.set(film.app, { ...film, id: `${film.house}-${String(film.number).padStart(2, '0')}-${film.app}`, family: home.family.slug, beat: stop.id });
  }
  return out;
}
/** Every room a tour can stop in to show an app, family by family. */
function stopsOf(): Stop[] {
  return homes.flatMap((h) => {
    // The scenes of a life have their places in the design of its home, not a camera of their own.
    const baked = lifeAt(h.id) ? Object.fromEntries(h.family.file.beats.map(b => [b.id, true])) : readJson<{ poses: Record<string, unknown> }>(`content/families/${h.family.slug}.bake.json`).poses;
    const chapters = new Map(h.family.file.chapters.map(c => [c.id, c]));
    return h.family.file.beats.flatMap((b): Stop[] => {
      const c = chapters.get(b.chapter);
      return (c?.kind === 'room' || c?.kind === 'outside') && c.room && b.app && baked[b.id]
        ? [{ place: h.id, family: h.family.slug, room: c.room, beat: b.id, app: b.app.id, category: b.category }] : [];
    });
  });
}

/** Where the published site has the story of an app. Its short link is printed in the films and shared, so the story stays at that place, and at that moment as long as the place tells its old story. */
const pinned = new Map(Object.entries(published as Record<string, string>).map(([id, at]) => [id, { place: at.slice(0, at.indexOf('/')), beat: at.slice(at.indexOf('/') + 1) }]));
/** The scene in which a life has this app: one in which somebody approves what an agent prepared says most about it. */
const sceneWith = (life: Life, app: string): Scene | undefined => { const own = life.scenes.filter(s => s.app === app); return own.find(s => s.agent && s.approval) ?? own[0]; };

function build(): AppStory[] {
  const filmed = films(), written = scripts(), stops = stopsOf();
  const shown = new Set(homes.flatMap(h => (h.feature ? [`${h.id}/${h.feature.beat}`] : [])));
  const used = new Map<string, number>();
  const count = (key: string): number => used.get(key) ?? 0;
  const take = (place: string, beat: string): void => { for (const k of [place, `${place}/${beat}`]) used.set(k, count(k) + 1); };
  const out: AppStory[] = [];
  for (const { place, beat } of pinned.values()) take(place, beat);
  for (const app of [...listings.values()].sort((a, b) => Number(filmed.has(b.id)) - Number(filmed.has(a.id)))) {
    const film = filmed.get(app.id);
    const logo = appMedia(app.id)?.logo?.file, pin = pinned.get(app.id), home = pin && homeById.get(pin.place), life = home && lifeAt(home.id);
    if (home && life) {
      // The place shows its life now. The app is in one of its scenes, or its question belongs to nobody there.
      const scene = sceneWith(life, app.id), copy = film ? { hook: film.hook, action: film.subject, outcome: film.payoff, tip: privacyLabel(app) } : written.get(app.id)!;
      out.push({ ...app, hook: copy.hook, action: copy.action, outcome: copy.outcome, tip: copy.tip, ...(film && { film: film.id }), place: home.id, family: life.slug, room: roomNameIn(life, (scene ?? life.scenes[0]).room), beat: (scene ?? life.scenes[0]).id, ...(!scene && { loose: true as const }), logo });
      continue;
    }
    if (film) {
      const stop = stops.find(s => s.place === film.house && s.beat === film.beat) ?? (lifeAt(film.house) && { place: film.house, room: homeById.get(film.house)!.family.file.chapters.find(c => c.id === homeById.get(film.house)!.family.file.beats.find(b => b.id === film.beat)!.chapter)!.title, beat: film.beat });
      if (!stop) throw new Error(`No camera for the film of ${app.id}`);
      out.push({ ...app, film: film.id, place: film.house, family: film.family, room: rooms[stop.room] ?? stop.room, beat: stop.beat, hook: film.hook, action: film.subject, outcome: film.payoff, tip: privacyLabel(app), logo });
      if (!pin) take(film.house, stop.beat);
      continue;
    }
    const script = written.get(app.id);
    if (!script) throw new Error(`No story is written for ${app.id}`);
    const { setting, ...copy } = script;
    const office = work[setting];
    if (office) {
      const beat = stationOf(app);
      if (!pin) take(office[0], beat);
      out.push({ ...app, ...copy, place: office[0], room: stationNames[beat], beat, logo });
      continue;
    }
    // Prefer a stop that already shows the app, then a related subject at a stop fewer stories use.
    const cost = (s: Stop): number => count(s.place) + 4 * count(`${s.place}/${s.beat}`) - (s.app === app.id ? 24 : 0) - (app.categories.includes(s.category) ? 2 : 0);
    const best = stops.find(s => s.place === pin?.place && s.beat === pin.beat) ?? stops.filter(s => s.room === setting && !shown.has(`${s.place}/${s.beat}`)).sort((a, b) => cost(a) - cost(b))[0];
    if (!best) throw new Error(`No camera for ${setting}`);
    if (!pin) take(best.place, best.beat);
    out.push({ ...app, ...copy, place: best.place, family: best.family, room: rooms[setting], beat: best.beat, logo });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

export const appStories: readonly AppStory[] = build();
const byApp = new Map(appStories.map(s => [s.id, s]));
/** The apps of a life, each in the scene that shows it. The scene says more than the question that was written for the app alone. */
const scenesOf = (life: Life): AppStory[] => [...new Set(life.scenes.flatMap(s => s.app ?? []))].flatMap((id): AppStory[] => {
  const base = byApp.get(id), scene = sceneWith(life, id)!;
  if (!base || !homeById.has(life.place)) return [];
  const { loose, ...story } = base;
  return [{ ...story, scene: true, hook: scene.title, outcome: opening(scene.happens), place: life.place, family: life.slug, room: roomNameIn(life, scene.room), beat: scene.id }];
});
/** One scene for each app that is in a life the site shows, first of all from a home that can be walked through as its life tells it. */
export const sceneStories: ReadonlyMap<string, AppStory> = (() => {
  const out = new Map<string, AppStory>(), lives = [...shownLives].sort((a, b) => Number(!!fits(b)) - Number(!!fits(a)));
  for (const life of lives) for (const s of scenesOf(life)) if (!out.has(s.id)) out.set(s.id, s);
  return out;
})();
/** What is told in a place: where it shows its life the scenes of that, and elsewhere the questions that were set there. */
export const storiesIn = (place: string): AppStory[] => { const life = homeById.has(place) && lifeAt(place); return life ? scenesOf(life) : appStories.filter(s => s.place === place); };
/** Does this story have a room that a page may name and lead to? A story set in an office has none while the offices are a draft. */
export const hasRoom = (s: AppStory): boolean => !s.loose && (OFFICES_PUBLIC || !!s.family);
export const placeName = (id: string): string => homeById.get(id)?.name ?? (OFFICES_PUBLIC ? offices.find(o => o.id === id)?.name : undefined) ?? 'At work';

// The story a home's card asks its question from. A home whose best question was reviewed by hand has it here (scripts/build-portal.mts keeps the same list);
// the others take their shortest question, an app with a well known alternative first.
const reviewed: Record<string, { app: string; beat: string }> = {
  'familyhouse-nora': { app: 'pairdrop', beat: 'kids-clip' }, asymmetry: { app: 'adguardhome', beat: 'living-books' }, mediterranean: { app: 'jellyseerr', beat: 'tv-steam' },
  epiphany: { app: 'joplin', beat: 'kitchen-supper' }, palnknoll: { app: 'pi-hole', beat: 'living-dns' }, newcrest: { app: 'fireshare', beat: 'living-film' },
  cutestarter: { app: 'dumbpad', beat: 'kitchen-list' }, onestory: { app: 'calibre-web', beat: 'living-album' }, payorote: { app: 'listmonk', beat: 'garden-statement' },
  sunnyhome: { app: 'transmission', beat: 'landing-notebook' }, 'walkup-duplex': { app: 'steam-headless', beat: 'living-session' },
};
const KNOWN = /Google|Microsoft|Amazon|iCloud|Dropbox|Slack|Netflix|YouTube|Spotify|Adobe/;
const rank = (s: AppStory): number => (s.alternatives.length && reviewed[s.place]?.app === s.id && reviewed[s.place].beat === s.beat ? -Infinity
  : s.hook.length - (s.alternatives.length ? 100 : 0) - (s.alternatives.some(a => KNOWN.test(a)) ? 100 : 0));
/** The stories set in a place, its best question first. An app whose own name breaks a copy rule is in the list of apps only. */
export const questionsIn = (place: string): AppStory[] => storiesIn(place).filter(s => !s.deprecated && !bans.some(ban => ban.test(s.name))).sort((a, b) => rank(a) - rank(b) || 0);
