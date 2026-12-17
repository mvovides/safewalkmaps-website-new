import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { FeatureArt } from '@/components/illustrations/FeatureArt';
import { Section, SectionHeading } from '@/components/layout/Section';
import { BETA_NOTE, features } from '@/data/features';
import { cn } from '@/lib/cn';
import { followPointer } from '@/lib/followPointer';

// SOS is on the features page, where there is room to say what it is not.
const cards = features.filter((feature) => feature.id !== 'sos');

export function FeatureCardsSection() {
  return (
    <Section className="pt-0">
      <SectionHeading title="With you until you are home." lede={BETA_NOTE} />

      <ul className="mt-10 grid gap-4 min-[700px]:grid-cols-2 min-[1000px]:mt-14 min-[1000px]:grid-cols-12">
        {cards.map(({ id, title, summary }, index) => (
          <li
            key={id}
            onPointerMove={followPointer}
            className={cn(
              'lamp-follow flex flex-col overflow-hidden rounded-3xl bg-surface-secondary',
              // Wide, narrow, narrow, wide.
              index === 0 || index === 3 ? 'min-[1000px]:col-span-7' : 'min-[1000px]:col-span-5',
            )}
          >
            <div className="lamp-follow-art relative h-44 sm:h-56">
              <FeatureArt feature={id} />
            </div>
            <div className="px-6 pb-8 pt-6 sm:px-7">
              <h3 className="text-body-xl font-bold">{title}</h3>
              <p className="mt-2 max-w-[30rem] text-ink-secondary">{summary}</p>
            </div>
          </li>
        ))}
      </ul>

      <Link
        to="/features"
        className="group mt-8 inline-flex min-h-11 items-center gap-1.5 rounded-md font-semibold text-navy-800 hover:text-navy-600"
      >
        See all the features
        <ArrowRight
          aria-hidden="true"
          className="h-4 w-4 transition-transform duration-base ease-out-expo group-hover:translate-x-0.5"
        />
      </Link>
    </Section>
  );
}
