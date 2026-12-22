import type { RouteKey } from '@/data/city';
import { walkProfiles } from '@/data/walkProfiles';

import { fillet, lengthOf, slice, type Point } from './geometry';
import { buildTown, cornerId, type Street, type Town } from './town';

/**
 * The three example walks, laid along the streets of the town.
 *
 * Their times and distances are the site's own (`data/city.ts`), and `walkLines.test.ts`
 * checks that the lines drawn here are as long, next to each other, as those figures say.
 */

/** The scale of the town, at which every walk is as long as its figures say. */
export const UNITS_PER_KM = 312.6;

/** The corners each walk turns at, from the library to home. */
export const turns: Record<RouteKey, Array<[number, number]>> = {
  fastest: [
    [-1, 11],
    [0, 11],
    [0, 9],
    [5, 4],
    [11, 4],
    [11, 1],
  ],
  balanced: [
    [-1, 11],
    [0, 11],
    [0, 9],
    [5, 9],
    [5, 7],
    [6, 7],
    [9, 4],
    [11, 4],
    [11, 1],
  ],
  safer: [
    [-1, 11],
    [11, 11],
    [11, 1],
  ],
};

/** Names for the streets the walks use, by the street's own number. */
const streetNames: Record<string, string> = {
  'across:11': 'Station Road',
  'across:4': 'Albion Road',
  'across:9': 'Park Row',
  'across:7': 'Chapel Street',
  'down:0': 'Library Lane',
  'down:5': 'Priory Road',
  'down:11': 'Market Street',
  park: 'Meadow Park path',
  slant: 'Mill Lane',
};

export type LaidStretch = {
  street: string;
  line: Point[];
  /** Halfway along it, for a marker. */
  middle: Point;
};

export type LaidWalk = { line: Point[]; length: number; stretches: LaidStretch[] };

type Leg = { line: Point[]; street: string };

function legsBetween(town: Town, from: [number, number], to: [number, number]): Leg[] {
  const direct = (a: string, b: string): Street | undefined =>
    town.streets.find(
      (street) => (street.from === a && street.to === b) || (street.from === b && street.to === a),
    );
  const oriented = (street: Street, start: string) =>
    street.from === start ? street.line : [...street.line].reverse();

  const park = direct(cornerId(...from), cornerId(...to));
  if (park?.kind === 'footpath') {
    return [{ line: oriented(park, cornerId(...from)), street: streetNames.park! }];
  }

  const stepI = Math.sign(to[0] - from[0]);
  const stepJ = Math.sign(to[1] - from[1]);
  const count = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
  const name =
    stepI && stepJ
      ? streetNames.slant!
      : (streetNames[stepI ? `across:${from[1]}` : `down:${from[0]}`] ?? '');

  return Array.from({ length: count }, (_, index) => {
    const a = cornerId(from[0] + stepI * index, from[1] + stepJ * index);
    const b = cornerId(from[0] + stepI * (index + 1), from[1] + stepJ * (index + 1));
    const street = direct(a, b);
    if (!street) throw new Error(`No street joins ${a} and ${b}`);
    return { line: oriented(street, a), street: name };
  });
}

function layWalk(town: Town, key: RouteKey): LaidWalk {
  const corners = turns[key];
  const legs = corners
    .slice(1)
    .flatMap((corner, index) => legsBetween(town, corners[index]!, corner));

  const line = fillet(
    legs
      .flatMap((leg) => leg.line)
      .filter((point, index, all) => {
        const before = all[index - 1];
        return !before || Math.hypot(point[0] - before[0], point[1] - before[1]) > 0.5;
      }),
    4,
  );
  const length = lengthOf(line);

  // Which street each distance along the walk is on.
  let travelled = 0;
  const signs = legs.map((leg) => {
    travelled += lengthOf(leg.line);
    return { until: travelled, street: leg.street };
  });
  const streetAt = (along: number) =>
    (signs.find((sign) => (along / length) * travelled <= sign.until) ?? signs[signs.length - 1]!)
      .street;

  const count = walkProfiles[key].length;
  const span = length / count;
  const stretches = Array.from({ length: count }, (_, index): LaidStretch => {
    const from = span * index;
    return {
      street: streetAt(from + span / 2),
      line: slice(line, from, from + span),
      middle: slice(line, from + span / 2, from + span)[0]!,
    };
  });

  return { line, length, stretches };
}

export const town = buildTown();

export const laidWalks: Record<RouteKey, LaidWalk> = {
  fastest: layWalk(town, 'fastest'),
  balanced: layWalk(town, 'balanced'),
  safer: layWalk(town, 'safer'),
};

const { line } = laidWalks.safer;
export const start: Point = line[0]!;
export const home: Point = line[line.length - 1]!;
