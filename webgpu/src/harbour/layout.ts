import type { Place } from '@opencompanion/harbour';
import type { Vec3 } from '../scene/geometry/MeshBuilder';

export type District = 'village' | 'city';
export function district() {
  const value = new URLSearchParams(location.search).get('harbour');
  return value === 'city' || value === 'village' ? value : undefined;
}

export const deck = -0.51;
// Metres in the coastal home's coordinate frame. Work surfaces face south.
export const stops = {
  home: [-15.8, deck, 5.45],
  studio: [-26, deck, -5],
  shop: [-38, deck, -5],
  screen: [-50, deck, -6.5],
  market: [-34, deck, 3.6],
  yard: [-46, deck, 7.6],
} satisfies Record<Place, Vec3>;
export const stations = ['studio', 'yard', 'screen', 'shop'] as const;
export const view = (place: Place): Vec3 => {
  const [x, y, z] = stops[place];
  return [x, y, z + 3.9];
};
