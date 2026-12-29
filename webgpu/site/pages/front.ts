import { invitation } from '../components/lantern.ts';
import { SITE_TITLE } from '../../../scripts/portal-pages.mts';
import { stories as uncloud } from '../../../assets/story/uncloud.ts';
import { html, raw } from '../html.ts';
import type { Html } from '../html.ts';
import { at, tour } from '../context.ts';
import type { Ctx } from '../context.ts';
import { appName, listings, media } from '../data/apps.ts';
import { claim } from '../data/claims.ts';
import { offices, questionsIn } from '../data/directory.ts';
import { HERO, homeByFamily, homes } from '../data/homes.ts';
import type { Home } from '../data/homes.ts';
import { SITE, links } from '../data/links.ts';
import { lifeAt } from '../data/lives.ts';
import { highlights, momentsOf } from '../data/moments.ts';
import type { Moment } from '../data/moments.ts';
import { above, apart } from '../data/opened.ts';
import type { Place } from '../data/opened.ts';
import { besides, categories, count, featured, kinds, pairs, proof, strip } from '../data/pairs.ts';
import type { Pair } from '../data/pairs.ts';
import { somebodies } from '../data/people.ts';
import { PREVIEW, picture, render } from '../data/pictures.ts';
import { OFFICES_PUBLIC } from '../data/status.ts';
import { capital, numberWord } from '../data/words.ts';
import { either } from '../text.ts';
import { facts, homeCard, ledger, pairLine, shotsOf, swapRow } from '../components/cards.ts';
import { icon } from '../components/icons.ts';
import { closing } from '../components/layout.ts';
import type { Page } from '../components/layout.ts';
import { officeAt, officePicture } from '../components/office.ts';
import { agentsBand, coreBand, coreSpot, hubBand, memoryBand, startBand, toolsBand } from '../components/products.ts';
import { coreMark, firstOf, firstSizes, lookOn, opened as openedHome, toy } from '../components/toy.ts';
import type { Mark } from '../components/toy.ts';
import { appLink, button, disc, fictional, homeAlt, homePicture, house, img, orbit, plate, section } from '../components/ui.ts';

/** The first screen's home, opened and closed right there; null while its pictures are not made. */
const opened = apart(HERO.id);
const HERO_SIZES = opened ? firstSizes(100, 66, 118) : '(max-width: 900px) 100vw, 56vw';
const HOMES = capital(numberWord(homes.length));
/** The moments beside it. Where one of them cannot be shown, another takes its place. */
const TOLD = ['office-deal', 'up-push', 'office-pack'];

function hero(ctx: Ctx): Html {
  const f = HERO.family, door = tour(ctx, { home: HERO.id, family: f.slug });
  const seen = (m: Moment): (Place | undefined)[] => [opened?.rooms.dollhouse?.[m.place ?? ''], opened?.rooms.floors?.[m.place ?? '']];
  // Everybody has one mark: nobody is in two rooms at once.
  const moments = highlights(f, 3, { first: TOLD, among: m => !opened || seen(m).every(Boolean) }).filter((m, _, all) => all.find(o => o.person === m.person)!.place === m.place);
  const roomOf = (m: Moment): string => (HERO.places.find(r => r.id === m.place)?.label ?? '').replaceAll("'", '’');
  const marks = [...moments.filter((m, i) => moments.findIndex(o => o.person === m.person) === i).map((m): Mark => ({ where: seen(m), who: m.person!.id, cls: 'mark-who',
    body: html`<a href="${lookOn(ctx, HERO, m)}" tabindex="-1" data-campaign>${disc(m.person!)}<span>${m.person!.name}</span></a>` })), ...(opened ? [coreMark(HERO, opened)] : [])];
  const alt = `${HERO.name}, a white modern home beside a canal, seen from above.`;
  return html`<section class="hero" aria-labelledby="hero-title"><div class="wrap first">
  <div class="first-head"><p class="eyebrow">${claim('signoff')}</p>
    <h1 class="display" id="hero-title">${claim('rent-line')}</h1>
    ${fictional()}</div>
  <p class="actions go">${button(door, 'Step inside', { icon: 'cube', label: `Step inside ${HERO.name}`, attributes: raw(' id="step-inside"') })}${button(links.core, 'Buy Companion Core', { look: 'secondary' })}</p>
  <div class="first-stage">${!opened && orbit()}
    ${opened ? toy(ctx, HERO, opened, { sizes: HERO_SIZES, alt, seen: .625, marks, door: '#step-inside', lines: [f.label, coreSpot(HERO, false), `${facts(HERO)[0]}, ${facts(HERO)[2]}`] })
    : html`<figure class="hero-frame"><div class="hero-view">${homePicture(ctx, HERO, { sizes: HERO_SIZES, eager: true, tall: true, alt })}</div>
      <figcaption>${plate(f)}<span><b>${HERO.name}</b> ${f.label}</span></figcaption></figure>`}
    <ul class="hero-moments" aria-label="Moments in this home">${moments.map(m => html`<li style="--who:var(--${m.person!.colour})"><a href="${lookOn(ctx, HERO, m)}" data-campaign data-points="${m.person!.id}">${disc(m.person!)}<span><span class="hero-who"><b>${m.person!.name}</b>${roomOf(m) && html`<span class="vh">, </span><span>${roomOf(m)}</span>`}</span><span class="vh">. </span><strong>${m.title}</strong><small>${m.apps[0].label}, alternative to ${either(m.against)}</small></span></a></li>`)}</ul>
  </div>
  <div class="first-rest"><p class="lede">${count} See how people run open software on a Companion Core and decide what their personal AI can read.</p>
    <p class="hero-more">${button(links.alternatives, 'Compare open apps', { look: 'link' })}${button(ctx.root + 'tour?harbour=village', 'Explore Lantern Quay', { look: 'link' })}${button('#homes', 'See all the homes', { look: 'link', campaign: false })}</p></div>
</div></section>`;
}

