// Live-only dressing for Iyer's guest-session ("One more lap upstairs").
// The real guest-room TV and its existing racing-display.ts image are retained:
// one small vertex-coloured mesh replaces its face during the settled stop.
// Only the car, signs and HUD sample the ORIGINAL map; no new maps or uploads.
// This module is never mounted by the editor/offline random-access renderer.

export const RACING_STOP = { house: 'mesamariposa', family: 'iyer', beat: 'guest-session', room: 'Guest Bedroom' } as const;
const WIDTH = 1024, HEIGHT = 576, FPS = 30;
const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));

type Beat = { id: string; rest: number; t1: number; travel?: [number, number] | null; app?: { id: string } };
export type RacingFrame = {
  /** The Director's existing requestAnimationFrame timestamp, in seconds. */
  seconds: number;
  /** The actual player's clock, including when the tour is paused. */
  clock: number; playing: boolean; active: boolean; seeking?: boolean; flying?: boolean; hidden?: boolean;
};
type Options = {
  THREE: any; scene: any; camera: any; house: string; family: string; beat: Beat;
  reduced: boolean; document?: Document; requestDraw(): void;
};

/** Absolute, repeatable pose. Road bands wrap; sunset settles without a jump back up. */
export function racingScreenPose(seconds: number) {
  const t = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const u = clamp(t / 12);
  return { roadPhase: (t * .46) % 1, sunDrop: 120 * u * u * (3 - 2 * u) };
}

/** Resolve the actual mapped face, including the viewer's merged four-vertex face. */
function findFace(scene: any) {
  const TVs: any[] = [];
  scene.traverse((o: any) => { if (o.userData?.itemType === 'wall-tv' && o.userData.room === RACING_STOP.room) TVs.push(o); });
  if (TVs.length !== 1) return null;
  const faces: any[] = [];
  TVs[0].traverse((o: any) => {
    const m = o.material, g = o.geometry, image = m?.map?.image;
    if (o.isMesh && m?.isMeshBasicMaterial && m.map?.isCanvasTexture && image?.width === WIDTH && image.height === HEIGHT
      && g?.attributes?.position && g.attributes.uv && (g.index?.count ?? g.attributes.position.count) === 6) faces.push(o);
  });
  return faces.length === 1 ? faces[0] : null;
}

// Derive a screen-local affine basis from its real UVs. Batching bakes the
// face into its placement group's coordinates and removes PlaneGeometry's
// parameters; relying on its original width/position would draw off the TV.
function faceBasis(T: any, face: any) {
  const { position: p, uv } = face.geometry.attributes;
  const a = new T.Vector3().fromBufferAttribute(p, 0), u0 = uv.getX(0), v0 = uv.getY(0);
  for (let j = 1; j < p.count; j++) for (let k = j + 1; k < p.count; k++) {
    const du = uv.getX(j) - u0, dv = uv.getY(j) - v0, eu = uv.getX(k) - u0, ev = uv.getY(k) - v0;
    const det = du * ev - eu * dv;
    if (Math.abs(det) < 1e-8) continue;
    const b = new T.Vector3().fromBufferAttribute(p, j).sub(a), c = new T.Vector3().fromBufferAttribute(p, k).sub(a);
    const U = b.clone().multiplyScalar(ev).addScaledVector(c, -dv).divideScalar(det);
    const V = c.clone().multiplyScalar(du).addScaledVector(b, -eu).divideScalar(det);
    const origin = a.clone().addScaledVector(U, -u0).addScaledVector(V, -v0), normal = U.clone().cross(V).normalize();
    for (let i = 0; i < p.count; i++) {
      const wanted = origin.clone().addScaledVector(U, uv.getX(i)).addScaledVector(V, uv.getY(i));
      if (wanted.distanceToSquared(new T.Vector3().fromBufferAttribute(p, i)) > 1e-10) return null;
    }
    if (U.lengthSq() < 1e-8 || V.lengthSq() < 1e-8) return null;
    return { origin, U, V, normal };
  }
  return null;
}

