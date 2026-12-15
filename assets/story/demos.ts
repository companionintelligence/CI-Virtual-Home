import { showcase } from '../showcase.js';
import type { Env } from './director.js';
import type { RuntimeBeat } from './runtime.js';
import type { Demo, DemoContext } from './demo-types.js';
import { aurora } from './demo-aurora.js';
import { vinyl } from './demo-vinyl.js';
import { lake, lakeProp } from './demo-lake.js';
import { loft, loftProp } from './demo-loft.js';
import { receiptsDemo } from './demo-receipts.js';
import { DOWNLOAD_URL, el } from './popup.js';
import { hubAlternatives, stories } from './uncloud.js';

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
    case 'studio-loft': return !!body.querySelector('button[aria-pressed="true"]:not(:first-child)');
    case 'seraphine': {
      const titles = body.querySelectorAll('details summary strong');
      return titles.length === 2 && Array.from(titles).every(title => title.textContent === 'Piano tuning');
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
  function comparison() {
    const pair = el('span', 'st-uncloud-pair');
    const arrow = el('span', 'st-uncloud-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    const destination = el('span', 'st-uncloud-to');
    destination.append(arrow, el('span', 'vh-sr', ' with '), ' ', el('strong', '', story.app));
    pair.append(el('b', '', 'Uncloud'), ' ', story.alternative, ' ', destination);
    return pair;
  }
  const hook = el('div', 'st-uncloud');
  hook.id = 'st-uncloud-' + houseId;
  hook.append(comparison(), el('h3', 'st-uncloud-question', story.question));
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
  const appLink = external(`Uncloud ${story.alternative} with ${story.app}. View on Companion Hub`,
    'https://hub.ci.computer/store/' + story.slug, 'st-uncloud-app');
  appLink.replaceChildren(comparison());
  const outcome = el('p', 'st-uncloud-outcome');
  top.append(appLink, closeButton, outcome);
  const body = el('div', 'st-demo-body');
  const live = el('span', 'st-live-region');
  live.setAttribute('role', 'status');
  live.setAttribute('aria-atomic', 'true');
  const footer = el('div', 'st-demo-footer');
  footer.append(external('Shop Core', campaignUrl(houseId, 'https://ci.computer/core'), 'st-uncloud-shop'),
    external('Download Hub', campaignUrl(houseId, DOWNLOAD_URL), 'st-uncloud-download'),
    external('More alternatives', hubAlternatives, 'st-uncloud-alternatives'));
  shell.append(top, body, footer, live);
  function showOutcome(done: boolean) {
    shell.dataset.uncloud = done ? 'payoff' : 'question';
    // The receipt search already shows the question in its empty state.
    outcome.hidden = !done && houseId === 'seraphine';
    outcome.textContent = done ? story.payoff : story.question;
  }
  const status = (msg: string) => {
    const reveal = current && shell.dataset.uncloud !== 'payoff' && completed(houseId, body);
    if (reveal) showOutcome(true);
    live.textContent = reveal ? msg + ' ' + story.payoff : msg;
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
      // A new receipt query may have zero or one match. Clear the previous
      // two-receipt outcome even when clearing the field emits no status.
      if (houseId === 'seraphine') body.addEventListener('input', () => {
        if (shell.dataset.uncloud === 'payoff' && !completed(houseId, body)) showOutcome(false);
        if (!body.querySelector<HTMLInputElement>('input')?.value.trim()) live.textContent = '';
      }, { signal: action.signal });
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
