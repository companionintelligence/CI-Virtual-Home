// Checks the lives in content/lives against the format in its README.md, the data of the stories and each other:
// node webgpu/scripts/check-lives.mjs [slug]... prints the faults by file and ends with 1 if there are any.
// Without a slug it checks fleet.json and every life that exists; a life that is asked for must exist.
// It also says what has to wait because the store does not offer its app today (content/story/store-now.json). That is no fault: the scene stays written.
import './help.mjs';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { XR_APPS, appsOf, asOffered, mayShow, storeDay } from '../../assets/story/store-now.mjs';

const ROOT = new URL('../..', import.meta.url).pathname, LIVES = 'content/lives/', STORY = 'content/story/';
const read = (file) => JSON.parse(readFileSync(ROOT + file, 'utf8')), by = (list, key = 'id') => new Map((list ?? []).map((x) => [x[key], x]));

const { families, apart = [] } = read(`${STORY}casting.json`), casting = by([...families, ...apart], 'slug'), offices = by(read(`${STORY}office-cast-plan.json`).companies, 'slug');
const archetypes = new Set(Object.keys(read(`${STORY}personas.json`).archetypes)), names = by(read('webgpu/public/homes/index.json'));
const apps = by(read(`${STORY}catalog-apps.json`).apps), services = by(read(`${STORY}services.json`).services);
const phrases = read(`${STORY}claims.json`).bannedPhrases.filter((p) => p.severity === 'error').map((p) => ({ id: p.id, test: new RegExp(p.pattern, p.flags), fix: p.fix }));

// Wearables are left out on purpose: claims.json, f-devices.
const XR = Object.keys(XR_APPS);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SOFTWARE = 'builder', CLAN = 'brennan';

// These rules of claims.json hold in every text; the others only where a visitor reads what the software does.
const ALWAYS = new Set(['dash-em-en', 'dash-double-hyphen', 'exclamation', 'emoji', 'buzz-core', 'buzz-ai-powered', 'vocab-chatbot', 'vocab-digital-memory', 'vocab-portal', 'vocab-repo-names', 'vocab-casing', 'vocab-casing-account',
  'vocab-casing-agents', 'vocab-retired-names', 'num-dollar', 'sec-absolute', 'sec-never-leaves', 'cap-open-source-companion', 'fake-social-proof', 'internal-ids']);
