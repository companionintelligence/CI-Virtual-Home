import { h, icon, link } from '../ui/dom';
import { appLogo, comparison } from '../ui/appMarks';
import type { AccessGuide, AppMark, Beat, Story } from './story';

/** A question that needs no private records, and a boundary worth checking for that job.
 * Keep these tied to the matching descriptions and caveats in content/story/catalog-apps.json.
 * An example is about asking a separate model for advice, never giving it control of the app. */
const questions: Record<string, [string, string]> = {
  frigate: ['How can I check a night recording without sharing the video?', 'Frigate can keep camera recordings on the Core. Nobody needs the footage to explain how to review it.'],
  immich: ['How do I share just one family picture?', 'Immich can keep the library on the Core. Check location details before sending a photo.'],
  paperless: ['How could I find a receipt by date?', 'Search the paperwork on your own server first. Leave names, account numbers and the original scan out of a prompt.'],
  nextcloud: ['How do I share one file with a colleague?', 'Nextcloud can keep files on the Core. Check who can open the link and whether they can edit.'],
  bookstack: ['How do I publish a page without sharing my whole notebook?', 'Check the page for internal links, names and screenshots before you share it.'],
  grist: ['Which columns should I leave out of a public report?', 'Keep the full spreadsheet on your server. Share a copy with just the approved figures.'],
  libretranslate: ['How should I check a translation before sending it?', 'LibreTranslate can translate the document on the Core. You can ask for proofreading tips without sharing the original.'],
  jupyterlab: ['What should I remove from a notebook before sharing it?', 'Check the saved outputs as well as the code. A chart can still contain names or locations.'],
  jellyfin: ['How do I organise home movies for family viewing?', 'Check the audience for each library before adding a private recording.'],
  navidrome: ['How can I organise a music collection at home?', 'You can stream your own library while keeping the listening account private. Check which other services are connected.'],
  forgejo: ['What belongs in a good bug report?', 'Forgejo can host the code on your Core. A useful question can leave out private repositories and logs.'],
  'home-assistant': ['How can I run a routine locally?', 'Check each device integration. Some devices still contact the manufacturer.'],
  vaultwarden: ['How do I organise a shared vault?', 'Keep passwords, recovery codes and keys out of every prompt.'],
  'open-webui': ['How do I check which model will answer?', 'Open WebUI can reach local and hosted models. Check the selected connection before you paste anything.'],
  ollama: ['How can I use a model on my own computer?', 'Check that the model runs locally and that only trusted clients can reach the server.'],
  'ci-hermes': ['How do I ask for a draft and review it myself?', 'A connected messaging service handles the messages. Check the model and crash reporting settings too.'],
  'ci-openclaw': ['How do I review a plan before an agent acts?', 'Check which model the agent uses, which sites its browser visits and whether crash reporting is on.'],
};

function question(app: AppMark, beat: Beat, kind: Story['kind']): string {
  // A desk's action is a short verb phrase. Family examples can contain names and personal details.
  const job = kind === 'office' && beat.examples?.find((e) => e.app.id === app.id)?.action;
  return questions[app.id]?.[0] ?? (job ? `How do I ${job[0].toLowerCase() + job.slice(1)} in ${app.name}?` : `Who can see my data when I use ${app.name}?`);
}

/** The preview is built only from the published story. No visitor inputs, device state, requests or writes. */
export function accessCard(guide: AccessGuide | undefined, story: Story, beat: Beat): HTMLElement | null {
  const { apps = [] } = beat, [primary] = apps;
  if (!primary || !guide) return null;
  const task = question(primary, beat, story.kind), person = story.people?.find((p) => p.id === beat.person);
  const prompt = h('p', { class: 'access-prompt' });
  const consequence = h('p', { class: 'access-result', role: 'status', 'aria-atomic': 'true' });
  let remote = false, include = false;
  const local = h('button', { type: 'button', on: { click: () => { remote = false; update(); } } }, icon('device'), 'Local model');
  const provider = h('button', { type: 'button', on: { click: () => { remote = true; update(); } } }, icon('cloud'), 'Cloud provider');
  const scene = h('button', { type: 'button', class: 'access-include', on: { click: () => { include = !include; update(); } } }, icon('check'), 'Include scene text');
  function update(): void {
    local.setAttribute('aria-pressed', String(!remote));
    provider.setAttribute('aria-pressed', String(remote));
    scene.setAttribute('aria-pressed', String(include));
    const scope = include ? 'the question and the scene text' : 'only the question';
    consequence.textContent = remote ? `The provider would receive ${scope}. Check how long it keeps prompts.` : `The model on your computer would read ${scope}.`;
    prompt.textContent = include ? `${task}\n\n${beat.body}` : task;
  }
  update();
  const agent = person?.agent;
  return h('section', { class: 'access', 'aria-label': 'Who gets access?' },
    h('h3', null, 'Who gets access?'),
    h('p', null, 'Try two ways to ask AI. This preview sends nothing.'),
    h('div', { class: 'segment access-route', role: 'group', 'aria-label': 'Where the example model runs' }, local, provider),
    scene, consequence, prompt,
    agent && h('details', { class: 'access-rules' },
      h('summary', null, `${person.name}’s rules for ${agent.runtime}`),
      h('p', null, agent.job), h('p', null, h('b', null, agent.limits))),
    ...apps.map((app, i) => {
      const label = beat.examples?.find((e) => e.app.id === app.id) ?? guide.labels[app.id];
      const compared = (i === 0 && beat.against) || label?.against;
      return h('div', { class: 'access-app' },
        h('p', { class: 'access-listing' }, appLogo(app.id), h('span', null, link(`${guide.store}/${encodeURIComponent(app.id)}`, app.name, { class: 'more-link', icon: 'out', rel: 'noopener noreferrer', 'aria-label': `${app.name} in Companion Hub (opens in a new tab)` }), comparison(compared))),
        questions[app.id] && h('p', null, questions[app.id][1]),
        h('p', { class: 'fine' }, label?.privacy ?? 'Check the Hub listing before connecting your data.'));
    }),
    h('p', { class: 'fine' }, `Hub labels checked ${guide.checkedOn}. This example grants no app access. Connected services can receive data even with a local model.`),
    link(guide.alternatives, 'Compare alternatives', { class: 'btn primary', icon: 'out', rel: 'noopener noreferrer', 'aria-label': 'Compare alternatives in Companion Hub (opens in a new tab)' }));
}
