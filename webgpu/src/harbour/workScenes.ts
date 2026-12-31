import type { Resident } from '@opencompanion/harbour';

type Pair<T> = readonly [T, T];
type Answer = { label: string; line: string };
type Branch = Answer & { options: Pair<Answer> };
type WorkScene = { offer: string; spares: string; branches: Pair<Branch> };
export type WorkCue = 'start' | 0 | 1;

const line = (label: string, line: string): Answer => ({ label, line });
function branch(label: string, line: string, left: Answer, right: Answer): Branch {
  return { label, line, options: [left, right] };
}

// These are short rehearsals. Nothing here writes a festival choice, tells a
// provider what was picked or changes who witnessed a handoff.
export const workScenes: Record<Resident, WorkScene> = {
  rose: {
    offer: 'Hold the film by its edges for me. We can start with the empty hook or see where the case turns up.',
    spares: 'Set one behind the screen. Now we can make a shadow show of the ferry for Nell. Can you do a gull with your hands?',
    branches: [
      branch('Rewind to the hook', 'See that sleeve at the edge? Nell would know that cuff anywhere. Leave it in or crop it for the postcard?',
        line('Keep the full frame', 'There’s the little wave Nell spotted. I’ll leave the full frame on our family reel. She can have the front seat tonight.'),
        line('Crop the postcard', 'That leaves the hook and a sliver of silver water. A lovely postcard. The wave can stay on Nell’s reel.')),
      branch('Hold on the awning', 'There’s the brass case under the stripes. Our film skips a few seconds. What should the audience see in that gap?',
        line('A few blank frames', 'One, two, three beats of black. Now you can feel the time we lost. Nobody gets blamed for moving the case.'),
        line('A title card', '“A little later, by the blue awning.” Good. Felix can recognise the case from here, even in black and white.')),
    ],
  },
  nell: {
    offer: 'Take the clean tongs. The last ferry crew are still queuing. Shall we pack warm buns or something for the crossing?',
    spares: 'Hang one over the side hatch so the late crew can find us. Leave the others for the table. I want to see who nicks my last bun.',
    branches: [
      branch('Pack lemon buns', 'That smell will get the whole queue turning round. How do you want to finish them before they cool?',
        line('A curl of peel', 'That little yellow twist is Gran’s signature. Hugo’s spotted it from the other end of the pier. Better put one aside.'),
        line('Sugar and a shake', 'Hold the bag shut. One shake and you’ve got sugar on every bun and both my shoes. Now we match.')),
      branch('Wrap oat cakes', 'Good travellers, those. I’ve got one sheet of paper left. How shall we divide the last pair?',
        line('For the night shift', 'Fold the corners in tight. The night watch can split them at dawn, when the bell’s all they’ve got for company.'),
        line('Save Nell a seat', 'One for me? Move that flour sack over then. I haven’t eaten sitting down at a festival in years.')),
    ],
  },
  felix: {
    offer: 'Mind the kettle. There’s a repair slip and a sealed letter on the bench. Which one shall we put in order first?',
    spares: 'Leave one by my bench. I can finally tell an oil stain from a full stop on this repair ticket. Hugo can test the others.',
    branches: [
      branch('Read the ticket', '“Lantern lens. Hugo to collect for a new wick.” That explains the empty hook. Who needs the good news first?',
        line('Tell Nell', 'I’d say, “Found the paper trail, Nell. Save the search party a bun.” She’ll know exactly who I mean.'),
        line('Find Hugo', 'Try the Glass Garden. Follow the smell of rosemary and stop before you step on his seedlings.')),
      branch('Protect the letter', 'Seal’s intact. Nell will want it back after her shift. Shall we tuck it out of sight or give it back now?',
        line('Use a fresh sleeve', 'An empty record sleeve does nicely. I’ll put the repair ticket back in the tray before anyone starts filing it under jazz.'),
        line('Return it unopened', 'Straight to Nell’s hands, then. I’ll mind the kettle. There are some things even the postman needn’t hear over the radio.')),
    ],
  },
  hugo: {
    offer: 'Sit where the shortest spectator would. I need another pair of eyes on the amber and sea green lamps.',
    spares: 'Let’s line them up at different heights behind the rosemary. Would you sit on the low bench and tell me which one disappears?',
    branches: [
      branch('Try amber', 'See that gold rim on the leaves? From the low bench I can see the lamp, but the pane’s throwing a reflection. Any ideas?',
        line('Angle the shade', 'There. The glare’s gone from Nadia’s seat and every rosemary leaf has a little gold edge. That’s the one I’d show her.'),
        line('Lift the lamp', 'A handspan higher. Lovely. There’s room for the rosemary to grow before next year’s show, too.')),
      branch('Try sea green', 'Half my garden’s gone into hiding. How do we get that green light clear of the rosemary?',
        line('Move the pot', 'Gently now. Hear the terracotta scrape? A whole strip of clear glass and the front row gets a whiff of supper.'),
        line('Add a pale backing', 'That spare seed envelope fits perfectly. Now there’s a little green moon in the window. Nadia might like that for the finale.')),
    ],
  },
  nadia: {
    offer: 'I need a second pair of eyes before Liv goes on air. Shall we check the market road or rehearse a warning about the steps?',
    spares: 'I’d mark the turns from the bakery. Walk it with me first. We need to see each light from the last one and keep the road clear.',
    branches: [
      branch('Check market road', 'The road is level. There’s a stall at the first turn with its awning down. What should we check before the bulletin?',
        line('Measure the gap', 'Good catch. Let’s ask the stallholder to pull the crates in, then walk it again before we tell Liv it’s clear.'),
        line('Check the sightline', 'From this height the awning hides the second turn. I’ll ask Nell to point people towards the bakery while we check the sign.')),
      branch('Rehearse the warning', 'The tide’s over the steps and Liv has one breath before the bell. What should listeners hear first?',
        line('Name the hazard', '“Pier steps flooded. Please wait at the bakery for a route update.” Good. We can repeat that until the road’s checked.'),
        line('Name the meeting spot', '“Meet by the bakery. High tide has covered the steps.” Short enough for Liv to leave a beat before the bell.')),
    ],
  },
  liv: {
    offer: 'Come up to the mic. We’ve got ten seconds before the ferry rounds the point. Bell or countdown?',
    spares: 'I’d put one in the studio window and let the skipper answer with a blink. At last, a guest who can’t talk over the weather.',
    branches: [
      branch('Ring the bell', 'One ring. Let it fade. We’ve got five seconds left. Shall we call out to the skipper or leave a gap for the horn?',
        line('Call the skipper', '“Last ferry, this is Lantern Quay. Blink twice if you see us!” Look at that, the whole pier’s waving.'),
        line('Wait for the horn', 'There it is, right on cue. Felix will insist it’s in B flat. I’m letting him have that one.')),
      branch('Count down', 'I’ll take the mic myself. The children can count along off air. Want a big finish or a quiet one?',
        line('All together', '“Three, two, one, light up the quay!” I can hear the kids cheering through the glass. We did it.'),
        line('End on a whisper', '“Three… two… one.” Hear that soft slap under the boards? Even the tide got a solo tonight.')),
    ],
  },
};

export function startsWorkScene(text: string) {
  return /^(?:(?:how )?can (?:i|we) help(?: out)?|what (?:should|can) (?:we|i) do next|what do you need|let me help|what[’']?s next)[?!.]*$/i.test(text.trim());
}

// Accept the displayed label and short, unambiguous alternatives. Free text
// always goes back through the regular conversation and privacy checks.
export function chooseLine(choices: Pair<Answer>, text: string): 0 | 1 | undefined {
  const label = text.trim().toLowerCase().replace(/[!.?]+$/, '')
    .replace(/^(?:i[’']d like|i choose|let[’']s try) /, '').replace(/ please$/, '');
  if (label === choices[0].label.toLowerCase() || /^(?:1|(?:the )?first(?: one)?)$/.test(label)) return 0;
  if (label === choices[1].label.toLowerCase() || /^(?:2|(?:the )?second(?: one)?)$/.test(label)) return 1;
  const subject = label.replace(/^(?:a|the) /, '').replace(/^countdown$/, 'count down');
  if (subject.length < 4) return;
  const matches = choices.map(choice => (' ' + choice.label.toLowerCase()).endsWith(' ' + subject));
  if (matches[0] !== matches[1]) return matches[0] ? 0 : 1;
}
