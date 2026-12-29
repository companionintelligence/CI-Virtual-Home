import { afterEach, expect, it, vi } from 'vitest';
import { pairOllama } from '../src/harbour/ollamaPair';

const homes = 'https://homes.ci.computer';
const local = 'http://127.0.0.1:41886';
const offer = { type: 'paired', model: 'gemma3:1b', endpoint: 'http://127.0.0.1:11434/api/chat' };

function page(origin = homes, data = offer) {
  const opener = { closed: false, postMessage: vi.fn((_: unknown, destination: string, ports: MessagePort[]) => {
    expect(destination).toBe(local);
    ports[0].postMessage(data);
  }) };
  vi.stubGlobal('location', { origin });
  vi.stubGlobal('window', Object.assign(new EventTarget(), { opener }));
  return opener.postMessage;
}

afterEach(() => vi.unstubAllGlobals());

it('only accepts pairing requests from the production origin and honors cancellation', async () => {
  const aborted = new AbortController();
  const message = page('https://example.org');
  await expect(pairOllama(aborted.signal, vi.fn())).rejects.toThrow();
  expect(message).not.toHaveBeenCalled();
  aborted.abort();
  const trusted = page();
  await expect(pairOllama(aborted.signal, vi.fn())).rejects.toThrow();
  expect(trusted).not.toHaveBeenCalled();
});

it('rejects unsupported or remote model offers without a fallback request', async () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  for (const data of [{ ...offer, model: 'x:cloud' }, { ...offer, endpoint: 'https://example.org/api/chat' },
    { ...offer, endpoint: 'http://127.0.0.1:11434/api/chat?key=wrong' }]) {
    page(homes, data);
    await expect(pairOllama(new AbortController().signal, vi.fn())).rejects.toThrow();
  }
  expect(fetch).not.toHaveBeenCalled();
});

it('ignores stale turns, sends only the public prompt, and stops on revocation', async () => {
  const message = page(), stop = vi.fn();
  const provider = await pairOllama(new AbortController().signal, stop);
  const port = message.mock.calls[0][2][0];
  const sent: unknown[] = [];
  port.onmessage = ({ data }) => {
    sent.push(data);
    if (data.type !== 'chat') return;
    port.postMessage({ type: 'reply', id: data.id - 1, text: 'Stale' });
    if (data.id === 1) port.postMessage({ type: 'reply', id: data.id, text: 'Rose: Movie night.' });
    else port.postMessage({ type: 'closed' });
  };
  await expect(provider.ask('rose', 'What did I tell you?')).rejects.toThrow();
  await expect(provider.draft('rose', 'Private note')).rejects.toThrow();
  await expect(provider.ask('rose', 'When?')).resolves.toBe('Movie night.');
  expect(sent).toEqual([{ type: 'chat', id: 1, system: expect.stringContaining('Rose'), question: 'When?' }]);
  await expect(provider.ask('rose', 'Where?')).rejects.toThrow();
  expect(stop).toHaveBeenCalledOnce();
  await expect(provider.ask('rose', 'Retry?')).rejects.toThrow();
  port.close();
});
