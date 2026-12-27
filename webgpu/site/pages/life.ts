// The page of a household or a company, from its life (content/lives): who they are, a day in their house, their year, their rooms.
// It tells one thing at a time, each in a form of its own. What is read once stands open; what is looked up waits behind a door (<details class="door">).
import { disclosure } from '../data/claims.ts';
import { appMedia, appName, checkedOn, costNote, listings, makerNote, privacyLabel } from '../data/apps.ts';
import { homes, homeById } from '../data/homes.ts';
import { HAS_YEAR } from '../data/county.ts';
import { links } from '../data/links.ts';
import { addressOf, agentOf, appOf, calledOf, cast, crossingsOf, fits, labelOf, pathOf, paragraphs, personIn, printOf, printText, roomNameIn, scenesByMonth, shownLife, shownLives, thingIn } from '../data/lives.ts';
import type { Life, LifePerson, Scene, Thing } from '../data/lives.ts';
import { OFFICES_PREVIEW, PREVIEW, familyPreview, isCurrent, previewOf } from '../data/pictures.ts';
import { openedOf } from '../components/toy.ts';
import { clip, goodWhen, inRoom, list } from '../data/words.ts';
import { at, tour } from '../context.ts';
import type { Ctx } from '../context.ts';
import { html, raw } from '../html.ts';
import type { Html, Part } from '../html.ts';
import { threeAnswers } from '../components/answers.ts';
import { dayIn, face } from '../components/day.ts';
import { icon } from '../components/icons.ts';
import { sceneOf } from '../data/acts.ts';
import { closing, pageLd, titleOf } from '../components/layout.ts';
import type { Page } from '../components/layout.ts';
import { coreBand, firstRun } from '../components/products.ts';
import { firstOf, toy, toySizes } from '../components/toy.ts';
import { appLink, button, fictional, house, shot } from '../components/ui.ts';
import { forward } from './forward.ts';

const door = (title: Part, body: Part, o: { open?: boolean; note?: Part; cls?: string } = {}): Html => html`<details class="door ${o.cls ?? ''}"${o.open && raw(' open')}><summary><span>${title}${o.note && html` <small>${o.note}</small>`}</span>${icon('down')}</summary><div class="door-in">${body}</div></details>`;
/** Open beside everything else on a wide screen, a door on a phone, where a page of three lives is long (styles/life.css, .fold). */
const fold = (title: Part, body: Part): Html => html`<details class="door fold"><summary><h3>${title}</h3>${icon('down')}</summary><div class="door-in">${body}</div></details>`;
const lines = (items: readonly string[], cls = 'lines'): Html => html`<ul class="${cls}">${items.map(t => html`<li>${t}</li>`)}</ul>`;
const walkTo = (ctx: Ctx, life: Life, o: { beat?: string; member?: string; scene?: string } = {}): string => (life.kind === 'company' ? tour(ctx, { office: life.place, ...o }) : tour(ctx, { home: life.place, family: life.slug, ...o }));

/** Two voices, written down like a play. */
function talk(life: Life, p: LifePerson): Html | null {
  const c = p.companion;
  if (!c) return null;
  return html`<section class="talk" aria-labelledby="${p.id}-talk"><h3 id="${p.id}-talk">${c.name} works for ${p.name}</h3>
    <p>${c.character}</p>
    <dl class="play">${c.dialogue.map((l) => { const cut = l.indexOf(': '), who = l.slice(0, cut); return html`<div${who === c.name && raw(' class="theirs"')}><dt>${who}</dt><dd>${l.slice(cut + 2)}</dd></div>`; })}</dl>
    <p class="play-note"><span class="tag">Scripted</span> ${c.name} is ${c.runtime === 'OpenClaw' ? 'an' : 'a'} ${c.runtime} agent on the Core.${life.scenes.some(s => s.agent === p.id && printOf(life, s).includes('hermes')) && ` ${printText.hermes}`}${life.scenes.some(s => s.agent === p.id && printOf(life, s).includes('openclaw')) && ` ${printText.openclaw}`}</p>
    <div class="may"><p><b>What it does</b> ${c.does}</p><p><b>What it never does</b> ${c.never}</p></div></section>`;
}

