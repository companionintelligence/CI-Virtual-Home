import { ArrayCamera, Euler, Group, PerspectiveCamera, Quaternion, Vector3, type Scene, type WebGPURenderer } from 'three/webgpu';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openFixture, STOREY, testHouse } from '../sandbox/navigate.fixture';
import type { NavigationController, Opened } from '../src/navigation/NavigationController';
import { Site, type NavigablePlan } from '../src/navigation/Site';
import type { Vec3 } from '../src/scene/geometry/MeshBuilder';
import type { HomeViewMode } from '../src/scene/OpenHome';
import { aim, SnapTurn } from '../src/xr/aim';
import type { Fade } from '../src/xr/Fade';
import { FramePacer } from '../src/xr/FramePacer';
import { LocomotionController } from '../src/xr/LocomotionController';
import { buttonAt, dialoguePitch, layoutDock, layoutPanel, TARGET, TEXT, wrap, type Measure } from '../src/xr/panelLayout';
import { Pointers, type Pointer } from '../src/xr/Pointers';
import { QuayPanel } from '../src/xr/quayPanel';
import { headingOfGaze, Rig } from '../src/xr/Rig';
import { Tabletop } from '../src/xr/Tabletop';
import { XRManager, type XRHooks } from '../src/xr/XRManager';

const house = testHouse(), site = new Site({ ...house, openings: [] } as unknown as NavigablePlan, () => -0.8), HEAD: Vec3 = [4, 1.65, 4];
const unit = (x: number, y: number, z: number): Vec3 => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const gaze = (yaw: number, pitch = 0): Quaternion => new Quaternion().setFromEuler(new Euler(pitch, yaw, 0, 'YXZ'));

/** A frame of a headset whose eyes are here in the real room. */
function seen(at: Vector3, look: Quaternion, eyes = 0.064): XRFrame {
  const view = (side: number): object => ({ transform: { matrix: new Float32Array(new Group().matrix.compose(new Vector3(side * eyes / 2, 0, 0).applyQuaternion(look).add(at), look, new Vector3(1, 1, 1)).elements) } });
  return { getViewerPose: () => ({ transform: { position: at, orientation: look }, views: [view(-1), view(1)] }) } as unknown as XRFrame;
}
const space = {} as XRReferenceSpace, cameras = (): ArrayCamera => new ArrayCamera([new PerspectiveCamera(), new PerspectiveCamera()]);
function worn(at = new Vector3(0.3, 1.62, -0.4), look = gaze(0.5), knowsFloor = true): Rig { const rig = new Rig(new PerspectiveCamera(), knowsFloor); rig.read(seen(at, look), space, cameras()); return rig; }

describe('Lantern Quay in the headset', () => {
  const base = { title: 'The house', rows: [{ items: [{ id: 'room:1', label: 'Kitchen' }] }] };
  const choices = ['Talk', 'Ask about the boat', 'Meet', 'Help', 'Decline', 'Upstairs', 'Hint'].map((label) => ({ label, id: 'choice:' + label }));
  it('keeps the resident visible while replies, gaze controls and the way out fit above them', () => {
    const panel = new QuayPanel(), measure: Measure = (text, size) => text.length * size * 0.55;
    const dialogue = panel.content(base, 'The empty hook', choices);
    expect(dialogue.clearSpeaker).toBe(true);
    for (const target of Object.values(TARGET)) {
      const sheet = layoutPanel({ ...dialogue, corner: { id: 'xr:exit', label: 'Exit VR' } }, target, measure);
      const pitch = dialoguePitch(sheet.height);
      expect(pitch - sheet.height / 2).toBeGreaterThanOrEqual(4.9);
      expect(pitch + sheet.height / 2).toBeLessThanOrEqual(39);
      for (const b of sheet.buttons) expect(buttonAt(sheet, b.x + b.w / 2, b.y + b.h / 2)?.item.id).toBe(b.item.disabled ? undefined : b.item.id);
    }
    expect(dialoguePitch(40) + 20).toBeLessThanOrEqual(39);
    panel.press('quay:home', vi.fn());
    expect(panel.content(base, 'Dock', choices).clearSpeaker).toBeUndefined();
  });
  it('reaches every action, ignores stale presses and keeps the home controls available', () => {
    const panel = new QuayPanel(), run = vi.fn(), show = () => panel.content(base, 'Dock', choices);
    for (let i = 0; i < 3; i++) {
      const page = show();
      expect(page.title).toContain(`${i + 1}/3`);
      for (const item of page.rows[0]!.items) expect(panel.press(item.id, run)).toBe(true);
      panel.press('quay:next', run);
    }
    panel.press('quay:act:choice:Help', run);
    expect(run.mock.calls.flat()).toEqual(choices.map(({ id }) => id));
    panel.press('quay:home', run);
    expect(show().rows.at(-1)).toEqual(base.rows[0]);
    expect(panel.press('room:1', run)).toBe(false);
    panel.press('quay:story', run);
    expect(show().title).toContain('3/3');
    expect(panel.content(base, 'Dock', choices.slice(0, 2)).rows[0]!.items[0]!.label).toBe('Talk');
  });
  it('keeps boundaries between labels and values when the XR caption wraps', () => {
    const panel = new QuayPanel();
    const result = panel.content(base, 'Brief', choices, 'Kept out\nNames and addresses\n\nSample draft\nTake the market road.');
    expect(result.caption).toBe('Kept out · Names and addresses · Sample draft · Take the market road.');
  });

  it('keeps a long reply readable across menu refreshes, starting a new one at the beginning', () => {
    const panel = new QuayPanel(), reply = 'The quay was busy when the first ferry came. '.repeat(6) + 'Then it went quiet.';
    const read = () => panel.content(base, 'Dock', choices, reply);
    const heard = [read().caption];
    for (let i = 0; i < 8 && read().dock?.[0]?.label === 'Read on'; i++) {
      panel.press(read().dock![0]!.id, vi.fn());
      heard.push(read().caption);
    }
    expect(heard.join(' ')).toBe(reply);
    expect(panel.content(base, 'Dock', choices, 'Come and see.').caption).toBe('Come and see.');
  });
});

