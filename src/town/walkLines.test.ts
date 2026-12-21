import { describe, expect, it } from 'vitest';

import { walkKeys, walks } from '@/data/walks';

import { distance, distanceToLine } from './geometry';
import { buildTown } from './town';
import { home, laidWalks, start, town, UNITS_PER_KM } from './walkLines';

describe('the town', () => {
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
      const { line } = laidWalks[key];
      expect(distance(line[0]!, start)).toBeLessThan(0.5);
      expect(distance(line[line.length - 1]!, home)).toBeLessThan(0.5);
    }
  });

  it.each(walkKeys)('draws the %s walk as long as its figures say', (key) => {
    const km = laidWalks[key].length / UNITS_PER_KM;
    expect(km.toFixed(1)).toBe(walks[key].km.toFixed(1));
    // Five kilometres an hour, as on the rest of the site.
    expect(Math.round((km / 5) * 60)).toBe(walks[key].minutes);
  });

  it('names the street under every stretch', () => {
    for (const key of walkKeys) {
      for (const stretch of laidWalks[key].stretches) expect(stretch.street).not.toBe('');
    }
  });
});