function person(ctx: Ctx, life: Life, p: LifePerson): Html {
  const [first, ...more] = p.says, j = p.job, scene = sceneOf(life.place, p.id);
  return html`<article class="somebody" id="${p.id}" aria-labelledby="${p.id}-name" style="--disc:var(--${/--disc:var\(--([\w-]+)\)/.exec(face(life, p.id).text)![1]})"><div class="wrap somebody-in">
  <div class="somebody-side"><div class="somebody-stay"><header class="somebody-head"><h2 id="${p.id}-name">${p.name} <span>${p.age}</span></h2><p class="somebody-role">${p.role}</p></header>
  <blockquote class="somebody-says"><p>${first}</p></blockquote>
  ${fold(html`You would know ${p.name} by this`, html`<p>${p.look.build} ${p.look.hair}</p><p>${p.look.clothes}</p><p>${p.look.carries} ${p.look.moves}</p>`)}</div></div>
  <div class="somebody-tale">${fold(html`How ${p.name} came to be here`, html`<p>${p.past}</p>`)}
    ${p.before && fold('Rented before, and how that ended', html`<p class="rented">${p.before}</p>`)}
    ${talk(life, p)}
    ${scene && html`<div class="may acted"><p><b>${scene.title}</b> ${scene.outcome}</p><p>${button(walkTo(ctx, life, { scene: scene.id }), 'Watch the scene', { icon: 'cube', label: `Watch the scene: ${scene.title}`, look: 'secondary', small: true })}</p></div>`}
    <div class="doors">
      ${j && door(html`The working week`, html`<p class="job-title">${j.title}</p><p>${j.week}</p><dl class="facts-list"><div><dt>Where</dt><dd>${j.at}</dd></div><div><dt>Since</dt><dd>${j.since}</dd></div><div><dt>With</dt><dd>${j.people}</dd></div><div><dt>In the bag</dt><dd>${list(j.tools)}</dd></div><div><dt>Hard</dt><dd>${j.hard}</dd></div><div><dt>Proud of</dt><dd>${j.proud}</dd></div></dl>`, { note: j.title })}
      ${door('Habits, loves and things to avoid', html`<div class="three"><div><h4>Habits</h4>${lines(p.habits)}</div><div><h4>Loves</h4>${lines(p.loves)}</div><div><h4>Avoids</h4>${lines(p.avoids)}</div></div>${more.length > 0 && html`<div class="sayings"><h4>Also says</h4>${more.map(s => html`<q>${s}</q>`)}</div>`}`)}
      ${(p.with.length > 0 || p.worry || p.wish) && door('What the others do not see', html`<dl class="facts-list">${p.with.map(w => html`<div><dt><a href="#${w.id}">${personIn(life, w.id)!.name}</a></dt><dd>${w.how}</dd></div>`)}${p.worry && html`<div><dt>A worry</dt><dd>${p.worry}</dd></div>`}${p.wish && html`<div><dt>A wish</dt><dd>${p.wish}</dd></div>`}</dl>`)}
    </div>
  </div>
</div></article>`;
}

