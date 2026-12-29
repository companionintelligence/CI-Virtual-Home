// A host chooses the public character prompt. The adapter has no access to a
// notebook or account, and a failed request is never replayed at another origin.
export type VisitorAIConfig = { kind: 'ollama' | 'openai'; endpoint: string; model: string; token?: string };
export class VisitorAIError extends Error {}

const isLoopback = (hostname: string) => ['127.0.0.1', 'localhost', '[::1]'].includes(hostname);

function address(endpoint: string, kind: VisitorAIConfig['kind']) {
  const suffix = kind === 'ollama' ? '/api/chat' : '/chat/completions';
  const raw = endpoint.trim().replace(/\/$/, '');
  const invalid = new VisitorAIError('Enter the full address ending in ' + suffix + ', without credentials, query or fragment.');
  if (!/^https?:\/\/[a-z0-9.:[\]-]+(?:\/[\w.-]+)+$/i.test(raw) || raw.length > 512 || !raw.endsWith(suffix))
    throw invalid;
  let url: URL;
  try { url = new URL(raw); } catch { throw invalid; }
  if (raw.toLowerCase() !== (url.origin + url.pathname).toLowerCase()) throw invalid;
  const loopback = isLoopback(url.hostname);
  if (url.protocol !== 'https:' && !loopback)
    throw new VisitorAIError('Use HTTPS, or HTTP on localhost, 127.0.0.1 or [::1] on this device.');
  return url.href;
}

// Check the decoded body size too. A gateway can return an error page or a
// much larger response than requested. Never display the raw body or headers.
async function readReply(response: Response, kind: VisitorAIConfig['kind'], token: string) {
  if (response.status === 401 || response.status === 403)
    throw new VisitorAIError('Access denied. Check the short-lived access token and allowed origins.');
  if (response.status === 429) throw new VisitorAIError('The provider is busy or over quota. Try again later.');
  if (kind === 'ollama' && [400, 422].includes(response.status))
    throw new VisitorAIError('Ollama rejected the settings. Check the model name and whether this version supports turning off thinking.');
  if (!response.ok) throw new VisitorAIError('The provider declined this request. Check the endpoint and model.');
  const invalid = new VisitorAIError('No usable reply. Check the provider format and model.');
  const reader = response.body?.getReader();
  if (!reader) throw invalid;
  const decoder = new TextDecoder();
  let raw = '', size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 65536) {
      void reader.cancel().catch(() => {});
      throw invalid;
    }
    raw += decoder.decode(value, { stream: true });
  }
  let data;
  try { data = JSON.parse(raw + decoder.decode()); } catch { throw invalid; }
  const choice = kind === 'ollama' ? data : data?.choices?.[0];
  const content = choice?.message?.content;
  if ((typeof content !== 'string' || !content.trim()) && (choice?.finish_reason === 'length' || choice?.done_reason === 'length'))
    throw new VisitorAIError('The model hit the reply limit before speaking. Try a non-reasoning model or the native Ollama format.');
  if (typeof content !== 'string' || (token && content.includes(token))) throw invalid;
  const text = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim().replace(/\s+/g, ' ');
  if (!text || /<\/?think\b/i.test(text)) throw invalid;
  return text.length <= 384 ? text : text.slice(0, 380).replace(/\s+\S*$|[\uD800-\uDBFF]$/, '') + '…';
}

/**
 * Browser transport for a visitor's chosen model. Call ask only on user
 * action. Give it public world facts, render replies as text and abort on
 * disconnect. Drop the handle at session end. See test/quayVisitorAI.test.ts.
 *
 * @example
 * const actor = createChatProvider({
 *   kind: 'ollama', endpoint: 'http://127.0.0.1:11434/api/chat', model: 'llama3.2',
 * });
 * const turn = new AbortController();
 * const reply = await actor.ask('You are a lighthouse keeper.', 'Who lights the lamp?', turn.signal);
 */
