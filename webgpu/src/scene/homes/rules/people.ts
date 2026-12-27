/** Who lives or works in a place, as far as its plan has to answer to them. */
export interface Person {
  name: string; age: number | null;
  /** adult: with a partner or alone. */ stage: 'adult' | 'teen' | 'child' | 'baby';
  /** Works at home for a living, or for clients of a practice of their own. */ worksHere: boolean;
  /** Goes to school or studies. */ learns: boolean;
  /** People come to see them about their work. */ clients: boolean;
  /** The rooms the stories give them, by name. */ room: string | null; sleepsIn: string | null;
  /** Said of someone who should not have to climb stairs. */ level: boolean;
}
/** A room that a life asks for: what it is called, whose it is, its size and what lies beside it. */
export interface Want { id: string; name: string; who: readonly string[]; m2: number; beside: readonly string[]; needs: string }
export interface People {
  persons: readonly Person[];
  /** The two adults who share a bed; empty where nobody does. */ couple: readonly Person[];
  /** Those who work in an office; 0 in a home. */ staff: number;
  /** The rooms these people need, where their life says so. */ wants: readonly Want[];
  /** Nobody has been cast: rules about persons do not apply. */ known: boolean;
}
export const NOBODY: People = { persons: [], couple: [], staff: 0, wants: [], known: false };

/** Ages at which one is a baby, a child and a teenager, up to but not including the next. */
const CHILD = 3, TEEN = 13, GROWN = 18, OLD = 65;
const WORKS_OUT = /hospital|clinic|school (business|admin)|secondary school|primary school|infant school|sixth form|teacher$|in the building|charity coordinator|retired|at home with|cooks|keeps the|university|student/i;
const WORKS_IN = /remote|freelance|indie|runs an?|own practice|small practice|self-employed|consultant|consulting|studio|painter|illustrator|printmaker|writer|reporter|translator|guitarist|sells|web shop|advises|clients|sound designer|developer|engineer|programmer|project manager|contractor/i;
const CLIENTS = /practice|solicitor|clients|bookkeep|consult|agency|studio|teacher and|music school|HR service/i;

interface Told { id?: unknown; job?: unknown; name?: unknown; age?: unknown; role?: unknown; work?: unknown; room?: unknown; sleepsIn?: unknown; needs?: unknown }
const text = (v: unknown): string => (typeof v === 'string' ? v : Array.isArray(v) ? v.join('; ') : '');
/** What somebody does for a living: a sentence in the cast, a title, a place and a week in a life. */
const workOf = ({ work, job }: Told): string => text(work) || text(job) || (typeof job === 'object' && job !== null ? ['title', 'at', 'week'].map((k) => text((job as Record<string, unknown>)[k])).join('. ') : '');
/** Said of a room where one sleeps, but not of a guest's. */
const BED = /bed|sleep|nursery/i, GUEST = /guest|visitor/i, DESK = /office|study|studio|workshop|workroom|atelier|surgery|practice/i;

function person(told: Told, wants: readonly Want[]): Person {
  const age = typeof told.age === 'number' ? told.age : null, role = text(told.role), work = workOf(told), id = text(told.id), own = wants.filter((w) => w.who.includes(id)), bed = own.filter((w) => (BED.test(`${w.id} ${w.name}`) || w.id === `${id}-room`) && !GUEST.test(w.id)).sort((p, q) => p.who.length - q.who.length)[0], desk = own.find((w) => w.who.length === 1 && DESK.test(`${w.id} ${w.name}`)), needs = text(told.needs);
  const stage = age === null ? (/baby/.test(role) ? 'baby' : /child/.test(role) && !/adult/.test(role) ? 'child' : /teen/.test(role) ? 'teen' : 'adult') : age < CHILD ? 'baby' : age < TEEN ? 'child' : age < GROWN ? 'teen' : 'adult';
  const retired = /retired/i.test(work), advises = /clients|advises/i.test(work);
  return {
    name: text(told.name) || 'someone', age, stage, room: text(told.room) || desk?.name || null, sleepsIn: text(told.sleepsIn) || bed?.name || null,
    worksHere: stage === 'adult' && (wants.length > 0 ? desk !== undefined : advises || (!retired && WORKS_IN.test(work) && !(WORKS_OUT.test(work) && !/remote|own practice/i.test(work)))),
    learns: (stage === 'child' || stage === 'teen') && (age === null || age >= 6) || /student/i.test(work), clients: CLIENTS.test(work) && (advises || !retired),
    level: (age !== null && age >= OLD) || /stairs|wheelchair|walker|step-free|cannot climb/i.test(needs),
  };
}

