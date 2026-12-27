// Makes the story that the player tells in a home out of the life of its household or company (content/lives), for a home whose design has a place for its things: see docs/DESIGN.md, section 8.
// The object comes first, then the scenes in the order of the year, each at the place of its thing, in the light of its hour. Every companion talks once with its person.
import { agentOf, appOf, calledOf, dayNames, daysOf, minutes, personIn, printOf, printText, roomNameIn, type Life, type LifePerson, type Scene, type Thing } from '../../site/data/lives';
import type { LifeStory, LivedDay, LivedRoom, ThingToFind, Told } from '../../src/life/told';
import { monthName, skyOf } from '../../src/life/when';
import { aimOf, type StoryPlace } from '../../src/player/places';
import type { AppMark, Beat, CameraHint, Person, Story } from '../../src/player/story';
import type { Vec3 } from '../../src/scene/geometry/MeshBuilder';
import { captionsOf, wordsIn } from './captions';

export interface TellOptions {
  /** What the home has a place for. */ places: readonly StoryPlace[]; /** Where the camera stands at a place, by the place: scripts/cameras.json. */ cameras?: Readonly<Record<string, Vec3>> | undefined;
  /** Ids of the scenes that the walk stops at; the others are only listed. Left out, they are chosen here. */ walk?: readonly string[] | undefined;
  placeName: string; page: string; app(id: string, name: string): AppMark; print(id: string): string;
  /** Tells every scene in the room it belongs to when the home has no place for its thing: only for work on homes that have no design yet. */ anywhere?: boolean;
}
export interface Telling { story: Story; /** What the design has no place for, in words for its architect. */ missing: string[] }

/** The walk through a home takes about five minutes: the object, so many scenes, and up to two talks. */
const SCENES = 7, TALKS = 2;
const CORE = /^(companion-)?core$/;
const GARDEN = 'garden';

/** Where the name of a thing ends and what is said about it begins. */
const ABOUT = / (?:with|on|in|for|from|as|to|the size|held|covered|fixed|beside|folded|that|whose|worn|hung|between|under|where|which|and) /;
/** Letters a name on a small sign may have. */
const NAME = 32;
/** A thing's name: the first words of its own description, "A dented tea urn with a brass tap" as "Dented tea urn". Its id is only for us: "parish-urn". */
export function nameOf({ id, thing }: { id: string; thing: string }): string {
  if (CORE.test(id)) return 'Companion Core';
  const start = thing.split(/[,.:;?!]/)[0]!.trim().replace(/^(?:An?|The) /, ''), short = start.length <= NAME ? start : start.split(ABOUT)[0]!, name = short.length <= NAME + 6 && short.length > 2 ? short : id.replace(/-/g, ' ');
  return name.charAt(0).toUpperCase() + name.slice(1);
}
/** "wet-sign" as "Wet sign": for two things of one household that would have the same name. */
const plainId = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, ' ');
const plainWords = (name: string): string[] => name.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3 && !['room', 'with', 'from', 'under', 'between', 'their', 'where'].includes(w));
const directed = (p: StoryPlace): string => { const { focus: [x, , z] } = aimOf(p); return `${p.type}@${x.toFixed(2)},${z.toFixed(2)},${p.level}`; };

/** Which room of the plan stands for each room of the life: one that is named for it, or the one most of its things are in, or that is called like it. */
export function roomsOf(life: Life, places: readonly StoryPlace[]): Map<string, StoryPlace | null> {
  const rooms = places.filter((p) => p.type === 'room'), byZone = new Map(rooms.map((r) => [r.zone, r])), out = new Map<string, StoryPlace | null>(), named = places.filter((p) => p.named), taken = new Set<string>();
  const zonesOf = (thing: string): string[] => [...new Set(named.flatMap((p) => (p.type === thing && p.zone ? [p.zone] : [])))];
  const wishes = life.home.rooms.map(({ id, name }) => {
    const words = plainWords(`${id} ${name}`), votes = new Map<string, number>();
    // A thing that is told about in several rooms says less about each.
    const vote = (thing: string, weight: number): void => { const zones = zonesOf(thing); for (const z of zones) votes.set(z, (votes.get(z) ?? 0) + weight / zones.length); };
    for (const t of life.things) if (t.room === id) vote(t.id, t.carried ? 0.4 : 1);
    for (const at of new Set(life.scenes.filter((s) => s.room === id).map((s) => s.at))) vote(at, 0.2);
    for (const r of rooms) { const same = plainWords(r.room ?? '').filter((w) => words.some((v) => v.startsWith(w) || w.startsWith(v))).length; if (same > 0) votes.set(r.zone!, (votes.get(r.zone!) ?? 0) + 0.3 * same); }
    const all = [...votes].sort((x, y) => y[1] - x[1]);
    return { id, all, sure: (all[0]?.[1] ?? 0) - (all[1]?.[1] ?? 0) };
  });
  // Whoever is sure chooses first. Two rooms of a life may be one here, but only when nothing else speaks for another.
  for (const { id, all } of wishes.sort((x, y) => y.sure - x.sure)) {
    const own = named.find((p) => p.type === id);
    if (own) { out.set(id, byZone.get(own.zone) ?? own); if (own.zone) taken.add(own.zone); continue; }
    const best = all.map(([zone, score]) => [zone, score - (taken.has(zone) ? 0.25 : 0)] as const).sort((x, y) => y[1] - x[1])[0]?.[0];
    out.set(id, best ? byZone.get(best) ?? named.find((p) => p.zone === best) ?? null : null);
    if (best) taken.add(best);
  }
  return out;
}