export function createChatProvider(config: VisitorAIConfig) {
  const { kind } = config;
  if (kind !== 'ollama' && kind !== 'openai') throw new VisitorAIError('Choose a provider format.');
  const endpoint = address(config.endpoint, kind);
  const model = config.model.trim(), token = config.token?.trim() ?? '';
  if (!/^[\w][\w.\-/:]{0,159}$/.test(model) || (kind === 'ollama' && /[-:]cloud\b/i.test(model)))
    throw new VisitorAIError('Enter a model name such as llama3.2. Ollama names with -cloud or :cloud are disabled.');
  if (token && (!/^[\x21-\x7e]{1,4096}$/.test(token) || endpoint.includes(token) || model.includes(token)))
    throw new VisitorAIError('Enter a short-lived access token only in the token field, without spaces or the Bearer prefix.');

  async function ask(system: string, prompt: string, signal?: AbortSignal) {
    const question = prompt.trim();
    if (!system.trim() || system.length > 1500) throw new VisitorAIError('Use a public prompt of 1 to 1500 characters.');
    if (!question || question.length > 384)
      throw new VisitorAIError('Use a question of 1 to 384 characters.');
    const messages = [{ role: 'system', content: system }, { role: 'user', content: question }];
    // Compatible gateways can count reasoning against the same token limit.
    // Reserve some headroom while keeping speech bounded in readReply.
    const body = JSON.stringify({ model, messages, stream: false, ...(kind === 'ollama'
      ? { think: false, options: { num_predict: 120, temperature: 0.58 } }
      : { max_tokens: 360 }) });
    if (token && (question.includes(token) || system.includes(token)))
      throw new VisitorAIError('Keep your short-lived access token out of the conversation.');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const cancelled = new DOMException('Cancelled', 'AbortError');
    if (signal?.aborted) throw cancelled;
    const controller = new AbortController();
    const cancel = () => controller.abort();
    signal?.addEventListener('abort', cancel, { once: true });
    // Give a cold Ollama model extra time only once local access is known.
    // Start fetch inside the visitor's gesture. Permission queries must not
    // delay it, provoke a second prompt or turn a retry into a second send.
    const local = isLoopback(new URL(endpoint).hostname);
    let warming = local && typeof location !== 'undefined' && isLoopback(location.hostname);
    let denied = false;
    let finished = false;
    let timer = setTimeout(() => {
      if (warming) timer = setTimeout(cancel, 60000);
      else cancel();
    }, 30000);
    if (local && !warming && typeof navigator !== 'undefined' && navigator.permissions?.query) {
      const checkPermission = async () => {
        for (const name of ['loopback-network', 'local-network-access']) {
          if (finished || controller.signal.aborted) return;
          try {
            const permission = await navigator.permissions.query({ name: name as PermissionName });
            if (finished || controller.signal.aborted) return;
            warming = permission.state === 'granted';
            denied = permission.state === 'denied';
            if (denied) cancel();
            return;
          } catch { /* Older browsers may only know the original permission. */ }
        }
      };
      void checkPermission();
    }
    try {
      const response = await fetch(endpoint, {
        method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store',
        referrerPolicy: 'no-referrer', redirect: 'error', signal: controller.signal, headers, body,
      });
      const reply = await readReply(response, kind, token);
      if (controller.signal.aborted) throw cancelled;
      return reply;
    } catch (error) {
      if (signal?.aborted) throw cancelled;
      if (denied) throw new VisitorAIError('Local network permission is blocked. Check site settings or launch Homes from the local Ollama window.');
      if (controller.signal.aborted) {
        throw new VisitorAIError(local
          ? warming ? 'Ollama timed out after 90 seconds. Check the model on this device.'
            : 'The request timed out. Check local network permission and allowed origins, or launch Homes from the local Ollama window.'
          : 'The provider request timed out. Check the model and retry.');
      }
      if (error instanceof VisitorAIError) throw error;
      throw new VisitorAIError('Could not reach the provider. Check its address, allowed origins and browser permissions.');
    } finally {
      finished = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', cancel);
    }
  }
  return Object.freeze({ label: kind === 'ollama' ? 'Ollama' : 'OpenAI compatible', endpoint, model, ask });
}

export type ChatProvider = ReturnType<typeof createChatProvider>;