/** The scene that is told before anything else: one without an app, somewhere in the house, if there is one. */
const firstScene = (life: Life): Scene => life.scenes.find(s => !s.app && !s.xr && s.room !== 'away') ?? life.scenes[0];
/** In the year one more stands open: one with an app that somebody approves. */
const openOnes = (life: Life): Set<string> => new Set(life.scenes.filter(s => s.app && s.approval && s.agent && s !== firstScene(life)).slice(0, 1).map(s => s.id));
const whereOf = (life: Life, s: Scene): string => `${s.when.replace(/^\d\d:\d\d /, '').replace(/^./, c => c.toUpperCase())}, ${s.room === 'garden' ? 'outside' : inRoom(roomNameIn(life, s.room))}. ${list(s.who.map(id => personIn(life, id)!.name))}.`;
function onceHere(ctx: Ctx, life: Life): Html {
  const s = firstScene(life), [time] = /\d\d:\d\d/.exec(s.when) ?? [''];
  return html`<section class="section once" id="once" aria-labelledby="once-title"><div class="wrap once-in"><div><p class="once-when"><time>${time}</time> ${whereOf(life, s)}</p><h2 class="title" id="once-title">${s.title}</h2></div>
  <div class="once-tale"><p>${s.happens}</p><p class="scene-go"><a href="${walkTo(ctx, life, { beat: s.id })}" data-campaign aria-label="Walk to this moment, ${s.title}">${icon('cube')}Walk to this moment</a><a href="#year">${life.scenes.length - 1} more in their year${icon('down')}</a></p></div></div></section>`;
}
// Why a scene has its app is often what went wrong with a rented one. That is made up, so no company's name stands beside it (claims.json, f-incumbent-claims): what an app is an alternative to stands once, in the list of apps.
function scene(ctx: Ctx, life: Life, s: Scene, open: boolean): Html {
  const app = appOf(s), agent = agentOf(life, s), approves = s.approval && personIn(life, s.approval), [time] = /\d\d:\d\d/.exec(s.when) ?? [''], notes = printOf(life, s).flatMap(p => (p === 'names' || p === 'drawn' ? [] : [printText[p]]));
  return html`<li id="b-${s.id}">${door(html`<time>${time}</time> <b>${s.title}</b>`, html`<p class="scene-where">${whereOf(life, s)}</p>
    <p class="scene-tale">${s.happens}</p>
    ${s.xr && html`<div class="seen"><p><b>${s.xr.product}</b> ${s.xr.sees}</p><p class="small">${printText.drawn}</p></div>`}
    ${app && html`<div class="scene-app"><p class="scene-pair">${appLink(ctx, app.id, app.name)}</p><p>${s.why}</p>${agent && approves && html`<p class="scene-who"><b>${agent.name}</b> prepares it, <b>${approves.name}</b> decides.</p>`}${notes.map(t => html`<p class="small">${t}</p>`)}</div>`}
    <p class="scene-go"><a href="${walkTo(ctx, life, { beat: s.id })}" data-campaign aria-label="Walk to this moment, ${s.title}">${icon('cube')}Walk to this moment</a></p>`, { open })}</li>`;
}
const TURN = { wrong: 'This is where it goes wrong', funny: 'Nobody had planned this' } as const;
function year(ctx: Ctx, life: Life): Html {
  const scenes = scenesByMonth(life), open = openOnes(life), months = new Set([...life.thread.beats.map(b => b.month), ...scenes.keys()]);
  const order = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].filter(m => months.has(m as never));
  return html`<section class="section year" id="year" aria-labelledby="year-title"><div class="wrap">
  <h2 id="year-title" class="year-title">The year</h2><p class="year-question">${life.thread.question}</p>
  <ol class="months">${order.map((m) => { const beats = life.thread.beats.filter(b => b.month === m), here = scenes.get(m as never) ?? []; return html`<li class="month${!beats.length && ' month-quiet'}" id="m-${m.toLowerCase()}"><h3>${m}</h3><div>${beats.map(b => html`<div class="turn${b.turn && ` turn-${b.turn}`}">${b.turn && html`<p class="turn-name">${TURN[b.turn]}</p>`}<p>${b.what}</p></div>`)}${here.length > 0 && html`<ul class="scenes">${here.map(s => scene(ctx, life, s, open.has(s.id)))}</ul>`}</div></li>`; })}</ol>
</div></section>`;
}

