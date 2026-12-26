// The county: the map, the city, every place by its region, and the year that they all have in common.
import { disclosure } from '../data/claims.ts';
import { HAS_YEAR, leadOf, placeOf, places, regions } from '../data/county.ts';
import { ANSWERS, MONTHS, calendarOf, calledOf, labelOf, shownLife, shownLives } from '../data/lives.ts';
import type { CountyEvent, Crossing, Month } from '../data/lives.ts';
import { PREVIEW } from '../data/pictures.ts';
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import { severalAnswers, threeAnswers } from '../components/answers.ts';
import { cityMap, countyMap, littleHouse } from '../components/county.ts';
import { icon } from '../components/icons.ts';
import { closing, pageLd, titleOf } from '../components/layout.ts';
import type { Page } from '../components/layout.ts';
import { coreBand } from '../components/products.ts';
import { button, fictional } from '../components/ui.ts';
import { html, raw } from '../html.ts';
import type { Html } from '../html.ts';

const linkTo = (ctx: Ctx, slug: string, anchor = ''): Html | null => { const place = placeOf(slug), lead = place && leadOf(place.id); return lead ? html`<a href="${at(ctx, lead.path)}${anchor}" data-campaign>${labelOf(slug)}</a>` : place ? html`${labelOf(slug)}` : null; };
const isAnswer = (slug: string): boolean => ANSWERS.some(([own]) => own === slug);
const joined = (parts: readonly (Html | null)[]): Html => html`${parts.map((p, i) => html`${i > 0 && (i === parts.length - 1 ? ' and ' : ', ')}${p}`)}`;
/** Who meets. The three homes of one family are one name here, and it leads to what is said of them; while only one of them is shown, to that one. */
function meeting(ctx: Ctx, c: Crossing): Html {
  const answers = c.who.filter(isAnswer), one = answers.find(slug => shownLife(slug)) ?? answers[0], who = c.who.filter(slug => !isAnswer(slug) || slug === one);
  return html`<li class="met-here"><p>${c.fact}</p><p class="who">${joined(who.map(slug => (slug === one && answers.length > 1 && severalAnswers() ? html`<a href="#three-answers">${calledOf(slug)}</a>` : linkTo(ctx, slug))))}</p></li>`;
}

/** Who has to do with whom, whatever the month. */
const ties = (ctx: Ctx, title: string): Html | false => { const { timeless } = calendarOf(); return timeless.length > 0 && html`<section class="section ties" id="ties" aria-labelledby="ties-title"><div class="wrap"><h2 class="title" id="ties-title">${title}</h2><ul class="happens loose">${timeless.map(c => meeting(ctx, c))}</ul>${threeAnswers(ctx)}</div></section>`; };

