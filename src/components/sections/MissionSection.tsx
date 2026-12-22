import { Section, SectionHeading } from '@/components/layout/Section';

import { Roadmap } from './roadmap/Roadmap';

export type MissionSectionProps = {
  /** `h1` when this section leads its own route. */
  headingAs?: 'h1' | 'h2';
};

/** Why SafeWalkMaps exists, and the walk it is on: where it runs now, and what comes next. */
export function MissionSection({ headingAs = 'h2' }: MissionSectionProps = {}) {
  return (
    <Section
      id="mission"
      tone="navy"
      lead={headingAs === 'h1'}
      // The streets in the roadmap run off both sides of the page.
      className="lamp-card overflow-hidden pb-24 min-[700px]:pb-32"
    >
      <div className="grid gap-9 min-[1000px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] min-[1000px]:gap-20">
        <SectionHeading
          as={headingAs}
          tone="inverse"
          title="Walking should not mean choosing between convenience and confidence."
          reveal
        />

        <div
          data-reveal-stagger
          className="grid max-w-[56rem] gap-6 text-body-lg text-navy-200 min-[700px]:grid-cols-2 min-[700px]:gap-12 min-[1000px]:grid-cols-1 min-[1000px]:gap-6 min-[1000px]:pt-1.5"
        >
          <p>
            Most people already do this sum in their heads. They take the long way, cross the road,
            or stay on the main street, based on whatever they happen to know about the area.
            SafeWalkMaps does the sum properly, and shows its working.
          </p>
          <p>
            The longer goal is walking directions like this anywhere, city by city, as far as the
            open data each one publishes allows. We are starting where we can be useful.
          </p>
        </div>
      </div>

      <div className="mt-12 min-[700px]:mt-6 min-[1000px]:mt-8">
        <Roadmap />
      </div>
    </Section>
  );
}
