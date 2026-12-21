import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigationType, type Location } from 'react-router-dom';

import { crossFade } from '@/lib/crossFade';

/**
 * The location whose page is on screen, which trails the address by a moment.
 *
 * Following a link to another page fetches that page's code first and leaves
 * the current page up until it is there, then cross-fades to it. The header
 * reads the address itself, so the link that was pressed is marked at once.
 *
 * Everything else shows immediately: a `#section` or a link to the same page,
 * which only scrolls; a redirect; and Back and Forward, where phones already
 * slide the previous page in and a second animation on top reads as a flicker.
 *
 * `preload` must keep its identity between renders.
 */
export function useShownLocation(preload: (pathname: string) => Promise<unknown>): Location {
  const location = useLocation();
  const fades = useNavigationType() === 'PUSH';
  const [shown, setShown] = useState(location);

  const waits = fades && location.pathname !== shown.pathname;
  // Adjusted while rendering rather than in an effect, so there is never a
  // render in which the old page sees the new address.
  if (!waits && location !== shown) setShown(location);

  useEffect(() => {
    if (!waits) return undefined;
    let abandoned = false;

    preload(location.pathname).then(
      () => {
        if (abandoned) return;
        crossFade(() => {
          // The transition starts a frame later, and Back can be pressed first.
          if (!abandoned) flushSync(() => setShown(location));
        });
      },
      () => {
        // The page's file is not there: the site was redeployed while this tab
        // was open. The address is already the new one, so load it afresh.
        if (!abandoned) window.location.reload();
      },
    );

    return () => {
      abandoned = true;
    };
  }, [waits, location, preload]);

  return waits ? shown : location;
}
