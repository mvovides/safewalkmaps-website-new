import { describe, expect, it } from 'vitest';

import { readAddress, writeAddress, type Showing } from './address';

describe('the address of the showcase', () => {
  it('opens on the comparison, with the highest-scoring route', () => {
    expect(readAddress('')).toEqual({
      view: 'compare',
      concept: 'homeward',
      walk: 'safer',
      look: 'designed',
    });
  });

  it('goes back to what was showing', () => {
    const showing: Showing = { view: 'one', concept: 'skyline', walk: 'balanced', look: 'day' };
    expect(readAddress(writeAddress(showing))).toEqual(showing);
  });

  it('ignores what it does not know', () => {
    expect(readAddress('?view=nope&concept=nope&route=nope&look=nope')).toEqual(readAddress(''));
  });
});
