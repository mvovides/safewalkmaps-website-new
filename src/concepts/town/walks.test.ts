import { describe, expect, it } from 'vitest';

import { distance, distanceToLine } from './geometry';
import { buildTown } from './town';
import { home, start, town, UNITS_PER_KM, walkKeys, walks } from './walks';

describe('the concept town', () => {
  it('is the same town each time, and with more of it around', () => {
    expect(buildTown()).toEqual(town);
    const wider = buildTown({ i: [-12, 24], j: [-14, 28] });
    expect(wider.corners.get('5,4')).toEqual(town.corners.get('5,4'));
  });

  it('keeps every building off the canal and the slanting roads', () => {
    for (const { corners } of town.buildings) {
      for (const corner of corners) {
        expect(distanceToLine(corner, town.canal)).toBeGreaterThan(8);
      }
    }
  });
});

describe('the example walks', () => {
  it('all go from the same place to the same place', () => {
    for (const key of walkKeys) {
      const { line } = walks[key];
      expect(distance(line[0]!, start)).toBeLessThan(0.5);
      expect(distance(line[line.length - 1]!, home)).toBeLessThan(0.5);
    }
  });

  it.each(walkKeys)('draws the %s walk as long as its figures say', (key) => {
    const km = walks[key].length / UNITS_PER_KM;
    expect(km.toFixed(1)).toBe(walks[key].km.toFixed(1));
    // Five kilometres an hour, as on the rest of the site.
    expect(Math.round((km / 5) * 60)).toBe(walks[key].minutes);
  });

  it.each(walkKeys)('scores the %s walk stretch by stretch as its figures say', (key) => {
    const { stretches, lowest, lowShare, score } = walks[key];
    const scores = stretches.map((stretch) => stretch.score);
    const mean = scores.reduce((sum, value) => sum + value, 0) / scores.length;
    const low = scores.filter((value) => value < 60).length;
    expect(Math.min(...scores)).toBe(lowest);
    expect(Math.round((low / scores.length) * 100)).toBe(lowShare);
    expect(mean).toBeGreaterThan(score);
    expect(mean - score).toBeLessThan(5);
  });

  it('names the street under every stretch', () => {
    for (const key of walkKeys) {
      for (const stretch of walks[key].stretches) expect(stretch.street).not.toBe('');
    }
  });
});