describe('pointing at a place', () => {
  it('leads to the floor, from a controller in a curve and from a pinch straight on', () => {
    for (const thrown of [true, false]) {
      const { place, points, end } = aim(site, HEAD, [4.2, 1.3, 3.8], unit(-0.2, -0.45, -1), thrown);
      expect(place).not.toBeNull(); expect(place![1]).toBe(0); expect(site.space.canStand(place![0], place![2], 0)).toBe(true);
      expect(points[0]).toEqual([4.2, 1.3, 3.8]); expect(points.at(-1)).toEqual(end); expect(points.length > 3).toBe(thrown);
    }
  });
  it('leads in front of a wall near its foot, and nowhere from higher up, the ceiling or the sky', () => {
    const wall = aim(site, HEAD, [4, 1.2, 3.4], unit(0, -0.1, -1), false);
    expect(wall.end![2]).toBeCloseTo(0.15); expect(wall.place![2]).toBeGreaterThan(0.38); expect(wall.points.at(-1)).toEqual(wall.place);
    expect(aim(site, HEAD, [4, 1.5, 3.4], unit(0, 0.3, -1), false).place).toBeNull(); expect(aim(site, HEAD, [4, 1.3, 3.8], [0, 1, 0], true).place).toBeNull();
    expect(aim(site, [-5, 0.85, 17], [-5, 0.5, 16.8], unit(-0.4, 0.8, 1), true)).toMatchObject({ place: null, end: null });
  });
  it('never leads through a wall the hand has gone through, into water, or to where one stands', () => {
    expect(aim(site, [7, 1.65, 2.5], [7.9, 1.3, 2.5], unit(1, -1, 0), true).place).toBeNull();
    expect(aim(site, [9.5, 1.6, 6.5], [9.5, 1.3, 6.6], unit(0, -1.2, 1), false).place).toBeNull();
    expect(aim(site, HEAD, [4, 1.3, 3.9], unit(0, -1, -0.05), false).place).toBeNull();
  });
  it('reaches from an upper floor down to a lower one', () => {
    const { place } = aim(site, [4, STOREY + 1.65, 7], [4, STOREY + 1.3, 7.2], unit(0, 0.1, 1), true);
    expect(place![1]).toBeLessThan(0); expect(place![2]).toBeGreaterThan(9);
  });
  it('turns once for each push to the side', () => {
    const turn = new SnapTurn();
    expect([turn.read(1, 0, 0), turn.read(1, 0, 1), turn.read(0.5, 0, 1.1), turn.read(1, 0, 1.2), turn.read(0, 0, 1.3), turn.read(-1, 0, 1.4), turn.read(0, 0, 1.45), turn.read(-1, 0, 1.5), turn.read(-1, 0, 1.8), turn.read(0, 0, 2), turn.read(0.8, 0.8, 3)]).toEqual([-1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0]);
  });
});

describe('Rig', () => {
  it('puts the wearer where they belong, wherever they stand in the room, and turns them about their head', () => {
    const rig = worn();
    rig.place([4, 3.2, 5], 1.1);
    expect(rig.feet.map((v) => +v.toFixed(6))).toEqual([4, 3.2, 5]); expect(rig.heading).toBeCloseTo(1.1); expect(rig.head.y).toBeCloseTo(3.2 + 1.62);
    const before = rig.head.clone();
    rig.turn(Math.PI / 6);
    expect(rig.head.distanceTo(before)).toBeLessThan(1e-9); expect(rig.heading).toBeCloseTo(1.1 + Math.PI / 6);
    // A step in the room is a step in the home, turned the same way.
    rig.read(seen(new Vector3(0.3, 1.62, -0.4).add(new Vector3(-Math.sin(0.5), 0, -Math.cos(0.5))), gaze(0.5)), space, cameras());
    expect(rig.head.x - before.x).toBeCloseTo(-Math.sin(rig.heading)); expect(rig.head.z - before.z).toBeCloseTo(-Math.cos(rig.heading));
  });
  it('gives those a floor whose headset knows none', () => { const rig = worn(new Vector3(0, 0, 0), gaze(0), false); rig.place([1, 2, 3], 0); expect(rig.head.y).toBeCloseTo(3.6); expect(rig.height).toBeCloseTo(1.6); });
  it('holds the home as a model: the eyes move further, and a point of it stays where it was put', () => {
    const rig = worn(), eyes = cameras(), at = new Vector3(0.2, 0.9, -1.5), look = new Vector3(0.3, 1.62, -0.4);
    rig.hold([7, -0.8, 3], at, 0.7, 20);
    for (const p of [look, new Vector3(-0.6, 1.4, 0.2)]) {
      rig.read(seen(p, gaze(0.5)), space, eyes);
      const home = rig.toRoom(new Vector3(7, -0.8, 3));
      expect(home.distanceTo(at)).toBeLessThan(1e-6);
      // Half of 64 mm, times the scale, to either side.
      expect(eyes.cameras[0]!.matrix.elements[12]).toBeCloseTo((p.x - 0.032 * Math.cos(0.5)) * 20, 3);
      expect(rig.head.distanceTo(rig.toWorld(p.clone()))).toBeLessThan(1e-6);
    }
  });
  it('knows which way a head faces that looks at the floor or the ceiling', () => { for (const pitch of [-1.5, -1.2, 0, 1.2, 1.5]) expect(headingOfGaze(gaze(0.8, pitch)), `${pitch}`).toBeCloseTo(0.8); });
});

