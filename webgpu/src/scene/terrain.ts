import { coastOf } from './coast/shape';
import { lotHeight } from './landscape/lotGround';
import type { GroundPlan } from './plan';

export { distance, smooth } from './coast/shape';

/** The height one stands at outdoors, as a pure function: on the hill, or on the terrace, bed or gravel that covers it. */
export function createGround(plan: GroundPlan): (x: number, z: number) => number {
  if (plan.kind === 'lot') return lotHeight(plan);
  const { ground } = coastOf(plan), { paved } = plan;
  return (x, z) => paved.reduce((y, { rect: r, y: top }) => (top > y && x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d ? top : y), ground(x, z));
}
