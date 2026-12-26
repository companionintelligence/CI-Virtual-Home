import { IS } from './things';

/** What people do in a room. One room can serve several uses; the first it is found to have is what it is called by. */
export type Use = 'entry' | 'hall' | 'kitchen' | 'dining' | 'living' | 'work' | 'bed' | 'bath' | 'laundry' | 'store' | 'garage' | 'closet' | 'play' | 'other';

const PROGRAMS: Readonly<Record<string, readonly Use[]>> = {
  living: ['living'], den: ['living'], media: ['living'], bar: ['living'], sunroom: ['living'], playroom: ['play'], kitchen: ['kitchen'], 'kitchen-dining': ['kitchen', 'dining'], dining: ['dining'], 'bed-primary': ['bed'], 'bed-kid': ['bed'], 'bed-guest': ['bed'], nursery: ['bed'],
  bath: ['bath'], ensuite: ['bath'], powder: ['bath'], study: ['work'], library: ['living'], studio: ['work'], workspace: ['work'], meeting: ['work'], foyer: ['entry'], hall: ['hall'], laundry: ['laundry'], garage: ['garage'], gym: ['play'], greenhouse: ['work'],
};
const NAMES: readonly (readonly [Use, RegExp])[] = [
  ['garage', /garage|carport|parking/i], ['bath', /\bbath|ensuite|en-suite|powder|\bwc\b|shower|washroom|toilet/i], ['laundry', /laundry|scullery|utility/i],
  ['closet', /closet|dressing|wardrobe|coat|cloak/i], ['store', /\bstore|storage|pantry|cellar|mud ?room|supply|stock|archive|comms|server/i], ['bed', /bedroom|suite|nursery|kids'? room|sleeping|guest room|(boy|girl|child)'?s room|kids corner/i], ['kitchen', /kitchen|galley|break room/i], ['dining', /dining|breakfast/i],
  ['play', /playroom|kids zone|gym|playground/i], ['work', /study|office|consult|print|test|studio|atelier|workshop|desk|craft|\blab\b|meeting|print room|workroom|booth/i], ['living', /living|lounge|salon|family (room|corner)|great room|\bden\b|waiting|sitting|sun ?room|conservatory|garden room|library|snug|hearth|fireside|reading/i],
  ['entry', /entry|entrance|foyer|vestibule|reception|lobby/i], ['hall', /hall\b|landing|stair|passage|corridor|gallery|cloister/i],
];
const isLanding = /landing|stair|hall|passage/i;

/** Reads a room's uses from its program, its name and what stands in it. */
export function usesOf(name: string, program: string | undefined, types: readonly string[]): { uses: Set<Use>; use: Use } {
  const has = (what: RegExp): boolean => types.some((t) => what.test(t)), given = PROGRAMS[program ?? ''] ?? [], named = NAMES.filter(([, words]) => words.test(name)).map(([use]) => use),
    // A cellar is no living room for its bar, and a dressing room no hall for the way through it.
    told = (/cellar/i.test(name) && given[0] === 'living') || (named[0] === 'closet' && given[0] === 'hall') ? [] : given, uses = new Set<Use>([...told, ...(told.length > 0 && !/&|,| and /.test(name) ? [] : named)]);
  // A landing with a desk stays a landing: that is what has to be said about the desk.
  if (isLanding.test(name) && !/lounge|&/.test(name) && ![...uses].some((u) => u !== 'work' && u !== 'other')) uses.add('hall');
  if (has(IS.toilet) || has(IS.wash)) uses.add('bath');
  if (types.filter((t) => IS.cooker.test(t) || IS.sink.test(t) || IS.fridge.test(t)).length >= 2) uses.add('kitchen');
  if (has(IS.bed)) uses.add('bed');
  if (has(IS.dining) && types.filter((t) => IS.chair.test(t)).length >= 2 && !uses.has('work')) uses.add('dining');
  if (has(IS.sofa) && uses.size === 0) uses.add('living');
  const use = told[0] ?? named[0] ?? [...uses][0] ?? 'other';
  if (uses.size === 0) uses.add('other');
  return { uses, use };
}
