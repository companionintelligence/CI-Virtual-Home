// The products, one band each. Their sentences are claims.json's where it has one, and ci.computer's own otherwise (README.md says which).
// No price, no specification and no date is written here: those live on ci.computer, and every band links to it.
import { html } from '../html.ts';
import type { Html, Part } from '../html.ts';
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import { accountShot, appMedia, appName, hubShot } from '../data/apps.ts';
import { claim, disclosure } from '../data/claims.ts';
import type { Family, Home } from '../data/homes.ts';
import { links } from '../data/links.ts';
import { above, apart } from '../data/opened.ts';
import { inRoom } from '../data/words.ts';
import { roomLabel } from '../../../scripts/story/lib/plan-map.mts';
import { icon } from './icons.ts';
import { coreMark, lookInto, opened } from './toy.ts';
import { button, disc, logo, orbit, shot } from './ui.ts';

interface Cut { file: string; small: string; width: number; height: number; alt: string }
export const CORE: Record<'chalk' | 'charcoal' | 'room' | 'counter', Cut> = {
  chalk: { file: 'core-chalk.webp', small: 'core-chalk-640.webp', width: 1200, height: 778, alt: 'Companion Core in chalk, seen from the front with its perforated top panel' },
  charcoal: { file: 'core-charcoal.webp', small: 'core-charcoal-640.webp', width: 1200, height: 637, alt: 'Companion Core in charcoal, seen from the front corner' },
  room: { file: 'core-living-room.webp', small: 'core-living-room-640.webp', width: 1200, height: 900, alt: 'Companion Core in chalk, standing upright on a wooden shelf in a living room' },
  counter: { file: 'core-stone-counter.webp', small: 'core-stone-counter-640.webp', width: 1200, height: 900, alt: 'Companion Core in charcoal, lying flat on a stone counter beside a plant' },
};
export const corePicture = (ctx: Ctx, which: keyof typeof CORE, sizes: string, cls = ''): Html => {
  const c = CORE[which];
  return html`<img class="${cls}" src="${at(ctx, `brand/${c.file}`)}" srcset="${at(ctx, `brand/${c.small}`)} 640w, ${at(ctx, `brand/${c.file}`)} 1200w" sizes="${sizes}" alt="${c.alt}" width="${c.width}" height="${c.height}" loading="lazy" decoding="async">`;
};
const points = (items: Part[]): Html => html`<ul class="points">${items.map(t => html`<li>${t}</li>`)}</ul>`;
const wordmark = (ctx: Ctx, which: 'hub' | 'memory'): Html => html`<img class="wordmark" src="${at(ctx, `brand/${which}-wordmark.svg`)}" alt="${which === 'hub' ? 'Companion Hub' : 'Companion Memory'}" width="${which === 'hub' ? 132 : 150}" height="${which === 'hub' ? 68 : 61}" loading="lazy" decoding="async">`;

/** Where the Core sits in a home: "The Core sits in the library." With the home's name where the page is not about that home alone. */
export const coreSpot = (h: Home, named = true): string => {
  const room = h.family.coreRoom && roomLabel(h.family.coreRoom, h.family.roomLabels);
  return room ? `${named ? `In ${h.name}, the` : 'The'} Core sits ${inRoom(room)}.` : '';
};

