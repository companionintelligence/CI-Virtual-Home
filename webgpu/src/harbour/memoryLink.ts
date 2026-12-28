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

export function connectMemory(origin: string, signal: AbortSignal): Promise<Grant> {
  return new Promise((resolve, reject) => {
    if (memoryOrigin(origin) !== origin || location.origin !== homesOrigin || signal.aborted)
      throw Error('Open the published village');
    const popup = window.open(origin + '/lantern-quay', '_blank', 'popup,width=560,height=760');
    if (!popup) throw Error('Allow pop-ups for Homes');
    let port: MessagePort | undefined;
    const finish = () => {
      clearInterval(check);
      clearTimeout(timeout);
      window.removeEventListener('message', ready);
      signal.removeEventListener('abort', cancel);
      port?.close();
    };
    const cancel = () => {
      finish();
      reject(Error('Connection cancelled'));
    };
    function ready(event: MessageEvent) {
      if (event.source !== popup || event.origin !== origin || event.data !== 'ci.quay.ready.v1') return;
      port?.close();
      const { port1, port2 } = new MessageChannel();
      port = port1;
      port1.onmessage = ({ data }) => {
        if (port !== port1 || signal.aborted) return;
        if (data?.type === 'ci.quay.cancel.v1') return cancel();
        if (data?.type !== 'ci.quay.granted.v1') return;
        const grant = { origin, token: data.token, expiresAt: data.expiresAt };
        if (!usable(grant)) return cancel();
        port1.postMessage('ci.quay.received.v1');
        finish();
        resolve(grant);
      };
      popup!.postMessage('ci.quay.connect.v1', origin, [port2]);
    }
    const check = setInterval(() => { if (popup.closed) cancel(); }, 1000);
    const timeout = setTimeout(cancel, 5 * 60000);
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
  const response = await fetch(grant.origin + '/api/authenticate/lantern-quay/sync', {
    method: 'POST', body: raw, mode: 'cors', credentials: 'omit',
    referrerPolicy: 'no-referrer', redirect: 'error', cache: 'no-store',
    headers: { Authorization: 'Quay ' + grant.token, 'Content-Type': 'application/json' },
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
    keepalive: new Blob([raw]).size < 60000,
  });
  if (!response.ok) throw new MemoryError(response.status);
  return response.json().catch(() => { throw new MemoryError(422); });
}
