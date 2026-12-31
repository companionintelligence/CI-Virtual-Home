import { button, h, icon, link, type Child } from '../ui/dom';
import { accessCard } from './access';
import { appLogo, comparison } from '../ui/appMarks';
import type { AccessGuide, Beat, Example, Links, Person, Place, Story } from './story';

const paragraph = (text: string | undefined, kind?: string): Child => text && h('p', { class: kind }, text);
/** Words with a hyphen, such as Wi-Fi, stay on one line. */
const whole = (text: string): Child[] => text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? h('span', { class: 'whole' }, part) : part));

/** Whose stop it is, in small capitals. */
export const kicker = (name: string, where?: string): HTMLElement => h('p', { class: 'kicker' }, h('b', null, name), where && h('span', null, where));

/** "Jellyfin, alternative to Netflix", each app with its own logo beside its name. */
function appLine({ apps = [], against: services }: Beat): Child {
  if (apps.length === 0) return null;
  const [first, ...others] = apps;
  return h('ul', { class: 'apps', 'aria-label': 'Apps' }, h('li', { class: 'app' }, appLogo(first!.id), h('span', null, h('b', null, first!.name), comparison(services))), ...others.map((app) => h('li', { class: 'app' }, appLogo(app.id), h('span', null, h('b', null, app.name)))));
}

/** One small job an app can do. The result shows when it is asked for. */
function exampleOf(example: Example, links: Links, asked: boolean): HTMLElement {
  const { app, hook, action, outcome, tip, privacy, license, legacy } = example, result = h('div', { class: 'example-result', role: 'status' });
  const facts = h('details', { class: 'example-facts' }, h('summary', null, 'Privacy and costs'), h('p', null, privacy), h('p', null, 'Free on Hub. Hardware, hosting, licenses and connected services can cost extra.'), license && h('p', null, `License: ${license}`), legacy && h('p', null, 'Legacy listing. See OpenCode for new installs.'));
  const store = link(`${links.store}/${app.id}`, `${app.name} on Companion Hub`, { class: 'more-link', icon: 'out', rel: 'noopener noreferrer' });
  if (!asked) return h('div', { class: 'example' }, store, facts);
  const go = h('button', { type: 'button', class: 'btn', on: { click: () => { result.replaceChildren(h('p', null, outcome), ...(tip ? [h('p', { class: 'hint' }, tip)] : [])); go.hidden = true; } } }, icon('play'), h('span', null, action));
  return h('div', { class: 'example' }, h('p', { class: 'example-head' }, appLogo(app.id), h('span', null, h('b', null, app.name), comparison(example.against))), h('p', { class: 'example-hook' }, hook), go, result, store, facts);
}

export interface StopActions { links: Links; access?: AccessGuide; /** Opens what there is to try. */ activity(): void; /** Extra reading was opened or closed. */ more(open: boolean): void }

/** The words of one stop. */
export function stopCard(story: Story, beat: Beat, actions: StopActions): HTMLElement {
  const chapter = story.chapters.find((c) => c.id === beat.chapter), person = story.people?.find((p) => p.id === beat.person), { more, examples = [] } = beat;
  const access = accessCard(actions.access, story, beat), expand = access ? 'Apps & privacy' : 'More';
  const extra: Child[] = [
    access,
    more?.before && h('div', { class: 'pair' }, h('p', null, h('b', null, 'Rented before'), more.before), more.after && h('p', null, h('b', null, 'On the Core now'), more.after)), !more?.before && more?.after && paragraph(more.after),
    more?.steps && h('ol', { class: 'steps' }, ...more.steps.map((s) => h('li', null, s))), paragraph(more?.fact, 'hint'),
    ...examples.map((e) => exampleOf(e, actions.links, e.hook !== beat.title)),
  ].filter(Boolean) as Child[];
  const body = h('div', { class: 'more-body', id: `more-${beat.id}`, hidden: true }, ...extra), label = h('span', null, expand);
  const summary = h('div', { class: 'stop-story' },
    h('h2', { id: `stop-${beat.id}`, tabindex: -1 }, ...whole(beat.title)),
    h('p', { class: 'card-text' }, ...spoken(beat.body)),
    beat.quote && h('blockquote', null, h('p', null, '“', ...spoken(beat.quote.text), '”'), h('cite', null, beat.quote.by)),
    beat.steps && h('div', { class: 'phone' }, h('h3', null, beat.steps.title), h('ol', null, ...beat.steps.rows.map((row) => h('li', null, row)))),
    appLine(beat),
    beat.tags && h('p', { class: 'tags' }, ...beat.tags.map((t) => h('span', null, t))),
    paragraph(beat.note, 'hint'),
    beat.activity && h('div', { class: 'card-line' }, h('button', { type: 'button', class: 'btn primary card-try', on: { click: () => actions.activity() } }, icon('plus'), h('span', null, beat.activity.action))));
  const area = h('div', { class: 'card-scroll' }, summary, extra.length > 0 && body);
  // Keep the same switch under the thumb while reading a long app listing.
  // Only one pane is visible. Returning to the story restores its scroll.
  const app = access && beat.apps?.[0];
  const owner = kicker(person?.name ?? chapter?.title ?? story.title, person ? chapter?.title : undefined);
  const subject = app && h('p', { class: 'stop-app', hidden: true }, appLogo(app.id), h('b', null, app.name));
  let resume = 0;
  const toggle = h('button', { type: 'button', class: 'more-toggle', 'aria-expanded': 'false', 'aria-controls': body.id, on: { click: () => {
    const open = !!body.hidden;
    if (open) resume = area.scrollTop;
    if (subject) { owner.hidden = open; subject.hidden = !open; }
    summary.hidden = open;
    body.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Back to story' : expand;
    area.scrollTop = open ? 0 : resume;
    actions.more(open);
  } } }, label, icon('more'));
  return h('article', { class: 'card glass card-stop', 'aria-labelledby': `stop-${beat.id}`, style: person && `--person:var(--chart-${person.colour})` },
    h('header', { class: 'stop-head' }, owner, subject, extra.length > 0 && toggle), area);
}
/** Each word on its own, so the one being spoken can be lit. */
const spoken = (text: string): Child[] => text.split(/(\s+)/).map((part) => (/\S/.test(part) ? h('span', { class: 'word' }, part) : part));

