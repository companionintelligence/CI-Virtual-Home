// The pieces that tell a home's story: its card, a service beside the app that does the job now, a moment, the floor plan.
import { aspect, levelSvg, placePins, SCALE } from '../../../scripts/story/lib/plan-map.mts';
import { html, raw } from '../html.ts';
import type { Html, Part } from '../html.ts';
import { at, tour } from '../context.ts';
import type { Ctx } from '../context.ts';
import { appMedia, appName } from '../data/apps.ts';
import { questionsIn } from '../data/directory.ts';
import type { Family, Home, Person } from '../data/homes.ts';
import { lifeAt } from '../data/lives.ts';
import { appsIn, highlights, momentsOf } from '../data/moments.ts';
import type { Moment, Swap } from '../data/moments.ts';
import { besides, categoriesOf, familyPairs, kinds, mayCompare, searchWords } from '../data/pairs.ts';
import { inRoom, list, number, plural } from '../data/words.ts';
import { either, useFor } from '../text.ts';
import { icon } from './icons.ts';
import { lifting, lookInto } from './toy.ts';
import { appLink, badge, disc, house, logo, plate, shot } from './ui.ts';

export const facts = (h: Home): string[] =>
  [plural(h.storeys, 'storey'), h.areaSqm ? `${number(h.areaSqm)} m²` : '', h.rooms ? plural(h.rooms, 'room') : ''].filter(Boolean);
export const factList = (h: Home): Html => html`<ul class="facts">${facts(h).map(t => html`<li>${t}</li>`)}</ul>`;

/** "Immich, alternative to Google Photos": read in that order, whatever order it is drawn in. A pair that may not be shown is the app alone. */
export const pairLine = (ctx: Ctx, id: string, name: string, service?: string): Html =>
  html`<p class="pair-line">${badge(ctx, id, name)}<span><b>${name}</b>${service && mayCompare(id, service) && html`, alternative to ${service}`}</span></p>`;

/** The question a home's card asks, and where in the tour it is answered. */
export function invitation(h: Home): { hook: string; line: string; app?: { id: string; name: string; service?: string }; beat?: string } {
  // In a home that shows its life somebody speaks, and it opens at a scene of theirs in which an app does what was rented before.
  const life = lifeAt(h.id);
  if (life) {
    const m = highlights(h.family, 1)[0] ?? momentsOf(h.family)[0], speaker = life.people.find(p => p.id === m.person?.id && p.says.length) ?? life.people[0];
    return { hook: `${speaker.name}: “${speaker.says[0]}”`, line: m.body, beat: m.id, ...(m.appId && { app: { id: m.appId, name: appName(m.appId), ...(m.against[0] && { service: m.against[0] }) } }) };
  }
  if (h.feature) return { hook: h.feature.hook, line: h.feature.description, beat: h.feature.beat, app: { id: h.feature.appId, name: h.feature.app, service: besides(h.feature.appId, [h.feature.alternative]) } };
  const q = questionsIn(h.id)[0];
  return q ? { hook: q.hook, line: useFor(q), beat: q.beat, app: { id: q.id, name: q.name, service: besides(q.id, q.alternatives) } } : { hook: h.family.tagline, line: '' };
}
/** An app told beside a stop needs its name in the address; the stop of a film and the scene of a life have their own. */
export const appIn = (h: Home, app?: string): string | undefined => (h.feature || lifeAt(h.id) ? undefined : app);
const into = (ctx: Ctx, h: Home): string => {
  const i = invitation(h);
  return tour(ctx, { home: h.id, family: h.family.slug, beat: i.beat, app: appIn(h, i.app?.id) });
};

