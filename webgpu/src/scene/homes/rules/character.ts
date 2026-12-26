import { isHall, isMain, sleepers } from './ask';
import type { Room, Thing } from './place';
import { m2, several, type Rule } from './rule';
import { HOUSEHOLD } from '../../furniture/household';
import { things } from '../../furniture/things';
import { IS } from './things';

/** Fittings and signs among the things drawn for the lives. */
const FITTED = /^(level-shower|low-basin|stone-basin|sign|labelled-bins|door-camera|lever-switch|step-edges|charge-post|fire-guard|dumbwaiter|room-curtain|bar-counter)$/;
/** What was drawn for the lives belongs to somebody; a radiator, a broom or a shower chair, which any household may have, tells nothing. */
const isPersonal = (type: string): boolean => IS.personal.test(type) || IS.childish.test(type) || (Object.hasOwn(things, type) && !Object.hasOwn(HOUSEHOLD, type) && !FITTED.test(type));
/** What tells of somebody: by its kind, because the design names it as somebody's, or because there are more of it than anybody needs, like nine clocks on one wall. */
const tells = (t: Thing): boolean => isPersonal(t.type) || t.own || /^(pin-board|wall-clock)$/.test(t.type) && (t.type === 'pin-board' || t.room!.things.filter((o) => o.type === t.type).length > 2);
/** What stands in a room, by kind, without what every room of its use has and without the small things that the site lays on tables by itself. */
const kinds = (r: Room): Set<string> => new Set(r.things.filter((t) => (t.w * t.d > 0.1 || isPersonal(t.type)) && !IS.lamp.test(t.type) && !/nightstand|rug|curtain/.test(t.type)).map((t) => t.type));
const alike = (p: Set<string>, q: Set<string>): number => { const both = [...p].filter((t) => q.has(t)).length; return both / Math.max(1, p.size + q.size - both); };

export const CHARACTER: readonly Rule[] = [
  {
    id: 'alike', heading: 'character', why: 'Rooms that are copies of each other belong to nobody.', hint: 'Start each room from its owner: what do they do there in the evening, and what have they kept?',
    look(place, say) {
      const rooms = place.rooms.filter((r) => ['bed', 'living', 'work'].includes(r.use) && r.things.length > 2);
      for (const [i, p] of rooms.entries()) for (const q of rooms.slice(i + 1)) if (p.use === q.use && alike(kinds(p), kinds(q)) >= 0.62) { say('should', q.name, `furnished like the ${p.name}: ${Math.round(alike(kinds(p), kinds(q)) * 100)} percent of the kinds of things are the same`); return; }
    },
  },
  {
    id: 'personal', heading: 'character', why: 'One should learn who lives here from what lies about.', hint: 'Work in progress, a hobby, an instrument, something inherited, something a child made: two or three in each main room.',
    look(place, say) {
      const own = place.things.filter((t) => tells(t)), rooms = place.rooms.filter((r) => isMain(r)), bare = rooms.filter((r) => ['bed', 'living', 'work'].includes(r.use) && !r.things.some((t) => tells(t))), n = Math.max(place.people.persons.length, 1);
      if (own.length < Math.max(3, n * 1.5)) say('should', 'Whole home', `${several(own.length, 'thing')} in all the house that tell of somebody`, { heavy: own.length < 2 ? 1.6 : 1.2 });
      else if (bare.length > rooms.length * 0.4) say('should', bare[0]!.name, `nothing in ${bare.length} of ${rooms.length} main rooms tells who uses them (${bare.slice(0, 4).map((r) => r.name).join(', ')})`);
      else if (own.length / Math.max(1, place.area) < 0.05) say('taste', 'Whole home', `${several(own.length, 'personal thing')} on ${m2(place.area)}`);
    },
  },
  {
    id: 'whose-room', heading: 'character', why: 'Everybody needs a corner that is theirs.', hint: 'One thing they made, one they use every day and one they would save from a fire.', only: 'home',
    look(place, say) {
      const who = [...sleepers(place)].filter(([p, r]) => r && p.stage !== 'baby'), bare = who.filter(([p, r]) => !r!.things.some((t) => tells(t)) && !(p.room && place.rooms.some((o) => o.name.toLowerCase() === p.room!.toLowerCase() && o !== r && o.things.some((t) => tells(t)))));
      if (who.length > 1 && bare.length > who.length / 2) say('taste', bare[0]![1]!.name, `nothing of their own in the rooms of ${bare.map(([p]) => p.name).join(', ')}`);
    },
  },
  {
    id: 'purpose', heading: 'character', why: 'A room without a name for what happens in it stays a leftover.', hint: 'Name it after a person or a deed, and furnish it for that.',
    look(place, say) {
      const vague = place.rooms.filter((r) => !r.niche && !isHall(r) && r.area > 8 && (r.use === 'other' || /undercroft|bonus|spare|flex|multi/i.test(r.name)));
      if (vague.length > 0) say(place.office ? 'taste' : 'should', vague[0]!.name, `${m2(vague[0]!.area)} that ${vague.length > 1 ? `, like ${several(vague.length - 1, 'other room')}, has` : 'has'} no clear use`.replace(' ,', ','));
      const display = place.rooms.filter((r) => /wine cellar|bar lounge|\bbar\b|theater|theatre|cinema|spa|sauna|gym|trophy|showcase|museum/i.test(r.name) && !place.office), n = place.people.persons.length;
      if (display.length > 0 && n > 0) say('taste', display[0]!.name, `the ${display.map((r) => r.name).join(' and the ')}: does anybody of these ${n} ask for ${display.length > 1 ? 'them' : 'it'}?`, { heavy: display.length });
    },
  },
];