describe('the model on the table', () => {
  const holding = (): Pointer => ({ kind: 'controller', origin: new Vector3(0.4, 1.3, -0.5), direction: new Vector3(), source: null, tracked: true, pressed: true, stick: null });
  it('stands in front of the wearer, and can be carried but not into the floor', () => {
    const rig = worn(), table = new Tabletop(rig, site), hand = holding();
    table.set();
    const middle = (): Vector3 => rig.toRoom(new Vector3(7, -0.8, 3)), first = middle(), ahead = first.clone().sub(rig.local);
    expect(first.y).toBeGreaterThan(0.6); expect(first.y).toBeLessThan(1.1); expect(Math.hypot(ahead.x, ahead.z)).toBeCloseTo(1.2); expect(headingOfGaze(gaze(0.5))).toBeCloseTo(Math.atan2(-ahead.x, -ahead.z));
    hand.direction.copy(first).sub(hand.origin).normalize();
    expect(table.grab(hand)).toBe(true); hand.origin.x += 0.02; table.update(0.016, [hand]); expect(middle().x).toBeCloseTo(first.x);
    // It comes along without a jump, and soon is where the hand has it.
    hand.origin.x += 0.28; table.update(0.016, [hand]); expect(middle().x - first.x).toBeLessThan(0.12); for (let i = 0; i < 30; i++) table.update(0.016, [hand]);
    expect(middle().x - first.x).toBeCloseTo(0.3, 2); hand.origin.y -= 5; table.update(0.016, [hand]); expect(middle().y).toBeCloseTo(0.02);
    table.drop(hand); hand.direction.negate(); expect(table.grab(hand)).toBe(false);
    for (let i = 0; i < 400; i++) table.update(0.05, [{ ...hand, stick: { x: 0, y: 1 } }]);
    expect(14 / rig.scale).toBeCloseTo(3);
  });

  /** A model whose roof is held by a hand, and what it was opened to. */
  function held(mode: HomeViewMode = 'whole', storeys = 3) {
    const rig = worn(), log: string[] = [], lid = { opened: mode === 'whole' ? null : openFixture(house, { mode }) as Opened | null, open: (way: HomeViewMode): void => { log.push(way); lid.opened = way === 'whole' ? null : openFixture(house, { mode: way }); } };
    const table = new Tabletop(rig, new Site({ ...house, storeys: house.storeys.slice(0, storeys), openings: [] } as unknown as NavigablePlan, () => -0.8), lid), hand = holding();
    table.set();
    const at = (x: number, y: number, z: number): Vector3 => rig.toRoom(new Vector3(x, y, z)), aimAt = (p: Vector3): void => { hand.direction.copy(p).sub(hand.origin).normalize(); };
    aimAt(at(7, mode === 'floors' ? 17 : 9.4, 3));
    return { rig, log, lid, table, hand, at, aimAt, wait: (seconds: number) => { for (let t = 0; t < seconds; t += 0.02) table.update(0.02, [hand]); }, lift: (by: number) => { for (let i = 0; i < 10; i++) { hand.origin.y += by / 10; table.update(0.02, [hand]); } } };
  }

  it('opens by its roof, one step after another, and closes the same way', () => {
    const { log, table, hand, at, lift, wait } = held(), stood = at(7, -0.8, 3);
    expect(table.grab(hand)).toBe(true); lift(0.04); expect(log).toEqual([]);
    lift(0.03); expect(log).toEqual(['dollhouse']); lift(0.12); expect(log).toEqual(['dollhouse', 'floors']); lift(0.4); expect(log).toHaveLength(2);
    lift(-0.4); lift(-0.05); expect(log.at(-1)).toBe('dollhouse'); lift(-0.12); expect(log).toEqual(['dollhouse', 'floors', 'dollhouse', 'whole']);
    wait(3); expect(at(7, -0.8, 3).distanceTo(stood)).toBeLessThan(1e-4); expect(table.drop(hand)).toBeNull();
  });
  it('goes on from the view it has, and knows a home of one storey', () => {
    const cut = held('cut'); cut.table.grab(cut.hand); cut.lift(-0.08); expect(cut.log).toEqual(['whole']);
    const apart = held('floors'); apart.table.grab(apart.hand); apart.lift(-0.08); apart.lift(-0.12); expect(apart.log).toEqual(['dollhouse', 'whole']);
    const low = held('whole', 1); low.table.grab(low.hand); low.lift(0.5); expect(low.log).toEqual(['dollhouse']);
  });
  it('is carried by any other move: sideways, by its walls, or where there is nothing left to open', () => {
    const side = held(), from = side.at(7, -0.8, 3); side.table.grab(side.hand);
    for (let i = 0; i < 20; i++) { side.hand.origin.x += 0.01; side.hand.origin.y += 0.004; side.table.update(0.02, [side.hand]); } side.wait(0.5);
    expect(side.log).toEqual([]); expect(side.at(7, -0.8, 3).x - from.x).toBeCloseTo(0.2, 2);
    const wall = held(), low = wall.at(7, -0.8, 3); wall.aimAt(wall.at(7, 0.5, 6)); wall.table.grab(wall.hand); wall.lift(0.2); wall.wait(0.5);
    expect(wall.log).toEqual([]); expect(wall.at(7, -0.8, 3).y - low.y).toBeCloseTo(0.2, 2);
    const done = held('floors'), at = done.at(7, -0.8, 3); done.table.grab(done.hand); done.lift(0.2); done.wait(0.5); expect(done.log).toEqual([]); expect(done.at(7, -0.8, 3).y - at.y).toBeCloseTo(0.2, 2);
  });
  it('tells the room that is pointed at, and the one that is tapped, but not held', () => {
    const { rig, table, hand, at, aimAt, wait } = held('dollhouse');
    hand.origin.y = 2; aimAt(at(10.5, STOREY * 2, 3));
    const spot = table.spot(hand)!;
    expect(spot.room?.id).toBe('studio'); expect(rig.toWorld(spot.at.clone()).y).toBeCloseTo(STOREY * 2);
    table.grab(hand); wait(0.2); expect(table.drop(hand)?.id).toBe('studio'); table.grab(hand); wait(0.6); expect(table.drop(hand)).toBeNull();
    hand.direction.set(0, 1, 0); expect(table.spot(hand)).toBeNull();
  });
  it('is held at the hand itself that reaches into it', () => { const { table, hand, at } = held(); hand.origin.copy(at(7, 8, 3)); hand.direction.set(0, -1, 0); expect(table.grab(hand)).toBe(true); expect(table.spot(hand)!.at.distanceTo(hand.origin)).toBeLessThan(1e-6); });
  it('stays low enough to look down into, unless it is made larger by hand, and comes back to its size', () => {
    const { rig, lid, table, hand, at, wait } = held(), { scale } = rig, high = (): number => at(7, STOREY * 2 + 8 + 1.1, 3).y, foot = (): number => at(7, -0.8, 3).y, stood = foot();
    lid.open('floors'); table.update(0.02, []); expect(rig.scale / scale).toBeLessThan(1.05); wait(2);
    expect(rig.scale).toBeGreaterThan(scale * 1.2); expect(high()).toBeLessThan(rig.local.y - 0.19); expect(foot()).toBeCloseTo(rig.height * 0.36, 2);
    const small = rig.scale; hand.stick = { x: 0, y: 1 }; wait(0.3); hand.stick = null; wait(1.5); const own = rig.scale;
    expect(own).toBeLessThan(small * 0.8); expect(own).toBeGreaterThan(small * 0.7);
    lid.open('whole'); wait(2); expect(rig.scale).toBeCloseTo(own); expect(foot()).toBeCloseTo(stood);
    lid.open('floors'); wait(2); expect(rig.scale).toBeCloseTo(small); table.resize(1.3); wait(1.5); expect(rig.scale).toBeCloseTo(small / 1.3); lid.open('whole'); wait(2); expect(rig.scale).toBeCloseTo(small / 1.3);
  });
  it('stays on the table it was put on when its floors come apart', () => {
    const { rig, lid, table, hand, at, wait } = held(), foot = (): number => at(7, -0.8, 3).y;
    table.grab(hand); hand.origin.x += 0.2; wait(0.5); table.drop(hand); const stood = foot();
    lid.open('floors'); wait(2); expect(foot()).toBeCloseTo(stood); expect(at(7, STOREY * 2 + 8 + 1.1, 3).y).toBeLessThan(rig.local.y - 0.19);
  });
});

