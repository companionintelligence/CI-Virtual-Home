// The film supplies the story, the tour supplies the camera and card placement.
import { alternativesLink } from './uncloud.js';
import { SIGNOFF } from './types.js';
import { DOWNLOAD_URL, el, HUB_ID, hubDetails, hubLink } from './popup.js';

type Episode = {
  id: string; app: string; name: string; alternative: string; kind: string;
  hook: string; subject: string; steps: [string, string, string]; payoff: string;
  cta: string; url: string;
};

const products = new Map([
  ['Shop Core', 'https://ci.computer/core'],
  ['Download Hub', DOWNLOAD_URL],
  ['Explore Server on a Stick', 'https://ci.computer/store/p/server-on-a-stick'],
]);

// campaign.js doesn't decorate the store path. Use the same allowlist for all
// three destinations, from the boot query, before the player rewrites the URL.
function productUrl(destination: string, q: URLSearchParams): string {
  const url = new URL(destination);
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'ttclid', 'gclid', 'msclkid']) {
    const value = q.get(key)?.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 300);
    if (value) url.searchParams.set(key, value);
  }
  return url.href;
}

const hasText = (v: unknown): v is string => typeof v === 'string' && !!v.trim();

export async function loadEpisode(q: URLSearchParams, signal: AbortSignal): Promise<Episode | null> {
  const response = await fetch(new URL('./story/episodes.json', location.href), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
  });
  if (!response.ok) return null;
  const rows = await response.json(), id = q.get('utm_content')!;
  if (!rows || typeof rows !== 'object' || Array.isArray(rows) || !Object.hasOwn(rows, id)) return null;
  const row = rows[id];
  if (!row || row.house !== q.get('house') || row.family !== q.get('family') || row.beat !== q.get('beat') ||
      !Array.isArray(row.shots) || !row.shots.includes(row.beat) ||
      !Number.isInteger(row.number) || row.number < 2 || row.number > 10 ||
      !hasText(row.app) || !HUB_ID.test(row.app) ||
      `${row.house}-${String(row.number).padStart(2, '0')}-${row.app}` !== id ||
      ![row.name, row.alternative, row.hook, row.subject, row.kind, row.payoff].every(hasText) ||
      !Array.isArray(row.steps) || row.steps.length !== 3 || !row.steps.every(hasText) ||
      !products.has(row.cta) || products.get(row.cta) !== row.url) return null;
  return { ...row, id, url: productUrl(row.url, q) };
}

// Some steps are actions already. Others are answers, totals or search
// results, which should only appear after the visitor asks for them.
function actions({ app, kind, steps }: Episode): string[] {
  const [first, second, third] = steps;
  switch (app) {
    case 'stirling-pdf': return [`Add ${first}`, `Add ${second}`, `Merge with ${third}`];
    case 'mealie': case 'tandoor': return ['Open recipe', second, 'Scale recipe'];
    case 'spliit': return [`Add ${first}`, `Add ${second}`, 'Split four ways'];
    case 'solidtime': return [`Log ${first}`, `Log ${second}`, 'Total hours'];
    case 'radicale': return ['Check party date', 'Mark rain delay', 'Reschedule party'];
    case 'n8n': return ['Receive RSVP', second, third];
    case 'rallly': return ['Count Friday votes', 'Count Saturday votes', 'Count Sunday votes'];
    case 'immich': return [`Add ${first}`, `Add ${second}`, `Back up with ${third}`];
    case 'grocy': return [first, 'Record one bag', third];
    case 'gitea': return ['Open map', 'Commit trail fix', 'Check history'];
    case 'syncthing': return steps.map(file => `Sync ${file}`);
    case 'open-webui': return [first, 'Show an idea', 'Show another idea'];
    case 'jellyfin': return ['Browse movies', `Open ${second}`, `Play ${third}`];
    case 'adventurelog': return ['Open Friday log', 'Find the cove', 'Check next outing'];
    case 'libretranslate': return [`Enter “${first}”`, second, 'Read in Spanish'];
    case 'nextcloud': return [`Open ${first}`, 'Check revised menu', 'Share new version'];
    case 'photoprism': return steps.map(view => `Preview ${view}`);
    case 'jitsi': return [first, 'Say hello', 'Hear the reply'];
    case 'penpot': return steps.map(screen => `Open ${screen}`);
    case 'inkscape': return ['Trace sketch', 'Scale up', 'Export vector'];
    case 'tldraw': return steps.map(layout => `Try ${layout}`);
    case 'baserow': return ['Enter print count', 'Record sales', 'Check stock'];
    case 'postiz': return steps.map(post => `Schedule ${post}`);
    case 'invoice-ninja': return [`Bill ${first}`, `Add ${second}`, 'Calculate total'];
    case 'docuseal': return [first, second, 'Check signature'];
    case 'ghost': return ['Draft new edition', 'Add preview link', third];
    case 'homebox': return [`Open ${first}`, `Select ${second}`, 'Check warranty'];
    case 'booklore': return [`Browse ${first}`, `Select ${second}`, 'Show title'];
    case 'audiobookshelf': return [`Open ${first}`, 'Find bookmark', third];
    case 'memos': return steps.map(note => `Save “${note}”`);
    case 'miniflux': return [`Browse ${first}`, `Open ${second}`, third];
    case 'baikal': return ['Open recital', 'Check for changes', 'Sync calendar'];
  }
  if (kind === 'search') return [`Search for “${first}”`, `Open ${second}`, app === 'vaultwarden' ? 'Check password' : 'Show result'];
  if (kind === 'music') return steps.map(track => `Play ${track}`);
  return steps;
}

