import { Vector4, type Vector3 } from 'three/webgpu';
import type { HomeMaterials } from '../../src/scene/HomeMaterials';
import { OpenHome, type HomeView } from '../../src/scene/OpenHome';
import type { HomePlan } from '../../src/scene/plan';

/** A home taken apart without anything to draw: its rooms, its size and how it moves. */
export function openHome(plan: HomePlan, view: HomeView, eye: Vector3 | null = null): OpenHome {
  const cutaway = new Proxy<Record<string, { value: unknown }>>({}, { get: (all, name) => (all[String(name)] ??= (name === 'sunk' ? [] : { value: new Vector4() }) as { value: unknown }) });
  const home = new OpenHome(plan, [], { cutaway, get: () => ({}) } as unknown as HomeMaterials);
  home.show(view, true);
  home.update(0, eye, true);
  return home;
}
