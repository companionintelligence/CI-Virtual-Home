// The Brennans live in three homes, and each is another answer to one letter. Said wherever two of the three stand on one page.
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import { ANSWER, ANSWERS, addressOf, calledOf, pathOf, shownLife } from '../data/lives.ts';
import { html } from '../html.ts';
import type { Html } from '../html.ts';

/** Whether two of the three homes are shown, so that there is something to say of them. */
export const severalAnswers = (): boolean => ANSWERS.filter(([slug]) => shownLife(slug)).length > 1;
export function threeAnswers(ctx: Ctx, here?: string): Html | false {
  const shown = ANSWERS.filter(([slug]) => shownLife(slug));
  return severalAnswers() && (!here || shown.some(([slug]) => slug === here)) && html`<p class="answers-note" id="three-answers"><b>${calledOf(shown[0][0])}.</b> ${ANSWER} ${shown.map(([slug, did], i) => html`${i > 0 && ' '}In ${slug === here ? addressOf(slug)!.town : html`<a href="${at(ctx, pathOf(slug))}" data-campaign>${addressOf(slug)!.town}</a>`} ${did}.`)}</p>`;
}