const escaped = (list) => list.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), known = [...services.values()].filter((s) => !s.flags.includes('ordinary-word')).map((s) => s.name);
const everywhere = [
  { id: 'beta', test: /\bbeta\b/i, fix: 'leave the word out' },
  { id: 'replaces', test: /\breplaces\b/i, fix: 'a pair is "<app>, alternative to <service>"; elsewhere take another verb' },
  { id: 'price', test: /[$€£¥]|\b(?:euros?|dollars?|pounds|quid|pence|cents)\b/i, fix: 'no prices: say what else the money would have been' },
  { id: 'straight-quote', test: /['"]/, raw: true, fix: 'write ’ and “ ”' },
  // One word may be an ordinary word at the start of a sentence, so it counts only inside one.
  { id: 'service-name', test: new RegExp(`\\b(?:${escaped(known.filter((n) => n.includes(' ')))})(?!\\w)|(?<=[a-z,;:] )(?:${escaped(known.filter((n) => !n.includes(' ')))})(?!\\w)`), fix: 'the ids say which service it was; the text says "the rented drive"' },
  ...phrases.filter((p) => ALWAYS.has(p.id)),
];
const claims = phrases.filter((p) => !ALWAYS.has(p.id));

const CODES = new Set(['slug', 'place', 'displayName', 'kind', 'id', 'room', 'who', 'whose', 'for', 'beside', 'app', 'service', 'agent', 'approval', 'runtime', 'archetype', 'from', 'to', 'month', 'turn', 'product']);
const words = (s) => s.trim().split(/\s+/).length, isObject = (x) => typeof x === 'object' && x !== null && !Array.isArray(x), a16 = (p) => p.age >= 16;
const clock = (t) => (/^(?:[01]\d|2[0-3]):[0-5]\d$|^24:00$/.test(t ?? '') ? Number(t.slice(0, 2)) * 60 + Number(t.slice(3)) : NaN), hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

const report = new Map(), notes = new Map(), looked = read(`${STORY}store-now.json`).apps, waiting = [];
const teller = (file) => { report.set(file, []); return (where, what) => report.get(file).push(where ? `${where}: ${what}` : what); };

/** All texts of a value with the way to them, without ids and other codes. */
function* texts(value, way = '') {
  if (typeof value === 'string') yield [way, value];
  else if (Array.isArray(value)) for (const [i, v] of value.entries()) yield* texts(v, `${way}.${v?.id ?? v?.slug ?? v?.from ?? i}`);
  else if (isObject(value)) for (const [k, v] of Object.entries(value)) if (!CODES.has(k)) yield* texts(v, way ? `${way}.${k}` : k);
}

/** Reports forbidden words. All texts are tried at once first, which is much faster than one by one. */
function wording(found, rules, say) {
  const plain = found.map(([way, t]) => [way, t, t.replace(/[’‘]/g, "'").replace(/[“”]/g, '"')]), all = plain.map((x) => x[2]).join('\n\n'), raw = plain.map((x) => x[1]).join('\n\n');
  for (const rule of rules) {
    if (!rule.test.test(rule.raw ? raw : all)) continue;
    for (const [way, t, p] of plain) {
      const hit = (rule.raw ? t : p).match(rule.test);
      if (hit) say(way, `"${hit[0].trim().slice(0, 60)}" (${rule.id})${rule.fix ? `, ${rule.fix}` : ''}`);
    }
  }
}

/** Reads a file of lives, or says where its JSON breaks. */
function load(file, say) {
  const source = readFileSync(ROOT + file, 'utf8');
  try { return JSON.parse(source); } catch (error) {
    const at = Number(/position (\d+)/.exec(error.message)?.[1] ?? NaN);
    say('', `is not JSON${Number.isNaN(at) ? '' : `, line ${source.slice(0, at).split('\n').length}`}: ${error.message.slice(0, 160)}`);
    return null;
  }
}

/** Several people write here at once, so half a file is normal: what should be a list of objects and is not, is reported and emptied. */
function settle(life, say) {
  const lists = (owner, keys, way) => { for (const k of keys) if (owner[k] !== undefined && !(Array.isArray(owner[k]) && owner[k].every(isObject))) { say(way + k, 'is missing or not a list of objects'); owner[k] = []; } };
  lists(life, ['people', 'things', 'scenes', 'userStories'], '');
  for (const [k, keys] of [['home', ['rooms']], ['hours', ['weekday', 'weekend', 'friday']], ['thread', ['beats']], ['object', []]]) if (isObject(life[k])) lists(life[k], keys, `${k}.`); else if (life[k] !== undefined) { say(k, 'is missing or not an object'); life[k] = {}; }
}

function checkFleet(fleet, say) {
  const jobs = new Map(), tally = new Map(), same = { object: new Map(), thread: new Map(), tone: new Map() }, developers = new Set();
  for (const [kind, plans] of [['families', casting], ['companies', offices]]) {
    const entries = by(fleet[kind], 'slug');
    for (const slug of plans.keys()) if (!entries.has(slug)) say(kind, `${slug} is missing`);
    for (const [slug, e] of entries) {
      const plan = plans.get(slug), members = by(plan?.members), people = by(e.people);
      if (!plan) { say(slug, `is not in ${kind === 'families' ? 'casting.json' : 'office-cast-plan.json'}`); continue; }
      if (e.place !== plan.house) say(slug, `place is ${e.place}, today it is ${plan.house}`);
      const name = kind === 'families' ? names.get(e.place)?.name ?? e.displayName : plan.name;
      if (e.displayName !== name) say(slug, `displayName is "${e.displayName}", the site says "${name}"`);
      for (const id of members.keys()) if (!people.has(id)) say(slug, `${id} is missing`);
      for (const [field, seen] of Object.entries(same)) { if (!e[field]) say(slug, `${field} is missing`); else if (seen.has(e[field])) say(slug, `the same ${field} as ${seen.get(e[field])}`); else seen.set(e[field], slug); }
      for (const field of ['why at home', 'changed']) if (!e[field]) say(slug, `"${field}" is missing`);
      for (const [id, p] of people) {
        const m = members.get(id), who = `${slug}.${id}`, one = slug.startsWith(CLAN) ? `${CLAN}.${id}` : who;
        if (!m) { say(who, 'is not in the cast of today'); continue; }
        if (p.name !== m.name) say(who, `name is ${p.name}, today it is ${m.name}`);
        if (m.age !== undefined && p.age !== m.age) say(who, `age is ${p.age}, today it is ${m.age}`);
        if (p.age < 4 ? p.archetype !== null : !archetypes.has(p.archetype)) say(who, `archetype ${p.archetype} is not in personas.json${p.age < 4 ? ' (null under four)' : ''}`);
        for (const field of ['job', 'passion', 'contradiction', 'tie']) if (!p[field]) say(who, `${field} is missing`);
        if (p.tie && ![...people.values()].some((q) => q !== p && p.tie.startsWith(`${q.name}: `))) say(who, 'tie does not begin with the name of somebody else here');
        const twin = jobs.get(p.job);
        if (twin && twin !== one) say(who, `the same job as ${twin}`);
        jobs.set(p.job, one);
        if (p.age < 18) continue;
        if (!tally.has(p.archetype)) tally.set(p.archetype, new Set());
        tally.get(p.archetype).add(one);
        if (p.archetype === SOFTWARE) developers.add(one);
      }
    }
  }
  if (tally.size < 20) say('', `${tally.size} archetypes among the adults, wanted 20 or more`);
  for (const [type, who] of tally) if (who.size > 8) say('', `${who.size} adults are ${type}, at most 8`);
  if (developers.size > 3) say('', `${developers.size} adults write software for a living, at most 3`);
  for (const [i, c] of (fleet.crossings ?? []).entries()) for (const slug of c.who) if (!casting.has(slug) && !offices.has(slug)) say(`crossings.${i}`, `${slug} is unknown`);
  if (MONTHS.some((m, i) => fleet.calendar?.[i]?.month !== m)) say('calendar', 'does not run from January to December');
  wording([...texts(fleet)], everywhere, say);
}

function checkLife(life, entry, company, say) {
  const { slug } = entry, plan = (company ? offices : casting).get(slug), story = `content/families/${slug}.json`;
  const text = (where, value, min, max) => {
    if (typeof value !== 'string' || !value.trim()) return say(where, 'text is missing');
    const n = words(value);
    if (n < min || n > max) say(where, `${n} words, wanted ${min} to ${max}`);
  };
  const list = (where, value, min, max) => {
    if (!Array.isArray(value)) { say(where, 'a list is missing'); return []; }
    if (value.length < min || value.length > max) say(where, `${value.length} entries, wanted ${min} to ${max}`);
    return value;
  };
  const keys = (where, value, wanted, extra = []) => {
    if (!isObject(value)) { say(where, 'is missing'); return false; }
    for (const k of wanted) if (!(k in value)) say(where, `"${k}" is missing`);
    for (const k of Object.keys(value)) if (!wanted.includes(k) && !extra.includes(k)) say(where, `"${k}" is not part of the format`);
    return true;
  };
  const single = (where, items) => { const seen = new Set(); for (const { id } of items) { if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id ?? '')) say(where, `the id "${id}" is not plain`); if (seen.has(id)) say(where, `the id ${id} occurs twice`); seen.add(id); } return seen; };

  keys('', life, ['v', 'slug', 'place', 'kind', 'logline', 'story', 'object', 'thread', 'people', 'home', 'things', 'hours', 'scenes', 'userStories']);
  for (const [k, v] of [['v', 1], ['slug', slug], ['place', entry.place], ['kind', company ? 'company' : 'family']]) if (life[k] !== v) say(k, `is ${JSON.stringify(life[k])}, wanted ${JSON.stringify(v)}`);
  text('logline', life.logline, 12, 40);
  text('story', life.story, 180, 260);

  // People: as in the cast, with the companions of today.
  const cast = by(entry.people), people = by(life.people), runtimes = existsSync(ROOT + story) ? new Map(read(story).members.map((m) => [m.id, m.companion ?? {}])) : by(plan.members);
  const person = (where, id) => { if (!people.has(id)) say(where, `${id} is nobody here`); return people.get(id); };
  single('people', life.people ?? []);
  for (const id of cast.keys()) if (!people.has(id)) say('people', `${id} is missing`);
  for (const [id, p] of people) {
    const w = `people.${id}`, c = cast.get(id), today = by(plan.members).get(id);
    if (!c || !today) { say(w, `is not in ${company ? 'office-cast-plan.json' : 'casting.json'}`); continue; }
    keys(w, p, ['id', 'name', 'age', 'role', 'archetype', 'look', 'past', 'job', 'loves', 'avoids', 'habits', 'worry', 'wish', 'with', 'says', 'before', 'companion']);
    for (const k of ['name', 'age', 'archetype']) if (p[k] !== c[k]) say(w, `${k} is ${p[k]}, fleet.json says ${c[k]}`);
    const baby = c.age < 4;
    text(`${w}.role`, p.role, 1, 14);
    if (keys(`${w}.look`, p.look, ['build', 'hair', 'clothes', 'carries', 'moves'])) for (const [k, v] of Object.entries(p.look)) text(`${w}.look.${k}`, v, 2, 45);
    text(`${w}.past`, p.past, baby ? 20 : 60, 110);
    if (baby) { if (p.job !== null) say(`${w}.job`, 'is null under four'); } else if (keys(`${w}.job`, p.job, ['title', 'at', 'since', 'week', 'tools', 'people', 'hard', 'proud'])) {
      for (const [k, min, max] of [['title', 1, 12], ['at', 1, 25], ['since', 1, 25], ['week', 35, 110], ['people', 8, 50], ['hard', 8, 50], ['proud', 8, 50]]) text(`${w}.job.${k}`, p.job[k], min, max);
      list(`${w}.job.tools`, p.job.tools, 3, 9);
    }
    for (const k of ['loves', 'avoids', 'habits']) for (const [i, v] of list(`${w}.${k}`, p[k], baby ? 1 : 3, 8).entries()) text(`${w}.${k}.${i}`, v, 1, 25);
    if (!baby || p.worry !== null) text(`${w}.worry`, p.worry, 4, 45);
    if (!baby || p.wish !== null) text(`${w}.wish`, p.wish, 4, 45);
    for (const v of list(`${w}.with`, p.with, 1, 12)) { if (v.id === id) say(`${w}.with`, `${id} with themselves`); person(`${w}.with`, v.id); text(`${w}.with.${v.id}`, v.how, 8, 50); }
    for (const [i, v] of list(`${w}.says`, p.says, baby ? 1 : 3, 5).entries()) text(`${w}.says.${i}`, v, 1, 25);
    if (p.before !== null) text(`${w}.before`, p.before, 40, 120); else if (!company && a16(c)) say(`${w}.before`, 'is missing: from sixteen on everybody at home has one');
    const own = p.companion, name = today.companion ?? null, { runtime } = runtimes.get(id) ?? {};
    if (!name || !a16(c)) { if (own !== null) say(`${w}.companion`, a16(c) ? 'has none today, so it is null' : 'nobody under 16 has a companion'); continue; }
    if (!keys(`${w}.companion`, own, ['name', 'runtime', 'character', 'does', 'never', 'dialogue'])) continue;
    if (own.name !== name) say(`${w}.companion`, `is called ${own.name}, today it is ${name}`);
    if (own.runtime !== runtime) say(`${w}.companion`, `runs on ${own.runtime}, today it is ${runtime}`);
    for (const [k, min, max] of [['character', 20, 70], ['does', 15, 70], ['never', 8, 50]]) text(`${w}.companion.${k}`, own[k], min, max);
    const lines = list(`${w}.companion.dialogue`, own.dialogue, 4, 6), voices = lines.map((l) => [p.name, name].find((n) => String(l).startsWith(`${n}: `)));
    for (const [i, l] of lines.entries()) { text(`${w}.companion.dialogue.${i}`, l, 2, 26); if (!voices[i]) say(`${w}.companion.dialogue.${i}`, `begins with neither "${p.name}: " nor "${name}: "`); }
    if (lines.length && new Set(voices).size < 2) say(`${w}.companion.dialogue`, 'only one of the two speaks');
  }
  if (company && [...people.values()].filter((p) => p.before).length < 3) say('people', 'at least three have a "before"');

  // The house: rooms that lie beside each other do so both ways, and one can walk through all of them.
  const home = life.home ?? {}, rooms = by(home.rooms), outside = ['garden'], isRoom = (where, id, ...more) => { if (!rooms.has(id) && !outside.includes(id) && !more.includes(id)) say(where, `there is no room "${id}"`); };
  keys('home', life.home, ['rooms', 'outside', 'arrival', 'changed', 'rituals', 'sounds', 'unfinished']);
  list('home.rooms', home.rooms, 4, 24);
  single('home.rooms', home.rooms ?? []);
  for (const [id, r] of rooms) {
    const w = `home.rooms.${id}`;
    keys(w, r, ['id', 'name', 'for', 'm2', 'beside', 'light', 'needs', 'feel']);
    text(`${w}.name`, r.name, 1, 8);
    for (const p of list(`${w}.for`, r.for, 1, 12)) person(`${w}.for`, p);
    if (!(r.m2 > 0 && r.m2 < 400)) say(`${w}.m2`, `is ${r.m2}`);
    for (const b of list(`${w}.beside`, r.beside, 1, 12)) if (!rooms.has(b)) say(`${w}.beside`, `there is no room "${b}"`); else if (!rooms.get(b).beside?.includes(id)) say(`${w}.beside`, `${b} does not say that it lies beside ${id}`);
    for (const k of ['light', 'needs', 'feel']) text(`${w}.${k}`, r[k], 2, 50);
  }
  const reached = new Set([...rooms.keys()].slice(0, 1));
  for (const id of reached) for (const b of rooms.get(id)?.beside ?? []) reached.add(b);
  for (const id of rooms.keys()) if (!reached.has(id)) say(`home.rooms.${id}`, 'cannot be reached from the first room');
  if (!company) { const sum = [...rooms.values()].reduce((s, r) => s + (r.m2 || 0), 0), now = plan.areaSqm; if (sum < now * 0.4 || sum > now * 1.5) say('home.rooms', `${Math.round(sum)} m2 in all, today it is ${now}: too far away`); }
  for (const k of ['outside', 'arrival', 'changed']) text(`home.${k}`, home[k], 15, 130);
  for (const k of ['rituals', 'sounds', 'unfinished']) for (const [i, v] of list(`home.${k}`, home[k], 2, 8).entries()) text(`home.${k}.${i}`, v, 2, 45);

  // Things. The first of them is the object everybody remembers.
  const things = by(life.things), first = life.things?.[0];
  list('things', life.things, 18, 30);
  single('things', life.things ?? []);
  for (const [id, t] of things) {
    const w = `things.${id}`;
    keys(w, t, ['id', 'thing', 'room', 'at', 'whose', 'why', 'use'], ['carried']);
    for (const [k, min, max] of [['thing', 7, 50], ['at', 2, 30], ['why', 4, 50], ['use', 3, 35]]) text(`${w}.${k}`, t[k], min, max);
    isRoom(`${w}.room`, t.room);
    if (t.whose !== 'all' && t.whose !== 'guest') person(`${w}.whose`, t.whose);
  }
  if (keys('object', life.object, ['thing', 'room', 'why'])) {
    text('object.thing', life.object.thing, 3, 45);
    text('object.why', life.object.why, 20, 80);
    isRoom('object.room', life.object.room);
    if (first && first.room !== life.object.room) say('object', `stands in ${life.object.room}, but the first of the things, ${first.id}, in ${first.room}: the object comes first`);
  }
  const placed = (where, id, room) => { const t = things.get(id); if (t && !t.carried && t.room !== room) say(where, `${id} is in ${t.room}, not in ${room}`); };

  if (keys('thread', life.thread, ['question', 'beats'])) {
    text('thread.question', life.thread.question, 8, 45);
    const beats = list('thread.beats', life.thread.beats, 6, 8);
    let last = 0;
    for (const [i, b] of beats.entries()) {
      keys(`thread.beats.${i}`, b, ['month', 'what'], ['turn']);
      text(`thread.beats.${i}`, b.what, 12, 60);
      const m = MONTHS.indexOf(b.month);
      if (m < 0) say(`thread.beats.${i}`, `"${b.month}" is not a month`); else if (m < last) say(`thread.beats.${i}`, `${b.month} comes after ${MONTHS[last]}`); else last = m;
      if (b.turn !== undefined && b.turn !== 'wrong' && b.turn !== 'funny') say(`thread.beats.${i}`, `turn is "${b.turn}", wanted "wrong" or "funny"`);
    }
    for (const turn of ['wrong', 'funny']) if (!beats.some((b) => b.turn === turn)) say('thread.beats', `none has "turn": "${turn}"`);
  }

  // Hours: in order, nobody in two places at once, nobody lost.
  const days = company ? { weekday: [16, 26], friday: [12, 20] } : { weekday: [16, 26], weekend: [12, 20] }, [open, close] = company ? [540, 1020] : [420, 1320];
  keys('hours', life.hours, Object.keys(days));
  for (const [day, [min, max]] of Object.entries(days)) {
    const rows = list(`hours.${day}`, life.hours?.[day], min, max), spans = new Map([...people.keys()].map((id) => [id, []]));
    let last = 0;
    for (const r of rows) {
      const w = `hours.${day}.${r.from}`, from = clock(r.from), to = clock(r.to);
      keys(w, r, ['from', 'to', 'who', 'room', 'at', 'doing'], ['says']);
      if (!(from < to)) { say(w, `${r.from} to ${r.to} is not a stretch of time`); continue; }
      if (from < last) say(w, 'is out of order');
      last = from;
      isRoom(w, r.room, 'away');
      text(`${w}.at`, r.at, 1, 14);
      if (/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(r.at ?? '') && !things.has(r.at)) say(w, `there is no thing "${r.at}"`); else placed(w, r.at, r.room);
      text(`${w}.doing`, r.doing, 2, 28);
      if (r.says !== undefined) text(`${w}.says`, r.says, 1, 18);
      for (const id of list(`${w}.who`, r.who, 1, 12)) if (person(w, id)) spans.get(id).push([from, to, r.room]);
    }
    for (const [id, own] of spans) {
      let until = open;
      own.sort((a, b) => a[0] - b[0]);
      for (const [i, [from, to, room]] of own.entries()) {
        if (i && from < own[i - 1][1]) say(`hours.${day}`, `${id} is in ${own[i - 1][2]} and in ${room} at ${hhmm(from)}`);
        if (from > until && until < close) say(`hours.${day}`, `where is ${id} from ${hhmm(until)} to ${hhmm(Math.min(from, close))}?`);
        until = Math.max(until, to);
      }
      if (until < close) say(`hours.${day}`, `where is ${id} from ${hhmm(until)} to ${hhmm(close)}?`);
    }
  }

  // Scenes.
  const scenes = list('scenes', life.scenes, 16, 22), used = new Map(), prepared = new Set();
  single('scenes', scenes);
  for (const s of scenes) {
    const w = `scenes.${s.id}`, app = apps.get(s.app), service = services.get(s.service), who = list(`${w}.who`, s.who, 1, 12).map((id) => person(w, id)).filter(Boolean);
    keys(w, s, ['id', 'title', 'when', 'who', 'room', 'at', 'happens', 'app', 'service', 'why', 'agent', 'approval', 'xr']);
    text(`${w}.title`, s.title, 1, 10);
    if (s.title?.length > 44) say(`${w}.title`, `${s.title.length} characters, at most 44`);
    if (/[.:;]$/.test(s.title ?? '')) say(`${w}.title`, 'ends with a stop');
    if (!/\b(?:[01]\d|2[0-3]):[0-5]\d\b/.test(s.when ?? '')) say(`${w}.when`, 'has no time of day, for the light: "07:20 on the first Monday in January"');
    isRoom(w, s.room);
    if (!things.has(s.at)) say(w, `there is no thing "${s.at}"`); else placed(w, s.at, s.room);
    text(`${w}.happens`, s.happens, 40, 80);
    if (s.app === null) { if (s.service !== null || s.why !== null) say(w, 'without an app, service and why are null'); } else {
      if (!app) say(w, `the app "${s.app}" is not in catalog-apps.json`); else if (app.storySafe === 'avoid') say(w, `${s.app} is not for stories`);
      used.set(s.app, (used.get(s.app) ?? 0) + 1);
      text(`${w}.why`, s.why, 5, 50);
      if (app?.ai === 'chat' && !who.some(a16)) say(w, `${s.app} talks with a language model: somebody of 16 or more is there`);
      if (s.service !== null) {
        if (!service) say(w, `the service "${s.service}" is not in services.json`);
        else if (service.storyStatus !== 'ok' || service.alternativeToForm !== 'ok' || service.flags.some((f) => f === 'stale' || f === 'story-excluded')) say(w, `${s.service} may not be named in a story`);
        else if (!service.storyApps?.includes(s.app)) say(w, `${s.app} is no alternative to ${s.service}; services.json has ${service.storyApps?.join(', ')}`);
      }
    }
    if (s.agent !== null) {
      const owner = person(w, s.agent);
      if (owner && !owner.companion) say(w, `${s.agent} has no companion that could prepare anything`);
      if (s.approval === null) say(w, 'an agent prepares, so somebody approves');
      prepared.add(s.agent);
    }
    if (s.approval !== null && !(person(w, s.approval)?.age >= 18)) say(w, `${s.approval} cannot approve: not an adult of this place`);
    if (s.xr !== null && keys(`${w}.xr`, s.xr, ['product', 'sees'])) {
      if (!XR.includes(s.xr.product)) say(`${w}.xr`, `"${s.xr.product}" is not one of ${XR.join(', ')}${/glass|watch|pendant|pin/i.test(s.xr.product ?? '') ? ' (wearables: claims.json, f-devices)' : ''}`);
      if (s.xr.product === 'Avatar' && !who.some(a16)) say(`${w}.xr`, 'an avatar talks with a language model: somebody of 16 or more is there');
      text(`${w}.xr.sees`, s.xr.sees, 10, 60);
    }
  }
  const bare = scenes.filter((s) => s.app === null).length, xr = scenes.filter((s) => s.xr).length;
  if (bare < 3) say('scenes', `${bare} without an app, wanted 3 or more: life is not a list of apps`);
  if (xr < 2 || xr > 4) say('scenes', `${xr} with xr, wanted 2 to 4`);
  for (const [app, n] of used) if (n > 2) say('scenes', `${app} occurs ${n} times, at most 2`);
  for (const [id, p] of people) if (p.companion && !prepared.has(id)) say('scenes', `${p.companion.name} (${id}) prepares nothing in any scene`);

  for (const [i, u] of list('userStories', life.userStories, 6, 9).entries()) {
    const w = `userStories.${i}`;
    keys(w, u, ['as', 'situation', 'want', 'so that', 'app', 'good']);
    for (const [k, min, max] of [['as', 2, 25], ['situation', 6, 60], ['want', 4, 45], ['so that', 3, 45], ['good', 5, 50]]) text(`${w}.${k}`, u[k], min, max);
    if (![...people.values()].some((p) => u.as?.includes(p.name))) say(`${w}.as`, 'names nobody of this place');
    if (!apps.has(u.app) || apps.get(u.app).storySafe === 'avoid') say(w, `the app "${u.app}" is not in catalog-apps.json or not for stories`);
  }

  wording([...texts(life)], everywhere, say);
  wording([...texts({ scenes: life.scenes, userStories: life.userStories, companions: (life.people ?? []).filter((p) => p.companion).map((p) => ({ id: p.id, does: p.companion.does, never: p.companion.never })) })], claims, say);
}

