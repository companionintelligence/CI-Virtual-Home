// What a picture does not show of the player: whether every control can be pressed and named, in what order the keyboard reaches them, and what stays in memory.
import type { Texture } from 'three/webgpu';
import type { App } from '../src/app/App';
import { readAddress } from '../src/app/address';

const wait = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
const CONTROLS = 'button,a[href],input,select,summary,[tabindex="0"]';
const shown = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(CONTROLS)].filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden],[inert]'));
const nameOf = (e: HTMLElement): string => (e.getAttribute('aria-label') ?? (e as HTMLInputElement).labels?.[0]?.textContent ?? e.textContent ?? '').trim() || e.title;
const memory = ({ engine }: App): string => { const { geometries, textures, total } = engine.renderer.info.memory; return `${geometries} geometries, ${textures} textures, ${Math.round((total ?? 0) / 1e6)} MB`; };

export const CHECKS: Record<string, (app: App) => unknown> = {
  /** Controls without a name, or smaller than a thumb. */
  controls: () => {
    const all = shown(), wrong = all.flatMap((e) => {
      const { width, height } = (e.matches('input[type=checkbox]') && e.closest('label') || e).getBoundingClientRect();
      return nameOf(e) && width >= 43.5 && height >= 43.5 ? [] : [`${e.tagName.toLowerCase()}.${e.className} "${nameOf(e).slice(0, 30)}" ${Math.round(width)} x ${Math.round(height)}`];
    });
    return { controls: all.length, wrong };
  },
  order: () => shown().filter((e) => e.tabIndex >= 0).map((e) => nameOf(e).slice(0, 24)),
  /** Goes back and forth between homes. Whatever grows from one visit to the next is not given back. */
  homes: async (app) => {
    const seen: string[] = [];
    for (const query of ['?home=onestory', '?home=palms', '?home=onestory', '?office=garage-lab', '?home=palms', '?home=onestory']) {
      await app.follow(readAddress(query));
      await app.session.settled;
      await wait(2500);
      seen.push(`${app.id}: ${memory(app)}`);
    }
    return seen;
  },
  /** Goes through the qualities three times and names every texture that is older than the last round, with what made it. */
  textures: async (app) => {
    const { info } = app.engine.renderer, alive = new Map<Texture, string>(), { createTexture, destroyTexture } = info, short = (line: string): string => line.trim().replace(/^at /, '').replace(/ \(.*\/([^/?]+)(?:\?[^:]*)?(:\d+):\d+\)$/, ' $1$2');
    let tier = 0;
    const round = async (n: number): Promise<void> => {
      info.createTexture = (texture, options) => {
        const { width, height } = (texture.image ?? {}) as { width?: number; height?: number }, way = (new Error().stack ?? '').split('\n').slice(2).map(short);
        alive.set(texture, `${n}: quality ${tier}, ${texture.name || texture.constructor.name} ${width} x ${height}: ${way.filter((line) => !/three_webgpu|^(_|async)/.test(line)).slice(0, 9).join(' < ')}`);
        createTexture.call(info, texture, options);
      };
      for (tier of [0, 1, 2]) { app.engine.quality.setManual(tier as 0 | 1 | 2); await app.session.settled; await wait(1500); }
    };
    Error.stackTraceLimit = 80;
    info.destroyTexture = (texture) => { alive.delete(texture); destroyTexture.call(info, texture); };
    await round(1);
    await round(2);
    await round(3);
    return [...alive.values()].filter((line) => !line.startsWith('3'));
  },
  /** Changes the quality, which builds the home again, and tells whether the visitor still stands where they stood. */
  tiers: async (app) => {
    const place = (): string => { const { x, y, z, yaw, pitch } = app.session.nav.view; return [x, y, z, yaw, pitch].map((n) => n.toFixed(3)).join(); }, from = place(), seen: string[] = [];
    for (const tier of [0, 1, 2, 0, 1, 2] as const) {
      app.engine.quality.setManual(tier);
      await app.session.settled;
      await wait(1800);
      seen.push(`${app.engine.quality.tier}: ${place() === from ? 'same place' : place()}, ${memory(app)}`);
    }
    return seen;
  },
};