type Beat = Extract<CountyEvent, { kind: 'thread' }>;
const beat = (ctx: Ctx, month: Month, e: Beat): Html => html`<li data-of="${e.slug}"${e.turn && raw(` class="${e.turn}"`)}><p>${e.text}</p><p class="who">${linkTo(ctx, e.slug, `#m-${month.toLowerCase()}`)}${placeOf(e.slug) && html`, ${placeOf(e.slug)!.town}`}</p></li>`;
/** How much of a month stands open. What goes wrong and what makes people laugh comes first. */
const OPEN = 6;
export function yearPage(ctx: Ctx): Page {
  const path = 'county-year', name = 'A year in the county', title = titleOf(name), label = disclosure('fictional-family'), { months } = calendarOf(), order = shownLives.map(l => l.slug);
  const description = `What happens in which month in which house: the weather, the dates that count for everybody, and where households meet. ${label}`;
  const body = html`<section class="county-year" aria-labelledby="place-title"><div class="wrap">
  <header class="county-head"><div><h1 class="display" id="place-title">${name}</h1></div><div><p class="lede">There is one sky and one calendar. When the river is high, it is high for everybody who lives beside it.</p>${labels()}<p class="actions">${button(at(ctx, 'county'), 'The map of the county', { look: 'link' })}</p></div></header>
  <nav class="year-bar" aria-label="Months"><ul>${MONTHS.map(m => html`<li><a href="#m-${m.toLowerCase()}" aria-label="${m}">${m.slice(0, 3)}</a></li>`)}</ul></nav>
  ${html`<p class="follow needs-js"><label for="follow">Follow</label><select id="follow"><option value="">everybody</option>${[...shownLives].sort((a, b) => calledOf(a.slug).localeCompare(calledOf(b.slug), 'en')).map(l => html`<option value="${l.slug}">${calledOf(l.slug)}, ${placeOf(l.slug)?.town ?? ''}</option>`)}</select></p>`}
  <ol class="sky">${months.map((m, i) => {
    // Every month begins with other houses.
    const turn = (slug: string): number => (order.indexOf(slug) + i * OPEN) % order.length, all = m.events.flatMap(e => (e.kind === 'thread' ? [e] : [])).sort((a, b) => Number(!!b.turn) - Number(!!a.turn) || turn(a.slug) - turn(b.slug)), first = all.slice(0, Math.max(2, OPEN - m.crossings.length)), rest = all.slice(first.length);
    return html`<li id="m-${m.month.toLowerCase()}"><div class="sky-head"><h2>${m.month}</h2><p>${m.weather}</p>${m.dates.length > 0 && html`<ul class="dates">${m.dates.map(d => html`<li>${d}</li>`)}</ul>`}</div>
    <div><ul class="happens">${m.crossings.map(c => meeting(ctx, c))}${first.map(e => beat(ctx, m.month, e))}</ul>${rest.length > 0 && html`<details class="others"><summary>And in the other houses${icon('down')}</summary><ul class="happens">${rest.map(e => beat(ctx, m.month, e))}</ul></details>`}</div></li>`; })}</ol>
</div></section>
${ties(ctx, 'In any month')}
${coreBand(ctx, { title: 'One small computer in each of these houses', picture: 'chalk' })}
${closing({ body: 'The county is made up, with everybody in it. The software is real.' })}`;
  return { path, title, description, place: 'county', preview: { src: PREVIEW.src, alt: PREVIEW.alt }, body, styles: ['site/styles/county.css'], scripts: ['site/client/county.ts'], ld: pageLd(path, title, description, PREVIEW.src, name), fine: ['fictional-family', 'fictional-company'], footNote: FOOT };
}
/** Households and companies stand on one map and in one year. */
const labels = (): Html => html`<div class="labels">${fictional('fictional-family')}${places.some(q => leadOf(q.id)?.kind === 'company') && fictional('fictional-company')}</div>`;
const FOOT = html`<p>The county, its towns and everybody who lives there are made up. Nobody on this page is a customer.</p>`;

export function countyPage(ctx: Ctx): Page {
  const path = 'county', name = 'The county', title = titleOf(name), label = disclosure('fictional-family');
  const description = `A drawn map of one invented county: a river, a coast, a city with trams, and the households and companies that live there. ${label}`;
  const body = html`<section class="county-open" aria-labelledby="place-title"><div class="wrap county-head"><div><h1 class="display" id="place-title">${name}</h1></div>
  <div><p class="lede">One river, the Sedge, runs from the moor to the sea, and nearly everybody lives on it or can see where it is. They share a railway, a county paper and the weather.</p>${labels()}${HAS_YEAR && html`<p class="actions">${button(at(ctx, 'county-year'), 'A year in the county', { look: 'link' })}</p>`}</div></div>
  <div class="county-sheet">${countyMap(ctx)}</div></section>
<section class="section city" id="dunmere-city" aria-labelledby="city-title"><div class="wrap county-head"><h2 class="title" id="city-title">Dunmere</h2><p class="lede">${regions.find(r => r.id === 'dunmere')!.look}</p></div><div class="county-sheet">${cityMap(ctx)}</div></section>
<section class="section places" id="places" aria-labelledby="places-title"><div class="wrap"><h2 class="title" id="places-title">Everybody, down the river</h2>
  ${regions.map(r => html`<section class="region region-${r.id}" id="r-${r.id}" aria-labelledby="r-${r.id}-name"><header><h3 id="r-${r.id}-name">${r.name}</h3><p>${r.look}</p></header>
  <ul>${r.places.map((q) => { const lead = leadOf(q.id); return html`<li id="${q.id}">${littleHouse(ctx, q.id)}<div><p class="town">${q.town}</p><h4>${lead ? html`<a href="${at(ctx, lead.path)}" data-campaign>${lead.name}</a>` : 'Not told yet'}</h4>${lead && html`<p>${lead.line}</p>`}</div></li>`; })}</ul></section>`)}
</div></section>
${ties(ctx, 'Who has to do with whom')}
${coreBand(ctx, { title: 'One small computer in each of these houses', picture: 'chalk' })}
${closing({ body: 'The county is made up, with everybody in it. The software is real.' })}`;
  return { path, title, description, place: 'county', preview: { src: PREVIEW.src, alt: PREVIEW.alt }, body, styles: ['site/styles/county.css'], scripts: ['site/client/county.ts'], ld: pageLd(path, title, description, PREVIEW.src, name), fine: ['fictional-family', 'fictional-company'],
    footNote: FOOT };
}