/** Below this a page looks empty and a walk is over before it has begun. */
const FEWEST = 12;
/** What of a life has to wait for the store, and what that leaves. */
function checkStore(life, file, say) {
  const out = [], note = (what) => out.push(`note: ${what}`), warn = (what) => out.push(`warning: ${what}`), today = asOffered(life);
  for (const [where, list] of [['scenes', life.scenes], ['userStories', life.userStories]]) for (const [i, s] of list.entries()) for (const id of appsOf(s)) if (!(id in looked)) say(`${where}.${s.id ?? i}`, `nobody has looked whether the store offers ${id}: pnpm run story:store`);
  const held = [...life.scenes, ...life.userStories].filter((s) => !mayShow(s));
  for (const s of held) { const apps = appsOf(s).filter((id) => !mayShow(id)); waiting.push(...apps); note(`${s.id ? `the scene ${s.id}` : `the user story of ${s.as}`} waits for ${apps.join(', ')}`); }
  if (today.scenes.length < FEWEST) warn(`${today.scenes.length} scenes can be shown, fewer than ${FEWEST}`);
  for (const p of life.people) if (!today.scenes.some((s) => s.who?.includes(p.id))) warn(`${p.name} (${p.id}) is in no scene that can be shown`);
  for (const p of life.people) if (p.companion && !today.scenes.some((s) => s.agent === p.id)) warn(`${p.companion.name} (${p.id}) prepares nothing that can be shown`);
  if (out.length) notes.set(file, out);
}

