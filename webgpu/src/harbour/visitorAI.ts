import { profiles, type Resident } from '@opencompanion/harbour';
import { personas } from './personas';
import { draftPrompt } from './uncloud';
import { isWorkFact, visits } from './villageLife';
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

// The village handles notebook commands locally, including the SDK's note
// starters. Enforce the boundary here as well as in the route to local recall.
export function isNotebookQuestion(text: string) {
  return /^(?:please\s+)?(?:remember\b|my name is\b|call me\b|i prefer\b)|\b(?:remember|memor(?:y|ies)|my name|last time|last visit|what did i|told you)\b/i.test(text.trim());
}

// Only public details from the authored guide go in the system message.
// The caller decides whether a successful reply is still current before saving.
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
      if (isNotebookQuestion(question)) throw new VisitorAIError('Ask about notes in the local notebook.');
      const { name } = profiles[id], { role, motive } = personas[id];
      const system = 'You are ' + name + ', ' + role + ' at the fictional Lantern Quay. ' + visits[id].work + ' ' + motive +
        ' Speak as yourself in one or two short sentences without speaker labels or stage directions. ' +
        'You only know these public facts and the current question. Never claim to know private details, use tools or carry out actions.';
      const speaker = /^(Rose|Liv|Nell|Hugo|Felix|Nadia)\s*:\s*/i;
      const sound = /^(?:\((?:sound of |SFX\b)[^)]{1,160}\)|\[(?:sound of |SFX\b)[^\]]{1,160}\])\s*/i;
      const answer = (await provider.ask(system, question, signal))
        .replace(speaker, '').replace(sound, '').replace(speaker, '');
      if (!answer) throw new VisitorAIError('No spoken reply. Ask a different question.');
      return answer;
    },
  });
}
