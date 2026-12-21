import type { RouteKey } from './city';

/**
 * The example walks cut into equal stretches, each with a score of its own, in the
 * order they are walked. Thirteen stretches, except on the balanced walk: no thirteen
 * scores add up to its figures, and eighteen do.
 *
 * Illustrative, like every figure on the example routes, but they add up: the
 * lowest stretch, the share below the low-scoring line and the route score in
 * `city.ts` all follow from these numbers (walkProfiles.test.ts).
 */
export const walkProfiles: Record<RouteKey, number[]> = {
  fastest: [74, 70, 52, 41, 34, 38, 55, 72, 78, 80, 77, 82, 84],
  balanced: [84, 80, 72, 62, 59, 58, 66, 78, 82, 84, 83, 86, 88, 90, 90, 89, 88, 88],
  safer: [84, 88, 86, 71, 79, 87, 92, 94, 93, 90, 91, 88, 89],
};

/** Where the example draws the line under which a stretch counts as low-scoring. */
export const LOW_SCORING = 60;