/** What happens at a place in the home, for someone who has not started the tour. */
export function momentCard(story: Story, beat: Beat, watch: () => void, close: () => void): HTMLElement {
  const chapter = story.chapters.find((c) => c.id === beat.chapter), person = story.people?.find((p) => p.id === beat.person);
  return h('article', { class: 'card glass card-moment', 'aria-labelledby': `moment-${beat.id}`, style: person && `--person:var(--chart-${person.colour})` },
    h('div', { class: 'card-scroll' }, kicker(beat.wakes ? 'Companion Core' : person?.name ?? chapter?.title ?? story.title, beat.wakes || person ? chapter?.title : undefined), h('h2', { id: `moment-${beat.id}`, tabindex: -1 }, ...whole(beat.title)), h('p', { class: 'card-text' }, ...whole(beat.body)), story.kind === 'family' && story.label && paragraph(story.label, 'fiction')),
    h('div', { class: 'card-actions' }, h('button', { type: 'button', class: 'btn primary', on: { click: watch } }, icon('play'), h('span', null, 'Watch this moment')), h('button', { type: 'button', class: 'btn', on: { click: close } }, h('span', null, 'Close'))));
}

export interface StartActions { start(sound: boolean): void; startWith(person: Person): void; /** Someone is pointed at, or nobody any more. */ meet(person: Person | null): void; look(): void; /** People act one of the stories out. */ watch?(): void }
/** The people of a story, each with what they do. */
const peopleOf = (people: readonly Person[], label: string, actions: StartActions): HTMLElement => h('div', { class: 'people', role: 'group', 'aria-label': label }, ...people.map((p) => h('button', { type: 'button', class: 'person', style: `--person:var(--chart-${p.colour})`, disabled: !p.start, 'data-person': p.id, on: { click: () => actions.startWith(p), pointerenter: () => actions.meet(p), pointerleave: () => actions.meet(null), focus: () => actions.meet(p), blur: () => actions.meet(null) } }, h('b', null, p.name), h('span', null, `${p.age}, ${p.work ?? p.role.toLowerCase()}`))));

/** A linked extra plays once before the tour rejoins the remaining stops. */
function routeLength(story: Story, from: Beat | null): HTMLElement {
  const start = from ? story.beats.findIndex(b => b.id === from.id) : -1;
  const stops = story.beats.filter((b, i) => i === start || (i > start && !b.aside)).length;
  return h('span', { class: 'card-length' }, stops === 1 ? '1 stop' : `${stops} stops`);
}

