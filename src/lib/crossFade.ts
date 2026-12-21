import { prefersReducedMotion } from './motion';

/** Matches the view-transition timing in styles/index.css. */
const FADE_MS = 260;

/**
 * Applies `update` to the page as a short cross-fade.
 *
 * The browser's own view transitions do it: they hold a picture of the old page
 * over the new one, so a navy page turns into a white one without a flash of
 * bare background in between, and the header, which is the same in both, stays
 * put. `update` must change the DOM before it returns.
 *
 * Where they are missing the new page fades in by itself, and for a reader who
 * prefers reduced motion the pages simply swap.
 */
export function crossFade(update: () => void): void {
  if (prefersReducedMotion()) {
    update();
    return;
  }

  if (typeof document.startViewTransition === 'function') {
    const { ready, finished } = document.startViewTransition(update);
    // Rejected when the transition is skipped: a second link followed during
    // the first, or a tab in the background. The page itself still changes.
    ready.catch(() => {});
    finished.catch(() => {});
    return;
  }

  update();
  document
    .getElementById('main')
    ?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: 'ease' });
}