/** A home in the gallery. The name is the link and covers the card; the way into the 3D tour and the family sit above it. */
export function homeCard(ctx: Ctx, h: Home): Html {
  const f = h.family, i = invitation(h);
  const find = [h.name, h.short, f.label, f.people.map(p => p.name).join(' '), i.hook, i.app?.name, i.app?.service, searchWords(f)].join(' ').toLowerCase().replace(/\s+/g, ' ');
  return html`<li class="home" data-kind="${kinds[h.id]}" data-topics="${categoriesOf(f).join(' ')}" data-find="${find}">
  <div class="home-pic">${lifting(ctx, h, '(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 30vw')}${plate(f)}</div>
  <div class="home-text"><div class="home-name"><div><p class="home-family">${f.label}</p>
    <h3><a class="cover" href="${at(ctx, `homes/${h.id}`)}" data-campaign>${h.name}</a></h3></div>${house(ctx, h)}</div>
    <p class="home-hook">${i.hook}</p>
    ${i.app && pairLine(ctx, i.app.id, i.app.name, i.app.service)}
    <p class="home-go"><a href="${into(ctx, h)}" data-campaign aria-label="Step inside ${h.name}">${icon('cube')}Step inside</a><a href="${at(ctx, `family/${f.slug}`)}" data-campaign aria-label="Meet ${f.label}">Meet the family</a></p></div>
</li>`;
}

/** One line of the ledger: what was rented on the left, the app that does the job on the right, and where to see it. With an answer beside the ledger the service is the choice that brings it. */
export const swapRow = (ctx: Ctx, service: string, app: { id: string; name: string }, where?: Part, answer?: string): Html => html`<li class="swap">
  <span class="swap-keep">${appLink(ctx, app.id, app.name, 'swap-app', true)}</span><span class="vh">, alternative to </span>${answer
    ? html`<label class="swap-rent"><input class="needs-js" type="radio" name="rent" value="${answer}" autocomplete="off"><span>${service}</span></label>` : html`<span class="swap-rent">${service}</span>`}
  ${where && html`<span class="swap-where">${where}</span>`}
</li>`;
export const ledger = (rows: Part, o: { short?: boolean } = {}): Html => html`<div class="ledger-box"><div class="ledger${o.short ? ' ledger-short' : ''}">
  <p class="ledger-head" aria-hidden="true"><span>Rented</span><span>On the Core now</span>${!o.short && html`<span>See it in a home</span>`}</p>
  <ul>${rows}</ul>
</div></div>`;
/** What one family did without, by the pairs any page may show. */
export const familyLedger = (ctx: Ctx, h: Home, count = 8): Html => ledger(familyPairs(h.family).slice(0, count).map(p => {
  const beat = p.beats[h.family.slug];
  const b = h.family.file.beats.find(x => x.id === beat);
  return swapRow(ctx, p.service.name, { id: p.app.id, name: appName(p.app.id) }, b && html`<a href="${tour(ctx, { home: h.id, family: h.family.slug, beat })}" data-campaign>${b.popup.title}</a>`);
}));

/** "Rented before, on the Core now", for one person. */
export function swapCard(ctx: Ctx, id: string, swap: Swap): Html | null {
  if (!swap.before.length) return null;
  return html`<div class="swaps" role="group" aria-labelledby="${id}"><h3 id="${id}">Rented before, on the Core now</h3>
  <div class="swaps-cols"><div><p class="cap">Rented before</p><ul class="swaps-before">${swap.before.map(s => html`<li>${s}</li>`)}</ul></div>
  <div><p class="cap">On the Core now</p><ul class="swaps-now">${swap.now.map(a => html`<li>${appLink(ctx, a)}</li>`)}</ul></div></div></div>`;
}

