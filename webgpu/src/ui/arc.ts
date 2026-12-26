/** The hours that the sky over the little house runs through. */
export const DAY = { from: 5, to: 21 } as const;
/** Hours, and how far along the arc they are: the ones in which the light changes most get the most room. */
const KNOTS: readonly (readonly [number, number])[] = [[DAY.from, 0], [9, 0.24], [12.8, 0.5], [16.9, 0.74], [17.88, 0.875], [DAY.to, 1]];

const along = (v: number, from: 0 | 1): number => {
  const to = from === 0 ? 1 : 0, i = Math.max(1, KNOTS.findIndex((k, n) => n > 0 && v <= k[from]!)), a = KNOTS[i - 1]!, b = KNOTS[i]!;
  return a[to]! + (b[to]! - a[to]!) * Math.min(1, Math.max(0, (v - a[from]!) / (b[from]! - a[from]!)));
};
/** From 0 at the left end of the arc, at dawn, to 1 at the right one. */
export const shareOf = (hour: number): number => (hour >= DAY.to ? 1 : along(hour, 0));
export const hourOf = (share: number): number => (share >= 1 ? DAY.to : along(share, 1));

/** Half an ellipse that stands on its horizon, in pixels. */
export interface Dome { x: number; y: number; rx: number; ry: number }
export const onDome = ({ x, y, rx, ry }: Dome, share: number): [number, number] => [x - Math.cos(share * Math.PI) * rx, y - Math.sin(share * Math.PI) * ry];
/** The place on the arc that a pointer is closest to. Below the horizon it stays at the end on that side. */
export function shareAt({ x, y, rx, ry }: Dome, px: number, py: number): number {
  const up = (y - py) / ry, right = (px - x) / rx;
  return up <= 0 ? (right < 0 ? 0 : 1) : 1 - Math.atan2(up, right) / Math.PI;
}