describe('moving in a headset', () => {
  const source = { gamepad: null } as unknown as XRInputSource;
  function stay(pick?: (origin: Vec3, direction: Vec3) => boolean): { rig: Rig; events: string[]; locomotion: LocomotionController; pointer: Pointer; settle(): Promise<void> } {
    const rig = worn(), events: string[] = [], scene = new Group();
    rig.place([4, 0, 4], 0);
    const place = rig.place.bind(rig), fade = { busy: false, shade: 0, out: async () => { fade.busy = true; await Promise.resolve(); events.push('black'); }, in: async () => { events.push('light'); fade.busy = false; } };
    rig.place = (feet, heading): void => { events.push('move'); place(feet, heading); };
    const locomotion = new LocomotionController({ rig, fade: fade as unknown as Fade, scene, passthrough: false, calm: false, pulse: () => { /* no motor */ }, pick });
    locomotion.site = site;
    return { rig, events, locomotion, pointer: { kind: 'controller', origin: new Vector3(0.4, 1.3, -0.5), direction: gazeDirection(0.5, -0.6), source, tracked: true, pressed: false, stick: { x: 0, y: 0 } }, settle: async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); } };
  }
  const gazeDirection = (yaw: number, pitch: number): Vector3 => new Vector3(0, 0, -1).applyQuaternion(gaze(yaw, pitch));

  it('selects a resident on release in world coordinates and only teleports on a miss', async () => {
    const pick = vi.fn(() => true), { rig, events, locomotion, pointer, settle } = stay(pick);
    const hand: Pointer = { ...pointer, kind: 'hand' };
    locomotion.press(hand, 0); locomotion.release(hand, 0.04);
    expect(pick).not.toHaveBeenCalled();
    locomotion.press(pointer, 0.1); locomotion.release(pointer, 0.3); await settle();
    expect(pick).toHaveBeenCalledWith(rig.toWorld(pointer.origin.clone()).toArray(), rig.directionToWorld(pointer.direction.clone()).toArray());
    expect(locomotion.pointer).toBeNull();
    expect(events).toEqual([]);
    pick.mockReturnValue(false);
    locomotion.press(pointer, 0.4); locomotion.release(pointer, 0.6); await settle();
    expect(events).toEqual(['black', 'move', 'light']);
    locomotion.dispose();
  });

  it('changes the place only while it is black, by stick, trigger and turn', async () => {
    const { rig, events, locomotion, pointer, settle } = stay(), update = (now: number): void => locomotion.update(0.016, now, [pointer], () => false);
    pointer.stick = { x: 0, y: 1 }; update(0.1);
    const { target } = locomotion;
    expect(target).not.toBeNull(); pointer.stick = { x: 0, y: 0 }; update(0.2); await settle();
    expect(events).toEqual(['black', 'move', 'light']); expect(rig.feet.map((v) => +v.toFixed(5))).toEqual(target!.map((v) => +v.toFixed(5)));
    locomotion.press(pointer, 0.3); update(0.3); locomotion.release(pointer, 0.5); await settle();
    const { heading } = rig;
    pointer.stick = { x: 1, y: 0 }; update(1); update(1.1); await settle();
    expect(events.join(' ')).toBe('black move light black move light black move light'); expect(rig.heading).toBeCloseTo(heading - Math.PI / 6); expect(locomotion.jumps).toBe(3);
    locomotion.dispose();
  });
  it('gives way to the panel, and waits for one move before the next', async () => {
    const { events, locomotion, pointer, settle } = stay();
    pointer.stick = { x: 0, y: 1 }; locomotion.update(0.016, 0, [pointer], () => true); expect(locomotion.pointer).toBeNull();
    const first = locomotion.goTo([2, 0, 4], 0), second = locomotion.goTo([13, STOREY, 3.2], 1);
    expect(await Promise.all([first, second])).toEqual([true, true]); await settle();
    expect(events.filter((e) => e !== 'light')).toEqual(['black', 'move', 'black', 'move']);
    locomotion.dispose();
  });
  it('darkens the view of a head in a wall, and lets the floor follow the feet up a step', () => {
    const { rig, locomotion, pointer } = stay();
    rig.place([7.5, 0, 2.5], 0); for (let i = 0; i < 40; i++) locomotion.update(0.05, i, [pointer], () => false);
    expect(site.space.buried(rig.head.x, rig.head.y, rig.head.z)).toBe(true);
    rig.place([8.1, 0, 1.2], 0); for (let i = 0; i < 40; i++) locomotion.update(0.05, i, [pointer], () => false);
    expect(rig.feet[1]).toBeCloseTo((1.2 - 0.7) / 4.16 * STOREY, 2);
    locomotion.dispose();
  });
});

