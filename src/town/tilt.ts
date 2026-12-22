import type { Point } from './geometry';

/**
 * A camera leaning over the town, as `MapCamera(centerCoordinate:distance:heading:pitch:)`
 * describes one in SwiftUI.
 */
export type CameraSettings = {
  /** The town point it looks at, and where on the screen that point is held. */
  target: Point;
  screen: Point;
  /** Radians from straight down. */
  pitch: number;
  /** Radians; turns the town so that one direction runs up the screen. */
  heading: number;
  distance: number;
  /** Screen points to a town unit, at the target. */
  scale: number;
};

export type Seen = { at: Point; depth: number };

export type Camera = {
  /** Where a town point, some height off the ground, is seen on the screen. */
  see: (point: Point, height?: number) => Seen;
  /** How large things at a depth are drawn, next to things at the target. */
  sizeAt: (depth: number) => number;
};

export function makeCamera({
  target,
  screen,
  pitch,
  heading,
  distance,
  scale,
}: CameraSettings): Camera {
  const cosPitch = Math.cos(pitch);
  const sinPitch = Math.sin(pitch);
  const cosHeading = Math.cos(heading);
  const sinHeading = Math.sin(heading);
  const focal = scale * distance;

  return {
    see([x, y], height = 0) {
      const dx = x - target[0];
      const dy = y - target[1];
      const side = dx * cosHeading - dy * sinHeading;
      const ahead = -(dx * sinHeading + dy * cosHeading);
      const depth = distance + ahead * sinPitch - height * cosPitch;
      const size = focal / depth;
      return {
        at: [screen[0] + side * size, screen[1] - (ahead * cosPitch + height * sinPitch) * size],
        depth,
      };
    },
    sizeAt: (depth) => focal / depth,
  };
}

/** The heading at which a direction of travel runs straight up the screen. */
export const headingAlong = ([dx, dy]: Point) => Math.atan2(-dx, -dy);

/** The camera of the route screen: the whole journey, with the walk running up the screen. */
export const overview = makeCamera({
  target: [180, 130],
  screen: [94, 372],
  pitch: 0.79,
  heading: -0.62,
  distance: 860,
  scale: 1.06,
});
