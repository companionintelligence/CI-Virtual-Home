import { createChatProvider, VisitorAIError, type ChatProvider } from '../../packages/opencompanion-worlds';
import { homesOrigin } from './memoryLink';
import { residentProvider, type VisitorAI } from './visitorAI';

// The local launcher opens Homes. Homes never scans ports or talks to a
// companion window until the visitor presses Pair in this document.
const localWindow = 'http://127.0.0.1:41886';
export const canPair = () => location.origin === homesOrigin && !!window.opener;
const stopped = 'Local Ollama stopped. Open a district from your local window and pair again.';
const cancelled = () => new DOMException('Cancelled', 'AbortError');

export function pairOllama(signal: AbortSignal, onStop: () => void): Promise<VisitorAI> {
  return new Promise((resolve, reject) => {
    if (!canPair() || signal.aborted) throw new VisitorAIError(stopped);
    const opener: Window = window.opener;
    const { port1: port, port2 } = new MessageChannel();
    let connected = false, closed = false, seq = 0;
    let pending: { id: number; finish: (result: string | Error) => void } | undefined;
    const timer = setTimeout(() => close(false), 8000);
    const leave = () => close(false);
    function close(remote: boolean) {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      signal.removeEventListener('abort', leave);
      window.removeEventListener('pagehide', leave);
      pending?.finish(new VisitorAIError(stopped));
      port.postMessage({ type: 'closed' });
      port.close();
      if (!connected) reject(new VisitorAIError(stopped));
      else if (remote) onStop();
    }
    const ask: ChatProvider['ask'] = (system, question, parent) => new Promise((ok, fail) => {
      if (closed || pending || opener.closed) throw new VisitorAIError(stopped);
      if (parent?.aborted) throw cancelled();
      const id = ++seq;
      const abort = () => {
        port.postMessage({ type: 'cancel', id });
        finish(parent?.aborted ? cancelled() : new VisitorAIError('The local window timed out. Check Ollama and try again.'));
      };
      const timeout = setTimeout(abort, 95000);
      function finish(result: string | Error) {
        if (pending?.id !== id) return;
        clearTimeout(timeout);
        parent?.removeEventListener('abort', abort);
        pending = undefined;
        if (typeof result === 'string') ok(result);
        else fail(result);
      }
      pending = { id, finish };
      parent?.addEventListener('abort', abort, { once: true });
      port.postMessage({ type: 'chat', id, system, question });
    });
    signal.addEventListener('abort', leave, { once: true });
    window.addEventListener('pagehide', leave, { once: true });
    port.onmessageerror = () => close(true);
    port.onmessage = ({ data }) => {
      if (closed) return;
      if (data?.type === 'closed') return close(true);
      if (!connected) {
        if (data?.type !== 'paired' || typeof data.model !== 'string' ||
          typeof data.endpoint !== 'string' || !/^http:\/\/127\.0\.0\.1:\d{1,5}\/api\/chat$/.test(data.endpoint))
          return close(false);
        try {
          // Apply the direct adapter's model and URL rules to the handshake.
          const config = createChatProvider({ kind: 'ollama', model: data.model, endpoint: data.endpoint });
          const provider = residentProvider({ ...config, ask });
          connected = true;
          clearTimeout(timer);
          signal.removeEventListener('abort', leave);
          resolve({ ...provider, disconnect: leave });
        } catch { close(false); }
        return;
      }
      if (!pending || data?.id !== pending.id) return;
      const text = data.type === 'reply' && typeof data.text === 'string' && data.text.trim();
      pending.finish(text && text.length <= 384 ? text :
        new VisitorAIError('No local reply. Check the model in your Ollama window.'));
    };
    try { opener.postMessage({ type: 'quay.ollama.pair.v1' }, localWindow, [port2]); }
    catch { close(false); }
  });
}
