// The lists of the site (the homes, the apps, the front page) were written for the stories of content/families. Where a home shows its life, this gives them
// that life in the same form: its people, and its scenes as the moments of the family. Nothing is written here; every word is the life's own.
import type { Beat, Chapter, Category, RoomRole, Story } from '../../../assets/story/types.ts';
import type { Family, Person } from './homes.ts';
import { listings } from './apps.ts';
import { addressOf, colourOf, paragraphs, roomNameIn, serviceName } from './lives.ts';
import type { Life, Scene } from './lives.ts';

const ROLES: readonly (readonly [RoomRole, RegExp])[] = [
  ['kids', /kid|child|nursery|teen/i], ['kitchen', /kitchen|cook|larder|pantry|bak/i], ['dining', /dining|\beat|meal|table/i], ['garage', /garage|workshop|\bcar\b|shed|\brepair|bench/i], ['office', /office|study|desk|\bwork|library|read|paper/i],
  ['bedroom', /bed|sleep/i], ['living', /living|lounge|sitting|sofa|parlour|music|film|\bplay|guests|together/i],
];
/** The kind of room it is, by its id, its name and what it is for; null for the rooms in which no list looks for a story (a landing, a bath). */
function roleOf(life: Life, id: string): RoomRole | null {
  if (id === 'garden') return 'garden';
  const room = life.home.rooms.find(r => r.id === id);
  if (!room) return null;
  // A room that belongs to somebody under sixteen by name is theirs.
  if (life.people.some(p => p.age < 16 && room.id.startsWith(p.id))) return 'kids';
  for (const text of [`${room.id} ${room.name}`, room.for.join(' ')]) { const hit = ROLES.find(([, words]) => words.test(text)); if (hit) return hit[0]; }
  return null;
}
const categoryOf = (s: Scene): Category => (listings.get(s.app ?? '')?.categories[0] ?? 'productivity') as Category;
/** The first sentences of a scene, as many as a card holds. */
export function opening(text: string, room = 230): string {
  // A stop after a single capital is that of an initial, and no sentence ends there.
  const whole = text.replace(/\s+/g, ' ').trim().split(/(?<=(?<!\b\p{Lu})[.!?][”’"]?) (?=\S)/u);
  let out = whole[0];
  for (const s of whole.slice(1)) { if (out.length + s.length + 1 > room) break; out += ` ${s}`; }
  return out;
}
function storyOf(life: Life, old: Story): Story {
  const seen = [...new Set(life.scenes.map(s => s.room))], role = new Map(seen.map(id => [id, roleOf(life, id)]));
  const chapters = seen.map((id): Chapter => ({ id, kind: id === 'garden' || id === 'away' ? 'outside' : 'room', title: roomNameIn(life, id), ...(role.get(id) && { room: role.get(id)! }) }));
  const beats = life.scenes.map((s): Beat => ({
    id: s.id, chapter: s.room, member: s.who[0], category: categoryOf(s), segment: old.beats[0].segment, anchor: old.beats[0].anchor,
    ...(s.app && { app: { id: s.app, replaces: s.service ? [serviceName(s.service)] : [] } }), ...(s.service && { service: s.service }), ...(s.agent && { agent: s.agent }), ...(s.approval && { approval: s.approval }),
    popup: { title: s.title, body: opening(s.happens) },
  }));
  return { ...old, chapters, beats, closing: { ...old.closing, body: 'The household is made up. The software is real.' } };
}
/** The family of a home, as its life tells it. What belongs to the house (the Core's room, whose room is whose) stays. */
export function livedIn(f: Family, life: Life): Family {
  const old = new Map(f.people.map(p => [p.id, p])), where = addressOf(life.slug);
  const people = life.people.map((p): Person => {
    const before = old.get(p.id);
    // No role: a kind of person ("Contractor") above what they do says it twice, or says something else.
    return {
      id: p.id, name: p.name, age: p.age, colour: colourOf(life, p.id), archetype: p.archetype ?? '', role: '',
      work: p.job?.title ?? p.role, bio: opening(p.past), room: before?.room ?? '', roomKey: before?.roomKey ?? '', place: before?.place ?? '',
      ...(p.companion && { agent: { runtime: p.companion.runtime, job: p.companion.does, limits: p.companion.never } }),
    };
  });
  return { ...f, people, tagline: life.logline, story: paragraphs(life.story)[0], address: where ? `${where.line}, ${where.town}` : f.address, file: storyOf(life, f.file), narrated: false };
}
