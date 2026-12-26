// Homes that are designed in this program (src/scene/homes/<id>.ts) and come from there alone: scripts/build-homes.mjs writes down what a page needs of them.
import type { CastingFamily } from '../../../assets/story/types.ts';
import { readJson } from './repo.ts';

export interface DesignFacts { name: string; style: string; areaSqm: number; storeys: number; people: { id: string; room?: string; level?: string }[]; core?: { room: string; level: string } }
export const designs = readJson<Record<string, DesignFacts>>('webgpu/site/data/designs.json');
/** What is known of a home's rooms comes from the copy that the walk reads, so that pages, drawn plans and tour agree. */
export const houseFile = (id: string): string => `webgpu/public/homes/${id}.json`;

type Cast = CastingFamily & { coreSpot?: { room: string; level?: string }; members?: { id?: string; name?: string; room?: string; level?: string; roomLabel?: string }[] };
/** The casting knows the rooms of the old home; in a designed one the design says whose room is whose, and where the Core stands. */
export function castIn<C extends Cast>(house: string, cast: C): C {
  const design = designs[house];
  if (!design) return cast;
  return { ...cast, ...(design.core && { coreSpot: design.core }), members: (cast.members ?? []).map(({ room: _room, level: _level, roomLabel: _label, ...m }) => { const own = design.people.find((p) => p.id === m.id); return { ...m, ...(own?.room && { room: own.room, level: own.level }) }; }) };
}