describe('Pointers', () => {
  class Session extends EventTarget { visibilityState = 'visible'; inputSources: XRInputSource[] = []; }
  const spaceOf = { at: new Vector3(0, 1, 0) }, posed = { getPose: (s: unknown) => (s === null ? null : { transform: { position: spaceOf.at, matrix: new Float32Array(new Group().matrix.elements) } }) } as unknown as XRFrame;
  const hand = (over: object = {}): XRInputSource => ({ targetRayMode: 'tracked-pointer', targetRaySpace: {}, gamepad: null, hand: null, ...over } as unknown as XRInputSource);
  const pad = (axes: number[], pressed: number[] = []): object => ({ axes, buttons: Array.from({ length: 6 }, (_, i) => ({ pressed: pressed.includes(i) })) });
  function held(...sources: XRInputSource[]): { session: Session; pointers: Pointers; send(type: string, source: XRInputSource): void; acts(now: number): string[] } {
    const session = new Session(), pointers = new Pointers(session as unknown as XRSession, () => space);
    session.inputSources = sources;
    return { session, pointers, send: (type, inputSource) => session.dispatchEvent(Object.assign(new Event(type), { inputSource, frame: posed })), acts: (now) => pointers.update(posed, now).map((a) => a.type) };
  }

  it('tells a press from one that was broken off', () => {
    const source = hand(), { session, send, acts, pointers } = held(source);
    send('selectstart', source); expect(acts(0)).toEqual(['press']); send('select', source); send('selectend', source); expect(acts(0.1)).toEqual(['release']);
    send('selectstart', source); send('selectend', source); expect(acts(0.2)).toEqual(['press', 'cancel']);
    send('selectstart', source); session.visibilityState = 'visible-blurred'; session.dispatchEvent(new Event('visibilitychange')); expect(acts(0.3)).toEqual(['press', 'cancel']);
    session.visibilityState = 'visible'; send('selectstart', source); session.dispatchEvent(Object.assign(new Event('inputsourceschange'), { removed: [source], added: [] })); expect(acts(0.4)).toEqual(['press', 'cancel']);
    expect(pointers.all).toHaveLength(1); // it is still in the list of the browser, so it is met again
  });
  it('tells when a grip is closed and opened, also by a hand that is lost', () => {
    const source = hand({ gamepad: pad([0, 0, 0, 0]) }), { session, send, acts } = held(source);
    send('squeezestart', source); send('squeezestart', source); expect(acts(0)).toEqual(['squeeze']); send('squeezeend', source); send('squeezeend', source); expect(acts(0.1)).toEqual(['loosen']);
    send('squeezestart', source); send('selectstart', source); session.visibilityState = 'hidden'; session.dispatchEvent(new Event('visibilitychange')); expect(acts(0.2)).toEqual(['squeeze', 'press', 'cancel', 'loosen']);
  });
  it('takes the whole press of a device that reports it at once', () => { const source = hand({ targetRayMode: 'gaze' }), { send, acts } = held(source); send('select', source); expect([acts(0), acts(0.1), acts(0.2), acts(0.3)].flat()).toEqual(['press', 'release']); });
  it('reads sticks past their middle, touchpads while pressed, and a menu button once', () => {
    const source = hand({ gamepad: pad([0, 0, 0.05, -1], [4]) }), { acts, pointers } = held(source);
    expect(acts(0)).toEqual(['menu']); expect(acts(0.1)).toEqual([]); expect(pointers.all[0]!.stick!.y).toBeCloseTo(1); expect(pointers.all[0]!.kind).toBe('controller');
    const touchpad = held(hand({ gamepad: pad([0.9, 0]) }), hand({ gamepad: pad([0.9, 0], [2]) }), hand({ gamepad: pad([]) }));
    touchpad.acts(0); expect(touchpad.pointers.all.map((p) => p.stick && Math.round(p.stick.x * 10) + 0)).toEqual([0, 9, null]);
  });
  it('keeps a ray through a blink of tracking, and drops the press of a hand that is lost', () => {
    const source = hand({ hand: new Map() }), { send, pointers, session } = held(source), lost = { getPose: () => null } as unknown as XRFrame;
    send('selectstart', source); pointers.update(posed, 0); expect(pointers.all[0]!.kind).toBe('hand'); pointers.update(lost, 0.1); expect(pointers.all[0]!.tracked).toBe(true);
    expect(pointers.update(lost, 0.3).map((a) => a.type)).toEqual(['cancel']); expect(pointers.all[0]!.tracked).toBe(false); session.inputSources = [];
  });
});

