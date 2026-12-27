// The eight offices. Everything is on the page; the script shows one office and one desk at a time and keeps ?space=…&app=… links working.
import { actOf } from '../data/acts.ts';
import { html, raw } from '../html.ts';
import { at, tour } from '../context.ts';
import type { Ctx } from '../context.ts';
import { appMedia, listing } from '../data/apps.ts';
import { appStories, offices, questionsIn, stationNames, storiesIn } from '../data/directory.ts';
import type { AppStory, Office, Station } from '../data/directory.ts';
import { COMPANY, links } from '../data/links.ts';
import { mayCompare } from '../data/pairs.ts';
import { OFFICES_PREVIEW } from '../data/pictures.ts';
import { OFFICES_PUBLIC } from '../data/status.ts';
import { ledger, shotsOf, swapRow } from '../components/cards.ts';
import { icon } from '../components/icons.ts';
import { closing, pageLd } from '../components/layout.ts';
import type { Page } from '../components/layout.ts';
import { officeAt, officePicture } from '../components/office.ts';
import { coreBand, softwareBand, startBand, toolsBand } from '../components/products.ts';
import { deskAt } from '../components/stories.ts';
import { calledOf, lifeAt, pathOf } from '../data/lives.ts';
import { against } from '../text.ts';
import { badge, button, fictional, orbit, section } from '../components/ui.ts';
import type { Html } from '../html.ts';

const stations = Object.keys(stationNames) as Station[];
function row(ctx: Ctx, s: AppStory): Html {
  const beside = against({ ...s, alternatives: s.alternatives.filter(a => mayCompare(s.id, a)) });
  return html`<li>${badge(ctx, s.id, s.name)}<div><a href="${deskAt(ctx, s)}" data-campaign data-story="${s.id}"${!OFFICES_PUBLIC && html` data-use="${s.action}"`}>${s.hook}</a><p><b>${s.name}</b>${beside && `. ${beside}`}</p><p class="row-store"><a href="${listing(s.id)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${s.name} in the Companion Hub store">View in Hub store</a></p></div></li>`;
}

/** Four services this office did without, and the apps that do the job. */
function rent(ctx: Ctx, o: Office): Html | null {
  const seen = new Set<string>();
  const pairs = questionsIn(o.id).filter((s) => {
    const service = s.alternatives[0];
    if (!service || service.includes('(') || seen.has(service) || !mayCompare(s.id, service, 'replaces')) return false;
    seen.add(service);
    return true;
  }).sort((a, b) => Number(!!appMedia(b.id)?.logo) - Number(!!appMedia(a.id)?.logo)).slice(0, 4);
  return pairs.length > 1 ? html`<div class="workroom-rent" role="group" aria-labelledby="${o.id}-rent"><h3 id="${o.id}-rent">What this office stopped renting</h3>${ledger(pairs.map(s => swapRow(ctx, s.alternatives[0], s)), { short: true })}</div>` : null;
}

function room(ctx: Ctx, o: Office, first: boolean): Html {
  const here = storiesIn(o.id), at0 = stations.find(s => here.some(x => x.beat === s))!;
  return html`<article class="workroom" id="${o.id}" data-space="${o.id}"${!first && raw(' data-later')} aria-labelledby="${o.id}-name">
  <div class="workroom-pic">${officePicture(ctx, o, '(max-width: 900px) 100vw, 60vw', first)}
    <p class="actions">${button(tour(ctx, { office: o.id }), 'Open in 3D', { icon: 'cube', label: `Open ${o.name} in 3D` })}</p></div>
  <div class="workroom-text"><h2 class="title" id="${o.id}-name">${o.name}</h2><p>${lifeAt(o.id)?.logline ?? `${o.look}.`}</p>
    <p class="actions">${lifeAt(o.id) && button(at(ctx, pathOf(lifeAt(o.id)!.slug)), `Meet ${calledOf(lifeAt(o.id)!.slug)}`, { small: true })}${button(tour(ctx, { office: o.id, scene: actOf(o.id).scenes[0]!.id }), `Watch a scene: ${actOf(o.id).scenes[0]!.title}`, { look: 'secondary', small: true })}</p></div>
  <div class="desks" data-desk="${at0}">${stations.map((s) => {
    const own = here.filter(x => x.beat === s);
    return html`<section class="desk" data-station="${s}" aria-labelledby="${o.id}-${s}"><h3 id="${o.id}-${s}">${icon(s)}${stationNames[s]}</h3>${own.length ? html`<ul>${own.map(x => row(ctx, x))}</ul>` : html`<p class="small">No story at this one yet.</p>`}</section>`;
  })}</div>
  ${rent(ctx, o)}
</article>`;
}

