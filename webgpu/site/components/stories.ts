// The app stories: one entry for each app, and the panel a script fills with the whole story.
import { html } from '../html.ts';
import type { Html } from '../html.ts';
import { at, tour } from '../context.ts';
import type { Ctx } from '../context.ts';
import { listing, priceLine } from '../data/apps.ts';
import { hasRoom, placeName } from '../data/directory.ts';
import { lowerFirst } from '../data/words.ts';
import { against } from '../text.ts';
import type { AppStory, Station } from '../data/directory.ts';
import { icon } from './icons.ts';
import { badge } from './ui.ts';

/** The desk an office's story is told at. */
export const deskAt = (ctx: Ctx, s: AppStory): string => at(ctx, `workplace?${new URLSearchParams({ space: s.place, app: s.id })}`);
const room = (s: AppStory): string => lowerFirst(s.room);

export function storyCard(ctx: Ctx, s: AppStory): Html {
  const scopes = [s.alternatives.length ? 'alternatives' : '', s.film ? 'films' : '', s.scene ? 'scenes' : '', s.family ? 'homes' : 'work'].filter(Boolean).join(' ');
  const flag = !s.data ? 'Check privacy with the developer' : s.tracking.length ? 'Hub privacy label: tracking listed' : '';
  // A story without a room to show leads to the app itself, in the store.
  const link = !hasRoom(s) ? html`href="${listing(s.id)}" target="_blank" rel="noopener noreferrer"`
    : html`href="${s.scene ? at(ctx, `family/${s.family}#b-${s.beat}`) : s.family ? tour(ctx, { home: s.place, family: s.family, beat: s.beat, app: s.id }) : deskAt(ctx, s)}" data-campaign`;
  return html`<li class="story-card" data-app="${s.id}" data-place="${hasRoom(s) ? s.place : ''}" data-scope="${scopes}" data-find="${s.categories.join(' ')}">
  <p class="story-app">${badge(ctx, s.id, s.name)}<span><b>${s.name}</b>${against(s) && html`<small>${against(s)}</small>`}</span></p>
  <h3><a class="cover" ${link} data-story="${s.id}">${s.hook}</a></h3>
  <p class="story-place">${hasRoom(s) && !s.family && icon(s.beat as Station)}${s.loose ? 'At home' : placeName(s.place)}${hasRoom(s) && `, ${room(s)}`}</p>
  <p class="story-foot"><span>${priceLine}</span><a href="${listing(s.id)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${s.name} in the Companion Hub store">View in Hub store${icon('out')}</a></p>${flag && html`<p class="story-flag">${flag}</p>`}
</li>`;
}

/** The dialog a script fills in: client/story.ts. */
export const storyDialog = (): Html => html`<dialog class="story-panel" data-story-panel aria-label="App story"><button type="button" class="player-close" data-close aria-label="Close">${icon('close')}</button><div class="panel-in" data-story-body></div></dialog>`;
