// Draws the test house as plain boxes and floors, so walking and headsets can be tried without a generated home.
import { BoxGeometry, BufferGeometry, Color, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, HemisphereLight, Mesh, MeshStandardNodeMaterial, PlaneGeometry, Scene, Shape, ShapeGeometry, type Object3D } from 'three/webgpu';
import { positionWorld, float, fract, step, max, vec3, mix } from 'three/tsl';
import { heightOf } from '../src/navigation/WalkSpace';
import { testHouse } from './navigate.fixture';

export function drawTestHouse(scene: Scene): { plan: ReturnType<typeof testHouse> & { openings: never[] }; group: Group; landscape: Group; ground(x: number, z: number): number } {
  const house = testHouse(), group = new Group(), landscape = new Group(), batch = (kind: string): object => ({ zone: 'x', kind, finish: 'paint' });
  // Exposure is set for a sunlit garden of 20 000 lux; the light levels here only have to look right at that setting.
  scene.background = new Color(0x9fc4e8).multiplyScalar(4);
  const sun = new DirectionalLight(0xfff2dd, 14), sky = new HemisphereLight(0xcfe4ff, 0x8a7f6c, 9);
  sun.position.set(-8, 14, 10);
  landscape.add(sun, sky);
  const add = (geometry: BufferGeometry, color: number, kind: string, grid = false, parent: Object3D = group): void => {
    const material = new MeshStandardNodeMaterial({ color, roughness: 0.85, side: DoubleSide });
    // One metre squares, to judge distances by.
    if (grid) { const line = max(step(0.97, fract(positionWorld.x)), step(0.97, fract(positionWorld.z))); material.colorNode = mix(vec3(new Color(color).r, new Color(color).g, new Color(color).b), vec3(0.25), line.mul(float(0.5))); }
    const mesh = new Mesh(geometry, material);
    mesh.userData.batch = batch(kind);
    parent.add(mesh);
  };
  for (const { min, max: m } of house.colliders) {
    const tall = m[1] - min[1] > 2.3, thin = Math.min(m[0] - min[0], m[2] - min[2]) < 0.31;
    add(new BoxGeometry(m[0] - min[0], m[1] - min[1], m[2] - min[2]).translate((m[0] + min[0]) / 2, (m[1] + min[1]) / 2, (m[2] + min[2]) / 2), tall && thin ? 0xe9e4da : thin ? 0xb9ad98 : 0x8b5e3c, 'wall');
  }
  for (const w of house.walkable) {
    const { x, z, w: wide, d } = w.rect, corners = [[x, z], [x + wide, z], [x + wide, z + d], [x, z + d]] as const, geometry = new BufferGeometry(), lawn = !w.rise && w.y === -0.8;
    geometry.setAttribute('position', new Float32BufferAttribute(corners.flatMap(([px, pz]) => [px, heightOf(w, px, pz) - (w.rise ? 0.005 : 0.002), pz]), 3));
    geometry.setIndex([0, 2, 1, 0, 3, 2]);
    geometry.computeVertexNormals();
    add(geometry, lawn ? 0x5d7f45 : w.rise ? 0xc58f55 : w.y < 0 ? 0xb7b0a4 : 0xa9794f, 'floor', !w.rise, lawn ? landscape : group);
  }
  for (const { outline, surface } of house.waters) {
    const shape = new Shape();
    outline.forEach(([x, z], i) => (i ? shape.lineTo(x, -z) : shape.moveTo(x, -z)));
    add(new ShapeGeometry(shape).rotateX(-Math.PI / 2).translate(0, surface + 0.06, 0), 0x2f7f9f, 'water');
  }
  add(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2).translate(0, -0.85, 0), 0x6f8a52, 'ground', true, landscape);
  group.add(landscape);
  scene.add(group);
  return { plan: { ...house, openings: [] }, group, landscape, ground: () => -0.8 };
}