/** Outdoors nothing is lit at night, and one would look at a black picture: the sky stays at late dusk there, and a little brighter than it was. */
const DUSK = { from: 6.45, to: 17.55, brighter: 1.3 };
const seen = <S extends { hour: number; compensation: number }>(sky: S): S => (sky.hour >= DUSK.from && sky.hour <= DUSK.to ? sky : { ...sky, hour: sky.hour < 12 && sky.hour > 3 ? DUSK.from : DUSK.to, compensation: sky.compensation + DUSK.brighter });

/** Tells the life of a household or company in the home that was designed for it. */
export function tell(life: Life, options: TellOptions): Telling {
  const { places, cameras = {}, print, anywhere = false } = options, rooms = roomsOf(life, places), missing: string[] = [], family = life.kind === 'family';
  const things = new Map(life.things.map((t) => [t.id, t])), nameIn = (id: string): string => personIn(life, id)?.name ?? id, colours = new Map(life.people.map((p, i) => [p.id, (i % 5) + 1]));

  /** Where a thing stands in a room of the life; null when the design does not say. */
  const placeOf = (thing: Thing, room = thing.room): StoryPlace | null => {
    const zone = rooms.get(room)?.zone ?? null, all = places.filter((p) => p.named && p.type === thing.id), here = room === GARDEN ? all.find((p) => p.outdoors) : all.find((p) => p.zone === zone && zone !== null);
    const at = here ?? (thing.carried || room !== thing.room ? undefined : all[0]);
    // The Core is drawn with what lies around it, and its place knows how large it is. A design that puts it down need not name it once more.
    if (CORE.test(thing.id)) return places.find((p) => p.type === 'core' && p.zone !== null && p.zone === (at?.zone ?? zone)) ?? at ?? null;
    return at ?? null;
  };
  const tellAt = (thing: Thing, room: string): StoryPlace | null => placeOf(thing, room) ?? (anywhere ? rooms.get(room) ?? places.find((p) => p.type === (room === GARDEN ? 'street' : 'room')) ?? null : null);
  const cameraAt = (place: StoryPlace): { place: string; camera: CameraHint } => { const at = directed(place), eye = cameras[at]; return { place: at, camera: { framing: place.type === 'room' ? 'wide' : 'close', ...(eye && { at: eye }) } }; };

  // Scenes, and what stands in their way.
  const lost = new Map<string, string[]>(), lack = (thing: string, room: string, scene: string): void => { const key = `${thing}|${room}`; lost.set(key, [...lost.get(key) ?? [], scene]); };
  let month: number | null = null;
  const scenes = life.scenes.flatMap((scene) => {
    const thing = things.get(scene.at)!, place = tellAt(thing, scene.room), asWritten = skyOf(scene.when, month), sky = place?.outdoors ? seen(asWritten) : asWritten;
    month = sky.month;
    if (!place) { lack(scene.at, scene.room, scene.id); return []; }
    return [{ scene, thing, place, sky }];
  });
  for (const [key, told] of lost) {
    const [id, room] = key.split('|') as [string, string], thing = things.get(id)!;
    missing.push(`${id} in ${room === GARDEN ? 'the garden' : `"${roomNameIn(life, room)}"`} (${thing.at}; ${told.length > 1 ? 'scenes' : 'scene'} ${told.join(', ')})${room !== thing.room ? `: it belongs to "${roomNameIn(life, thing.room)}" and is told about here, so name it in this room too` : ''}`);
  }
  const object = life.things[0]!, first = tellAt(object, object.room);
  if (!first) missing.push(`${object.id}, the object of this home, in "${roomNameIn(life, object.room)}" (${object.at})`);
  const unnamed = life.things.filter((t) => !placeOf(t) && ![...lost.keys()].some((key) => key.startsWith(`${t.id}|`)) && t !== object);
  const busy = new Set(daysOf(life).flatMap(([, rows]) => rows.map((h) => h.room))), nowhere = life.home.rooms.filter((r) => busy.has(r.id) && !rooms.get(r.id));
  if (nowhere.length > 0) missing.push(`anybody who is in ${nowhere.map((r) => `"${r.name}" (${r.id})`).join(', ')}: name a point in the room that stands for it, room.place('${nowhere[0]!.id}', ...)`);
  if (unnamed.length > 0) missing.push(`only to be looked at: ${unnamed.map((t) => `${t.id} (${t.room})`).join(', ')}`);

  const walk = new Set(options.walk?.filter((id) => scenes.some((s) => s.scene.id === id)) ?? choose(life, scenes.map(({ scene, place }) => ({ scene, zone: place.zone ?? GARDEN }))));
  const sceneTold = ({ scene, sky }: (typeof scenes)[number]): Told => {
    const agent = agentOf(life, scene), prints = printOf(life, scene).filter((p) => p !== 'names').map((p) => printText[p]), { month: _month, ...light } = sky;
    return {
      kind: 'scene', captions: captionsOf(scene.happens).map((text) => ({ text })), sky: light, when: scene.when, room: roomNameIn(life, scene.room), people: scene.who.map(nameIn),
      ...(agent && { agent: { name: agent.name, whose: agent.person.name } }), ...(scene.approval && { approval: nameIn(scene.approval) }), ...(scene.why && { why: scene.why }), ...(scene.xr && { xr: scene.xr }), ...(prints.length > 0 && { print: prints }),
    };
  };

  // Every companion talks once with its person, after a scene in which it had a part: in the walk if there is one, so that nobody has to go anywhere for it.
  const talks = new Map<string, LifePerson[]>();
  let heard = 0;
  for (const person of life.people) {
    if (!person.companion?.dialogue.length) continue;
    const own = scenes.filter(({ scene }) => scene.agent === person.id), by = own.find(({ scene }) => walk.has(scene.id)) ?? own[0] ?? scenes.find(({ scene }) => walk.has(scene.id) && scene.who[0] === person.id) ?? scenes.find(({ scene }) => scene.who.includes(person.id));
    if (by) talks.set(by.scene.id, [...talks.get(by.scene.id) ?? [], person]);
  }

  // A beat never says what its app is an alternative to: beside it stands why somebody has it, which is often a made-up fault of what they rented, and no company's name may stand there (claims.json, f-incumbent-claims).
  const beats: Beat[] = [];
  if (first) beats.push({
    id: 'object', chapter: 'object', title: nameOf(object), body: `${life.object.thing} ${life.object.why}`, anchor: { role: object.id }, ...cameraAt(first),
    told: { kind: 'object', captions: [life.object.thing, ...captionsOf(life.object.why)].map((text) => ({ text })), room: roomNameIn(life, object.room) },
  });
  for (const it of scenes) {
    const { scene, thing, place, sky } = it, chapter = monthName(sky.month).toLowerCase(), app = appOf(scene), aside = !walk.has(scene.id), told = sceneTold(it), at = cameraAt(place);
    beats.push({
      id: scene.id, chapter, person: scene.who[0]!, title: scene.title, body: scene.happens, anchor: { role: thing.id }, ...at, told,
      ...(app && { apps: [options.app(app.id, app.name)] }), ...(aside && { aside: true as const }),
    });
    for (const person of talks.get(scene.id) ?? []) {
      const companion = person.companion!, lines = companion.dialogue.map((line) => { const [, by = '', text = ''] = /^([^:]+): (.+)$/s.exec(line) ?? []; return { by, text, ...(by === companion.name && { companion: true as const }) }; });
      const more = !aside && heard < TALKS;
      if (more) heard++;
      beats.push({
        id: `talk-${person.id}`, chapter, person: person.id, title: `${person.name} and ${companion.name}`, body: companion.dialogue.join(' '), anchor: { role: thing.id }, ...at,
        told: { kind: 'talk', captions: lines, ...(told.sky && { sky: told.sky }), room: told.room!, people: [person.name], agent: { name: companion.name, whose: person.name }, print: [companion.runtime === 'Hermes' ? printText.hermes : printText.openclaw] },
        ...(!more && { aside: true as const }),
      });
    }
  }

  const start = (id: string): string | undefined => (beats.find((b) => b.person === id && !b.aside) ?? beats.find((b) => b.person === id) ?? beats.find((b) => b.told?.people?.includes(nameIn(id))))?.id;
  const people = life.people.map((p): Person => ({
    id: p.id, name: p.name, age: p.age, role: p.role, colour: colours.get(p.id)!, ...(p.job && { work: p.job.title }), bio: p.past, ...(start(p.id) && { start: start(p.id)! }),
    ...(p.companion && { agent: { runtime: p.companion.runtime, job: p.companion.does, limits: p.companion.never } }),
  }));
  const chapters = [...new Set(beats.map((b) => b.chapter))].map((id) => ({ id, title: id === 'object' ? 'One thing' : id.charAt(0).toUpperCase() + id.slice(1), kind: 'room' as const }));
  const known = new Set(places.filter((p) => p.named).map((p) => p.type));
  return {
    missing,
    story: {
      id: life.slug, kind: family ? 'family' : 'office', place: life.place, placeName: options.placeName, title: calledOf(life.slug), label: print(family ? 'fictional-family' : 'fictional-company'),
      tagline: life.logline, about: life.story, page: options.page, people, chapters, beats, closing: life.thread.beats[life.thread.beats.length - 1]!.what,
      fine: [print('scripted-scenes'), print('stylised-art')],
      small: [family ? 'fictional-family' : 'fictional-company', 'scripted-scenes', 'stylised-art', 'launch-not-offer', 'not-frontier', 'internet-steps', 'attribution-agents', 'names-logos-owners'].map(print),
      life: lifeOf(life, rooms, places, (t) => tellAt(t, t.room), known, cameras),
    },
  };
}