const thing = (life: Life, t: Thing, object: boolean): Html => html`<li${object && raw(' class="the-object"')}><p><b>${t.thing}</b></p><p>${t.why}</p><p class="thing-use">${t.use}${t.whose === 'guest' && ' It belongs to a guest.'}${t.whose !== 'all' && t.whose !== 'guest' && ` It is ${personIn(life, t.whose)?.name ?? ''}’s.`}</p></li>`;
/** The published page of a family had a plan for each storey. Its addresses lead to the rooms. */
function rooms(life: Life): Html {
  const h = life.home, sorted = [...h.rooms].sort((a, b) => Number(b.id === life.object.room) - Number(a.id === life.object.room)), outside = life.things.filter(t => t.room === 'garden'), first = life.things[0].id;
  return html`<section class="section inside" id="rooms" aria-labelledby="rooms-title"><div class="wrap">${homeById.get(life.place)?.plan?.levels.map(l => html`<span id="plan-${l.id}"></span>`)}
  <header class="inside-head"><h2 class="title" id="rooms-title">Behind every door</h2><p class="lede">${h.arrival}</p></header>
  <div class="rooms">${sorted.map((r, i) => { const things = life.things.filter(t => t.room === r.id); return door(html`${r.name}`, html`<p>${r.light} ${r.needs}</p>${things.length > 0 && html`<ul class="things">${things.map(t => thing(life, t, t.id === first))}</ul>`}`, { note: r.feel, cls: 'room', open: i === 0 }); })}
    ${door('Outside', html`<p>${h.outside}</p>${outside.length > 0 && html`<ul class="things">${outside.map(t => thing(life, t, t.id === first))}</ul>`}`, { note: life.kind === 'company' ? 'What lies around it' : 'What lies around the house', cls: 'room' })}</div>
  <div class="manner"><div><h3>What one hears</h3>${lines(h.sounds)}</div><div><h3>What is always done</h3>${lines(h.rituals)}</div><div><h3>What is not finished</h3>${lines(h.unfinished)}</div></div>
</div></section>`;
}

