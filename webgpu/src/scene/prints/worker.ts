import type { Print } from '../geometry/MeshBuilder';
import { paintPrint } from './paint';

/** `size`: texels along the side of the picture. */
export type PaintJob = { index: number; size: number; print: Print }[];
export interface Painted { index: number; pixels: Uint8ClampedArray<ArrayBuffer> }

const port = self as unknown as { onmessage: ((event: MessageEvent<PaintJob>) => void) | null; postMessage(message: Painted, transfer: Transferable[]): void };
port.onmessage = ({ data }) => {
  for (const { index, size, print } of data) {
    const pixels = new Uint8ClampedArray(size * size * 4);
    paintPrint(print, size, pixels);
    port.postMessage({ index, pixels }, [pixels.buffer]);
  }
};
