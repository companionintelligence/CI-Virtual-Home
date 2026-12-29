// Every app story in one searchable list.
import { compareLabel, hubAlternatives } from '../../../assets/story/uncloud.ts';
import { html, raw } from '../html.ts';
import type { Html } from '../html.ts';
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import { checkedOn, costNote, priceLine } from '../data/apps.ts';
import { claim } from '../data/claims.ts';
import { appStories, offices, sceneStories } from '../data/directory.ts';
import type { AppStory } from '../data/directory.ts';
import { homes } from '../data/homes.ts';
import { houseOf } from '../data/houses.ts';
import { COMPANY, links } from '../data/links.ts';
import { strip } from '../data/pairs.ts';
import { PREVIEW } from '../data/pictures.ts';
import { OFFICES_PUBLIC } from '../data/status.ts';
import { shotsOf } from '../components/cards.ts';
import { icon } from '../components/icons.ts';
import { closing, pageLd } from '../components/layout.ts';
import type { Page } from '../components/layout.ts';
import { appsAround, coreBand, hubBand, memoryBand, toolsBand } from '../components/products.ts';
import { storyCard, storyDialog } from '../components/stories.ts';
import { button, section } from '../components/ui.ts';

const FIRST = ['immich', 'home-assistant', 'penpot', 'jitsi', 'vaultwarden', 'paperless', 'navidrome', 'forgejo', 'nextcloud'];
const place = (s: AppStory): number => (FIRST.includes(s.id) ? FIRST.indexOf(s.id) : FIRST.length);
/** An app that is in a scene of a life is told by that scene, and any other by the question written for it. */
export const ordered: readonly AppStory[] = appStories.map(s => sceneStories.get(s.id) ?? s).sort((a, b) => place(a) - place(b));

/** The little house of the home each story is set in. One rule for a home, and no picture until one of its stories is on the page. */
const houses = (ctx: Ctx): Html => html`<style>${raw(homes.flatMap(h => { const own = houseOf(h.id); return own ? [`[data-place=${h.id}]>.story-place::before{background-image:url(${at(ctx, own.src)})}`] : []; }).join(''))}</style>`;

export function appsPage(ctx: Ctx): Page {
  const name = 'Find an app story', title = `${name} · ${COMPANY}`;
  const description = 'Compare Hub apps with familiar cloud services. Try an example in a 3D room and check costs and privacy before you install.';
  const body = html`<section class="list-hero apps-hero" aria-labelledby="apps-title"><div class="wrap">${appsAround(ctx)}
  <p class="eyebrow">Companion Hub store</p><h1 class="display" id="apps-title">${name}</h1>
  <p class="lede">Which subscription would you like to drop? <span class="needs-js">Search for a service you use.</span><noscript>All stories are listed below. Use your browser’s Find on Page to look up a service.</noscript> Try the task in a home${OFFICES_PUBLIC && ' or office'}, then check the app’s price and privacy label.</p>
  <form class="find find-apps needs-js" role="search" data-stories>
    <label class="find-text">${icon('search')}<span class="vh">Search by app, task or service</span><input type="search" name="q" placeholder="Try Google Photos or Slack" autocomplete="off"></label>
    <label class="find-topic"><span class="vh">Choose a home${OFFICES_PUBLIC && ' or office'}</span><select name="place"><option value="">All places</option><optgroup label="Homes">${homes.map(h => html`<option value="${h.id}">${h.name}</option>`)}</optgroup>${OFFICES_PUBLIC && html`<optgroup label="Offices">${offices.map(o => html`<option value="${o.id}">${o.name}</option>`)}</optgroup>`}</select></label>
    <label class="find-topic"><span class="vh">Filter stories</span><select name="scope"><option value="">All stories</option><option value="alternatives">Cloud alternatives</option>${sceneStories.size > 0 && html`<option value="scenes">From somebody’s year</option>`}<option value="films">Video stories</option><option value="homes">At home</option><option value="work">At work</option></select></label>
  </form>
  <p class="quick needs-js"><span>Rented today:</span>${strip.map(s => html`<a href="${at(ctx, `apps?${new URLSearchParams({ q: s.service.name })}`)}" data-quick="${s.service.name}" data-campaign>${s.service.name}</a>`)}</p>
</div></section>
<section class="section stories-band" id="stories" aria-labelledby="stories-title"><div class="wrap">
  <header class="list-head"><h2 class="vh" id="stories-title">The stories</h2><p class="find-count" role="status">${String(appStories.length)} stories</p><button type="button" class="text-button" data-clear hidden>Clear filters</button>${sceneStories.size > 0 && button(at(ctx, 'user-stories'), 'What each of them was after', { look: 'link' })}${button(hubAlternatives, `${compareLabel} on Companion Hub`, { look: 'link' })}</header>
 ${houses(ctx)}<ul class="stories" id="story-list" data-fold="24">${ordered.map(s => storyCard(ctx, s))}</ul>
  <p class="find-none" hidden>No matches. Try a shorter name or clear the filters.</p>
  <p class="actions centre needs-js"><button class="btn btn-secondary" type="button" data-more aria-controls="story-list">Show more stories</button></p>
  <p class="small">${priceLine} refers to the listing price on ${checkedOn}. ${costNote}</p>
</div></section>
${section({ id: 'real', eyebrow: 'Real software', title: 'What the apps look like', cls: 'apps-band', lede: claim('hub-count'), aside: html`<p class="actions">${button(links.store, 'Browse the store')}</p>` }, html`<div class="shots rail">${shotsOf(ctx, ['ci-planning', 'grist', 'hortusfox', 'drawio', 'inkscape', 'pairdrop'], 6)}</div>`)}
${hubBand(ctx)}
${coreBand(ctx, { title: 'One small computer runs them all', picture: 'charcoal', honest: 'claim' })}
${memoryBand(ctx)}
${toolsBand(ctx)}
${closing({ body: 'Keep the apps you like. Run them on a computer you own.' })}
${storyDialog()}`;
  return {
    path: 'apps', title, description, place: 'apps', preview: PREVIEW, body, styles: ['site/styles/list.css'], scripts: ['site/client/apps.ts'], ld: pageLd('apps', title, description, PREVIEW.src, name),
    fine: ['fictional-family', 'fictional-company', 'internet-steps'],
    footNote: html`<p>An app’s features can differ from those of the services named beside it.</p>
      <p>Prices and privacy labels come from the <a href="${links.store}">Companion Hub store</a>, checked ${checkedOn}. Some apps use external providers. Review the listing and your settings before you use real data.</p>
      <p><a href="${at(ctx, 'app-links.tsv')}" download>Download all story and store links (TSV)</a></p>`,
  };
}