function elsewhere(ctx: Ctx, life: Life): Html | null {
  const met = crossingsOf(life.slug);
  if (!met.length) return null;
  return html`<section class="section elsewhere" id="elsewhere" aria-labelledby="elsewhere-title"><div class="wrap"><div><h2 class="title" id="elsewhere-title">Whom they meet elsewhere</h2><p class="actions">${button(at(ctx, `county#${life.place}`), 'Find the house on the map', { look: 'link' })}${HAS_YEAR && button(at(ctx, 'county-year'), 'A year in the county', { look: 'link' })}</p></div>
  <ul class="met">${met.map(c => html`<li>${house(ctx, { id: cast.get(c.with[0])!.place })}<div><p>${c.fact}</p><p class="met-links">${c.with.filter(slug => shownLife(slug) || homes.some(h => h.family.slug === slug)).map(slug => html`<a href="${at(ctx, pathOf(slug))}" data-campaign>${labelOf(slug)}</a>`)}</p></div></li>`)}</ul></div></section>`;
}

function runs(ctx: Ctx, life: Life): Html {
  const against = new Map<string, Set<string>>();
  for (const s of life.scenes) { const app = appOf(s); if (app) { const set = against.get(app.id) ?? new Set<string>(); if (app.against) set.add(app.against); against.set(app.id, set); } }
  for (const u of life.userStories) if (!against.has(u.app)) against.set(u.app, new Set());
  const shots = [...against.keys()].filter(id => appMedia(id)?.shot).slice(0, 3);
  return html`<section class="section runs-band" id="apps" aria-labelledby="apps-title"><div class="wrap">
  <header class="head"><div><h2 class="title" id="apps-title">What runs on their Core</h2></div><div class="head-side"><p class="lede">These are the apps of the scenes above. A name leads to its listing in the Companion Hub store.</p></div></header>
  <ul class="app-list">${[...against].map(([id, others]) => { const l = listings.get(id), note = [others.size > 0 && `Alternative to ${list([...others])}`, makerNote(id)].filter(Boolean).join('. '); return html`<li>${appLink(ctx, id, appName(id), 'swap-app', true)}${note && html`<p>${note}</p>`}${l && html`<details class="more"><summary>Privacy label${icon('down')}</summary><p>${privacyLabel(l).replace('diagnostics', 'app performance and error data')}</p></details>`}</li>`; })}</ul>
  <p class="small">Companion Hub lists these apps at no charge. ${costNote} Listings checked ${checkedOn}.</p>
  ${shots.length > 0 && html`<h3 class="shots-title">Three of them, as they really look</h3><div class="shots shots-${shots.length} rail">${shots.map(id => shot(ctx, appMedia(id)!.shot!, html`<b class="shot-app">${appName(id)}</b>`))}</div>`}
  <p class="small wants"><a href="${at(ctx, 'user-stories')}" data-campaign>What everybody here was after, app by app</a></p><div class="doors">${door('What each of them was after', html`<ul class="want">${life.userStories.map(u => html`<li><h3 class="want-as">${u.as}</h3><p>${u.situation}</p><p class="want-line">Wants ${u.want}, so that ${u['so that']}.</p><p class="want-good">${appLink(ctx, u.app)}<span>Good when: ${goodWhen(u.good, life.people)}</span></p></li>`)}</ul>`, { note: 'as the people who build software write it down' })}</div>
</div></section>`;
}

/** The home as it is drawn today: only where the picture shows the home this life was written for. */
function walkIn(ctx: Ctx, life: Life): Html | null {
  const h = homeById.get(life.place), o = h && fits(life) && isCurrent(h.id) ? openedOf(h) : null;
  if (!h || !o) return null;
  return html`<section class="section walk-in" aria-labelledby="walk-title"><div class="wrap"><h2 class="title" id="walk-title">The house itself</h2>${toy(ctx, h, o, { sizes: toySizes(o), alt: `${h.name}, seen from above.`, lines: [addressOf(life.slug)?.line ?? '', h.name], list: 'The rooms', door: '#step-inside' })}</div></section>`;
}

const others = (life: Life): Life[] => shownLives.filter(l => l.kind === life.kind);
export function lifePage(ctx: Ctx, life: Life): Page {
  const company = life.kind === 'company', fiction = company ? 'fictional-company' : 'fictional-family', label = disclosure(fiction), name = labelOf(life.slug), where = addressOf(life.slug), path = pathOf(life.slug);
  const title = titleOf(name), description = `${clip(life.logline, 155 - label.length - 1)} ${label}`, h = homeById.get(life.place);
  const preview = { src: (company ? null : familyPreview(life.slug) ?? previewOf(life.place)) ?? (company ? OFFICES_PREVIEW.src : PREVIEW.src), alt: `${company ? 'A virtual office' : 'A virtual home'}, rendered in the browser. ${label}` };
  const [opening, ...rest] = paragraphs(life.story), circle = others(life), index = circle.indexOf(life), before = circle[(index + circle.length - 1) % circle.length], after = circle[(index + 1) % circle.length], o = h && fits(life) && isCurrent(h.id) ? openedOf(h) : null;
  const objectRoom = life.object.room === 'garden' ? 'outside' : inRoom(roomNameIn(life, life.object.room)), quoted = life.people.find(p => p.says.length > 2) ?? life.people[0];
  const body = html`<section class="life-open" aria-labelledby="place-title"><div class="wrap">
  <div class="life-words">${where && html`<p class="eyebrow">${where.line}, ${where.town}</p>`}<h1 class="display" id="place-title">${name}</h1>${fictional(fiction)}
    <p class="logline">${life.logline}</p>
    <p class="actions go">${button(walkTo(ctx, life), company ? 'Walk through the office' : 'Walk through the house', { icon: 'cube', attributes: raw(' id="step-inside"') })}${button(links.core, 'Buy Companion Core', { look: 'secondary' })}</p></div>
  <div class="life-day">${dayIn(ctx, life)}</div>
</div></section>
<nav class="jump" aria-label="On this page"><div class="wrap"><ul>${life.people.map(p => html`<li><a href="#${p.id}">${face(life, p.id)}${p.name}</a></li>`)}<li><a href="#year">The year</a></li><li><a href="#rooms">The rooms</a></li><li><a href="#apps">The apps</a></li><li><a href="#core">The Core</a></li></ul></div></nav>
${onceHere(ctx, life)}
<section class="object" id="object" aria-labelledby="object-title"><div class="wrap"><h2 id="object-title">One thing</h2><p class="object-thing">${life.object.thing}</p><div class="object-why"><p>${life.object.why}</p><p class="object-where">It is ${objectRoom}.</p></div></div></section>
<section class="section told" id="meet" aria-labelledby="meet-title"><div class="wrap told-in"><h2 class="title" id="meet-title">${company ? 'How it began' : 'How they came to be here'}</h2>
  <div class="told-text"><p class="told-first">${opening}</p>${rest.map(t => html`<p>${t}</p>`)}${threeAnswers(ctx, life.slug)}</div>
  <aside class="told-aside"><blockquote><p>${quoted.says[1] ?? quoted.says[0]}</p><footer>${quoted.name}</footer></blockquote><p>${life.home.changed}</p></aside></div></section>
${walkIn(ctx, life)}
<div class="somebodies">${life.people.map(p => person(ctx, life, p))}</div>
${year(ctx, life)}
${rooms(life)}
${elsewhere(ctx, life)}
${runs(ctx, life)}
${coreBand(ctx, { title: company ? 'One small computer runs this company' : 'One small computer runs this house', ...(o && h && { home: h }), picture: 'charcoal' })}
${firstRun(ctx)}
${closing({ body: company ? 'The company is made up. The software is real.' : 'The household is made up. The software is real.' })}
${circle.length > 1 && html`<nav class="pager" aria-label="${company ? 'More companies' : 'More households'}"><div class="wrap">${([['prev', before], ['next', after]] as const).filter(([rel]) => rel === 'next' || before !== after).map(([rel, l]) => html`<a class="pager-${rel}" rel="${rel}" href="${at(ctx, pathOf(l.slug))}" data-campaign>${house(ctx, { id: l.place })}<span><small>${rel === 'prev' ? 'Previous' : 'Next'}</small><b>${labelOf(l.slug)}</b><span>${addressOf(l.slug)?.town ?? ''}</span></span>${icon(rel === 'prev' ? 'back' : 'arrow')}</a>`)}</div></nav>`}`;
  return {
    path, title, description, place: company ? 'offices' : 'homes', preview, body, styles: ['site/styles/place.css', 'site/styles/life.css', ...(o ? ['site/styles/toy.css'] : [])],
    scripts: ['site/client/family.ts', 'site/client/lift.ts', 'site/client/day.ts', ...(o ? ['site/client/toy.ts'] : [])], ...(o && { hero: [{ picture: firstOf(o), sizes: toySizes(o) }] }),
    ld: pageLd(path, title, description, preview.src, name), ...(company ? {} : { first: forward({ home: life.place, family: life.slug }, ['t', 'shot', 'tod', 'play', 'beat', 'member']) }), fine: [fiction],
    footNote: html`<p>${calledOf(life.slug)}${company ? ' is' : ' are'} made up, and so is the county.${h && !company && html` Their home is <a href="${at(ctx, `homes/${h.id}`)}" data-campaign>${h.name}</a>.`} ${thingIn(life, life.scenes[0].at) ? 'Nobody on this page is a customer.' : ''}</p>`,
  };
}
