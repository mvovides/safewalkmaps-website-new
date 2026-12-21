import { getRoute, type RouteFactor, type RouteKey } from '@/data/city';
import { walkProfiles } from '@/data/walkProfiles';

import { fillet, lengthOf, slice, type Point } from './geometry';
import { buildTown, cornerId, type Street, type Town } from './town';

/**
 * The three example walks, laid along the streets of the concept town.
 *
 * Times, distances and scores are the site's own (`city.ts`), so a concept can go on
 * the landing page without the figures on it disagreeing with the rest of the site.
 * `walks.test.ts` checks that the lines drawn here are as long, next to each other, as
 * those figures say.
 */

export type WalkKey = RouteKey;

/** The scale of the town, at which every walk is as long as its figures say. */
export const UNITS_PER_KM = 312.6;

/** The label in the app. The site itself says "Safer"; see docs/app-concepts.md. */
export const walkNames: Record<WalkKey, string> = {
  fastest: 'Fastest',
  balanced: 'Balanced',
  safer: 'Safest',
};

/** The corners each walk turns at, from the library to home. */
const turns: Record<WalkKey, Array<[number, number]>> = {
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

export type Stretch = {
  score: number;
  line: Point[];
  street: string;
  /** Halfway along it, for a marker. */
  middle: Point;
};

export type Walk = {
  key: WalkKey;
  name: string;
  minutes: number;
  km: number;
  /** Clock time on arrival, setting off at the time in the status bar. */
  arrive: string;
  score: number;
  lowest: number;
  /** Why the lowest stretch is the lowest. */
  lowestReason: string;
  /** Share of the walk that scores low, as a percentage. */
  lowShare: number;
  confidence: number;
  summary: string;
  factors: RouteFactor[];
  line: Point[];
  length: number;
  stretches: Stretch[];
};

/** Thirteen stretches cannot average out to the balanced route's figures; eighteen can. */
const profiles: Record<WalkKey, number[]> = {
  ...walkProfiles,
  balanced: [84, 80, 72, 62, 59, 58, 66, 78, 82, 84, 83, 86, 88, 90, 90, 89, 88, 88],
};

const lowestReasons: Record<WalkKey, string> = {
  fastest: 'no lighting',
  balanced: 'quiet, along the park wall',
  safer: 'older lighting data',
};

const LEAVE = { hours: 23, minutes: 41 } as const;
export const leaveAt = `${LEAVE.hours}:${LEAVE.minutes}`;

function clockAfter(minutes: number): string {
  const total = (LEAVE.hours * 60 + LEAVE.minutes + minutes) % (24 * 60);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/** Which stretch of a walk scores lowest. */
export const lowestStretch = ({ stretches }: Walk) =>
  stretches.reduce(
    (lowest, stretch, index) => (stretch.score < stretches[lowest]!.score ? index : lowest),
    0,
  );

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

function layWalk(town: Town, key: WalkKey): Walk {
  const route = getRoute(key);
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

  const scores = profiles[key];
  const span = length / scores.length;
  const stretches = scores.map((score, index): Stretch => {
    const from = span * index;
    return {
      score,
      line: slice(line, from, from + span),
      middle: slice(line, from + span / 2, from + span)[0]!,
      street: streetAt(from + span / 2),
    };
  });

  return {
    key,
    name: walkNames[key],
    minutes: route.minutes,
    km: route.distanceKm,
    arrive: clockAfter(route.minutes),
    score: route.safetyScore,
    lowest: route.lowestSegment,
    lowestReason: lowestReasons[key],
    lowShare: route.exposurePercent,
    confidence: route.confidencePercent,
    summary: route.summary,
    factors: route.factors,
    line,
    length,
    stretches,
  };
}

export const town = buildTown();

export const walkKeys: WalkKey[] = ['fastest', 'balanced', 'safer'];

export const walks: Record<WalkKey, Walk> = {
  fastest: layWalk(town, 'fastest'),
  balanced: layWalk(town, 'balanced'),
  safer: layWalk(town, 'safer'),
};

export const start: Point = walks.safer.line[0]!;
export const home: Point = walks.safer.line[walks.safer.line.length - 1]!;
