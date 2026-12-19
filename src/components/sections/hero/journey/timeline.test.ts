import { describe, expect, it } from 'vitest';

import { clockText, frameAt } from './timeline';

const steps = Array.from({ length: 201 }, (_, i) => i / 200);

describe('frameAt', () => {
  it('opens in daylight on the first line, with neither walk started', () => {
    expect(frameAt(0)).toMatchObject({
      walked: 0,
      night: 0,
      isNight: false,
      lineOne: 1,
      lineTwo: 0,
      cue: 1,
    });
  });

  it('ends at night on the second line, with the walk finished', () => {
    expect(frameAt(1)).toMatchObject({
      walked: 1,
      night: 1,
      isNight: true,
      lineOne: 0,
      lineTwo: 1,
      cue: 0,
    });
  });

  it('holds its first and last frames outside the story', () => {
    expect(frameAt(-3)).toEqual(frameAt(0));
    expect(frameAt(9)).toEqual(frameAt(1));
  });

  it('never shows both lines at once', () => {
    for (const p of steps) {
      const { lineOne, lineTwo } = frameAt(p);
      expect(Math.min(lineOne, lineTwo), `at ${p}`).toBe(0);
    }
  });

  it('only ever moves forward as the page scrolls forward', () => {
    steps.slice(1).forEach((p, i) => {
      const before = frameAt(steps[i] ?? 0);
      const after = frameAt(p);
      expect(after.walked).toBeGreaterThanOrEqual(before.walked);
      expect(after.night).toBeGreaterThanOrEqual(before.night);
      expect(after.minutes).toBeGreaterThanOrEqual(before.minutes);
    });
  });

  it('reads the same time as the phone in the hero when it ends', () => {
    expect(clockText(frameAt(0).minutes)).toBe('17:20');
    expect(clockText(frameAt(1).minutes)).toBe('23:41');
  });
});
