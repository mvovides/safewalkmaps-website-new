import { TriangleAlert } from 'lucide-react';

import { FeatureArt } from '@/components/illustrations/FeatureArt';
import { featureIcons } from '@/components/illustrations/featureIcons';
import { Section, SectionHeading } from '@/components/layout/Section';
import { JumpLinks } from '@/components/navigation/JumpLinks';
import { Device } from '@/components/product/ios/Device';
import { WalkingScreen } from '@/components/product/WalkingScreen';
import { IconTile } from '@/components/ui/IconTile';
import { LampCard } from '@/components/ui/LampCard';
import { BETA_NOTE, features } from '@/data/features';
import { walkingNow } from '@/data/walking';
import { cn } from '@/lib/cn';
import { followPointer } from '@/lib/followPointer';

import { ReportDemo } from './ReportDemo';

const jumpLinks = features.map(({ id, short }) => ({ id, label: short, icon: featureIcons[id] }));

export type FeatureSectionProps = {
  /** `h1` when this section leads its own route. */
  headingAs?: 'h1' | 'h2';
};

/**
 * The features in full. Directions lead, in a night panel with the phone that
 * shows them; the next three sit together, with a report to try out; SOS comes
 * last and says plainly that it is not something to count on yet.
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
        reveal
      />

      <JumpLinks
        links={jumpLinks}
        label="Features on this page"
        className="-mx-1.5 mt-7 min-[1000px]:mt-9"
      />

      <div className="mt-6 grid gap-4 min-[1000px]:mt-8 min-[1000px]:grid-cols-12">
        {navigation && (
          <LampCard
            id={navigation.id}
            className="grid items-center gap-10 overflow-hidden px-6 pt-10 sm:px-12 min-[700px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] min-[1000px]:col-span-12 min-[1000px]:gap-20 min-[1000px]:px-20"
          >
            <div data-reveal-stagger className="min-[700px]:pb-10">
              <IconTile icon={featureIcons.navigation} lit />
              <CardHeading className="mt-5 max-w-[16ch] text-display-md text-white">
                {navigation.title}
              </CardHeading>
              <p className="mt-5 max-w-[34rem] text-body-lg text-navy-200">{navigation.body}</p>
            </div>
            {/* The phone runs off the panel's lower edge just below the bar with the score,
                Share walk and SOS, so all three stay in view. */}
            <div data-reveal="scale" className="-mb-8 w-full max-w-[17rem] justify-self-center">
              <Device
                look="night"
                time={walkingNow.clock}
                interactive={false}
                className="rounded-device shadow-phone"
                label="SafeWalkMaps navigating at night, showing the next turn and the route's safety score."
              >
                <WalkingScreen />
              </Device>
            </div>
          </LampCard>
        )}

        {rest.map(({ id, title, body }) => {
          // Reports has a list to show, so it stands tall beside the other two.
          const tall = id === 'reports';
          return (
            <article
              key={id}
              id={id}
              data-reveal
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
                <IconTile icon={featureIcons[id]} />
                <CardHeading className="mt-4 text-body-xl font-bold">{title}</CardHeading>
                <p className="mt-2 max-w-[36rem] text-ink-secondary">{body}</p>
                {tall && <ReportDemo />}
              </div>
            </article>
          );
        })}

        {sos && (
          <article
            id={sos.id}
            data-reveal
            className="grid gap-6 rounded-3xl bg-surface-secondary px-6 py-8 sm:px-7 min-[1000px]:col-span-12 min-[1000px]:grid-cols-2 min-[1000px]:gap-20 min-[1000px]:px-12 min-[1000px]:py-12"
          >
            <div>
              <IconTile icon={featureIcons.sos} />
              <CardHeading className="mt-4 text-display-sm">{sos.title}</CardHeading>
              <p className="mt-3 max-w-[34rem] text-ink-secondary">{sos.body}</p>
            </div>
            <div className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-3.5 self-center rounded-2xl bg-warning-soft px-5 py-5 text-warning-ink">
              <TriangleAlert aria-hidden="true" className="mt-1 h-5 w-5" strokeWidth={1.75} />
              <p>
                <strong className="font-semibold">Do not rely on this yet.</strong> SOS is still in
                development, and SafeWalkMaps is not an emergency service. If you are in danger,
                call your local emergency number.
              </p>
            </div>
          </article>
        )}
      </div>
    </Section>
  );
}
