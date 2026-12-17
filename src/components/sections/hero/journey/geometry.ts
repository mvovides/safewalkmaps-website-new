/**
 * The shape of the opening: where the two walks go, worked out from the size of
 * the screen. Pure numbers, no DOM, so the claims the picture makes can be tested.
 */

export type Point = readonly [x: number, y: number];

/** Everything the plan needs to know about the page, in stage pixels. */
export type Measurements = {
  /** The pinned stage. */
  width: number;
  height: number;
  /** Bottom edge of the logo: both walks start here. */
  shieldBottom: number;
  /** The hero below the stage, measured from the stage's left edge and the hero's top. */
  phone: { left: number; top: number; width: number };
  copy: { left: number; top: number };
};

export type JourneyPlan = {
  width: number;
  height: number;
  /** Phone and copy sit side by side. */
  wide: boolean;
  /** The column the walks set off down, and the streets they turn at. */
  startX: number;
  midX: number;
  endX: number;
  top: number;
  firstY: number;
  turnY: number;
  endY: number;
  /** Side of the park the direct walk cuts across. */
  park: number;
  safer: Point[];
  fastest: Point[];
  /** From the end of the safer walk down into the hero, past the stage. */
  tail: Point[];
};

/** Distances of the example walk, as shown in the app mockups: see data/city.ts. */
export const FASTEST_KM = 1.7;
export const SAFER_KM = 2.0;

/**
 * Cutting the corner of a square of side `s` saves (2 - √2)s. This share of the
 * longer walk therefore makes the two lines measure exactly 1.7 to 2.0.
 */
const PARK_SHARE = (1 - FASTEST_KM / SAFER_KM) / (2 - Math.SQRT2);

/** Width from which the hero sets the phone beside the copy (matches journey.css). */
const WIDE_FROM = 1000;
/** The two lines leave the logo side by side, this far either side of centre. */
const PAIR_GAP = 4;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function planJourney({
  width,
  height,
  shieldBottom,
  phone,
  copy,
}: Measurements): JourneyPlan {
  const wide = width >= WIDE_FROM;
  const startX = Math.round(width / 2);
  const top = Math.round(shieldBottom) + 4;
  // A very short screen (a phone on its side) has no room to spare at the foot.
  const endY = Math.round(height * (height < 520 ? 0.94 : 0.89));
  const endX = wide
    ? Math.round(phone.left + phone.width / 2)
    : startX + Math.round(Math.min(150, width / 2 - 46));

  const across = endX - startX;
  const down = endY - top;
  const park = Math.round(clamp((across + down) * PARK_SHARE, 0, Math.min(across, down) * 0.68));
  const firstY = Math.round(top + Math.max(24, (down - park) * 0.4));
  const turnY = endY - park;
  const midX = startX + park;

  const safer: Point[] = [
    [startX + PAIR_GAP, top],
    [startX + PAIR_GAP, firstY],
    [midX, firstY],
    [midX, turnY],
    [endX, turnY],
    [endX, endY],
  ];
  const fastest: Point[] = [
    [startX - PAIR_GAP, top],
    [startX - PAIR_GAP, turnY],
    [midX - PAIR_GAP, endY],
    [endX, endY],
  ];

  // Beside the copy the line runs straight down into the phone. Stacked, it
  // crosses over and leads to the first line of the copy instead.
  const tail: Point[] = wide
    ? [[endX, height + phone.top + 8]]
    : [
        [endX, height + 34],
        [copy.left + 4, height + 34],
        [copy.left + 4, height + copy.top - 12],
      ];

  return {
    width,
    height,
    wide,
    startX,
    midX,
    endX,
    top,
    firstY,
    turnY,
    endY,
    park,
    safer,
    fastest,
    tail,
  };
}

/** Length of a polyline. */
export function lengthOf(points: readonly Point[]): number {
  let total = 0;
  points.forEach((point, index) => {
    const previous = points[index - 1];
    if (previous) total += Math.hypot(point[0] - previous[0], point[1] - previous[1]);
  });
  return total;
}

/** A polyline as path data, with its corners rounded off. */
export function roundedPath(points: readonly Point[], radius: number): string {
  return points
    .map((point, index) => {
      const previous = points[index - 1];
      const next = points[index + 1];
      if (!previous) return `M ${point[0]} ${point[1]}`;
      if (!next) return `L ${point[0]} ${point[1]}`;
      const before = Math.hypot(point[0] - previous[0], point[1] - previous[1]);
      const after = Math.hypot(next[0] - point[0], next[1] - point[1]);
      const r = Math.min(radius, before / 2, after / 2);
      if (r === 0) return `L ${point[0]} ${point[1]}`;
      const towards = (to: Point, distance: number) =>
        `${(point[0] + ((to[0] - point[0]) / distance) * r).toFixed(2)} ${(point[1] + ((to[1] - point[1]) / distance) * r).toFixed(2)}`;
      return `L ${towards(previous, before)} Q ${point[0]} ${point[1]} ${towards(next, after)}`;
    })
    .join(' ');
}
