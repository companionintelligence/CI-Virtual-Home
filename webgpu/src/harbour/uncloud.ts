import type { Resident } from '@opencompanion/harbour';

// Two deliberately small views of the same fictional job. No live app,
// visitor history, imports, sync, chat or model is needed to play a scene.
type View = { label: string; input: string; draft: string };
type Job = {
  app: string; slug: string; service: string;
  task: string; request: string; withheld: string; views: [View, View];
};

export const jobs = {
  rose: {
    app: 'Immich', slug: 'immich', service: 'Google Photos',
    task: 'Caption the last ferry',
    request: 'Nell wants a picture for the poster. I keep the family album on my Core. What can my agent use for the caption?',
    withheld: 'Family portraits and photo locations',
    views: [
      { label: 'Pier sketch only', input: 'Pencil sketch of a lantern on an empty pier.',
        draft: 'One light on the pier. Come see who answers.' },
      { label: 'Include the ferry time', input: 'Pencil sketch of a lantern on the pier. The last ferry arrives at dusk.',
        draft: 'Meet us at the lantern as the last ferry comes in at dusk.' },
    ],
  },
  nell: {
    app: 'Mealie', slug: 'mealie', service: 'Paprika',
    task: 'Bake for the night shift',
    request: 'My recipes live on the bakery computer. I need a note for the next baker. How much should the agent see?',
    withheld: 'Crew names and the family recipe',
    views: [
      { label: 'Just the head count', input: 'One bun per deckhand. Eight deckhands.',
        draft: 'Put eight buns in the tin for the night shift.' },
      { label: 'Add the tray size', input: 'Eight deckhands need one bun each. Two trays of six make twelve buns. Four are spare.',
        draft: 'Bake two trays. Pack eight buns for the crew and leave four for the counter.' },
    ],
  },
  felix: {
    app: 'Paperless-ngx', slug: 'paperless', service: 'Evernote',
    task: 'Trace a missing lamp',
    request: 'I filed a repair slip beside a letter from Nell on my own machine. Which part of the slip can the agent read?',
    withheld: 'Nell’s letter and the billing address',
    views: [
      { label: 'Repair line only', input: 'Lantern 14. New glass fitted.',
        draft: 'The glass is fixed. I still need a name for the handover.' },
      { label: 'Include the handover', input: 'Lantern 14. New glass fitted. Hugo collected it for a wick.',
        draft: 'Hugo has the lantern. Ask at the nursery about the wick.' },
    ],
  },
  hugo: {
    app: 'Home Assistant', slug: 'home-assistant', service: 'Google Home',
    task: 'Light the greenhouse',
    request: 'I run the nursery lights from my Core. Can the agent suggest a cue for tonight? I’ll work the switch.',
    withheld: 'Household routines and control of the lights',
    views: [
      { label: 'Lamp names only', input: 'Nursery lamps available in amber or sea green.',
        draft: 'Try the amber lamp first and check the view from the pier.' },
      { label: 'Add the dusk reading', input: 'Nursery lamps in amber or sea green. The dusk sensor reads low. The pier is lit amber.',
        draft: 'Try sea green at dusk so the ferry can pick it out against the amber pier.' },
    ],
  },
  nadia: {
    app: 'Grist', slug: 'grist', service: 'Airtable',
    task: 'Find a dry route',
    request: 'The tide sheet is on my chart room computer. The festival needs a sign. Which rows should my agent use?',
    withheld: 'Volunteer phone numbers and home addresses',
    views: [
      { label: 'Tide row only', input: 'At high tide the lower steps are under water.',
        draft: 'High tide tonight. Keep clear of the lower steps.' },
      { label: 'Include the path survey', input: 'High tide covers the steps. The market road stays dry and level.',
        draft: 'Follow the level market road to the pier. High tide covers the steps.' },
    ],
  },
  liv: {
    app: 'AudioMass', slug: 'audiomass', service: 'Adobe Audition',
    task: 'Cue the harbour bell',
    request: 'I trim the recording in my browser. Can my agent write a radio cue from the cut list alone?',
    withheld: 'The raw audio and children’s voices',
    views: [
      { label: 'Use the clip title', input: 'Clip title is Harbour bell.',
        draft: 'Fade down the music and bring up the harbour bell.' },
      { label: 'Add the cut times', input: 'Harbour bell. Three rings in seven seconds. Ten seconds on air.',
        draft: 'Roll all three rings. Leave the last three seconds clear for the ferry to answer.' },
    ],
  },
} as const satisfies Record<Resident, Job>;

