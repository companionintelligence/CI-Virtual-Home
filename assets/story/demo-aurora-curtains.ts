import { dressing } from './demo-aurora-props.js';

export function ease(start: number, end: number, seconds: number) {
  const t = Math.min(1, Math.max(0, (seconds - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// The runner briefly checks against the stop. The heavy hem follows later.
export function drawn(t: number) {
  return .985 * ease(0, 1.86, t) - .018 * ease(1.86, 2.02, t) + .033 * ease(2.02, 2.28, t);
}

export function curtains(THREE: any, item: any, behindTV: boolean, restore: Array<() => void>) {
  const original = item.children.find((o: any) => o.userData.role === 'drape');
  if (!original) return;
  // Keep the house's actual rail, brackets and stops. Replace just the coarse
  // tied-back surface for this close shot. Stay within the original depth.
  const size = new THREE.Box3().setFromObject(original).getSize(new THREE.Vector3());
  const half = Math.max(size.x, size.z) / 2;
  const visible = original.visible;
  original.visible = false;
  restore.push(() => { original.visible = visible; });
  const group = dressing(THREE, item, 'Aurora · pleated curtains', restore);
  const panels = [-1, 1].map(sign => {
    const geo = new THREE.PlaneGeometry(1, 1, 72, 24);
    const { position, uv } = geo.attributes;
    const color = new THREE.BufferAttribute(new Float32Array(position.count * 3), 3);
    geo.setAttribute('color', color);
    const panel = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    group.add(panel);
    // Fold shadows are baked into the cloth. Re-evaluate the soft pools in room
    // space as the pleats slide through them, even with cached viewer shadows.
    const cloth = Array.from({ length: position.count }, (_, i) => {
      const u = uv.getX(i), v = uv.getY(i);
      const fold = Math.cos(16 * Math.PI * u + .45 * Math.sin(13 * u) * (1 - v));
      const y = .02 + size.y * v + .008 * (1 - v) * (1 - fold);
      const shade = (.7 + .28 * fold + .06 * Math.sin(u * 23)) * (.62 + .38 * Math.sin(v * 2.7));
      return { u, v, fold, y, shade: shade * (u === 1 || v === 0 ? .75 : 1) };
    });
    let previousTime = -1, previousLamp = -1, previousFlicker = -1;
    return (time: number, open: number, lamp: number, film: number, seconds: number) => {
      // At the stop the geometry is static. Only the panels behind the TV
      // need fresh colours while the short keeps playing.
      time = Math.min(time, 2.5);
      const flicker = film * (.93 + .07 * Math.sin(3.2 * seconds + sign));
      const moving = time !== previousTime;
      if (!moving && lamp === previousLamp && (!behindTV || flicker === previousFlicker)) return;
      previousTime = time;
      previousLamp = lamp;
      previousFlicker = flicker;
      for (let i = 0; i < cloth.length; i++) {
        const { u, v, fold, y, shade } = cloth[i];
        if (moving) {
          const travel = drawn(time - .19 * (1 - v) - (sign > 0 ? .03 : 0));
          const wave = Math.sin(travel * Math.PI) * (1 - v);
          const x = half * (1 - u * (.37 + .63 * travel)) + .018 * wave * Math.sin(18 * u + 5 * v);
          const z = .091 + fold * (.028 - .008 * travel) + .007 * wave;
          position.setXYZ(i, sign * x, y, z);
        }
        const x = Math.abs(position.getX(i));
        const sun = open * (.55 + .45 * u);
        const amber = lamp * Math.exp(-2.5 * ((x - .78) ** 2 + (y - 1.42) ** 2));
        const blue = behindTV ? flicker * Math.exp(-1.95 * (x * x + (y - .92) ** 2)) : 0;
        color.setXYZ(i,
          shade * (.073 + .91 * sun + .57 * amber + .14 * blue),
          shade * (.068 + .71 * sun + .26 * amber + .86 * blue),
          shade * (.145 + .44 * sun + .07 * amber + 2.15 * blue));
      }
      color.needsUpdate = true;
      if (moving) {
        position.needsUpdate = true;
        geo.computeBoundingSphere();
      }
    };
  });
  return (time: number, open: number, left: number, right: number, film: number, seconds: number) => {
    panels[0](time, open, left, film, seconds);
    panels[1](time, open, right, film, seconds);
  };
}
