import type { Point } from '@/town/geometry';

import { home, start } from './walks';

/** Where the map is held: a town point `p` lands on the screen at `p * scale + (x, y)`. */
export type Shot = { x: number; y: number; scale: number };

/** Where the camera goes to hold the whole journey between two heights on the screen. */
export function frameJourney(
  band: { top: number; bottom: number; left?: number; right?: number },
  screenWidth = 393,
): Shot {
  const left = band.left ?? 34;
  const right = screenWidth - (band.right ?? 34);
  const box = {
    left: Math.min(start[0], home[0]) - 6,
    right: Math.max(start[0], home[0]) + 8,
    top: Math.min(start[1], home[1]) - 6,
    bottom: Math.max(start[1], home[1]) + 6,
  };
  const scale = Math.min(
    (right - left) / (box.right - box.left),
    (band.bottom - band.top) / (box.bottom - box.top),
  );
  return {
    scale,
    x: (left + right) / 2 - ((box.left + box.right) / 2) * scale,
    y: (band.top + band.bottom) / 2 - ((box.top + box.bottom) / 2) * scale,
  };
}

/** A town point as a point on the screen. */
export const onScreen = (shot: Shot, [x, y]: Point): Point => [
  x * shot.scale + shot.x,
  y * shot.scale + shot.y,
];
