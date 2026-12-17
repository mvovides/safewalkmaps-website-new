import { describe, expect, it } from 'vitest';

import {
  FASTEST_KM,
  lengthOf,
  planJourney,
  roundedPath,
  SAFER_KM,
  type Measurements,
} from './geometry';
import { planTown } from './town';

/** Roughly what each screen measures in a browser. */
const screens: Record<string, Measurements> = {
  'small phone': {
    width: 320,
    height: 568,
    shieldBottom: 290,
    phone: { left: 20, top: 520, width: 280 },
    copy: { left: 20, top: 104 },
  },
  phone: {
    width: 390,
    height: 844,
    shieldBottom: 390,
    phone: { left: 39, top: 560, width: 312 },
    copy: { left: 20, top: 104 },
  },
  'phone on its side': {
    width: 844,
    height: 390,
    shieldBottom: 210,
    phone: { left: 266, top: 480, width: 312 },
    copy: { left: 34, top: 104 },
  },
  desktop: {
    width: 1440,
    height: 900,
    shieldBottom: 500,
    phone: { left: 845, top: 80, width: 312 },
    copy: { left: 120, top: 250 },
  },
};

describe('planJourney', () => {
  it.each(Object.entries(screens))(
    'draws the two walks in the same proportion as their distances on a %s',
    (_name, measurements) => {
      const plan = planJourney(measurements);
      const drawn = lengthOf(plan.fastest) / lengthOf(plan.safer);
      expect(Math.abs(drawn - FASTEST_KM / SAFER_KM)).toBeLessThan(0.05);
    },
  );

  it.each(Object.entries(screens))('keeps both walks on a %s', (_name, measurements) => {
    const plan = planJourney(measurements);
    for (const [x, y] of [...plan.safer, ...plan.fastest]) {
      expect(x).toBeGreaterThan(16);
      expect(x).toBeLessThan(measurements.width - 16);
      expect(y).toBeGreaterThanOrEqual(measurements.shieldBottom);
      expect(y).toBeLessThan(measurements.height);
    }
  });

  it('starts both walks beneath the logo and ends them in the same place', () => {
    const { safer, fastest, width } = planJourney(screens.phone as Measurements);
    expect(Math.abs((safer[0]?.[0] ?? 0) - width / 2)).toBeLessThanOrEqual(4);
    expect(Math.abs((fastest[0]?.[0] ?? 0) - width / 2)).toBeLessThanOrEqual(4);
    expect(safer[safer.length - 1]).toEqual(fastest[fastest.length - 1]);
  });

  it('leads into the phone beside the copy, and into the copy when stacked', () => {
    const desktop = screens.desktop as Measurements;
    const [end] = planJourney(desktop).tail.slice(-1);
    expect(end?.[0]).toBe(desktop.phone.left + desktop.phone.width / 2);

    const phone = screens.phone as Measurements;
    const [stacked] = planJourney(phone).tail.slice(-1);
    expect(stacked?.[0]).toBe(phone.copy.left + 4);
    expect(stacked?.[1]).toBeLessThan(phone.height + phone.copy.top);
  });
});

describe('roundedPath', () => {
  it('starts and ends on the given points and rounds the corner between', () => {
    expect(
      roundedPath(
        [
          [0, 0],
          [0, 100],
          [100, 100],
        ],
        10,
      ),
    ).toBe('M 0 0 L 0.00 90.00 Q 0 100 10.00 100.00 L 100 100');
  });

  it('never rounds past the middle of a short segment', () => {
    const d = roundedPath(
      [
        [0, 0],
        [0, 8],
        [100, 8],
      ],
      14,
    );
    expect(d).toContain('L 0.00 4.00 Q 0 8 4.00 8.00');
  });
});

describe('planTown', () => {
  it('draws the same town every time for the same screen', () => {
    const plan = planJourney(screens.phone as Measurements);
    expect(planTown(plan)).toEqual(planTown(plan));
  });

  it.each(Object.entries(screens))('produces only real numbers for a %s', (_name, measurements) => {
    const town = planTown(planJourney(measurements));
    expect(JSON.stringify(town)).not.toMatch(/NaN|Infinity|null/);
  });
});
