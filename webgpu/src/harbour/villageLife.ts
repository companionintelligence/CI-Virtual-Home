import { HarbourLife, converse, type Resident, type Memory, type DialogueOptions } from '@opencompanion/harbour';
import { type Festival, type Stop } from './festival';
import { personas } from './personas';
import { planAnswer, planFor } from './plans';
import { chatPrivacyAnswer, dialogueLimits } from './chatPrivacy';

export const visits = {
  nell: {
    setup: 'Nell used a DIY Stick to install Companion Hub on the bakery’s spare PC. The family recipes now live there.',
    welcome: 'One tray left for the night shift. Can you help me pick something that’ll survive a crossing?',
    stop: 'bakery',
    name: 'Last Crumb',
    work: 'Nell runs the market and bakes at Last Crumb. Lemon buns are warm now. Oat cakes travel better.',
    ask: 'What is baking?',
    question: 'What would you bake for the ferry crew at Last Crumb, and why?',
    answer: 'Lemon buns for the crew. Oat cakes travel better, but a warm bun makes the whole cabin smell like home.',
    why: 'On my first night here I missed supper. Hugo waited on the pier with a bowl of soup and two spoons.',
    topic: /\b(bak(?:e|ed|ing)|buns?|oat cakes?|tray|supper|lemon)\b/i,
    product: 'DIY Stick',
    url: 'https://ci.computer/store/p/server-on-a-stick',
  },
  rose: {
    setup: 'Rose keeps the family album on Companion Hub. She wants just one still for the festival poster.',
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
    setup: 'The repair log lives on the workshop’s Companion Core. Felix can share a ticket and leave the family letter sealed.',
    welcome: 'Two notes on the bench. The one with the oil stain is ours to read. Want a look?',
    stop: 'shed',
    name: 'The Blue Oar',
    work: 'At the Blue Oar the only paper Felix can read aloud is the lantern lens repair ticket. Nell’s sealed letter stays private.',
    ask: 'Which note is public?',
    question: 'Which note can we read at the Blue Oar and which should we leave alone?',
    answer: 'The repair ticket is ours to read. I’d leave Nell’s letter sealed. Even the steam from my kettle makes me nervous.',
    why: 'Rose taught me to look for the stamp on the back of a picture. Sometimes you can find its owner that way.',
    topic: /\b(letter|sealed|repair|ticket|envelope|papers?|public note)\b/i,
    product: 'Core',
    url: 'https://ci.computer/core',
  },
  hugo: {
    setup: 'Hugo stages the greenhouse in OpenCompanion to try the lights before the audience arrives.',
    welcome: 'The rosemary’s stolen the front row. Crouch down here. Which light stands out through the leaves?',
    stop: 'garden',
    name: 'Glass Garden',
    work: 'Hugo tests two lights in the Glass Garden. Amber stands out. Sea green melts into the rosemary.',
    ask: 'Which light and why?',
    question: 'Which of your two lights would you put in the Glass Garden window and why?',
    answer: 'I’d go for amber. Sea green looks lovely, but in this window it’s competing with half an acre of leaves.',
    why: 'Nadia sat me on the low bench. From down there the rosemary was getting a better view than the audience.',
    topic: /\b(lights?|colou?rs?|amber|sea green|window|nursery)\b/i,
    product: 'OpenCompanion',
    url: 'https://opencompanion.org/?gallery=scenes',
  },
  nadia: {
    setup: 'Nadia checks the pier in Companion Compass before she sends anyone down the steps.',
    welcome: 'The tide just took another step. Walk the route with me once before we announce it.',
    stop: 'charts',
    name: 'Tide & Sound',
    work: 'Nadia checks Liv’s route before the broadcast. High tide covers the steps. The market road is level.',
    ask: 'A step-free route?',
    question: 'How would you guide a wheelchair user past the steps at high tide in this story?',
    answer: 'Take the level market road from the bakery. Two turns. I’ll check the width by the stalls before Liv reads it out.',
    why: 'Liv can correct a bulletin in ten seconds. Getting everyone back up a flooded lane takes rather longer.',
    topic: /\b(routes?|level|steps?|wheelchair|high tide|road|courtyard|path)\b/i,
    product: 'Compass',
    url: 'https://ci.computer/compass',
  },
  liv: {
    setup: 'Liv keeps the raw recordings on her Hub. She wants a ten-second cue for the ferry.',
    welcome: 'Ten seconds to catch the ferry skipper’s ear. A ring of the bell or ten voices counting down?',
    stop: 'yard',
    name: 'Broadcast yard',
    work: 'Liv opens with the bell or a children’s countdown. If asked for an intro, say the actual line as if on air.',
    ask: 'Open the show',
    question: 'Improvise your opening line for our ferry broadcast. Which recording would you use?',
    answer: '“Last ferry, look to the pier. That bell’s for you. Give us a blast if you can see our lantern!”',
    why: 'Felix taped my first show. I’ve still got the bit where I forgot my own name. The kids deserve a first too.',
    topic: /\b(opening|play first|recordings?|radio|air|broadcast|countdown|children|bell)\b/i,
    product: 'Hub',
    url: 'https://ci.computer/hub',
  },
} as const satisfies Record<
  Resident,
  {
    setup: string;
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
// may read. Keep the answer fixed before a request or a model call.
export function isWorkFact(id: Resident, text: string) {
  return (id === 'nadia' || id === 'felix') && text.trim() === visits[id].question;
}

// The work starter also works outside a visit. At a workplace, accept the same question
// in the visitor's own words. Leave attributed news to the SDK.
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

// Refuse requests for personal recall locally, including the SDK's note starters.
export function isNotebookQuestion(text: string) {
  return /^(?:please\s+)?(?:remember\b|my name is\b|call me\b|i prefer\b)|\b(?:remember|memor(?:y|ies)|my name|last time|last visit|what did i|told you)\b/i.test(text.trim().replace(/\s+/g, ' '));
}

// Use a dedicated game slot. Never open an older SDK notebook, which may
// contain private chats. Festival branches and workplace endings are separate.
const key = 'lantern-quay:game:1';
function gameSlot(storage: Storage | null) {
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
    get length() { return storage.getItem(key) === null ? 0 : 1; },
    key: i => i === 0 ? key : null,
    getItem: () => access(() => storage.getItem(key)),
    setItem: (_, text) => access(() => storage.setItem(key, text)),
    removeItem: () => access(() => storage.removeItem(key)),
    clear: () => access(() => storage.removeItem(key)),
  };
  return { state, store };
}

