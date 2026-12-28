import type { Resident } from '@opencompanion/harbour';

// These introductions appear in the public guide and before a visitor has made any choices.
// The host speaks the aside. The visiting neighbour speaks the reply.
export const personas = {
  nell: {
    role: 'Market baker',
    quote: 'Grandad always counted one more place than there were chairs.',
    motive: 'The night crew missed supper last year. Nell has kept a pot on the stove since noon.',
    confidant: 'hugo',
    aside: 'Hugo, lend me that big ladle. I’ve got seven bowls and eight people.',
    reply: 'Keep the ladle, Nell. I brought another bowl. You always count yourself last.',
    choices: ['Save Nell a seat', 'Split a dumpling'],
    outcomes: [
      'A seat for me? Slide over, Hugo. I’m eating my soup hot for once.',
      'Half each, then. You get the crispy side if you promise to come back tomorrow.',
    ],
  },
  hugo: {
    role: 'Allotment gardener',
    quote: 'One cracked pane makes two perfectly good seed trays.',
    motive: 'Hugo promised the children on the low bench a clear view of the light. His rosemary grew a foot.',
    confidant: 'nadia',
    aside: 'Nadia, sit here a moment. Can you see my window past the rosemary?',
    reply: 'Half of it. Either the pot moves or the light does. Shall I keep watch?',
    choices: ['Move the rosemary', 'Raise the light'],
    outcomes: [
      'A handspan to the left, then. If Nell smells roast potatoes, that’s the rosemary.',
      'I’ve been saving a shelf for something important. Knew it would come in handy.',
    ],
  },
  nadia: {
    role: 'Radio producer',
    quote: 'Three fingers means stand by. A closed fist means we’re still private.',
    motive: 'After a microphone caught her off guard, Nadia gives every guest a say in what goes on air.',
    confidant: 'liv',
    aside: 'Liv, if I close my fist halfway through your best story?',
    reply: 'I cut to the weather. And you can tell me the rest over chips.',
    choices: ['Cue the weather', 'Leave a quiet beat'],
    outcomes: [
      'Weather first. That gives our guest a whole minute to decide whether to come back.',
      'One, two. Hear the tide in that gap? I’ll keep a strip of it on the spare reel.',
    ],
  },
  liv: {
    role: 'Radio host',
    quote: 'My first caller was a gull. Stayed on the line for a minute.',
    motive: 'Tonight the children on the pier will hear themselves on Liv’s show. She still needs an opening record.',
    confidant: 'felix',
    aside: 'Felix, can I borrow the record that opened my first show?',
    reply: 'You still have it, Liv. I’ve kept the sleeve warm for eleven years.',
    choices: ['Play the flip side', 'Take it back to Felix'],
    outcomes: [
      'Eleven years and I’ve never turned it over. Felix, you’re introducing this one.',
      'Fair enough. Let’s take a microphone to the shop and catch the grand reunion.',
    ],
  },
  felix: {
    role: 'Record collector',
    quote: 'Mum filed the rent receipts under jazz. I still check every sleeve.',
    motive: 'Felix found a photograph inside a record sleeve. He refuses to put a stranger’s face in the window.',
    confidant: 'rose',
    aside: 'Rose, there’s a photograph in this sleeve. How do I find its owner?',
    reply: 'Show me the stamp on the back, Felix. We can start with the photographer.',
    choices: ['Trace the stamp', 'Leave word at the shop'],
    outcomes: [
      'There’s a gull in that stamp. I know the studio. I’ll ask Rose to come along.',
      'One small sign by the till. Whoever describes the picture gets to see it.',
    ],
  },
  rose: {
    role: 'Film archivist',
    quote: 'I’ll run it backwards. Look at the corner this time.',
    motive: 'Rose is trying to identify the hand that waves at the end of Nell’s family film.',
    confidant: 'nell',
    aside: 'Nell, whose hand is that at the very edge of the picture?',
    reply: 'Grandad’s. See the little finger? Broke it playing cricket. Never bent again.',
    choices: ['Hold on the wave', 'Keep it moving'],
    outcomes: [
      'Right there. I’ll print that frame for Nell. It’ll fit in her apron pocket.',
      'Run it at his speed. There’s the wave, then the camera wobbles as Nell waves back.',
    ],
  },
} as const satisfies Record<
  Resident,
  {
    role: string;
    quote: string;
    motive: string;
    confidant: Resident;
    aside: string;
    reply: string;
    choices: readonly [string, string];
    outcomes: readonly [string, string];
  }
>;