type Point = [number, number];
function illustration(T: any, basis: ReturnType<typeof faceBasis>, map: any) {
  const positions: number[] = [], points: number[] = [], colours: number[] = [], motions: number[] = [], ends: number[] = [], samples: number[] = [];
  const linear = new Map<string, any>();
  function vertex(p: Point, colour: string, motion: number[], end: number, sample: boolean) {
    const c = linear.get(colour) ?? new T.Color(colour); linear.set(colour, c);
    const v = basis.origin.clone().addScaledVector(basis.U, p[0] / WIDTH).addScaledVector(basis.V, 1 - p[1] / HEIGHT).addScaledVector(basis.normal, .0001);
    positions.push(v.x, v.y, v.z); points.push(...p); colours.push(c.r, c.g, c.b); motions.push(...motion); ends.push(end); samples.push(+sample);
  }
  function shape(colour: string, ps: Point[], motion = [0, 0, 0, 0], sample = false) {
    const triangles = T.ShapeUtils.triangulateShape(ps.map(p => new T.Vector2(...p)), []);
    for (let [a, b, c] of triangles) {
      if ((ps[b][0] - ps[a][0]) * (ps[c][1] - ps[a][1]) - (ps[b][1] - ps[a][1]) * (ps[c][0] - ps[a][0]) > 0) [b, c] = [c, b];
      for (const i of [a, b, c]) vertex(ps[i], colour, motion, 0, sample);
    }
  }
  const rect = (colour: string, x: number, y: number, w: number, h: number, sample = false) =>
    shape(colour, [[x,y], [x+w,y], [x+w,y+h], [x,y+h]], undefined, sample);
  function ellipse(colour: string, cx: number, cy: number, rx: number, ry: number, motion = [0,0,0,0], sample = false) {
    shape(colour, Array.from({ length: 48 }, (_, i): Point => [cx + rx * Math.cos(i * Math.PI / 24), cy + ry * Math.sin(i * Math.PI / 24)]), motion, sample);
  }
  // Same composition and colours as the authored racing-display.ts image.
  const sky = [[0, '#282067'], [123.75, '#cc437c'], [275, '#ffb959'], [HEIGHT, '#ffb959']] as const;
  for (let i = 0; i < sky.length - 1; i++) {
    const [top, a] = sky[i], [bottom, b] = sky[i + 1];
    for (const [x,y,c] of [[0,top,a],[WIDTH,bottom,b],[WIDTH,top,a], [0,top,a],[0,bottom,b],[WIDTH,bottom,b]] as [number,number,string][]) vertex([x,y], c, [0,0,0,0], 0, false);
  }
  ellipse('#ffe794', 648, 167, 112, 112, [1,0,0,0]);
  // Sunset stripes are clipped to the disc, and travel with it.
  for (let y = 132; y < 256; y += 24) {
    const bottom = y + (y - 80) / 15;
    const l = (yy: number) => 648 - Math.sqrt(Math.max(0, 112 ** 2 - (yy - 167) ** 2));
    const r = (yy: number) => 1296 - l(yy);
    shape('#ff9260', [[l(y),y], [r(y),y], [r(bottom),bottom], [l(bottom),bottom]], [1,0,0,0]);
  }
  shape('#94416d', [[0,97],[260,182],[384,124],[592,233],[685,217],[827,136],[1024,211],[1024,321],[0,321]]);
  shape('#493063', [[0,105],[119,97],[168,175],[335,211],[383,192],[511,250],[808,229],[915,99],[1024,91],[1024,576],[0,576]]);
  // Asphalt gradient. Overshoots are clipped in the fragment shader to the
  // actual glass, never painted onto the frame, wall or neighbouring props.
  for (const [x,y,c] of [[505,249,'#845377'],[1150,576,'#191938'],[594,249,'#845377'], [505,249,'#845377'],[-140,576,'#191938'],[1150,576,'#191938']] as [number,number,string][]) vertex([x,y], c, [0,0,0,0], 0, false);
  const road = (t: number, side: number, spread: number): Point => [550 - 38*t + side*(44+610*t)*spread, 249+327*t];
  for (const side of [-1, 1]) {
    shape('#fcffed', [road(0,side,1),road(0,side,1.1),road(1,side,1.1),road(1,side,1)]);
    for (const [start,end,colour] of [[1,1.1,'#ff425c'],[.36,.4,'#fcffed']] as [number,number,string][]) {
      for (let i = 0; i < 5; i++) {
        const centre = .1 + i / 5, half = .05;
        const corners = [[start,-half],[end,-half],[end,half],[start,half]];
        for (const j of (side > 0 ? [0,2,1,0,3,2] : [0,1,2,0,2,3])) {
          const [spread,edge] = corners[j], t = clamp(centre + edge) ** 2;
          vertex(road(t,side,spread), colour, [2,side,spread,centre], edge, false);
        }
      }
    }
    // The existing signs' pixels and text stay unmodified.
    for (const d of [0,1,2]) {
      const x = 542 + side * (188 + d * 116), y = 251 + d * 12, s = 1 + d * .5;
      rect('#ffffff', x - 32*s, y - 32*s, 64*s, 64*s, true);
    }
  }
  // Keep every authored foreground pixel (including LAP 2/3 and the car).
  ellipse('#ffffff',512,505,181,24,undefined,true);
  for (const x of [371,600]) rect('#ffffff',x,438,53,74,true);
  shape('#ffffff',[[355,417],[402,390],[444,330],[580,330],[622,390],[669,417],[657,480],[367,480]],undefined,true);
  rect('#ffffff',335,385,354,19,true);
  rect('#ffffff',24,22,280,68,true);
  for (let i = 0; i < 9; i++) rect('#ffffff',748+i*28,36,21,24,true);

  const geometry = new T.BufferGeometry();
  for (const [name, values, size] of [['position',positions,3],['racingPoint',points,2],['color',colours,3],['racingMotion',motions,4],['racingEnd',ends,1],['racingSample',samples,1]] as [string,number[],number][]) {
    geometry.setAttribute(name,new T.Float32BufferAttribute(values,size));
  }
  // The shader clips every fragment to the real face; its correct bounds
  // are the face's corners, rather than the overshooting road vertices.
  geometry.boundingBox = new T.Box3();
  for (const [u,v] of [[0,0],[0,1],[1,0],[1,1]]) geometry.boundingBox.expandByPoint(basis.origin.clone().addScaledVector(basis.U,u).addScaledVector(basis.V,v));
  geometry.boundingBox.expandByScalar(.001); geometry.boundingSphere = geometry.boundingBox.getBoundingSphere(new T.Sphere());
  const material = new T.ShaderMaterial({
    name: 'Iyer racing screen (live only)', toneMapped: false, depthWrite: false,
    uniforms: { uRacingMap: { value: map }, uRoadPhase: { value: 0 }, uSunDrop: { value: 0 },
      uOrigin: { value: basis.origin }, uU: { value: basis.U }, uV: { value: basis.V }, uNormal: { value: basis.normal } },
    vertexShader: `
      uniform float uRoadPhase, uSunDrop;
      uniform vec3 uOrigin, uU, uV, uNormal;
      attribute vec2 racingPoint;
      attribute vec3 color;
      attribute vec4 racingMotion;
      attribute float racingEnd, racingSample;
      varying vec2 vScreenPoint;
      varying vec3 vColour;
      varying float vSample;
      void main() {
        vec2 p = racingPoint;
        if (racingMotion.x == 1.) p.y += uSunDrop;
        if (racingMotion.x == 2.) {
          float t = clamp(fract(racingMotion.w + uRoadPhase) + racingEnd, 0., 1.);
          t *= t;
          p = vec2(550. - 38.*t + racingMotion.y*(44.+610.*t)*racingMotion.z, 249.+327.*t);
        }
        vScreenPoint = p; vColour = color; vSample = racingSample;
        vec3 pos = uOrigin + uU*(p.x/1024.) + uV*(1.-p.y/576.) + uNormal*.0001;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos,1.);
      }`,
    fragmentShader: `
      uniform sampler2D uRacingMap;
      varying vec2 vScreenPoint;
      varying vec3 vColour;
      varying float vSample;
      void main() {
        vec2 uv = vScreenPoint / vec2(1024.,576.);
        if (any(lessThan(uv,vec2(0.))) || any(greaterThan(uv,vec2(1.)))) discard;
        gl_FragColor = vSample > .5 ? texture2D(uRacingMap,vec2(uv.x,1.-uv.y)) : vec4(vColour,1.);
        #include <colorspace_fragment>
      }`,
  });
  return { geometry, material };
}