function lifeOf(life: Life, rooms: ReturnType<typeof roomsOf>, places: readonly StoryPlace[], placeOf: (t: Thing) => StoryPlace | null, known: ReadonlySet<string>, cameras: Readonly<Record<string, Vec3>>): LifeStory {
  const names = life.things.map(nameOf);
  const things = life.things.flatMap((t): ThingToFind[] => {
    const at = placeOf(t), key = at && directed(at);
    return at && key ? [{ id: t.id, name: names.filter((n) => n === nameOf(t)).length > 1 ? plainId(t.id) : nameOf(t), what: t.thing, why: t.why, use: t.use, room: roomNameIn(life, t.room), place: key, ...(cameras[key] && { at: cameras[key] }), ...(t.carried && { carried: true as const }) }] : [];
  });
  const days = daysOf(life).map(([id, rows]): LivedDay => ({
    id, name: dayNames[id],
    hours: rows.map((h) => ({ from: minutes(h.from) / 60, to: minutes(h.to) / 60, who: h.who, room: h.room, ...(known.has(h.at) ? { thing: h.at } : !life.things.some((t) => t.id === h.at) && { at: h.at }), doing: h.doing, ...(h.says && { says: h.says }) })),
  }));
  const outside = places.find((p) => p.named && p.outdoors), lived: Record<string, LivedRoom> = Object.fromEntries(life.home.rooms.map(({ id, name }) => { const at = rooms.get(id); return [id, { name, ...(at?.zone && { zone: at.zone }), ...(at && !at.zone && { at: aimOf(at).focus }) }]; }));
  lived[GARDEN] = { name: roomNameIn(life, GARDEN), ...(outside && { at: aimOf(outside).focus }) };
  return { question: life.thread.question, things, days, rooms: lived };
}

