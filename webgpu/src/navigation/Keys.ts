import { ResourceScope, type Disposable } from '../core/ResourceScope';
import type { Steering } from './modes';

/** By the place of the key, so it works on every keyboard layout: [right, up, forward]. */
const MOVES: Record<string, readonly [number, number, number]> = {
  KeyW: [0, 0, 1], ArrowUp: [0, 0, 1], KeyS: [0, 0, -1], ArrowDown: [0, 0, -1], KeyA: [-1, 0, 0], ArrowLeft: [-1, 0, 0], KeyD: [1, 0, 0], ArrowRight: [1, 0, 0], KeyE: [0, 1, 0], PageUp: [0, 1, 0], KeyQ: [0, -1, 0], PageDown: [0, -1, 0],
};
/** Controls that need these keys themselves. */
const TYPING = 'input:not([type=checkbox]):not([type=button]), textarea, select, [contenteditable]:not([contenteditable=false]), [role=slider], [role=listbox], [role=menu], [role=radiogroup], [role=tablist]';

/** A dialog lies over the page: every key is for it, also once a click on its words has taken the keyboard off its button. */
export const inDialog = (): boolean => document.querySelector('dialog[open]') !== null;
/** A key that walks is no letter of the page as well. On some keyboards the one for up or down writes an F or a P. */
export const walks = ({ code }: KeyboardEvent): boolean => code in MOVES;

/** The movement keys that are held down. */
export class Keys implements Disposable {
  /** Off while there is nothing to move, so the page keeps its keys. */
  active = false;
  private readonly scope = new ResourceScope();
  private readonly held = new Set<string>();
  private shift = false;

  constructor() {
    this.scope.listen(window, 'keydown', (event) => {
      const e = event as KeyboardEvent;
      this.shift = e.shiftKey;
      if (!this.active || !walks(e) || inDialog() || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || (e.target instanceof Element && e.target.closest(TYPING))) return;
      this.held.add(e.code);
      if (!e.code.startsWith('Key')) e.preventDefault();
    });
    this.scope.listen(window, 'keyup', (event) => { const e = event as KeyboardEvent; this.shift = e.shiftKey; this.held.delete(e.code); /* macOS reports no key that is let go while Command is held. */ if (e.key === 'Meta') this.held.clear(); });
    this.scope.listen(window, 'blur', () => this.held.clear());
    this.scope.listen(document, 'visibilitychange', () => this.held.clear());
  }

  get steering(): Steering {
    let right = 0, up = 0, forward = 0;
    if (this.active) for (const code of this.held) { const [x, y, z] = MOVES[code]!; right += x; up += y; forward += z; }
    return { right: Math.sign(right), up: Math.sign(up), forward: Math.sign(forward), fast: this.shift };
  }

  dispose(): void { this.scope.dispose(); this.held.clear(); }
}