/** What occurs in two lives. Only pairs with a life that is being checked are reported, in that life. */
function checkAcross(lives, chosen) {
  const small = new Set(['with', 'from', 'that', 'this', 'have', 'been', 'their', 'which', 'into', 'over', 'under', 'than', 'they', 'them', 'only', 'made', 'every', 'where', 'there', 'when', 'still', 'about', 'after', 'before', 'other', 'half', 'across']);
  const plain = (s) => (s ?? '').toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\b(?:the|a|an)\b/g, ' ').replace(/\s+/g, ' ').trim(), core = (s) => new Set(plain(s).split(' ').filter((x) => x.length > 3 && !small.has(x)));
  const alike = (a, b, share) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n >= 3 && n / (a.size + b.size - n) >= share; };
  const all = [...lives].map(([slug, { life, say }]) => ({ slug, say, object: core(life.object?.thing), jobs: (life.people ?? []).filter((p) => p.age >= 18).map((p) => [p.id, plain(p.job?.title)]), titles: (life.scenes ?? []).map((s) => [s.id, plain(s.title)]), things: (life.things ?? []).map((t) => [t.id, core(t.thing)]) }));
  for (const [k, a] of all.entries()) {
    for (const [i, [id, t]] of a.titles.entries()) if (a.titles.findIndex((x) => x[1] === t) < i) a.say(`scenes.${id}`, 'the title occurs twice');
    for (const [i, [id, t]] of a.jobs.entries()) if (a.jobs.findIndex((x) => x[1] === t) < i) a.say(`people.${id}.job`, 'the title occurs twice');
    for (const b of all.slice(k + 1)) {
      if (!chosen.has(a.slug) && !chosen.has(b.slug)) continue;
      const both = (where, id, other, what) => { a.say(`${where}${id}`, `${what} ${b.slug}${other && `.${other}`}`); b.say(`${where}${other}`, `${what} ${a.slug}${id && `.${id}`}`); };
      if (alike(a.object, b.object, 0.45)) both('object', '', '', 'is much like the object of');
      for (const [id, t] of a.titles) for (const [other, u] of b.titles) if (t && t === u) both('scenes.', id, other, 'has the title of');
      if (a.slug.startsWith(CLAN) && b.slug.startsWith(CLAN)) continue;
      for (const [id, t] of a.jobs) for (const [other, u] of b.jobs) if (t && t === u) both('people.', id, other, 'has the same job as');
      for (const [id, t] of a.things) for (const [other, u] of b.things) if (alike(t, u, 0.6)) both('things.', id, other, 'is much like');
    }
  }
}