interface Answer { service: string; app: { id: string; name: string }; home: Home; moment: Moment; before?: string; after?: string; /** Every home where that app does that job. */ all: readonly Home[] }
/** The service the front page's own proof is about, and then the ten that most families did without, each in another home where one can be. */
function answers(): Answer[] {
  const used = new Set<string>([proof.slug]), momentIn = (h: Home, beat?: string): Moment => momentsOf(h.family).find(m => m.id === beat)!;
  const homesWith = (service: string, app: string): { pair: Pair | undefined; all: readonly Home[] } => { const pair = pairs.byService.get(service)?.find(p => p.app.id === app); return { pair, all: homes.filter(h => pair?.families.includes(h.family.slug)) }; };
  const own = homeByFamily.get(proof.slug)!;
  return [{ service: proof.service.name, app: { id: proof.app.id, name: appName(proof.app.id) }, home: own, moment: momentIn(own, proof.beat), before: proof.before, after: proof.after, all: homesWith(proof.service.id, proof.app.id).all },
    ...strip.filter(chip => chip.service.id !== proof.service.id).map((chip): Answer => {
      const { pair, all } = homesWith(chip.service.id, chip.app.id), home = all.find(h => !used.has(h.family.slug)) ?? all[0], moment = momentIn(home, pair!.beats[home.family.slug]);
      used.add(home.family.slug);
      return { service: chip.service.name, app: { id: chip.app.id, name: appName(chip.app.id) }, home, moment, before: moment.detail?.before, after: moment.detail?.after, all };
    })];
}
/** Who does that job now, and where: in the home without its roof where there is such a picture. */
function answer(ctx: Ctx, a: Answer, i: number): Html {
  const { home: h, moment: m } = a, who = m.person, o = above(h.id), place = m.place && o?.rooms.dollhouse?.[m.place], sizes = '(max-width: 640px) 92vw, (max-width: 1080px) 60vw, 30vw';
  return html`<article class="proof" id="answer-${i + 1}" aria-labelledby="answer-${i + 1}-title"${i > 0 && raw(' hidden')}>
    <div class="proof-pic">${o ? openedHome(ctx, o, { sizes, alt: `${h.name} without its roof, seen from above.`, marks: place && who ? [{ where: [place], cls: 'mark-who', body: html`<span>${disc(who)}<span>${who.name}</span></span>` }] : [] }) : homePicture(ctx, h, { sizes, alt: homeAlt(h) })}</div>
    <p class="moment-top">${who && disc(who)}<span>${who && html`<b>${who.name}</b>, `}${h.family.label}</span></p>
    <h3 id="answer-${i + 1}-title">${m.title}</h3>
    ${a.before && a.after ? html`<dl class="was-now"><div><dt>Rented before</dt><dd>${a.before}</dd></div><div><dt>On the Core now</dt><dd>${a.after}</dd></div></dl>` : html`<p class="proof-body">${m.body}</p>`}
    ${pairLine(ctx, a.app.id, a.app.name, a.service)}
    <p class="actions">${button(lookOn(ctx, h, m), 'See it in the home', { icon: 'cube', small: true, label: `See it in the home, ${m.title}` })}${button(links.alternatives, 'Compare alternatives', { look: 'link' })}</p>
    ${a.all.length > 1 && html`<p class="proof-more"><a href="#homes" data-find="${a.app.name}">${capital(numberWord(a.all.length))} homes run ${a.app.name}</a></p>`}</article>`;
}
function rented(ctx: Ctx): Html {
  const all = answers();
  return section({
    id: 'rent', eyebrow: 'Rented, then kept', title: 'What do you rent today?', cls: 'rent',
    lede: 'Choose a service you use. Beside it is the app a family here runs on their own Companion Core.',
  }, html`<div class="rent-in" data-rent><div role="radiogroup" aria-labelledby="rent-title">${ledger(all.map((a, i) => swapRow(ctx, a.service, a.app,
    html`<a href="${lookOn(ctx, a.home, a.moment)}" data-campaign>${house(ctx, a.home)}<span class="swap-home">${a.home.name}</span></a>`, String(i + 1))))}</div>
  <div class="answers">${all.map((a, i) => answer(ctx, a, i))}<p class="vh" role="status" data-said></p></div></div>`);
}

