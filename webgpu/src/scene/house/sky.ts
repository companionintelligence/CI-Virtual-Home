import type { Zone } from '../geometry/MeshBuilder';

/** The zone of everything in the open. It has a file of its own so that the page can read what the shaders and the builders share without loading the builders. */
export const SKY: Zone = 'sky';
