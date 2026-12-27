import { CanvasTexture, Sprite, SpriteNodeMaterial, SRGBColorSpace, Vector3 } from 'three/webgpu';
import { texture, toneMappingExposure } from 'three/tsl';
import { calm } from '../../../app/HomeSession';
import { ResourceScope } from '../../../core/ResourceScope';
import type { Talk } from '../../../people/Companions';
import { whiteBalance } from '../../../rendering/toneMapping';
import type { Vec3 } from '../../../scene/geometry/MeshBuilder';
import type { PlanItem } from '../../../scene/plan';
import { h } from '../../../ui/dom';
import { appOf, type AppDemo, type AppStage } from './apps';
import { SeenMesh } from './SeenMesh';
import { ASKED, nameOf } from './things';

/** Rays through the phone's picture for each frame, and how far one is followed, in metres. */
const RAYS = 26, FAR = 9;
/** Seconds that a thing has to be in the picture for its tag, tags at most, and metres between two of the same word. */
const HELD = 0.45, MOST = 14, APART = 1.1;
/** How much of the walls has to be seen before the scan is offered as complete. */
const ENOUGH = 0.72;
/** Metres along the side of a square of the plan. */
const TILE = 0.25;

interface Tagged { item: PlanItem; name: string; at: Vector3; element: HTMLElement; sprite: Sprite | null }

/** Which places of a room are in the picture and in sight: the part of a scan that needs no graphics, for tests as well. */
export function inSight(point: Vector3, size: Vec3, eye: Vector3, hit: (from: Vec3, way: Vec3, far: number) => number | null): boolean {
  const way = point.clone().sub(eye), far = way.length();
  if (far < 0.3 || far > FAR) return false;
  way.divideScalar(far);
  const met = hit(eye.toArray(), way.toArray(), far);
  return met === null || met > far - Math.max(...size) * 0.6 - 0.15;
}