/** Three of the people whose lives the site tells, in three kinds of work and as many houses as there are. */
function like(ctx: Ctx): Html | false {
  const told = somebodies.filter(s => s.says && !s.company), three: typeof told = [];
  for (const other of [(s: (typeof told)[number]) => three.every(t => t.house !== s.house && t.does[0] !== s.does[0]), (s: (typeof told)[number]) => three.every(t => t.does[0] !== s.does[0]), () => true])
    for (const s of told) if (three.length < 3 && !three.includes(s) && other(s)) three.push(s);
  return three.length === 3 && section({
    id: 'people', eyebrow: 'The people', title: 'Find somebody like you', cls: 'like',
    lede: 'By what they do all day, when they work, whom they live with and what they rent.',
    aside: html`<p class="actions">${button(at(ctx, 'people'), 'See all the people')}${button(at(ctx, 'county'), 'See where they all live', { look: 'link' })}</p>`,
  }, html`<ul class="like-three">${three.map(s => html`<li style="--disc:var(--${s.colour})"><q>${s.says}</q><div><span class="disc" aria-hidden="true">${s.initial}</span><p><b><a class="cover" href="${at(ctx, s.path)}" data-campaign>${s.name}</a></b> ${s.age}<span>${s.job}</span><span>${s.house}${s.town && `, ${s.town}`}</span></p></div></li>`)}</ul>`);
}

function films(ctx: Ctx): Html {
  const shown = homes.filter((h): h is Home & { feature: NonNullable<Home['feature']> } => !!h.feature);
  return section({
    id: 'films', eyebrow: `${capital(numberWord(shown.length))} short films`, title: 'Watch one job come home', cls: 'films-band',
    // A film was made with the people of the old story. Where its home shows its life now, somebody else lives there.
    lede: `Each film shows one task in one home and names the app that does it. ${shown.some(h => lifeAt(h.id)) ? 'The people in them are an earlier cast.' : 'Then try the task yourself in the room.'}`,
  }, html`<ul class="films rail">${shown.map((h) => {
    const s = uncloud[h.id as keyof typeof uncloud], inside = picture(h.id, 'inside') ?? picture(h.id, 'wide')!;
    return html`<li class="film" data-film>
    <a class="film-play" href="${at(ctx, h.feature.film)}" aria-label="Play the film. ${h.feature.hook}">${img(ctx, inside, { sizes: '(max-width: 900px) 72vw, 20vw' })}<span class="film-mark">${icon('play')}</span></a>
    <div class="film-text"><p class="home-family">${lifeAt(h.id) ? html`${h.name}, with an earlier cast` : html`${s.person} at ${h.name}`}</p><h3>${h.feature.hook}</h3>${pairLine(ctx, h.feature.appId, s.app, s.alternative)}${!lifeAt(h.id) && html`<p class="film-line">${h.feature.description}</p>`}
      <p class="moment-go"><a href="${tour(ctx, { home: h.id, family: h.family.slug, beat: h.feature.beat })}" data-campaign aria-label="Try it in 3D at ${h.name}">${icon('cube')}Try it in 3D</a></p></div></li>`;
  })}</ul>`);
}

function gallery(ctx: Ctx): Html {
  const has = new Set(Object.values(kinds));
  return section({
    id: 'homes', eyebrow: 'The homes', title: `${HOMES} homes to explore`, cls: 'homes-band',
    lede: 'Every home has a family, a floor plan and a week of small jobs. Look for a service you use, or for work like yours.',
  }, html`<form class="find needs-js" role="search" data-gallery>
    <label class="find-text">${icon('search')}<span class="vh">Search the homes</span><input type="search" name="find" placeholder="Try Google Photos or Sally" autocomplete="off"></label>
    <fieldset class="find-kinds"><legend class="vh">Kind of home</legend>${([['', 'All'], ['home', 'Houses'], ['apartment', 'Apartments']] as const).filter(([k]) => !k || has.has(k)).map(([k, label]) =>
      html`<label class="pick"><input type="radio" name="kind" value="${k}"${!k && raw(' checked')}><span>${label}</span></label>`)}</fieldset>
    <label class="find-topic"><span class="vh">What the family does</span><select name="topic"><option value="">Every kind of day</option>${categories.map(c => html`<option value="${c.id}">${c.label}</option>`)}</select></label>
    <p class="find-count" role="status"></p>
  </form>
  <ul class="gallery" id="gallery" data-fold="12">${homes.map(h => homeCard(ctx, h))}</ul>
  <p class="find-none" hidden>No home matches. <button type="button" class="text-button" data-clear>Show every home</button></p>
  <p class="actions centre needs-js"><button class="btn btn-secondary" type="button" data-more aria-controls="gallery">Show every home</button></p>`);
}

