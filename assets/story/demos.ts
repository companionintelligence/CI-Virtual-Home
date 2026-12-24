import { showcase } from '../showcase.js';
import type { Env } from './director.js';
import type { RuntimeBeat } from './runtime.js';
import type { Demo, DemoContext } from './demo-types.js';
import { aurora } from './demo-aurora.js';
import { vinyl } from './demo-vinyl.js';
import { lake, lakeProp } from './demo-lake.js';
import { loft, loftProp } from './demo-loft.js';
import { receiptsDemo } from './demo-receipts.js';
import { DOWNLOAD_URL, el, hubDetails, hubListing } from './popup.js';
import { alternativesLink, stories } from './uncloud.js';
import { SIGNOFF } from './types.js';

type Setup = (ctx: DemoContext) => Demo;
type HouseId = typeof showcase[number]['id'];
type Feature = { open: Setup; prop?: Setup; target: string; room?: string; shift: number };
const features: Record<HouseId, Feature> = {
  aurora: { target: 'tv-stand', room: 'Living', shift: .055, open: aurora },
  mesamariposa: { target: 'record-player', shift: .17, open: vinyl },
  lakecabin: { target: 'lake-deck-camera-head', shift: 0, prop: lakeProp, open: lake },
  'studio-loft': { target: 'loft-print', shift: .1, prop: loftProp, open: loft },
  seraphine: { target: 'grand-piano', shift: .055, open: receiptsDemo },
};

// Status also fires on initialisation, resets and unsuccessful searches.
// Read the state that produced the announcement, not its wording.
function completed(id: HouseId, body: HTMLElement) {
  switch (id) {
    case 'aurora': return !!body.querySelector('button[aria-pressed="true"]');
    case 'lakecabin': return body.querySelector('[data-step]')?.textContent === '3 of 3';
    case 'mesamariposa':
      return Array.from(body.querySelectorAll<HTMLInputElement>('input[type="range"]')).some(i => i.value !== i.defaultValue);
    case 'studio-loft': return !!body.querySelector('.ci-demo-loft[data-choice]');
    case 'seraphine': {
      const results = body.querySelectorAll<HTMLDetailsElement>('.demo-receipts details');
      return results.length === 3 && Array.from(results).every(result => result.querySelector('strong')?.textContent === 'Piano tuning');
    }
  }
}

function external(label: string, href: string, cls: string) {
  const a = el('a', cls, label);
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.setAttribute('aria-label', label + ' (opens in a new tab)');
  return a;
}

function campaignUrl(id: HouseId, destination: string) {
  // campaign.js keeps existing link tags, so let the visitor's campaign take precedence.
  const campaign = (window as Window & { CICampaign?: { params(): Record<string, string> } }).CICampaign?.params();
  const incoming = new URLSearchParams(window.location.search);
  const url = new URL(destination);
  const tags = {
    utm_source: 'homes.ci.computer', utm_medium: 'interactive', utm_campaign: 'uncloud', utm_content: id,
    utm_term: '', fbclid: '', ttclid: '', gclid: '', msclkid: '',
  };
  for (const [key, fallback] of Object.entries(tags)) {
    const value = campaign ? campaign[key] : incoming.get(key)?.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 300);
    if (value || fallback) url.searchParams.set(key, value || fallback);
  }
  return url.href;
}

