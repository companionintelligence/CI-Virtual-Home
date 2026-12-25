import type { FrameContext } from '../../core/Engine';
import type { Disposable } from '../../core/ResourceScope';
import type { HomeSession } from '../../app/HomeSession';
import { button, h, link, type Child } from '../../ui/dom';
import type { Vec3 } from '../../scene/geometry/MeshBuilder';
import type { Activity, ActivityId, Links } from '../story';
import type { StopView } from '../views';

/** What something to try at a stop may use. It puts back everything it changed when it is disposed. */
export interface DemoContext {
  activity: Activity; stop: StopView; session: HomeSession; links: Links; /** Back to the words of the stop. */ leave(): void;
  /** Where a point of the home is in the window, in pixels; null behind the camera. */ project(point: Vec3): { x: number; y: number } | null;
  /** Turns the camera to something else beside the card. The stop's own view comes back afterwards. */ look(view: StopView): void;
  /** Elements over the picture, below the cards. */ stage: HTMLElement;
}
export interface Demo extends Disposable { readonly element: HTMLElement; /** Runs every frame; returns whether the picture changed. */ update?(context: FrameContext): boolean }
export type DemoMaker = (context: DemoContext) => Demo;

const WAYS: Record<Activity['next'], (links: Links) => [string, string]> = { core: (l) => [l.core, 'See Companion Core'], hub: (l) => [l.download, 'Download Companion'], stick: (l) => [l.stick, 'Explore Server on a Stick'] };

/** The frame every one of them has: the question, what happens, the payoff once it has happened, and the way back. */
export function frame({ activity, links, leave }: DemoContext, label: string, ...content: Child[]): { element: HTMLElement; done(line?: string): void; undone(): void } {
  const [href, text] = WAYS[activity.next](links), line = h('p', { class: 'demo-payoff' }, activity.payoff), result = h('div', { class: 'demo-done', role: 'status' });
  const element = h('article', { class: 'card glass card-demo', 'aria-labelledby': 'demo-title' }, h('div', { class: 'card-scroll' }, h('p', { class: 'kicker' }, h('b', null, label)), h('h2', { id: 'demo-title', tabindex: -1 }, activity.question), ...content, result),
    h('div', { class: 'card-actions' }, button({ icon: 'back', label: 'Back to the tour', text: true, press: leave })));
  return { element, done: (own) => { if (own !== undefined) line.textContent = own; if (result.childElementCount === 0) result.append(line, link(href, text, { class: 'btn', icon: 'out' })); }, undone: () => result.replaceChildren() };
}

export const DEMOS: Record<ActivityId, () => Promise<{ make: DemoMaker }>> = {
  'movie-night': () => import('./movieNight'), camera: () => import('./camera'), record: () => import('./record'), proofs: () => import('./proofs'), receipts: () => import('./receipts'),
};
