// Writes public/companions/: for each home and office who its companions are and all that they say, and content/people/said.txt, which lists every sentence for a reader.
// Usage: node --no-warnings scripts/build-companions.mjs [--check]
import './help.mjs';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { runnerImport } from 'vite';

const APP = resolve(import.meta.dirname, '..'), REPO = resolve(APP, '..'), OUT = join(APP, 'public/companions'), SAID = join(REPO, 'content/people/said.txt');
const load = async (file) => (await runnerImport(join(APP, file), { configFile: false, root: APP, logLevel: 'error' })).module;
const json = (file) => JSON.parse(readFileSync(join(REPO, file), 'utf8'));
/** The lives of these people, where they are written down: they say when somebody is where. */
const { hoursOf } = await load('src/people/lives.ts'), lifeOf = (slug) => ['', 'companies/'].map((d) => join(REPO, 'content/lives', d, `${slug}.json`)).filter((f) => existsSync(f)).map((f) => JSON.parse(readFileSync(f, 'utf8')))[0] ?? null;
const { bans } = await load('site/data/claims.ts'), lines = json('content/people/lines.json'), own = json('content/people/own.json'), casting = json('content/story/casting.json'), teams = json('content/story/office-cast-plan.json').companies;
const stories = readdirSync(join(APP, 'public/stories')).filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => JSON.parse(readFileSync(join(APP, 'public/stories', f), 'utf8')));

