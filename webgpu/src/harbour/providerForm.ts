import { createVisitorAI, VisitorAIError, type VisitorAI } from './visitorAI';

const local = 'http://127.0.0.1:11434/api/chat';

// Build a fresh form for each setup attempt. No names (form serialization),
// query-string defaults, provider discovery, storage, or connection probes.
export function providerForm(accept: (provider: VisitorAI) => void) {
  const form = document.createElement('form');
  form.className = 'quay-provider';
  form.autocomplete = 'off';
  const label = (text: string, field: HTMLElement) => {
    const row = document.createElement('label');
    row.append(text, field);
    form.append(row);
  };
  const input = (text: string, hint: string, limit: number, type = 'text') => {
    const field = document.createElement('input');
    field.type = type;
    field.placeholder = hint;
    field.maxLength = limit;
    field.autocapitalize = 'none';
    field.autocomplete = 'off';
    field.spellcheck = false;
    field.required = type !== 'password';
    label(text, field);
    return field;
  };
  const format = document.createElement('select');
  format.add(new Option('Ollama', 'ollama'));
  format.add(new Option('OpenAI-compatible gateway', 'openai'));
  label('Chat format', format);
  const endpoint = input('Full chat endpoint', local, 512, 'url');
  endpoint.value = local;
  const model = input('Model name', 'e.g. gemma4:e4b', 160);
  const token = input('Temporary gateway token (optional)', 'Never enter a permanent API key', 4096, 'password');
  const help = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'How do I connect Ollama?';
  help.append(summary,
    'Use a locally installed chat model. Allow ' + location.origin +
    ' in OLLAMA_ORIGINS and restart Ollama. A phone or headset needs its own server or a trusted HTTPS gateway. Keep Ollama off the public internet. ' +
    'If this browser cannot reach localhost, run node scripts/quay-ollama-pair.mjs gemma4:e4b from webgpu using your installed model. ' +
    'Open the printed local address and launch Homes there. Choose Pair local Ollama in the new tab.');
  const status = document.createElement('small');
  status.setAttribute('role', 'alert');
  const save = document.createElement('button');
  save.textContent = 'Use for this visit';
  form.append(help, status, save);
  const clearToken = () => { token.value = ''; };
  endpoint.oninput = clearToken;
  format.onchange = () => {
    clearToken();
    status.textContent = '';
    const ollama = format.value === 'ollama';
    endpoint.value = ollama ? local : '';
    endpoint.placeholder = ollama ? local : 'https://example.org/v1/chat/completions';
    model.placeholder = ollama ? 'e.g. gemma4:e4b' : 'Name on your gateway';
    model.value = '';
  };
  form.onsubmit = event => {
    event.preventDefault();
    let provider: VisitorAI;
    try {
      provider = createVisitorAI({
        kind: format.value === 'ollama' ? 'ollama' : 'openai',
        model: model.value, endpoint: endpoint.value, token: token.value,
      });
    } catch (error) {
      status.textContent = error instanceof VisitorAIError ? error.message : 'Check the address and model.';
      return;
    }
    clearToken();
    accept(provider);
  };
  return form;
}
