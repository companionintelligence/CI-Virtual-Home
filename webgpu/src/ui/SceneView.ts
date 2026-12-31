import { appLogo, comparison } from './appMarks';
import { Vector3, type PerspectiveCamera } from 'three/webgpu';
import type { Disposable } from '../core/ResourceScope';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { button, fill, h, icon } from './dom';

/** What is told beside a scene right now. */
export interface Told {
  title: string; /** The time of day. */ setting: string; /** Who is in it. */ cast: readonly string[]; label: string; /** What the visitor has chosen. */ chosen: string | null; /** Where the button beside the words leads. */ on: 'question' | 'end' | null;
  /** Who speaks, and whether from another room. */ line: { who: string; name: string; text: string; unseen: boolean } | null;
  /** The visitor's moment. */ ask: { text: string; answers: readonly string[] } | null;
  /** The end: what came of it, and the app that was in it. */ end: { outcome: string; app: { id: string; name: string; logo?: string } | null; service: string | null; next: string | null } | null;
  paused: boolean; /** The visitor looks around by himself. */ astray: boolean;
}
export type SceneButton = `scene:${'pause' | 'step' | 'again' | 'skip' | 'close' | 'next' | 'follow' | `answer:${number}`}`;

/** A color for each voice, in the order in which they are first heard. */
const HUES = [172, 32, 268, 96, 330];
/** Pixels between a name and a head, and between it and what covers the picture. */
const OVER = 10, CLEAR = 6;
/** Pixels that a name is high with the edge of the picture above it, and from the middle of a head to a name beside it. */
const HIGH = 38, ASIDE = 64;

/** The words of a scene: along the lower edge, or at the side of a phone that lies on its side, and the name of whoever speaks over his head. */
export class SceneView implements Disposable {
  private readonly head = h('p', { class: 'scene-head' });
  private readonly name = h('b', { class: 'scene-name' });
  private readonly says = h('p', { class: 'scene-says', 'aria-live': 'polite' });
  private readonly below = h('div', { class: 'scene-below' });
  private readonly pause = button({ icon: 'pause', label: 'Pause', class: 'tool', press: () => this.press('scene:pause') });
  private readonly skip = h('button', { type: 'button', class: 'scene-skip', on: { click: () => this.press('scene:skip') } });
  private readonly step = button({ icon: 'next', label: 'Next step', class: 'tool', press: () => this.press('scene:step') });
  private readonly follow = button({ icon: 'photo', label: 'Back to the scene’s view', text: true, class: 'btn scene-follow', press: () => this.press('scene:follow') });
  private readonly bar: HTMLElement;
  private readonly tag = h('div', { class: 'scene-tag', 'aria-hidden': 'true' });
  private readonly root: HTMLElement;
  private readonly voices: string[] = [];
  private readonly spare = new Vector3();
  private shown = '';

  constructor(private readonly parent: HTMLElement, private readonly press: (id: SceneButton) => void) {
    this.bar = h('section', { class: 'scene-bar card glass', role: 'region', 'aria-label': 'Scene' },
      h('header', { class: 'scene-top' }, this.head, h('div', { class: 'scene-tools' }, this.pause, this.step, button({ icon: 'replay', label: 'From the start', class: 'tool', press: () => press('scene:again') }), button({ icon: 'close', label: 'Leave the scene', class: 'tool', press: () => press('scene:close') }))),
      h('div', { class: 'scene-words' }, this.name, this.says), h('div', { class: 'scene-foot' }, this.below, this.skip));
    this.root = h('div', { class: 'scene' }, this.tag, this.follow, this.bar);
    this.follow.hidden = true;
  }

