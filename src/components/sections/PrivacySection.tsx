import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { FeatureArt } from '@/components/illustrations/FeatureArt';
import { Section, SectionHeading } from '@/components/layout/Section';
import { privacyPoints } from '@/data/features';

export function PrivacySection() {
  return (
    <Section id="privacy" className="scroll-mt-0">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        <div>
          <SectionHeading
            title="Your route is personal. Your privacy should be too."
            size="md"
            lede="A safety app that quietly kept a record of everywhere you walk would be a strange kind of safety app. SafeWalkMaps is built to hold as little as it can."
          />
          <div className="mt-8 h-44 overflow-hidden rounded-3xl sm:h-60 min-[1000px]:mt-10">
            <FeatureArt feature="sharing" />
          </div>
        </div>

        <div>
          <ul className="divide-y divide-line border-b border-line">
            {privacyPoints.map((point) => (
              <li key={point.title} className="py-7 min-[1000px]:first:pt-1">
                <h3 className="text-body-xl font-bold">{point.title}</h3>
                <p className="mt-2 max-w-prose text-ink-secondary">{point.body}</p>
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-prose text-caption leading-relaxed text-ink-tertiary">
              We do not claim a security certification we do not hold, and no service can promise
              absolute security. What we can do is collect less.
            </p>
            <Link
              to="/privacy"
              className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md font-semibold text-navy-800 transition-colors duration-base hover:text-navy-600"
            >
              Read the full policy
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-base ease-out-expo group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </Section>
  );
}
