import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Group, PerspectiveCamera, Vector3 } from 'three/webgpu';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NavigationController, type Motion, type Vehicle } from '../src/navigation/NavigationController';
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
function start(element = node()): { nav: NavigationController; camera: PerspectiveCamera; motions: Motion[] } {
  const camera = new PerspectiveCamera(50, 1.6, 0.05, 4000), nav = new NavigationController({ camera, element, overlay: node(), veil: { out: () => Promise.resolve(), in: () => Promise.resolve() } }), motions: Motion[] = [];
  nav.setHome({ plan, ground: createGround(plan.ground), group: new Group() });
  nav.onMove((motion) => motions.push(motion));
  for (let i = 0; i < 5; i++) nav.update(1 / 60);
  return { nav, camera, motions };
}

describe('the camera of a page', () => {
  const eye = [0.5, 1.55, 3] as const, target = [0.5, 1.2, 0] as const;

  it('visits valid stops on foot and asks a headset to move through its own transition', async () => {
    const { nav } = start(), at = nav.site!.space.grid.nearest([0, 0, 0])!;
    expect(await nav.visit([10000, 0, 0], target)).toBe(false);
    expect(await nav.visit(at, target)).toBe(true);
    expect(nav.mode).toBe('walk');
    expect(nav.view.x).toBeCloseTo(at[0]);
    const goTo = vi.fn(async () => true);
    nav.ride({ goTo, eye: new Vector3(), jumps: 0, over: null, tapped: null, enterSite: () => {} } satisfies Vehicle);
    expect(await nav.visit(at, target)).toBe(true);
    expect(goTo).toHaveBeenCalledWith(expect.objectContaining({ x: at[0], z: at[2] }), expect.any(Function));
    nav.dispose();
  });

  it('aims clicks and taps at the nearest visible resident and gives unclaimed taps to walking', async () => {
    const element = Object.assign(node(), { getBoundingClientRect: () => ({ left: 0, top: 0 }) });
    const { nav } = start(element);
    nav.setHome({ group: new Group(), ground: () => 0, plan: {
      ...plan, id: 'quay', items: [], leaves: [], rooms: [], openings: [], waters: [],
      walkable: [{ rect: { x: -5, z: -10, w: 10, d: 15 }, y: 0 }],
      colliders: [{ min: [-5, 0, -5], max: [5, 3, -4.9] }],
    } });
    nav.locksPointer = false;
    expect(await nav.visit([0, 0, 0], [0, 1, -3])).toBe(true);
    nav.update(1 / 60);
    const names: string[] = [], off = nav.onPick((origin, direction) => {
      const who = nav.pickResident(origin, direction, [{ id: 'far', feet: [0, 0, -4] }, { id: 'near', feet: [0, 0, -3] }]);
      if (who) names.push(who);
      return !!who;
    });
    const press = (pointerType: string): void => {
      for (const type of ['pointerdown', 'pointerup']) element.dispatchEvent(Object.assign(new Event(type), { pointerId: 1, button: 0, pointerType, clientX: 720, clientY: 450 }));
    };
    press('touch'); press('mouse');
    expect(names).toEqual(['near', 'near']);
    Object.assign(document, { pointerLockElement: element, exitPointerLock: () => Object.assign(document, { pointerLockElement: null }) });
    press('mouse');
    expect(nav.pointerLocked).toBe(false);
    expect(names).toEqual(['near', 'near', 'near']);
    expect(nav.walking).toBe(false);
    expect(nav.pickResident([0, 1, 0], [0, 0, -1], [{ id: 'hidden', feet: [0, 0, -6] }])).toBeNull();
    off(); press('mouse');
    expect(nav.walking).toBe(true);
    nav.dispose();
  });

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