export class VillageLife extends HarbourLife {
  private readonly persistence: { temporary: boolean };
  constructor(storage: Storage | null = browserStorage(), now?: number) {
    const { state, store } = gameSlot(storage);
    super(store, now);
    this.persistence = state;
  }
  get temporary() {
    return this.persistence.temporary;
  }
  // converse() calls these hooks after an answer. Only authored game
  // milestones, character events and branch choices belong in this world.
  override remember(_id: Resident, _text: string) {}
  override recordTurn(_id: Resident, _question: string, _reply: string) {}
  private active?: { id: Resident; fact: Memory };
  override memories(id: Resident): Memory[] {
    const saved = super.memories(id);
    if (this.active?.id !== id) return saved;
    // Both SDK transports build their context synchronously. Only public
    // character events may accompany the scene, including on the local bridge.
    const events = saved.filter(row => row.kind === 'gossip' || row.kind === 'witness' || row.kind === 'choice');
    // Keep setup separate from the scene so the SDK's per-fact limit
    // cannot truncate the product details on long festival turns.
    const setup: Memory = { id: 'workplace-setup', kind: 'witness', text: visits[id].setup };
    const limits: Memory = { id: 'dialogue-limits', kind: 'witness', text: dialogueLimits };
    return [this.active.fact, setup, limits, ...events];
  }
  chat(id: Resident, text: string, options: DialogueOptions, trail?: Festival, venue?: string) {
    const disclosure = chatPrivacyAnswer(text, options.hosted ? 'hosted' : options.endpoint ? 'bridge' : 'device');
    if (disclosure) {
      options.signal?.throwIfAborted();
      return Promise.resolve({ source: 'local' as const, text: disclosure });
    }
    if (isNotebookQuestion(text)) {
      options.signal?.throwIfAborted();
      return Promise.resolve({ source: 'local' as const, text: 'I don’t save personal notes or chats. Shall we get back to the festival?' });
    }
    const asksAboutPlan = /^(?:what are your plans(?: for today)?|what are you planning|who are you working with)[?!.]*$/i.test(text.trim());
    const answer = (isWorkFact(id, text) || (!options.hosted && !options.endpoint)) &&
      (asksAboutPlan ? planAnswer(this, id) : written(id, text.trim(), trail, venue));
    if (answer) {
      options.signal?.throwIfAborted();
      return Promise.resolve({ source: 'local' as const, text: answer });
    }
    const here = venue ? 'Meeting the visitor now at ' + venue + '. ' : '';
    // Send the authored scene, never the text of an earlier conversation.
    const plan = asksAboutPlan ? planFor(this, id) : undefined;
    const context = plan && !plan.done ? 'Next request: “' + plan.step[0] + '” ' : '';
    const turn = { id, fact: { id: 'festival-scene', kind: 'witness' as const, text: context + here + briefing(id, trail) } };
    this.active = turn;
    try {
      // The SDK builds its two prompts synchronously. Drop the temporary fact
      // before yielding so it cannot appear in later turns.
      return converse(this, id, text, options);
    } finally {
      if (this.active === turn) this.active = undefined;
    }
  }
}
