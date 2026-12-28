import type { Resident } from '@opencompanion/harbour';

export type Lane = 'shed' | 'charts' | 'bakery' | 'garden';
export type Stop = Lane | 'market' | 'studio' | 'screen' | 'yard';
export type Branch = 0 | 1;
export interface Chapter {
  stop: Stop;
  name: string;
  host: Resident;
  product: string;
  url: string;
  scene: string;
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
    scene:
      'We light the pier when the last ferry comes in. Grandad’s lantern is gone. Do we look for it quietly or put the word out?',
    choices: ['Ask the family first', 'Invite the whole quay'],
    after: [
      'I’ll keep the old photographs between us.',
      'I’ll pin up a sketch. The family photographs stay private.',
    ],
  },
  {
    stop: 'studio',
    name: 'Two frames of film',
    host: 'rose',
    product: 'Companion Scan',
    url: 'https://ci.computer/scan',
    scene:
      'I paused yesterday’s film. The hook is empty in both frames. The brass case is by the slipway in one and under a blue awning in the next. What does that tell us?',
    choices: ['Follow the brass case', 'Ask who stole it'],
    after: [
      'A blue awning. The boat shed! Let’s ask Felix.',
      'A camera can’t tell us that. Felix might recognise the case.',
    ],
  },
  {
    stop: 'shed',
    name: 'Under the blue awning',
    host: 'felix',
    product: 'Companion Memory',
    url: 'https://ci.computer/memory',
    scene:
      'The case held a spare lens. Nell left me two notes. One is a private letter. The other is a repair ticket. Which should we read together?',
    choices: ['Read the repair ticket', 'Request the letter'],
    after: [
      'The ticket says “glass replaced, wick sent to Hugo.”',
      'Nell wants to keep that letter private. The ticket sends us to Hugo.',
    ],
  },
  {
    stop: 'garden',
    name: 'A gardener’s choice',
    host: 'hugo',
    product: 'OpenCompanion',
    url: 'https://opencompanion.org/?gallery=scenes',
    scene:
      'Found the lamp! The old wick is too short. I’ve made two little electric lights that fit inside it. Pick the colour we’ll see across the water.',
    choices: ['Warm amber', 'Sea green'],
    after: [
      'Amber it is. Like a bakery window on a wet morning.',
      'Sea green. Nell will know it’s ours even from the far jetty.',
    ],
  },
  {
    stop: 'charts',
    name: 'The tide turns',
    host: 'nadia',
    product: 'Companion Compass',
    url: 'https://ci.computer/compass',
    scene:
      'The tide covers the steps at dusk. Shall I mark the long, level market road for the procession or put a viewing point in the cinema courtyard?',
    choices: ['Mark the market road', 'Choose the courtyard'],
    after: [
      'I’ll chalk an arrow at each turn and start the walk at the bakery.',
      'I’ll face the chairs toward the pier and leave a wide aisle.',
    ],
  },
  {
    stop: 'bakery',
    name: 'A place at the table',
    host: 'nell',
    product: 'Companion Memory',
    url: 'https://ci.computer/memory',
    scene: 'There’s one tray left for the night shift. Which should I put down for next year’s festival?',
    choices: ['Save the lemon buns', 'Save the oat cakes'],
    after: ['Lemon buns. I’ll leave a tray by the radio desk.', 'Oat cakes. I’ll wrap some for the ferry crew.'],
  },
  {
    stop: 'yard',
    name: 'Ten seconds on air',
    host: 'liv',
    product: 'OpenCompanion',
    url: 'https://opencompanion.org/',
    scene:
      'The light is ready. I have the sound of the harbour bell and the children counting down together. How should we open the broadcast?',
    choices: ['Ring the bell', 'Count down together'],
    after: ['Three rings, then silence. Watch the screen.', 'Ten voices on the last beat. Watch the screen.'],
  },
  {
    stop: 'screen',
    name: 'The last ferry',
    host: 'rose',
    product: 'Companion Hub',
    url: 'https://ci.computer/hub',
    scene: 'The light is in the window. What should we leave the next person who comes here?',
    choices: ['A festival postcard', 'A private family ending'],
    after: [
      'The postcard carries a link to the start of the story. Your choices stay here.',
      'The family keeps the last reel. Only this browser remembers the ending.',
    ],
  },
];
const key = 'lantern-quay.festival.v1';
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
  constructor() {
    try {
      this.choices = readChoices(localStorage.getItem(key));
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
      1: a[0] ? 'Nell’s sketch brought everyone over. ' : 'I’ll show you the film here in private. ',
      3: a[2] ? 'Thanks for leaving Nell’s letter closed. ' : 'Felix sent you with the ticket. ',
      5: a[4] ? 'Nadia is saving you a seat. ' : 'Nadia’s arrows lead right to my door. ',
      6: 'I can see your ' + this.colour + ' light. ',
    };
    return (lead[this.next] ?? '') + this.current.scene;
  }
  private write() {
    try {
      localStorage.setItem(key, JSON.stringify(this.choices));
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
