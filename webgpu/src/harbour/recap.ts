import type { Resident } from '@opencompanion/harbour';
import type { VillageLife } from './villageLife';
import { isNotebookQuestion, questionWithContext } from './visitorAI';

// Also useful when the visitor is using controllers without a keyboard.
export const nextQuestion: Record<Resident, string> = {
  rose: 'Pick up our story. Which detail would you show me in the next frame?',
  nell: 'Where were we? Pick one detail from our exchange and plan our next step.',
  hugo: 'What did we settle on, and what should we try next in the garden?',
  nadia: 'Using what we discussed, what would you check before going on air?',
  liv: 'Pick up our conversation. What would you ask me next at the microphone?',
  felix: 'Pick up our last exchange. Which detail matters most and why?',
};

export function followUp(text: string) {
  return !/\b(?:without|forget|ignore|new topic|start fresh|don['’]t)\b/i.test(text) &&
    (/^(?:what|which|when|where|how|who|why)\b.*\b(?:our|we|that|those|it)\b/i.test(text.trim()) ||
     /^(?:please\s+)?(?:can we (?:continue|go back|pick up)|let['’]s (?:continue|pick up)|tell me more|go on|keep going|where (?:were we|did we leave off)|what (?:about|did we|happened next|was that)|how about|and (?:then|what|why)|why (?:that|did you)|what['’]s next)\b|^(?:why|and|then|continue|how so|what next)[?!.]*$/i.test(text.trim()));
}

export type Excerpt = { title: string; text: string };
const words = (s: string) => new Set(s.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu)?.filter(
  word => !/^(about|what|this|that|have|would|your|when|more|were|with|could|from|where|last|please|tell|then|next|they|just|will|should|which|story|again)$/.test(word)));

// The SDK may record a local notebook answer as a conversation. Reject
// those turns too, including a repeated verbatim note in another answer.
export function pastChats(life: VillageLife, id: Resident) {
  const entries = life.memories(id);
  const notes = entries.filter(row => row.kind === 'note' || row.kind === 'private')
    .map(row => row.text.toLowerCase().trim()).filter(Boolean);
  return entries.filter(row => row.kind === 'conversation' && !isNotebookQuestion(row.text)
    && !notes.some(note => row.text.toLowerCase().includes(note)));
}

// Rank locally, selecting only from the selected resident's chats and their
// festival choices. Private notebook entries and the wider save never qualify.
export function excerpts(life: VillageLife, id: Resident, choices: string[], question: string): Excerpt[] {
  const rows = pastChats(life, id);
  const options = [
    ...rows.map((row, i) => ({ title: i ? 'Earlier chat' : 'Last chat', text: row.text })),
    ...choices.map(text => ({ title: 'Festival decision', text: 'We chose ' + text })),
  ];
  const terms = words(question);
  const relevance = (entry: Excerpt) => {
    const tokens = words(entry.text);
    const deciding = entry.title === 'Festival decision' && /\b(?:decide|choose|chose|festival|decision)\b/i.test(question);
    return [...terms].filter(word => tokens.has(word)).length + (deciding ? 2 : 0);
  };
  const prefix = life.relationship(id) + '. ';
  return options.sort((a, b) => relevance(b) - relevance(a)).flatMap(({ title, text }) => {
    const story = text.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim();
    if (!story) return [];
    // Count the serialized prompt, including quotes. Only a visible excerpt
    // may be shortened. The visitor's actual question is never truncated.
    const fits = (s: string) => questionWithContext(question, prefix + s).length <= 384;
    if (fits(story)) return [{ title, text: prefix + story }];
    let part = '';
    for (const char of story) {
      if (!fits(part + char + '…')) break;
      part += char;
    }
    if (part.length < 48) return [];
    const end = part.lastIndexOf(' ');
    return [{ title: title + ' · excerpt', text: prefix + (end > 35 ? part.slice(0, end) : part) + '…' }];
  });
}
