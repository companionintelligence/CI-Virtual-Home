import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const maxBody = 24 * 1024;
const local = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

// A local network preview may be reachable by other devices. Never relay their requests
// (or a page on a different origin) to the user's model, even when Vite permits CORS.
function sameComputer(req: IncomingMessage) {
  const host = req.headers.host;
  if (!host || !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i.test(host)) return false;
  const protocol = 'encrypted' in req.socket && req.socket.encrypted ? 'https:' : 'http:';
  return local.has(req.socket.remoteAddress ?? '') && req.headers.origin === protocol + '//' + host;
}

function messagesFor(raw: string) {
  const input: unknown = JSON.parse(raw);
  if (!input || typeof input !== 'object' || !('messages' in input)) return;
  const { messages } = input;
  if (!Array.isArray(messages) || messages.length !== 2) return;
  const result = [];
  for (const [i, role] of ['system', 'user'].entries()) {
    const msg = messages[i];
    if (msg?.role !== role || typeof msg.content !== 'string') return;
    const content = msg.content.trim();
    if (!content || content.length > (i === 0 ? 1500 : 12500)) return;
    result.push({ role, content });
  }
  return result;
}

async function reply(req: IncomingMessage, res: ServerResponse, model: string) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  const send = (status: number, value: unknown = {}) => {
    if (!res.destroyed && !res.writableEnded) {
      res.statusCode = status;
      res.end(JSON.stringify(value));
    }
  };
  if (!model) return send(404);
  if (!sameComputer(req)) return send(403);
  if (req.method !== 'POST') return send(405);
  if (req.headers['content-type']?.split(';')[0]?.trim().toLowerCase() !== 'application/json') return send(415);
  if (Number(req.headers['content-length']) > maxBody) return send(413);
  const abort = new AbortController();
  const timer = setTimeout(() => {
    abort.abort();
    send(504);
  }, 15_000);
  res.on('close', () => abort.abort());
  try {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      if (abort.signal.aborted) return;
      size += chunk.length;
      if (size > maxBody) return send(413);
      chunks.push(chunk);
    }
    const messages = messagesFor(Buffer.concat(chunks).toString('utf8'));
    if (!messages) return send(400);
    if (abort.signal.aborted) return;
    // The request cannot supply an upstream address, change models, request tools,
    // send credentials, stream a response or change generation limits.
    const response = await fetch('http://127.0.0.1:11434/api/chat', {
      method: 'POST',
      redirect: 'error',
      signal: abort.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages, think: false, options: { num_predict: 120, temperature: 0.58 }, stream: false }),
    });
    if (!response.ok) return send(502);
    const content = (await response.json())?.message?.content;
    if (typeof content !== 'string' || !content.trim()) return send(502);
    send(200, { choices: [{ message: { role: 'assistant', content: content.slice(0, 1024) } }] });
  } catch (error) {
    send(error instanceof SyntaxError ? 400 : 502);
  } finally {
    clearTimeout(timer);
  }
}

export function harbourChat(): Plugin {
  const chosen = process.env.HARBOUR_MODEL?.trim() ?? '';
  const model = /^[\w][\w.\-/:]{0,159}$/.test(chosen) && !/[-:]cloud$/i.test(chosen) ? chosen : '';
  const handle = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url?.split('?')[0] !== '/api/harbour/chat') return next();
    void reply(req, res, model);
  };
  return {
    name: 'lantern-quay-local-dialogue',
    config: () => ({ define: { 'import.meta.env.VITE_QUAY_AI': JSON.stringify(model ? 'yes' : 'no') } }),
    configureServer(server) {
      server.middlewares.use(handle);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle);
    },
  };
}
