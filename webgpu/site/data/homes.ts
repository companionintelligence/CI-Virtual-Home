// The 36 homes and the family in each: the house's own spec, the family's authored file, the casting's room for each person.
import { displayName } from '../../../assets/home-names.ts';
import { showcase } from '../../../assets/showcase.ts';
import { stories as uncloud } from '../../../assets/story/uncloud.ts';
import type { CastingFamily, Story } from '../../../assets/story/types.ts';
import { apartmentIds, unitOf, unitSpec } from '../../../scripts/apartment-unit.mts';
import { readPlan, roomLabel } from '../../../scripts/story/lib/plan-map.mts';
import type { Plan } from '../../../scripts/story/lib/plan-map.mts';
import { aboutOf } from './acts.ts';
import { castIn, designs, houseFile } from './designs.ts';
import { livedIn } from './lived.ts';
import { fits, lifeAt } from './lives.ts';
import { ROOT, exists, readJson } from './repo.ts';
import { oneSpace, shortStyle } from './words.ts';

interface HouseRow { id: string; name: string; style?: string; storeys?: number; areaSqm?: number }
type Cast = CastingFamily & {
  coreSpot?: { room: string; level?: string };
  members?: { id?: string; name?: string; archetype?: string | null; room?: string; level?: string; roomLabel?: string }[];
};
type Spec = { levels: { id: string; name?: string; rooms?: { name: string; bounds?: { x: number; z: number; w: number; d: number } }[] }[] };

/** The five homes with a film and a live comparison. */
export interface Feature {
  beat: string; hook: string; description: string;
  person: string; app: string; appId: string; alternative: string; question: string; action: string; payoff: string; film: string;
}
/** A room by the name the 3D home knows it by ("l1.3"), the storey it is on, the words for it, and where it is in that storey's drawing: percent from the left, the top, and its size. */
export interface Room {
  id: string; level: string; name: string; label: string; box?: readonly [left: number, top: number, width: number, height: number];
  /** The storey a visitor has to open to see it, counted from the lowest, where another stands over it. */ storey?: number;
}
export interface Home {
  id: string; name: string; apartment: boolean;
  /** The spec's own description, and its first clause. */ style: string; short: string;
  storeys: number; areaSqm: number; rooms: number;
  plan: Plan | null; places: readonly Room[];
  family: Family;
  feature?: Feature;
}
export interface Person {
  id: string; name: string; age: number; role: string; archetype: string; colour: string; work: string; bio: string;
  room: string; roomKey: string; /** The same room among the home's places. */ place: string;
  agent?: { runtime: string; job: string; limits: string };
}
export interface Family {
  slug: string; surname: string; title: string;
  /** A name no other family shares: three homes belong to a Brennan family. */ label: string;
  tagline: string; story: string; address: string;
  people: Person[];
  file: Story;
  /** The casting's words for a room ("Boy's Room" is "Steve's room"). */ roomLabels: Record<string, string>;
  /** The room the Companion Core sits in, as the house names it. */ coreRoom: string;
  /** The storey that room is on. */ coreLevel: string; /** The same room among the home's places. */ corePlace: string;
  /** Its tour is read aloud. */ narrated: boolean;
}

/** The rooms of each home that the 3D home lists, by storey, the storey that is on top without its roof, and the room each moment is told in (scripts/houses.mjs). */
export const indoors = readJson<Record<string, { storeys: string[][]; top: number; moments: Record<string, string> }>>('webgpu/site/data/rooms.json');
const ROLE: Record<string, string> = {
  parent: 'Parent', partner: 'Partner', 'adult-child': 'Adult child', teen: 'Teen', child: 'Child',
  baby: 'Baby', grandparent: 'Grandparent', housemate: 'Housemate', visitor: 'Visitor',
};
const archetypes = readJson<{ archetypes: Record<string, { label: string }> }>('content/story/personas.json').archetypes;

/** Every room of the family's own that can be walked into, in the words the page has for it. Two on one storey that share a name are numbered. */
function placesOf(id: string, spec: Spec, cast: Cast, labels: Record<string, string>, plan: Plan | null, apartments: ReadonlySet<string>): Room[] {
  const { storeys = [], top = 0 } = indoors[id] ?? {}, unit = unitOf(spec, apartments).rooms, own = new Map((cast.members ?? []).map(m => [`${m.room}@${m.level}`, m.roomLabel])), view = plan?.view;
  const share = (n: number, of: number): number => Math.round(n / of * 1000) / 10;
  return spec.levels.flatMap((l) => {
    const rooms = (l.rooms ?? []).flatMap(({ name, bounds: b }, k) => { const room = `${l.id}.${k}`, storey = storeys.findIndex(s => s.includes(room)); return storey >= 0 && unit.has(`${l.id}/${name}`) ? [{
      id: room, level: l.id, name, label: own.get(`${name}@${l.id}`) ?? roomLabel(name, labels), ...(storey !== top && { storey }),
      ...(view && b && { box: [share(b.x - view.x, view.w), share(b.z - view.z, view.d), share(b.w, view.w), share(b.d, view.d)] as const }),
    }] : []; });
    return rooms.map((r) => { const same = rooms.filter(o => o.label === r.label); return same.length > 1 ? { ...r, label: `${r.label} ${same.indexOf(r) + 1}` } : r; });
  });
}

