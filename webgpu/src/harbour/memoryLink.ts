import { withDeadline } from './deadline';

// Only the narrow, revocable game capability crosses this boundary. Memory
// owns sign-in. A visitor selects the appliance, never a link parameter.
export const homesOrigin = 'https://homes.ci.computer';
export type Grant = { origin: string; token: string; expiresAt: number };
const sessionKey = 'lantern-quay:tab:1';
const addressKey = 'lantern-quay:address:1';

export function memoryOrigin(input: string) {
  const url = new URL(input.trim().includes('://') ? input.trim() : 'https://' + input.trim());
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' ||
      url.search || url.hash || url.origin === homesOrigin) throw Error('Invalid Memory address');
  return url.origin;
}

export function previousAddress() {
  try { return localStorage.getItem(addressKey) ?? ''; } catch { return ''; }
}

function usable(grant: Grant) {
  return typeof grant.token === 'string' && /^[a-zA-Z0-9_-]{43}$/.test(grant.token) &&
    Number.isSafeInteger(grant.expiresAt) && grant.expiresAt > Date.now() &&
    grant.expiresAt <= Date.now() + 9 * 3600000 && memoryOrigin(grant.origin) === grant.origin;
}

// A reload may reopen this tab's connection. Never cache a signed-in
// notebook in the browser, and never restore consent to hosted AI.
export function tabGrant(): Grant | undefined {
  try {
    const grant = JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null');
    if (grant && usable(grant)) return grant;
    sessionStorage.removeItem(sessionKey);
  } catch { /* tab storage disabled */ }
}

export function rememberGrant(grant?: Grant) {
  try {
    if (grant) sessionStorage.setItem(sessionKey, JSON.stringify(grant));
    else sessionStorage.removeItem(sessionKey);
  } catch { /* continue in this document only */ }
  if (grant) {
    try { localStorage.setItem(addressKey, grant.origin); } catch { /* optional hint */ }
  }
}

const notices = {
  blocked: 'Allow pop-ups for homes.ci.computer, then choose Connect Memory again.',
  closed: 'The Memory window closed before approval. Choose Connect Memory to try again.',
  cancelled: 'Memory connection cancelled. You can reconnect at any time.',
  timeout: 'Memory approval timed out. Choose Connect Memory to open a new window.',
  invalid: 'Memory returned an invalid or expired approval. Sign in again and retry.',
  unavailable: 'Could not reach the Memory window. Check the address and reconnect.',
};

// Only these fixed messages can reach the Sync panel, never raw browser or grant data.
export class MemoryConnectionError extends Error {
  constructor(readonly reason: keyof typeof notices) { super(notices[reason]); }
}

export function connectMemory(origin: string, signal: AbortSignal): Promise<Grant> {
  return new Promise((resolve, reject) => {
    if (memoryOrigin(origin) !== origin || location.origin !== homesOrigin)
      throw Error('Open the published village');
    if (signal.aborted) throw new MemoryConnectionError('cancelled');
    // Open synchronously inside the visitor's click or key event.
    let popup: Window | null;
    try { popup = window.open(origin + '/lantern-quay', '_blank', 'popup,width=560,height=760'); }
    catch { throw new MemoryConnectionError('blocked'); }
    if (!popup) throw new MemoryConnectionError('blocked');
    let port: MessagePort | undefined;
    const finish = () => {
      clearInterval(check);
      clearTimeout(timeout);
      window.removeEventListener('message', ready);
      signal.removeEventListener('abort', cancel);
      port?.close();
      port = undefined;
    };
    const fail = (reason: keyof typeof notices) => {
      finish();
      reject(new MemoryConnectionError(reason));
    };
    const abandon = (reason: 'cancelled' | 'timeout') => {
      fail(reason);
      // A stale approval window should not invite the visitor to approve an abandoned attempt.
      try { popup.close(); } catch { /* the browser may have detached the popup */ }
    };
    const cancel = () => abandon('cancelled');
    function ready(event: MessageEvent) {
      if (event.source !== popup || event.origin !== origin || event.data !== 'ci.quay.ready.v1') return;
      port?.close();
      const { port1, port2 } = new MessageChannel();
      port = port1;
      port1.onmessage = ({ data }) => {
        if (port !== port1 || signal.aborted) return;
        if (data?.type === 'ci.quay.cancel.v1') return fail('cancelled');
        if (data?.type !== 'ci.quay.granted.v1') return;
        const grant = { origin, token: data.token, expiresAt: data.expiresAt };
        if (!usable(grant)) return fail('invalid');
        port1.postMessage('ci.quay.received.v1');
        finish();
        resolve(grant);
      };
      try { popup!.postMessage('ci.quay.connect.v1', origin, [port2]); }
      catch {
        port2.close();
        fail('unavailable');
      }
    }
    const check = setInterval(() => { if (popup.closed) fail('closed'); }, 1000);
    const timeout = setTimeout(() => abandon('timeout'), 5 * 60000);
    window.addEventListener('message', ready);
    signal.addEventListener('abort', cancel, { once: true });
  });
}

export class MemoryError extends Error {
  constructor(readonly status: number) { super('Memory request failed'); }
}

export async function requestMemory(grant: Grant, body: object, signal: AbortSignal): Promise<unknown> {
  if (!usable(grant)) throw new MemoryError(401);
  const raw = JSON.stringify(body);
  return withDeadline(signal, 15000, async requestSignal => {
    const response = await fetch(grant.origin + '/api/authenticate/lantern-quay/sync', {
      method: 'POST', body: raw, mode: 'cors', credentials: 'omit',
      referrerPolicy: 'no-referrer', redirect: 'error', cache: 'no-store',
      headers: { Authorization: 'Quay ' + grant.token, 'Content-Type': 'application/json' },
      signal: requestSignal,
      keepalive: new Blob([raw]).size < 60000,
    });
    if (!response.ok) throw new MemoryError(response.status);
    try { return await response.json(); }
    catch (error) {
      if (requestSignal.aborted) throw error;
      throw new MemoryError(422);
    }
  });
}