/** Chooses the scenes of the walk: spread over the year, with everybody who lives there, in as many rooms as there are, with and without a companion, and one look through a headset. */
export function choose(life: Life, scenes: readonly { scene: Scene; zone: string }[], count = SCENES): string[] {
  if (scenes.length <= count) return scenes.map((s) => s.scene.id);
  const met = new Map<string, number>(), been = new Map<string, number>(), at = new Set<string>(), out: string[] = [];
  const turns = new Map(life.thread.beats.map((b) => [b.month as string, b.turn ? 1.4 : 0.7]));
  let helped = 0, seen = 0, software = 0;
  for (let part = 0; part < count; part++) {
    const from = Math.round(part * scenes.length / count), to = Math.round((part + 1) * scenes.length / count);
    const worth = ({ scene: s, zone }: (typeof scenes)[number], i: number): number =>
      s.who.reduce((sum, id) => sum + (met.has(id) ? 0 : 2), 0) + (met.get(s.who[0]!) ? 0 : 1) + (been.has(zone) ? 0 : 1.5) + (at.has(s.at) ? -1.5 : 0) + (s.agent && helped < 2 ? 2 : 0) + (s.app && !s.agent && software < 3 ? 1 : 0) + (s.xr && seen < 1 ? 1 : 0) + ([...turns].find(([month]) => s.when.includes(month))?.[1] ?? 0)
      // The first and the last scene of the year begin and end the story.
      + (i === 0 || i === scenes.length - 1 ? 1.5 : 0) - wordsIn(s.happens) / 400;
    const best = scenes.map((s, i) => ({ s, i })).slice(from, to).sort((a, b) => worth(b.s, b.i) - worth(a.s, a.i) || a.i - b.i)[0]!.s;
    for (const id of best.scene.who) met.set(id, (met.get(id) ?? 0) + 1);
    been.set(best.zone, (been.get(best.zone) ?? 0) + 1); at.add(best.scene.at);
    if (best.scene.agent) helped++; else if (best.scene.app) software++;
    if (best.scene.xr) seen++;
    out.push(best.scene.id);
  }
  return out;
}
