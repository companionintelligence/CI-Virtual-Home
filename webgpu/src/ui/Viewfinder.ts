import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { calm, type HomeSession } from '../app/HomeSession';
import type { LightingPreset } from '../scene/SkyAndLightingSystem';
import { button, h, icon, tapOrClick, type IconName } from './dom';
import { fileName, fitInto, jpeg, printOf, SHAPES, sizeOf } from './print';
import { clock } from './words';

export interface ViewfinderOptions {
  parent: HTMLElement; session: HomeSession; presets: readonly { id: LightingPreset; name: string; icon: IconName }[];
  /** The most pixels a picture may have on this device. */ pixels(): number;
  /** What the home is called. */ title(): string;
  say(text: string): void;
  /** Says what helps right now; null takes it back. */ hint(text: string | null): void;
  /** Runs when Photo Mode is over and its button had the keyboard. */ left(): void;
}

/** What a picture can be done with. */
interface Print { readonly url: string; readonly file: File; readonly picture: HTMLCanvasElement }

/** What the print says until something has been done with it. */
const STAYS = 'It stays on this device until you share it.';
/** Milliseconds for which the lines of the thirds stay after the camera has moved. */
const LINES = 700;

/** Photo Mode on the page: the frame that becomes the picture, the shutter, and the print that comes out. Nothing of it is in the picture, and nothing leaves the device by itself. */
export class Viewfinder implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly view = h('div', { class: 'finder-view' });
  private readonly spot = h('i', { class: 'finder-spot', hidden: true });
  private readonly frame: HTMLElement;
  private readonly outline = h('i', { class: 'shape' });
  private readonly shapeName = h('span');
  private readonly shaper: HTMLButtonElement;
  private readonly lamp: HTMLButtonElement;
  private readonly shutter: HTMLButtonElement;
  private readonly root: HTMLElement;
  private readonly image = h('img', { class: 'print-picture', alt: '' });
  private readonly sharer: HTMLButtonElement;
  private readonly card: HTMLElement;
  private readonly line = h('p', { class: 'fine', role: 'status' }, STAYS);
  private readonly mark = h('img', { src: 'brand/ci-mark.svg', alt: '', width: 160, height: 160 });
  private print: Print | null = null;
  private at = -1;
  private taking = false;
  private told = false;
  private moving = 0;

  constructor(private readonly options: ViewfinderOptions) {
    const { parent, session } = options, { nav } = session;
    this.frame = h('div', { class: 'finder-frame' }, h('i', { class: 'finder-thirds' }), this.spot, h('i', { class: 'finder-flash' }));
    this.shaper = h('button', { type: 'button', class: 'btn finder-shape', on: { click: () => this.reshape(this.at + 1) } }, this.outline, this.shapeName);
    this.lamp = h('button', { type: 'button', class: 'btn finder-light', on: { click: () => session.setTime(this.nextLight.id) } });
    this.shutter = button({ icon: 'photo', label: 'Take the picture', 'aria-label': 'Take the picture', text: true, class: 'btn primary finder-shutter', press: () => { this.take().catch((error: unknown) => { console.error(error); options.say('This picture did not work out. Try again.'); }); } });
    this.root = h('div', { class: 'finder', hidden: true }, this.view, this.frame,
      h('div', { class: 'finder-bar glass', role: 'toolbar', 'aria-label': 'Photo mode' }, button({ icon: 'close', label: 'Done', 'aria-label': 'Done', text: true, class: 'btn finder-done', press: () => nav.back() }), this.shaper, this.shutter, this.lamp));
    this.sharer = button({ icon: 'share', label: 'Share', text: true, press: () => void this.share() });
    this.card = h('section', { class: 'print', role: 'dialog', 'aria-label': 'Your picture', hidden: true }, this.image, h('div', { class: 'print-ways glass' },
      button({ label: 'Save', text: true, class: 'btn primary', press: () => { if (this.print) this.save(this.print.file); } }), this.sharer, button({ label: 'Picture only', text: true, press: () => void this.bare() }), button({ icon: 'close', label: 'Close', class: 'tool', press: () => this.close() }),
      this.line));
    parent.append(this.root, this.card);
    this.scope.defer(() => { this.drop(); window.clearTimeout(this.moving); this.root.remove(); this.card.remove(); delete parent.dataset.photo; });
    this.scope.defer(nav.onMode((mode) => this.show(mode === 'photo')));
    this.scope.defer(nav.onFocus((x, y) => this.point(x, y)));
    this.scope.defer(nav.onMove(() => { if (!this.root.hidden) this.guide(); }));
    this.scope.defer(session.onLight(() => this.showLight()));
    this.scope.listen(window, 'resize', () => { if (!this.root.hidden) this.fit(); });
    this.showLight();
  }

  /** Puts the print away, or else leaves Photo Mode. Returns whether there was either. */
  close(): boolean {
    if (this.print) { const inside = this.card.contains(document.activeElement); this.drop(); if (inside && !this.root.hidden) this.shutter.focus({ preventScroll: true }); return true; }
    return !this.root.hidden && this.options.session.nav.back();
  }

  dispose(): void { this.scope.dispose(); }

  private get nextLight(): ViewfinderOptions['presets'][number] { const { presets, session } = this.options; return presets[(presets.findIndex((p) => p.id === session.time) + 1) % presets.length]!; }
  /** What the light is called: by the name of its preset, or by the clock. */
  private get light(): { name: string; icon: IconName } { const { presets, session } = this.options; return presets.find((p) => p.id === session.time) ?? { name: clock(session.hour), icon: session.hour > 6.5 && session.hour < 17.5 ? 'sun' : 'moon' }; }
  /** Things out of focus are blurred on this device, and a tap decides which are. */
  private get blurs(): boolean { return this.options.session.features.screenSpace?.depthOfField != null; }

  private show(on: boolean): void {
    const { parent, hint } = this.options;
    if (on === !this.root.hidden) return;
    const held = this.root.contains(document.activeElement);
    this.root.hidden = !on;
    if (!on) { this.drop(); hint(null); delete parent.dataset.photo; if (held) this.options.left(); return; }
    parent.dataset.photo = '';
    // An upright window begins with an upright picture.
    if (this.at < 0) this.reshape(window.innerHeight > window.innerWidth ? 2 : 0); else this.fit();
    this.shutter.focus({ preventScroll: true });
    if (this.told) return;
    this.told = true;
    hint(this.blurs ? `${tapOrClick()} what should be sharp.` : `Drag to look around, ${tapOrClick() === 'Tap' ? 'pinch' : 'scroll'} to step closer.`);
  }

  private reshape(at: number): void {
    const { name, ratio } = SHAPES[this.at = at % SHAPES.length]!, next = SHAPES[(this.at + 1) % SHAPES.length]!;
    this.shapeName.textContent = name;
    this.shaper.setAttribute('aria-label', `Shape of the picture: ${name}. Change to ${next.name}`);
    this.shaper.title = 'Shape of the picture';
    this.outline.style.width = `${20 * Math.min(1, ratio)}px`;
    this.outline.style.height = `${20 / Math.max(1, ratio)}px`;
    this.fit();
  }

  /** Lays the frame into what the bar leaves free, and tells the camera. */
  private fit(): void {
    const { innerWidth: w, innerHeight: height } = window, frame = fitInto(SHAPES[this.at]!.ratio, this.view.getBoundingClientRect());
    if (!(frame.width > 0)) return;
    for (const side of ['left', 'top', 'width', 'height'] as const) this.frame.style[side] = `${frame[side]}px`;
    this.options.session.nav.setFinder({ x: (frame.left + frame.width / 2) / w * 2 - 1, y: 1 - (frame.top + frame.height / 2) / height * 2, wide: frame.width / w, high: frame.height / height });
  }

  private showLight(): void {
    const { name, icon: sign } = this.light, next = this.nextLight.name;
    this.lamp.replaceChildren(icon(sign), h('span', null, name));
    this.lamp.setAttribute('aria-label', `Light: ${name}. Change to ${next.toLowerCase()}`);
    this.lamp.title = `Change to ${next.toLowerCase()}`;
  }

  /** The thirds are there while the picture is being framed. */
  private guide(): void {
    this.frame.dataset.moving = '';
    window.clearTimeout(this.moving);
    this.moving = window.setTimeout(() => { delete this.frame.dataset.moving; }, LINES);
  }

  /** Shows what was chosen to be sharp. */
  private point(x: number, y: number): void {
    if (this.root.hidden || !this.blurs) return;
    const { left, top } = this.frame.getBoundingClientRect(), { spot } = this;
    spot.hidden = true;
    spot.style.left = `${x - left}px`;
    spot.style.top = `${y - top}px`;
    // Read once, so that the same mark starts anew.
    void this.frame.offsetWidth;
    spot.hidden = false;
  }

  private async take(): Promise<void> {
    if (this.taking) return;
    const { session, pixels, title } = this.options, { ratio } = SHAPES[this.at]!, [w, height] = sizeOf(ratio, pixels()), light = this.light.name, name = title();
    this.taking = true;
    this.shutter.setAttribute('aria-busy', 'true');
    this.drop();
    this.options.hint(null);
    if (!calm()) { this.root.dataset.flash = ''; window.setTimeout(() => { delete this.root.dataset.flash; }, 420); }
    try {
      const picture = await session.photograph(session.nav.finder, w, height);
      if (!picture) return;
      await Promise.all([document.fonts.load('700 40px Manrope'), document.fonts.load('500 40px Manrope'), this.mark.decode()].map((ready) => Promise.resolve(ready).catch(() => null)));
      const blob = await jpeg(printOf(picture, name, light, this.mark.naturalWidth > 0 ? this.mark : null)), file = new File([blob], fileName(name, light), { type: blob.type });
      if (this.root.hidden) return;
      this.print = { url: URL.createObjectURL(blob), file, picture };
      this.image.src = this.print.url;
      this.image.alt = `${name}, ${light.toLowerCase()}`;
      this.sharer.hidden = !navigator.canShare?.({ files: [file] });
      await this.image.decode().catch(() => null);
      this.card.hidden = false;
      this.card.querySelector<HTMLElement>('.btn')!.focus({ preventScroll: true });
    } finally {
      this.taking = false;
      this.shutter.removeAttribute('aria-busy');
    }
  }

  private save(file: File): void {
    const url = URL.createObjectURL(file), way = h('a', { href: url, download: file.name });
    document.body.append(way);
    way.click();
    way.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    // Beside the buttons that were pressed: a toast would lie over them.
    this.line.textContent = `Saved as ${file.name}`;
  }

  private async share(): Promise<void> {
    if (!this.print) return;
    try { await navigator.share({ files: [this.print.file], title: this.image.alt }); } catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) this.line.textContent = 'Sharing did not work. You can save the picture instead.'; }
  }

  /** The picture without its paper. */
  private async bare(): Promise<void> {
    const { print } = this;
    if (print) this.save(new File([await jpeg(print.picture)], print.file.name.replace(/\.jpg$/, '-picture.jpg'), { type: 'image/jpeg' }));
  }

  private drop(): void {
    this.card.hidden = true;
    this.line.textContent = STAYS;
    if (!this.print) return;
    URL.revokeObjectURL(this.print.url);
    this.image.removeAttribute('src');
    this.print = null;
  }
}
