import { PerspectiveCamera, Vector3 } from 'three/webgpu';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { HomePlan } from '../src/scene/plan';
import { Marks, type Moment } from '../src/ui/Marks';
import { but, openPage, Piece } from './support/page';

afterEach(() => { vi.unstubAllGlobals(); });

const ROOMS = ['kitchen', 'study'].map((id, i) => ({ id, name: id, level: 0, indoor: true, box: { min: [i * 4, 0, 0], max: [i * 4 + 4, 3, 4] } }));
const PEOPLE: Moment[] = [{ index: 3, name: 'Ingrid', title: 'The guest count changes', person: 'ingrid', colour: 1, at: [1, 1, 1], room: 'kitchen', rank: 0.7 }, { index: 5, name: 'Mats', title: 'A bug fix before lunch', person: 'mats', colour: 2, at: [5, 1, 1], room: 'study', rank: 0.7 }];

/** The names on a home with two rooms and two people, opened from above. */
function start() {
  const page = openPage(), ui = new Piece('main'), rooms = new Piece('button'), listeners: (() => void)[] = [], shown = new Set(ROOMS.map((r) => r.id));
  page.body.append(ui, rooms);
  const camera = new PerspectiveCamera(50, 1.6, 0.1, 100);
  camera.position.set(4, 12, 12); camera.lookAt(4, 0, 2); camera.updateMatrixWorld();
  const nav = but({ mode: 'orbit', viewer: camera.position, onRoom: () => () => {} }), opened = { mode: 'dollhouse', shown: { mode: 'dollhouse' }, partAt: () => ({ slice: { shown: 1, lift: 0 } }), pick: () => null, rooms: () => ROOMS.filter((r) => shown.has(r.id)).map((room) => ({ room, at: new Vector3(room.box.min[0]! + 2, 1, 2) })) };
  const enter = vi.fn(() => { nav.mode = 'walk'; listeners.forEach((then) => { then(); }); return Promise.resolve(); });
  const marks = new Marks({
    parent: ui as unknown as HTMLElement, camera, picture: { clientWidth: 1440, clientHeight: 900 } as HTMLElement, cover: '.none', tell: () => {}, aside: () => {}, left: () => rooms.focus(),
    session: but({ nav, home: { opened }, view: { mode: 'dollhouse' }, immersive: false }), views: but({ gathering: false, enter, onChange: (then: () => void) => { listeners.push(then); return () => {}; } }),
  });
  marks.setHome(but({ rooms: ROOMS, items: [] }) as HomePlan, PEOPLE, PEOPLE.map(({ person, name }) => ({ id: person!, name })));
  const all = ui.querySelectorAll('.mark'), named = (name: string): Piece => all.find((m) => m.textContent === name)!;
  return { page, ui, rooms, marks, shown, enter, named, stops: () => all.filter((m) => !m.hidden && m.tabIndex === 0).map((m) => m.textContent) };
}

describe('the names on an opened home', () => {
  it('are one stop for the keyboard, at one that is on show', () => {
    const { marks, shown, named, stops } = start();
    expect(stops()).toEqual(['Kitchen']);
    named('Mats').focus(); named('Mats').dispatchEvent(new Event('focus'));
    expect(stops()).toEqual(['Mats']);
    shown.delete('study');
    marks.refit();
    expect(stops()).toEqual(['Kitchen']);
    shown.add('study'); shown.delete('kitchen');
    marks.refit();
    expect(stops()).toEqual(['Mats']);
  });
  it('are none under the start card, and one again after it', () => {
    const { ui, marks, named, stops } = start();
    named('Ingrid').dispatchEvent(new Event('focus'));
    ui.dataset.tour = 'ready';
    marks.refit();
    // The people are still introduced.
    expect({ stops: stops(), hidden: named('Ingrid').hidden }).toEqual({ stops: [], hidden: false });
    ui.dataset.tour = 'off';
    marks.refit();
    expect(stops()).toEqual(['Ingrid']);
  });
  it('hand the keyboard on when they go, but only if they had it, and not after a press by hand', () => {
    for (const held of ['by key', 'by hand', 'elsewhere']) {
      const { page, rooms, enter, named } = start(), other = new Piece('button'), study = named('Study');
      page.body.append(other);
      study.matches = (selector) => (selector === ':focus-visible' ? held === 'by key' : Piece.prototype.matches.call(study, selector));
      (held === 'elsewhere' ? other : study).focus();
      study.click();
      expect(enter).toHaveBeenCalledWith('study');
      expect(page.activeElement, held).toBe(held === 'by key' ? rooms : held === 'by hand' ? study : other);
    }
  });
});
