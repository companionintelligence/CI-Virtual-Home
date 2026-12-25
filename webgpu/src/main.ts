import './ui/tour.css';
import { App } from './app/App';

// The page's own scripts have come: from here on this says what is wrong, not the page's head.
document.documentElement.dataset.app = '';
const part = (id: string): HTMLElement => document.querySelector<HTMLElement>(`#${id}`)!;

App.open({ canvas: part('app'), overlay: part('overlay'), sticks: part('sticks'), ui: part('ui'), cover: part('cover') }).then((app) => {
  import.meta.hot?.dispose(() => app.dispose());
  Object.assign(window, { ready: { backend: app.engine.signals.backend, tier: app.engine.quality.tier, home: app.session.place?.plan.id ?? null } });
}, (error: unknown) => console.error(error));
