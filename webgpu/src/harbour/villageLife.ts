import { HarbourLife, converse, type Resident, type Memory, type DialogueOptions } from '@opencompanion/harbour';
import { type Festival, type Stop } from './festival';

export const visits = {
  nell: {
    welcome: 'One tray left before the boat comes in. What should we send down to the night crew?',
    stop: 'bakery',
    name: 'Last Crumb',
    work: 'Nell is preparing a tray for the night shift at Last Crumb.',
    ask: 'What is baking?',
    question: 'What would you bake for the ferry crew at Last Crumb, and why?',
    product: 'Memory',
    url: 'https://ci.computer/memory',
  },
  rose: {
    welcome: 'Look at the hook on the left. Now follow the case. What do you see?',
    stop: 'studio',
    name: 'Film studio',
    work: 'Rose keeps the harbour film archive and compares two views of the slipway.',
    ask: 'How do you compare?',
    question: 'How do you compare two frames of film without guessing who did what?',
    product: 'Scan',
    url: 'https://ci.computer/scan',
  },
  felix: {
    welcome: 'Two notes and only one of them is ours to read. Want to take a look?',
    stop: 'shed',
    name: 'The Blue Oar',
    work: 'Felix is helping at the Blue Oar boat shed. His workbench holds a repair ticket and a sealed letter. The letter is private.',
    ask: 'Which note is public?',
    question: 'Which note can we read at the Blue Oar and which should we leave alone?',
    product: 'Memory',
    url: 'https://ci.computer/memory',
  },
  hugo: {
    welcome: 'I’ve got two lights and one window. Which colour would you look for from the water?',
    stop: 'garden',
    name: 'Glass Garden',
    work: 'Hugo is testing amber and sea green lights at his nursery, the Glass Garden.',
    ask: 'Which light and why?',
    question: 'Which of your two lights would you put in the Glass Garden window and why?',
    product: 'OpenCompanion',
    url: 'https://opencompanion.org/?gallery=scenes',
  },
  nadia: {
    welcome: 'The tide is coming over the steps. Let’s find a way through for everyone.',
    stop: 'charts',
    name: 'Tide & Sound',
    work: 'Nadia plans a step-free route at Tide & Sound. The tide covers the quay steps. The market road is level.',
    ask: 'A step-free route?',
    question: 'How would you guide a wheelchair user past the steps at high tide in this story?',
    product: 'Compass',
    url: 'https://ci.computer/compass',
  },
  liv: {
    welcome: 'Ten seconds to air. Shall we start with the bell or the voices?',
    stop: 'yard',
    name: 'Broadcast yard',
    work: 'Liv has two recordings for the radio opening, the harbour bell and a children’s countdown.',
    ask: 'Open the show',
    question: 'Improvise your opening line for our ferry broadcast. Which recording would you use?',
    product: 'Hub',
    url: 'https://ci.computer/hub',
  },
} as const satisfies Record<
  Resident,
  {
    welcome: string;
    stop: Stop;
    name: string;
    work: string;
    ask: string;
    question: string;
    product: string;
    url: string;
  }
>;

// These are shared story beats. No branch value, private note or guessed outcome is interpolated.
const scenes = [
  'At the market Nell is looking for Grandad’s missing lantern before the ferry comes in.',
  'At the film studio Rose sees a brass case on the slipway and then under a blue awning. Nobody is seen moving it.',
  'At the boat shed Felix recognises the brass lens case. Only the repair ticket is public.',
  'At the nursery Hugo has the missing lantern. Its wick is too short. Two electric lights fit.',
  'At Tide & Sound Nadia needs a viewing point while the tide covers the steps.',
  'Nell is saving a tray of lemon buns or oat cakes for the night shift at the bakery.',
  'Liv is rehearsing the opening broadcast in the yard.',
  'Rose is screening the ferry film at the woodland cinema. The pier is lit.',
  'The ferry answered the light. The festival has finished.',
];
export function briefing(id: Resident, trail?: Festival) {
  const current = trail ? scenes[trail.next] : 'The first stop is Nell’s market.';
  return 'Last Ferry festival at Lantern Quay. ' + visits[id].work + ' ' + current;
}

// Use the SDK's normal turn, consent, memory and cancellation path. One
// temporary recollection supplies the scene to this resident alone. Never
// write authored context into the personal notebook, gossip or storage.
export class VillageLife extends HarbourLife {
  private active?: { id: Resident; fact: Memory };
  override memories(id: Resident): Memory[] {
    const saved = super.memories(id);
    return this.active?.id === id ? [this.active.fact, ...saved] : saved;
  }
  chat(id: Resident, text: string, options: DialogueOptions, trail?: Festival, venue?: string) {
    if (
      venue &&
      !options.hosted &&
      !options.endpoint &&
      /\b(where|working|doing|busy|today|plans?|shift)\b/i.test(text) &&
      !/\b(remember|memory|my name|last time|last visit|what did I|told you|call me|i prefer|heard|news|gossip)\b/i.test(
        text
      )
    ) {
      options.signal?.throwIfAborted();
      const answer =
        'I’m with you at ' +
        venue +
        '. ' +
        (trail && trail.current.host === id ? trail.current.scene : visits[id].welcome);
      this.recordTurn(id, text, answer);
      return Promise.resolve({ source: 'local' as const, text: answer });
    }
    const here = venue ? 'Meeting the visitor now at ' + venue + '. ' : '';
    const turn = { id, fact: { id: 'festival-scene', kind: 'witness' as const, text: here + briefing(id, trail) } };
    this.active = turn;
    try {
      // The SDK builds its two prompts synchronously. Drop the temporary fact
      // before yielding so even a notebook opened during a request is clean.
      return converse(this, id, text, options);
    } finally {
      if (this.active === turn) this.active = undefined;
    }
  }
}
