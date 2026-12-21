import { useLayoutEffect, useRef, useState } from 'react';

import { PhoneFrame } from '@/components/product/PhoneFrame';
import { RoutePickerScreen } from '@/components/product/RoutePickerScreen';
import { ButtonLink } from '@/components/ui/Button';
import { defaultRouteKey, ILLUSTRATIVE_NOTE, type RouteKey } from '@/data/city';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { siteConfig } from '@/lib/config';

import { Journey } from './journey/Journey';
import { startScene } from './journey/scene';

/**
 * The opening and the hero it leads into.
 *
 * The scroll story ends at night, and the hero carries on in the same night: the
 * line that was drawn on the map runs on down the page and into the phone.
 */
export function HeroSection() {
  const journeyRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [route, setRoute] = useState<RouteKey>(defaultRouteKey);

  // Before paint, so the first frame a visitor sees is already drawn.
  useLayoutEffect(() => {
    if (!journeyRef.current || !heroRef.current) return undefined;
    return startScene({
      journey: journeyRef.current,
      hero: heroRef.current,
      reducedMotion,
    });
  }, [reducedMotion]);

  return (
    <div className="bg-surface-navy">
      {/* The scene switches this to dark as night falls, and the navigation follows. */}
      <section
        ref={journeyRef}
        aria-label="Introduction"
        className="journey"
        data-nav-theme="light"
      >
        <Journey />
      </section>

      <section
        ref={heroRef}
        id="hero"
        aria-labelledby="hero-title"
        data-nav-theme="dark"
        className="on-navy relative scroll-mt-0 text-white"
      >
        <div className="shell relative z-[2] grid items-center gap-14 pb-28 pt-[6.5rem] min-[1000px]:grid-cols-[minmax(0,1.16fr)_minmax(0,0.84fr)] min-[1000px]:pb-40 min-[1000px]:pt-20">
          <div data-hero="copy">
            <p className="flex items-center gap-2.5 text-body-sm font-medium text-navy-200">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-green-400" />
              In beta in {siteConfig.betaCities.join(' and ')}
            </p>

            <h1 id="hero-title" className="mt-5 max-w-[12ch] text-display-xl text-white">
              The safer route, not just the fastest one.
            </h1>

            <p className="mt-6 max-w-[36rem] text-body-xl text-navy-200">
              SafeWalkMaps scores walking routes on street lighting, recent incidents and how busy
              the streets are. You see how they compare, and why.
            </p>

            {/* One action, so it carries the width that two used to share: the whole
                column on a phone, a broad pill from there up. */}
            <ButtonLink
              href="/#waitlist"
              size="lg"
              variant="accent"
              className="mt-10 w-full sm:w-auto sm:min-w-[17.5rem]"
            >
              Join the iOS waitlist
            </ButtonLink>
          </div>

          <div className="grid justify-items-center gap-5">
            <div
              data-hero="phone"
              className="w-full max-w-[19.5rem] rounded-phone shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_0_7rem_-1rem_rgb(255_200_115/0.34)]"
            >
              <PhoneFrame
                interactive
                darkScreen
                label="Example of the route picker. Choose a route to compare it."
              >
                <RoutePickerScreen activeRoute={route} onSelect={setRoute} mapTone="night" />
              </PhoneFrame>
            </div>
            <p className="max-w-[19.5rem] text-center text-caption text-navy-300">
              {ILLUSTRATIVE_NOTE}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
