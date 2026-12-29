import type { Resident } from '@opencompanion/harbour';

const key = 'lantern-quay.festival.v1';

export type Lane = 'shed' | 'charts' | 'bakery' | 'garden';
export type Stop = Lane | 'market' | 'studio' | 'screen' | 'yard';
export type Branch = 0 | 1;
type DemoAction = { id: string; label: string; result?: string };
const hubTasks: DemoAction[] = [
  { id: 'product:hub', label: 'Find pictures with Immich', result: 'Rose picks the slipway photo in Immich on the Hub. Only the picture she chose goes on the poster.' },
  { id: 'product:mealie', label: 'Plan supper with Mealie', result: 'Nell scales the recipe in Mealie for eight deckhands. She sends the crew a shopping list and keeps the family recipe at home.' },
];

export interface Chapter {
  demo: { prompt: string; actions: DemoAction[] };
  stop: Stop;
  name: string;
  host: Resident;
  product: string;
  url: string;
  scene: string;
  clue: string;
  choices: [string, string];
  after: [string, string];
}

// One fictional festival. No real notes, scans, contacts or positions are read.
export const festival: readonly Chapter[] = [
  {
    stop: 'market',
    name: 'The empty hook',
    host: 'nell',
    product: 'Companion Hub',
    url: 'https://ci.computer/hub',
    demo: {
      prompt: 'Nell needs a poster and a supper list. Which app should she open on her Hub?',
      actions: hubTasks,
    },
    scene:
      'Grandad hung his lantern here for the last ferry. My first night in charge and the hook’s bare. Who do we ask?',
    clue: 'Rose filmed the slipway yesterday. Start with the hook on the left.',
    choices: ['Ask the family first', 'Invite the whole quay'],
    after: [
      'Just us, then. I’ll take Grandad’s photograph round to Rose myself.',
      'I’ll chalk a sketch on the bakery board. The family photographs stay home.',
    ],
  },
  {
    stop: 'studio',
    name: 'Two frames of film',
    host: 'rose',
    product: 'Companion Scan',
    url: 'https://ci.computer/scan',
    demo: {
      prompt: 'Rose lines up two visits in Companion Scan. Switch frames and watch the hook and the brass case.',
      actions: [
        { id: 'frame:0', label: 'Earlier frame' },
        { id: 'frame:1', label: 'Later frame' },
      ],
    },
    scene:
      'The hook’s bare in both frames. Morning, the brass case is on the slipway. Afternoon, under a blue awning. What can we say for certain?',
    clue: 'Look at the stripes on the awning. Felix works under one just like it at the boat shed.',
    choices: ['Follow the brass case', 'Ask who stole it'],
    after: [
      'Exactly. The case moved. I know those stripes from the Blue Oar. Let’s find Felix.',
      'I can’t see a single hand in either frame. Ask Felix if he recognises the case.',
    ],
  },
  {
    stop: 'shed',
    name: 'Under the blue awning',
    host: 'felix',
    product: 'Companion Core',
    url: 'https://ci.computer/core',
    demo: {
      prompt: 'Felix keeps the boatyard’s repair archive on Companion Core. Which page can he show the crew?',
      actions: [
        { id: 'product:core', label: 'Show the repair ticket',
          result: 'Felix opens Paperless-ngx on the workshop’s Core. The repair ticket says “new wick”. He leaves Nell’s letter sealed.' },
        { id: 'product:letter', label: 'Check the sealed letter',
          result: 'Felix slides the letter back. “It’s addressed to Nell. The workshop copy is on our Core.”' },
      ],
    },
    scene:
      'The case held a spare lens. Nell left a repair ticket and a sealed letter on my bench. Which do we read?',
    clue: 'The ticket is public. The last line says where the lamp went after the glass was fitted.',
    choices: ['Read the repair ticket', 'Request the letter'],
    after: [
      'Here, in my terrible handwriting. “New glass fitted. Lamp to Hugo for a wick.”',
      'I promised Nell that would stay sealed. The ticket says Hugo took the lamp.',
    ],
  },
  {
    stop: 'garden',
    name: 'A gardener’s choice',
    host: 'hugo',
    product: 'OpenCompanion',
    url: 'https://opencompanion.org/?gallery=scenes',
    demo: {
      prompt: 'Join Hugo in OpenCompanion. Preview both lantern colours in the garden before you choose one for the ferry.',
      actions: [
        { id: 'tint:0', label: 'Preview amber' },
        { id: 'tint:1', label: 'Preview sea green' },
      ],
    },
    scene:
      'Here’s the lantern. The wick’s worn down to a thread. Two electric lights from my seed bench fit the glass. Which shall we try?',
    clue: 'Try each light against the nursery window. Nadia can check the view from the quay.',
    choices: ['Warm amber', 'Sea green'],
    after: [
      'Amber, then. Like looking into Nell’s kitchen from the rain.',
      'Sea green. First thing I’ve grown under glass that shines at night.',
    ],
  },
  {
    stop: 'charts',
    name: 'The tide turns',
    host: 'nadia',
    product: 'Companion Compass',
    url: 'https://ci.computer/compass',
    demo: {
      prompt: 'Nadia wants to check her route in Companion Compass. Compare the chart with the view from the pier.',
      actions: [
        { id: 'pier', label: 'Go to the pier' },
        { id: 'chapter', label: 'Return to chart table' },
      ],
    },
    scene:
      'High tide. The lower steps have gone. Do I mark the level market road or put out chairs in the cinema courtyard?',
    clue: 'At high tide the steps disappear. Check where the procession can stop and still see the pier.',
    choices: ['Mark the market road', 'Choose the courtyard'],
    after: [
      'Two chalk arrows at the bakery. One more by the turn where the stones get rough.',
      'Chairs facing the pier. A wide aisle. And a place for Nell in the front row.',
    ],
  },
  {
    stop: 'bakery',
    name: 'A place at the table',
    host: 'nell',
    product: 'DIY Stick',
    url: 'https://ci.computer/store/p/server-on-a-stick',
    demo: {
      prompt: 'Nell has an old PC and a DIY Stick. Can she turn the spare computer into a kitchen server?',
      actions: [
        { id: 'product:stick', label: 'Use the spare PC',
          result: 'The DIY Stick installs Companion Hub on the spare PC. Nell opens Mealie in the kitchen and keeps the recipes on her own machine.' },
        { id: 'product:shop', label: 'Use the working till',
          result: '“My till is still in use!” Nell sets it aside. She wants an empty spare PC for the installer.' },
      ],
    },
    scene: 'Last year the crew got crumbs. I’ve set a whole tray aside tonight. What goes in the book for next year?',
    clue: 'Nell saves one tray for the night shift. Pick the treat the crew should get next year.',
    choices: ['Save the lemon buns', 'Save the oat cakes'],
    after: [
      'Lemon buns. Two extra for the deckhands who always claim they’ve eaten.',
      'Oat cakes. I’ll use Grandad’s tin so they stay crisp on the crossing.',
    ],
  },
  {
    stop: 'yard',
    name: 'Ten seconds on air',
    host: 'liv',
    product: 'OpenCompanion',
    url: 'https://opencompanion.org/',
    demo: {
      prompt: 'Meet Liv. Ask for news or invite another neighbour into the conversation.',
      actions: [
        { id: 'select:liv', label: 'Talk with Liv' },
      ],
    },
    scene:
      'Ten seconds to air. I’ve got three rings of the harbour bell and ten children counting down. What should the ferry hear?',
    clue: 'The bell has a long echo. Listen for the small voice that comes in late on the countdown.',
    choices: ['Ring the bell', 'Count down together'],
    after: [
      'Three rings. Now leave a gap for the ferry to answer.',
      'Ten to one. That little voice missed the cue. I’m keeping it.',
    ],
  },
  {
    stop: 'screen',
    name: 'The last ferry',
    host: 'rose',
    product: 'Companion Hub',
    url: 'https://ci.computer/hub',
    demo: {
      prompt: 'Rose is making a picture board for the ferry crew. Which part of the festival kit should she open?',
      actions: hubTasks,
    },
    scene: 'Look at the edge of the film. That’s Grandad waving. Shall I draw a postcard of the pier for visitors or end the show here?',
    clue: 'The film stays with Nell either way. The postcard can invite a friend to start their own story.',
    choices: ['A festival postcard', 'A private family ending'],
    after: [
      'The postcard carries a link to the start of the story. Your choices stay here.',
      'The family keeps the last reel. The ending stays in your story.',
    ],
  },
];
export function readChoices(value: string | null): Branch[] {
  try {
    const a: unknown = JSON.parse(value ?? '[]');
    if (Array.isArray(a) && a.length <= festival.length && a.every((x) => x === 0 || x === 1)) return a;
  } catch {
    /* A damaged record cannot skip ahead. */
  }
  return [];
}

