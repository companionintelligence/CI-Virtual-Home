import type { Piece, PieceSet } from './kit';
import { wallClock } from './parts/c/clocks';
import { pick } from './parts/c/common';
import { gallery, triptych, wallHanging } from './parts/c/hangings';
import { archMirror, leanerMirror, roundMirror } from './parts/c/mirrors';
import { framed, inks, stretched, subject } from './parts/c/pictures';
import { television } from './parts/c/television';

const whole = ({ w, h, d }: Piece): { x: number; y: number; w: number; h: number; back: number } => ({ x: 0, y: h / 2, w, h, back: -d / 2 });
const salt = (p: Piece): number => p.random() * 9973;
const ON_WALL = { mount: 'wall' } as const;

/** What hangs on walls. A piece's `y` is its lower edge; see furnish.ts for how homes measure theirs. */
export const wallArt: PieceSet = {
  'wall-art': { size: [0.8, 0.6, 0.04], ...ON_WALL, build: (p) => { const name = subject(p), colors = inks(p); framed(p, whole(p), name, colors, salt(p)); } },
  'framed-print': { size: [0.6, 0.8, 0.04], ...ON_WALL, build: (p) => { const name = subject(p), colors = inks(p); framed(p, whole(p), name, colors, salt(p), { mount: 0.15 }); } },
  'canvas-art': { size: [0.9, 0.6, 0.04], ...ON_WALL, build: (p) => { const name = subject(p), colors = inks(p); if (pick(p, [true, true, false])) stretched(p, whole(p), name, colors, salt(p)); else framed(p, whole(p), name, colors, salt(p), { floats: true }); } },
  triptych: { size: [1.5, 0.7, 0.04], ...ON_WALL, build: triptych }, 'gallery-wall': { size: [1.6, 0.9, 0.04], ...ON_WALL, build: gallery },
  'wall-hanging': { size: [0.6, 0.76, 0.04], ...ON_WALL, build: wallHanging },
  'round-mirror': { size: [0.6, 0.6, 0.04], ...ON_WALL, build: roundMirror }, 'arch-mirror': { size: [0.7, 1.3, 0.04], ...ON_WALL, build: archMirror }, 'leaner-mirror': { size: [0.56, 1.58, 0.2], build: leanerMirror },
  'wall-clock': { size: [0.32, 0.32, 0.07], ...ON_WALL, build: wallClock }, 'wall-tv': { size: [1.6, 0.9, 0.05], ...ON_WALL, build: television },
};
