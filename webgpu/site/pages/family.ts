// A family's page: every moment of their week, person by person, and what runs on the Core behind it.
import { compareLabel, hubAlternatives } from '../../../assets/story/uncloud.ts';
import { roomLabel } from '../../../scripts/story/lib/plan-map.mts';
import { sceneOf } from '../data/acts.ts';
import { html, raw } from '../html.ts';
import type { Html } from '../html.ts';
import { at, tour } from '../context.ts';
import type { Ctx } from '../context.ts';
import { appName, checkedOn, costNote, listings, makerNote, privacyLabel } from '../data/apps.ts';
import { disclosure } from '../data/claims.ts';
import { homes } from '../data/homes.ts';
import type { Family, Home, Person } from '../data/homes.ts';
import { links } from '../data/links.ts';
import { appsIn, momentsOf, ownRoom, swapOf } from '../data/moments.ts';
import type { Moment } from '../data/moments.ts';
import type { Opened } from '../data/opened.ts';
import { familyPreview, picture, previewOf } from '../data/pictures.ts';
import { capital, clip, oneSpace, plural } from '../data/words.ts';
import { either } from '../text.ts';
import { factList, facts, floorPlan, momentCard, pager, shotsOf, swapCard } from '../components/cards.ts';
import { icon } from '../components/icons.ts';
import { closing, pageLd, titleOf } from '../components/layout.ts';
import type { Page } from '../components/layout.ts';
import { coreBand, coreSpot, firstRun, softwareBand, toolsBand } from '../components/products.ts';
import { firstOf, openedOf, peopleMarks, roomView, toy, toySizes } from '../components/toy.ts';
import { appLink, button, disc, fictional, homeAlt, homePicture, orbit, plate, section } from '../components/ui.ts';
import { forward } from './forward.ts';

const SIZES = '(max-width: 1080px) 100vw, 60vw';
const DAY: Record<string, string> = { morning: 'Morning', midday: 'Midday', afternoon: 'Afternoon', 'after-school': 'After school', weekend: 'Weekend' };
const sentence = (text: string): string => `${capital(oneSpace(text).replace(/\.$/, ''))}.`;

function person(ctx: Ctx, h: Home, o: Opened | null, p: Person, told: Moment[]): Html {
  const f = h.family, mine = told.filter(m => m.person === p), own = ownRoom(f, p);
  const scene = sceneOf(h.id, p.id);
  const swap = swapCard(ctx, `${p.id}-swap`, swapOf(f, p));
  const shots = shotsOf(ctx, [...new Set(mine.flatMap(m => (m.appId ? [m.appId] : [])))], 3);
  return html`<section class="who" id="${p.id}" aria-labelledby="${p.id}-name"><div class="wrap who-in">
  <div class="who-side"><div class="who-stick">
    <header>${disc(p)}<div><h2 class="title" id="${p.id}-name">${p.name}</h2><p class="person-facts">${[capital(p.role), `Age ${p.age}`, p.room || own].filter(Boolean).join(', ')}</p></div></header>
    ${o && roomView(ctx, h, o, p)}
    ${p.work && html`<p class="who-bio">${sentence(p.work)}</p>`}
    ${p.agent && html`<div class="who-agent"><p><b>${p.agent.runtime} agent</b> ${sentence(p.agent.job)}</p><p class="limit"><b>Where it stops</b> ${sentence(p.agent.limits)}</p></div>`}
    ${mine.length > 0 && html`<p class="actions">${button(tour(ctx, { home: h.id, family: f.slug, beat: mine[0].id }), `Start with ${p.name}`, { icon: 'cube', look: 'secondary', small: true })}</p>`}
  </div></div>
  <div class="who-main">${p.bio && html`<p class="who-bio">${sentence(p.bio)}</p>`}
    ${scene && html`<div class="who-agent who-scene"><h3>${scene.title}</h3><p>${scene.outcome}</p>
    <p>${button(tour(ctx, { home: h.id, family: f.slug, scene: scene.id }), 'Watch the scene', { icon: 'cube', label: `Watch the scene: ${scene.title}`, look: 'secondary', small: true })}</p></div>`}${swap}${mine.length > 0 && html`<ol class="moments">${mine.map(m => momentCard(ctx, h, m, { room: m.room === own ? '' : m.room, anchor: true, full: true }))}</ol>`}
    ${shots.length > 0 && html`<div class="who-shots" role="group" aria-labelledby="${p.id}-shots"><h3 id="${p.id}-shots">Real screenshots of ${p.name}’s apps</h3><div class="shots shots-${shots.length} rail">${shots}</div></div>`}</div>
</div></section>`;
}

