// Addresses the old player had (room-creator?mode=view&house=…&family=…): one small page that hands every one of them to the new player.
import { LINKS, PLAYER_TITLE } from '../../../scripts/portal-pages.mts';
import { html } from '../html.ts';
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import { homes } from '../data/homes.ts';

/** Written for a browser as old as the links: `house` is `home` now, the editor's address goes to the gallery, and everything else (family, beat, app, an ad's tags) is kept. */
const SEND = `(function(q){var h=q.get('house')||q.get('home');q.delete('mode');q.delete('house');if(h)q.set('home',h);var s=q.toString();location.replace((h?'tour':'./')+(s?'?'+s:'')+(h?'':'#homes'))})(new URLSearchParams(location.search))`;
export const doorPage = (ctx: Ctx): string => String(html`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${PLAYER_TITLE}</title><meta name="robots" content="noindex, follow">
<script data-cfasync="false">`) + SEND + String(html`</script>
<link rel="stylesheet" href="${ctx.asset('site/styles/site.css')}"></head>
<body><main class="wrap plain"><h1 class="title">The homes have moved</h1><p>The 3D tour needs JavaScript. Every home also has a page to read.</p>
<ul>${homes.map(h => html`<li><a href="${at(ctx, `homes/${h.id}`)}">${h.name}</a>, <a href="${at(ctx, `family/${h.family.slug}`)}">${h.family.label}</a></li>`)}</ul>
<p><a href="${LINKS.core}">Buy Companion Core</a> <a href="${LINKS.download}">Download Companion</a> <a href="${LINKS.docs}">Docs</a></p></main></body></html>
`);
