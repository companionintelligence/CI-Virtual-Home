// What each of them was after: every user story of the lives the site shows, by app, each with the scene in which it comes true. client/wants.ts filters them by app;
// without a script they all stand here under the names of their apps.
import { appName } from '../data/apps.ts';
import { disclosure } from '../data/claims.ts';
import { labelOf, pathOf, shownLives } from '../data/lives.ts';
import type { Life, UserStory } from '../data/lives.ts';
import { PREVIEW } from '../data/pictures.ts';
import { goodWhen } from '../data/words.ts';
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import { closing, pageLd, titleOf } from '../components/layout.ts';
import type { Page } from '../components/layout.ts';
import { coreBand } from '../components/products.ts';
import { appLink, fictional } from '../components/ui.ts';
import { html } from '../html.ts';
import type { Html } from '../html.ts';

export interface Want { life: Life; story: UserStory; /** The person it is about, and the scene that shows it: one of theirs with that app, or any with it. */ who?: string; scene?: { id: string; title: string } }
const wantsOf = (life: Life): Want[] => life.userStories.map((story) => {
  const who = life.people.find(p => story.as.startsWith(p.name)), withApp = life.scenes.filter(s => s.app === story.app), scene = withApp.find(s => who && s.who.includes(who.id)) ?? withApp[0];
  return { life, story, ...(who && { who: who.id }), ...(scene && { scene: { id: scene.id, title: scene.title } }) };
});
export const wants: readonly Want[] = shownLives.flatMap(wantsOf);
/** There is a page once somebody has a story to tell. */
export const HAS_WANTS: boolean = wants.length > 0;

export function wantsPage(ctx: Ctx): Page {
  const path = 'user-stories', name = 'What each of them was after', title = titleOf(name), company = wants.some(w => w.life.kind === 'company'), label = disclosure('fictional-family');
  const description = `User stories, as the people who build software write them down: who, in which situation, what they want and when it is good. ${label}`;
  const apps = [...new Set(wants.map(w => w.story.app))].sort((a, b) => appName(a).localeCompare(appName(b), 'en'));
  const one = ({ life, story: u, who, scene }: Want): Html => html`<li><h3>${u.as}</h3><p>${u.situation}</p><p class="want-line">Wants ${u.want}, so that ${u['so that']}.</p><p>Good when: ${goodWhen(u.good, life.people)}</p>
    <p class="want-ways">${scene && html`<a href="${at(ctx, `${pathOf(life.slug)}#b-${scene.id}`)}" data-campaign>${scene.title}</a>`}<a href="${at(ctx, `${pathOf(life.slug)}${who ? `#${who}` : ''}`)}" data-campaign>${labelOf(life.slug)}</a></p></li>`;
  const body = html`<section class="wants-open" aria-labelledby="place-title"><div class="wrap"><h1 class="display" id="place-title">${name}</h1>
  <p class="lede">As the people who build software write it down: who it is, what they want, and when it is good. Each leads to the scene that shows it.</p>${fictional('fictional-family')}${company && fictional('fictional-company')}
  <p class="wants-pick needs-js"><label for="want-app">Show</label><select id="want-app" autocomplete="off"><option value="">every story</option>${apps.map(id => html`<option value="${id}">${appName(id)}</option>`)}</select> <span role="status" id="want-count">${String(wants.length)} stories</span></p></div></section>
<section class="section wants-all" aria-label="The stories"><div class="wrap">${apps.map(id => html`<section class="want-app" id="app-${id}" data-app="${id}" aria-labelledby="app-${id}-name"><h2 id="app-${id}-name">${appLink(ctx, id)}</h2><ul class="want-list">${wants.filter(w => w.story.app === id).map(one)}</ul></section>`)}</div></section>
${coreBand(ctx, { title: 'One small computer for all of these', picture: 'charcoal' })}
${closing({ body: 'The people are made up. The software is real.' })}`;
  return { path, title, description, place: 'apps', preview: { src: PREVIEW.src, alt: PREVIEW.alt }, body, styles: ['site/styles/wants.css'], scripts: ['site/client/wants.ts'], ld: pageLd(path, title, description, PREVIEW.src, name),
    fine: ['fictional-family', ...(company ? ['fictional-company'] : [])], footNote: html`<p>Nobody on this page is a customer.</p>` };
}
