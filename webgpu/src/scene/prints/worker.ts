import type { Print } from '../geometry/MeshBuilder';
import { withShare } from '../shares';
import { paintPrint } from './paint';

/** Pictures of a place, by its id. `size`: texels along the side of one. */
export interface PaintJob { place: string; pictures: { index: number; size: number; print: Print }[] }
export interface Painted { index: number; pixels: Uint8ClampedArray<ArrayBuffer> }

const port = self as unknown as { onmessage: ((event: MessageEvent<PaintJob>) => void) | null; postMessage(message: Painted, transfer: Transferable[]): void };
port.onmessage = ({ data: { place, pictures } }) => {
  void (async () => {
    for (const { index, size, print } of pictures) {
      const pixels = new Uint8ClampedArray(size * size * 4);
      await withShare(place, () => { paintPrint(print, size, pixels); });
      port.postMessage({ index, pixels }, [pixels.buffer]);
    }
  })().catch((error: unknown) => { reportError(error); });
};
