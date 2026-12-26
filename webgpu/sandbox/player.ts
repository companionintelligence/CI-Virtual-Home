// The whole player, taken to a state before its picture is taken. The query is the page's own, and `do` a list of steps parted by a semicolon:
// `phone` makes the page believe that it is on one, and `calm` that the visitor wants less motion. `headset` puts an emulated Quest 3 on the visitor's desk. `late` holds up
// light worked out beforehand by so many milliseconds, and `light` takes it from another folder.
// tour, beat:<id or number>, next, back, play, more, demo, click:<selector>, panel:<id>, look:<whole|dollhouse|floors|cut|walk>, storey:<0..>, slice:<x:0.4 or -x:0.4>, toy[:off], mode:<walk|orbit|photo>, room:<name>, time:<preset or hour>, tier:<0-2>, key:<name>, check:<controls|order|homes|tiers|textures>, eval:<js>, wait:<ms>.
import '../src/ui/tour.css';
import { App } from '../src/app/App';
import { Engine } from '../src/core/Engine';
import type { LightingPreset } from '../src/scene/SkyAndLightingSystem';
import { CHECKS } from './player.checks';

const part = (id: string): HTMLElement => document.querySelector<HTMLElement>(`#${id}`)!, wait = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
const query = new URLSearchParams(location.search), steps = (query.get('do') ?? '').split(';').filter(Boolean);
// The posters and the look of the cover are in the page itself.
const page = await (await fetch('/tour.html')).text(), places = document.createElement('script'), style = document.createElement('style');
places.id = 'places'; places.type = 'application/json';
places.textContent = /id="places">([\s\S]*?)<\/script>/.exec(page)?.[1] ?? '';
style.textContent = /<style>([\s\S]*?)<\/style>/.exec(page)?.[1] ?? '';
document.head.prepend(places, style);
if (query.has('tier')) localStorage.setItem('ci-home.quality', query.get('tier')!); else localStorage.removeItem('ci-home.quality');
if (query.has('fail')) Engine.create = () => Promise.reject(new Error('No graphics'));
const media = window.matchMedia.bind(window), claims = [...(query.has('phone') ? ['pointer: coarse'] : []), ...(query.has('calm') ? ['prefers-reduced-motion: reduce'] : [])];
window.matchMedia = (q) => (claims.some((claim) => q.includes(claim)) ? Object.assign(new EventTarget(), { matches: true, media: q, onchange: null }) as unknown as MediaQueryList : media(q));
if (query.has('phone')) Object.defineProperties(navigator, { maxTouchPoints: { value: 5 }, userAgentData: { value: { mobile: true } } });
if (query.has('late') || query.has('light')) {
  const send = window.fetch.bind(window);
  window.fetch = async (to, how) => { if (String(to).endsWith('.light')) await wait(Number(query.get('late') ?? 0)); return send(typeof to === 'string' && query.has('light') ? to.replace(/^light\//, query.get('light')!) : to, how); };
}
if (query.has('headset')) {
  const [{ metaQuest3, XRDevice }, { completeHeadset }] = await Promise.all([import('iwer'), import('./headset')]), device = new XRDevice({ ...metaQuest3, supportedFrameRates: [60], internalNominalFrameRate: 60 }, { stereoEnabled: true });
  device.installRuntime({ forceInstall: true });
  if (query.get('renderer') === 'webgl') completeHeadset(device, true);
  Object.assign(window, { device });
}
const started = performance.now();
try {
  const app = await App.open({ canvas: part('app'), overlay: part('overlay'), sticks: part('sticks'), ui: part('ui'), cover: part('cover') }), opened = Math.round(performance.now() - started);
  Object.assign(window, { app });
  const until = async (done: () => boolean, most = 14_000): Promise<void> => { for (const from = performance.now(); !done() && performance.now() - from < most;) await wait(60); };
  const arrived = (): Promise<void> => until(() => { const s = app.tour?.director.state; return !s || s.arrived || s.phase === 'ended' || s.phase === 'closed'; });
  const click = (selector: string): void => { const at = document.querySelector<HTMLElement>(selector); if (!at) console.error(`Nothing matches ${selector}`); at?.click(); };
  for (const step of steps) {
    const at = step.indexOf(':'), name = at < 0 ? step : step.slice(0, at), what = at < 0 ? '' : step.slice(at + 1), tour = app.tour, story = tour?.director.story;
    if (name === 'tour') { await tour?.start(false); await arrived(); }
    else if (name === 'beat') { const n = Number(what); tour?.director.goTo(Number.isFinite(n) ? n : story!.beats.findIndex((b) => b.id === what)); await wait(50); await arrived(); }
    else if (name === 'next') { tour?.director.next(); await wait(50); await arrived(); }
    else if (name === 'back') { tour?.director.back(); await wait(50); await arrived(); }
    else if (name === 'play') tour?.director.toggle();
    else if (name === 'more') click('.more-toggle');
    else if (name === 'demo') { click('.card-try'); await until(() => document.querySelector('.card-demo') !== null); await wait(900); }
    else if (name === 'click') click(what);
    else if (name === 'panel') app.hud?.panels.get(what)?.show();
    else if (name === 'look') { app.views.choose(what as 'walk'); await wait(1600); await until(() => !app.session.nav.traveling); }
    else if (name === 'storey') { app.views.storey(Number(what)); await wait(1600); }
    else if (name === 'slice') { const [axis, at] = what.replace('-', '').split(':'); app.views.slice({ axis: axis as 'x', at: Number(at), flip: what.startsWith('-') }); await wait(1600); }
    else if (name === 'toy') { app.hud?.toy.fold(what !== 'off'); await wait(300); }
    else if (name === 'mode') { app.session.nav.setMode(what as 'walk'); await until(() => !app.session.nav.traveling); }
    else if (name === 'room') { document.querySelectorAll<HTMLElement>('.room').forEach((b) => { if (b.textContent === what) b.click(); }); await wait(100); await until(() => !app.session.nav.traveling); }
    else if (name === 'time') { app.session.setTime(Number.isFinite(Number(what)) ? Number(what) : what as LightingPreset); await until(() => !app.session.lighting?.traveling); await wait(900); }
    else if (name === 'tier') { app.engine.quality.setManual(Number(what) as 0 | 1 | 2); await app.session.settled; }
    else if (name === 'key') { window.dispatchEvent(new KeyboardEvent('keydown', { key: what, bubbles: true, cancelable: true })); await wait(300); }
    else if (name === 'check') console.info(name, what, JSON.stringify(await CHECKS[what]!(app)));
    else if (name === 'eval') console.info(JSON.stringify(await new Function('app', `return (${what})`)(app)));
    else if (name === 'wait') await wait(Number(what));
  }
  await wait(700);
  const { session, tour, engine } = app, { view: v } = session.nav;
  Object.assign(window, { ready: {
    opened, backend: engine.signals.backend, tier: engine.quality.tier, home: session.place?.plan.id ?? null, draws: session.drawn.draws, triangles: session.drawn.triangles, fps: Math.round(engine.monitor.stats.fps), resting: session.resting,
    ...(tour ? { stop: `${tour.director.state.phase} ${tour.director.beat.id}${tour.director.state.arrived ? '' : ' (not there)'}` } : {}), eye: [v.x, v.y, v.z].map((n) => Number(n.toFixed(2))).join(), address: location.search.slice(0, 120),
  } });
} catch (error) {
  if (query.has('fail')) { await wait(300); Object.assign(window, { ready: { failed: String(error) } }); } else throw error;
}
