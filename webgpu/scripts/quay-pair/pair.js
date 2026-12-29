import { createChatProvider } from './provider.js';

const homes = 'https://homes.ci.computer';
const model = document.getElementById('model').textContent;
const endpoint = 'OLLAMA_ENDPOINT';
const provider = createChatProvider({ kind: 'ollama', model, endpoint });
const status = document.querySelector('[role=status]');
const stop = document.getElementById('stop');
let tab, channel, pending, expiry;

function disconnect() {
  clearTimeout(expiry);
  pending?.controller.abort();
  if (channel) {
    channel.postMessage({ type: 'closed' });
    channel.close();
  }
  tab = channel = pending = undefined;
  stop.disabled = true;
  status.textContent = 'Sharing stopped. Open a district to start again.';
}

function openDistrict(district) {
  disconnect();
  tab = window.open(homes + '/tour?harbour=' + district, '_blank');
  if (!tab) {
    status.textContent = 'Allow this window to open Homes and try again.';
    return;
  }
  stop.disabled = false;
  status.textContent = 'Waiting for you to choose Pair local Ollama in Homes.';
  expiry = setTimeout(disconnect, 10 * 60 * 1000);
}

// Accept one port from the exact window that the visitor launched. Data from
// Homes cannot select the model, upstream, options, headers or an extra tool.
window.addEventListener('message', event => {
  if (!tab || event.source !== tab || event.origin !== homes || channel ||
      event.data?.type !== 'quay.ollama.pair.v1' || event.ports.length !== 1) return;
  const port = channel = event.ports[0];
  clearTimeout(expiry);
  expiry = setTimeout(disconnect, 8 * 60 * 60 * 1000);
  port.onmessageerror = disconnect;
  port.onmessage = async ({ data }) => {
    if (channel !== port) return;
    if (data?.type === 'closed') return disconnect();
    if (data?.type === 'cancel' && pending && pending.id === data.id) {
      pending.controller.abort();
      pending = undefined;
      return;
    }
    if (data?.type !== 'chat' || !Number.isSafeInteger(data.id) || pending ||
        typeof data.system !== 'string' || typeof data.question !== 'string') return;
    const turn = pending = { id: data.id, controller: new AbortController() };
    try {
      const text = await provider.ask(data.system, data.question, turn.controller.signal);
      if (pending === turn) port.postMessage({ type: 'reply', id: turn.id, text });
    } catch {
      if (pending === turn) port.postMessage({ type: 'error', id: turn.id });
    } finally {
      if (pending === turn) pending = undefined;
    }
  };
  status.textContent = 'Paired with Lantern Quay. Keep this window open while you talk.';
  port.postMessage({ type: 'paired', model, endpoint });
});
document.getElementById('village').onclick = () => openDistrict('village');
document.getElementById('city').onclick = () => openDistrict('city');
stop.onclick = disconnect;
window.addEventListener('pagehide', disconnect);
setInterval(() => { if (tab?.closed) disconnect(); }, 1500);
