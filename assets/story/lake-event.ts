import { makePair } from './lake-swan.js';
import { lakeLevel, reeds, reflections, surface } from './lake-water.js';

// In the deck camera's frame +X runs along the bank and +Z points home.
// The glass sits 19.1 cm forward of the camera pivot.
export const deckYaw = .385;
export const deckTilt = .11;
const distance = 18.7;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => clamp(x)**2 * (3 - 2*clamp(x));

// The saved event winds back to the two-bird hold. Every moving part,
// including the camera crop and the water, samples the same clock.
function seconds(t: number) {
  const s = 9 * clamp(t);
  return s <= 7 ? s : 7 - 1.65*ease((s-7)/2);
}

function crossing(s: number) {
  const x = -.1 + .547*(s-4) + .021*Math.sin(2.84*s);
  return [
    { x, z: -.23 + .07*Math.sin(.8*s) },
    { x: x - 1.57 + .275*ease((s-2)/4.7), z: .57 + .091*Math.sin(.9*s-1.7) + .44*(1-ease(s/4)) },
  ];
}

export function mountSwans(ctx: any) {
  const { THREE: T, scene } = ctx.api;
  const root = new T.Group();
  root.name = 'lake-swan-event';
  const pivot = scene.getObjectByName('lake-deck-camera-head');
  const eye = pivot ? pivot.getWorldPosition(new T.Vector3()) : new T.Vector3(8.02,1.74,-7.6);
  const forward = new T.Vector3(Math.sin(deckYaw),0,-Math.cos(deckYaw));
  eye.addScaledVector(forward,.204);
  eye.y -= .204*Math.sin(deckTilt);
  root.position.copy(eye).addScaledVector(forward,distance);
  root.position.y = lakeLevel;
  root.rotation.y = -deckYaw;
  const at = (x: number,y: number,z: number) => new T.Vector3(x,y,z).applyQuaternion(root.quaternion).add(root.position);
  const pair = makePair(T);
  for (const bird of pair) root.add(bird.root);
  const clock = { value: 0 };
  const centers = surface(T, root, clock);
  reeds(T, root);
  reflections(T, pair, clock);

  function view(t: number) {
    const s = seconds(t);
    if (s < 1.5) {
      // Follow the split in the reflection as the tail clears the frame.
      const { x,z } = crossing(s)[0];
      return { eye: at(x-1.55-.18*s,1.49,z-.045), target: at(x-1.16-.2*s,-.4,z), fov: 68 };
    }
    const pan = ease((s-3.15)/5.4);
    const hold = ease((s-4)/1.6) * (1-ease(s-6));
    const target = at(-.06 + 1.37*pan - .195*hold, -.17, 0);
    return { eye: eye.clone(), target, fov: 17.9 + 1.35*ease((s-2)/3) };
  }

  let disposed = false;
  function pose(t: number) {
    if (disposed) return;
    const s = clock.value = seconds(t);
    const path = crossing(s), ahead = crossing(s+.01);
    pair.forEach((bird, i) => {
      const { x,z } = path[i];
      centers[i].set(x,z);
      bird.pose(s);
      bird.root.position.x = x;
      bird.root.position.z = z;
      bird.root.rotation.y = -Math.atan2(ahead[i].z-z, ahead[i].x-x);
    });
    root.updateMatrixWorld(true);
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    ctx.signal?.removeEventListener('abort',dispose);
    root.removeFromParent();
    const resources = new Set<any>();
    root.traverse((o: any) => {
      if (o.isMesh) { resources.add(o.geometry); resources.add(o.material); }
    });
    for (const resource of resources) resource.dispose();
  }
  scene.add(root);
  pose(0);
  if (ctx.signal?.aborted) dispose();
  else ctx.signal?.addEventListener('abort',dispose,{ once:true });
  return { pose, view, dispose };
}
