import { profiles, residents, type HarbourLife, type Resident } from '@opencompanion/harbour';
import { personas } from './personas';
import type { stations } from './layout';

// The first line belongs to the host, the second to the partner. Only the
// third, a witnessed outcome, may be recorded after the physical handoff.
type Step = readonly [request: string, reply: string, outcome: string];
type Project = {
  title: string;
  prop: string;
  place: typeof stations[number];
  hour: number;
  ties: readonly [string, string, string, string];
  steps: readonly [Step, Step, Step];
};

export const projects = {
  rose: {
    title: 'A wave for Nell', prop: 'film frame', place: 'studio', hour: 10,
    ties: ['Cautious neighbours', 'Comparing memories', 'Restoration partners', 'Family friends'],
    steps: [
      ['Can you make out that little finger, Nell?', 'Bent at the tip. That’s Grandad on the quay.', 'Nell recognised her grandfather’s hand in my film.'],
      ['Hold this against the lamp. Have I cropped too much?', 'A little. Leave room for the hand waving back.', 'Nell helped me recover both sides of the wave.'],
      ['Will you keep the first print?', 'In my apron. I’d like to show the night crew.', 'I gave Nell the first print of her grandfather’s wave.'],
    ],
  },
  nell: {
    title: 'Supper after closing', prop: 'supper tin', place: 'screen', hour: 18,
    ties: ['Old neighbours', 'Supper scouts', 'Kitchen partners', 'Chosen family'],
    steps: [
      ['Hugo, try the catch. Does it leak?', 'Only when you tip it. Twist the lid another notch.', 'Hugo helped me seal a supper tin for the night crew.'],
      ['Room for one more bun under the lid?', 'Yes, but that one has your name on it.', 'Hugo saved a bun for me while we packed supper.'],
      ['Will you take the last tin to the projectionist?', 'If you sit down with us before the film starts.', 'Hugo and I set a place for everyone at the late screening.'],
    ],
  },
  hugo: {
    title: 'The seed library', prop: 'seed tray', place: 'screen', hour: 8,
    ties: ['Friendly rivals', 'Field testers', 'Garden partners', 'Co-founders'],
    steps: [
      ['Nadia, which row blocks your view of the screen?', 'The tall one. I can just see over the thyme.', 'Nadia helped me pick low herbs for the cinema garden.'],
      ['Read the label with your eyes closed.', 'Two ridges for rosemary. I can feel them.', 'Nadia and I tested tactile labels for our seed trays.'],
      ['Could we lend these out after the film?', 'I’ll ask listeners to bring back a handful of seeds.', 'Nadia and I opened a seed exchange at the cinema.'],
    ],
  },
  nadia: {
    title: 'A minute off air', prop: 'cue cards', place: 'yard', hour: 15,
    ties: ['Uneasy colleagues', 'Listening to each other', 'Rehearsal partners', 'Trusted co-producers'],
    steps: [
      ['Liv, pick the card you’d use to stop a story.', 'This one. I could spot that red bar across a room.', 'Liv and I chose a stop signal for nervous guests.'],
      ['If I turn the card over halfway through?', 'I go straight to the shipping forecast. No questions.', 'Liv rehearsed my quiet exit from a difficult interview.'],
      ['Keep a spare beside your microphone?', 'One for me, one for every guest who sits down.', 'Liv and I made the stop card part of every interview.'],
    ],
  },
  liv: {
    title: 'The other side', prop: 'record', place: 'shop', hour: 13,
    ties: ['A loan overdue', 'Back on speaking terms', 'Fellow collectors', 'Co-hosts'],
    steps: [
      ['Felix, is that your writing on the label?', 'Yes. I was sure you’d lost this single.', 'I returned the single Felix lent me eleven years ago.'],
      ['What’s that scratched into the runout?', 'The date of your first show. I was listening.', 'Felix showed me where he marked my first broadcast.'],
      ['Will you introduce the flip side tonight?', 'I’ll do it if you tell them how long I waited.', 'Felix and I planned our first joint radio show.'],
    ],
  },
  felix: {
    title: 'A face without a name', prop: 'photo sleeve', place: 'studio', hour: 11,
    ties: ['Different instincts', 'Following a lead', 'Archive partners', 'Trusted custodians'],
    steps: [
      ['Rose, can we trace the stamp without showing the face?', 'That gull is the old ferry photographer’s mark.', 'Rose traced the stamp on my mystery photograph.'],
      ['Do these numbers match the archive book?', 'Same sailing, two prints. Keep the sleeve closed.', 'Rose and I matched the sleeve to a crossing.'],
      ['Would you keep this safe until someone asks?', 'I’ll file it by sailing date, out of public view.', 'I entrusted the photograph to Rose’s private archive.'],
    ],
  },
} as const satisfies Record<Resident, Project>;

export function progress(life: HarbourLife, id: Resident) {
  const known = life.memories(id).filter(entry => entry.kind === 'private');
  return projects[id].steps.findLastIndex(step => known.some(entry => entry.text === step[2])) + 1;
}

export function planFor(life: HarbourLife, id: Resident) {
  const plan = projects[id], partner = personas[id].confidant;
  const count = progress(life, id);
  const step = plan.steps[Math.min(count, plan.steps.length - 1)];
  return { ...plan, id, partner, count, step, done: count === plan.steps.length, bond: plan.ties[count] };
}

export type Plan = ReturnType<typeof planFor>;

export function completePlan(life: HarbourLife, plan: Plan) {
  if (plan.done || progress(life, plan.id) !== plan.count) return false;
  return life.recordMilestone(plan.id, plan.step[2], plan.steps[plan.count - 1]?.[2]);
}

// Prefer unfinished first meetings over sequels. Then favour the closest
// shift and a pair who haven't just been on duty. A visitor may invite any
// pair at any hour, including a replay once the project is complete.
export function nextPlan(life: HarbourLife, hour: number, previous?: Resident, available = (_id: Resident) => true) {
  if (hour < 6 || hour >= 23) return;
  const rank = (p: Plan) => p.count * 24 + Math.abs(p.hour - hour) +
    (previous && (p.partner === previous || p.id === personas[previous].confidant) ? 4 : 0);
  const eligible = residents.map(id => planFor(life, id)).filter(p => !p.done && available(p.id) && available(p.partner));
  return eligible.filter(p => p.id !== previous || eligible.length === 1)
    .sort((a, b) => rank(a) - rank(b))[0];
}

// One project belongs to each pair. Both perspectives read the same history,
// so forgetting a milestone can never leave an independent copy behind.
export function partnerPlan(life: HarbourLife, id: Resident) {
  const host = residents.find(other => personas[other].confidant === id);
  return host && planFor(life, host);
}

export function planAnswer(life: HarbourLife, id: Resident) {
  const p = planFor(life, id);
  if (p.done) return p.step[2];
  const last = p.steps[p.count - 1]?.[2];
  return (last ? last + ' ' : '') + 'When I see ' + profiles[p.partner].name + ', I want to ask, “' + p.step[0] + '”';
}
