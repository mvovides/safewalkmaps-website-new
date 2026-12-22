import { WayHome } from '@/components/illustrations/WayHome';
import { ButtonLink } from '@/components/ui/Button';
import { LampCard } from '@/components/ui/LampCard';
import { siteConfig } from '@/lib/config';

export type ClosingSectionProps = {
  /** Where someone who is not ready to join might go next. */
  next?: { label: string; href: string };
};

/** How a page ends: the waitlist, and the page that answers what this one raises. */
export function ClosingSection({ next }: ClosingSectionProps = {}) {
  return (
    <section className="bg-surface pb-section pt-4">
      <div className="shell">
        <LampCard className="relative overflow-hidden px-6 py-14 sm:px-12 sm:py-20 min-[1000px]:px-20">
          <div
            data-reveal="still"
            className="absolute inset-y-0 right-0 hidden w-1/2 min-[700px]:block"
          >
            <WayHome />
          </div>
          <div data-reveal-stagger className="relative min-[700px]:max-w-[55%]">
            <h2 className="max-w-[18ch] text-display-lg text-white">
              Take the route that considers more.
            </h2>
            <p className="mt-5 max-w-[34rem] text-body-lg text-navy-200">
              SafeWalkMaps is in beta in {siteConfig.betaCities.join(' and ')}, and coming to
              iPhone.
            </p>
            <div className="mt-9 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap">
              <ButtonLink href="/#waitlist" size="lg" variant="accent">
                Join the iOS waitlist
              </ButtonLink>
              {next && (
                <ButtonLink href={next.href} size="lg" variant="inverse">
                  {next.label}
                </ButtonLink>
              )}
            </div>
          </div>
        </LampCard>
      </div>
    </section>
  );
}