function load(): Home[] {
  const houses = new Map(readJson<{ houses: HouseRow[] }>('content/houses/index.json').houses.map(h => [h.id, h]));
  const apartments = apartmentIds(ROOT);
  const casting = readJson<{ families: Cast[] }>('content/story/casting.json').families;
  const rows = casting.filter(c => exists(`content/families/${c.slug}.json`))
    .map(cast => ({ cast, file: readJson<Story>(`content/families/${cast.slug}.json`) }))
    .map(({ cast, file }) => ({ cast: castIn(file.house, cast), file }))
    .filter(({ file }) => houses.has(file.house));
  const lead = new Map<string, number>(showcase.map((s, i) => [s.id, i]));
  rows.sort((a, b) => (lead.get(a.file.house) ?? 99) - (lead.get(b.file.house) ?? 99));
  const names = new Map<string, number>();
  for (const { file } of rows) names.set(file.family.surname, (names.get(file.family.surname) ?? 0) + 1);

  return rows.map(({ cast, file }) => {
    const house = { ...houses.get(file.house)!, ...designs[file.house] };
    const spec = readJson<Spec>(houseFile(house.id));
    const roomLabels: Record<string, string> = {};
    for (const m of cast.members ?? []) if (m.room && m.roomLabel) roomLabels[m.room] ??= m.roomLabel;
    const plan = readPlan(unitSpec(spec, apartments), roomLabels), places = placesOf(house.id, spec, cast, roomLabels, plan, apartments);
    const placed = (room?: string, level?: string): string => places.find(r => r.name === room && (!level || r.level === level))?.id ?? '';
    const title = `The ${file.family.surname} family`;
    const shown = showcase.find(s => s.id === house.id);
    const story = shown && uncloud[shown.id];
    const people = file.members.map((m): Person => {
      const c = cast.members?.find(x => x.id === m.id || x.name === m.name);
      const detail = aboutOf(house.id, m.id);
      const archetype = m.archetype ?? c?.archetype ?? '';
      return {
        id: m.id, name: m.name, age: m.age, colour: m.colour, archetype,
        role: (archetype && archetypes[archetype]?.label) || ROLE[m.role] || m.role,
        work: m.work ? oneSpace(m.work) : '', bio: [m.profile?.bio && oneSpace(m.profile.bio), detail].filter(Boolean).join(' '),
        room: c?.roomLabel ?? roomLabel(c?.room ?? ''), roomKey: c?.room ?? '',
        place: placed(c?.room, c?.level),
        agent: m.companion && { runtime: m.companion.runtime, job: oneSpace(m.companion.job), limits: oneSpace(m.companion.limits) },
      };
    });
    const told: Family = {
      slug: file.slug, surname: file.family.surname, title, file, people, roomLabels,
      label: names.get(file.family.surname)! > 1 ? `${title} of ${file.family.address.place}` : title,
      tagline: oneSpace(file.family.tagline), story: oneSpace(file.family.story),
      address: `${file.family.address.line}, ${file.family.address.place}`,
      coreRoom: cast.coreSpot?.room ?? '', coreLevel: cast.coreSpot?.level ?? '', corePlace: placed(cast.coreSpot?.room, cast.coreSpot?.level), narrated: exists(`content/families/${file.slug}.voice.json`),
    };
    const apartment = apartments.has(house.id), life = lifeAt(house.id), family = life ? livedIn(told, life) : told;
    // The list of moments is made with the pictures (pnpm site:houses). It counts where the walk tells this life; where it still tells the old story, no room is known for a scene.
    if (life && indoors[house.id]) { const made = indoors[house.id].moments; indoors[house.id] = { ...indoors[house.id], moments: Object.fromEntries(life.scenes.flatMap(s => (fits(life) && made[s.id] ? [[s.id, made[s.id]]] : []))) }; }
    return {
      id: house.id, name: designs[house.id]?.name ?? displayName(house), apartment, style: oneSpace(house.style ?? ''), short: shortStyle(house.style),
      // As many as the 3D home parts into. The house list counts every level, a landing two steps up and a sunken garage too.
      storeys: apartment && plan ? plan.levels.length : indoors[house.id]?.storeys.length ?? house.storeys ?? 1,
      areaSqm: house.areaSqm ?? 0, rooms: plan ? plan.levels.reduce((n, l) => n + l.rooms.length, 0) : 0,
      plan, places, family,
      feature: shown && story && {
        // The film shows the old story; the walk opens at the scene that has the same app, or at the first one with an app.
        beat: life ? (life.scenes.find(s => s.app === story.slug) ?? life.scenes.find(s => s.app) ?? life.scenes[0]).id : shown.beat, hook: shown.hook, description: shown.description, film: `portal/uncloud/${shown.id}.mp4`,
        person: story.person, app: story.app, appId: story.slug, alternative: story.alternative,
        question: story.question, action: story.action, payoff: story.payoff,
      },
    };
  });
}

/** Every home, the five filmed ones first, then in the order the families were cast. */
export const homes: readonly Home[] = load();
export const homeById: ReadonlyMap<string, Home> = new Map(homes.map(h => [h.id, h]));
export const homeByFamily: ReadonlyMap<string, Home> = new Map(homes.map(h => [h.family.slug, h]));
/** The home on the front page's first screen. */
export const HERO = homeById.get('aurora')!;
/** The home whose lot, without the home, is drawn on the 404 page. */
export const EMPTY_LOT = 'bgfamily';
