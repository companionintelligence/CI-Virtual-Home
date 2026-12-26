/** The scenes of one place, content/acts/<place>.json, as somebody without knowledge of the code writes them. docs/ACTING.md says how. */
export interface Act { format: 'act/v1'; place: string; /** What this evening at theirs is called. */ title?: string; /** Small portraits of those who are only spoken of in these scenes. */ about?: Record<string, string>; cast: Record<string, Role>; scenes: Scene[] }
export interface Role {
  name: string; age?: number; /** What they do, said in one line. */ role?: string; /** A small portrait for the pages: one habit of theirs, in two or three sentences. */ about?: string;
  /** One of the twelve bodies: f01, m04 and so on. */ body?: string;
  /** A companion's light, and whose it is. */ light?: string;
  /** A child is heard from the next room and never seen. */ child?: true;
}
export interface Scene {
  id: string; title: string; /** The time of day, 19:30. */ when: string; /** Where it plays: a room by its id or its name, or a kind of room. */ room: string;
  /** The app it shows, by its id in the catalog, the service it is an alternative to, and what good comes of it. */ app?: string; service?: string; outcome: string;
  /** Things that hands take. */ things?: Record<string, Thing>;
  /** Who is there when it begins, each at a thing, in a room, or still outside. */ start: Record<string, Start>;
  steps: Step[];
}
/** `is`: in words, for whoever cannot see it. `like`: which of the drawn things it looks like. It lies on a thing of the room, or somebody has it already. `print`: it shows the picture of this staged thing. */
export interface Thing { is: string; like: string; on?: string; with?: string; print?: string; color?: string }
export interface Start { at?: string; /** Behind a door: the front door, or a room. */ behind?: string; sits?: true; doing?: Doing }
export type Doing = 'reads' | 'types' | 'stirs' | 'waters' | 'drinks' | 'waits';
export interface Step {
  who?: string; does?: Verb; what?: string; at?: string; to?: string; from?: string; says?: string;
  /** Seconds of quiet. */ wait?: number;
  /** Several things at once. */ together?: Step[];
  /** The visitor's moment: what is asked, and what one can answer. It is the last step. */ ask?: string; answers?: Answer[];
}
export interface Answer { answer: string; steps: Step[]; outcome?: string }

/** What a figure can do, and what has to be said with it. */
export const VERBS = {
  'comes in': [], 'goes to': ['to'], 'sits down': ['at'], 'stands up': [], 'looks at': ['at'], 'points at': ['at'], 'picks up': ['what'], 'puts down': ['what'], 'hands over': ['what', 'to'], shows: ['what', 'to'],
  opens: ['at'], types: [], stirs: [], waters: ['at'], drinks: [], reads: [], waits: [], nods: [], 'shakes head': [], waves: [], leaves: [],
} as const satisfies Record<string, readonly ('at' | 'to' | 'what')[]>;
export type Verb = keyof typeof VERBS;
/** What a light can do of that: it has neither hands nor a chair. */
const LIGHT: ReadonlySet<string> = new Set<Verb>(['comes in', 'goes to', 'looks at', 'waits', 'leaves']);
/** The things that are drawn for hands. */
export const LIKES = ['paper', 'letter', 'photo', 'card', 'book', 'notebook', 'folder', 'tablet', 'phone', 'mug', 'glass', 'jar', 'tin', 'bowl', 'plate', 'pot', 'casserole', 'box', 'parcel', 'basket', 'cloth', 'tool', 'key', 'cable', 'device', 'toy', 'fruit', 'can'] as const;
export type Like = (typeof LIKES)[number];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/, ID = /^[a-z0-9][a-z0-9-]*$/, BODY = /^[fm]\d\d$/, DOINGS: readonly string[] = ['reads', 'types', 'stirs', 'waters', 'drinks', 'waits'];
/** Those of them that have something on them to read. */
const READ: ReadonlySet<string> = new Set<Like>(['paper', 'letter', 'photo', 'card', 'book', 'notebook', 'folder', 'tablet', 'phone']);
/** Bodies that no scene takes: the skirt of f02 does not cover it on a seat. */
const HELD: ReadonlySet<string> = new Set(['f02']);
/** Characters of one line: what is read at a glance under a picture. */
export const LONGEST_LINE = 170;

