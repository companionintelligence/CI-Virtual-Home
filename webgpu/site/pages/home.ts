// A home's own page: what it is, who lives there, what they stopped renting, and the Core that runs it.
import { homeTitle } from '../../../scripts/portal-pages.mts';
import { html, raw } from '../html.ts';
import type { Html } from '../html.ts';
import { at, tour } from '../context.ts';
import type { Ctx } from '../context.ts';
import { questionsIn } from '../data/directory.ts';
import { homes } from '../data/homes.ts';
import type { Home } from '../data/homes.ts';
import { links } from '../data/links.ts';
import { highlights } from '../data/moments.ts';
import { besides, familyPairs } from '../data/pairs.ts';
import { picture, previewOf, render } from '../data/pictures.ts';
import { capital, inRoom, numberWord } from '../data/words.ts';
import { factList, facts, familyLedger, familyShots, floorPlan, invitation, momentCard, pager, pairLine } from '../components/cards.ts';
import { icon } from '../components/icons.ts';
import { closing, pageLd } from '../components/layout.ts';
import type { Page } from '../components/layout.ts';
import { agentsBand, coreBand, coreSpot, softwareBand, toolsBand } from '../components/products.ts';
import { firstOf, openedOf, roomMarks, toy, toySizes } from '../components/toy.ts';
import { button, disc, fictional, homeAlt, homePicture, orbit, plate, section } from '../components/ui.ts';
import { forward } from './forward.ts';

const SIZES = '(max-width: 1080px) 100vw, 60vw';

const people = (ctx: Ctx, h: Home): Html => section({
  id: 'family', eyebrow: 'Who lives here', title: h.family.label, cls: 'people-band', lede: h.family.tagline,
  aside: html`<p class="actions">${button(at(ctx, `family/${h.family.slug}`), 'Meet the family')}</p>`,
}, html`<div class="people-in"><div class="tale-street"><p class="story">${h.family.story}</p>${openedOf(h) && html`<div class="street-pic">${homePicture(ctx, h, { sizes: '(max-width: 1080px) 92vw, 40vw', alt: homeAlt(h) })}</div>`}</div>
  <ul class="people">${h.family.people.map(p => html`<li>${disc(p)}<div><h3><a class="cover" href="${at(ctx, `family/${h.family.slug}#${p.id}`)}" data-campaign>${p.name}</a></h3><p class="person-facts">${[p.archetype ? capital(p.role) : p.role, `Age ${p.age}`, p.room].filter(Boolean).join(', ')}</p>${p.work && html`<p>${capital(p.work.replace(/\.$/, ''))}.</p>`}</div></li>`)}</ul></div>`);

/** What a search result says of a home, in the 160 characters it has. */
function describe(h: Home): string {
  const rest = `. Meet the fictional ${h.family.surname} family in 3D and see the apps on their Companion Core.`, look = capital(h.short);
  return (look.length + rest.length > 160 ? look.replace(/ (?:on|in) .*$/, '') : look) + rest;
}

