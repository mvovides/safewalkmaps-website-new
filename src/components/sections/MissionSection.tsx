import { Section, SectionHeading } from '@/components/layout/Section';
import { siteConfig } from '@/lib/config';

const stages = [
  { label: 'In beta', value: siteConfig.betaCities.join(' and ') },
  { label: 'Next', value: 'iPhone' },
  { label: 'Then', value: 'Wherever the data reaches' },
];

export type MissionSectionProps = {
  /** `h1` when this section leads its own route. */
  headingAs?: 'h1' | 'h2';
};

export function MissionSection({ headingAs = 'h2' }: MissionSectionProps = {}) {
  return (
    <Section
      id="mission"
      tone="navy"
      spacing="large"
      lead={headingAs === 'h1'}
      className="lamp-card"
    >
      <SectionHeading
        as={headingAs}
        tone="inverse"
        className="max-w-[56rem]"
        title="Walking should not mean choosing between convenience and confidence."
      />

      <div className="mt-9 grid max-w-[56rem] gap-6 text-body-lg text-navy-200 sm:grid-cols-2 sm:gap-12">
        <p>
          Most people already do this sum in their heads. They take the long way, cross the road, or
          stay on the main street, based on whatever they happen to know about the area.
          SafeWalkMaps does the sum properly, and shows its working.
        </p>
        <p>
          The longer goal is walking directions like this anywhere, city by city, as far as the open
          data each one publishes allows. We are starting where we can be useful.
        </p>
      </div>

      <dl className="mt-14 grid gap-7 border-t border-line-inverse pt-8 sm:grid-cols-3 sm:gap-10">
        {stages.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-navy-200">{label}</dt>
            <dd className="mt-1 font-display text-display-sm font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