/** While the offices are a draft, everybody here has followed a link to one of the apps: that app comes before the offices. Its name is in the address, so client/workplace.ts writes it in, from the app's own row. */
const linked = (ctx: Ctx): Html => html`<div class="link-app" data-link-app role="group" aria-labelledby="link-app">
    <div><p class="link-app-name" id="link-app">Looking for an app you saw?</p><p>You can find it in the Companion Hub store.</p></div>
    <p class="actions">${button(links.store, 'Open the Companion Hub store')}${button(at(ctx, 'apps?scope=work'), 'Find it by name', { look: 'secondary' })}</p></div>
  <p class="draft-note" role="note">These offices are a work in progress. For now, only shared links lead here.</p>`;

export function workplacePage(ctx: Ctx): Page {
  const name = 'Explore the offices', title = `${name} · ${COMPANY}`;
  const description = 'Explore fictional workplaces in 3D. Choose a workstation to see how a team uses Companion Hub apps.';
  const shown = [...new Set(appStories.filter(s => !s.family).map(s => s.id))];
  const body = html`<section class="list-hero work-hero" aria-labelledby="work-title"><div class="wrap">${orbit()}${!OFFICES_PUBLIC && html`
  ${linked(ctx)}`}
  <p class="eyebrow">Fictional workplaces in 3D</p><h1 class="display" id="work-title">${name}</h1>
  <p class="lede">Choose an office, then a desk. Each story is one small job and the app from the Companion Hub store that does it.</p>${fictional('fictional-company')}
  <nav class="office-nav" aria-label="Offices"><ul>${offices.map(o => html`<li><a href="${officeAt(ctx, o)}" data-go="${o.id}" data-campaign><span class="office-thumb">${officePicture(ctx, o, '160px')}</span>${o.name}</a></li>`)}</ul></nav>
</div></section>
<section class="section work-band" id="rooms" aria-label="The offices"><div class="wrap">
  <div class="work-bar needs-js" data-work><div class="desk-tabs" role="group" aria-label="Workstations">${stations.map(s => html`<button type="button" data-station-button="${s}" aria-pressed="false">${icon(s)}${stationNames[s]}</button>`)}</div>
    <p><button type="button" class="text-button" data-share>Copy scene link</button><a class="text-button" href="${at(ctx, 'apps?scope=work')}" data-all data-campaign>All stories</a></p></div>
  <div class="workrooms" data-rooms>${offices.map((o, i) => room(ctx, o, i === 0))}</div>
  <p class="small">Fictional company. Real software. Scripted example. Some apps use external providers. Review the listing and your settings before you use real data.</p>
</div></section>
${coreBand(ctx, { title: 'One small computer runs the office', picture: 'charcoal' })}
${section({ id: 'apps', eyebrow: 'The apps', title: 'Tools a team can keep', cls: 'apps-band', aside: html`<p class="actions">${button(at(ctx, 'apps?scope=work'), 'Every work story', { look: 'link' })}</p>` }, html`<div class="shots shots-3 rail">${shotsOf(ctx, shown, 3)}</div>`)}
${softwareBand(ctx)}
${toolsBand(ctx)}
${startBand()}
${closing({ body: 'Start with one job your team rents a service for today.' })}`;
  return {
    path: 'workplace', title, description, place: 'offices', preview: OFFICES_PREVIEW, body, styles: ['site/styles/list.css'], scripts: ['site/client/workplace.ts'],
    ...(OFFICES_PUBLIC ? { ld: pageLd('workplace', title, description, OFFICES_PREVIEW.src, name) } : { noindex: 'nofollow' as const }), fine: ['fictional-company', 'internet-steps'],
  };
}
