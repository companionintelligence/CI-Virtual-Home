import type { Engine } from '../core/Engine';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import type { StudioHUD } from '../ui/StudioHUD';
import type { PanelContent } from '../xr/panelLayout';
import { XRManager, type XRMode, type XROutcome } from '../xr/XRManager';
import type { HomeSession } from './HomeSession';

export interface HeadsetOptions {
  engine: Engine; session: HomeSession; hud: StudioHUD;
  /** What the panel in the headset offers, and what happens when something on it is pressed. */
  panel(): PanelContent; press(id: string): void;
  /** The visitor has put the headset on, or taken it off. */
  changed(on: boolean): void;
  /** Loads the page again on WebGL 2, for a headset that takes nothing else. */
  restart(): void;
}

const NAMES: Record<XRMode, string> = { vr: 'Enter VR', ar: 'View in AR' };
const ANSWERS: Partial<Record<XROutcome, string>> = {
  refused: 'The headset was not allowed. You can try again.', unsupported: 'This headset cannot be used here.', failed: 'The headset could not be started. You can try again.', ended: 'The headset ended the visit.',
};
/** The light glass of the page, opaque: behind it is a room that moves. */
const COLORS = { plate: 'rgba(250,253,252,0.97)', line: 'rgba(10,34,46,0.16)', text: '#0a222e', muted: '#3a524b', button: '#e3f0ec', accent: '#0a6358', onAccent: '#f0fdf4' };

/** Puts a button for each headset mode this device has on the page, and the page's controls into the headset. */
export class Headset implements Disposable {
  readonly manager: XRManager;
  private readonly scope = new ResourceScope();

  constructor({ engine, session, hud, panel, press, changed, restart }: HeadsetOptions) {
    const { renderer, scene, camera, quality } = engine;
    const manager = this.manager = this.scope.own(new XRManager({
      renderer, scene, camera, navigation: session.nav, fade: session.fade, colors: COLORS,
      hooks: {
        // The quality falls to what two eyes can be drawn at, and the headset waits until the home was built again for it.
        start: async () => { hud.panels.close(); quality.setPresenting(true); await session.settled; },
        end: async () => { session.relieve(0); quality.setPresenting(false); await session.settled; changed(false); },
        open: (view, atOnce) => session.setView(view, atOnce), passthrough: (on) => session.setPassthrough(on), relieve: (step) => session.relieve(step), panel, press,
      },
    }));
    session.vehicle = manager;
    this.scope.defer(() => { session.vehicle = null; });
    // Nobody is left in the dark when the graphics device is taken away: the page says what happened.
    this.scope.defer(engine.onError(() => void manager.exit()));
    const enter = async (mode: XRMode): Promise<void> => {
      if (manager.support[mode] === 'needs-webgl') { restart(); return; }
      const outcome = await manager.enter(mode);
      if (outcome === 'started') changed(true);
      else if (outcome === 'needs-webgl') restart(); else { const answer = ANSWERS[outcome]; if (answer) hud.say(answer); }
    };
    let shown = '';
    this.scope.defer(manager.onChange(() => {
      const modes = (['vr', 'ar'] as const).filter((mode) => manager.support[mode] !== 'unsupported');
      // The same buttons stay, with the keyboard on them.
      if (modes.join() !== shown) {
        shown = modes.join();
        hud.setImmersive(modes.map((mode) => ({ icon: mode, label: NAMES[mode], press: () => void enter(mode) })));
      }
      // A queued click would lose user activation. Only offer a click that can request the next session immediately.
      hud.setImmersiveBusy(manager.state !== 'idle');
    }));
  }

  get on(): boolean { return this.manager.state !== 'idle'; }
  dispose(): void { this.scope.dispose(); }
}