export function homePage(ctx: Ctx, h: Home): Page {
  const f = h.family, title = homeTitle(h), description = describe(h);
  const door = tour(ctx, { home: h.id, family: f.slug }), i = invitation(h);
  const preview = { src: previewOf(h.id)!, alt: homeAlt(h) };
  const wide = picture(h.id, 'wide')!, tall = render(h.id, 'tall'), o = openedOf(h);
  const inside = picture(h.id, 'inside');
  const moments = highlights(f, 4, { first: [h.feature?.beat] }), shots = familyShots(ctx, f, 3), pairs = familyPairs(f);
  const questions = questionsIn(h.id).filter(q => q.id !== i.app?.id).slice(0, 6);
  const plan = floorPlan(ctx, h, p => at(ctx, `family/${f.slug}#${p.id}`));
  const index = homes.indexOf(h), before = homes[(index + homes.length - 1) % homes.length], after = homes[(index + 1) % homes.length];

  const body = html`<section class="place" aria-labelledby="place-title"><div class="wrap first">
  <div class="first-head"><p class="eyebrow">${h.apartment ? 'Virtual apartment' : 'Virtual home'}</p>
    <h1 class="display" id="place-title">${h.name}</h1>${fictional()}</div>
  <p class="actions go">${button(door, 'Step inside', { icon: 'cube', label: `Step inside ${h.name}`, attributes: raw(' id="step-inside"') })}${button(at(ctx, `family/${f.slug}`), 'Meet the family', { look: 'secondary' })}</p>
  <div class="first-stage">${o ? toy(ctx, h, o, { sizes: toySizes(o), alt: `${h.name}, seen from above.`, name: f.address, lines: ['A made-up address.', coreSpot(h, false), facts(h).slice(1).join(', ')], marks: roomMarks(ctx, h, o), list: 'Rooms to look into', door: '#step-inside' })
    : html`${orbit()}<figure class="hero-frame"><div class="hero-view">${homePicture(ctx, h, { sizes: SIZES, eager: true, tall: true, alt: homeAlt(h) })}</div>
    <figcaption>${plate(f)}<span><b>${f.address}</b> A made-up address.</span></figcaption></figure>`}</div>
  <div class="first-rest"><p class="lede">${h.style ? `${capital(h.style.replace(/\.$/, ''))}.` : f.tagline}</p>${factList(h)}
    <p class="hero-more">${button(links.core, 'Buy Companion Core', { look: 'link' })}${button(links.download, 'Download Companion Hub', { look: 'link' })}</p></div>
</div></section>
<section class="ask" aria-labelledby="ask-title"><div class="wrap ask-in">${inside && html`<div class="ask-pic">${homePicture(ctx, h, { sizes: '(max-width: 900px) 92vw, 34vw', view: 'inside', alt: `Inside ${h.name}.` })}</div>`}
  <div><p class="eyebrow">Start here</p><h2 class="title" id="ask-title">${i.hook}</h2>${i.line && html`<p class="lede">${i.line}</p>`}${i.app && pairLine(ctx, i.app.id, i.app.name, i.app.service)}
  <p class="actions">${button(tour(ctx, { home: h.id, family: f.slug, beat: i.beat, app: h.feature ? undefined : i.app?.id }), 'Try it in the room', { icon: 'cube' })}</p></div></div></section>
${people(ctx, h)}
${pairs.length > 0 && section({ id: 'rent', eyebrow: 'Rented, then kept', title: 'What this family stopped renting', cls: 'rent', lede: 'Each service on the left, and the app that does the job on their Core now. The last column opens the moment in 3D.' }, familyLedger(ctx, h, 8))}
${plan && section({ id: 'plan', eyebrow: 'The rooms', title: 'Where everyone is', cls: 'plan-band', lede: 'Choose a person to read their part of the story, or a room to look into it.' }, plan)}
${moments.length > 0 && section({ id: 'moments', eyebrow: 'A day here', title: `${capital(numberWord(moments.length))} moments to walk into`, cls: 'moments-band', aside: html`<p class="actions">${button(at(ctx, `family/${f.slug}`), 'Read the whole day', { look: 'link' })}</p>` }, html`<ul class="moments">${moments.map(m => momentCard(ctx, h, m, { person: true, room: m.person?.room }))}</ul>`)}
${coreBand(ctx, { title: 'One small computer runs this house', home: h })}
${shots.length > 0 && section({ id: 'apps', eyebrow: 'The apps', title: 'Their apps, as they really look', cls: 'apps-band', aside: html`<p class="actions">${button(at(ctx, `family/${f.slug}#apps`), 'The apps they use', { look: 'link' })}${button(links.store, 'Browse the store', { look: 'link' })}</p>` }, html`<div class="shots shots-${shots.length} rail">${shots}</div>`)}
${questions.length > 0 && section({ id: 'more', eyebrow: 'More to try', title: `Small jobs ${inRoom(h.apartment ? 'apartment' : 'house')}`, cls: 'asks-band', aside: html`<p class="actions">${button(at(ctx, `apps?place=${h.id}`), 'All the stories set here', { look: 'link' })}</p>` }, html`<ul class="asks">${questions.map(q => html`<li><a class="cover" href="${tour(ctx, { home: h.id, family: f.slug, beat: q.beat, app: q.id })}" data-campaign>${q.hook}</a>${pairLine(ctx, q.id, q.name, besides(q.id, q.alternatives))}<span class="asks-room">${q.room}${icon('arrow')}</span></li>`)}</ul>`)}
${agentsBand(ctx, [f], { title: `${capital(numberWord(f.people.filter(p => p.agent).length))} agents, each with a limit` })}
${softwareBand(ctx)}
${toolsBand(ctx)}
${closing({ body: f.file.closing.body })}
${pager(ctx, [{ rel: 'prev', href: `homes/${before.id}`, title: before.name, note: before.family.label, home: before }, { rel: 'next', href: `homes/${after.id}`, title: after.name, note: after.family.label, home: after }], 'More homes')}`;
  return {
    path: `homes/${h.id}`, title, description, place: 'homes', preview, body, styles: ['site/styles/place.css', 'site/styles/toy.css'], scripts: ['site/client/lift.ts', ...(o ? ['site/client/toy.ts'] : [])],
    hero: o ? [{ picture: firstOf(o), sizes: toySizes(o) }] : tall ? [{ picture: tall, sizes: '100vw', media: '(max-width: 640px)' }, { picture: wide, sizes: SIZES, media: '(min-width: 641px)' }] : [{ picture: wide, sizes: SIZES }],
    ld: pageLd(`homes/${h.id}`, title, description, preview.src, h.name),
    first: forward({ home: h.id }, ['shot', 't', 'tod', 'play', 'beat']), fine: ['fictional-family'],
  };
}
