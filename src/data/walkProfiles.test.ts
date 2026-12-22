import { describe, expect, it } from 'vitest';

import { getRoute } from './city';
import { LOW_SCORING, walkProfiles } from './walkProfiles';

describe.each(['fastest', 'balanced', 'safer'] as const)(
  'the %s walk, stretch by stretch',
  (key) => {
    const route = getRoute(key);
    const scores = walkProfiles[key];
    const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;

    it('has the lowest stretch the route says it has', () => {
      expect(Math.min(...scores)).toBe(route.lowestSegment);
    });

    it('has the share of low-scoring stretches the route says it has', () => {
      const low = scores.filter((score) => score < LOW_SCORING).length;
      expect(Math.round((low / scores.length) * 100)).toBe(route.exposurePercent);
    });

    it('scores a little below its plain average, because the worst stretch counts against it', () => {
      expect(route.safetyScore).toBeLessThan(mean);
      expect(mean - route.safetyScore).toBeLessThan(5);
    });
  },
);
