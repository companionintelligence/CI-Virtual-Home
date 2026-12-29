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

// A short instruction per view lets a small model use the approved details
// without repeating a quoted chapter title or learning the other view.
const directions: Record<Resident, [string, string]> = {
  rose: ['Caption the sketch. Mention the lantern and where it stands.', 'Invite visitors to the pier. Include when the ferry arrives.'],
  nell: ['Tell the night baker how many buns to pack and for whom.', 'Tell the baker how many full trays to bake and how many buns to pack.'],
  felix: ['Write the lantern number and the completed repair. Leave out the cause.', 'Write a handover note naming who collected the lantern and why.'],
  hugo: ['Suggest one available lamp colour for the nursery.', 'Suggest a colour that contrasts with the pier and explain why.'],
  nadia: ['Warn visitors which steps to avoid and when.', 'Name the dry road and the hazard. Omit directions and turns.'],
  liv: ['Tell the radio producer which clip to play by name.', 'Give the radio producer a timed cue. Include how many rings and how many seconds they take.'],
};

// A short, inspectable request. The UI renders this exact text before a
// visitor can send it. No other view or withheld field is interpolated.
export function draftPrompt(id: Resident, scope: Scope) {
  const job = jobs[id];
  return 'Draft one line using only this fictional material. ' + job.views[scope].input + ' ' + directions[id][scope];
}