/** What a visitor sees first. `from` is the stop a shared link opens at. */
export function startCard(story: Story, from: Beat | null, actions: StartActions): HTMLElement {
  const voiced = story.clips !== undefined, people = story.people ?? [];
  if (story.life) return lifeStart(story, from, actions);
  const main = from ? 'Start here' : 'Start tour';
  return h('article', { class: 'card glass card-start', 'aria-labelledby': 'start-title' },
    h('div', { class: 'card-scroll' },
      h('p', { class: 'kicker' }, h('b', null, story.kind === 'office' ? 'Office tour' : story.title), routeLength(story, from)),
      h('h2', { id: 'start-title', class: 'hook', tabindex: -1 }, ...whole(from ? from.title : story.tagline)),
      story.kind === 'family' && story.label && paragraph(story.label, 'fiction'),
      from ? paragraph(from.body, 'card-text') : null,
      people.length > 0 && peopleOf(people, 'Start with one person', actions),
      story.kind === 'family' && story.about && h('details', { class: 'about-story' }, h('summary', null, 'About the family'), h('p', null, story.about), ...(story.fine ?? []).map((t) => paragraph(t, 'hint')))),
    h('div', { class: 'card-actions' },
      voiced && h('button', { type: 'button', class: 'btn primary', on: { click: () => actions.start(true) } }, icon('sound'), h('span', null, `${main} with sound`)),
      h('button', { type: 'button', class: voiced ? 'btn' : 'btn primary', on: { click: () => actions.start(false) } }, icon('play'), h('span', null, voiced ? 'Captions only' : main)),
      actions.watch && h('button', { type: 'button', class: 'btn', on: { click: () => actions.watch!() } }, icon('scene'), h('span', null, 'Watch a scene')),
      h('button', { type: 'button', class: 'btn', on: { click: () => actions.look() } }, icon('orbit'), h('span', null, 'Explore'))));
}

/** The same for a life: who they are, in one sentence, and two ways through their year. */
function lifeStart(story: Story, from: Beat | null, actions: StartActions): HTMLElement {
  const people = story.people ?? [], about = (story.about ?? '').split(/\n\s*\n/);
  return h('article', { class: 'card glass card-start card-life', 'aria-labelledby': 'start-title' },
    h('div', { class: 'card-scroll' },
      h('h2', { id: 'start-title', class: 'hook', tabindex: -1 }, ...whole(from ? from.title : story.title)),
      h('p', { class: 'fiction' }, story.label, ' ', routeLength(story, from)),
      paragraph(from ? from.told?.when : story.tagline, 'card-text'),
      people.length > 1 && h('h3', { class: 'life-people' }, 'Follow someone'),
      people.length > 1 && peopleOf(people, 'Follow someone through the year', actions),
      h('details', { class: 'about-story' }, h('summary', null, 'Their backstory'), ...about.map((text) => h('p', null, text)), ...(story.fine ?? []).map((t) => paragraph(t, 'hint')))),
    h('div', { class: 'card-actions' },
      h('button', { type: 'button', class: 'btn primary', on: { click: () => actions.start(false) } }, icon('play'), h('span', null, from ? 'Start here' : 'Start the year')),
      h('button', { type: 'button', class: 'btn', on: { click: () => actions.look() } }, icon('orbit'), h('span', null, 'Explore'))));
}

// Retired editorial addresses now resolve to the player itself.
export const galleryWay = (what: 'home' | 'office') => what === 'office'
  ? { href: './?type=office', label: 'Office gallery' }
  : { href: './', label: 'Gallery' };

export interface EndActions { again(): void; look(): void }
export function endCard(story: Story, links: Links, next: Place | null, nextHref: string | null, actions: EndActions): HTMLElement {
  const gallery = galleryWay(story.kind === 'office' ? 'office' : 'home');
  return h('article', { class: 'card glass card-end', 'aria-labelledby': 'end-title' },
    h('div', { class: 'card-scroll' },
      kicker(story.title),
      h('h2', { id: 'end-title', class: 'hook', tabindex: -1 }, 'UnCloud your life.'),
      story.kind === 'family' && story.label && paragraph(story.label, 'fiction'),
      paragraph(story.closing, 'card-text'),
      h('div', { class: 'end-ways' }, link(links.core, 'Buy Companion Core', { class: 'btn primary', icon: 'out' }), link(links.download, 'Download Companion', { icon: 'out' }), link(links.docs, 'Read the docs', { icon: 'out' }), link(gallery.href, gallery.label, { icon: 'arrow' })),
      next && nextHref && h('a', { class: 'end-next', href: nextHref, 'data-home': true, 'data-campaign': true }, h('span', null, story.kind === 'family' ? 'Next home' : 'Next office'), h('b', null, next.name), next.title !== next.name && h('span', null, next.title), icon('arrow')),
      paragraph('Installing apps uses the internet.', 'hint')),
    h('div', { class: 'card-actions' }, button({ icon: 'replay', label: 'Play again', text: true, press: () => actions.again() }), button({ icon: 'orbit', label: 'Look around', text: true, press: () => actions.look() })));
}
