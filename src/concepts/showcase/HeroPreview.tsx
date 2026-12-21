import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { ButtonLink } from '@/components/ui/Button';
import { ILLUSTRATIVE_NOTE } from '@/data/city';
import { siteConfig } from '@/lib/config';

import type { WalkKey } from '../town/walks';
import type { LookChoice } from './address';
import type { Concept } from './catalogue';
import { ConceptPhone } from './ConceptPhone';

export type HeroPreviewProps = { concept: Concept; walk: WalkKey; look: LookChoice };

/**
 * The landing page's hero with a concept where the current mockup stands. A copy to look
 * at, with the live hero's words and layout: the live one is not touched until a concept
 * is chosen.
 */
export function HeroPreview({ concept, walk: opening, look }: HeroPreviewProps) {
  const [walk, setWalk] = useState(opening);

  return (
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <section
        aria-label="Landing page preview"
        className="on-navy min-h-screen bg-surface-navy text-white"
      >
        <div className="shell grid items-center gap-14 pb-28 pt-[6.5rem] min-[1000px]:grid-cols-[minmax(0,1.16fr)_minmax(0,0.84fr)] min-[1000px]:pb-24 min-[1000px]:pt-20">
          <div>
            <p className="flex items-center gap-2.5 text-body-sm font-medium text-navy-200">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-green-400" />
              In beta in {siteConfig.betaCities.join(' and ')}
            </p>
            <h1 className="mt-5 max-w-[12ch] text-display-xl text-white">
              The safer route, not just the fastest one.
            </h1>
            <p className="mt-6 max-w-[36rem] text-body-xl text-navy-200">
              SafeWalkMaps scores walking routes on street lighting, recent incidents and how busy
              the streets are. You see how they compare, and why.
            </p>
            <ButtonLink
              href="/#waitlist"
              size="lg"
              variant="accent"
              className="mt-10 w-full sm:w-auto sm:min-w-[17.5rem]"
            >
              Join the iOS waitlist
            </ButtonLink>
          </div>
          <div className="grid justify-items-center gap-6">
            {/* The lamplight the live hero puts around its phone. */}
            <div className="w-full max-w-[20.5rem] rounded-[3.375rem] shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_0_7rem_-1rem_rgb(255_200_115/0.34)]">
              <ConceptPhone concept={concept} walk={walk} onWalkChange={setWalk} look={look} />
            </div>
            <p className="max-w-[19.5rem] text-center text-caption text-navy-300">
              {ILLUSTRATIVE_NOTE}
            </p>
          </div>
        </div>
      </section>
    </MemoryRouter>
  );
}
