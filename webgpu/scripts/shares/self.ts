/** What the workers of the page find around them, as far as they need it in Node: somebody to talk to, and a canvas on which nothing shows. It has to be imported before they are. */

type Hears = (event: { data: unknown }) => void;
/** What each worker does with a message, in the order in which they are imported. */
export const workers: Hears[] = [];
/** Is told what they say. */
export const page: { hear: (message: unknown) => void } = { hear: () => undefined };

/** Whatever is asked of it, and whatever is done with that: it stays nothing, and counts as 0. */
const nothing: unknown = new Proxy(function () { /* Can be called, and also made. */ }, { get: (_, key) => (key === Symbol.toPrimitive ? () => 0 : nothing), set: () => true, apply: () => nothing, construct: () => nothing as object });
class Canvas {
  width: number; height: number;
  constructor(width: number, height: number) { this.width = width; this.height = height; }
  getContext(): unknown {
    const kept: Record<PropertyKey, unknown> = { getImageData: (_x: number, _y: number, width: number, height: number) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }) };
    return new Proxy(kept, { get: (_, key) => (key in kept ? kept[key] : nothing) });
  }
}

Object.assign(globalThis, { self: globalThis, OffscreenCanvas: Canvas, Path2D: nothing, postMessage: (message: unknown) => { page.hear(message); }, reportError: (error: unknown) => { throw error; } });
Object.defineProperty(globalThis, 'onmessage', { set: (hears: Hears) => { workers.push(hears); } });
