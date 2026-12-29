import { profiles, type Resident } from '@opencompanion/harbour';
import { personas } from './personas';
import { draftPrompt } from './uncloud';
import { isNotebookQuestion, isWorkFact, visits } from './villageLife';
import { createChatProvider, type VisitorAIConfig, VisitorAIError } from '../../packages/opencompanion-worlds';

export { type VisitorAIConfig, VisitorAIError };
export type VisitorAI = {
  readonly label: string;
  readonly endpoint: string;
  readonly model: string;
  disconnect?(): void;
  ask(id: Resident, question: string, signal?: AbortSignal): Promise<string>;
  draft(id: Resident, prompt: string, signal?: AbortSignal): Promise<string>;
};

export { isNotebookQuestion };

// The destination is a property of the current connection, never of a
// resident's fictional equipment. Keep generic app questions on the Hub path.
type ChatMode = 'device' | 'hosted' | 'bridge' | Pick<VisitorAI, 'endpoint'>;
export function chatPrivacyAnswer(text: string, mode: ChatMode): string | undefined {
  const line = text.toLowerCase().replace(/\s+/g, ' ');
  const chat = /\b(?:chats?|conversation[s]?|live ai|(?:my|our|this|these|the) (?:questions?|messages?|prompts?|replies|words))\b/.test(line);
  const privacy = /\b(?:private|privacy|local(?:ly)?|offline|cloud|device|computer|server|hosted|opencompanion|provider|leaves?|sent|send|sends|shared?|save[ds]?|store[ds]?|keep|logs?|recorded|read|see|receives?|where|who gets|access)\b/.test(line);
  if (!chat || !privacy) return;
  if (mode === 'device')
    return 'Live AI is off. Questions stay on this device. Homes uses written replies or AI in your browser and doesn’t save chats.';
  if (mode === 'hosted')
    return 'Live AI is on. For AI replies, OpenCompanion receives your question and public story context. Homes doesn’t save chats.';
  if (mode === 'bridge')
    return 'Local AI is on. Your question and public story context go through the development server to its configured model. Homes doesn’t save chats.';
  return 'Your chosen AI at ' + new URL(mode.endpoint).host +
    ' receives your question and the resident’s public profile. Homes doesn’t save chats. Your provider may retain requests.';
}

const voices: Record<Resident, string> = {
  rose: 'Use a film archivist’s eye for small visual details.',
  nell: 'Be warm and practical, like a baker greeting a late arrival.',
  felix: 'Be dry and precise, with an ear for a good record.',
  hugo: 'Speak gently, with a gardener’s eye for colour and texture.',
  nadia: 'Speak plainly and precisely, like a producer giving a cue.',
  liv: 'Keep a lively rhythm with crisp phrasing.',
};

function dialoguePrompt(id: Resident, question: string) {
  const { role, motive } = personas[id];
  const character = 'You are ' + profiles[id].name + ', ' + role + ' at the fictional Lantern Quay. ' + voices[id] + ' ' + visits[id].setup;
  // A current scene may replace the public one. For example, Felix can
  // answer a question about a fictional handover without reading a letter.
  const creative = /\b(?:invent|imagine|(?:suggest|create|give|write)\b.*\b(?:name|title|caption|opening line)|nickname|what title|what would you name)\b/i.test(question);
  if (creative) {
    return character + '\nKeep the visitor’s exact names and details. Give only the requested original words in one short line of plain speech.' +
      ' No explanation, stage directions, speaker labels, claims of private knowledge or actions.';
  }
  const personal = /^(?:i|my|our|we)\b/i.test(question.trim());
  if (personal && !/\?|\b(?:who|what|where|when|why|how|please|tell me|help me|can you|could you)\b/i.test(question)) {
    return character + '\nA visitor is sharing a detail of your story. Acknowledge the exact detail in your own words. ' +
      'Keep names and colours. Ask one short question about it. No introductions, stage directions, claims of private knowledge or actions.';
  }
  const newScene = personal || /\b(?:fictional|imaginary|(?:our|this|my|the) (?:scene|story|recording|example))\b/i.test(question);
  const background = newScene ? '' : ' ' + visits[id].work + ' ' + motive;
  const direction = 'Answer the question using the visitor’s supplied details first. They establish the facts of this fictional scene.';
  return character + background + '\n' + direction +
    ' Keep the exact names, quantities and reasons. For creative requests, give the requested name or line. Never invent evidence.' +
    ' Speak in one or two short sentences of plain dialogue. No salutations, sound effects, stage directions, labels, claims of private knowledge or actions.' +
    ' For a calculation, give the result as a single equation in digits.';
}

// Only public details from the authored guide go in the system message.
export function createVisitorAI(config: VisitorAIConfig): VisitorAI {
  return residentProvider(createChatProvider(config));
}

export function residentProvider(provider: ReturnType<typeof createChatProvider>): VisitorAI {
  return Object.freeze({
    label: provider.label, endpoint: provider.endpoint, model: provider.model,
    // Public backstory can still spoil a limited brief. For example, Nadia's
    // ordinary work description names a dry route absent from her tide row.
    async draft(id: Resident, prompt: string, signal?: AbortSignal) {
      if (prompt !== draftPrompt(id, 0) && prompt !== draftPrompt(id, 1))
        throw new VisitorAIError('Choose one of the examples before sending a draft.');
      const system = 'Write for ' + profiles[id].name + ', ' + personas[id].role +
        '. Return only the requested line. Use only the supplied details. Do not invent missing information or claim to take actions.';
      return provider.ask(system, prompt, signal);
    },
    async ask(id: Resident, question: string, signal?: AbortSignal) {
      if (isWorkFact(id, question)) throw new VisitorAIError('This question has a written answer in the village.');
      if (isNotebookQuestion(question)) throw new VisitorAIError('Conversations are not saved here.');
      const user = question.trim();
      if (!question.trim() || user.length > 384)
        throw new VisitorAIError('Enter a question. Keep the full request within 384 characters.');
      const system = dialoguePrompt(id, question);
      const speaker = /^(Rose|Liv|Nell|Hugo|Felix|Nadia)\s*:\s*/i;
      const sound = /^[\[(](?:sound of |SFX\b|(?:harbour )?bell (?:rings|sound)\b)[^\])]{0,160}[\])]\s*/i;
      const answer = (await provider.ask(system, user, signal))
        .replace(speaker, '').replace(sound, '').replace(speaker, '');
      if (!answer) throw new VisitorAIError('No spoken reply. Ask a different question.');
      return answer;
    },
  });
}
