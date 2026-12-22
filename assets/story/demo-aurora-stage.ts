import { curtains, drawn, ease } from './demo-aurora-curtains.js';
import { auroraFilm } from './demo-aurora-film.js';
import { dressing, popcorn, wovenThrow } from './demo-aurora-props.js';

function falloff(THREE: any) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d')!;
  const glow = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, '#fff');
  glow.addColorStop(.45, 'rgba(255,255,255,.44)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export function stageAurora(THREE: any, room: any[], tv: any, lamps: any[], restore: Array<() => void>) {
  const one = (type: string) => room.find(o => o.userData.itemType === type);
  const table = one('coffee-table'), candles = one('candle-set'), sofa = one('mid-century-sofa');
  const soft = falloff(THREE);
  const film = auroraFilm(THREE);
  const shade = new THREE.DataTexture(new Uint8Array([
    255, 205, 120, 255, 255, 114, 31, 255, 210, 68, 15, 255, 78, 20, 4, 255,
  ]), 1, 4);
  shade.magFilter = THREE.LinearFilter;
  shade.needsUpdate = true;
  restore.push(() => { soft.dispose(); shade.dispose(); film.texture.dispose(); });

  // Use the original pair above the table. Shorten their drops around the
  // ceiling mounts, keeping the lowest rim above the top edge of the picture.
  lamps.sort((a, b) => a.position.x - b.position.x);
  for (const [i, lamp] of lamps.entries()) {
    const base = lamp.position.clone(), scale = lamp.scale.clone();
    lamp.position.x = tv.position.x + .11 + (i ? .48 : -.48);
    lamp.position.z = tv.position.z + 1.49;
    lamp.position.y += .24;
    lamp.scale.y *= .92;
    restore.push(() => { lamp.position.copy(base); lamp.scale.copy(scale); });
  }
  // Reserve the centre sight line for the TV and receiver. The candles and
  // the bowl have separate footprints on the existing coffee table.
  const tray = one('tray-vignette');
  if (tray) {
    const visible = tray.visible;
    tray.visible = false;
    restore.push(() => { tray.visible = visible; });
  }
  if (candles && table) {
    const base = candles.position.clone();
    candles.position.x = table.position.x - .43;
    candles.position.z = table.position.z - .13;
    restore.push(() => candles.position.copy(base));
  }

  // Only edit copies. In the player other rooms can share the same finishes.
  const finishes: Array<(light: number, left: number, right: number) => void> = [];
  const drapes = [];
  const cool = new THREE.Color(.15, .19, .37);
  for (const item of room) {
    const lamp = lamps.indexOf(item);
    item.traverse((mesh: any) => {
      if (mesh.userData.fixtureLight) {
        const intensity = mesh.intensity;
        finishes.push(light => { mesh.intensity = intensity * light; });
        restore.push(() => { mesh.intensity = intensity; });
      }
      if (!mesh.isMesh || !mesh.material?.color || mesh.userData.role === 'drape') return;
      const source = mesh.material;
      const mat = mesh.material = source.clone();
      const night = source.color.clone().multiply(cool);
      const lit = lamp !== -1 && mesh.userData.fixture === 'lamp';
      const cone = lit && mesh.geometry.type === 'CylinderGeometry';
      if (cone) {
        mat.emissive.setHex(0xffffff);
        mat.emissiveMap = shade;
      }
      // The tiny receiver display below the screen needs to survive a phone
      // downsample and the overall reduction in ambient light.
      if (item === tv && mesh.position.y < .3 && source.emissive?.getHex()) {
        mat.emissive.setHex(0x72c7ff);
        mat.emissiveIntensity = 2.6;
      }
      finishes.push((light, left, right) => {
        mat.color.copy(night).lerp(source.color, light);
        if (cone) mat.color.multiplyScalar(.34);
        if (item === tv) mat.color.multiplyScalar(1.27);
        if (item === table) mat.color.multiplyScalar(.77);
        if (lit) mat.emissiveIntensity = (cone ? 2.05 : 6) * (lamp ? right : left);
        if (mat.envMapIntensity != null) mat.envMapIntensity = source.envMapIntensity * (.18 + .82 * light);
      });
      restore.push(() => { mesh.material = source; mat.dispose(); });
    });
    if (item.userData.itemType === 'curtains') {
      const behindTV = item.position.distanceTo(tv.position) < 1;
      const draw = curtains(THREE, item, behindTV, restore);
      if (draw) drapes.push(draw);
    }
  }

  function pool(parent: any, w: number, h: number, x: number, y: number, z: number, color: number, flat = false) {
    const mat = new THREE.MeshBasicMaterial({
      map: soft, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    if (flat) m.rotation.x = -Math.PI / 2;
    parent.add(m);
    return mat;
  }

  const stand = dressing(THREE, tv, 'Aurora · cinema', restore);
  // Window trim shares a batch with the exterior. Tint just the inside face
  // behind the deepest valley in the folds, clear of the stand and the glass.
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 3),
    new THREE.MeshBasicMaterial({ color: 0x282749, transparent: true, depthWrite: false }));
  wall.position.set(-.3, 1.5, -.322);
  stand.add(wall);
  const daylight = pool(stand, 3.8, 3.2, -.43, 1.94, -.32, 0xffd197);

  // A wider panel on the stand's existing foot. Keep the original receiver,
  // including its lit display. No planes in front of the playing surface.
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.46, .827, .032),
    new THREE.MeshStandardMaterial({ color: 0x101323, roughness: .28, metalness: .46 }));
  bezel.position.set(0, .9735, .016);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.416, .7965),
    new THREE.MeshBasicMaterial({ map: film.texture, toneMapped: false }));
  screen.position.set(0, .9735, .033);
  stand.add(bezel, screen);
  const bounce = pool(stand, 2.66, 1.88, 0, 1, -.109, 0x4c89ff);
  const shelf = pool(stand, 1.81, .37, 0, .512, .032, 0x649dff, true);
  const receiver = pool(stand, .36, .147, -.06, .18, .157, 0x458aff);
  const rug = pool(stand, 2.95, 1.81, 0, .015, .98, 0xffad50, true);
  const glows = lamps.map(lamp => {
    const group = dressing(THREE, lamp, 'Aurora · pendant', restore);
    const brass = new THREE.MeshStandardMaterial({ color: 0xe2a357, roughness: .32, metalness: .52 });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.198, .005, 6, 48), brass);
    rim.position.y = 1.25;
    rim.rotation.x = Math.PI / 2;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.039, .061, .037, 24), brass);
    cap.position.y = 1.488;
    const diffuser = new THREE.Mesh(new THREE.CircleGeometry(.195, 40),
      new THREE.MeshBasicMaterial({ color: 0xffb250, side: THREE.DoubleSide }));
    diffuser.position.y = 1.254;
    diffuser.rotation.x = Math.PI / 2;
    group.add(rim, cap, diffuser);
    const glow = pool(group, 1.2, 1.02, 0, 1.28, -.21, 0xffa451);
    return (level: number) => {
      glow.opacity = .7 * level;
      diffuser.material.color.setRGB(1, .56, .19).multiplyScalar(.55 + 2.5 * level);
    };
  });
  const firelight = candles && pool(dressing(THREE, candles, 'Aurora · candlelight', restore),
    .61, .41, 0, .19, .085, 0xff8c30);
  const top = table && dressing(THREE, table, 'Aurora · table light', restore);
  const warm = top && pool(top, .89, .66, -.205, .403, -.024, 0xffad53, true);
  const blue = top && pool(top, .96, .67, .17, .403, -.032, 0x5d9cff, true);
  const bowl = table && popcorn(THREE, table, soft, restore);
  const blanket = sofa && wovenThrow(THREE, sofa, restore);

  // Local time zero is the tap at 1.5 s. Curtain stops at 4 s, dimmers
  // follow one another, then the first frame lights the furniture before 7 s.
  return (time: number) => {
    const open = 1 - drawn(time - .1);
    const left = 1 - .9 * ease(2.5, 3.55, time);
    const right = 1 - .9 * ease(3.13, 4.28, time);
    const light = .55 * open + .225 * (left + right);
    const power = ease(4.23, 4.72, time);
    const seconds = Math.max(0, time - 4.23);
    const spill = power * (.91 + .09 * Math.cos(seconds * 3));
    for (const update of finishes) update(light, left, right);
    for (const update of drapes) update(time, open, left, right, power, seconds);
    film.paint(open, left, right, power, seconds);
    wall.material.opacity = .92 * (1 - open);
    daylight.opacity = .36 * open;
    glows[0](left);
    glows[1](right);
    rug.opacity = .18 * (left + right) + .31 * (1 - open);
    bounce.opacity = .72 * spill;
    shelf.opacity = .71 * spill;
    receiver.opacity = .14 + .31 * spill;
    if (firelight) firelight.opacity = .11 + .3 * (1 - light);
    if (warm) warm.opacity = .33 * left + .17;
    if (blue) blue.opacity = .39 * spill;
    bowl?.(light, power, seconds);
    blanket?.(light, power, seconds);
  };
}
