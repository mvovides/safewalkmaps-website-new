import type { RouteKey } from './city';

/**
 * The example walks cut into thirteen equal stretches, each with a score of its
 * own, in the order they are walked.
 *
 * Illustrative, like every figure on the example routes, but they add up: the
 * lowest stretch, the share below the low-scoring line and the route score in
 * `city.ts` all follow from these numbers (walkProfiles.test.ts).
 */
export const walkProfiles: Record<Exclude<RouteKey, 'balanced'>, number[]> = {
  fastest: [74, 70, 52, 41, 34, 38, 55, 72, 78, 80, 77, 82, 84],
  safer: [84, 88, 86, 71, 79, 87, 92, 94, 93, 90, 91, 88, 89],
};

/** Where the example draws the line under which a stretch counts as low-scoring. */
export const LOW_SCORING = 60;
