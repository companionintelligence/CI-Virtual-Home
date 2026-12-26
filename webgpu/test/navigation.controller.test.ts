import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Group, PerspectiveCamera, Vector3 } from 'three/webgpu';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NavigationController, type Motion } from '../src/navigation/NavigationController';
import { facing, lookingAt } from '../src/navigation/pose';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { createGround } from '../src/scene/terrain';

/** As much of a page as the navigation asks for. */
const node = (): HTMLElement => Object.assign(new EventTarget(), { style: { setProperty: () => {} }, dataset: {}, classList: { add: () => {}, remove: () => {}, toggle: () => {} }, append: () => {}, remove: () => {}, setAttribute: () => {}, clientWidth: 1440, clientHeight: 900 }) as unknown as HTMLElement;
let calm = false;
beforeEach(() => {
  vi.stubGlobal('window', Object.assign(new EventTarget(), { matchMedia: (query: string) => ({ get matches() { return calm && query.includes('reduced-motion'); }, addEventListener: () => {}, removeEventListener: () => {} }) }));
  vi.stubGlobal('document', Object.assign(new EventTarget(), { createElement: node, head: node(), body: node(), pointerLockElement: null, visibilityState: 'visible' }));
  vi.stubGlobal('navigator', { getGamepads: () => [] });
});
afterEach(() => { vi.unstubAllGlobals(); calm = false; });

const plan = planHouse(JSON.parse(readFileSync(join(import.meta.dirname, '../public/homes/cocoon.json'), 'utf8')) as HouseSpec, { texelsPerMetre: 2 });
function start(): { nav: NavigationController; camera: PerspectiveCamera; motions: Motion[] } {
  const camera = new PerspectiveCamera(50, 1.6, 0.05, 4000), nav = new NavigationController({ camera, element: node(), overlay: node(), veil: { out: () => Promise.resolve(), in: () => Promise.resolve() } }), motions: Motion[] = [];
  nav.setHome({ plan, ground: createGround(plan.ground), group: new Group() });
  nav.onMove((motion) => motions.push(motion));
  for (let i = 0; i < 5; i++) nav.update(1 / 60);
  return { nav, camera, motions };
}

describe('the camera of a page', () => {
  const eye = [0.5, 1.55, 3] as const, target = [0.5, 1.2, 0] as const;

  for (const less of [false, true]) it(`is where a story sends it as soon as it says so, ${less ? 'without any motion' : 'after its flight'}`, async () => {
    calm = less;
    const { nav, camera, motions } = start(), there = nav.flyTo([...eye], [...target]);
    let done = false;
    void there.then(() => { done = true; });
    motions.length = 0;
    for (let i = 0; i < 1200 && !done; i++) { if (!less) nav.update(1 / 60); await Promise.resolve(); }
    expect(await there).toBe(true);
    // Nothing has been drawn since: whoever asks now where the target stands in the picture gets the new view's answer.
    const seen = new Vector3(...target).project(camera), { yaw, pitch } = lookingAt([...eye], [...target]), ahead = camera.getWorldDirection(new Vector3());
    expect(camera.position.distanceTo(new Vector3(...eye))).toBeLessThan(1e-3);
    expect(ahead.distanceTo(new Vector3(...facing(yaw, pitch)))).toBeLessThan(1e-3);
    expect(Math.hypot(seen.x, seen.y)).toBeLessThan(1e-3);
    expect(motions.at(-1)).toBe(less ? 'cut' : 'carried');
    // And the next frame moves nothing.
    motions.length = 0; nav.update(1 / 60);
    expect(motions).toEqual([]);
    nav.dispose();
  });
  it('shows the next picture of a scene at once, in the middle of a flight too', () => {
    const { nav, camera, motions } = start();
    void nav.flyTo([2, 1.6, 4], [0, 1.2, 0]); nav.update(1 / 60); motions.length = 0;
    nav.cutTo([...eye], [...target]);
    expect(camera.position.distanceTo(new Vector3(...eye))).toBeLessThan(1e-3);
    expect(motions).toEqual(['cut']); expect(nav.traveling).toBe(false);
    nav.dispose();
  });
});
