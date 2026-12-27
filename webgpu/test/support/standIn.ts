import { CapsuleGeometry, Group, Mesh, MeshStandardNodeMaterial, SphereGeometry } from 'three/webgpu';
import type { Vec3 } from '../../src/scene/geometry/MeshBuilder';
import type { Bearing, Figure, Sculptor } from '../../src/people/shape';

const TALL = 1.7;
/** A figure of two plain shapes that walks to where it is told: for trying what a companion does with a body where there are no bodies. `log` keeps what it was told, `path` finds its way. */
export const standIn = (log: Bearing[] = [], path: (from: Vec3, to: Vec3) => readonly Vec3[] | null = (_, to) => [to]): Sculptor => () => {
  const group = new Group(), material = new MeshStandardNodeMaterial({ color: '#cfd6d3', roughness: 0.9, transparent: true }), body = new Mesh(new CapsuleGeometry(0.19, TALL - 0.75, 6, 16), material), head = new Mesh(new SphereGeometry(0.115, 20, 14), material);
  body.position.y = (TALL - 0.75) / 2 + 0.19; head.position.y = TALL - 0.115;
  group.add(body, head);
  const feet: [number, number, number] = [0, 0, 0];
  let there = false, facing = 0, goal: Vec3 = feet, way: Vec3[] = [];
  return Promise.resolve({
    group, height: TALL, get feet() { return feet; }, get facing() { return facing; }, heart: [0, 1.22, 0.26],
    update(seconds: number, bearing: Bearing) {
      log.push({ ...bearing, at: [...bearing.at] });
      const { at: [x, y, z], presence, still, turn } = bearing, walks = there && presence > 0 && !still, before = [...feet, facing].join();
      if (Math.hypot(goal[0] - x, goal[2] - z) > 0.05) { goal = [x, y, z]; way = walks ? [...path([...feet], goal) ?? [goal]] : []; }
      if (!walks) { feet.splice(0, 3, x, y, z); way = []; }
      there = presence > 0;
      for (let left = 1.05 * seconds; left > 0 && way[0];) {
        const [to] = way, off = Math.hypot(to[0] - feet[0], to[1] - feet[1], to[2] - feet[2]), step = Math.min(1, left / Math.max(1e-6, off));
        if (off > 0.05) facing = Math.atan2(to[0] - feet[0], to[2] - feet[2]) * 180 / Math.PI;
        for (const k of [0, 1, 2] as const) feet[k] += (to[k] - feet[k]) * step;
        left -= off;
        if (step === 1) way.shift();
      }
      if (!way.length) facing = turn;
      const moved = before !== [...feet, facing].join() || material.opacity !== presence;
      group.position.set(...feet); group.rotation.y = facing * Math.PI / 180; material.opacity = presence;
      return moved;
    },
    dispose() { group.removeFromParent(); body.geometry.dispose(); head.geometry.dispose(); material.dispose(); },
  } satisfies Figure);
};
