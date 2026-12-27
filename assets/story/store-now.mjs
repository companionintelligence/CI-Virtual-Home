// What may be shown today. The site says "Real software", so nothing that a visitor sees names an app that the store does not offer. A scene whose app has
// to wait stays written in content/lives; pages, walks, acted scenes and companions leave it out until the store has the app again. This module is the one
// answer for all of them, and the list is content/story/store-now.json (`pnpm run story:store` renews it). It is plain JavaScript, because the pages, the
// walk in the browser and the scripts under plain Node all read it; the types are in store-now.d.mts.
import store from '../../content/story/store-now.json' with { type: 'json' };

/** What one sees in the room in a scene, and the app that it comes from. */
export const XR_APPS = { 'Companion Scan': 'ci-web-xr-scan', Compass: 'ci-compass', Atlas: 'ci-atlas', 'Photo Time Machine': 'ci-photo-time-machine', Avatar: 'ci-spatial-companion-webxr' };

/** The day of the store that the list was read from. */
export const storeDay = store.day;

/** Every app that something shows: an app by its id, or a scene, a user story, an act or a stop with its `app`, its `apps`, what goes `with` it, and what is seen in the room. */
export function appsOf(what) {
  if (typeof what === 'string') return [what];
  const { app, apps = [], xr } = what, id = (a) => (typeof a === 'string' ? a : a?.id);
  return [...new Set([app, ...apps, xr && (XR_APPS[xr.product] ?? xr.product)].map(id).filter(Boolean))];
}

/** Whether an app, or whatever shows apps, may be shown today. An app that is not in the list was never looked up, and is not shown either. */
export const mayShow = (what) => appsOf(what).every((id) => store.apps[id] === true);

/** A life, or anything else with scenes or user stories, without what has to wait. Whoever reads lives reads them through this, and is done. */
export const asOffered = (life) => ({ ...life, ...(life.scenes && { scenes: life.scenes.filter(mayShow) }), ...(life.userStories && { userStories: life.userStories.filter(mayShow) }) });
