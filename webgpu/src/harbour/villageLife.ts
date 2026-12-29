import { HarbourLife, converse, type Resident, type Memory, type DialogueOptions } from '@opencompanion/harbour';
import { type Festival, type Stop } from './festival';
import { QuayStorage, relationshipKey } from './checkpoint';
import { personas } from './personas';
import { planAnswer, planFor } from './plans';

export const visits = {
  nell: {
    welcome: 'One tray left. Have a taste while it’s hot. Would you take a lemon bun on a crossing?',
    stop: 'bakery',
    name: 'Last Crumb',
    work: 'Nell bakes lemon buns and oat cakes at Last Crumb. Hugo always saves her a seat.',
    ask: 'What is baking?',
    question: 'What would you bake for the ferry crew at Last Crumb, and why?',
    answer: 'Lemon buns for the crew. Oat cakes travel better, but a warm bun makes the whole cabin smell like home.',
    why: 'On my first night here I missed supper. Hugo waited on the pier with a bowl of soup and two spoons.',
    topic: /\b(bak(?:e|ed|ing)|buns?|oat cakes?|tray|supper|lemon)\b/i,
    product: 'Memory',
    url: 'https://ci.computer/memory',
  },
  rose: {
    welcome: 'Look at the hook on the left. Same hook, same tide mark. Now watch the brass case.',
    stop: 'studio',
    name: 'Film studio',
    work: 'Rose aligns frames by the hook. The brass case moves from the slipway to the blue awning. Neither frame shows who moved it.',
    ask: 'How do you compare?',
    question: 'How do you compare two frames of film without guessing who did what?',
    answer: 'Line up the hooks. The brass case goes from the slipway to the blue awning. Neither frame shows who moved it.',
    why: 'Nell once asked me to stop the projector. She’d spotted a familiar hand I was about to crop out.',
    topic: /\b(frames?|compare|slipway|awning|case|hook|moved|stole)\b/i,
    product: 'Scan',
    url: 'https://ci.computer/scan',
  },
  felix: {
    welcome: 'Two notes on the bench. The one with the oil stain is ours to read. Want a look?',
    stop: 'shed',
    name: 'The Blue Oar',
    work: 'At the Blue Oar the only paper Felix can read aloud is the lantern lens repair ticket. Nell’s sealed letter stays private.',
    ask: 'Which note is public?',
    question: 'Which note can we read at the Blue Oar and which should we leave alone?',
    answer: 'The repair ticket is ours to read. I’d leave Nell’s letter sealed. Even the steam from my kettle makes me nervous.',
    why: 'Rose taught me to look for the stamp on the back of a picture. Sometimes you can find its owner that way.',
    topic: /\b(letter|sealed|repair|ticket|envelope|papers?|public note)\b/i,
    product: 'Memory',
    url: 'https://ci.computer/memory',
  },
  hugo: {
    welcome: 'I’ve grown two lights under glass. Which one catches your eye from the water?',
    stop: 'garden',
    name: 'Glass Garden',
    work: 'Hugo tests amber and sea green lights at the Glass Garden. Nadia checks the view from a bench.',
    ask: 'Which light and why?',
    question: 'Which of your two lights would you put in the Glass Garden window and why?',
    answer: 'I’d go for amber. Sea green looks lovely, but in this window it’s competing with half an acre of leaves.',
    why: 'Nadia sat me on the low bench. From down there the rosemary was getting a better view than the audience.',
    topic: /\b(lights?|colou?rs?|amber|sea green|window|nursery)\b/i,
    product: 'OpenCompanion',
    url: 'https://opencompanion.org/?gallery=scenes',
  },
  nadia: {
    welcome: 'The tide just took another step. Walk the route with me once before we announce it.',
    stop: 'charts',
    name: 'Tide & Sound',
    work: 'Nadia checks the route for Liv’s broadcast. High tide covers the steps. The market road is level.',
    ask: 'A step-free route?',
    question: 'How would you guide a wheelchair user past the steps at high tide in this story?',
    answer: 'Take the level market road from the bakery. Two turns. I’ll check the width by the stalls before Liv reads it out.',
    why: 'Liv can correct a bulletin in ten seconds. Getting everyone back up a flooded lane takes rather longer.',
    topic: /\b(routes?|level|steps?|wheelchair|high tide|road|courtyard|path)\b/i,
    product: 'Compass',
    url: 'https://ci.computer/compass',
  },
  liv: {
    welcome: 'Ten seconds. One microphone. Want to hear how the children did on their first take?',
    stop: 'yard',
    name: 'Broadcast yard',
    work: 'Liv can open with the harbour bell or a children’s countdown. Felix lent her first record.',
    ask: 'Open the show',
    question: 'Improvise your opening line for our ferry broadcast. Which recording would you use?',
    answer: '“Last ferry, can you hear us? Ten little voices have been waiting all day for you.” Then straight into the countdown.',
    why: 'Felix taped my first show. I’ve still got the bit where I forgot my own name. The kids deserve a first too.',
    topic: /\b(opening|play first|recordings?|radio|air|broadcast|countdown|children|bell)\b/i,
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
    answer: string;
    why: string;
    topic: RegExp;
    product: string;
    url: string;
  }
>;

// These are shared story beats. No branch value, private note or guessed outcome is interpolated.
const scenes = [
  'Nell’s first night in charge of the pier. Grandad’s lantern is missing. Rose filmed the slipway yesterday.',
  'At the film studio Rose sees a brass case on the slipway and then under a blue awning. Nobody is seen moving it.',
  'At the boat shed Felix recognises the brass lens case. The ticket says Hugo took the lamp for a wick.',
  'At the nursery Hugo has the missing lantern. Its wick is too short. Two electric lights fit.',
  'At Tide & Sound Nadia needs a viewing point while the tide covers the steps.',
  'Nell is saving a tray of lemon buns or oat cakes for the night shift at the bakery.',
  'Liv has ten seconds to fill. She can open with the harbour bell or the children counting down.',
  'Rose spots Grandad waving at the edge of the film. The family keeps the film, even if a postcard is shared.',
  'The ferry answered the light. The festival has finished.',
];
export function briefing(id: Resident, trail?: Festival) {
  const current = trail ? scenes[trail.next] : 'The first stop is Nell’s market.';
  return 'Last Ferry festival at Lantern Quay. ' + visits[id].work + ' ' + personas[id].motive + ' ' + current;
}

// These two buttons give directions and identify a document the visitor
// may read. Keep the answer fixed before a request or a notebook write.
export function isWorkFact(id: Resident, text: string) {
  return (id === 'nadia' || id === 'felix') && text.trim() === visits[id].question;
}

// The work starter also works outside a visit. At a workplace, accept the same question
// in the visitor's own words. Leave personal memories and attributed news to the SDK.
function written(id: Resident, text: string, trail?: Festival, venue?: string) {
  const visit = visits[id];
  if (text === visit.question) return visit.answer;
  if (
    /\b(remember|memory|my name|last time|last visit|what did I|told you|call me|i prefer|heard|news|gossip|rumou?rs?|happened)\b/i.test(
      text
    )
  )
    return;
  if (/\b(clue|hint)\b/i.test(text) && (trail || /\bfestival\b/i.test(text))) {
    if (!trail) return 'Nell is missing a lantern. Ask her about the empty hook at the market.';
    return trail.done ? 'The ferry answered. Rose keeps the film at the woodland cinema.' : trail.current.clue;
  }
  if (!venue) return;
  if (/^(why|how come|why does (that|this|it) matter( to you)?|what matters to you)[?!.]*$/i.test(text)) return visit.why;
  if (visit.topic.test(text)) return visit.answer;
  if (/\babout yourself\b/i.test(text)) return personas[id].quote;
  if (/\b(where|working|doing|busy|today|plans?|shift)\b/i.test(text)) {
    const work = trail && !trail.done && trail.current.host === id ? trail.current.scene : visit.welcome;
    return 'I’m with you at ' + venue + '. ' + work;
  }
}

function browserStorage() {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

// The SDK can continue in memory when the browser refuses a write. Track that
// condition without changing its storage layout or probing with extra writes.
function notebook(storage: Storage | null) {
  const state = { temporary: !storage };
  if (!storage) return { state, store: null };
  function access<T>(op: () => T) {
    try {
      const result = op();
      state.temporary = false;
      return result;
    } catch (error) {
      state.temporary = true;
      throw error;
    }
  }
  const store: Storage = {
    get length() { return storage!.length; },
    key: i => storage.key(i),
    getItem: key => access(() => storage.getItem(key)),
    setItem: (key, text) => access(() => storage.setItem(key, text)),
    removeItem: key => access(() => storage.removeItem(key)),
    clear: () => { throw Error('Only individual harbour records can be removed'); },
  };
  return { state, store };
}

// Use the SDK's normal turn, consent, memory and cancellation path. One
// temporary recollection supplies the scene to this resident alone. Never
// write authored context into the personal notebook, gossip or storage.
export class VillageLife extends HarbourLife {
  private readonly persistence: { temporary: boolean };
  private readonly scores: Partial<Record<Resident, number>> = {};
  private readonly records: Storage | null;
  constructor(storage: Storage | null = browserStorage(), now?: number) {
    const { state, store } = notebook(storage);
    super(store, now);
    this.persistence = state;
    this.records = storage;
    try {
      const saved = JSON.parse(storage?.getItem(relationshipKey) ?? '{}');
      for (const resident of Object.keys(visits) as Resident[]) {
        const score = saved?.[resident];
        if (Number.isInteger(score) && score > 0 && score <= 9999) this.scores[resident] = score;
      }
    } catch { state.temporary = true; }
  }
  relationship(id: Resident) {
    const count = this.scores[id] ?? 0;
    return count >= 10 ? 'Trusted friend' : count >= 5 ? 'Friend' : count >= 2 ? 'Familiar face' :
      count ? 'Just met' : 'New acquaintance';
  }
  connectWith(id: Resident) {
    this.scores[id] = Math.min(9999, 1 + (this.scores[id] ?? 0));
    try {
      if (this.records instanceof QuayStorage) this.records.connectWith(id);
      else this.records?.setItem(relationshipKey, JSON.stringify(this.scores));
    } catch { this.persistence.temporary = true; }
  }
  override reset() {
    super.reset();
    for (const resident of Object.keys(visits) as Resident[]) delete this.scores[resident];
    try { this.records?.removeItem(relationshipKey); } catch { this.persistence.temporary = true; }
  }
  get temporary() {
    return this.persistence.temporary;
  }
  override forget(id: Resident, memoryId: string) {
    // A visitor can save a note after first mentioning a detail in chat.
    // The SDK clears later turns. Also clear earlier ones for the same resident
    // so a correction or deletion cannot be undone by the next chat prompt.
    const rows = super.memories(id);
    const note = rows.find(row => row.id === memoryId)?.kind === 'note';
    super.forget(id, memoryId);
    if (note) {
      const oldest = rows.findLast(row => row.kind === 'conversation');
      if (oldest) super.forget(id, oldest.id);
    }
  }
  private active?: { id: Resident; fact: Memory };
  override memories(id: Resident): Memory[] {
    const saved = super.memories(id);
    return this.active?.id === id ? [this.active.fact, ...saved] : saved;
  }
  chat(id: Resident, text: string, options: DialogueOptions, trail?: Festival, venue?: string) {
    const asksAboutPlan = /^(?:what are your plans(?: for today)?|what are you planning|who are you working with)[?!.]*$/i.test(text.trim());
    const answer = (isWorkFact(id, text) || (!options.hosted && !options.endpoint)) &&
      (asksAboutPlan ? planAnswer(this, id) : written(id, text.trim(), trail, venue));
    if (answer) {
      options.signal?.throwIfAborted();
      this.recordTurn(id, text, answer);
      return Promise.resolve({ source: 'local' as const, text: answer });
    }
    const here = venue ? 'Meeting the visitor now at ' + venue + '. ' : '';
    const bond = this.scores[id] ? ' Visitor: ' + this.relationship(id) + '.' : '';
    // Supply only the authored request. The stored milestone and partner's
    // notebook are private and never go in another resident's prompt.
    const plan = asksAboutPlan ? planFor(this, id) : undefined;
    const context = plan && !plan.done ? 'Next request: “' + plan.step[0] + '” ' : '';
    const turn = { id, fact: { id: 'festival-scene', kind: 'witness' as const, text: context + here + briefing(id, trail) + bond } };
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