export type Scope = 0 | 1;

// These are the words a visitor can check against the selected view. Put the
// arithmetic and the colour choice in the brief, not in a model's guesses.
// Both prompt and check use the same list. Never borrow from the other scope.
type Brief = { action: string; keep: string[] };
const briefs: Record<Resident, [Brief, Brief]> = {
  rose: [
    { action: 'Caption the sketch.', keep: ['lantern', 'empty pier'] },
    { action: 'Invite visitors to meet the last ferry.', keep: ['pier', 'ferry', 'dusk'] },
  ],
  nell: [
    { action: 'Tell the baker what to pack.', keep: ['pack eight buns', 'deckhands'] },
    { action: 'Give the baker the two instructions.', keep: ['bake two trays', 'pack eight buns'] },
  ],
  felix: [
    { action: 'Record the completed repair.', keep: ['Lantern 14', 'new glass'] },
    { action: 'Write a handover note.', keep: ['Hugo collected', 'Lantern 14', 'for a wick'] },
  ],
  hugo: [
    { action: 'Suggest an available colour.', keep: ['amber', 'nursery'] },
    { action: 'Recommend the contrasting lamp.', keep: ['try sea green', 'amber pier'] },
  ],
  nadia: [
    { action: 'Warn visitors of the danger.', keep: ['avoid the lower steps', 'high tide'] },
    { action: 'Write a sign pointing to the dry route.', keep: ['the market road stays dry', 'high tide covers the steps'] },
  ],
  liv: [
    { action: 'Cue the producer to play the named clip.', keep: ['Harbour bell'] },
    { action: 'Give a timed radio cue.', keep: ['Harbour bell', 'three rings in seven seconds', 'ten seconds on air'] },
  ],
};

export function draftPrompt(id: Resident, scope: Scope) {
  const { action, keep } = briefs[id][scope];
  return 'Draft one line using only this fictional material. ' + jobs[id].views[scope].input + ' ' +
    action + ' Include each phrase exactly: “' + keep.join('”, “') + '”. No extra names or numbers.';
}

// A conservative check for these twelve short English briefs, not a general
// fact checker. A near miss can be reviewed without speaking the model's
// unsupported answer or retrying the request behind the visitor's back.
const widerDetails: Record<Resident, RegExp> = {
  rose: /\b(?:ferry|dusk)\b/,
  nell: /\b(?:trays?|spares?)\b/,
  felix: /\b(?:hugo|wick|collected)\b/,
  hugo: /\b(?:sensor|pier|dusk)\b/,
  nadia: /\b(?:market|road)\b/,
  liv: /\b(?:rings?|seconds?)\b/,
};

const normalise = (line: string) => ' ' + line.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
const extraNumber = /\d|\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand)\b/;

export function draftWarning(id: Resident, prompt: string, reply: string): string | undefined {
  const scope = ([0, 1] as const).find(index => prompt === draftPrompt(id, index));
  if (scope === undefined) return 'Choose an example to check this draft.';
  const line = normalise(reply);
  const { keep } = briefs[id][scope];
  // Remove only approved quantities in context. Checking a bag of numbers
  // alone would accept swapped bun counts or an extra, conflicting instruction.
  let rest = line;
  if (id === 'nell') {
    rest = rest.replace(/\beight deckhands\b/, '').replace(/\bone bun each\b/, '');
    if (scope === 1) rest = rest.replace(/\bfour (?:(?:are|as) )?spares?\b/, '');
  }
  for (const phrase of keep) rest = rest.replace(normalise(phrase), ' ');
  if (!keep.every(phrase => line.includes(normalise(phrase))) ||
      (scope === 0 && widerDetails[id].test(line)) ||
      // Nadia has a conditional warning, never a live tide reading.
      (id === 'nadia' && /\b(?:currently|now|at present|already|today|tonight|this (?:morning|afternoon|evening))\b/.test(line)) ||
      extraNumber.test(rest) ||
      /\b(?:never|not|don t|instead|each deckhand|per deckhand)\b/.test(line)) {
    return 'Draft held for review. Check the selected facts.\n' + jobs[id].views[scope].input;
  }
}
