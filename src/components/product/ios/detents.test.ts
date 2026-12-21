import { describe, expect, it } from 'vitest';

import { settle } from './detents';

const stops = [150, 400, 720];

describe('letting go of a sheet', () => {
  it('rests on the nearest stop when it is let go still', () => {
    expect(settle(stops, 200, 0)).toBe(0);
    expect(settle(stops, 380, 0)).toBe(1);
    expect(settle(stops, 900, 0)).toBe(2);
  });

  it('goes where a flick was heading, not where the finger left it', () => {
    expect(settle(stops, 200, 1.2)).toBe(1);
    expect(settle(stops, 360, -1.2)).toBe(0);
  });
});