/** The line of the day with its person's name in bold: where the sentence names them, or in front of it. */
function named(line: string, name?: string): Html {
  if (!name) return html`${line}`;
  const [before, ...after] = line.split(new RegExp(`\\b${name}\\b`));
  return after.length ? html`${before}<b>${name}</b>${line.slice(before.length + name.length)}` : html`<b>${name}.</b> ${line}`;
}

function day(f: Family): Html | null {
  const entries = f.file.family.day;
  if (!entries?.length) return null;
  const parts: { at: string; items: typeof entries }[] = [];
  for (const e of entries) { const last = parts[parts.length - 1]; if (last?.at === e.at) last.items.push(e); else parts.push({ at: e.at, items: [e] }); }
  return section({ id: 'day', eyebrow: 'One ordinary day', title: 'A day in the house', cls: 'day-band', lede: 'One ordinary day, in the order it happens. Each line opens the moment above.' },
    html`<ol class="day">${parts.map(part => html`<li><h3>${DAY[part.at] ?? capital(part.at)}</h3><ul>${part.items.map((e) => {
      const b = f.file.beats.find(x => x.id === e.beat), p = f.people.find(x => x.id === b?.member);
      return html`<li>${p ? disc(p) : html`<span class="disc disc-all" aria-hidden="true"></span>`}<div><p>${named(e.line, p?.name)}</p>${b && html`<a href="#b-${b.id}" aria-label="Read the moment, ${b.popup.title}">${b.popup.title}</a>`}</div></li>`;
    })}</ul></li>`)}</ol>`);
}

function rooms(ctx: Ctx, h: Home): Html | null {
  const f = h.family, told = f.file.family.home, plan = floorPlan(ctx, h, p => `#${p.id}`);
  if (!plan && !told) return null;
  return section({ id: 'home', eyebrow: h.name, title: 'The home', cls: 'plan-band', lede: told ? sentence(told.lede) : undefined, aside: factList(h) },
    html`${told && told.spots.length > 0 && html`<ul class="spots">${told.spots.map(s => html`<li><h3>${roomLabel(s.room, f.roomLabels)}</h3><p>${s.line}</p></li>`)}</ul>`}${plan}`);
}

/** Every app of the house: what it stands beside, who makes it, and the store's own privacy label. */
function runs(ctx: Ctx, f: Family): Html {
  const swaps = new Map<string, string[]>();
  for (const m of momentsOf(f)) if (m.appId) swaps.set(m.appId, [...new Set([...(swaps.get(m.appId) ?? []), ...m.against])]);
  return section({
    id: 'apps', eyebrow: 'On their Core', title: 'What runs on the Core', cls: 'runs-band',
    lede: 'Which service do you use today? Find it below, then open the app’s Hub listing to check its privacy label.',
    aside: html`<p class="actions">${button(hubAlternatives, compareLabel, { look: 'secondary' })}</p>`,
  }, html`<ul class="app-list">${appsIn(f).map((id) => {
    const l = listings.get(id), others = swaps.get(id) ?? [];
    const note = [others.length > 0 && `Alternative to ${either(others)}`, makerNote(id)].filter(Boolean).join('. ');
    return html`<li>${appLink(ctx, id, appName(id), 'swap-app', true)}${note && html`<p>${note}</p>`}${l && html`<details class="more"><summary>Privacy label${icon('down')}</summary><p>${privacyLabel(l).replace('diagnostics', 'app performance and error data')}</p></details>`}</li>`;
  })}</ul><p class="small">Companion Hub lists these apps at no charge. ${costNote} Listings checked ${checkedOn}.</p>`);
}