const REAL = ['immich', 'home-assistant', 'wanderer', 'libreoffice', 'comfyui', 'forgejo'];
/** Apps with a real logo that the most families use. */
function wall(): string[] {
  const uses = new Map<string, number>();
  for (const p of pairs.shown) uses.set(p.app.id, (uses.get(p.app.id) ?? 0) + p.families.length);
  return [...uses].filter(([id]) => media.apps[id]?.logo && listings.has(id) && !REAL.includes(id)).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 24).map(([id]) => id);
}
const store = (ctx: Ctx): Html => section({
  id: 'apps', eyebrow: 'The apps', title: 'Real software, as it really looks', cls: 'apps-band',
  lede: claim('hub-count'), aside: html`<p class="actions">${button(links.store, 'Browse the store')}${button(at(ctx, 'apps'), 'Find an app story', { look: 'link' })}</p>`,
}, html`<div class="shots rail">${shotsOf(ctx, REAL, 6)}</div>
  <ul class="wall">${wall().map(id => html`<li>${appLink(ctx, id)}</li>`)}</ul>`);

const work = (ctx: Ctx): Html => section({
  id: 'offices', eyebrow: 'At work', title: `${capital(numberWord(offices.length))} offices, the same Core`, cls: 'offices-band',
  lede: 'Small teams rent software too. Pick a desk and see how a team uses apps from the same store.', aside: fictional('fictional-company'),
}, html`<ul class="offices rail">${offices.map((o) => {
  const [q] = questionsIn(o.id);
  return html`<li class="office"><div class="home-pic">${officePicture(ctx, o, '(max-width: 640px) 80vw, 24vw')}</div><h3><a class="cover" href="${officeAt(ctx, o)}" data-campaign>${o.name}</a></h3><p>${q.hook}</p>${pairLine(ctx, q.id, q.name, besides(q.id, q.alternatives))}</li>`;
})}</ul>`);

export function frontPage(ctx: Ctx): Page {
  const title = SITE_TITLE, description = `${count} Walk through a home in 3D, compare open alternatives and choose what a personal AI can read.`;
  const own = opened ? firstOf(opened) : picture(HERO.id, 'wide')!, tall = opened ? null : render(HERO.id, 'tall');
  return {
    path: '', title, description, place: 'homes', preview: PREVIEW,
    styles: ['site/styles/front.css', 'site/styles/toy.css'], scripts: ['site/client/front.ts', 'site/client/lift.ts', ...(opened ? ['site/client/toy.ts'] : [])],
    hero: tall ? [{ picture: tall, sizes: '100vw', media: '(max-width: 640px)' }, { picture: own, sizes: HERO_SIZES, media: '(min-width: 641px)' }] : [{ picture: own, sizes: HERO_SIZES }],
    ld: [{
      '@type': 'CollectionPage', '@id': `${SITE}#collection`, url: SITE, name: title, description, isPartOf: { '@id': `${SITE}#website` },
      mainEntity: { '@type': 'ItemList', numberOfItems: homes.length, itemListElement: homes.map((h, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}homes/${h.id}`, name: h.name })) },
    }],
    // An address that names a home or an office goes to the player, as it always has.
    first: `(function(q){if(q.get('home')||q.get('office'))location.replace('tour'+location.search)})(new URLSearchParams(location.search))`,
    body: html`${hero(ctx)}${invitation(ctx)}${like(ctx)}${rented(ctx)}${films(ctx)}${gallery(ctx)}${coreBand(ctx, { title: 'One small computer runs the house', shown: HERO })}${hubBand(ctx)}${store(ctx)}${memoryBand(ctx)}${agentsBand(ctx, featured.slice(0, 3).map(s => homeByFamily.get(s)!.family), { double: true, names: true })}${toolsBand(ctx)}${OFFICES_PUBLIC && work(ctx)}${startBand()}${closing({ body: claim('who-for') })}
<dialog class="player" data-player aria-label="Film"><button type="button" class="player-close" data-close aria-label="Close">${icon('close')}</button><video controls playsinline preload="none" width="540" height="960"></video><p class="player-fail" hidden>Video unavailable. You can still step inside the home.</p><p class="actions"></p></dialog>`,
    fine: ['fictional-family', ...(OFFICES_PUBLIC ? ['fictional-company'] : []), 'synthetic-voice'],
  };
}
