import { createChatProvider, VisitorAIError, type ChatProvider } from '../../packages/opencompanion-worlds';

// Editable examples, not discovery. Both local OpenAI-compatible examples
// use the same stateless chat adapter as a visitor's own HTTPS gateway.
export const presets = [
  { id: 'ollama', label: 'Ollama', kind: 'ollama', endpoint: 'http://127.0.0.1:11434/api/chat' },
  { id: 'lmstudio', label: 'LM Studio', kind: 'openai', endpoint: 'http://127.0.0.1:1234/v1/chat/completions' },
  { id: 'llamacpp', label: 'llama.cpp', kind: 'openai', endpoint: 'http://127.0.0.1:8080/v1/chat/completions' },
  { id: 'openai', label: 'OpenAI-compatible gateway', kind: 'openai', endpoint: '' },
] as const;

// Build a fresh form for each setup attempt. No names (form serialization),
// query-string defaults, provider discovery, storage, or connection probes.
export function providerForm(accept: (provider: ChatProvider) => void, mode: 'quay' | 'guide' = 'quay') {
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
  for (const preset of presets) format.add(new Option(preset.label, preset.id));
  label('Server preset', format);
  const endpoint = input('Full chat endpoint', '', 512, 'url');
  const model = input('Model name', '', 160);
  const token = input('Temporary gateway token (optional)', 'Never enter a permanent API key', 4096, 'password');
  const help = document.createElement('details');
  const summary = document.createElement('summary');
  const guide = document.createElement('span');
  help.append(summary, guide);
  const destination = document.createElement('output');
  destination.className = 'quay-destination';
  const status = document.createElement('small');
  status.setAttribute('role', 'alert');
  const save = document.createElement('button');
  save.textContent = mode === 'guide' ? 'Review request' : 'Use for this visit';
  form.append(help, destination, status, save);
  const selected = () => presets[format.selectedIndex];
  const update = () => {
    token.value = '';
    status.textContent = '';
    // Do not reflect userinfo, query strings or URL paths in the review.
    let host = '';
    try {
      const url = new URL(endpoint.value);
      if (!url.username && !url.password && !url.search && !url.hash && /^https?:$/.test(url.protocol)) host = url.host;
    } catch { /* Wait for the address to be complete. */ }
    destination.textContent = host ? 'Questions go to ' + host + '.' : 'Review the server address before continuing.';
  };
  const presetChanged = () => {
    const { label, kind, endpoint: address } = selected();
    endpoint.value = address;
    endpoint.placeholder = address || 'https://example.org/v1/chat/completions';
    model.placeholder = kind === 'ollama' ? 'e.g. gemma4:e4b' : 'Exact model ID on this server';
    model.value = '';
    summary.textContent = 'How do I connect ' + (address ? label : 'a gateway') + '?';
    guide.textContent = (address
      ? 'Load a chat model and start your server on this device. Adjust the example port and model to match. A phone or headset cannot use a laptop’s localhost. '
      : 'Use the full HTTPS chat completions URL of a gateway you trust. Check the model ID and any temporary token with its operator. ') +
      (kind === 'ollama'
        ? 'Allow ' + location.origin + ' in OLLAMA_ORIGINS and restart Ollama. Keep Ollama off the public internet. ' +
          (mode === 'guide' ? '' : 'If localhost is blocked, run node scripts/quay-ollama-pair.mjs gemma4:e4b from webgpu with your installed model. Open the printed local address, launch Homes and choose Pair local Ollama.')
        : 'Use the OpenAI-compatible chat format. The server must allow browser requests from ' + location.origin + '.');
    update();
  };
  endpoint.oninput = update;
  format.onchange = presetChanged;
  presetChanged();
  form.onsubmit = event => {
    event.preventDefault();
    let provider: ChatProvider;
    try {
      provider = createChatProvider({
        kind: selected().kind, model: model.value, endpoint: endpoint.value, token: token.value,
      });
    } catch (error) {
      status.textContent = error instanceof VisitorAIError ? error.message : 'Check the address and model.';
      return;
    }
    token.value = '';
    accept(provider);
  };
  return form;
}
