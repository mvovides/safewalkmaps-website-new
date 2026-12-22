import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useLocation, type Location } from 'react-router-dom';

import { SiteHeader } from '@/components/navigation/SiteHeader';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { prefersReducedMotion } from '@/lib/motion';

import { SiteFooter } from './SiteFooter';

/**
 * How many animation frames to keep looking for a `#hash` target: about one
 * second at 60Hz.
 *
 * On a direct load of a lazy route the location already carries the hash while
 * Suspense is still showing its fallback, so the target does not exist yet. A
 * chunk on a good connection lands within a few frames; a second covers a slow
 * one without leaving the search running for the life of the page. Past that the
 * visitor has probably started reading or scrolling, and a late jump would
 * yank the page out from under them, so we give up and leave them where they are.
 */
const HASH_TARGET_MAX_FRAMES = 60;

/**
 * Restores scroll position on route change, and honours a `#hash` target once
 * the new route has actually painted.
 *
 * Following a link to the address already showing counts as well: the router
 * gives that navigation a new `key`, and the page starts again from its top or
 * its `#hash`. Without it, Home on the home page, or a page's own link in the
 * menu, would only close the menu and leave the reader where they were.
 *
 * Moving to another page happens in a layout effect and never animates the
 * scroll. The page transition takes its picture of the new page as soon as that
 * page is in the DOM, so the position has to be right by then; and gliding down
 * a page the reader has only just arrived on, past everything above the target,
 * is a long way to travel for one link.
 */
function useRouteScroll({ pathname, hash, key }: Location): void {
  const previousPath = useRef(pathname);
  // Set when the layout effect has already gone to the `#hash` target.
  const arrived = useRef(false);

  useLayoutEffect(() => {
    arrived.current = false;
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      arrived.current = true;
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      arrived.current = !hash;
    }
  }, [pathname, hash, key]);

  useEffect(() => {
    if (arrived.current) return undefined;
    if (hash) {
      const id = hash.slice(1);
      let framesLeft = HASH_TARGET_MAX_FRAMES;
      let frame = 0;

      // Look once per frame until the target exists, then scroll and stop.
      const seek = () => {
        const target = document.getElementById(id);
        if (target) {
          // An explicit `behavior` overrides the computed `scroll-behavior`, so the
          // stylesheet's `auto` under prefers-reduced-motion cannot reach this call.
          // Read at the moment of scrolling: the search can outlive the render that
          // began it, and the setting can change while a chunk loads.
          target.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start',
          });
          return;
        }
        framesLeft -= 1;
        if (framesLeft > 0) frame = requestAnimationFrame(seek);
      };

      // Wait a frame so the target exists before scrolling to it.
      frame = requestAnimationFrame(seek);
      return () => cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return undefined;
  }, [pathname, hash, key]);
}

export type SiteLayoutProps = {
  children: ReactNode;
  /** The location of the page being shown, when that is not the address yet. */
  location?: Location;
};

export function SiteLayout({ children, location }: SiteLayoutProps) {
  const address = useLocation();
  useRouteScroll(location ?? address);
  useScrollReveal();

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-pill bg-navy-800 px-5 py-3 text-body-sm font-semibold text-white shadow-lg transition-transform duration-base focus-visible:translate-y-0"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