/** Companion Scan: a phone, drawn over the picture, sees a room. Surfaces fill with a mesh, a plan grows, things get tags, and one of them can be asked for. */
export function start({ session, camera, layer, room, label, changed }: AppStage): AppDemo {
  const app = appOf('scan')!, scope = new ResourceScope(), { nav, home } = session, plan = home!.plan, zone = plan.rooms.find((r) => r.id === room)!, { min: low, max: high } = zone.box, { space } = nav.site!;
  const mesh = scope.own(new SeenMesh(session, room)), tags: Tagged[] = [], held = new Map<PlanItem, number>(), things = plan.items.filter((i) => i.zone === room && nameOf(i) !== null);
  const [wide, deep] = [Math.max(1, Math.ceil((high[0] - low[0]) / TILE)), Math.max(1, Math.ceil((high[2] - low[2]) / TILE))], tiles = new Uint8Array(wide * deep), edge = 2 * (wide + deep) - 4;
  const line = h('span', null, 'Scanning'), paper = h('canvas', { width: 336, height: Math.round(336 * Math.min(1.1, Math.max(0.5, deep / wide))) }), screen = h('div', { class: 'scan-screen' }), marks = h('div', { class: 'scan-marks' });
  screen.append(marks, h('div', { class: 'scan-line' }, h('i'), line), h('div', { class: 'scan-plan' }, paper));
  paper.style.cssText = 'display:block;width:100%';
  layer.append(h('div', { class: 'scan', 'aria-hidden': 'true' }, h('div', { class: 'scan-phone' }, screen)));
  let done = false, found: Tagged | null = null, turn = 0, looking = 0, spare = 0, drawn = '', ended = false;
  const p = new Vector3(), way = new Vector3(), eye = new Vector3(), pen = paper.getContext('2d')!;
  const hit = (from: Vec3, to: Vec3, far: number): number | null => space.raycast(from, to, far)?.distance ?? null;

  /** The part of the picture that the phone shows, from -1 to 1. In a headset it is the middle of what is seen. */
  const frame = (): [left: number, bottom: number, right: number, top: number] => {
    if (session.immersive) return [-0.6, -0.6, 0.6, 0.6];
    const r = screen.getBoundingClientRect(), { innerWidth: w, innerHeight: t } = window;
    return [r.left / w * 2 - 1, 1 - r.bottom / t * 2, r.right / w * 2 - 1, 1 - r.top / t * 2];
  };
  /** How much of what surrounds the room has been seen, from 0 to 1. */
  const share = (): number => { let n = 0; for (let i = 0; i < wide; i++) for (let j = 0; j < deep; j++) if ((i === 0 || j === 0 || i === wide - 1 || j === deep - 1) && tiles[j * wide + i]) n++; return n / Math.max(1, edge); };

  const tag = (item: PlanItem): void => {
    const name = nameOf(item)!, at = new Vector3(item.at[0], item.at[1] + Math.max(0.1, item.size[1] * 0.75), item.at[2]);
    if (tags.length >= MOST || tags.some((t) => t.name === name && t.at.distanceTo(at) < APART)) return;
    const element = h('div', { class: 'scan-tag' }, h('span', null, name));
    marks.append(element);
    tags.push({ item, name, at, element, sprite: null });
  };
  /** A tag that stands in the room, for a headset, where nothing can be written on the page. */
  const sprite = (t: Tagged): Sprite => {
    const canvas = document.createElement('canvas'), c = canvas.getContext('2d')!;
    canvas.width = 320; canvas.height = 80;
    c.fillStyle = 'rgb(8 26 34 / .86)'; c.beginPath(); c.roundRect(4, 4, 312, 72, 36); c.fill();
    c.fillStyle = '#fff'; c.font = '600 36px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t.name, 160, 42, 290);
    const map = scope.own(new CanvasTexture(canvas)), material = scope.own(new SpriteNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false })), shown = texture(map);
    map.colorSpace = SRGBColorSpace;
    material.name = 'scan.tag';
    material.colorNode = shown.rgb.div(whiteBalance as never).div((toneMappingExposure as never as typeof shown.r).max(1e-9)) as never;
    material.opacityNode = shown.a;
    const made = new Sprite(material);
    made.position.copy(t.at); made.renderOrder = 5; made.name = 'scan.tag';
    home!.group.add(made);
    home!.probes.excluded.add(made);
    scope.defer(() => { made.removeFromParent(); home!.probes.excluded.delete(made); });
    return made;
  };

  const sketch = (): void => {
    const { width: w, height: t } = paper, scale = Math.min((w - 40) / wide, (t - 40) / deep), x0 = (w - wide * scale) / 2, y0 = (t - deep * scale) / 2, on = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < wide && j < deep && tiles[j * wide + i]! > 0;
    pen.clearRect(0, 0, w, t);
    pen.fillStyle = 'rgb(95 240 210 / .2)'; pen.strokeStyle = '#5ff0d2'; pen.lineWidth = 5; pen.lineCap = 'round';
    pen.beginPath();
    for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) {
      if (!on(i, j)) continue;
      const x = x0 + i * scale, y = y0 + j * scale;
      pen.fillRect(x, y, scale + 0.5, scale + 0.5);
      if (i === 0) { pen.moveTo(x, y); pen.lineTo(x, y + scale); } if (i === wide - 1) { pen.moveTo(x + scale, y); pen.lineTo(x + scale, y + scale); }
      if (j === 0) { pen.moveTo(x, y); pen.lineTo(x + scale, y); } if (j === deep - 1) { pen.moveTo(x, y + scale); pen.lineTo(x + scale, y + scale); }
    }
    pen.stroke();
    const place = (x: number, z: number): [number, number] => [x0 + (x - low[0]) / TILE * scale, y0 + (z - low[2]) / TILE * scale];
    for (const t of tags) { const [x, y] = place(t.at.x, t.at.z); pen.fillStyle = t === found ? '#fff' : '#5ff0d2'; pen.beginPath(); pen.arc(x, y, t === found ? 10 : 6, 0, 7); pen.fill(); }
    const [x, y] = place(eye.x, eye.z), a = Math.atan2(way.z, way.x);
    pen.fillStyle = 'rgb(255 255 255 / .85)'; pen.beginPath(); pen.moveTo(x, y); pen.arc(x, y, 34, a - 0.5, a + 0.5); pen.fill();
  };

  const write = (): void => { line.textContent = done ? `${tags.length} tags` : `Scanning, ${tags.length} ${tags.length === 1 ? 'tag' : 'tags'}`; };
  const finish = (): void => { if (done) return; done = true; turn++; write(); changed(); };

  /** Looks through the phone once. Returns whether anything of the picture is another. */
  const see = (delta: number): boolean => {
    const before = tags.length, [left, bottom, right, top] = frame();
    for (let i = 0; i < RAYS; i++) {
      // Spread evenly, another set each time.
      spare = (spare + 1) % 4096;
      p.set(left + (right - left) * ((spare * 0.7548777) % 1), bottom + (top - bottom) * ((spare * 0.5698403) % 1), 0.5).unproject(camera).sub(eye).normalize();
      const far = hit(eye.toArray(), p.toArray(), FAR);
      if (far === null) continue;
      const at: Vec3 = [eye.x + p.x * far, eye.y + p.y * far, eye.z + p.z * far], x = Math.floor((at[0] - low[0]) / TILE), z = Math.floor((at[2] - low[2]) / TILE);
      if (x < -1 || z < -1 || x > wide || z > deep || at[1] < low[1] - 0.3 || at[1] > high[1] + 0.3) continue;
      mesh.see(at);
      tiles[Math.min(deep - 1, Math.max(0, z)) * wide + Math.min(wide - 1, Math.max(0, x))] = 1;
    }
    for (const item of things) {
      if (tags.some((t) => t.item === item)) continue;
      p.set(item.at[0], item.at[1] + item.size[1] / 2, item.at[2]);
      const seen = p.clone().sub(eye).dot(way) > 0.1 && inSight(p, item.size, eye, hit);
      p.project(camera);
      const inside = seen && p.x > left + 0.05 && p.x < right - 0.05 && p.y > bottom + 0.05 && p.y < top - 0.05, time = inside ? (held.get(item) ?? 0) + delta : 0;
      held.set(item, time);
      if (time > HELD) tag(item);
    }
    if (tags.length !== before) write();
    if (share() > ENOUGH && looking > 8) finish();
    return mesh.update() || tags.length !== before;
  };

  const step = ({ delta }: { delta: number }): boolean => {
    looking += delta;
    camera.updateMatrixWorld();
    eye.setFromMatrixPosition(camera.matrixWorld); camera.getWorldDirection(way);
    const news = done ? false : see(delta);
    if (session.immersive) for (const t of tags) { const s = t.sprite ??= sprite(t), size = Math.max(0.3, t.at.distanceTo(eye) * 0.17) * (t === found ? 1.5 : 1); s.scale.set(size, size / 4, 1); }
    else {
      const r = screen.getBoundingClientRect();
      for (const t of tags) {
        const behind = p.copy(t.at).sub(eye).dot(way) < 0.1;
        p.copy(t.at).project(camera);
        const x = (p.x + 1) / 2 * window.innerWidth - r.left, y = (1 - p.y) / 2 * window.innerHeight - r.top;
        t.element.hidden = behind || x < 0 || y < 0 || x > r.width || y > r.height || !inSight(t.at, t.item.size, eye, hit);
        t.element.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
        t.element.toggleAttribute('data-found', t === found);
      }
    }
    const key = `${tags.length}|${found?.name}|${eye.x.toFixed(1)}|${eye.z.toFixed(1)}|${way.x.toFixed(1)}|${way.z.toFixed(1)}|${done ? 0 : Math.floor(looking * 4)}`;
    if (key !== drawn) { drawn = key; sketch(); }
    return news;
  };
  session.animators.add(step);
  // It goes on looking for as long as it scans, even when nobody moves.
  const lives = (): boolean => !done;
  session.living.add(lives);
  scope.defer(() => { session.animators.delete(step); session.living.delete(lives); });

  /** Turns to a place, or is turned there at once where less motion is asked for. */
  const face = async (x: number, y: number, z: number, seconds: number): Promise<boolean> => { const went = await nav.flyTo(nav.viewer.toArray() as Vec3, [x, y, z], calm() ? 0 : seconds); return went && !ended; };
  /** Once around, for whoever would rather watch. */
  const round = async (): Promise<void> => {
    const mine = ++turn, a = Math.atan2(way.z, way.x);
    for (let k = 1; k <= 6; k++) { const { x, y, z } = nav.viewer; if (!await face(x + Math.cos(a + k * Math.PI / 3), y - 0.16, z + Math.sin(a + k * Math.PI / 3), 1.9) || mine !== turn) return; if (calm()) await new Promise((r) => { setTimeout(r, 900); }); if (mine !== turn) return; }
    nav.setMode('walk');
    finish();
  };
  const find = async (name: string): Promise<void> => {
    const near = tags.filter((t) => t.name === name).sort((a, b) => a.at.distanceTo(nav.viewer) - b.at.distanceTo(nav.viewer))[0];
    if (!near) return;
    found = near; turn++;
    changed();
    if (session.immersive) { session.wake(); return; }
    if (await face(near.at.x, near.at.y, near.at.z, 1.4) && found === near) nav.setMode('walk');
  };
  /** In a headset nobody is turned around: it says where to look. */
  const whereabouts = (at: Vector3): string => { const a = ((Math.atan2(at.z - eye.z, at.x - eye.x) - Math.atan2(way.z, way.x)) * 180 / Math.PI + 540) % 360 - 180; return Math.abs(a) < 30 ? 'In front of you.' : Math.abs(a) > 140 ? 'Behind you.' : a > 0 ? 'To your right.' : 'To your left.'; };
  const asked = (): string[] => [...ASKED.filter((n) => tags.some((t) => t.name === n)), ...new Set(tags.map((t) => t.name))].filter((n, i, all) => all.indexOf(n) === i).slice(0, 3);

  const small = [`${app.status} This is a drawn scene. ${label}`.trim()], link = { href: app.href, label: `About ${app.app}` };
  return {
    get talk(): Talk {
      const base = { name: app.app, whose: zone.name, hue: 172, step: null, small, link };
      if (!done) return { ...base, title: app.title, says: session.immersive ? 'Look around. What you have seen fills with a mesh, and things get tags.' : 'Move the phone around. What it has seen fills with a mesh, and things get tags.', asks: [...(session.immersive ? [] : [{ id: 'try:round', label: 'Turn around for me' }]), { id: 'try:done', label: 'That is enough' }], ways: [] };
      const said = found ? `${session.immersive ? whereabouts(found.at) : 'Here.'} The tag says ${found.name.toLowerCase()}.` : tags.length ? `The scan has ${tags.length === 1 ? 'one tag' : `${tags.length} tags`}. A tag marks a sighting, not a count.` : 'Nothing got a tag yet. Look at the furniture for a moment.';
      return { ...base, title: null, says: said, asks: asked().map((n) => ({ id: `try:find-${n}`, label: n === 'Books' ? 'Where are the books?' : `Where is the ${n === 'Companion Core' ? n : n.toLowerCase()}?` })), ways: [{ id: 'try:again', label: 'Scan again' }] };
    },
    press: (id) => { if (id === 'try:round') void round(); else if (id === 'try:done') { finish(); if (nav.mode === 'guided') nav.setMode('walk'); } else if (id.startsWith('try:find-')) void find(id.slice(9)); },
    dispose: () => { ended = true; turn++; scope.dispose(); if (nav.mode === 'guided') nav.setMode('walk'); session.wake(); },
  };
}
