import { profiles, residents, type Resident } from '@opencompanion/harbour';
import type { hubActions } from './hubTools';
import { jobs } from './uncloud';

type Tool = typeof hubActions[number]['tool'];
type Proposal = { tool: Tool; invitation: string; lead: string };

export function hubQuestions(id: Resident): { label: string; question: string }[] {
  const { app, service } = jobs[id];
  return [
    { label: 'What data?', question: 'What data does ' + app + ' collect?' },
    { label: 'Other apps?', question: 'What can I use instead of ' + service + '?' },
    { label: 'How much?', question: 'How much does ' + app + ' cost?' },
    { label: 'Will it run?', question: 'What hardware do I need for ' + app + '?' },
  ];
}

// Only the host can display these lines. The invitation precedes consent,
// and the lead belongs above the approved result, never a failed lookup.
const voice = {
  rose: {
    privacy: ['A face in a photo is someone’s story.', 'I’d read this before sharing a family portrait.'],
    alternatives: ['I’ve more than one album to move.', 'Here’s the shortlist for our photo archive.'],
    costs: ['The film fund is small.', 'This is the figure I’d start with for the archive.'],
    setup: ['Those scans need a home.', 'I’d compare this with the machine in the film room.'],
  },
  nell: {
    privacy: ['The crew list stays in my kitchen.', 'Here’s what I’d check before adding the crew.'],
    alternatives: ['I need a cookbook I can pass on.', 'Here’s what we could try for the family cookbook.'],
    costs: ['Every penny comes out of the flour tin.', 'I’d put this beside the bakery bills.'],
    setup: ['We’ve an old computer by the till.', 'Let’s see how that compares with the bakery computer.'],
  },
  felix: {
    privacy: ['Some letters belong in sealed sleeves.', 'Here’s the label I’d check before scanning a letter.'],
    alternatives: ['A repair slip needs a good index.', 'These are the filing options I found.'],
    costs: ['I keep every receipt.', 'Here’s what I’d put in the shop ledger.'],
    setup: ['The shop machine has a few years on it.', 'I’d match these details against the shop machine.'],
  },
  hugo: {
    privacy: ['The greenhouse lights give away my hours.', 'Here’s what I’d check before adding a sensor.'],
    alternatives: ['Those nursery lamps need a timer.', 'Here are our options for the nursery lights.'],
    costs: ['I’m saving for a new pane of glass.', 'Here’s what to weigh against the greenhouse budget.'],
    setup: ['My sensors need the right connections.', 'Look at the hardware notes before you plug anything in.'],
  },
  nadia: {
    privacy: ['Guests decide what goes on air.', 'I’d read this before adding a guest to our running order.'],
    alternatives: ['I need a running order we can edit.', 'Here’s the shortlist for our production sheet.'],
    costs: ['I’ve got the studio budget in front of me.', 'Here’s the cost entry for our production sheet.'],
    setup: ['The booth runs on a little server.', 'Here’s what to compare with the studio server.'],
  },
  liv: {
    privacy: ['A caller can always stay off air.', 'Here’s what to check before opening a recording.'],
    alternatives: ['I still need to trim that bell recording.', 'Here are the options for cutting tonight’s show.'],
    costs: ['We run this show on a shoestring.', 'Here’s the price line for our sound desk.'],
    setup: ['I edit between shows.', 'Here’s what I’d check at the sound desk.'],
  },
} as const satisfies Record<Resident, Record<Tool, readonly [string, string]>>;

function propose(id: Resident, tool: Tool): Proposal {
  const { app, service } = jobs[id];
  const action = {
    costs: 'check the Hub price and possible extras for ' + app,
    privacy: 'read the Hub privacy label for ' + app,
    alternatives: 'look up Hub alternatives to ' + service + ' alongside ' + app,
    setup: 'check the package tag, processors and hardware notes for ' + app,
  }[tool];
  const [aside, lead] = voice[id][tool];
  return { tool, invitation: aside + ' Shall I ' + action + '?', lead };
}

const words = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const listings = residents.map(id => ({ id, app: words(jobs[id].app), service: words(jobs[id].service) }));

