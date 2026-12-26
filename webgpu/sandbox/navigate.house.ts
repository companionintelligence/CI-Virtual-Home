// One of the site's homes to look at from all sides, open and walk into: ?house=<id>, or ?house=default; view, storey and cut as in stage.ts, and insets=top,right,bottom,left for what a page would cover.
import { NavigationController } from '../src/navigation/NavigationController';
import { planHome } from '../src/scene/homePlan';
import { coastalHillside } from '../src/scene/homes/coastalHillside';
import { bring } from '../src/scene/furniture/things';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import type { HomeView } from '../src/scene/OpenHome';
import type { HomePlan, PlanRoom } from '../src/scene/plan';
import { parseHomeSpec } from '../src/scene/schema/HomeSpec';
import { Fade } from '../src/xr/Fade';
import { query, stage } from './stage';

await bring('all');

export async function openHouse(id: string, app: HTMLElement, ui: HTMLElement, bar: HTMLElement): Promise<void> {
  const plan: HomePlan = id === 'default' ? planHome(parseHomeSpec(coastalHillside)) : planHouse(await (await fetch(`../homes/${id}.json`)).json() as HouseSpec), { eye, target } = plan.viewpoint;
  const lab = await stage(plan, { eye: [...eye], at: [...target], preset: 'bright-midday' }), home = lab['generator'].current!, { camera, renderer, exposure } = lab, calm = matchMedia('(prefers-reduced-motion: reduce)');
  app.append(renderer.domElement);
  const fade = new Fade(ui), nav = new NavigationController({ camera, element: app, overlay: ui, veil: fade }), motions: Record<string, number> = {}, rooms: string[] = [];
  const [top = 0, right = 0, bottom = 0, left = 0] = (query.get('insets') ?? '').split(',').map(Number), frame = document.createElement('div');
  frame.style.cssText = `position:absolute;inset:${top}px ${right}px ${bottom}px ${left}px;border:1px dashed #f0f8;pointer-events:none`;
  if (query.has('insets')) ui.append(frame);
  const show = (view: HomeView): void => { home.open(view, calm.matches, nav.viewer); nav.setOpened(home.opened); };
  const look = (view: HomeView): Promise<boolean> => {
    // From within the roof comes off over one's head.
    const within = nav.mode === 'walk', { x, y, z } = nav.viewer, here = within && view.mode === 'dollhouse' && view.storey === undefined ? nav.site!.roomAt([x, y, z]) : null;
    show(here ? { ...view, storey: plan.storeys.findIndex((s) => s.levels.includes(here.level)) } : view);
    return within ? nav.flyOut() : nav.frame();
  };
  const enter = (room: PlanRoom): Promise<boolean> => { if (home.opened && home.opened.mode !== 'cut') show({ ...home.opened.shown, storey: home.opened.storeyOf(room) }); return nav.flyInto(room, () => show({ mode: 'whole' })); };
  const [axis = 'x', at = '0.5', flip] = (query.get('cut') ?? 'x:0.5').split(':'), storey = query.has('storey') ? { storey: Number(query.get('storey')) } : {}, cut = { axis: axis as 'x', at: Number(at), flip: flip === 'flip' };
  const views: Record<string, HomeView> = { Outside: { mode: 'whole' }, Dollhouse: { mode: 'dollhouse', ...storey }, Floors: { mode: 'floors' }, Cut: { mode: 'cut', cut } };
  nav.setInsets({ top, right, bottom, left });
  nav.setHome({ plan, group: home.group, ground: home.ground });
  const wanted = Object.values(views).find(({ mode }) => mode === query.get('view'));
  if (wanted) { home.open(wanted, true, camera.position); nav.setOpened(home.opened); }
  nav.onMove((m) => { motions[m] = (motions[m] ?? 0) + 1; });
  nav.onRoom((room, how) => { rooms.push(`${how} ${room?.name ?? ''}`.trim()); if (home.opened && how !== 'tap') show({ ...home.opened.shown, room: room?.id ?? null }); if (room && how === 'tap') void enter(room); });
  for (const [name, view] of Object.entries(views)) { const b = document.createElement('button'); b.textContent = name; b.onclick = () => void look(view); bar.append(b); }
  const walk = document.createElement('button');
  walk.textContent = 'Walk'; walk.onclick = () => { show({ mode: 'whole' }); nav.setMode('walk'); };
  bar.append(walk);
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
  /** Moves everything on by some seconds, and draws only at the end. */
  const advance = (seconds: number): void => {
    const steps = Math.max(1, Math.round(seconds * 60));
    for (let i = 1; i <= steps; i++) {
      fade.update(1 / 60); nav.update(1 / 60); exposure.setIndoorness(nav.indoorness);
      lab['advance'](1 / 60); home.update(lab['time'], nav.viewer); lab.lighting.update(1 / 60);
      if (!home.opened) nav.setOpened(null);
      renderer.toneMappingExposure = exposure.update(1 / 60);
      if (i === steps) { renderer.info.reset(); lab.pipeline.render(); }
    }
  };
  let last = performance.now();
  Object.assign(window, { nav, camera, motions, rooms, home, plan, show, look, enter, views, advance, hold: false });
  const loop = (time: number): void => {
    requestAnimationFrame(loop);
    if (!(window as unknown as { hold: boolean }).hold) advance(Math.min(0.1, Math.max(1 / 60, (time - last) / 1000)));
    last = time;
  };
  requestAnimationFrame(loop);
}
