import type { PieceSet } from '../../kit';
import { gear2, nth } from './floorgear2';
import { gear3 } from './floorgear3';
import { furniture } from './floorgear4';
import { bins, poolGear } from './floorgear5';

export const floorgear: PieceSet = {
  'floor-gear': { size: [0.58, 1.2, 0.52], build: nth([...gear2, ...gear3]) },
  'small-furniture': { size: [0.6, 0.95, 0.5], build: nth(furniture) },
  'waste-bins': { size: [0.66, 0.6, 0.38], build: nth(bins) },
  'pool-gear': { size: [1.8, 0.5, 0.45], build: nth(poolGear) },
};