describe('FramePacer', () => {
  const limits = { foveation: true, viewport: true, rates: [72, 90] };
  /** Runs for some seconds at a frame time, and lists what it answers. */
  const run = (pacer: FramePacer, from: number, seconds: number, ms: number): (string | number)[] => { const out: (string | number)[] = []; for (let t = from; t < from + seconds * 1000; t += ms) { const a = pacer.frame(t); if (a !== null) out.push(a); } return out; };

  it('gives up the rim, then resolution, then what is far away', () => {
    const pacer = new FramePacer(limits, 72);
    expect(run(pacer, 0, 40, 25)).toHaveLength(pacer.ladder.length - 1); expect(pacer.pace).toEqual({ foveation: 1, viewport: 0.6, detail: 2 });
    for (let i = 1; i < pacer.ladder.length; i++) { const a = pacer.ladder[i - 1]!, b = pacer.ladder[i]!; expect([b.foveation > a.foveation, b.viewport < a.viewport, b.detail > a.detail].filter(Boolean)).toHaveLength(1); }
    expect(new FramePacer({ foveation: false, viewport: false, rates: [] }, 72).ladder.map((p) => p.detail)).toEqual([0, 1, 2]);
  });
  it('takes one step back after ten calm seconds, once', () => {
    const pacer = new FramePacer({ ...limits, rates: [72] }, 72);
    run(pacer, 0, 6.5, 25); run(pacer, 6500, 4, 13.9); const { pace } = pacer; run(pacer, 10_500, 60, 13.9); const better = pacer.pace;
    expect(pacer.ladder.indexOf(better)).toBe(pacer.ladder.indexOf(pace) - 1); run(pacer, 70_500, 60, 13.9); expect(pacer.pace).toBe(better);
  });
  it('asks for more frames when all is calm, and back when they come late', () => {
    const pacer = new FramePacer(limits, 72);
    expect(run(pacer, 0, 16, 13.9)).toEqual([90]); expect(run(pacer, 16_000, 18, 11.1)).toEqual([]); expect(run(pacer, 34_000, 4, 16.7)).toEqual([72]); expect(run(pacer, 38_000, 60, 13.9)).toEqual([]);
  });
  it('does not judge while something else is shown', () => { const pacer = new FramePacer(limits, 72); for (let t = 0; t < 30_000; t += 40) expect(pacer.frame(t, false)).toBeNull(); expect(pacer.pace).toBe(pacer.ladder[0]); });
});