/** The home without its roof and the Core where it stands, for a home that has such a picture. */
function coreHome(ctx: Ctx, h: Home, named: boolean): Html | null {
  const o = named ? apart(h.id) ?? above(h.id) : above(h.id) ?? apart(h.id), room = h.family.coreRoom && roomLabel(h.family.coreRoom, h.family.roomLabels);
  if (!o || !room) return null;
  const words = coreSpot(h, named);
  return html`<figure class="core-home">${opened(ctx, o, { sizes: '(max-width: 900px) 92vw, 34vw', alt: `${h.name} without its roof, seen from above.`, marks: [coreMark(h, o)] })}
    <figcaption><span>${words}</span><a href="${lookInto(ctx, h, h.family.corePlace)}" data-campaign>${icon('dollhouse')}Look ${inRoom(room).replace(/^in /, 'into ')}</a></figcaption></figure>`;
}
/** `home`: the page is about this home. `shown`: it is about them all, and shows the Core in this one. */
export const coreBand = (ctx: Ctx, o: { title?: string; home?: Home; shown?: Home; honest?: 'claim' | 'disclosure'; picture?: 'chalk' | 'charcoal' } = {}): Html => {
  const home = o.home ?? o.shown, inside = home && coreHome(ctx, home, !o.home);
  return html`<section class="section dark core" id="core" aria-labelledby="core-title"><div class="wrap core-in">
  <div class="core-copy"><p class="eyebrow">Companion Core</p><h2 class="title" id="core-title">${o.title ?? 'The computer at the heart of the house'}</h2>
    <p class="lede">${claim('turn')}</p>
    ${points([o.home && !inside && coreSpot(o.home), claim('plug-pair-walk'), claim('local-by-default'), claim('os-job')].filter(Boolean))}
    <p class="actions">${button(links.core, 'Buy Companion Core')}${button(links.download, 'Or start with Companion Hub', { look: 'link' })}</p></div>
  <div class="core-stage${inside ? ' core-stage-home' : ''}">${orbit()}${corePicture(ctx, o.picture ?? 'chalk', '(max-width: 900px) 92vw, 46vw')}${inside}</div>
  <div class="honest"><h3>What a Core is not</h3><p>${o.honest === 'claim' ? claim('not-frontier') : disclosure('not-frontier')}</p></div>
</div></section>`;
};

/** Decoration for a wide screen: a Core with some of its apps on the rings around it. The page lists every one of them below. */
const RING: [id: string, left: number, top: number][] = [['immich', 13, 26], ['home-assistant', 51, 5], ['nextcloud', 87, 24], ['jellyfin', 88, 74], ['paperless', 52, 87], ['navidrome', 12, 76]];
export const appsAround = (ctx: Ctx): Html => html`<div class="system" aria-hidden="true"><svg class="system-rings" viewBox="0 0 510 286" focusable="false"><g fill="none" stroke="currentColor"><ellipse cx="255" cy="143" rx="252" ry="136" stroke-opacity=".6"/><ellipse cx="255" cy="143" rx="205" ry="108" stroke-opacity=".5" stroke-dasharray="2 8"/><ellipse cx="255" cy="143" rx="150" ry="78" stroke-opacity=".45"/></g><g fill="currentColor"><circle cx="105" cy="143" r="4"/><circle cx="433" cy="47" r="5"/><circle cx="405" cy="143" r="3"/></g></svg>
  ${corePicture(ctx, 'chalk', '216px', 'core-img')}<ul>${RING.map(([id, left, top]) => html`<li style="left:${left}%;top:${top}%">${logo(ctx, id)}${appName(id)}</li>`)}</ul></div>`;

const STEPS = [
  ['store', 'Choose an app', 'Browse the Companion Hub store by name, or by the service you rent today.'],
  ['app-detail', 'Press install', 'Each listing shows its privacy label before you decide.'],
  ['home', 'Open it in your browser', 'Your apps sit together on one page, on your own hardware.'],
] as const;
export const hubBand = (ctx: Ctx): Html => html`<section class="section hub" id="hub" aria-labelledby="hub-title"><div class="wrap">
  <header class="head"><div>${wordmark(ctx, 'hub')}<h2 class="title" id="hub-title">It installs the apps and keeps them running</h2></div>
    <div class="head-side"><p class="lede">${claim('hub-what')}</p><p class="actions">${button(links.download, 'Download Companion Hub')}${button(links.hub, 'About Companion Hub', { look: 'link' })}</p></div></header>
  <ol class="steps rail">${STEPS.map(([id, title, text]) => html`<li><h3>${title}</h3><p>${text}</p>${shot(ctx, hubShot(id))}</li>`)}</ol>
  ${points([claim('hub-no-api-bill'), claim('hub-alternatives'), claim('hub-sandboxed')])}
</div></section>`;

