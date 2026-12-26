// The page for an address that is not there: an empty lot, every home that does stand, and the way to the offices.
import { html } from '../html.ts';
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import { offices } from '../data/directory.ts';
import { homes } from '../data/homes.ts';
import { houseOf } from '../data/houses.ts';
import { COMPANY, links } from '../data/links.ts';
import { PREVIEW } from '../data/pictures.ts';
import { OFFICES_PUBLIC } from '../data/status.ts';
import { capital, numberWord } from '../data/words.ts';
import type { Page } from '../components/layout.ts';
import { softwareBand } from '../components/products.ts';
import { button, house, orbit, section } from '../components/ui.ts';

export function missingPage(ctx: Ctx): Page {
  const title = `Page not found · ${COMPANY}`, description = `That page does not exist. The ${numberWord(homes.length)} homes${OFFICES_PUBLIC ? ` and ${numberWord(offices.length)} offices` : ''} do, each built live in your browser.`, lot = houseOf('empty-lot');
  return {
    path: '404', title, description, place: '', preview: PREVIEW, noindex: 'follow',
    styles: ['site/styles/place.css', 'site/styles/toy.css'], scripts: ['site/client/lift.ts'],
    body: html`<section class="place missing" aria-labelledby="place-title"><div class="wrap first"><div class="first-head"><p class="eyebrow">Page not found</p>
  <h1 class="display" id="place-title">Nobody lives here</h1></div>
  <p class="actions go">${button(at(ctx, '#homes'), 'See the homes')}${OFFICES_PUBLIC && button(at(ctx, 'workplace'), 'See the offices', { look: 'secondary' })}${button(at(ctx, 'apps'), 'Find an app story', { look: 'secondary' })}</p>
  <div class="first-stage">${orbit()}${lot && html`<img class="lot" src="${at(ctx, lot.src)}" alt="A drawing of an empty lot with a tree, a pond and the start of a path." width="${lot.width}" height="${lot.height}">`}</div>
  <div class="first-rest"><p class="lede">${description}</p>
  <p class="hero-more">${button(links.core, 'Buy Companion Core', { look: 'link' })}${button(links.download, 'Download Companion Hub', { look: 'link' })}</p></div></div></section>
${section({ id: 'doors', title: `${capital(numberWord(homes.length))} doors that open`, cls: 'street-band' }, html`<ul class="street">${homes.map(h => html`<li><a href="${at(ctx, `homes/${h.id}`)}" data-campaign>${house(ctx, h)}<b>${h.name}</b><span>${h.family.label}</span></a></li>`)}</ul>`)}
${softwareBand(ctx)}`,
    fine: ['fictional-family', ...(OFFICES_PUBLIC ? ['fictional-company'] : []), 'internet-steps'],
  };
}