export function showEpisode(card: HTMLElement, episode: Episode, changed: (message: string) => void): void {
  const { name, alternative, subject, hook, steps, payoff, cta, url } = episode;
  const prompts = actions(episode);
  card.dataset.episode = episode.id;
  const label = card.querySelector<HTMLElement>('.st-episode-label')!;
  // The filmed app can differ from the one in the underlying family moment.
  const listing = hubLink(episode.app, name, 'st-episode-listing', alternative);
  listing.append(el('strong', '', name), el('span', '', `Alternative to ${alternative}`));
  label.replaceChildren(listing);
  const scene = el('section', 'st-episode');
  scene.setAttribute('aria-label', name + ' demo');
  scene.dataset.app = episode.app;
  scene.dataset.kind = episode.kind;
  const title = el('h3', 'st-uncloud-question', hook);
  const heading = el('div', 'st-episode-subject');
  const progress = el('span');
  heading.append(el('strong', '', subject), progress);
  const history = el('ol', 'st-episode-steps');
  const next = el('button', 'st-btn st-primary st-episode-next');
  const result = el('div', 'st-episode-result');
  const link = el('a', 'st-btn st-primary st-episode-cta', cta);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  const reset = el('button', 'st-btn st-episode-reset', 'Try again');
  next.type = reset.type = 'button';
  const buttons = el('div', 'st-actions');
  buttons.append(link, reset);
  result.append(el('p', 'st-uncloud-outcome', payoff), buttons, alternativesLink('st-uncloud-alternatives', SIGNOFF));
  scene.append(title, heading, history, next, result, hubDetails([episode.app]),
    el('p', 'st-note', 'Continue the tour for the family’s other apps and everyday stories.'));
  card.append(scene);

  function render(step: number) {
    const done = step === steps.length;
    scene.dataset.step = String(step);
    progress.textContent = `${step} of ${steps.length}`;
    history.replaceChildren(...steps.slice(0, step).map(text => el('li', '', text)));
    title.hidden = done;
    result.hidden = !done;
    next.hidden = done;
    next.textContent = prompts[step] || '';
    changed(step ? `${progress.textContent}. ${steps[step - 1]}. ${done ? payoff : prompts[step]}` : `${name}. ${hook} ${subject}. ${prompts[0]}`);
    card.scrollTop = step ? card.scrollHeight : 0;
  }
  next.onclick = () => {
    render(history.children.length + 1);
    if (next.hidden) link.focus({ preventScroll: true });
  };
  reset.onclick = () => { render(0); next.focus(); };
  render(0);
}
