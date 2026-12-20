import { useEffect, useState } from 'react';

/** On a phone the capsule is either open (`expanded`) or folded into its menu button. */
export type MobileHeaderState = 'expanded' | 'compact';

/** Within this many pixels of the top the capsule is always open. */
const TOP_REVEAL_OFFSET = 12;
/** The capsule never folds before the page has moved this far. */
const FOLD_OFFSET = 48;
/**
 * How far the reader has to keep scrolling in one direction before the
 * capsule follows. Folding asks for more than opening: hiding the navigation
 * should take a deliberate scroll, and getting it back should not.
 */
const DOWNWARD_INTENT_DISTANCE = 32;
const UPWARD_INTENT_DISTANCE = 16;

/** The furthest the page can scroll. Past it, Safari's rubber band is bouncing. */
function maxScrollY(): number {
  return Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
}

/** The page's scroll position, without the overscroll Safari adds at either end. */
function readScrollY(): number {
  return Math.min(Math.max(window.scrollY, 0), maxScrollY());
}

/**
 * Follows the page's scroll for the header.
 *
 * `scrolled` says the page has left the top, so the capsule needs a surface.
 * `mobileState` is the phone header's fold: it folds once the reader has
 * scrolled down with intent, and opens again as soon as they head back up or
 * reach the top. Distances in one direction are added up and start again when
 * the direction changes, so small jitters never flip it.
 *
 * Ported from the Marvian Tech header, which this site's phone navigation is
 * modelled on. Two changes: the position is clamped to the page, so the bounce
 * at the end of a page in Safari does not read as the reader scrolling back up
 * and open the capsule; and the scrolled threshold is this site's own.
 */
export function useHeaderScroll(scrolledOffset: number): {
  scrolled: boolean;
  mobileState: MobileHeaderState;
} {
  const [mobileState, setMobileState] = useState<MobileHeaderState>('expanded');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let previousScrollY = readScrollY();
    let direction: -1 | 0 | 1 = 0;
    let directionDistance = 0;
    let hasObservedScroll = false;

    // Scroll restoration or a jump to a #hash can land before this listener
    // exists. Away from the top, folded is the safe place to start.
    const initialFrame = window.requestAnimationFrame(() => {
      if (hasObservedScroll) return;

      const reconciledScrollY = readScrollY();
      previousScrollY = reconciledScrollY;
      setScrolled(reconciledScrollY > scrolledOffset);
      setMobileState(reconciledScrollY > FOLD_OFFSET ? 'compact' : 'expanded');
    });

    function handleScroll() {
      hasObservedScroll = true;
      window.cancelAnimationFrame(initialFrame);

      const currentScrollY = readScrollY();
      const delta = currentScrollY - previousScrollY;

      setScrolled(currentScrollY > scrolledOffset);

      if (currentScrollY <= TOP_REVEAL_OFFSET) {
        direction = 0;
        directionDistance = 0;
        previousScrollY = currentScrollY;
        setMobileState('expanded');
        return;
      }

      if (Math.abs(delta) < 1) return;

      const nextDirection = delta > 0 ? 1 : -1;
      if (direction !== nextDirection) {
        direction = nextDirection;
        directionDistance = 0;
      }

      directionDistance += Math.abs(delta);
      previousScrollY = currentScrollY;

      if (
        nextDirection === 1 &&
        currentScrollY > FOLD_OFFSET &&
        directionDistance >= DOWNWARD_INTENT_DISTANCE
      ) {
        setMobileState('compact');
      } else if (nextDirection === -1 && directionDistance >= UPWARD_INTENT_DISTANCE) {
        setMobileState('expanded');
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [scrolledOffset]);

  return { scrolled, mobileState };
}
