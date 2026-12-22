import { describe, expect, it } from 'vitest';

import { homeOnMap, startOnMap, townFrame, walkingView, walksOnMap } from '@/data/townMap';
import { walkKeys, walks } from '@/data/walks';

import { drawWalks, FRAME } from './draw';
import { alongTo, distanceToLine, simplify, type Point } from './geometry';

describe('the committed map data', () => {
  it('is what the town draws today: run `npm run draw:town` if this fails', () => {
    expect({
      frame: townFrame,
      start: startOnMap,
      home: homeOnMap,
      walks: walksOnMap,
      walking: walkingView,
    }).toEqual(drawWalks());
  });

  it('has a place on the map for every score', () => {
    for (const key of walkKeys) {
      expect(walksOnMap[key].stretches).toHaveLength(walks[key].scores.length);
    }
  });

  it('keeps every walk inside the picture', () => {
    for (const key of walkKeys) {
      for (const { at } of walksOnMap[key].stretches) {
        expect(at[0]).toBeGreaterThan(FRAME.x);
        expect(at[0]).toBeLessThan(FRAME.x + FRAME.width);
        expect(at[1]).toBeGreaterThan(FRAME.y);
        expect(at[1]).toBeLessThan(FRAME.y + FRAME.height);
      }
    }
  });
});

describe('simplify', () => {
  it('drops points on a straight run and keeps the corners', () => {
    const line: Point[] = [
      [0, 0],
      [4, 0.02],
      [10, 0],
      [10, 6],
      [10, 12],
    ];
    expect(simplify(line, 0.1)).toEqual([
      [0, 0],
      [10, 0],
      [10, 12],
    ]);
  });

  it('never strays further than it is allowed to', () => {
    const arc = Array.from({ length: 60 }, (_, index): Point => {
      const angle = (index / 59) * Math.PI;
      return [Math.cos(angle) * 40, Math.sin(angle) * 40];
    });
    const simpler = simplify(arc, 0.5);
    expect(simpler.length).toBeLessThan(arc.length / 2);
    for (const point of arc) expect(distanceToLine(point, simpler)).toBeLessThanOrEqual(0.5);
  });
});

describe('alongTo', () => {
  const line: Point[] = [
    [0, 0],
    [10, 0],
    [10, 20],
  ];

  it('finds how far along a line a point on it is', () => {
    expect(alongTo(line, [10, 5])).toBe(15);
  });

  it('measures to the nearest point when the point is off the line', () => {
    expect(alongTo(line, [4, -3])).toBe(4);
    expect(alongTo(line, [-5, -5])).toBe(0);
  });
});
