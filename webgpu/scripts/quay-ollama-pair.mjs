// Node 24. Serve a local consent page, never a network proxy.
// Usage: node scripts/quay-ollama-pair.mjs gemma4:e4b
import './help.mjs';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { createChatProvider } from '../packages/opencompanion-worlds/index.ts';

const host = '127.0.0.1', port = 41886;
const model = process.argv[2]?.trim() ?? '';
const ollamaPort = Number(process.env.QUAY_OLLAMA_PORT || 11434);
if (!Number.isInteger(ollamaPort) || ollamaPort < 1 || ollamaPort > 65535) throw Error('Invalid local port');
const endpoint = 'http://' + host + ':' + ollamaPort + '/api/chat';
if (!model) throw Error('Supply an installed model, e.g. node scripts/quay-ollama-pair.mjs gemma4:e4b');
createChatProvider({ kind: 'ollama', model, endpoint }); // Validate before rendering.
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const assets = new Map([
  ['/', ['text/html', read('./quay-pair/index.html').replaceAll('MODEL_NAME', model)]],
  ['/pair.js', ['text/javascript', read('./quay-pair/pair.js').replaceAll('OLLAMA_ENDPOINT', endpoint)]],
  ['/provider.js', ['text/javascript', stripTypeScriptTypes(read('../packages/opencompanion-worlds/index.ts'))]],
]);
const server = createServer((request, response) => {
  const file = assets.get(request.url);
  if (request.headers.host !== host + ':' + port || request.method !== 'GET' || !file) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'Content-Type': file[0] + '; charset=utf-8',
    'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; " +
      "script-src 'self'; style-src 'unsafe-inline'; connect-src " + new URL(endpoint).origin,
  });
  response.end(file[1]);
});
server.listen(port, host, () => console.log('Pair ' + model + ' in your browser at http://' + host + ':' + port + '/'));