  get open(): boolean { return this.root.isConnected; }
  show(told: Told | null): void {
    const { parent, root } = this;
    if (!told) { root.remove(); delete parent.dataset.scene; this.shown = ''; this.voices.length = 0; return; }
    if (!this.open) { parent.append(root); parent.dataset.scene = ''; }
    const { line, ask, end, paused, astray, chosen, on } = told;
    fill(this.head, h('b', null, told.title), ` ${told.setting}`);
    this.follow.hidden = !astray;
    fill(this.pause, icon(paused ? 'play' : 'pause')); this.pause.setAttribute('aria-label', paused ? 'Go on' : 'Pause'); this.pause.title = paused ? 'Go on' : 'Pause';
    this.skip.hidden = on === null; this.skip.textContent = on === 'end' ? 'To the end' : 'To the question';
    this.pause.disabled = this.step.disabled = ask !== null || end !== null;
    if (line) this.bar.style.setProperty('--hue', String(this.hue(line.who)));
    this.name.textContent = end ? 'What came of it' : chosen && !line ? 'You chose' : line ? line.name + (line.unseen ? ', from the next room' : '') : '';
    this.bar.dataset.part = end ? 'end' : ask ? 'ask' : 'line';
    const words = end?.outcome ?? line?.text ?? chosen ?? `With ${new Intl.ListFormat('en-GB').format(told.cast)}.`;
    if (this.says.textContent !== words) this.says.textContent = words;
    const key = JSON.stringify([ask, end, chosen, told.label]);
    if (key === this.shown) return;
    const held = this.below.contains(document.activeElement);
    this.shown = key;
    fill(this.below, ...(ask ? [h('p', { class: 'scene-ask' }, ask.text), h('div', { class: 'scene-answers' }, ...ask.answers.map((a, i) => h('button', { type: 'button', class: 'btn primary', 'data-id': `scene:answer:${i}`, on: { click: () => this.press(`scene:answer:${i}`) } }, h('span', null, a))))]
      : end ? [end.app && h('p', { class: 'scene-app' }, appLogo(end.app.id), h('span', null, h('b', null, end.app.name), comparison(end.service))),
        h('div', { class: 'scene-answers' }, h('button', { type: 'button', class: 'btn', on: { click: () => this.press('scene:again') } }, icon('replay'), h('span', null, 'Try the other way')), end.next ? h('button', { type: 'button', class: 'btn primary', on: { click: () => this.press('scene:next') } }, h('span', null, 'Next scene'), icon('arrow')) : null), h('p', { class: 'fine' }, told.label)]
        : [chosen && line ? h('p', { class: 'fine' }, `You chose: ${chosen}`) : told.label && h('p', { class: 'fine' }, told.label)]));
    if (held) this.below.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
  }
  private hue(who: string): number { let i = this.voices.indexOf(who); if (i < 0) i = this.voices.push(who) - 1; return HUES[i % HUES.length]!; }

  /** What is free of the picture: its middle from -1 to 1 to the right and up, and half its width and height. */
  free(): { x: number; y: number; w: number; h: number } {
    const { innerWidth: w, innerHeight: height } = window, r = this.open ? this.bar.getBoundingClientRect() : null;
    if (!r || r.width === 0) return { x: 0, y: 0, w: 1, h: 1 };
    const beside = r.height > height * 0.7 && r.width < w * 0.6, left = beside ? r.right : 0, bottom = beside ? height : r.top;
    return { x: left / w, y: 1 - bottom / height, w: (w - left) / w, h: bottom / height };
  }
  /** Writes a name over a head, or takes it away. */
  mark(who: { id: string; name: string } | null, at: Vec3 | null, camera: PerspectiveCamera, says: string | null = null): void {
    const { tag, spare } = this, { innerWidth: w, innerHeight: height } = window;
    if (!tag.isConnected && at && this.parent) this.parent.append(tag); else if (tag.parentElement === this.parent && !at) tag.remove();
    const p = at && spare.set(...at).project(camera), free = this.free();
    const x = p ? (p.x + 1) / 2 * w : 0, y = p ? (1 - p.y) / 2 * height - OVER : 0, bottom = height * (free.x > 0 ? 1 : free.h) - CLEAR;
    if (!p || !who || p.z > 1 || Math.abs(p.x) > 0.98 || y < -OVER * 4 || y > bottom || x < free.x * w) { tag.hidden = true; return; }
    tag.hidden = false; tag.style.setProperty('--hue', String(this.hue(who.id))); const left = free.x > 0 ? (free.x - free.w) / 2 * w + w / 2 : 0, high = says ? HIGH * 2 : HIGH, beside = y < high, wide = tag.firstElementChild?.clientWidth ?? 60, on = beside ? (x + wide + ASIDE < w ? x + wide / 2 + ASIDE : x - wide / 2 - ASIDE) : x;
    // Where a head is at the upper edge the name stands beside it.
    tag.style.transform = `translate(${Math.min(w - wide / 2 - CLEAR, Math.max(left + wide / 2 + CLEAR, on)).toFixed(1)}px, ${Math.max(high, y).toFixed(1)}px)`;
    const text = says ? `${who.name}: ${says}` : who.name;
    if (tag.dataset.text !== text) { tag.dataset.text = text; fill(tag, h('span', says ? { 'data-says': true } : null, text)); }
  }
  dispose(): void { this.show(null); this.tag.remove(); }
}
