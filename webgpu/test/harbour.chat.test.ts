import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';
import { afterEach, expect, it, vi } from 'vitest';
import { harbourChat } from '../harbourChat';

const messages = [
  { role: 'system', content: 'You are Rose.' },
  { role: 'user', content: 'Did the reel arrive?' },
];
const host = 'localhost:5199';
function server(model = 'example:4b', preview = false) {
  vi.stubEnv('HARBOUR_MODEL', model);
  const plugin = harbourChat(),
    use = vi.fn();
  const configure = preview ? plugin.configurePreviewServer : plugin.configureServer;
  if (typeof configure !== 'function') throw Error('Expected a middleware hook');
  Reflect.apply(configure, plugin, [{ middlewares: { use } }]);
  const handle = use.mock.calls[0][0];
  return async (body: unknown, origin = 'http://' + host, remoteAddress = '127.0.0.1') => {
    const req = Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]), {
      headers: { host, origin, 'content-type': 'application/json' },
      socket: { remoteAddress },
      method: 'POST',
      url: '/api/harbour/chat',
    });
    return new Promise<{ status: number; data: unknown }>((resolve, reject) => {
      const res = Object.assign(new EventEmitter(), {
        statusCode: 0,
        setHeader: vi.fn(),
        end: (text: string) => resolve({ status: res.statusCode, data: JSON.parse(text) }),
      });
      handle(req, res, reject);
    });
  };
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('keeps the local model off until configured and rejects cross-origin and remote callers', async () => {
  const upstream = vi.fn();
  vi.stubGlobal('fetch', upstream);
  expect((await server('')({ messages })).status).toBe(404);
  expect((await server('example:cloud')({ messages })).status).toBe(404);
  const post = server();
  expect((await post({ messages }, 'https://elsewhere.example')).status).toBe(403);
  expect((await post({ messages }, undefined, '192.0.2.4')).status).toBe(403);
  expect((await post({ messages: messages.slice(1) })).status).toBe(400);
  expect((await post({ messages, extra: 'x'.repeat(24576) })).status).toBe(413);
  expect(upstream).not.toHaveBeenCalled();
});
it.each([false, true])('fixes the local destination, model and limits, including in preview %s', async (preview) => {
  const upstream = vi.fn().mockResolvedValue(Response.json({ message: { content: 'At first light.' } }));
  vi.stubGlobal('fetch', upstream);
  const answer = await server('example:4b', preview)({ messages, model: 'unconfigured', url: 'https://example.org', tools: [{}] });
  expect(answer).toEqual({ status: 200, data: { choices: [{ message: { role: 'assistant', content: 'At first light.' } }] } });
  const [url, opts] = upstream.mock.calls[0];
  expect(url).toBe('http://127.0.0.1:11434/api/chat');
  expect(opts.redirect).toBe('error');
  expect(JSON.parse(opts.body)).toEqual({
    model: 'example:4b',
    messages,
    think: false,
    stream: false,
    options: { num_predict: 120, temperature: 0.58 },
  });
});
