// Passed by value to Playwright. The scene is disposable, isolated from the live viewer.
// The same geometry, printed textures and scene control functions drive the public demos.
export async function stageStory({ id, fps, res }: { id: string; fps: number; res: string }) {
  const w = window as any, THREE = w.__THREE;
  const { house, scene, presets, renderer } = w.__houseDebug();
  const { hero } = house.anchors;
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const ease = (a: number, b: number, s: number) => {
    const u = Math.min(1, Math.max(0, (s - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const parts = (kind: string) => house.anchors.placed.filter((part: any) => part.userData.itemType === kind);
  const one = (objects: any[]) => {
    if (objects.length !== 1) throw Error('Expected a single scene target for ' + id + ', found ' + objects.length);
    return objects[0];
  };
  const api = { THREE, scene, camera: null, canvas: null };
  const body = document.createElement('div');
  const ctx = { api, body, house, signal: new AbortController().signal, draw() {}, status() {} };
  const mod = (name: string) => import('./assets/story/demo-' + name + '.js');
  const story = (await import('./assets/story/' + 'uncloud.js')).stories[id];
  let record: any, movie: any, wave: number[], deck: any;
  if (id === 'lakecabin') {
    const lake = await mod('lake');
    lake.lakeProp(ctx); lake.lake(ctx);
    deck = scene.getObjectByName('lake-deck-camera-head').getWorldPosition(v(0,0,0));
  } else if (id === 'studio-loft') {
    const print = await mod('loft');
    print.loftProp(ctx); print.loft(ctx);
  } else if (id === 'mesamariposa') {
    const vinyl = await mod('vinyl');
    record = vinyl.mountRecord(ctx);
    if (!record) throw Error('Missing record');
    const pcm = vinyl.recording();
    wave = Array.from({length: 96}, (_, i) => Math.max(...pcm.slice(i*1500, (i+1)*1500).map(Math.abs)));
  } else if (id === 'seraphine') {
    (await mod('receipts')).receiptsDemo(ctx);
    body.querySelector('button')!.click();
  }
  // A soft photographic fill for the piano lacquer, platter and charcoal case.
  const fill = new THREE.DirectionalLight(0xfff5e4, 1);
  scene.add(fill, fill.target);
  // A strip of reflected light defines the charcoal lid against Aurora's white desk.
  const edge = new THREE.DirectionalLight(0xd1eaff, 0);
  if (id === 'aurora' || id === 'seraphine') scene.add(edge, edge.target);
  const set = (eye: any, target: any, fov: number) => ({ eye, target, fov });
  function pose(t: number) {
    // Cut on the action. Do not spline through walls, desks or ceilings between rooms.
    const a = ease(-.7, 3.3, t), b = ease(1, 9.7, t), c = ease(8.7, 11.8, t);
    if (t >= 9) {
      const [fx, fz] = hero.fwd;
      const front = v(fx, 0, fz), side = v(fz, 0, -fx);
      const core = v(hero.x, (hero.coreBox[1] + hero.coreBox[4]) / 2, hero.z);
      const eye = core.clone().addScaledVector(front, .79 - .117*c).addScaledVector(side, .22 - .135*c);
      eye.y += .286 - .111*c;
      return set(eye, core.add(v(0,-.033,0)), 50);
    }
    switch (id) {
      case 'aurora': {
        const tv = one(parts('tv-stand').filter(o => o.userData.room === 'Living'));
        const at = (x: number, y: number, z: number) => tv.localToWorld(v(x,y,z));
        if (t < 6.5) return set(at(.39 + .19*b,1.19,4.79-.45*b),at(0,.88,0),74);
        return set(at(.25-.18*b,1.02,2.96-.50*b),at(.03,.75,0),55);
      }
      case 'lakecabin': {
        const at = (x: number, y: number, z: number) => deck.clone().add(v(x,y,z));
        if (t < 2.5) return set(at(5.7-.8*a,1.5-.6*a,-3.8+.1*a),at(-.75,-.45,.85),54);
        return set(at(1.63-.62*b,.48-.38*b,-1.19+.32*b),at(0,-.20,.05),53);
      }
      case 'mesamariposa': {
        const p = one(parts('record-player'));
        const at = (x: number, y: number, z: number) => p.localToWorld(v(x,y,z));
        return t < 2.5 ? set(at(-.44+.26*a,.77,.92-.12*a),at(.09,-.025,0),52)
          : set(at(-.27+.38*b,.89-.17*b,.53-.25*b),at(-.02,.05,.045),53);
      }
      case 'studio-loft': {
        const p = scene.getObjectByName('loft-print');
        const at = (x: number, y: number, z: number) => p.localToWorld(v(x,y,z));
        return t < 2.5 ? set(at(.88-.42*a,1.12-.49*a,4.47-.50*a),at(.03,-.24,0),58)
          : set(at(-.33+.58*b,.35-.32*b,3.95-.35*b),at(0,-.235,0),54);
      }
      case 'seraphine': {
        const p = one(parts('grand-piano'));
        const at = (x: number, y: number, z: number) => p.localToWorld(v(x,y,z));
        return t < 2.5 ? set(at(-2.45+.52*a,1.92,1.45-.23*a),at(0,.78,0),66)
          : set(at(-1.25+1.48*b,1.78-.36*b,1.75),at(-.31+.44*b,.69,.71),61);
      }
      default: throw Error(id);
    }
  }
  const key = 'house:' + id + ':uncloud', duration = 12;
  const shots = [0, 2, 4, 6, 8, 10, 12].map(pose);
  presets[key] = { type: 'uncloud', name: 'Uncloud', duration, closed: false, dressing: { walls: 'up', roof: 'on' },
    eyePoints: shots.map(p => p.eye), targetPoints: shots.map(p => p.target),
    frameAt: (s: number) => ({ s, ...pose(Math.round(s * (duration * fps - 1)) / fps) }) };
  const settings = { shot: 'uncloud', aspect: '9:16', fps, res };
  const info = w.__houseRenderBegin(settings);
  api.camera = w.__houseDebug().camera;
  if (id === 'aurora') {
    movie = (await mod('aurora')).aurora(ctx);
    if (!movie.pose) throw Error('Missing living room lights');
  }
  await w.__houseComposerWarm(settings);
  const labels = Array.from(body.querySelectorAll('summary'), d => d.querySelector('time')!.textContent);
  const samples = Array.from(body.querySelectorAll('.ci-demo-loft button'), d => d.textContent);
  Object.assign(w, { __uncloud: { id, info, story, body, wave, labels, samples, ease, scene, renderer, draw(i: number) {
    const t = i / fps;
    if (movie) movie.pose((t - 2.5) / 1.25);
    if (record) record.spin(Math.max(0, t - 3.8));
    if (samples.length) (body.querySelectorAll('.ci-demo-loft button')[t < 4.5 ? 0 : t < 6.5 ? 1 : 2] as HTMLButtonElement).click();
    const { eye, target } = pose(t);
    fill.position.copy(eye).add(v(0, .35, 0));
    fill.target.position.copy(target);
    fill.intensity = t >= 9 ? (id === 'aurora' ? 4.3 : .68) : id === 'aurora' ? .06 : id === 'seraphine' ? 1.35 : .53;
    if (t >= 9 && id === 'aurora') {
      const normal = v(hero.fwd[0], 0, hero.fwd[1]);
      const reflected = target.clone().sub(eye).reflect(normal);
      fill.position.copy(target).add(reflected);
      fill.intensity = 2.6;
      edge.position.copy(target).add(target.clone().sub(eye).reflect(v(0,1,0)));
      edge.target.position.copy(target);
      edge.intensity = .53;
    } else if (id === 'seraphine') {
      edge.intensity = t < 9 ? 2.2 : 0;
      edge.position.copy(target).add(v(.5, .84, -.65));
      edge.target.position.copy(target);
    }
    w.__houseRenderFrames(i, 1, null);
    return renderer.domElement;
  }}});
  return info;
}