export function familyPage(ctx: Ctx, h: Home): Page {
  const f = h.family, told = momentsOf(f), shared = told.filter(m => !m.person);
  const title = titleOf(f.label), label = disclosure('fictional-family');
  const description = `${clip(f.tagline, 155 - label.length - 1)} ${label}`;
  const preview = { src: familyPreview(f.slug) ?? previewOf(h.id)!, alt: `An aerial view of the ${f.surname} family home, rendered in the browser. ${label}` };
  const wide = picture(h.id, 'wide')!, index = homes.indexOf(h), o = openedOf(h);
  const before = homes[(index + homes.length - 1) % homes.length], after = homes[(index + 1) % homes.length];
  const door = tour(ctx, { home: h.id, family: f.slug });
  const body = html`<section class="place family" aria-labelledby="place-title"><div class="wrap first">
  <div class="first-head"><p class="eyebrow">Meet the family</p><h1 class="display" id="place-title">${f.label}</h1>${fictional()}</div>
  <p class="actions go">${button(door, 'Tour their home', { icon: 'cube', attributes: raw(' id="step-inside"') })}${button(links.core, 'Buy Companion Core', { look: 'secondary' })}</p>
  <div class="first-stage">${o ? toy(ctx, h, o, { sizes: toySizes(o), alt: `${h.name}, seen from above.`, lines: [f.address, coreSpot(h, false), facts(h).slice(1).join(', ')], marks: peopleMarks(ctx, h, o), list: 'Where everyone is', door: '#step-inside' })
    : html`${orbit()}<figure class="hero-frame"><div class="hero-view">${homePicture(ctx, h, { sizes: SIZES, eager: true, alt: homeAlt(h) })}</div>
    <figcaption>${plate(f)}<span><b>${h.name}</b> ${f.address}</span></figcaption></figure>`}</div>
  <div class="first-rest"><p class="lede">${f.tagline}</p>
    <p class="small">The tour draws the home in 3D in your browser.</p></div>
</div></section>
<nav class="jump" aria-label="On this page"><div class="wrap"><ul>${f.people.map(p => html`<li><a href="#${p.id}">${disc(p)}${p.name}</a></li>`)}${shared.length > 0 && html`<li><a href="#house">Around the house</a></li>`}<li><a href="#home">The home</a></li><li><a href="#apps">The apps</a></li><li><a href="#core">The Core</a></li></ul></div></nav>
<section class="section tale" id="meet" aria-labelledby="meet-title"><div class="wrap tale-in"><div><p class="eyebrow">${plural(f.people.length, 'person', 'people')}, one Core</p><h2 class="title" id="meet-title">Who they are</h2></div><p class="story">${f.story}</p></div></section>
<div class="whos">${f.people.map(p => person(ctx, h, o, p, told))}</div>
${shared.length > 0 && section({ id: 'house', eyebrow: 'Shared', title: 'Around the house', cls: 'moments-band' }, html`<ul class="moments">${shared.map(m => momentCard(ctx, h, m, { room: m.room, anchor: true, full: true }))}</ul>`)}
${day(f)}
${rooms(ctx, h)}
${runs(ctx, f)}
${coreBand(ctx, { title: 'One small computer runs this house', home: h, picture: 'charcoal' })}
${firstRun(ctx)}
${softwareBand(ctx)}
${toolsBand(ctx)}
${closing({ body: f.file.closing.body })}
${pager(ctx, [{ rel: 'prev', href: `family/${before.family.slug}`, title: before.family.label, note: before.name, home: before }, { rel: 'next', href: `family/${after.family.slug}`, title: after.family.label, note: after.name, home: after }], 'More families')}`;
  return {
    path: `family/${f.slug}`, title, description, place: 'homes', preview, body, styles: ['site/styles/place.css', 'site/styles/toy.css'], scripts: ['site/client/family.ts', 'site/client/lift.ts', ...(o ? ['site/client/toy.ts'] : [])],
    hero: [o ? { picture: firstOf(o), sizes: toySizes(o) } : { picture: wide, sizes: SIZES }], ld: pageLd(`family/${f.slug}`, title, description, preview.src, f.label),
    first: forward({ home: h.id, family: f.slug }, ['t', 'shot', 'tod', 'play', 'beat', 'member']), fine: ['fictional-family', ...(f.narrated ? ['synthetic-voice'] : [])],
    footNote: html`<p>The home is <a href="${at(ctx, `homes/${h.id}`)}" data-campaign>${h.name}</a>. The families on this site are made up. They are not customers.</p>`,
  };
}