/** Reads a household from a family of casting.json, a file of content/lives or a draft: whatever lists `members` or `people`. */
export function readPeople(source: unknown): People {
  const file = (source ?? {}) as { members?: unknown; people?: unknown; persons?: unknown; household?: unknown; home?: { rooms?: unknown } }, inner = file.household as { members?: unknown; people?: unknown } | undefined;
  const list = [file.members, file.people, file.persons, inner?.members, inner?.people].find(Array.isArray) as (Told & { role?: unknown })[] | undefined;
  if (!list || list.length === 0) return NOBODY;
  const wants = Array.isArray(file.home?.rooms) ? file.home.rooms.map((r: Record<string, unknown>): Want => ({ id: text(r.id), name: text(r.name), who: Array.isArray(r.for) ? r.for.map(String) : [], m2: Number(r.m2) || 0, beside: Array.isArray(r.beside) ? r.beside.map(String) : [], needs: text(r.needs) })) : [];
  const persons = list.map((told) => person(told, wants)), adults = list.flatMap((told, i) => (persons[i]!.stage === 'adult' && /parent|partner/.test(text(told.role)) ? [{ role: text(told.role), person: persons[i]! }] : []));
  // Grandparents share a bed, and so do parents or partners when there are two of them.
  const pair = ['grandparent', 'parent', 'partner'].map((role) => adults.filter((a) => a.role === role)).find((two) => two.length === 2) ?? [];
  // A life has no such roles: there it is the two who are given one bedroom.
  const ids = list.map((told) => text(told.id)), bed = wants.filter((w) => BED.test(`${w.id} ${w.name}`) && !GUEST.test(w.id)).map((w) => persons.filter((p, i) => p.stage === 'adult' && w.who.includes(ids[i]!))).find((two) => two.length === 2);
  return { persons, couple: bed ?? pair.map((a) => a.person), staff: 0, wants, known: true };
}
/** Somebody as a design lists them: who has which room to sleep in. */
export interface Dweller { id: string; name: string; age: number; does?: string; room?: string }
/** The household as the design itself lists it, with the work and the wishes of its life where one is written: a plan is newer than its cast. */
export function readDwellers(list: readonly Dweller[], life?: unknown): People {
  if (list.length === 0) return readPeople(life);
  const told = life ? readPeople(life) : NOBODY, own = readPeople({ people: list.map((p) => ({ ...p, work: p.does })) }), first = (name: string): string => name.split(' ')[0]!.toLowerCase();
  const persons = own.persons.map((p, i): Person => { const known = told.wants.length > 0 ? told.persons.find((o) => first(o.name) === first(p.name)) : undefined; return { ...p, ...known, name: p.name, sleepsIn: list[i]!.room ?? known?.sleepsIn ?? null, room: known?.room ?? null }; });
  const shared = persons.filter((p) => p.stage === 'adult' && persons.some((o) => o !== p && o.stage === 'adult' && p.sleepsIn && o.sleepsIn === p.sleepsIn && Math.abs((o.age ?? 0) - (p.age ?? 0)) < 21));
  return { persons, couple: shared.length === 2 ? shared : [], staff: 0, wants: told.wants, known: true };
}
/** Those who work in an office. */
export const readStaff = (count: number): People => ({ persons: [], couple: [], staff: count, wants: [], known: count > 0 });

/** Names in a sentence: "Ann, Ben and Cem". */
export const names = (list: readonly { name: string }[]): string => list.map((p) => p.name).join(', ').replace(/, ([^,]*)$/, ' and $1');
