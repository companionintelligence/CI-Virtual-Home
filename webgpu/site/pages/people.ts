// Find somebody like you: a sentence to complete, and everybody who lives here in the order of how near they are to it. Without a script it is the list of
// everybody by what they do all day. client/people.ts sorts what is in the page; nothing that a visitor chooses leaves it.
import { disclosure } from '../data/claims.ts';
import { DOES, THIRD, WHEN, WITH, somebodies } from '../data/people.ts';
import type { Does, Somebody } from '../data/people.ts';
import { PREVIEW } from '../data/pictures.ts';
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import { threeAnswers } from '../components/answers.ts';
import { closing, pageLd, titleOf } from '../components/layout.ts';
import type { Page } from '../components/layout.ts';
import { coreBand } from '../components/products.ts';
import { fictional } from '../components/ui.ts';
import { html } from '../html.ts';
import type { Html } from '../html.ts';

const pick = (id: string, name: string, none: string, options: readonly (readonly [string, string])[]): Html => html`<select id="${id}" name="${id}" aria-label="${name}"><option value="">${none}</option>${options.map(([value, words]) => html`<option value="${value}"${value in THIRD && html` data-third="${THIRD[value as Does]}"`}>${words}</option>`)}</select>`;
const used = (key: 'does' | 'when' | 'with'): Set<string> => new Set(somebodies.flatMap(s => s[key] as string[]));
const some = (key: 'does' | 'when' | 'with', words: Record<string, string>): [string, string][] => { const there = used(key); return Object.entries(words).filter(([id]) => there.has(id)); };

const entry = (ctx: Ctx, s: Somebody): Html => html`<li${s.same && html` data-same="${s.same}"`} data-does="${s.does.join(' ')}" data-when="${s.when.join(' ')}" data-with="${s.with.join(' ')}"${s.rents.length > 0 && html` data-rents="${s.rents.map(r => `${r.service}|${r.app}|${r.path.slice(r.path.indexOf('#') + 1)}`).join(';')}"`}><span class="disc" style="--disc:var(--${s.colour})" aria-hidden="true">${s.initial}</span><div>${s.says && html`<q>${s.says}</q>`}<h3><a href="${at(ctx, s.path)}" data-campaign>${s.name}</a> <span>${s.age}</span></h3><p class="job">${s.job}</p><p class="lives">${s.company ? `At ${s.house}` : s.house}${s.town && `, ${s.town}`}</p></div></li>`;

export function peoplePage(ctx: Ctx): Page {
  const path = 'people', name = 'Find somebody like you', title = titleOf(name), company = somebodies.some(s => s.company), label = disclosure('fictional-family');
  const description = `People by what they do all day, when they work, whom they live with and what they rent. Find the one who is nearest to you. ${label}`;
  const services = [...new Set(somebodies.flatMap(s => s.rents.map(r => r.service)))].sort((a, b) => a.localeCompare(b, 'en')), when = some('when', WHEN), order = Object.keys(DOES) as Does[];
  // In the order of what they do, and first whoever does it most of all: a script keeps this order between people who are equally near.
  const sorted = [...somebodies].sort((a, b) => order.indexOf(a.does[0]) - order.indexOf(b.does[0]) || a.does.length - b.does.length);
  const body = html`<section class="people-open" aria-labelledby="place-title"><div class="wrap"><h1 class="people-title" id="place-title">${name}</h1>
  <form class="sentence needs-js" id="sentence" autocomplete="off"><p>All day I ${pick('does', 'What you do all day', 'do this and that', some('does', DOES))}${when.length > 0 && html`, mostly ${pick('when', 'When you work', 'whenever', when)}`}. I live ${pick('with', 'Whom you live with', 'with whoever is there', Object.entries(WITH))} and I rent ${pick('rents', 'What you rent', 'too many things', services.map(s => [s, s] as const))}.</p></form>
  ${fictional('fictional-family')}${company && fictional('fictional-company')}</div></section>
<section class="crowd" aria-labelledby="crowd-title"><div class="wrap"><h2 class="sr" id="crowd-title">Everybody who lives here</h2><p class="alone" id="alone" hidden>Nobody here lives alone. The nearest live with one other person.</p><p class="sr" aria-live="polite" id="nearest"></p>
  <ol class="somebody-list" id="somebodies">${sorted.map(s => entry(ctx, s))}</ol>
  <p class="again needs-js"><button type="button" class="text-button" id="again">Somebody else</button></p>${threeAnswers(ctx)}</div></section>
${coreBand(ctx, { title: 'One small computer for people like these', picture: 'charcoal' })}
${closing({ body: 'The people are made up. The software is real.' })}`;
  return { path, title, description, place: 'people', preview: { src: PREVIEW.src, alt: PREVIEW.alt }, body, styles: ['site/styles/people.css'], scripts: ['site/client/people.ts'], ld: pageLd(path, title, description, PREVIEW.src, name),
    fine: ['fictional-family', ...(company ? ['fictional-company'] : [])], footNote: html`<p>What you choose here stays in this page. It is not sent anywhere.</p>` };
}
