import { walkingView } from './townMap';
import { clockAfter, walks } from './walks';

const walk = walks.safer;
const minutesLeft = Math.round((walk.minutes * walkingView.kmToGo) / walk.km);

/**
 * The walking screen's moment: part of the way along the Safest walk, where the picture of
 * the street ahead was drawn from. Time left goes at the pace of the whole walk.
 */
export const walkingNow = {
  walk,
  minutesLeft,
  /** The clock in the status bar. */
  clock: clockAfter(walk.minutes - minutesLeft),
} as const;
