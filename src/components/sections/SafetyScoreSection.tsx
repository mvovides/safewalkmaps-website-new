import { AnimatedCounter } from '@/components/animations/AnimatedCounter';
import { SafetyScoreRing } from '@/components/illustrations/SafetyScoreRing';
import { Section, SectionHeading } from '@/components/layout/Section';
import { Chip } from '@/components/ui/Chip';
import { getRoute, ILLUSTRATIVE_NOTE } from '@/data/city';

const route = getRoute('safer');

/** The three numbers the routing model keeps, and the app shows. */
const transparency = [
  {
    label: 'Lowest single stretch',
    value: route.lowestSegment,
    suffix: '',
    body: 'The worst-scoring street on the way. A good average should never hide one bad street, so this pulls the score down, and the app shows it to you.',
  },
  {
    label: 'On low-scoring streets',
    value: route.exposurePercent,
    suffix: '%',
    body: 'How much of the walk is on streets that score poorly. Two routes can average the same and feel completely different. This is the number that tells them apart.',
  },
  {
    label: 'Data confidence',
    value: route.confidencePercent,
    suffix: '%',
    body: 'How reliable, complete and recent the data is. When confidence drops, the score gets more cautious, so a shaky number is never shown as a firm one.',
  },
];

export type SafetyScoreSectionProps = {
  /** `h1` when this section leads its own route. */
  headingAs?: 'h1' | 'h2';
};

export function SafetyScoreSection({ headingAs = 'h2' }: SafetyScoreSectionProps = {}) {
  // Derived, not a fixed `h3`: this section's sub-heading must sit exactly one
  // level below its own heading. Leading a page as an `h1` makes it an `h2`;
  // hard-coding `h3` would skip a level there and break the site's contiguous
  // heading order.
  const SubHeading = headingAs === 'h1' ? 'h2' : 'h3';

  return (
    <Section id="safety-score" tone="navy" spacing="large" lead={headingAs === 'h1'}>
      <SectionHeading
        as={headingAs}
        tone="inverse"
        title="Understand the route, not just the number."
        lede="A score on its own asks for your trust. A score that comes with its reasons, good and bad, is something you can use."
      />

      <div className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
        {/* The ring */}
        <div className="relative mx-auto w-full max-w-[22rem]" data-reveal="scale">
          <div
            aria-hidden="true"
            className="absolute inset-6 -z-10 rounded-full bg-green-500/10 blur-3xl"
          />
          <SafetyScoreRing
            score={route.safetyScore}
            lowestSegment={route.lowestSegment}
            tone="dark"
            strokeWidth={10}
            className="w-full"
          >
            <span className="flex items-baseline">
              <AnimatedCounter
                value={route.safetyScore}
                className="text-[clamp(3.5rem,11vw,5.5rem)] font-semibold leading-none tracking-[-0.045em] text-white"
              />
              <span className="ml-1 text-body-lg font-medium text-navy-200">/100</span>
            </span>
            <span className="mt-2 font-semibold text-green-300">Safety score</span>
          </SafetyScoreRing>

          <p className="mt-6 text-center text-caption leading-relaxed text-navy-200">
            The notch on the ring marks the lowest-scoring stretch of this route.
          </p>
        </div>

        {/* Reasons and transparency */}
        <div data-reveal-stagger>
          <SubHeading className="text-display-sm text-white">
            Why this route scored {route.safetyScore}
          </SubHeading>

          <ul className="mt-5 flex flex-wrap gap-2.5">
            {route.factors.map((factor) => (
              <li key={factor.label}>
                <Chip tone={factor.tone} inverse>
                  {factor.label}
                </Chip>
              </li>
            ))}
          </ul>

          <dl className="mt-10 divide-y divide-line-inverse border-t border-line-inverse">
            {transparency.map((item) => (
              <div key={item.label} className="flex gap-6 py-6">
                <dt className="flex-1 text-body-lg font-semibold text-white">
                  {item.label}
                  <p className="mt-2 max-w-prose text-body-sm font-normal leading-relaxed text-navy-200">
                    {item.body}
                  </p>
                </dt>
                <dd className="shrink-0 text-right">
                  <AnimatedCounter
                    value={item.value}
                    suffix={item.suffix}
                    className="text-display-sm font-semibold text-green-300"
                  />
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 rounded-2xl border border-line-inverse bg-surface-navy-soft px-5 py-4">
            <p className="text-body-sm leading-relaxed text-navy-200">
              A score compares the routes open to you at one moment, from the data we hold for that
              area. It is not a guarantee, and a lower-scoring street is not a dangerous one. It may
              just be a street nobody publishes much about.
            </p>
          </div>

          <p className="mt-4 text-caption text-navy-200">{ILLUSTRATIVE_NOTE}</p>
        </div>
      </div>
    </Section>
  );
}
