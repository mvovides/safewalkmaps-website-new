import { getRoute, type RouteFactor, type RouteKey } from './city';
import { walkProfiles } from './walkProfiles';

/**
 * The three example walks as the app shows them.
 *
 * Times, distances and scores come from `city.ts`, so the phone and the page around it
 * can never disagree.
 */
export type Walk = {
  key: RouteKey;
  name: string;
  minutes: number;
  km: number;
  /** Clock time on arrival, setting off at the time in the status bar. */
  arrive: string;
  score: number;
  /** How each stretch scores, in the order they are walked. */
  scores: number[];
  lowest: number;
  /** Why the lowest stretch is the lowest. */
  lowestReason: string;
  /** Share of the walk that scores low, as a percentage. */
  lowShare: number;
  confidence: number;
  summary: string;
  factors: RouteFactor[];
};

const lowestReasons: Record<RouteKey, string> = {
  fastest: 'no lighting',
  balanced: 'quiet, along the park wall',
  safer: 'older lighting data',
};

const LEAVE = { hours: 23, minutes: 41 } as const;
/** The time on the phone, and at the end of the opening. */
export const leaveAt = `${LEAVE.hours}:${LEAVE.minutes}`;

/** The clock, some minutes after setting off. */
export function clockAfter(minutes: number): string {
  const total = (LEAVE.hours * 60 + LEAVE.minutes + minutes) % (24 * 60);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

function describeWalk(key: RouteKey): Walk {
  const route = getRoute(key);
  return {
    key,
    name: route.name,
    minutes: route.minutes,
    km: route.distanceKm,
    arrive: clockAfter(route.minutes),
    score: route.safetyScore,
    scores: walkProfiles[key],
    lowest: route.lowestSegment,
    lowestReason: lowestReasons[key],
    lowShare: route.exposurePercent,
    confidence: route.confidencePercent,
    summary: route.summary,
    factors: route.factors,
  };
}

export const walkKeys: RouteKey[] = ['fastest', 'balanced', 'safer'];

export const walks: Record<RouteKey, Walk> = {
  fastest: describeWalk('fastest'),
  balanced: describeWalk('balanced'),
  safer: describeWalk('safer'),
};

/** Which stretch of a walk scores lowest. */
export const lowestStretch = ({ scores }: { scores: number[] }) =>
  scores.indexOf(Math.min(...scores));

/** What a stretch's score means on the street, said plainly and without promising anything. */
export function describeStretch(score: number): string {
  if (score >= 85) return 'Lit, with people about';
  if (score >= 70) return 'Lit, quieter at this hour';
  if (score >= 60) return 'Dimmer, few people about';
  return 'Little or no lighting';
}
