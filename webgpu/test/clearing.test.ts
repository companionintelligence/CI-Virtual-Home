import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Box3, PerspectiveCamera, Ray, Vector3 } from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { CameraLens } from '../src/navigation/CameraLens';
import { OrbitMode } from '../src/navigation/OrbitMode';
import { Site } from '../src/navigation/Site';
import { OFFICES } from '../src/scene/office';
import type { HomeView, OpenHome } from '../src/scene/OpenHome';
import { planPlace } from '../src/scene/planPlace';
import type { Aabb } from '../src/scene/geometry/MeshBuilder';
import type { HomePlan } from '../src/scene/plan';
import { createGround } from '../src/scene/terrain';
import { openHome } from './support/opened';

/** Homes between the houses of a town. */
const IN_TOWN = ['city-one-bed', 'corner-penthouse', 'familyhouse-nora', 'garden-flat', 'gardennook', 'modernhome-nora', 'modernhouse-nora', 'palms', 'riverbend', 'starter18k', 'studio-loft', 'two-bed-flat', 'valleyview', 'walkup-duplex'];
const VIEWS: HomeView[] = [{ mode: 'dollhouse' }, { mode: 'floors' }, { mode: 'cut', cut: { axis: 'x', at: 0.5 } }, { mode: 'cut', cut: { axis: 'z', at: 0.74 } }];
const SCREENS = [[1440, 900, { top: 76, right: 0, bottom: 150, left: 0 }], [390, 844, { top: 64, right: 0, bottom: 300, left: 0 }]] as const;

function planOf(id: string): HomePlan {
  const options = { texelsPerMetre: 2 }, out = planPlace(IN_TOWN.includes(id) ? { kind: 'house', source: JSON.parse(readFileSync(join(import.meta.dirname, `../public/homes/${id}.json`), 'utf8')), options } : { kind: 'office', source: id, options });
  if (!('plan' in out) || !out.plan) throw new Error(`${id} has no plan`);
  return out.plan;
}

/** The camera once a view has come to rest. */
function cameraFor(site: Site, open: OpenHome, [w, h, insets]: (typeof SCREENS)[number]): PerspectiveCamera {
  const camera = new PerspectiveCamera(50, w / h, 0.05, 4000), lens = new CameraLens(camera, { clientWidth: w, clientHeight: h }), choose = (): boolean => lens.choose('opened', orbit.fits), orbit: OrbitMode = new OrbitMode(site, (rest) => { if (rest) choose(); return rest ? lens.rest : lens.now; });
  lens.cover(insets);
  orbit.enter(); orbit.open = open;
  choose(); lens.reset(); choose();
  lens.place(orbit.enter(), 0);
  return camera;
}

/** The share of what is on show that the buildings left standing hide from the camera. */
function hidden(open: OpenHome, standing: readonly Aabb[], eye: Vector3): number {
  const { min, max } = open.rest(), boxes = standing.map((b) => new Box3(new Vector3(...b.min), new Vector3(...b.max))), hit = new Vector3(), n = 9;
  let all = 0, lost = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
    const at = new Vector3(min.x + (max.x - min.x) * (i + 0.5) / n, min.y + (max.y - min.y) * (j + 0.5) / n, min.z + (max.z - min.z) * (k + 0.5) / n), far = at.distanceTo(eye), ray = new Ray(eye, at.sub(eye).normalize());
    all++;
    if (boxes.some((box) => ray.intersectBox(box, hit) !== null && hit.distanceTo(eye) < far)) lost++;
  }
  return lost / all;
}

describe('buildings around an opened home', () => {
  it.each([...IN_TOWN, ...OFFICES.map(({ id }) => id)])('make way around %s where they stand before it, and only there', (id) => {
    const plan = planOf(id), site = new Site(plan, createGround(plan.ground)), { neighbours = [] } = plan, lines: string[] = [];
    for (const screen of SCREENS) for (const view of VIEWS) {
      const open = openHome(plan, view), camera = open.camera = cameraFor(site, open, screen), eye = camera.position, before = hidden(open, neighbours, eye);
      open.update(0, eye, true);
      const gone = open.cleared, left = neighbours.filter((_, i) => !gone.includes(i));
      lines.push(`${view.mode} ${screen[0]}: ${gone.join(' ') || '-'} (${(before * 100).toFixed(0)} %; ${(open as unknown as { taken(a: Vector3, b: Vector3, c: Vector3): number[] }).taken(eye, open.rest().min, open.rest().max).flatMap((share, i) => (share > 0 ? [`${i}:${(share * 100).toFixed(1)}`] : [])).join(' ')})`);
      expect(hidden(open, left, eye), `${view.mode} at ${screen[0]}`).toBeLessThan(0.02);
      expect(gone.length).toBeLessThan(12);
    }
    if (process.env.REPORT) (process.getBuiltinModule('node:fs')).appendFileSync(process.env.REPORT, `${id} ${neighbours.length}: ${lines.join(', ')}\n`);
  }, 60_000);
});
