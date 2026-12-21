import type { Point } from './geometry';

/**
 * A camera leaning over the town, as `MapCamera(centerCoordinate:distance:heading:pitch:)`
 * describes one in SwiftUI.
 */
const CAMERA = {
  /** The town point it looks at, and where on the screen that point is held. */
  target: [180, 130] as Point,
  screen: [94, 372] as Point,
  /** Radians from straight down. */
  pitch: 0.79,
  /** Turned so the walk runs up the screen. */
  heading: -0.62,
  distance: 860,
  /** Screen points to a town unit, at the target. */
  scale: 1.06,
} as const;

const cosPitch = Math.cos(CAMERA.pitch);
const sinPitch = Math.sin(CAMERA.pitch);
const cosHeading = Math.cos(CAMERA.heading);
const sinHeading = Math.sin(CAMERA.heading);
const focal = CAMERA.scale * CAMERA.distance;

export type Seen = { at: Point; depth: number };

/** Where a town point, some height off the ground, is seen on the screen. */
export function see([x, y]: Point, height = 0): Seen {
  const dx = x - CAMERA.target[0];
  const dy = y - CAMERA.target[1];
  const side = dx * cosHeading - dy * sinHeading;
  const ahead = -(dx * sinHeading + dy * cosHeading);
  const depth = CAMERA.distance + ahead * sinPitch - height * cosPitch;
  const size = focal / depth;
  return {
    at: [
      CAMERA.screen[0] + side * size,
      CAMERA.screen[1] - (ahead * cosPitch + height * sinPitch) * size,
    ],
    depth,
  };
}

/** How large things at a depth are drawn, next to things at the target. */
export const sizeAt = (depth: number) => focal / depth;
