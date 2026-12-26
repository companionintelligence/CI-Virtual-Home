// The little house without a home behind it: `home=` ids parted by commas, `look=` as many ways to look, or one for all, `hour=`, `yaw=` in degrees, `storey=`, `cut=x:0.4`, `room=` a part of a room's name.
import '../src/ui/tour.css';
import { Views, WHOLE, type Look } from '../src/app/Views';
import type { HomeSession } from '../src/app/HomeSession';
import { HomePlanner } from '../src/scene/HomePlanner';
import type { HomeView } from '../src/scene/OpenHome';
import type { HomePlan } from '../src/scene/plan';
import { ViewControl } from '../src/ui/ViewControl';

const q = new URLSearchParams(location.search), homes = (q.get('home') ?? 'aurora').split(','), looks = (q.get('look') ?? 'whole').split(','), hours = (q.get('hour') ?? '12.8').split(','), planner = new HomePlanner(), grid = document.querySelector('.grid')!;
const plans = new Map<string, HomePlan>();
for (const id of new Set(homes)) plans.set(id, (await planner.plan(id === 'coastal' ? { kind: 'coastal', options: {} } : { kind: 'house', source: await (await fetch(`/homes/${id}.json`)).json(), options: {} })).plan);
/** What the control asks of a session, and nothing else. */
function stand(plan: HomePlan, look: Look, hour: number): { session: HomeSession; views: Views } {
  const lit = new Set<(chosen: boolean) => void>(), seen = new Set<(view: HomeView) => void>(), modes = new Set<(mode: string) => void>(), { eye, target } = plan.viewpoint;
  const nav = {
    mode: 'orbit', view: { yaw: q.has('yaw') ? Number(q.get('yaw')) * Math.PI / 180 : Math.atan2(eye[0] - target[0], eye[2] - target[2]) }, viewer: { x: 0, y: 1.65, z: 0 }, traveling: false, site: null,
    onMove: () => () => {}, onMode: (f: (mode: string) => void) => { modes.add(f); return () => modes.delete(f); }, frame: () => Promise.resolve(true), flyOut: () => Promise.resolve(true), setOpened: () => {}, setMode(mode: string) { nav.mode = mode; for (const f of modes) f(mode); },
  };
  const session = {
    nav, view: WHOLE as HomeView, hour, time: hour as number | string, lighting: { weather: { overcast: Number(q.get('overcast') ?? 0) } }, place: { plan },
    setView(view: HomeView) { session.view = view; for (const f of seen) f(view); }, onView: (f: (view: HomeView) => void) => { seen.add(f); return () => seen.delete(f); },
    setTime(time: number | string) { session.time = time; session.hour = typeof time === 'number' ? time : { 'overcast-morning': 9, 'bright-midday': 12.8, 'golden-hour': 16.9, 'blue-hour': 17.88 }[time]!; for (const f of lit) f(true); }, onLight: (f: (chosen: boolean) => void) => { lit.add(f); return () => lit.delete(f); },
  };
  const views = new Views(session as unknown as HomeSession, { stray: () => {}, refused: () => {} });
  requestAnimationFrame(() => {
    if (q.has('storey')) views.storey(Number(q.get('storey')));
    else if (look === 'cut' && q.has('cut')) { const [axis, at] = q.get('cut')!.replace('-', '').split(':'); views.slice({ axis: axis as 'x', at: Number(at), flip: q.get('cut')!.startsWith('-') }); }
    else views.choose(look);
    if (q.has('room')) views.light(plan.rooms.find((r) => r.name.toLowerCase().includes(q.get('room')!))?.id ?? null);
  });
  return { session: session as unknown as HomeSession, views };
}
const count = Math.max(homes.length, looks.length, hours.length);
for (let i = 0; i < count; i++) {
  const plan = plans.get(homes[i % homes.length]!)!, { session, views } = stand(plan, looks[i % looks.length] as Look, Number(hours[i % hours.length])), hud = document.createElement('div'), control = new ViewControl(views, session, () => {});
  hud.className = 'hud';
  hud.append(control.opener, control.card);
  grid.append(hud);
  control.setHome(plan);
  const visitor = plan.rooms.find((r) => r.indoor && /living|great|kitchen/i.test(r.name));
  if (looks[i % looks.length] === 'walk' && visitor) { const { min, max } = visitor.box; Object.assign(session.nav.viewer, { x: (min[0] + max[0]) / 2, y: min[1] + 1.65, z: (min[2] + max[2]) / 2 }); control.setRoom(visitor.id); }
  if (q.has('folded')) control.fold(false);
}
await new Promise((done) => { setTimeout(done, 1800); });
Object.assign(window, { ready: { count } });
