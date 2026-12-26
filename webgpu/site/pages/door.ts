// Addresses the old player had (room-creator?mode=view&house=…&family=…): one small page that hands every one of them to the new player.
import { PLAYER_TITLE } from '../../../scripts/portal-pages.mts';
import { shared } from '../components/layout.ts';
import { fictional } from '../components/ui.ts';
import { html } from '../html.ts';
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import { disclosure } from '../data/claims.ts';
import { homes } from '../data/homes.ts';
import { links } from '../data/links.ts';
import { PREVIEW } from '../data/pictures.ts';
import { numberWord } from '../data/words.ts';

/** Written for a browser as old as the links: `house` is `home` now, the editor's address goes to the gallery, and everything else (family, beat, app, an ad's tags) is kept. */
const SEND = `(function(q){var h=q.get('house')||q.get('home');q.delete('mode');q.delete('house');if(h)q.set('home',h);var s=q.toString();location.replace((h?'tour':'./')+(s?'?'+s:'')+(h?'':'#homes'))})(new URLSearchParams(location.search))`;
/** How an old link looks where it was shared. No address: the home is in the query, and an app that shows links would drop it. */
const HEAD = { title: PLAYER_TITLE, description: `Walk through one of ${numberWord(homes.length)} virtual homes in 3D and follow the family who lives there. ${disclosure('fictional-family')}`, preview: PREVIEW };
const WAYS = [['Buy Companion Core', links.core], ['Download Companion', links.download], ['ci.computer', links.site], ['Docs', links.docs], ['Privacy', links.privacy], ['Terms', links.terms]];
export const doorPage = (ctx: Ctx): string => String(html`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${HEAD.title}</title><meta name="description" content="${HEAD.description}"><meta name="robots" content="noindex, follow">
${shared(HEAD)}
<script data-cfasync="false">`) + SEND + String(html`</script>
<link rel="stylesheet" href="${ctx.asset('site/styles/site.css')}"></head>
<body><main class="wrap plain"><h1 class="title">The homes have moved</h1><p>The 3D tour needs JavaScript. Every home also has a page to read.</p>${fictional()}
<ul>${homes.map(h => html`<li><a href="${at(ctx, `homes/${h.id}`)}">${h.name}</a>, <a href="${at(ctx, `family/${h.family.slug}`)}">${h.family.label}</a></li>`)}</ul>
<p class="actions">${WAYS.map(([label, href]) => html`<a href="${href}">${label}</a>`)}</p></main></body></html>
`);