const wanted = process.argv.slice(2), fleetFile = `${LIVES}fleet.json`, sayFleet = teller(fleetFile), fleet = load(fleetFile, sayFleet);
if (fleet) {
  if (wanted.length === 0) checkFleet(fleet, sayFleet);
  const entries = new Map([...fleet.families.map((e) => [e.slug, { e, file: `${LIVES}${e.slug}.json`, company: false }]), ...fleet.companies.map((e) => [e.slug, { e, file: `${LIVES}companies/${e.slug}.json`, company: true }])]);
  for (const [folder, company] of [[LIVES, false], [`${LIVES}companies/`, true]]) {
    if (!existsSync(ROOT + folder)) continue;
    for (const f of readdirSync(ROOT + folder)) if (f.endsWith('.json') && f !== 'fleet.json' && entries.get(f.slice(0, -5))?.company !== company) teller(folder + f)('', 'belongs to nobody in fleet.json');
  }
  const lives = new Map(), chosen = new Set(), missing = [];
  for (const slug of wanted) if (!entries.has(slug)) teller(slug)('', 'is not in fleet.json');
  for (const [slug, { e, file, company }] of entries) {
    const asked = wanted.length === 0 || wanted.includes(slug);
    if (!existsSync(ROOT + file)) { if (wanted.includes(slug)) teller(file)('', 'does not exist yet'); else missing.push(slug); continue; }
    const say = asked ? teller(file) : () => {}, life = load(file, say);
    if (!isObject(life)) { if (life !== null) say('', 'is not an object'); continue; }
    settle(life, say);
    lives.set(slug, { life, say });
    if (!asked) continue;
    chosen.add(slug);
    try { checkLife(life, e, company, say); checkStore(life, file, say); } catch (error) { say('', `could not be checked to the end: ${error.message}`); }
  }
  checkAcross(lives, chosen);
  if (wanted.length === 0 && missing.length) console.log(`Not written yet (${missing.length}): ${missing.join(', ')}`);
}
const lines = [];
for (const [file, faults] of report) {
  if (faults.length > 0) { process.exitCode = 1; lines.push(`${file}: ${faults.length} fault${faults.length === 1 ? '' : 's'}`, ...faults.map((f) => `  ${f}`)); } else if (wanted.length === 0 || file !== fleetFile) lines.push(`${file}: no faults`);
  lines.push(...(notes.get(file) ?? []).map((n) => `  ${n}`));
}
if (waiting.length) lines.push(`Scenes and user stories that wait, by the store of ${storeDay}: ${[...new Set(waiting)].map((id) => `${waiting.filter((w) => w === id).length} for ${id}`).join(', ')}.`);
console.log(lines.join('\n'));