export interface MomentOptions { room?: string; person?: boolean; anchor?: boolean; full?: boolean }
/** One moment of a family's day: where, what happens, the apps, and the way to walk into it. */
export function momentCard(ctx: Ctx, h: Home, m: Moment, o: MomentOptions = {}): Html {
  const d = o.full ? m.detail : undefined;
  return html`<li class="moment"${o.anchor && html` id="b-${m.id}"`}>
  ${(o.room || (o.person && m.person)) && html`<p class="moment-top">${o.person && m.person && disc(m.person)}<span>${o.person && m.person ? html`<b>${m.person.name}</b>${o.room && `, ${inRoom(o.room)}`}` : o.room}</span></p>`}
  <h3>${m.title}</h3><p class="moment-body">${m.body}</p>
  ${m.apps.length > 0 && html`<p class="chips">${m.apps.map(a => appLink(ctx, a.id, a.label))}${m.against.length > 0 && html`<span class="chip-alt">alternative to ${either(m.against)}</span>`}${o.full && m.tags.map(t => html`<span class="chip-tag">${t}</span>`)}</p>`}
  ${o.full && m.agentLine && html`<p class="said"><span class="tag">Scripted</span> Agent: “${m.agentLine}”</p>`}
  ${o.full && m.note && html`<p class="moment-note">${m.note}</p>`}
  ${d && html`<details class="more"><summary>More about this moment${icon('down')}</summary><dl class="was-now"><div><dt>Before</dt><dd>${d.before}</dd></div><div><dt>Now</dt><dd>${d.after}</dd></div></dl>
    <p class="cap">What you do</p><ol>${d.steps.map(s => html`<li>${s}</li>`)}</ol><p><b>Good to know</b> ${d.fact}</p></details>`}
  <p class="moment-go"><a href="${tour(ctx, { home: h.id, family: h.family.slug, beat: m.id })}" data-campaign aria-label="Watch this moment, ${m.title}">${icon('cube')}Watch this moment</a></p>
</li>`;
}

/** Up to `count` of these apps as they really look. */
export function shotsOf(ctx: Ctx, apps: readonly string[], count: number): Html[] {
  return apps.filter(id => appMedia(id)?.shot).slice(0, count).map(id => shot(ctx, appMedia(id)!.shot!, html`<b class="shot-app">${logo(ctx, id)}${appName(id)}</b>`));
}
/** The family's own apps first, the ones that start a moment before the ones behind them. */
export const familyShots = (ctx: Ctx, f: Family, count: number): Html[] => shotsOf(ctx, appsIn(f), count);

