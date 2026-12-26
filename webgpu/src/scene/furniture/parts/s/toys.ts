import type { PieceSet } from '../../kit';
import { smallToy } from './toys2';
import { toyVehicle } from './toys3';
import { floorToy } from './toys4';
import { bell, headgear } from './toys5';

export const toys: PieceSet = {
  'small-toy': { size: [0.22, 0.15, 0.18], mount: 'top', build: smallToy },
  'toy-vehicle': { size: [0.4, 0.22, 0.16], mount: 'top', build: toyVehicle },
  'floor-toy': { size: [0.58, 0.6, 0.56], build: floorToy },
  headgear: { size: [0.28, 0.16, 0.28], mount: 'top', build: headgear },
  bell: { size: [0.3, 0.16, 0.2], mount: 'top', build: bell },
};
