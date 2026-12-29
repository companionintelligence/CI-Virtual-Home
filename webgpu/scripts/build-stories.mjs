// Writes public/stories/: one file for each family and office with what its tour says, and index.json with who lives where.
// Writes public/quay-tools/: a separate public Hub snapshot for each resident and read permission.
// Usage: node --no-warnings scripts/build-stories.mjs [--check]
import './help.mjs';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { runnerImport } from 'vite';
import { stopsOf } from './designs.mjs';
import { comparing } from './comparing.mjs';

const APP = resolve(import.meta.dirname, '..'), REPO = resolve(APP, '..');
const load = async (file) => (await runnerImport(join(APP, file), { configFile: false, root: APP, logLevel: 'error' })).module;
const json = (file) => JSON.parse(readFileSync(join(REPO, file), 'utf8'));
const { homes } = await load('site/data/homes.ts'), { offices, stationNames, questionsIn, storiesIn } = await load('site/data/directory.ts');
const { appName, appMedia, privacyLabel, listings, checkedOn, priceLine, costNote } = await load('site/data/apps.ts'), { disclosure, errorBans } = await load('site/data/claims.ts'), { links } = await load('site/data/links.ts');

const { DESIGNED } = await load('src/scene/office/designed.ts');

const roleTable = json('content/story/roles.json'), { designs } = await load('site/data/designs.ts'), { placesIn, officePlaces, hasAnchor } = await load('site/scripts/plan.ts'), planned = new Map();
const placesOf = (id) => { if (!planned.has(id)) planned.set(id, placesIn(id)); return planned.get(id); };
/** What the stories of a designed home that were written for the one before it can still be told at. A stop whose thing or room is gone is left out until the home has stories of its own. */
function fitting({ id }, beats) {
  if (!designs[id]) return { beats, stale: new Set() };
  const places = placesOf(id), told = beats.filter((b) => hasAnchor(places, roleTable, b.anchor)), left = beats.filter((b) => !told.includes(b)).map((b) => b.id), spec = JSON.parse(readFileSync(join(APP, 'public/homes', `${id}.json`), 'utf8'));
  if (left.length > 0) console.log(`${id}: ${left.length} stories have no place in the new home and are left out: ${left.join(', ')}`);
  return { beats: told, stale: new Set(stopsOf(id, spec).lost) };
}
/** The same of a designed office: its stories are told at the desk, the table, the studio and the server, as far as its design has them. */
function fittingOffice({ id }, stories) {
  const office = DESIGNED.find((o) => o.id === id), at = stageOf(id);
  if (!office) return { stories, stage: at };
  const left = stories.filter((s) => !office.stops.some((p) => p.id === s.beat)).map((s) => `${s.beat}-${s.id}`), { lost } = stopsOf(id, { ...office.spec, places: [...office.spec.places ?? [], ...office.stops] });
  if (left.length > 0) console.log(`${id}: ${left.length} stories have no place in the new office and are left out: ${left.join(', ')}`);
  return { stories: stories.filter((s) => !left.includes(`${s.beat}-${s.id}`)), stage: Object.fromEntries(Object.entries(at).filter(([stop]) => !lost.includes(stop))) };
}
/** Whether a place has a design that came after its stories. */
const isNew = (id) => Boolean(designs[id]) || DESIGNED.some((o) => o.id === id);
const mayCompare = comparing(json, appName, errorBans);
const tidy = (text) => text?.replace(/\s+/g, ' ').trim();
const list = (words, last) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} ${last} ${words.at(-1)}`);
/** Drops what is empty, so a file holds only what there is to say. */
const lean = (value) => (Array.isArray(value) ? value.map(lean) : value && typeof value === 'object'
  ? Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== false && !(Array.isArray(v) && v.length === 0)).map(([k, v]) => [k, lean(v)])) : value);
const app = (id, name = appName(id)) => ({ id, name, logo: appMedia(id)?.logo?.file });

const COMPARES = /^(replaces|alternative to) /i;
/** The apps a beat names, what they are alternatives to, and its other labels. */
function chips(beat) {
  const rest = [...(beat.popup.chips ?? [])], ids = [...new Set([...(beat.app ? [beat.app.id] : []), ...(beat.with ?? [])])];
  const apps = ids.map((id) => {
    const full = appName(id), at = rest.findIndex((label, i) => !COMPARES.test(label) && (full.toLowerCase() === label.trim().toLowerCase() || (id === beat.app?.id && i === 0 && (full === id || full.startsWith(`${label} `)))));
    return app(id, at >= 0 ? rest.splice(at, 1)[0].trim() : full);
  });
  const told = rest.filter((label) => COMPARES.test(label)).map((label) => label.replace(COMPARES, '').trim());
  const against = beat.app ? (told.length ? told : beat.app.replaces ?? []).filter((service) => mayCompare(beat.app.id, service)) : [];
  return { apps, against: list(against, 'or'), tags: rest.filter((label) => !COMPARES.test(label)) };
}

const comparison = (s) => s.deprecated ? '' : list(s.alternatives.filter((service) => mayCompare(s.id, service)), 'or');
const example = (s) => ({
  app: app(s.id, s.name), against: comparison(s),
  hook: s.hook, action: s.action, outcome: s.outcome, tip: s.tip === privacyLabel(s) ? '' : s.tip, privacy: privacyLabel(s), license: s.license, legacy: s.deprecated,
});

/** Recordings of the narrator, copied under a name that changes with their contents. */
function narration(slug, written) {
  const lock = join(REPO, `content/families/${slug}.voice.json`);
  if (!existsSync(lock)) return null;
  const clips = {};
  for (const [id, clip] of Object.entries(JSON.parse(readFileSync(lock, 'utf8')).clips)) {
    const file = join(REPO, `content/families/${slug}/audio`, clip.file.split('/').at(-1));
    if (!existsSync(file)) continue;
    const bytes = readFileSync(file), name = `audio/${slug}/${id}.${createHash('sha256').update(bytes).digest('hex').slice(0, 10)}.m4a`;
    written.set(name, bytes);
    clips[id] = { file: name, ms: clip.durationMs, words: clip.words };
  }
  return Object.keys(clips).length ? clips : null;
}

/** Which place each stop of a tour shows, and how: webgpu/stage/<place>.json. The small things it adds are in the home's own file, see build-homes.mjs. */
const stageOf = (id) => { const file = join(APP, 'stage', `${id}.json`); return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).stops : {}; };
/** The camera a stop was given for its place, or else the one its story asks for. Things on a seat or a shelf cannot be seen from behind it. */
const cameraFor = (stop, { from, ...rest }) => stop?.camera ?? { ...rest, ...(from && !(from === 'behind' && stop?.set?.length) && { from }) };
/** Where the camera stands at each stop: scripts/cameras.json, see aim-tours.mjs. A stop that is not in it is looked for by the player. */
const cameras = existsSync(join(APP, 'scripts/cameras.json')) ? JSON.parse(readFileSync(join(APP, 'scripts/cameras.json'), 'utf8')) : {};
/** The first two stops of a family are the same in every home. */
const ARRIVAL = { 'ftue-delivery': { at: 'front-door', camera: { framing: 'medium' } }, 'ftue-unbox': { at: 'core', camera: { framing: 'close' } } };

const KINDS = { ftue: 'setup', room: 'room', outside: 'outside', outro: 'end' };
/** What the five homes with something to try let a visitor do. */
const TRIES = { aurora: 'movie-night', lakecabin: 'camera', mesamariposa: 'record', 'studio-loft': 'proofs', seraphine: 'receipts' };
const NEXT = { aurora: 'core', lakecabin: 'core', mesamariposa: 'hub', 'studio-loft': 'core', seraphine: 'stick' };

function familyStory(home, written) {
  const { family, feature } = home, told = fitting(home, family.file.beats), here = new Set(told.beats.map((b) => b.chapter)), file = { ...family.file, beats: told.beats, chapters: family.file.chapters.filter((c) => !designs[home.id] || here.has(c.id)) }, stage = { ...Object.fromEntries(Object.entries(stageOf(home.id)).filter(([beat]) => !told.stale.has(beat))), ...ARRIVAL }, kind = new Map(file.chapters.map((c) => [c.id, KINDS[c.kind]])), clips = narration(family.slug, written), stories = storiesIn(home.id);
  const own = (person) => {
    const rooms = file.chapters.filter((c) => c.kind === 'room' || c.kind === 'outside').map((c) => ({ id: c.id, beats: file.beats.filter((b) => b.chapter === c.id && b.member === person) }));
    return (rooms.reduce((best, r) => (r.beats.length > best.beats.length ? r : best), rooms[0]).beats[0] ?? file.beats.find((b) => b.member === person))?.id;
  };
  return {
    id: family.slug, kind: 'family', place: home.id, placeName: home.name, title: family.label, label: disclosure('fictional-family'),
    tagline: family.tagline, about: family.story, address: family.address, page: `family/${family.slug}`,
    people: family.people.map((p) => ({ id: p.id, name: p.name, age: p.age, role: p.role, work: p.work, bio: p.bio, colour: Number(p.colour.replace(/\D/g, '')) || 1, start: own(p.id), agent: p.agent && { runtime: p.agent.runtime, job: p.agent.job, limits: p.agent.limits } })),
    chapters: file.chapters.map((c) => ({ id: c.id, title: c.title, kind: KINDS[c.kind] })),
    beats: file.beats.map((b) => {
      const speaker = b.say && file.members.find((m) => m.id === b.say.speaker), { apps, against, tags } = chips(b), { popup, detail } = b;
      return {
        id: b.id, chapter: b.chapter, person: b.member, title: tidy(popup.title), body: tidy(popup.body), note: tidy(popup.note), steps: popup.phone && { title: popup.phone.header, rows: popup.phone.rows },
        apps, against, tags, quote: speaker && { by: speaker.companion ? `${speaker.name}’s agent` : speaker.name, text: tidy(b.say.text) },
        more: detail && { before: tidy(detail.before), after: tidy(detail.after), steps: detail.steps?.map(tidy), fact: tidy(detail.fact) },
        anchor: b.anchor, place: stage[b.id]?.at, camera: { ...cameraFor(stage[b.id], Object.fromEntries(Object.entries(b.camera ?? {}).filter(([, v]) => v !== 'auto'))), at: cameras[family.slug]?.[b.id] }, hour: stage[b.id]?.hour, wakes: b.emphasis?.wake === true, seconds: b.minSeconds,
        examples: kind.get(b.chapter) === 'setup' ? [] : stories.filter((s) => s.beat === b.id).map(example),
        activity: feature?.beat === b.id ? { id: TRIES[home.id], question: feature.question, action: feature.action, payoff: feature.payoff, next: NEXT[home.id] } : undefined,
      };
    }),
    closing: tidy(file.closing.body),
    fine: [disclosure('scripted-scenes'), ...(clips ? [disclosure('synthetic-voice')] : []), disclosure('stylised-art')],
    small: ['fictional-family', 'scripted-scenes', 'stylised-art', 'launch-not-offer', 'not-frontier', 'internet-steps', 'attribution-agents', 'names-logos-owners'].map(disclosure), clips,
  };
}

/** Stops of an office's tour at each desk; the rest of its stories are in the list. */
const PER_DESK = 3;
function officeStory(office) {
  const { stories: all, stage } = fittingOffice(office, questionsIn(office.id)), desks = Object.keys(stationNames).filter((id) => all.some((s) => s.beat === id));
  return {
    id: office.id, kind: 'office', place: office.id, placeName: office.name, title: office.name, label: disclosure('fictional-company'),
    tagline: `${office.look}.`, about: 'Every stop is one small job, and the app from the Companion Hub store that does it.', page: `workplace?space=${office.id}`, people: [],
    chapters: desks.map((id) => ({ id, title: stationNames[id], kind: 'room' })),
    beats: desks.flatMap((id) => all.filter((s) => s.beat === id).map((s, i) => ({
      id: `${id}-${s.id}`, chapter: id, title: s.hook, body: s.outcome, note: s.tip, apps: [app(s.id, s.name)], against: example(s).against, tags: [],
      anchor: { role: id, nth: i % PER_DESK }, place: stage[`${id}-${s.id}`]?.at, camera: { ...cameraFor(stage[`${id}-${s.id}`], { framing: i === 0 ? 'wide' : 'medium' }), at: cameras[office.id]?.[`${id}-${s.id}`] }, hour: stage[`${id}-${s.id}`]?.hour, aside: i >= PER_DESK, examples: [example(s)],
    }))),
    closing: 'Start with one job your team rents a service for today.', fine: [disclosure('scripted-scenes'), disclosure('stylised-art')],
    small: ['fictional-company', 'scripted-scenes', 'stylised-art', 'launch-not-offer', 'not-frontier', 'apps-availability', 'names-logos-owners'].map(disclosure), clips: null,
  };
}

// A place whose design has room for its life tells that; the others keep their story of before. LIVES=all tells every life, whatever its home: for work and for tests, and nothing to be committed.
const { lifeAt, everyLife, lacking, lives } = await load('site/data/lives.ts'), { tell } = await load('scripts/lives/tell.ts'), walks = existsSync(join(APP, 'scripts/lives/walks.json')) ? JSON.parse(readFileSync(join(APP, 'scripts/lives/walks.json'), 'utf8')) : {};
/** The story of a place out of content/lives; null where it is not shown yet. */
function lifeStory({ id, name }, page) {
  const life = lifeAt(id);
  if (!life) return null;
  const { story, missing } = tell(life, { places: (life.kind === 'family' ? placesOf : officePlaces)(id), cameras: cameras[life.slug], walk: walks[life.slug], placeName: name, page, app, print: disclosure, anywhere: everyLife });
  for (const what of missing) console.log(`${id}: no place for ${what}`);
  return story;
}
for (const life of lives.values()) { const lost = designs[life.place] && !lifeAt(life.place) ? lacking(life) : null; if (lost?.length) console.log(`${life.place}: its life waits for a place for ${lost.join(', ')}. Until then the story of before is told.`); }

const { items, siteItems, zones, zoneRooms, rooms, kindNames, home } = json('content/story/roles.json');
const written = new Map(), stories = [...homes.map((h) => lifeStory(h, `family/${h.family.slug}`) ?? familyStory(h, written)), ...offices.map((o) => lifeStory(o, `workplace?space=${o.id}`) ?? officeStory(o))];
// Give the short app tours the same editorial treatment as a walk through a year.
// The visitor can still jump to every stop. Keep the original order, IDs, camera
// and narration, including the first stop for each member of the household.
const appTours = json('webgpu/scripts/lives/app-tours.json');
for (const story of stories) {
  if (!story.life) {
    const edit = appTours[story.place];
    if (!edit) throw new Error(`Missing app tour for ${story.place}`);
    const { walk, tagline, about, closing, tasks } = edit;
    for (const id of walk) {
      if (!story.beats.some(b => b.id === id)) throw new Error(`Missing stop ${story.place}/${id}`);
    }
    Object.assign(story, { tagline, about, closing });
    // The tour and stage scripts can give the same character different careers.
    // Name the task the visitor will join instead of assigning two job titles.
    for (const person of story.people ?? []) {
      if (!tasks?.[person.id]) throw new Error(`Missing task for ${story.place}/${person.id}`);
      person.work = tasks[person.id];
    }
    const keep = new Set(['ftue-delivery', 'ftue-hello', 'outro-street', ...walk, ...(story.people ?? []).map(p => p.start)]);
    for (const beat of story.beats) {
      if (beat.wakes || beat.activity) continue;
      // The office's default first three questions per station may give way to
      // a more telling example from farther down the same list.
      beat.aside = !keep.has(beat.id);
    }
  }
  written.set(`${story.id}.json`, JSON.stringify(lean(story)));
}
// A stop with no app example (notably a captioned walk) still needs the Hub disclosure.
// Fill those gaps once, using the same availability and comparison checks as the site.
const uncovered = new Set(stories.flatMap((s) => s.beats.flatMap((b) => (b.apps ?? []).filter((a) => !b.examples?.some((e) => e.app.id === a.id)).map((a) => a.id))));
const labels = Object.fromEntries([...uncovered].sort().map((id) => {
  const listing = listings.get(id);
  if (!listing) throw new Error(`No current Hub listing for ${id}`);
  return [id, lean({ privacy: privacyLabel(listing), against: comparison(listing) })];
}));
written.set('index.json', JSON.stringify({
  places: stories.map((s) => ({ id: s.place, name: s.placeName, kind: s.kind, story: s.id, title: s.title })), roles: { items, siteItems, zones, zoneRooms, rooms, kindNames, home },
  links: { site: links.site, core: links.core, download: links.download, docs: links.docs, store: links.store, stick: links.stick },
  access: { checkedOn, labels, alternatives: links.alternatives, store: links.store },
}));

// One read returns only the requested fields. Keep an empty apps list when
// the resident's app is the only eligible listing for this service.
const { jobs } = await load('src/harbour/uncloud.ts'), tools = new Map();
const packages = json('content/story/catalog-apps.json');
const catalogDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(packages.meta.generated));
for (const { slug: id, app, service } of Object.values(jobs)) {
  const listing = listings.get(id);
  const eligible = (s) => !s.deprecated && s.alternatives.includes(service) && mayCompare(s.id, service);
  if (!listing || listing.name !== app || !eligible(listing)) throw new Error(`No current Hub comparison for ${id} and ${service}`);
  const apps = [...listings.values()].filter((s) => s.id !== id && eligible(s)).slice(0, 6).map(({ id, name }) => ({ id, name }));
  tools.set(`${id}-privacy.json`, JSON.stringify({ id, checkedOn, privacy: privacyLabel(listing) }));
  tools.set(`${id}-alternatives.json`, JSON.stringify({ id, checkedOn, service, apps }));
  // The shared price line applies only to free listings. Never carry that
  // claim forward silently if Hub changes the package's pricing model.
  if (listing.model !== 'free' || listing.price !== 0) throw new Error(`Review the Hub price for ${id}`);
  tools.set(`${id}-costs.json`, JSON.stringify({ id, checkedOn, priceLine, costNote }));
  const pkg = packages.apps.find(row => row.id === id);
  if (!pkg || pkg.name !== app || !pkg.version || !pkg.archs?.length) throw new Error(`Incomplete package details for ${id}`);
  const hardware = pkg.caveats.filter(item => item.kind === 'hardware').map(item => item.text);
  tools.set(`${id}-setup.json`, JSON.stringify({ id, checkedOn: catalogDate, version: pkg.version, archs: pkg.archs, hardware }));
}

const check = process.argv.includes('--check');
for (const [folder, files] of [['stories', written], ['quay-tools', tools]]) {
  const out = join(APP, 'public', folder);
  const obsolete = existsSync(out) ? readdirSync(out, { recursive: true }).map(String).filter((name) => /\.(json|m4a)$/.test(name) && !files.has(name)) : [];
  if (check) {
    const stale = [...files].filter(([name, data]) => !existsSync(join(out, name)) || !readFileSync(join(out, name)).equals(Buffer.from(data))).map(([name]) => name);
    if (stale.length || obsolete.length) { console.error(`Stale in public/${folder}: ${[...stale, ...obsolete].join(', ')}. Run scripts/build-stories.mjs.`); process.exit(1); }
  } else {
    for (const name of obsolete) rmSync(join(out, name));
    for (const [name, data] of files) { mkdirSync(join(out, name, '..'), { recursive: true }); writeFileSync(join(out, name), data); }
  }
}
if (check) console.log(`${written.size + tools.size} files are current`);
else console.log(`${homes.length} families and ${offices.length} offices in public/stories, ${Math.round([...written.values()].reduce((sum, d) => sum + d.length, 0) / 1024)} kB. ${tools.size} files in public/quay-tools`);