export function featuredDemo(env: Env, beat: RuntimeBeat, host: HTMLElement, card: HTMLElement, layout: () => void) {
  const house = env.api.house();
  const entry = showcase.find(s => s.id === house.id && s.slug === env.slug && s.beat === beat.id);
  if (!entry) return null;
  const houseId = entry.id;
  const feature = features[houseId];
  const story = stories[houseId];
  const { root, reduced, api, control } = env;
  const draw = () => control.requestDraw();
  function comparison(label = 'UnCloud') {
    const pair = el('span', 'st-uncloud-pair');
    const arrow = el('span', 'st-uncloud-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    const destination = el('span', 'st-uncloud-to');
    destination.append(arrow, el('span', 'vh-sr', ' with '), ' ', el('strong', '', story.app));
    pair.append(el('b', '', label), ' ', story.alternative, ' ', destination);
    return pair;
  }
  const hook = el('div', 'st-uncloud');
  hook.id = 'st-uncloud-' + houseId;
  const appLabel = `${story.app}, alternative to ${story.alternative}. View on Companion Hub`;
  // Keep one listing link on the closed card, in sight even on a short sheet.
  const listing = card.querySelector<HTMLAnchorElement>('.st-chip-link');
  const pair = comparison();
  if (listing?.href === hubListing(story.slug)) {
    listing.closest('li')?.remove();
    listing.className = 'st-uncloud-listing';
    listing.setAttribute('aria-label', appLabel + ' (opens in a new tab)');
    listing.replaceChildren(pair);
    hook.append(listing);
  } else hook.append(pair);
  hook.append(el('h3', 'st-uncloud-question', story.question));
  const trigger = el('button', 'st-btn st-try', story.action);
  trigger.type = 'button';
  trigger.setAttribute('aria-describedby', hook.id);
  trigger.setAttribute('aria-expanded', 'false');
  const pin = el('button', 'st-demo-pin', '+');
  pin.type = 'button';
  pin.tabIndex = -1; // keyboard equivalent in the card
  pin.setAttribute('aria-label', story.action);
  pin.setAttribute('aria-describedby', hook.id);
  pin.title = story.action;
  pin.hidden = true;
  host.append(pin);
  const shell = el('section', 'st-demo');
  const top = el('div', 'st-demo-top');
  shell.setAttribute('aria-label', story.app + ' demo');
  const closeButton = el('button', 'st-demo-close', '×');
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Close demo');
  const appLink = external(appLabel, hubListing(story.slug), 'st-uncloud-app');
  appLink.replaceChildren(comparison('Demo'));
  const outcome = el('p', 'st-uncloud-outcome');
  top.append(appLink, closeButton, outcome);
  const body = el('div', 'st-demo-body');
  const live = el('span', 'st-live-region');
  live.setAttribute('role', 'status');
  live.setAttribute('aria-atomic', 'true');
  const footer = el('div', 'st-demo-footer');
  const shop = houseId === 'seraphine'
    ? external('Explore Server on a Stick', campaignUrl(houseId, 'https://ci.computer/store/p/server-on-a-stick'), 'st-uncloud-shop')
    : external('Shop Core', campaignUrl(houseId, 'https://ci.computer/core'), 'st-uncloud-shop');
  const hub = external('Download Hub', campaignUrl(houseId, DOWNLOAD_URL), 'st-uncloud-download');
  const products = houseId === 'mesamariposa' ? [hub, shop] : [shop, hub];
  const replay = el('button', 'st-demo-replay', 'Replay story');
  replay.type = 'button';
  replay.setAttribute('aria-haspopup', 'dialog');
  footer.append(...products, alternativesLink('st-uncloud-alternatives', SIGNOFF));
  // Only the curated gallery ships clips. A plain family tour and the
  // all-homes build must remain usable without any video requests.
  if (document.documentElement.dataset.interior === houseId) footer.append(replay);
  shell.append(top, body, footer, hubDetails([story.slug]), live);
  function showOutcome(done: boolean) {
    shell.dataset.uncloud = done ? 'payoff' : 'question';
    footer.hidden = !done;
    // The receipt search already shows the question in its empty state.
    outcome.hidden = !done && houseId === 'seraphine';
    outcome.textContent = done ? story.payoff : story.question;
  }
  const status = (msg: string) => {
    const done = !!current && completed(houseId, body);
    const changed = done !== (shell.dataset.uncloud === 'payoff');
    if (changed) showOutcome(done);
    live.textContent = changed && done ? msg + ' ' + story.payoff : msg;
  };
  const base = { api, root, house, beat, body, draw, status, reduced };
  const life = new AbortController();
  let prop: Demo | undefined;
  let current: Demo | undefined;
  let action: AbortController | null = null;
  let last = 0;
  let measuredHeight = 0;
  // A wrapped payoff, search results and opened receipts can all resize the sheet.
  const resize = new ResizeObserver(() => {
    if (!action || measuredHeight === shell.offsetHeight) return;
    layout();
    measuredHeight = shell.offsetHeight;
  });
  try { prop = feature.prop?.({ ...base, signal: life.signal }); }
  catch (err) { console.warn('story: prop unavailable', err); }

  // Resolve the interactive part once. Its semantic ID survives static batching.
  const targets: any[] = [];
  api.scene.traverse((node: any) => {
    if (feature.room && node.userData.room !== feature.room) return;
    if (node.name === feature.target || node.userData.itemType === feature.target) targets.push(node);
  });
  const target = targets.length === 1 ? targets[0] : null;
  if (target) pin.dataset.target = feature.target;
  else console.warn('story: expected one ' + feature.target + ', found ' + targets.length);
  const anchor = new api.THREE.Vector3();

  function close(focus = false) {
    if (!action) return;
    resize.disconnect();
    action.abort();
    action = null;
    current?.dispose();
    current = undefined;
    shell.remove();
    body.replaceChildren();
    delete root.dataset.demoPending;
    delete root.dataset.demo;
    delete card.dataset.demo;
    trigger.setAttribute('aria-expanded', 'false');
    card.scrollTop = 0;
    draw();
    if (!life.signal.aborted) layout();
    if (focus) trigger.focus({ preventScroll: true });
  }
  const dismiss = () => close();
  root.addEventListener('vh-dismiss-demo', dismiss, { signal: life.signal });
  replay.onclick = () => {
    if (!action) return;
    current?.pause?.();
    const { signal } = action;
    const dialog = el('dialog', 'st-demo-movie');
    dialog.setAttribute('aria-label', story.action + ' · UnCloud story');
    const video = el('video');
    video.controls = video.playsInline = true;
    video.setAttribute('aria-label', story.action);
    const back = el('button', '', 'Back to demo');
    const again = el('button', '', 'Try again');
    back.type = again.type = 'button';
    back.onclick = () => dialog.close();
    again.onclick = () => { dialog.close(); close(); open(); };
    video.onerror = () => {
      if (dialog.open) video.replaceWith(el('p', '', 'Story unavailable. You can still try the demo.'));
    };
    const pause = () => { if (document.hidden) video.pause(); };
    const release = () => {
      dialog.onclose = null;
      document.removeEventListener('visibilitychange', pause);
      signal.removeEventListener('abort', release);
      video.pause();
      video.removeAttribute('src');
      video.load();
      dialog.remove();
      if (!signal.aborted) replay.focus({ preventScroll: true });
    };
    dialog.onclose = release;
    signal.addEventListener('abort', release, { once: true });
    document.addEventListener('visibilitychange', pause);
    dialog.append(video, back, again);
    root.append(dialog);
    dialog.showModal();
    video.src = './portal/uncloud/' + houseId + '.mp4';
    void video.play().catch(() => { /* Native controls remain available. */ });
  };
  function open() {
    if (action || life.signal.aborted || card.hidden) return;
    performance.mark('vh-demo-request');
    control.setPlaying(false);
    action = new AbortController();
    showOutcome(false);
    live.textContent = '';
    root.dataset.demo = card.dataset.demo = houseId;
    card.append(shell);
    card.scrollTop = 0;
    pin.hidden = true;
    trigger.setAttribute('aria-expanded', 'true');
    try {
      current = feature.open({ ...base, signal: action.signal });
      // Keep Aurora's simulation disclosure, with just one path to Core.
      const core = body.querySelector('a[href="https://ci.computer/core"]');
      if (core) core.replaceWith(core.textContent);
      layout();
      measuredHeight = shell.offsetHeight;
      resize.observe(shell);
      closeButton.focus({ preventScroll: true });
      draw();
      root.dataset.demoPending = '1';
    } catch (err) {
      console.warn('story: demo unavailable', err);
      close(true);
      control.toast('Demo unavailable. You can still explore the room.');
    }
  }
  // The card has the accessible fallback even if a future edition removes the prop.
  trigger.onclick = open;
  closeButton.onclick = () => close(true);
  shell.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(true); }
  };
  let origin: [number, number] | undefined;
  pin.onpointerdown = e => { origin = e.isPrimary ? [e.clientX, e.clientY] : undefined; };
  const cancel = () => { origin = undefined; };
  pin.onpointercancel = cancel;
  pin.onpointermove = e => {
    if (origin && Math.hypot(e.clientX - origin[0], e.clientY - origin[1]) >= 8) cancel();
  };
  root.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.target !== pin) cancel();
  }, { capture: true, signal: life.signal });
  pin.onclick = e => {
    if (!e.detail || (origin && Math.hypot(e.clientX - origin[0], e.clientY - origin[1]) < 8)) open();
    origin = undefined;
  };
  const head = card.querySelector('.st-head')!;
  head.prepend(trigger);
  head.after(hook);
  return {
    app: story.slug,
    close,
    get isOpen() { return !!action; },
    shift: feature.shift,
    aim(x: number, y: number) {
      if (!target) return;
      if (feature.prop || houseId === 'mesamariposa') {
        target.getWorldPosition(anchor);
        anchor.project(api.camera);
        x = (anchor.x + 1) * root.clientWidth / 2;
        y = (1 - anchor.y) * root.clientHeight / 2;
        // Keep the camera lens visible beside its hit area.
        if (houseId === 'lakecabin') x -= 41;
      }
      const left = Math.round(x) + 'px', top = Math.round(y) + 'px';
      if (pin.style.left !== left) pin.style.left = left;
      if (pin.style.top !== top) pin.style.top = top;
      if (pin.hidden) pin.hidden = false;
    },
    hidePin() { if (!pin.hidden) pin.hidden = true; },
    tick(visible: boolean) {
      if (!visible) { close(); this.hidePin(); }
      const now = performance.now();
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      prop?.tick?.(dt);
      current?.tick?.(dt);
    },
    dispose() {
      life.abort();
      close();
      prop?.dispose();
      trigger.remove();
      hook.remove();
      pin.remove();
    },
  };
}
