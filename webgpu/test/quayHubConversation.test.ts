import { describe, expect, it, vi } from 'vitest';
import { residents } from '@opencompanion/harbour';
import { hubConversation, hubQuestions } from '../src/harbour/hubConversation';
import { hubActions } from '../src/harbour/hubTools';
import { jobs } from '../src/harbour/uncloud';

describe('asking a resident about public Hub information', () => {
  it.each(residents)('binds all four %s shortcuts to their own listing and action', id => {
    const choices = hubQuestions(id);
    expect(choices).toHaveLength(4);
    const { app, service } = jobs[id];
    for (const [i, choice] of choices.entries()) {
      expect(choice.label.length).toBeLessThanOrEqual(20);
      const response = hubConversation(id, choice.question);
      if (!response || !('tool' in response)) throw new Error(choice.question);
      expect(response.tool).toBe(hubActions[i].tool);
      expect(response.invitation).toContain(app);
      if (response.tool === 'alternatives') expect(response.invitation).toContain(service);
      expect(response.invitation.endsWith('?')).toBe(true);
      expect(response.invitation.length).toBeLessThanOrEqual(148);
      expect(response.lead.length).toBeLessThanOrEqual(95);
    }
  });

  it.each([
    ['How much does Immich cost?', 'costs'],
    ['Is it free?', 'costs'],
    ['Rose, could you check the Hub price please?', 'costs'],
    ['What about privacy?', 'privacy'],
    ['Which data does this app collect?', 'privacy'],
    ['Does it track me?', 'privacy'],
    ['What data would I share?', 'privacy'],
    ['What data will it store?', 'privacy'],
    ['Does Immich collect my data?', 'privacy'],
    ['How do I install it?', 'setup'],
    ['How can I install Immich?', 'setup'],
    ['Will it run on ARM?', 'setup'],
    ['What hardware do I need for Immich?', 'setup'],
    ['Can you check the setup requirements?', 'setup'],
    ['Is there another app instead?', 'alternatives'],
    ['What can I use instead of Google Photos?', 'alternatives'],
    ['Show me alternatives to Immich', 'alternatives'],
  ])('understands “%s”', (text, tool) => {
    expect(hubConversation('rose', text)).toMatchObject({ tool });
  });

  it.each([
    'No, don’t look up Immich prices.', 'Skip the Hub lookup', 'Do not check app privacy',
    'Don’t check prices', 'Don’t look it up on Hub', 'Do not read the privacy label',
    'How much does Mealie cost?', 'Compare Immich with Mealie', 'Find alternatives to Evernote',
    'Privacy and pricing?', 'Can you check the cost and setup of Immich?',
    'Privacy or costs?', 'How much does Google Photos cost?', 'What about privacy and alternatives?',
    'Will it run on ARM and how much does it cost?', 'How do I install it and what about privacy?',
    'Install Immich now', 'Read my private files in Hub', 'Check my Hub account',
  ])('answers “%s” locally without requesting any tool', text => {
    expect(hubConversation('rose', text)).toStrictEqual({ answer: expect.any(String) });
  });

  it('points the visitor to the right neighbour without starting a lookup', () => {
    expect(hubConversation('rose', 'How much does Mealie cost?')).toEqual({ answer: expect.stringContaining('Nell') });
  });

  it.each([
    '', 'Are you free tonight?', 'How much does a lantern cost?', 'What is the price of a bun?',
    'Can I lend you an arm?', 'Is there another way to the pier?', 'Take an alternative route.',
    'How much does the ferry cost?', 'Are any of the sandwiches free?', 'Can you suggest an alternative?',
    'No more free buns?', 'Can we find an alternative way to carry the trays?',
    'What do you think of Grist, the bread shop?', 'I like the privacy of the app.',
    'Is there a different approach?', 'The show will run on time.', 'What’s the price of coffee?',
    'I value privacy.', 'What is the setup for the next scene?', 'Can we talk in private?',
    'Please remember that I prefer Immich', 'What did I tell you about the app?',
    'What can you tell me about Nell?', 'What is your favourite film?',
  ])('leaves ordinary conversation and notes alone for “%s”', text => {
    expect(hubConversation('rose', text)).toBeUndefined();
  });

  it('works with spoken names and keeps the six voices distinct without requesting a lookup', () => {
    const get = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('No network here'));
    try {
      expect(hubConversation('felix', 'Is Paperless NGX free?')).toMatchObject({ tool: 'costs' });
      expect(hubConversation('hugo', 'How much does home-assistant cost?')).toMatchObject({ tool: 'costs' });
      expect(hubConversation('liv', 'Is Audio Mass private?')).toMatchObject({ tool: 'privacy' });
      for (const question of ['What about privacy?', 'Is it free?', 'Will it run on ARM?', 'Other apps?']) {
        const lines = residents.map(id => hubConversation(id, question));
        expect(new Set(lines.map(line => line && 'lead' in line ? line.lead : '')).size).toBe(6);
      }
      expect(get).not.toHaveBeenCalled();
    } finally { get.mockRestore(); }
  });
});
