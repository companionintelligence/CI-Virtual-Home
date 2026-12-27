import type { Talk } from '../../../people/Companions';
import type { AppDemo, AppStage } from './apps';
import { appOf } from './apps';

/** Companion Avatar: one of the household's companions comes and answers three questions, as a light or in another shape. The replies are written, and it says so. */
export function start({ companions, changed }: AppStage): AppDemo {
  const app = appOf('avatar')!, none: Talk = { name: app.app, whose: 'Companions are switched off', hue: 178, title: app.title, says: 'Switch companions on under Picture and quality, then try this again.', step: null, asks: [], ways: [], small: [app.status] };
  companions?.meet();
  const release = companions?.onChange(changed);
  return {
    get talk() {
      const talk = companions?.talk;
      if (!talk) return companions ? { ...none, whose: 'Scripted replies', says: 'Choose who you talk to.', asks: companions.present.map(({ id, name, whose }) => ({ id: `companion:meet-${id}`, label: `${name}, ${whose}’s` })), link: { href: app.href, label: `About ${app.app}` } } : none;
      return { ...talk, small: [`${app.app}, shown here with scripted replies. ${app.status}`, ...talk.small.slice(1)], link: { href: app.href, label: `About ${app.app}` } };
    },
    press: (id) => companions?.press(id),
    dispose: () => { release?.(); companions?.part(); },
  };
}