export const memoryBand = (ctx: Ctx): Html => {
  const picture = appMedia('ci-memory')?.shot;
  return html`<section class="section memory" id="memory" aria-labelledby="memory-title"><div class="wrap split">
  <div class="split-copy">${wordmark(ctx, 'memory')}<h2 class="title" id="memory-title">The context stays with the family</h2>
    <p class="lede">${claim('memory-file')}</p>
    ${points([claim('memory-graph'), claim('memory-optin'), claim('memory-agents')])}
    <p class="actions">${button(links.memory, 'See Companion Memory')}</p></div>
  <div class="split-media">${picture && shot(ctx, picture)}</div>
</div></section>`;
};

/** Hub and Memory side by side, for the pages that tell one home's story. */
export const softwareBand = (ctx: Ctx): Html => {
  const picture = appMedia('ci-memory')?.shot;
  return html`<section class="section software" id="software" aria-labelledby="software-title"><div class="wrap">
  <header class="head"><div><p class="eyebrow">The software on it</p><h2 class="title" id="software-title">Hub runs the apps. Memory keeps the context.</h2></div>
    <div class="head-side"><p class="lede">${claim('hub-firstparty')}</p></div></header>
  <div class="duo"><div class="duo-card">${wordmark(ctx, 'hub')}<p>${claim('hub-what')}</p>
      <img class="duo-pic" src="${at(ctx, 'brand/hub-devices.webp')}" srcset="${at(ctx, 'brand/hub-devices-720.webp')} 720w, ${at(ctx, 'brand/hub-devices.webp')} 1400w" sizes="(max-width: 900px) 88vw, 40vw" alt="Companion Hub on a desktop display, a laptop and a phone" width="1400" height="1000" loading="lazy" decoding="async">
      <p class="actions">${button(links.download, 'Download Companion Hub')}${button(links.hub, 'About Companion Hub', { look: 'link' })}</p></div>
    <div class="duo-card">${wordmark(ctx, 'memory')}<p>${claim('memory-file')}</p>${picture && shot(ctx, picture)}<p>${claim('memory-optin')}</p>
      <p class="actions">${button(links.memory, 'See Companion Memory', { look: 'secondary' })}</p></div></div>
</div></section>`;
};

/** What each person's agent does, and where it stops: the families' own words. */
export const agentRows = (families: readonly Family[], names = false): Html => html`<ul class="agents">${families.flatMap(f => f.people.filter(p => p.agent).map(p => html`<li>
  ${disc(p)}<div><h3>${p.name}’s agent${names && html`<small>${f.label}</small>`}</h3><p><b>${p.agent!.runtime}</b> ${p.agent!.job}</p><p class="limit"><b>Where it stops</b> ${p.agent!.limits}</p></div></li>`))}</ul>`;
export const agentsBand = (ctx: Ctx, families: readonly Family[], o: { title?: string; double?: boolean; names?: boolean } = {}): Html => html`<section class="section agents-band" id="agents" aria-labelledby="agents-title"><div class="wrap">
  <header class="head"><div><p class="eyebrow">Agents</p><h2 class="title" id="agents-title">${o.title ?? 'An agent with a job, and a limit'}</h2></div>
    <div class="head-side"><p class="lede">${claim('agents-local')}${o.double && ` ${claim('agents-double')}`}</p></div></header>
  ${agentRows(families, o.names)}
  <p class="small">${disclosure('internet-steps')}</p>
  <p class="actions">${button(at(ctx, 'apps?q=agent'), 'See the agents', { look: 'link' })}</p>
</div></section>`;

