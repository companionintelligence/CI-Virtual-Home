// Shared by the interactive home cards, offices, and searchable directory.
import { alternativesLink } from './uncloud.js';
import { SIGNOFF } from './types.js';

export type Listing = {
  id: string; name: string; categories: string[]; alternatives: string[];
  data: string[] | null; tracking: string[]; license?: string; deprecated?: boolean;
  price: number; currency: string; model: string;
};
export type Place = { id: string; name: string; work: boolean; family?: string };
export type AppStory = Listing & {
  place: string; room: string; beat: string; family?: string; film?: string; logo?: string;
  hook: string; action: string; outcome: string; tip: string;
  /** It is a scene of somebody's year (content/lives): its title is the hook, and what happens is the outcome. */ scene?: true;
  /** The home it was written for shows another life now, in which nobody has this app: the story has no room to lead to. */ loose?: true;
};
export type Directory = { checked: string; places: Place[]; stories: AppStory[]; /** The same apps where a scene tells them: the list of apps shows these first. */ scenes?: AppStory[] };
export const listing = (id: string) => 'https://hub.ci.computer/store/' + encodeURIComponent(id);
export const shortPath = (id: string) => './s/' + encodeURIComponent(id);
export const priceLine = 'Free on Hub';
export const costNote = 'Hardware, hosting, licenses and connected services can cost extra.';
const labels: Record<string,string> = {
  user_content: 'user content', other_data: 'other data', sensitive_info: 'sensitive information',
  identifiers: 'identifiers', browsing_history: 'browsing history', location: 'location',
  contact_info: 'contact details', financial_info: 'financial information', search_history: 'searches',
  usage_data: 'usage data', diagnostics: 'diagnostics', contacts: 'contacts', health_fitness: 'health and fitness',
};
function describe(fields: string[]) {
  return fields.map(f => labels[f] || f.replaceAll('_', ' ')).join(', ');
}
export function disclosure(app: Listing) {
  if (!app.data) return 'No privacy label was supplied. Check the listing before connecting your data.';
  const fields = app.data.length ? 'Data categories on the Hub label include ' + describe(app.data) + '.'
    : 'The Hub label lists no data categories. Check your configuration before sharing.';
  return fields + (app.tracking.length ? ' The label also reports tracking involving ' + describe(app.tracking) + '.' : '');
}
export function directory(): Promise<Directory> {
  return fetch('./story/directory.json').then(r => {
    if (!r.ok) throw new Error('Unavailable directory');
    return r.json();
  });
}
export function element<K extends keyof HTMLElementTagNameMap>(tag: K, css: string, text?: string) {
  const node = document.createElement(tag);
  node.className = css;
  if (text) node.textContent = text;
  return node;
}
export function storeLink(app: Listing, title = 'View in Hub store') {
  const a = element('a', 'app-store-link', title + ' ↗');
  a.href = listing(app.id);
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.setAttribute('aria-label', 'Open ' + app.name + ' in the Companion Hub store');
  return a;
}
export function comparison(row: Listing) {
  if (row.deprecated) return 'Legacy listing · See OpenCode for new installs';
  return row.alternatives.length ? 'Alternative to ' + row.alternatives.join(' or ') : '';
}
export function details(row: Listing, date: string) {
  const d = element('details', 'app-disclosure');
  d.append(element('summary', '', 'Privacy & costs'), element('p', '', disclosure(row)),
    element('p', '', priceLine + ' · ' + date + '. ' + costNote));
  if (row.license) d.append(element('p', '', 'License · ' + row.license));
  if (row.alternatives.length) d.append(element('p', '', 'Hub compares this task with ' + row.alternatives.join(' and ') + '. Features can differ.'));
  if (row.deprecated) d.append(storeLink({ ...row, name: 'OpenCode', id: 'opencode' }, 'OpenCode'));
  return d;
}

// A scripted example. Clicking never calls an app or shares visitor data.
export function storyControls(row: AppStory, date: string, onChange?: (msg: string) => void) {
  const box = element('div', 'app-story');
  box.dataset.app = row.id;
  const question = element('h3', 'app-hook', row.hook);
  const compare = element('p', 'app-comparison', comparison(row));
  const label = row.family
    ? `You could use it to ${row.action[0].toLowerCase()}${row.action.slice(1)}.`
    : 'Use case example';
  const button = element('button', 'app-action', label);
  const result = element('div', 'app-result');
  result.setAttribute('aria-live', 'polite');
  const replay = element('button', 'app-replay', 'Try again');
  button.type = replay.type = 'button';
  result.append(element('p', 'app-answer', row.outcome), element('p', 'app-tip', row.tip), replay);
  result.hidden = true;
  const meta = element('div', 'app-meta');
  meta.append(element('span', 'app-price', priceLine), storeLink(row));
  const fine = details(row, date);
  if (row.tracking.length) fine.querySelector('summary')!.textContent = 'Privacy & costs · Tracking listed';
  fine.addEventListener('toggle', () => { if (fine.open) { onChange?.('Privacy and costs'); fine.scrollIntoView({ block: 'nearest' }); } });
  button.onclick = () => {
    button.hidden = true;
    result.hidden = false;
    onChange?.(row.outcome);
    replay.focus({ preventScroll: true });
    result.scrollIntoView({ block: 'nearest' });
  };
  replay.onclick = () => {
    result.hidden = true;
    button.hidden = false;
    onChange?.(row.hook);
    button.focus({ preventScroll: true });
    question.scrollIntoView({ block: 'nearest' });
  };
  if (compare.textContent) box.append(compare);
  box.append(question, button, result, meta, fine);
  const more = element('div', 'app-alternatives');
  more.append(element('strong', '', SIGNOFF), alternativesLink('app-compare'));
  box.append(more);
  return box;
}
