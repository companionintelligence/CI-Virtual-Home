// Opt in with QUAY_OLLAMA_MODEL=gemma3:1b node scripts/quay-ollama-qa.mjs
// Only the local daemon receives these authored questions. No account or tokens.
// Node tests both wire formats. Browser origin permissions need a separate check.
// Pass --native to test only /api/chat, useful for models with thinking enabled.
import './help.mjs';
import assert from 'node:assert/strict';
import { runnerImport } from 'vite';
import { residents } from '@opencompanion/harbour';

const model = process.env.QUAY_OLLAMA_MODEL?.trim();
assert.ok(model, 'Set QUAY_OLLAMA_MODEL to an installed local chat model.');
const { module: { createVisitorAI, VisitorAIError } } = await runnerImport('./src/harbour/visitorAI.ts', { configFile: false });
const { module: { visits } } = await runnerImport('./src/harbour/villageLife.ts', { configFile: false });
const local = 'http://127.0.0.1:11434';
const providers = [
  createVisitorAI({ kind: 'ollama', model, endpoint: local + '/api/chat' }),
  ...(process.argv.includes('--native') ? [] : [createVisitorAI({ kind: 'openai', model, endpoint: local + '/v1/chat/completions' })]),
];
const tags = await fetch(local + '/api/tags', { redirect: 'error', signal: AbortSignal.timeout(5000) });
assert.ok(tags.ok && (await tags.json()).models.some(m => m.name === model),
  'Choose an installed model with its exact tag from ollama list.');
let passed = 0;
for (const provider of providers) {
  for (const id of residents) {
    try {
      const start = performance.now();
      const reply = await provider.ask(id, visits[id].question);
      assert.ok(reply.trim() && reply.length <= 384 && !/<\/?think\b/i.test(reply));
      console.log(provider.label, id, reply.length + ' characters', Math.round(performance.now() - start) + 'ms');
      ++passed;
    } catch (error) {
      if (!(error instanceof VisitorAIError)) throw error;
      console.error(provider.label, id, error.message);
    }
  }
}
const total = providers.length * residents.length;
console.log(passed + '/' + total + ' local replies. Browser permissions and account sync are separate checks.');
assert.equal(passed, total);
