import './ui/tour.css';
import { App } from './app/App';

const { dataset } = document.documentElement, part = (id: string): HTMLElement => document.querySelector<HTMLElement>(`#${id}`)!;

// Without the style sheet nobody could use what is shown: the page's head has said so, and its card stays. Firefox reports a sheet that does not come before the head listens, so it is told once more.
if (dataset.bare === undefined && getComputedStyle(document.documentElement).getPropertyValue('--bar') === '') document.querySelector('link[rel=stylesheet]')?.dispatchEvent(new Event('error'));
if (dataset.bare === undefined) {
  // The page's own scripts have come: from here on this says what is wrong, not the page's head.
  dataset.app = '';
  App.open({ canvas: part('app'), overlay: part('overlay'), sticks: part('sticks'), ui: part('ui'), cover: part('cover') }).then((app) => {
    import.meta.hot?.dispose(() => app.dispose());
    Object.assign(window, { ready: { backend: app.engine.signals.backend, tier: app.engine.quality.tier, home: app.session.place?.plan.id ?? null } });
  }, (error: unknown) => console.error(error));
}