describe('the panel', () => {
  const measure: Measure = (text, size) => text.length * size * 0.55, item = (label: string, over: object = {}): { id: string; label: string } => ({ id: label, label, ...over });
  const content = { title: 'Villa Mesa Mariposa', rows: [{ title: 'Light', items: ['Noon', 'Golden hour', 'Blue hour', 'Night'].map((l) => item(l)) }, { items: [] }, { items: [item('A story with a rather long name that has to fit on one button')] }, { items: [item('Exit')] }] };

  it('fits everything, at sizes that can be read and hit', () => {
    for (const target of Object.values(TARGET)) {
      const { buttons, lines, width, height } = layoutPanel(content, target, measure);
      expect(buttons).toHaveLength(6);
      for (const b of buttons) { expect(b.h).toBe(target); expect(b.size).toBeGreaterThanOrEqual(TEXT.least); expect(b.x).toBeGreaterThan(0); expect(b.x + b.w).toBeLessThan(width); expect(b.y + b.h).toBeLessThan(height); }
      for (const l of lines) expect(l.x + measure(l.text, l.size, l.weight)).toBeLessThan(width);
      for (const a of buttons) for (const b of buttons) if (a !== b) expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true);
    }
    // Two and two, rather than three and one.
    expect(new Set(layoutPanel(content, 3.5, measure).buttons.slice(0, 4).map((b) => b.y)).size).toBe(2);
  });
  it('stays low enough to hang above the strip, with every room of a large home on it', () => {
    const rooms = ['Living room', 'Kitchen', 'Dining room', 'Den', 'Foyer', 'Stair hall', 'Powder room', 'Garage', 'Mudroom & laundry'].map((l) => item(l));
    const page = { title: 'Cocoon', corner: item('Exit VR'), rows: [{ title: 'Light', items: ['Overcast morning', 'Bright midday', 'Golden hour', 'Blue hour'].map((l) => item(l)) }, { title: 'Rooms, first floor', items: rooms }, { title: 'Storeys', items: ['First floor', 'Second floor', 'Third floor'].map((l) => item(l)) }, { items: [item('Next: Black Tower Modern')] }, { items: ['Turn left', 'Turn right', 'Standing height'].map((l) => item(l)) }] };
    for (const target of Object.values(TARGET)) {
      const { buttons, lines, width, height } = layoutPanel(page, target, measure), [exit, ...others] = buttons;
      expect(height, `${target}`).toBeLessThan(50); expect(width).toBeLessThanOrEqual(58); expect(buttons).toHaveLength(21);
      // The way out is in a corner, and the title ends before it.
      expect(exit!.x + exit!.w).toBeCloseTo(width - 1.5); expect(others.every((b) => b.y > exit!.y + exit!.h)).toBe(true); expect(lines[0]!.x + measure(lines[0]!.text, lines[0]!.size, 650)).toBeLessThan(exit!.x);
      for (const b of buttons) { expect(b.w).toBeGreaterThan(b.h); expect(b.x + b.w).toBeLessThan(width); expect(measure(b.item.label, b.size, 600)).toBeLessThan(b.w); }
      for (const a of buttons) for (const b of buttons) if (a !== b) expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true);
    }
    expect(layoutPanel(page, TARGET.controller, measure).height).toBeLessThan(40);
  });
  it('finds the button at a point, a near miss included, and none that is off', () => {
    const sheet = layoutDock([item('Menu'), item('Next', { disabled: true })], 'The kettle is on before anyone is downstairs.', 3.5, measure), [menu, next] = sheet.buttons;
    expect(buttonAt(sheet, menu!.x - 0.2, menu!.y + 1)?.item.id).toBe('Menu'); expect(buttonAt(sheet, menu!.x - 1, menu!.y)).toBeNull(); expect(buttonAt(sheet, next!.x + 1, next!.y + 1)).toBeNull(); expect(sheet.lines.every((l) => l.y < menu!.y)).toBe(true);
  });
  it('breaks long texts at words and says when there is more', () => {
    const lines = wrap('one two three four five six seven eight nine ten', 1, 400, 8, measure, 3);
    expect(lines).toHaveLength(3); expect(lines[2]!.endsWith('…')).toBe(true); expect(lines.every((l) => measure(l, 1, 400) <= 8)).toBe(true); expect(wrap('', 1, 400, 8, measure, 3)).toEqual([]);
  });
});