interface Tool { id: string; name: string; text: string; href: string; action: string; image: string; width: number; height: number; alt: string }
const TOOLS: Tool[] = [
  { id: 'scan', name: 'Companion Scan', text: 'Capture a room in 3D, with the things in it tagged. Scan is in pre-release.', href: links.scan, action: 'Explore Scan', image: 'scan.webp', width: 540, height: 1170, alt: 'The Scan phone app looking at a café corner, with tags on two chairs, a table, a lamp and a picture' },
  { id: 'compass', name: 'Companion Compass', text: 'Hold up your phone to see the hills, towns and landmarks around you. Connect your Memory and its places and events appear too. Compass reads from Memory and never writes to it.', href: links.compass, action: 'Explore Compass', image: 'compass.webp', width: 540, height: 1169, alt: 'The Compass view in a Palermo park, with its marker on Palermo Cathedral and a card about it' },
  { id: 'stick', name: 'Server on a stick', text: 'An installer that puts Companion Hub and local AI models on a PC you already own.', href: links.stick, action: 'See the stick', image: 'stick.webp', width: 900, height: 675, alt: 'A yellow USB drive labelled Companion OS Installer' },
];
export const toolsBand = (ctx: Ctx): Html => html`<section class="section tools-band" id="tools" aria-labelledby="tools-title"><div class="wrap">
  <header class="head"><div><p class="eyebrow">Around the Core</p><h2 class="title" id="tools-title">More ways to bring your world home</h2></div>
    <div class="head-side"><p class="lede">Companion Memory fills from what you bring in: supported importers, browser extensions, your own exports, or Companion Capture, a desktop app that is still pre-release. Two phone apps cover the places around you.</p></div></header>
  <ul class="tools">${TOOLS.map(t => html`<li class="tool tool-${t.id}"><img src="${at(ctx, `brand/${t.image}`)}" alt="${t.alt}" width="${t.width}" height="${t.height}" loading="lazy" decoding="async">
    <div><h3>${t.name}</h3><p>${t.text}</p>${button(t.href, t.action, { look: 'link' })}</div></li>`)}</ul>
  <p class="small">Each has its own page on <a href="${links.site}">ci.computer</a>, with where it stands today.</p>
</div></section>`;

/** Three ways to start, from the computer in the house to a new one. */
export const startBand = (): Html => html`<section class="section start" id="start" aria-labelledby="start-title"><div class="wrap">
  <header class="head"><div><p class="eyebrow">Three ways to start</p><h2 class="title" id="start-title">Begin with the computer you have</h2></div>
    <div class="head-side"><p class="lede">${claim('core-hardware-page')}</p></div></header>
  <ol class="ways">
    <li><h3>Companion Hub</h3><p>Download it to a Mac, Windows or Linux computer you already own.</p>${button(links.download, 'Download Companion Hub')}</li>
    <li><h3>Server on a stick</h3><p>Plug it into a PC you already own. It installs Companion Hub and local AI models.</p>${button(links.stick, 'See the stick', { look: 'secondary' })}</li>
    <li><h3>Companion Core</h3><p>${claim('core-drive-fitted')}</p>${button(links.core, 'Buy Companion Core', { look: 'secondary' })}</li>
  </ol>
</div></section>`;

export const RUNS_HUB = 'Companion Hub is where you install apps on the Core. Pick one in the Companion Hub store and Hub sets it up. Installing apps uses the internet.';
export const RUNS_ACCOUNT = 'Your Companion account pairs your devices with the Hub and lists them. The apps and their files stay on the Core.';
/** How the Core starts and what each piece does, as the family pages have always told it. */
export const firstRun = (ctx: Ctx): Html => html`<section class="section firstrun" id="runs" aria-labelledby="runs-title"><div class="wrap">
  <header class="head"><div><p class="eyebrow">How it runs</p><h2 class="title" id="runs-title">How the Core starts</h2></div></header>
  <ol class="ways">
    <li><h3>Plug it in</h3><p>The parcel holds the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Companion OS is already on its drive. Plug it in and press the button.</p></li>
    <li><h3>Join its Wi-Fi</h3><p>The Core opens its own Wi-Fi network. Join it from a phone, choose your home network from the list and enter its password.</p></li>
    <li><h3>Pick your apps</h3><p>In the Companion Hub store, pick your first agents and apps. Then walk away. Installing apps uses the internet.</p></li>
  </ol>
  <div class="runs">
    <div><h3>Companion Hub</h3><p>${RUNS_HUB}</p>${shot(ctx, hubShot('store'))}</div>
    <div><h3>Companion account</h3><p>${RUNS_ACCOUNT}</p>${shot(ctx, accountShot('home'))}</div>
  </div>
  <p class="small" data-fine="internet-steps">${disclosure('internet-steps')}</p>
</div></section>`;