const problems = [], said = [];
/** What only people say, and what the families must not say either: nobody here praises, recommends or thanks. */
const PRAISE = /\b(I love|we love|we use|since we|since I got|best|amazing|wonderful|perfect|recommend\w*|you should (buy|get)|worth it|I feel|I am happy|I am sorry|as a (father|mother|son|daughter))\b/i;
const sentences = (text) => text.split(/(?<=[.?])\s+/);
/** Holds what is said to the rules of the stories: their banned words, twenty-four words a sentence, no praise, and no apostrophe of a typewriter. */
function say(text, where) {
  for (const ban of bans) if (ban.test(text)) problems.push(`${where}: "${text}" meets ${ban}`);
  if (PRAISE.test(text)) problems.push(`${where}: "${text}" praises`);
  for (const s of sentences(text)) if (s.split(/\s+/).length > 24) problems.push(`${where}: "${s}" is longer than twenty-four words`);
  if (/['"\u2013\u2014]/.test(text)) problems.push(`${where}: "${text}" has a straight quotation mark or a dash`);
  if (/[{}]/.test(text)) problems.push(`${where}: "${text}" has a gap in it`);
  said.push([where, text]);
  return text;
}
const fill = (text, words) => text.replace(/\{(\w+)\}/g, (all, key) => words[key] ?? all).replace(/(^|[.?] )(the )/g, (_, before) => `${before}The `);
const pick = (list, seed) => list[seed % list.length];
const seedOf = (name) => [...name].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7);

/** Where a line is to be said: "work living: desk table" is a desk, or else a table, in a room to work in, or else to live in. */
const USES = new Set(['kitchen', 'dining', 'living', 'work', 'hall', 'garden', 'other']), THINGS = new Set(['counter', 'table', 'desk', 'sofa', 'chair', 'shelf', 'window', 'bench', 'plants']), HOLDS = new Set(['paper', 'book', 'mug', 'phone']);
function wish(at, where) {
  const [uses, things] = at.split(':').map((part) => part.trim().split(/\s+/));
  for (const [list, known] of [[uses, USES], [things ?? [], THINGS]]) for (const word of list) if (!known.has(word)) problems.push(`${where}: nobody knows a "${word}" to be at`);
  return { uses, things };
}

const files = new Map();
for (const story of stories) {
  const family = story.kind === 'family' ? [...casting.families, ...casting.apart ?? []].find((f) => f.slug === story.id) : null, team = story.kind === 'office' ? teams.find((t) => t.house === story.place) : null, office = team !== null && team !== undefined;
  const life = lifeOf(team?.slug ?? story.id), named = (id) => life?.people.find((p) => p.id === id)?.name, runtime = (id) => life?.people.find((p) => p.id === id)?.companion?.runtime;
  const people = family ? family.members.filter((m) => m.companion).map((m) => ({ id: m.id, name: m.name, companion: m.companion, room: m.room, level: m.level, runtime: runtime(m.id) }))
    : (team?.members ?? []).filter((m) => m.companion).map((m) => ({ id: m.id, name: named(m.id) ?? lines.officePeople[m.title], companion: m.companion, room: m.room, level: null, runtime: m.runtime }));
  if (people.length === 0) { problems.push(`${story.id}: nobody has a companion`); continue; }
  const household = story.title.replace(/^The /, 'the ').replace(/ of .*$/, ''), where = (p, what) => `${story.placeName} / ${p.companion} / ${what}`;
  // A guide in human form and a resident can stand in the same room.
  const residents = Object.values(json(`content/acts/${story.place}.json`).cast);
  const bodies = new Set(residents.filter(r => r.body).map(r => `rb-${r.body}`)), companions = people.map((p, i) => {
    if (family && family.members.find((m) => m.id === p.id).age < 18) problems.push(`${p.name} is too young for a companion`);
    const mine = own[`${team?.slug ?? story.id}/${p.id}`];
    if (!mine || !p.name || !p.runtime) { problems.push(`${story.id}: ${p.id} has no words of its own in content/people/own.json, or no name or runtime`); return null; }
    if (bodies.has(mine.body)) problems.push(`${story.id}: two characters with the body ${mine.body}`);
    bodies.add(mine.body);
    if (!mine.greeting?.includes(p.name) || !mine.greeting.includes(p.companion)) problems.push(`${story.id}: introduce ${p.companion} and ${p.name} in the greeting`);
    const words = { name: p.companion, person: p.name, household }, seed = (seedOf(p.companion) + i) >>> 0, q = lines.questions;
    const stop = ({ at, title, line, holds }, what) => { if (holds && !HOLDS.has(holds)) problems.push(`${where(p, what)}: nobody can hold a "${holds}"`); return { title: say(title, where(p, what)), line: say(line, where(p, what)), ...wish(at, where(p, what)), ...(holds && { holds }) }; };
    const place = stop(mine.place, 'at a place'), tale = stop(mine.story, 'tells');
    return {
      name: p.companion, person: { id: p.id, name: p.name }, body: mine.body, room: p.room, ...(p.level && { level: p.level }), ...(life && { day: hoursOf(life, p.companion) }),
      greeting: say(mine.greeting, where(p, 'greeting')),
      answers: {
        do: [say(mine.do, where(p, q.do.ask)), say(office ? q.do.afterOffice : q.do.after, where(p, q.do.ask))],
        hears: [...q.hears.answer, q.hears.runtime[p.runtime], ...(office ? [] : [q.hears.children])].map((a) => say(fill(a, words), where(p, q.hears.ask))),
        never: [say(q.never.before, where(p, q.never.ask)), say(mine.never, where(p, q.never.ask))],
        decides: q.decides.answer.map((a) => say(fill(a, words), where(p, q.decides.ask))),
      },
      // First the small story, and whoever asks again hears of the other place.
      show: [tale, place],
      round: { start: say(pick(lines.tour.start, seed), where(p, 'shows around')), stops: [{ core: true, title: 'Companion Core', line: say(fill(office ? lines.tour.officeCore : lines.tour.core, words), where(p, 'shows around')) }, place, tale], end: say(pick(lines.tour.end, seed), where(p, 'shows around')) },
      leaves: say(pick(lines.leaves, seed), where(p, 'sent away')), back: say(pick(lines.back, seed >>> 1), where(p, 'called back')),
      doing: Object.fromEntries(Object.entries(lines.doing[office ? 'office' : 'home']).map(([k, v]) => [k, say(fill(v, words), where(p, 'is seen'))])),
    };
  });
  const names = companions.map((c) => c?.name ?? ''), called = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  const all = (key, text) => say(text, `${story.placeName} / every companion / ${key}`);
  files.set(`${story.place}.json`, `${JSON.stringify({
    place: story.place, kind: story.kind === 'family' ? 'home' : 'office', label: story.label, scripted: all('label', lines.scripted), about: all('about', lines.about), self: all('about', office ? lines.officeKind : lines.kind),
    asks: Object.fromEntries(Object.entries(lines.questions).map(([k, v]) => [k, all('question', v.ask)])), lost: all('on the way', lines.tour.lost), waits: all('on the way', lines.tour.waits), shows: all('on the way', lines.tour.shows), pass: all('on the way', lines.tour.pass), coming: all('on the way', lines.tour.coming), invite: { says: all('invites', fill(office ? lines.invite.office : names.length > 1 ? lines.invite.home : lines.invite.one, { names: called })), press: all('invites', lines.invite.press), close: all('invites', lines.invite.close) }, next: all('on the way', lines.tour.next), shape: { figure: all('takes a shape', lines.shape.figure), light: all('takes a shape', lines.shape.light) }, companions,
  })}\n`);
}
const list = `Every sentence a companion says in the homes and offices. Written by webgpu/scripts/build-companions.mjs from content/people/lines.json and own.json, and from the files about the families.\n\n${[...Map.groupBy(said, ([where]) => where.split(' / ').slice(0, 2).join(' / '))].map(([who, all]) => `${who}\n${[...new Map(all.map(([w, t]) => [`${w.split(' / ')[2]}|${t}`, `  ${w.split(' / ')[2]}: ${t}`])).values()].join('\n')}`).join('\n\n')}\n`;
if (problems.length) { console.error([...new Set(problems)].join('\n')); process.exit(1); }
if (process.argv.includes('--check')) {
  const late = [...files].filter(([name, text]) => !existsSync(join(OUT, name)) || readFileSync(join(OUT, name), 'utf8') !== text).map(([name]) => name);
  if (late.length || readFileSync(SAID, 'utf8') !== list) { console.error(`out of date: ${late.join(', ') || 'said.txt'}. Run node --no-warnings scripts/build-companions.mjs`); process.exit(1); }
} else {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  for (const [name, text] of files) writeFileSync(join(OUT, name), text);
  writeFileSync(SAID, list);
}
console.log(`${files.size} places, ${new Set(said.map(([, t]) => t)).size} sentences`);