export class Festival {
  choices: Branch[] = [];
  saved = true;
  constructor(private readonly storage?: Storage) {
    try {
      this.choices = readChoices((this.storage ?? localStorage).getItem(key));
    } catch {
      this.saved = false;
    }
  }
  get next() {
    return this.choices.length;
  }
  get done() {
    return this.next === festival.length;
  }
  get current() {
    return festival[Math.min(this.next, festival.length - 1)]!;
  }
  get colour() {
    return this.choices[3] === 1 ? 'sea green' : 'amber';
  }
  line() {
    const a = this.choices;
    if (this.done)
      return (
        'The ferry answers your ' +
        this.colour +
        ' light. ' +
        (a[4] ? 'The courtyard' : 'The market road') +
        ' fills with the sound of ' +
        (a[6] ? 'children counting down' : 'the bell') +
        '. Nell saved ' +
        (a[5] ? 'oat cakes' : 'lemon buns') +
        ' for next year. ' +
        this.current.after[a[7]!]
      );
    const lead: Record<number, string> = {
      1: a[0] ? 'Nell’s sketch drew a crowd. ' : 'Just us in here, as promised. ',
      2: a[1] ? 'A thief? Steady on. ' : 'You followed the stripes. ',
      3: a[2] ? 'Nell’s letter can wait. ' : 'I see you got the ticket. ',
      4: a[3] ? 'I can see that green from here. ' : 'Amber shows up well at dusk. ',
      5: a[4] ? 'Nadia saved me a seat. ' : 'Nadia’s arrows lead right to my door. ',
      6: a[5] ? 'Oat crumbs on the mic! ' : 'Lemon sugar on my faders! ',
      7: a[6] ? 'One voice still counting. ' : 'Hold that last ring. ',
    };
    return (lead[this.next] ?? '') + this.current.scene;
  }
  private write() {
    try {
      (this.storage ?? localStorage).setItem(key, JSON.stringify(this.choices));
      this.saved = true;
    } catch {
      this.saved = false;
    }
  }
  choose(step: number, choice: number) {
    if (this.done || step !== this.next || (choice !== 0 && choice !== 1)) return '';
    const response = this.current.after[choice];
    this.choices.push(choice);
    this.write();
    return response;
  }
  clear() {
    this.choices = [];
    this.write();
  }
}