/** No rAF/timer of its own. The Director supplies time and draw requests. */
export function mountRacingScreen(o: Options) {
  if (o.house !== RACING_STOP.house || o.family !== RACING_STOP.family || o.beat.id !== RACING_STOP.beat || o.beat.app?.id !== 'steam-headless') return null;
  // Reduced motion retains the exact authored still and incurs no GPU work.
  if (o.reduced) return null;
  const face = findFace(o.scene), basis = face && faceBasis(o.THREE,face);
  if (!basis) return null;
  const authored = { geometry: face.geometry, material: face.material };
  let art: ReturnType<typeof illustration> | null = null, disposed = false, installed = false;
  let elapsed = 0, origin: number | null = null, lastFrame = -1, lastSeconds: number | null = null;
  let lastClock: number | null = null, wasPlaying = false, lastCamera: number[] | null = null;
  const doc = o.document;
  const cameraPose = () => [...o.camera.matrixWorld.elements,...o.camera.projectionMatrix.elements];
  const visible = () => { for (let n = face; n; n = n.parent) if (n.visible === false) return false; return true; };
  // Freeze at the last DRAWN phase, not at a later hidden/moving timestamp.
  const freeze = () => { elapsed = Math.max(0,lastFrame) / FPS; origin = null; };
  const onVisibility = () => { freeze(); lastSeconds = null; lastCamera = null; };
  doc?.addEventListener('visibilitychange',onVisibility);
  function restore() {
    if (!installed) return;
    face.geometry = authored.geometry; face.material = authored.material; installed = false; o.requestDraw();
  }
  function reset() {
    if (disposed) return;
    restore(); elapsed = 0; origin = null; lastFrame = -1; lastSeconds = null; lastClock = null; lastCamera = null;
  }
  return {
    tick(f: RacingFrame) {
      if (disposed) return;
      o.camera.updateWorldMatrix(true,false);
      const pose = cameraPose();
      const stable = !!lastCamera && pose.every((v,i) => Math.abs(v - lastCamera[i]) < 1e-10);
      const delta = lastSeconds === null ? 0 : f.seconds - lastSeconds;
      const seek = f.seeking || (lastClock !== null && (f.clock < lastClock - .0001
        || (!f.playing && !wasPlaying && Math.abs(f.clock - lastClock) > .0001)
        || (f.playing && f.clock - lastClock > Math.max(.25,delta*4 + .1))));
      if (seek) reset();
      const on = f.active && !seek && !f.flying && !f.hidden && !doc?.hidden && visible() && stable
        && Number.isFinite(f.seconds) && Number.isFinite(f.clock) && f.clock >= Math.max(o.beat.rest,o.beat.travel?.[1] ?? o.beat.rest) && f.clock < o.beat.t1;
      if (!on || delta < 0 || delta > .25) freeze();
      else {
        origin ??= f.seconds;
        const frame = Math.floor((elapsed + Math.max(0,f.seconds-origin)) * FPS + 1e-8);
        if (!installed || frame !== lastFrame) {
          art ??= illustration(o.THREE,basis,authored.material.map);
          face.geometry = art.geometry; face.material = art.material; installed = true;
          const pose = racingScreenPose(frame / FPS);
          art.material.uniforms.uRoadPhase.value = pose.roadPhase; art.material.uniforms.uSunDrop.value = pose.sunDrop;
          lastFrame = frame; o.requestDraw();
        }
      }
      lastSeconds = f.seconds; lastClock = f.clock; wasPlaying = f.playing; lastCamera = pose;
    },
    freeze,
    reset,
    dispose() {
      if (disposed) return;
      restore(); disposed = true;
      doc?.removeEventListener('visibilitychange',onVisibility);
      art?.geometry.dispose(); art?.material.dispose(); art = null;
    },
  };
}
