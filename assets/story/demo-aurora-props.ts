// Only the demo owns the meshes under these groups. Dispose their buffers and
// materials together, leaving the furniture and the viewer's texture cache alone.
export function dressing(THREE: any, parent: any, name: string, restore: Array<() => void>) {
  const group = new THREE.Group();
  group.name = name;
  parent.add(group);
  restore.push(() => {
    group.removeFromParent();
    group.traverse((o: any) => {
      if (o.isInstancedMesh) o.dispose();
      o.geometry?.dispose();
      o.material?.dispose();
    });
  });
  return group;
}

export function popcorn(THREE: any, table: any, soft: any, restore: Array<() => void>) {
  const group = dressing(THREE, table, 'Aurora · popcorn', restore);
  group.position.set(.33, .401, .115);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(.56, .42), new THREE.MeshBasicMaterial({
    color: 0x1c0e20, transparent: true, opacity: .86, depthWrite: false, map: soft,
  }));
  shadow.rotation.x = -Math.PI / 2;
  group.add(shadow);

  // Foot, belly and rolled lip of a glazed stoneware bowl. The vertical soft
  // specular band slides across its curved face with the light from the film.
  const profile = [[0,0],[.094,0],[.096,.01],[.112,.017],[.15,.045],[.182,.084],
    [.202,.133],[.208,.155],[.21,.167],[.206,.172],[.2,.171],[.194,.155],[.177,.103],[0,.1]];
  // An emissive map reads RGB, not the opacity of the additive pools.
  const band = new THREE.DataTexture(Uint8Array.from({ length: 64 * 4 }, (_, i) =>
    i % 4 === 3 ? 255 : 255 * Math.exp(-(((i >> 2) - 31.5) ** 2) / 144)), 64, 1);
  band.magFilter = THREE.LinearFilter;
  band.repeat.x = 4;
  band.needsUpdate = true;
  restore.push(() => band.dispose());
  const glaze = new THREE.MeshStandardMaterial({
    roughness: .22, emissive: 0x66bfff, emissiveMap: band,
  });
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 56), glaze);
  bowl.rotation.y = Math.PI;
  group.add(bowl);
  const trim = new THREE.MeshStandardMaterial({ color: 0xffd894, roughness: .3 });
  for (const [r, y, w] of [[.207,.165,.005],[.204,.138,.002],[.2,.128,.002]]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(r, w, 6, 56), trim);
    band.rotation.x = Math.PI / 2;
    band.position.y = y;
    group.add(band);
  }

  // One instanced draw for the whole heap. A golden-angle spiral fills each
  // layer. A toasted centre and three differently tilted lobes make a kernel.
  const butter = new THREE.MeshStandardMaterial({ roughness: .86 });
  const spilled = [[-.245,.06], [-.303,.087], [-.406,-.071]];
  const count = 140 + spilled.length;
  const corn = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), butter, count * 4);
  const part = new THREE.Object3D(), tint = new THREE.Color();
  const random = (i: number) => .5 + .5 * Math.sin(i * 71.317 + 42.31);
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996, r = .171 * Math.sqrt((i % 70) / 70);
    const x = i < 140 ? r * Math.cos(a) : spilled[i - 140][0];
    const y = i < 140 ? .169 + .061 * (1 - (r / .171) ** 2) - (i < 70 ? .046 : 0) + .017 * random(i) : .018;
    const z = i < 140 ? r * Math.sin(a) : spilled[i - 140][1];
    for (let j = 0; j < 4; j++) {
      const theta = a + 2.094 * j, size = j ? .015 + .008 * random(i * 4 + j) : .012;
      part.position.set(x + (j ? .013 * Math.sin(theta) : 0), y + (j ? .008 * random(i + j) : 0),
        z + (j ? .013 * Math.cos(theta) : 0));
      part.rotation.set(theta, 2 * a, a + j);
      part.scale.set(size * 1.14, size, size * .89);
      part.updateMatrix();
      corn.setMatrixAt(4 * i + j, part.matrix);
      tint.setHex(j ? 0xffedb1 : 0xb86124).multiplyScalar(.65 + .6 * random(7 * i + j));
      corn.setColorAt(4 * i + j, tint);
    }
  }
  group.add(corn);
  return (light: number, film: number, seconds: number) => {
    const sweep = Math.sin(2.55 * seconds - 2.58);
    glaze.color.setHex(0xba4329).multiplyScalar(.49 + .51 * light);
    band.offset.x = -1.5 + .79 * sweep;
    glaze.emissiveIntensity = film * .61;
    trim.color.setHex(0xffdb96).multiplyScalar(.38 + .62 * light);
    butter.color.setHex(0xfff7e5).multiplyScalar(.34 + .66 * light);
    butter.emissive.setRGB(.15, .22, .42).multiplyScalar(film * (1 - .68 * Math.abs(sweep)));
  };
}

export function wovenThrow(THREE: any, sofa: any, restore: Array<() => void>) {
  const group = dressing(THREE, sofa, 'Aurora · woven throw', restore);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#285565';
  g.fillRect(0, 0, 256, 256);
  for (const x of [22, 31, 50, 202, 221, 230]) {
    g.fillStyle = '#cda67a';
    g.fillRect(x, 0, x === 31 || x === 221 ? 7 : 2, 256);
  }
  for (let y = -16; y < 272; y += 4) {
    g.beginPath();
    for (let x = 0; x <= 256; x += 6) g.lineTo(x, y + (x % 12 ? 4 : 0));
    g.strokeStyle = y % 8 ? '#07233942' : '#ffecd125';
    g.stroke();
  }
  const weave = new THREE.CanvasTexture(canvas);
  weave.colorSpace = THREE.SRGBColorSpace;
  restore.push(() => weave.dispose());
  // Follow the crown of the sofa cushion over the back rail, then drop
  // vertically. The sofa's local +z faces the television.
  const path = new THREE.CatmullRomCurve3([
    [.15,.47,-.11],[.15,.76,-.175],[.13,.835,-.236],[.12,.838,-.31],
    [.105,.798,-.438],[.09,.76,-.49],[.045,.42,-.514],
  ].map(p => new THREE.Vector3(...p)));
  const geo = new THREE.PlaneGeometry(1, 1, 56, 40);
  const { position, uv } = geo.attributes;
  const base = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    path.getPointAt(v, base);
    const fold = .009 * Math.cos(37 * u + 2 * v) + .005 * Math.cos(68 * u - 4 * v);
    position.setXYZ(i, base.x + .105 + .64 * (u - .5), base.y + .014 + fold, base.z - .01 - fold);
  }
  geo.computeVertexNormals();
  const wool = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: weave, roughness: 1 });
  group.add(new THREE.Mesh(geo, wool));
  return (light: number, film: number, seconds: number) => {
    wool.color.setScalar(.25 + .75 * light);
    wool.emissive.setRGB(.021, .084, .24).multiplyScalar(film * (.78 + .22 * Math.cos(seconds * 3)));
  };
}
