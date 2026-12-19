import { FeatureArt } from '@/components/illustrations/FeatureArt';
import { Section, SectionHeading } from '@/components/layout/Section';
import { NavigationScreen } from '@/components/product/NavigationScreen';
import { PhoneFrame } from '@/components/product/PhoneFrame';
import { LampCard } from '@/components/ui/LampCard';
import { BETA_NOTE, features } from '@/data/features';
import { cn } from '@/lib/cn';
import { followPointer } from '@/lib/followPointer';

/** Three reports losing weight as they age. The bar shrinks; the words stay readable. */
const exampleReports = [
  { label: 'Street light out', age: '2 days', weight: 1 },
  { label: 'Pavement closed', age: '9 days', weight: 0.6 },
  { label: 'Underpass dark', age: '24 days', weight: 0.25 },
];

function FadingReports() {
  return (
    <ul className="mt-6 grid gap-3" aria-label="Example reports, newest first">
      {exampleReports.map(({ label, age, weight }) => (
        <li key={label} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 text-body-sm">
          <span className="font-medium text-ink-primary">{label}</span>
          <span className="text-ink-tertiary">{age}</span>
          <span
            aria-hidden="true"
            className="col-span-2 h-1.5 overflow-hidden rounded-full bg-navy-800/10"
          >
            <span
              className="block h-full rounded-full bg-green-500"
              style={{ width: `${weight * 100}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}

export type FeatureSectionProps = {
  /** `h1` when this section leads its own route. */
  headingAs?: 'h1' | 'h2';
};

/**
 * The features in full. Directions lead, in a night panel with the phone that
 * shows them; the next three sit together; SOS comes last and says plainly that
 * it is not something to count on yet.
 */
export function FeatureSection({ headingAs = 'h2' }: FeatureSectionProps = {}) {
  // Derived, not a fixed `h3`: the feature titles must sit exactly one level
  // below this section's own heading, whichever that is.
  const CardHeading = headingAs === 'h1' ? 'h2' : 'h3';
  const navigation = features.find((feature) => feature.id === 'navigation');
  const sos = features.find((feature) => feature.id === 'sos');
  const rest = features.filter(({ id }) => id !== 'navigation' && id !== 'sos');

  return (
    <Section id="features" lead={headingAs === 'h1'}>
      <SectionHeading
        as={headingAs}
        title="It keeps telling you why, the whole way home."
        lede={BETA_NOTE}
      />

      <div className="mt-10 grid gap-4 min-[1000px]:mt-14 min-[1000px]:grid-cols-12">
        {navigation && (
          <LampCard className="grid items-center gap-10 overflow-hidden px-6 pt-10 sm:px-12 min-[700px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] min-[1000px]:col-span-12 min-[1000px]:gap-20 min-[1000px]:px-20">
            <div className="min-[700px]:pb-10">
              <CardHeading className="max-w-[16ch] text-display-md text-white">
                {navigation.title}
              </CardHeading>
              <p className="mt-5 max-w-[34rem] text-body-lg text-navy-200">{navigation.body}</p>
            </div>
            {/* The phone runs off the panel's lower edge rather than shrinking to fit. */}
            <div
              data-reveal="scale"
              className="-mb-40 w-full max-w-[17rem] justify-self-center min-[700px]:-mb-48"
            >
              <PhoneFrame
                darkScreen
                time="23:41"
                label="SafeWalkMaps navigating at night, showing the next turn and the route's safety score."
              >
                <NavigationScreen />
              </PhoneFrame>
            </div>
          </LampCard>
        )}

        {rest.map(({ id, title, body }) => {
          // Reports has a list to show, so it stands tall beside the other two.
          const tall = id === 'reports';
          return (
            <article
              key={id}
              onPointerMove={followPointer}
              className={cn(
                'lamp-follow flex flex-col overflow-hidden rounded-3xl bg-surface-secondary',
                tall
                  ? 'min-[1000px]:col-span-5 min-[1000px]:row-span-2'
                  : 'sm:flex-row min-[1000px]:col-span-7',
              )}
            >
              <div
                className={cn(
                  'lamp-follow-art relative h-44 shrink-0',
                  tall ? 'sm:h-56' : 'sm:h-auto sm:w-[44%]',
                )}
              >
                <FeatureArt feature={id} whole={!tall} className="absolute inset-0" />
              </div>
              <div className={cn('px-6 pb-8 pt-6 sm:px-7', !tall && 'sm:self-center sm:py-10')}>
                <CardHeading className="text-body-xl font-bold">{title}</CardHeading>
                <p className="mt-2 max-w-[36rem] text-ink-secondary">{body}</p>
                {tall && <FadingReports />}
              </div>
            </article>
          );
        })}

        {sos && (
          <article className="grid gap-6 rounded-3xl bg-surface-secondary px-6 py-8 sm:px-7 min-[1000px]:col-span-12 min-[1000px]:grid-cols-2 min-[1000px]:gap-20 min-[1000px]:px-12 min-[1000px]:py-12">
            <div>
              <CardHeading className="text-display-sm">{sos.title}</CardHeading>
              <p className="mt-3 max-w-[34rem] text-ink-secondary">{sos.body}</p>
            </div>
            <p className="self-center rounded-2xl bg-warning-soft px-5 py-4 text-warning-ink">
              <strong className="font-semibold">Do not rely on this yet.</strong> SOS is still in
              development, and SafeWalkMaps is not an emergency service. If you are in danger, call
              your local emergency number.
            </p>
          </article>
        )}
      </div>
    </Section>
  );
}