const round = (n: number): number => Math.round(n * 10) / 10;
/** Two people in one room have pins that would overlap on a small phone, where a plan is 294 px wide: how far each one moves there, so that both keep their 44 px. */
function apart(pins: { xPct: number; yPct: number }[], ratio: number): string[] {
  const start = pins.map(p => ({ x: p.xPct * 2.94, y: p.yPct * 2.94 / ratio })), now = start.map(p => ({ ...p }));
  for (let round = 0; round < 8; round++) for (const [i, a] of now.entries()) for (const b of now.slice(i + 1)) {
    const x = b.x - a.x, y = b.y - a.y, axis = Math.abs(y) > Math.abs(x) ? 'y' : 'x', gap = 45 - Math.max(Math.abs(x), Math.abs(y));
    if (gap <= 0) continue;
    const move = (b[axis] < a[axis] ? -gap : gap) / 2;
    a[axis] -= move; b[axis] += move;
  }
  return now.map((p, i) => { const x = Math.round(p.x - start[i].x), y = Math.round(p.y - start[i].y); return x || y ? `;--nudge:${x}px ${y}px` : ''; });
}
/** The names in a drawing in a size that reads. A small home's drawing is a large one: its names stay names. One that would be too small to read is left to the list under the drawing. */
const named = (svg: string, px: number): string => svg.replace(/<text (class="plan-name"[^>]* font-size="([\d.]+)")>.*?<\/text>/g, (text, _own, size: string) => {
  const large = Number(size) * px;
  return large < 9.5 ? '' : large <= 15 ? text : text.replace('<text ', `<text style="scale:${Math.round(1500 / large) / 100}" `);
});
/** The floor plan, storey by storey, with a pin for each person and a square for the Companion Core. Every room leads into the 3D home, seen from above without its roof: by its name, and by its place in the drawing for a mouse. */
export function floorPlan(ctx: Ctx, h: Home, story: (p: Person) => string): Html | null {
  const { plan, family: f } = h;
  if (!plan) return null;
  // Two storeys can each have a study: the Core is on one of them, and each storey places its own people.
  const withCore = plan.levels.filter(l => l.rooms.some(r => r.name === f.coreRoom)), core = withCore.find(l => l.id === f.coreLevel) ?? withCore[0];
  // How many pixels one unit of the drawing takes on a desktop, where styles/place.css gives it a column of this width and 500 px of height.
  const px = Math.min(plan.levels.length > 1 ? 538 : 640, 500 * aspect(plan)) / (plan.view.w * SCALE);
  return html`<div class="plans" style="--levels:${plan.levels.length};--wide:${aspect(plan)}">${plan.levels.map((l) => {
    const doors = h.places.filter(r => r.level === l.id), placed = f.people.filter(p => doors.some(r => r.id === p.place));
    const here = placePins({ ...plan, levels: [l] }, placed.map(p => ({ id: p.id, name: p.name, room: p.roomKey }))).pins.map(p => ({ ...p, roomLabel: placed.find(x => x.id === p.id)!.room })), nudge = apart(here, aspect(plan));
    const rooms = [...new Set(here.map(p => p.roomLabel))].map(room => `${list(here.filter(p => p.roomLabel === room).map(p => p.name))} ${inRoom(room)}`);
    // The Core's square is at the foot of its room, or on the pin of someone who is in there with it.
    const stand = l === core ? l.rooms.find(r => r.name === f.coreRoom) : undefined, beside = stand ? here.findLast(p => p.room === stand.name) : undefined;
    return html`<figure class="plan${!here.length && l !== core && ' plan-empty'}" id="plan-${l.id}">
      <figcaption><b>${l.label}</b>${rooms.length > 0 && html`<span>${rooms.some(r => r.includes(' and ')) ? rooms.join(', ') : list(rooms)}</span>`}</figcaption>
      <div class="plan-in"><div class="plan-box">
        ${raw(named(levelSvg(plan, l, { core: l === core ? f.coreRoom : undefined, pinned: here.map(p => p.room) }), px))}
        ${doors.map(({ id, box }) => box && html`<a class="plan-spot" href="${lookInto(ctx, h, id)}" data-campaign tabindex="-1" aria-hidden="true" style="inset:${box[1]}% ${round(100 - box[0] - box[2])}% ${round(100 - box[1] - box[3])}% ${box[0]}%"></a>`)}
        ${stand && !beside && html`<i class="plan-core-at" style="left:${round((stand.cx - plan.view.x) / plan.view.w * 100)}%;top:${round((stand.z + stand.d - plan.view.z) / plan.view.d * 100)}%"></i>`}
        ${here.map((p, i) => {
          const person = f.people.find(x => x.id === p.id)!;
          return html`<a class="pin" href="${story(person)}" data-campaign style="left:${p.xPct}%;top:${p.yPct}%${nudge[i]}" aria-label="${p.name}, ${inRoom(p.roomLabel)}. Go to ${p.name}’s story">${disc(person)}${p === beside && raw('<i class="plan-core-at"></i>')}</a>`;
        })}
      </div>
      ${doors.length > 0 && html`<ul class="plan-rooms" aria-label="Rooms to look into, ${l.label}">${doors.map(r => html`<li><a href="${lookInto(ctx, h, r.id)}" data-campaign>${r.label.replaceAll("'", '’')}</a></li>`)}</ul>`}</div></figure>`;
  })}</div>
  <p class="small">A diagram of the rooms, drawn from the home’s layout. It leaves out walls, doors and stairs. The pins show the room each person uses${core && ', and a square marks the Companion Core'}. A room’s name opens the 3D home from above, with that room in view.</p>`;
}

/** The home before and the home after this one in the gallery, each by its little house. */
export const pager = (ctx: Ctx, items: { rel: 'prev' | 'next'; href: string; title: string; note: string; home: Home }[], label: string): Html => html`<nav class="pager" aria-label="${label}"><div class="wrap">
  ${items.map(i => html`<a class="pager-${i.rel}" rel="${i.rel}" href="${at(ctx, i.href)}" data-campaign>${house(ctx, i.home)}<span><small>${i.rel === 'prev' ? 'Previous' : 'Next'}</small><b>${i.title}</b><span>${i.note}</span></span>${icon(i.rel === 'prev' ? 'back' : 'arrow')}</a>`)}
</div></nav>`;