describe('XRManager', () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  class Session extends EventTarget { enabledFeatures: string[] = []; ended = false; async end(): Promise<void> { if (this.ended) throw new Error('over'); this.ended = true; this.dispatchEvent(new Event('end')); } requestReferenceSpace(): Promise<object> { return Promise.resolve({}); } }
  function manager(answer: () => Promise<Session>, over: { supported?: boolean; webgpu?: boolean; hooks?: Partial<XRHooks> } = {}): { xr: XRManager; log: string[]; asked: object[]; ready: Promise<void> } {
    const log: string[] = [], asked: object[] = [], api = Object.assign(new EventTarget(), { isSessionSupported: () => Promise.resolve(over.supported ?? true), requestSession: (mode: string, init: object) => { asked.push({ mode, ...init }); return answer(); } });
    vi.stubGlobal('window', Object.assign(new EventTarget(), { setTimeout: (f: () => void, ms: number) => setTimeout(f, ms) })); vi.stubGlobal('navigator', { xr: api });
    const fade = { out: async () => { log.push('dark'); }, in: async () => { log.push('light'); }, setImmersive: () => { /* no picture */ } }, renderer = { xr: Object.assign(new EventTarget(), { enabled: false, isPresenting: false }), domElement: new EventTarget(), backend: { isWebGPUBackend: over.webgpu ?? false } };
    const hooks: XRHooks = { start: () => { log.push('start'); }, end: () => { log.push('end'); }, ...over.hooks };
    const xr = new XRManager({ renderer: renderer as unknown as WebGPURenderer, scene: {} as Scene, camera: {} as PerspectiveCamera, navigation: { standing: () => null, site: null } as unknown as NavigationController, fade: fade as unknown as Fade, hooks });
    return { xr, log, asked, ready: new Promise((resolve) => { xr.onChange(resolve); }) };
  }

  it('offers only what the headset has, and nothing without one', async () => {
    const none = manager(() => Promise.reject(new Error()), { supported: false }); await none.ready;
    expect(none.xr.support).toEqual({ vr: 'unsupported', ar: 'unsupported' }); expect(await none.xr.enter('vr')).toBe('unsupported'); expect(none.asked).toEqual([]);
    const unbound = manager(() => Promise.reject(new Error()), { webgpu: true }); await unbound.ready;
    expect(await unbound.xr.enter('ar')).toBe('needs-webgl'); expect(unbound.asked).toEqual([]);
  });
  it('takes a refusal calmly and can be asked again', async () => {
    const { xr, log, ready } = manager(() => Promise.reject(new DOMException('no', 'NotAllowedError'))); await ready;
    expect([await xr.enter('vr'), xr.state, await xr.enter('ar'), xr.state]).toEqual(['refused', 'idle', 'refused', 'idle']); expect(log).toEqual([]);
  });
  it('restores the controls if a browser throws before returning the permission promise', async () => {
    const { xr, ready } = manager(() => { throw new DOMException('no', 'SecurityError'); }); await ready;
    expect(await xr.enter('vr')).toBe('refused');
    expect(xr.state).toBe('idle');
  });
  it('keeps a late VR end acknowledgement from closing the next AR session', async () => {
    const first = new Session(), next = new Session();
    let release!: () => void, seen!: () => void, finish!: () => void;
    const started = new Promise<void>((resolve) => { seen = resolve; });
    const resume = new Promise<void>((resolve) => { release = resolve; });
    // A headset can report the end event before its end() promise resolves.
    first.end = () => new Promise((resolve) => { finish = resolve; first.dispatchEvent(new Event('end')); });
    const { xr, ready, asked } = manager(async () => asked.length === 1 ? first : next, {
      hooks: { start: () => { seen(); return resume; } },
    });
    await ready;
    const vr = xr.enter('vr');
    await started;
    const leaving = xr.exit();
    expect(xr.state).toBe('ending');
    release();
    expect(await vr).toBe('ended');
    let reference!: () => void;
    next.requestReferenceSpace = () => new Promise((resolve) => { reference = () => resolve({}); });
    const ar = xr.enter('ar');
    finish();
    await leaving;
    expect([xr.state, xr.mode]).toEqual(['starting', 'ar']);
    await xr.exit();
    reference();
    expect(await ar).toBe('ended');
    expect(xr.state).toBe('idle');
    xr.dispose();
  });
  it('answers a second click while it starts, and ends a session that arrives after the visitor changed their mind', async () => {
    const session = new Session();
    let give = (_: Session): void => { /* set below */ };
    const { xr, log, ready } = manager(() => new Promise((resolve) => { give = resolve; })); await ready;
    const entering = xr.enter('vr');
    expect(await xr.enter('vr')).toBe('busy'); const leaving = xr.exit(); give(session);
    expect(await entering).toBe('ended'); await leaving; expect(session.ended).toBe(true); expect(xr.state).toBe('idle'); expect(log).toEqual([]);
  });
  it('undoes what it began when the page cannot follow, and gives the light back', async () => {
    const silent = vi.spyOn(console, 'error').mockImplementation(() => { /* it is meant to be told */ }), session = new Session(), { xr, log, ready } = manager(() => Promise.resolve(session), { hooks: { start: () => Promise.reject(new Error('no memory')) } }); await ready;
    expect(await xr.enter('vr')).toBe('failed'); expect(session.ended).toBe(true); expect(xr.state).toBe('idle'); expect(log).toEqual(['dark', 'end', 'light']); expect(silent).toHaveBeenCalledOnce();
    silent.mockRestore();
  });
});
