import { camera, projectBox, v3, type V3 } from '../assets/shot-probe.js';
import type { Box6 } from '../assets/shot-world.js';

const aspect = 9 / 16;
const offset = (p: V3, dir: V3, k: number): V3 =>
  [p[0] + dir[0] * k, p[1] + dir[1] * k, p[2] + dir[2] * k];

// At 90 degrees the projected extents give tan(vertical half-FOV)
// directly, including the extra width needed for the portrait aspect.
function coverage(start: V3, end: V3, direction: V3, box: Box6) {
  const axes = camera(start, offset(start, direction, 1), 90, aspect);
  const a = projectBox(axes, box), b = projectBox({ ...axes, eye: end }, box);
  if (!a || !b) throw Error('Plate subject crosses the camera plane');
  return {
    axes,
    left: Math.min(a.minX, b.minX), right: Math.max(a.maxX, b.maxX),
    bottom: Math.min(a.minY, b.minY), top: Math.max(a.maxY, b.maxY),
  };
}

// The camera translates without rotating. Each frustum plane's distance to a
// corner is linear in the dolly position, so fitting both ends covers the move.
export function fitPlate(eye: V3, focus: V3, box: Box6, outside: boolean) {
  const ray = v3.sub(focus, eye);
  const side = camera(eye, focus, 90, aspect).right;
  const slide = outside ? .175 : .055;
  const push = outside ? .10 : .05;
  // Only street shots have room to retreat. Keep interior moves local to
  // their chosen marks, above the dresser and in the open space by the shelf.
  for (let step = 0; step <= (outside ? 50 : 0); step++) {
    const back = step * .04;
    const start = offset(offset(eye, ray, -back), side, slide);
    const end = offset(offset(eye, ray, push - back), side, -slide);
    let direction = v3.norm(ray);
    // Centre the projected silhouette, which can differ substantially from
    // the box centre at a three-quarter angle. Leave a little room below it.
    for (let i = 0; i < 6; i++) {
      const { axes, left, right, bottom, top } = coverage(start, end, direction, box);
      const x = (right + left) * .5 * aspect;
      const y = (top + bottom) * .5 - (right - left) * .05;
      direction = v3.norm(offset(offset(direction, axes.right, x), axes.up, y));
    }
    const { left, right, bottom, top } = coverage(start, end, direction, box);
    const extent = Math.max(-left, right, -bottom, top);
    const fov = 360 / Math.PI * Math.atan(extent / .90); // 5% clear on each edge
    if (fov <= (outside ? 66 : 75)) return { eye: start, end, direction, fov };
  }
  throw Error('No natural lens fits this plate from the selected eye');
}
