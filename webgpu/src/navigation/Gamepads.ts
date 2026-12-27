import { ResourceScope, type Disposable } from '../core/ResourceScope';

/** What someone asks for with a button: a step `back`, the `previous` or `next` way to look at the home, a story to `play` or pause, another `light`, a word with a companion (`talk`), or the answer above or below. */
export type Command = 'back' | 'previous' | 'next' | 'play' | 'light' | 'talk' | 'up' | 'down';

/** What the sticks and triggers ask for, each from -1 to 1. */
export interface PadState { right: number; up: number; forward: number; fast: boolean; lookRight: number; lookUp: number }

/** Buttons by their place in the standard layout. */
const COMMANDS: readonly (readonly [number, Command])[] = [[0, 'play'], [1, 'back'], [2, 'talk'], [3, 'light'], [4, 'previous'], [5, 'next'], [12, 'up'], [13, 'down']];
const FAST = 10, SINK = 6, RISE = 7;
/** Sticks at rest are seldom at zero. */
const DEAD = 0.18;

/** Gentle around the middle, all the way at the rim. */
export function stick(x: number, y: number): [number, number] {
  const far = Math.hypot(x, y), push = Math.min(1, Math.max(0, far - DEAD) / (1 - DEAD));
  return far > DEAD ? [x / far * push * (0.4 + 0.6 * push), y / far * push * (0.4 + 0.6 * push)] : [0, 0];
}

/** The gamepads of a computer or a television. Only those the browser knows the layout of, as buttons would land anywhere on others. */
export class Gamepads implements Disposable {
  private readonly scope = new ResourceScope();
  /** Buttons that are down, by gamepad. */
  private readonly down = new Map<number, Set<number>>();
  private present: boolean;

  constructor(private readonly command: (command: Command) => void) {
    const look = (): void => { this.present = pads().length > 0; };
    this.scope.listen(window, 'gamepadconnected', look);
    this.scope.listen(window, 'gamepaddisconnected', (e) => { this.down.delete((e as GamepadEvent).gamepad.index); look(); });
    this.present = pads().length > 0;
  }

  /** Reads the first gamepad and passes on what was pressed since the last time. Call once a frame. */
  read(): PadState | null {
    const pad = this.present ? pads()[0] : undefined;
    if (!pad) return null;
    const { axes, buttons, index } = pad, was = this.down.get(index), now = new Set(COMMANDS.map(([i]) => i).filter((i) => buttons[i]?.pressed));
    this.down.set(index, now);
    // The press that wakes a gamepad up is not meant for the home.
    if (was) for (const [i, command] of COMMANDS) if (now.has(i) && !was.has(i)) this.command(command);
    const [right, back] = stick(axes[0] ?? 0, axes[1] ?? 0), [lookRight, lookDown] = stick(axes[2] ?? 0, axes[3] ?? 0);
    return { right, forward: -back, up: (buttons[RISE]?.value ?? 0) - (buttons[SINK]?.value ?? 0), fast: buttons[FAST]?.pressed === true, lookRight, lookUp: -lookDown };
  }

  dispose(): void { this.scope.dispose(); this.down.clear(); }
}

function pads(): Gamepad[] {
  // Refused where the page is embedded without permission.
  try { return (navigator.getGamepads?.() ?? []).filter((p): p is Gamepad => p !== null && p.connected && p.mapping === 'standard'); } catch { return []; }
}
