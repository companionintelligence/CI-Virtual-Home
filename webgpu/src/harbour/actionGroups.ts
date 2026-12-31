import { h, icon, type IconName } from '../ui/dom';

type Action = { id: string; label: string };
const menus = {
  festival: ['Workshop & links', 'rooms'],
  story: ['Stories & activities', 'scene'],
  people: ['Around the quay', 'companion'],
  settings: ['Voice & AI', 'sound'],
  stops: ['Market Lane', 'walk'],
  time: ['Time of day', 'sun'],
} as const satisfies Record<string, [string, IconName]>;
type Group = keyof typeof menus;

// Only secondary actions belong in a disclosure. Consent, replies and
// the next actual story decision stay visible. XR has its own paging.
function groupFor(view: string, id: string): Group | undefined {
  if (view === 'chat' || view === 'choices') {
    if (id.startsWith('respond:')) return;
    if (['server', 'voice', 'tab:Provider', 'provider-off'].includes(id)) return 'settings';
    if (['find', 'news', 'plans', 'tab:Invite', 'festival-news', 'chapter'].includes(id)) return 'people';
    if (id !== 'retry' && (view === 'choices' || !['work-question', 'hub-menu'].includes(id))) return 'story';
  }
  if (view === 'Village' && id === 'uncloud') return 'festival';
  if (view === 'Places') {
    if (id.startsWith('lane:')) return 'stops';
    if (id === 'time' || id === 'clock') return 'time';
  }
}

export function renderActions(
  root: HTMLElement, actions: Action[], view: string,
  button: (id: string, text: string) => HTMLButtonElement, disclosure: string
) {
  const expanded = root.querySelector<HTMLDetailsElement>('details[open]')?.dataset.group;
  const focused = root.querySelector('summary:focus')?.parentElement?.dataset.group;
  const groups = new Map<Group, HTMLElement>();
  root.replaceChildren();
  for (const { id, label } of actions) {
    const key = groupFor(view, id);
    const entry = button(id, label);
    if (key) {
      let items = groups.get(key);
      if (!items) {
        items = h('div', { class: 'quay-group' });
        groups.set(key, items);
      }
      if (id === 'server' && disclosure) items.append(h('small', null, disclosure));
      items.append(entry);
    } else root.append(entry);
  }
  for (const key of Object.keys(menus) as Group[]) {
    const items = groups.get(key);
    if (!items) continue;
    const [title, symbol] = menus[key];
    const summary = h('summary', null, icon(symbol), title, icon('more'));
    const details = h('details', { 'data-group': key, name: 'quay-options', open: expanded === key }, summary, items);
    root.append(details);
    if (focused === key) summary.focus({ preventScroll: true });
  }
}