/** What is wrong with a file, each in words with the place where it stands. An empty list: it can be played. */
export function problemsOf(value: unknown): string[] {
  const out: string[] = [], act = value as Act, is = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v), text = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';
  if (!is(value)) return ['This is not a file of scenes.'];
  if (act.format !== 'act/v1') out.push('format has to be "act/v1".');
  if (!text(act.place) || !ID.test(act.place)) out.push('place has to be the id of a home or an office.');
  if (!is(act.cast) || Object.keys(act.cast).length === 0) return [...out, 'cast is missing: who is in these scenes.'];
  for (const [id, role] of Object.entries(act.cast)) {
    if (!ID.test(id)) out.push(`cast.${id}: an id has small letters, digits and hyphens.`);
    if (!text(role?.name)) out.push(`cast.${id}: name is missing.`);
    const kinds = [role?.body !== undefined, role?.light !== undefined, role?.child === true].filter(Boolean).length;
    if (kinds !== 1) out.push(`cast.${id}: say one of body, light or child.`);
    if (role?.body !== undefined && !BODY.test(role.body)) out.push(`cast.${id}: body is one of the twelve, such as f04.`);
    if (role?.body !== undefined && HELD.has(role.body)) out.push(`cast.${id}: ${role.body} is in no scene, her skirt is too short for a seat.`);
    if (role?.light !== undefined && !act.cast[role.light]) out.push(`cast.${id}: light has to name the person it belongs to.`);
    if (role?.body !== undefined && typeof role.age === 'number' && role.age < 18) out.push(`cast.${id}: ${role.name} is ${role.age}. A child is never played by a body: write child instead of body.`);
  }
  if (!Array.isArray(act.scenes) || act.scenes.length === 0) return [...out, 'scenes is missing.'];
  const seen = new Set<string>();
  for (const scene of act.scenes) {
    const where = scene?.id ?? '?', say = (what: string): void => { out.push(`${where}: ${what}`); };
    if (!text(scene?.id) || !ID.test(scene.id)) say('id is missing.');
    if (seen.has(scene.id)) say('there are two scenes with this id.'); seen.add(scene.id);
    for (const key of ['title', 'room', 'outcome'] as const) if (!text(scene[key])) say(`${key} is missing.`);
    if (!TIME.test(scene.when ?? '')) say('when has to be a time of day such as 19:30.');
    if (scene.service && !scene.app) say('service without app.');
    if (!is(scene.start)) { say('start is missing: who is there, and where.'); continue; }
    if (!Array.isArray(scene.steps) || scene.steps.length === 0) { say('steps is missing.'); continue; }
    const things = scene.things ?? {}, known = (who: unknown): boolean => typeof who === 'string' && act.cast[who] !== undefined;
    for (const [id, thing] of Object.entries(things)) {
      if (!text(thing.is)) say(`things.${id}: is says in words what it is.`);
      if (!(LIKES as readonly string[]).includes(thing.like)) say(`things.${id}: like has to be one of ${LIKES.join(', ')}.`);
      if ((thing.on === undefined) === (thing.with === undefined)) say(`things.${id}: say either on or with.`);
      if (thing.with !== undefined && !scene.start[thing.with]) say(`things.${id}: ${thing.with} is not in start.`);
      if (thing.color !== undefined && !/^#[0-9a-f]{6}$/i.test(thing.color)) say(`things.${id}: color is written as #rrggbb.`);
    }
    for (const [who, start] of Object.entries(scene.start)) {
      if (!known(who)) say(`start.${who} is not in cast.`);
      else if (act.cast[who]!.child) say(`start.${who}: a child is not seen. Leave ${act.cast[who]!.name} out of start; the lines come from the next room.`);
      if ((start.at === undefined) === (start.behind === undefined)) say(`start.${who}: say either at or behind.`);
      if (start.doing && !DOINGS.includes(start.doing)) say(`start.${who}: doing is one of ${DOINGS.join(', ')}.`);
    }
    if (Object.keys(scene.start).filter((w) => act.cast[w]?.body).length > 4) say('at most four people are in one scene.');
    let asked = 0;
    const held = new Map<string, Set<string>>(), takes = (who: string | undefined, what: string | undefined): void => { if (who && what) held.set(who, (held.get(who) ?? new Set()).add(what)); };
    for (const [id, thing] of Object.entries(things)) takes(thing.with, id);
    // Nobody watches a room for long in which nobody says a word.
    if (!scene.steps.slice(0, 2).some((s) => text(s.says) || s.together?.some((t) => text(t.says)))) say('nobody speaks in the first two steps.');
    const walk = (steps: Step[], path: string, inside: boolean): void => steps.forEach((s, i) => {
      const at = `${path}${i + 1}`;
      if (s.together) { if (s.together.some((t) => t.together || t.answers)) say(`${at}: together holds plain steps only.`); const who = s.together.map((t) => t.who); if (new Set(who).size < who.length) say(`${at}: somebody does two things at once.`); walk(s.together, `${at}.`, true); return; }
      if (s.ask !== undefined || s.answers) {
        asked++;
        if (inside || i !== steps.length - 1) say(`${at}: the visitor is asked once, at the end of steps.`);
        if (!text(s.ask)) say(`${at}: ask is missing.`);
        if (!Array.isArray(s.answers) || s.answers.length < 2 || s.answers.length > 3) { say(`${at}: there have to be two or three answers.`); return; }
        if (s.answers.filter((a) => !text(a.outcome)).length > 1 || new Set(s.answers.map((a) => a.outcome ?? scene.outcome)).size < s.answers.length) say(`${at}: every answer has to come to something else. Give each its own outcome.`);
        s.answers.forEach((a, k) => { if (!text(a.answer)) say(`${at}: answer ${k + 1} has no words.`); if ((a.answer ?? '').length > 60) say(`${at}: answer ${k + 1} is too long for a button.`); if (!Array.isArray(a.steps) || a.steps.length === 0) say(`${at}: answer ${k + 1} has no ending.`); else walk(a.steps, `${at}, answer ${k + 1}, `, true); });
        return;
      }
      if (s.wait !== undefined) { if (!(s.wait > 0 && s.wait <= 5)) say(`${at}: wait is up to 5 seconds.`); return; }
      if (!known(s.who)) { say(`${at}: who is missing or not in cast.`); return; }
      const role = act.cast[s.who!]!;
      if (s.does === undefined && s.says === undefined) say(`${at}: ${s.who} neither does nor says anything.`);
      if (role.child ? s.does !== undefined : !scene.start[s.who!]) say(role.child ? `${at}: ${role.name} is a child, and only heard.` : `${at}: ${s.who} is not in start.`);
      if (s.does !== undefined) {
        const needs = VERBS[s.does] as readonly ('at' | 'to' | 'what')[] | undefined;
        if (!needs) { say(`${at}: nobody can "${s.does}". Figures can: ${Object.keys(VERBS).join(', ')}.`); return; }
        if (role.light && !LIGHT.has(s.does)) say(`${at}: ${role.name} is a light and has no hands.`);
        for (const key of needs) if (!text(s[key])) say(`${at}: "${s.does}" needs ${key}.`);
        if (needs.includes('what') && s.what && !things[s.what]) say(`${at}: ${s.what} is not in things.`);
        if (s.does === 'hands over') takes(s.to, s.what); else takes(s.who, s.what);
        if (s.does === 'reads' && ![...held.get(s.who!) ?? []].some((id) => READ.has(things[id]?.like ?? ''))) say(`${at}: ${s.who} has nothing in hand to read.`);
        if ((s.does === 'hands over' || s.does === 'shows') && s.to && !(scene.start[s.to] && act.cast[s.to])) say(`${at}: ${s.to} is not there.`);
      }
      if (s.says !== undefined && (!text(s.says) || s.says.length > LONGEST_LINE)) say(`${at}: a line has up to ${LONGEST_LINE} characters.`);
      if (s.says !== undefined && s.to !== undefined && !known(s.to) && s.does === undefined) say(`${at}: ${s.to} is not in cast.`);
    });
    walk(scene.steps, 'step ', false);
    if (asked !== 1) say('one step has to ask the visitor.');
  }
  return out;
}
/** Reads a file of scenes, or says everything that is wrong with it. */
export function readAct(value: unknown): Act { const problems = problemsOf(value); if (problems.length > 0) throw new Error(problems.join('\n')); return value as Act; }
/** Hours since midnight. */
export const hourOf = (when: string): number => { const [h, m] = when.split(':').map(Number); return h! + m! / 60; };
