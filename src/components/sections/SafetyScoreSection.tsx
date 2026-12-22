import { ArrowDownToLine, Info, MoonStar, Signal, type LucideIcon } from 'lucide-react';

import { AnimatedCounter } from '@/components/animations/AnimatedCounter';
import { SafetyScoreRing } from '@/components/illustrations/SafetyScoreRing';
import { WalkProfile } from '@/components/illustrations/WalkProfile';
import { Section, SectionHeading } from '@/components/layout/Section';
import { Chip } from '@/components/ui/Chip';
import { IconTile } from '@/components/ui/IconTile';
import { getRoute, ILLUSTRATIVE_NOTE, type RouteOption } from '@/data/city';

const route = getRoute('safer');
const compared = [getRoute('fastest'), route];

/** The three numbers the routing model keeps beside the score, and the app shows. */
const transparency: {
  icon: LucideIcon;
  label: string;
  value: (route: RouteOption) => string;
  body: string;
}[] = [
  {
    icon: ArrowDownToLine,
    label: 'Lowest single stretch',
    value: ({ lowestSegment }) => `${lowestSegment}`,
    body: 'The worst-scoring street on the way. It pulls the whole score down, and the app shows it to you.',
  },
  {
    icon: MoonStar,
    label: 'On low-scoring streets',
    value: ({ exposurePercent }) => `${exposurePercent}%`,
    body: 'How much of the walk is on streets that score poorly: the bars under the dashed line.',
  },
  {
    icon: Signal,
    label: 'Data confidence',
    value: ({ confidencePercent }) => `${confidencePercent}%`,
    body: 'How reliable, complete and recent the data is. When it drops, the score gets more cautious, so a shaky number is never shown as a firm one.',
  },
];

export type SafetyScoreSectionProps = {
  /** `h1` when this section leads its own route. */
  headingAs?: 'h1' | 'h2';
};

/**
 * One example score, opened up: the number, the reasons for it, and then the
 * same walk stretch by stretch beside the faster one it was compared with.
 */
export function SafetyScoreSection({ headingAs = 'h2' }: SafetyScoreSectionProps = {}) {
  // Derived, not a fixed `h3`: this section's sub-headings must sit exactly one
  // level below its own heading. Leading a page as an `h1` makes them `h2`s;
  // hard-coding `h3` would skip a level there and break the site's contiguous
  // heading order.
  const SubHeading = headingAs === 'h1' ? 'h2' : 'h3';

  return (
    <Section
      id="safety-score"
      tone="navy"
      lead={headingAs === 'h1'}
      className="pb-[calc(var(--space-section)+2.5rem)]"
    >
      <div className="grid gap-x-16 min-[900px]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] min-[900px]:items-center">
        <SectionHeading
          as={headingAs}
          tone="inverse"
          reveal
          className="min-[900px]:self-end"
          title="Understand the route, not just the number."
          lede="A score on its own asks for your trust. A score that comes with its reasons, good and bad, is something you can use."
        />

        <div
          data-reveal="still"
          className="relative mx-auto mt-12 w-full max-w-[17rem] min-[900px]:row-span-2 min-[900px]:mt-0 min-[900px]:max-w-[24rem]"
        >
          <div
            aria-hidden="true"
            data-light
            className="absolute inset-4 -z-10 rounded-full bg-green-500/12 blur-3xl"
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
                className="font-display text-[clamp(4rem,9vw,6.5rem)] font-extrabold leading-none tracking-[-0.045em] text-white"
              />
              <span className="ml-1 text-body-lg font-medium text-navy-200">/100</span>
            </span>
            <span className="mt-2 font-semibold text-green-300">Safety score</span>
          </SafetyScoreRing>
        </div>

        <div className="mt-10 min-[900px]:self-start" data-reveal-stagger>
          <SubHeading className="text-body-xl font-bold text-white">
            Why this route scored {route.safetyScore}
          </SubHeading>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {route.factors.map((factor) => (
              <li key={factor.label}>
                <Chip tone={factor.tone} inverse>
                  {factor.label}
                </Chip>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-caption text-navy-200">
            The notch on the ring marks its lowest-scoring stretch. {ILLUSTRATIVE_NOTE}
          </p>
        </div>
      </div>

      <div className="mt-section">
        <div data-reveal-stagger className="max-w-[46rem]">
          <SubHeading className="text-display-md text-white">
            A good average can hide one bad street.
          </SubHeading>
          <p className="mt-4 max-w-prose text-body-lg text-navy-200">
            Here are two ways to make the same walk, cut into equal stretches. Taller scores better,
            and an outline is a low-scoring stretch.
          </p>
        </div>

        <div className="mt-8 grid gap-4 min-[800px]:mt-10 min-[800px]:grid-cols-2">
          <WalkProfile route="fastest" />
          <WalkProfile route="safer" />
        </div>
        <p className="mt-4 text-caption text-navy-200">{ILLUSTRATIVE_NOTE}</p>

        <p className="mt-10 max-w-prose text-body-lg text-navy-200 min-[800px]:mt-14">
          So the score comes with three more numbers.
        </p>
        <dl className="mt-2 divide-y divide-line-inverse min-[800px]:mt-6 min-[800px]:grid min-[800px]:grid-cols-3 min-[800px]:gap-10 min-[800px]:divide-y-0">
          {transparency.map(({ icon, label, value, body }) => (
            <div
              key={label}
              data-reveal
              className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 py-6 min-[800px]:flex min-[800px]:flex-col min-[800px]:py-0"
            >
              <dt className="contents">
                <IconTile icon={icon} className="row-span-3" />
                <span className="self-center text-body-lg font-semibold text-white min-[800px]:mt-4 min-[800px]:self-start">
                  {label}
                </span>
              </dt>
              <dd className="col-start-2 mt-1.5 text-body-sm text-navy-200">{body}</dd>
              <dd className="col-start-2 mt-3 flex gap-6 min-[800px]:mt-auto min-[800px]:pt-4">
                {compared.map((option) => (
                  <span key={option.key} className="flex items-baseline gap-2">
                    <span
                      aria-hidden="true"
                      className={
                        option.key === 'safer'
                          ? 'h-2 w-2 rounded-full bg-green-400'
                          : 'h-2 w-2 rounded-full bg-[#7FA6E0]'
                      }
                    />
                    <span className="text-body-sm text-navy-200">{option.name}</span>
                    <span className="tabular text-body-xl font-bold text-white">
                      {value(option)}
                    </span>
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>

        <div
          data-reveal
          className="mt-10 grid grid-cols-[1.25rem_minmax(0,1fr)] gap-3.5 rounded-2xl border border-line-inverse px-5 py-5 min-[800px]:mt-14 min-[800px]:px-7 min-[800px]:py-6"
        >
          <Info aria-hidden="true" className="mt-0.5 h-5 w-5 text-navy-300" strokeWidth={1.75} />
          <p className="max-w-[54rem] text-body-sm leading-relaxed text-navy-200">
            <strong className="font-semibold text-white">A score is not a guarantee.</strong> It
            compares the routes open to you at one moment, from the data we hold for that area. A
            lower-scoring street is not a dangerous one. It may just be a street nobody publishes
            much about.
          </p>
        </div>
      </div>
    </Section>
  );
}