// Short follow-ups must stand on their own. A cost or an alternative route
// in the festival script is not a request to check a software listing.
function subjectsFor(line: string, direct: string, scoped: boolean): Tool[] {
  const topics = new Set<Tool>();
  for (const piece of direct.split(/ (?:and|or) /)) {
    const part = piece.replace(/^(?:what about |whats |the )+/, '');
    if (/^(?:privacy(?: label)?|tracking|what data|data collection|data categories|is it private|does it (?:track me|collect data))$/.test(part) ||
      /^(?:what|which) data (?:would i share|(?:does|will) it (?:use|collect|store|share))$/.test(part)) topics.add('privacy');
    if (/^(?:costs?|pricing|prices?|fees?|(?:how much|what) does it cost|how much(?: is it)?|is it free)$/.test(part)) topics.add('costs');
    if (/^(?:(?:setup|hardware)(?: requirements)?|how (?:do|can) i (?:install|set up) it|what hardware do i need)$/.test(part) ||
      /^(?:can|will|does) it (?:run on|support) (?:an? )?(?:arm|arm64|amd64|x86|raspberry pi)$/.test(part)) topics.add('setup');
    if (/^(?:alternatives?|other apps?)$/.test(part)) topics.add('alternatives');
  }

  if (scoped) {
    if (/\b(?:privacy|private|tracking|track me|(?:what|which) data|data collection|data categories|collect (?:my )?data)\b/.test(line)) topics.add('privacy');
    if (/\b(?:price|prices|pricing|costs?|fees?|how much|free)\b/.test(line)) topics.add('costs');
    if (/\b(?:setup|set up|install|hardware|processors?|cpu|package tag|requirements|arm64|amd64|x86|raspberry pi|run on|support arm)\b/.test(line)) topics.add('setup');
    if (/\b(?:alternatives?|other apps?|another app|different app|instead of|replace|compare)\b/.test(line)) topics.add('alternatives');
  }
  return [...topics];
}

// A proposal is only a suggestion for the existing one-time confirmation
// screen. Never accept a URL, ticket or result from the visitor's message.
export function hubConversation(id: Resident, text: string): Proposal | { answer: string } | undefined {
  const { app, service } = jobs[id];
  const line = words(text).replace(/\bpaperless(?: ngx)?\b/g, 'paperless ngx').replace(/\baudio mass\b/g, 'audiomass');
  if (!line || /\b(?:remember|memory|memories|my name|last time|last visit|what did i|told you|call me|i prefer)\b/.test(line)) return;
  const contains = (name: string) => (' ' + line + ' ').includes(' ' + name + ' ');
  const matches = listings.filter(item => contains(item.app) || contains(item.service));
  const scoped = matches.length > 0 || /\b(?:hub|apps?|software|package)\b/.test(line);
  const question = line.replace(new RegExp('^(?:(?:hi|hey) )?' + id + ' '), '')
    .replace(/^(?:please )?(?:(?:can|could|would|will) you )?(?:please )?/, '')
    .replace(/ please$/, '');
  if (/\b(?:no|not|never|dont|stop|skip|cancel|without looking|opt out|leave it)\b/.test(question)) {
    if (scoped || /\b(?:check|look up|read|find|show)\b.*\b(?:privacy|costs?|prices?|pricing|setup|alternatives?)\b/.test(question)) {
      return { answer: 'I’ll leave Hub alone. Nothing looked up.' };
    }
    return;
  }
  if (scoped && !/^how (?:do|can) i install\b/.test(question) &&
    /\b(?:install|uninstall|delete|buy|purchase|connect|subscribe|log in|my account|my hub|private files)\b/.test(question)) {
    return { answer: 'I can only check public Hub listings. I can’t open your account or change your apps.' };
  }
  if (/^(?:i|we|they|my|our|the|that|this|it) /.test(question)) return;
  const direct = question.replace(/^(?:check|look up|show me|tell me about|find|what about|how about|whats|what is) (?:the )?/, '');
  const subjects = subjectsFor(line, direct, scoped);
  if (subjects.length === 0) return;
  const other = matches.find(item => item.id !== id);
  if (other) {
    return { answer: 'I can check ' + app + ' here. Ask ' + profiles[other.id].name + ' about ' + jobs[other.id].app + '.' };
  }
  if (subjects.length > 1) {
    return { answer: 'I can check one thing at a time for ' + app + '. Privacy, alternatives, costs or setup?' };
  }
  if (contains(words(service)) && subjects[0] !== 'alternatives' && !contains(words(app))) {
    return { answer: 'My Hub listing is for ' + app + '. I can look for alternatives to ' + service + '.' };
  }
  return propose(id, subjects[0]);
}
