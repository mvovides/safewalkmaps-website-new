import { ButtonLink } from '@/components/ui/Button';
import { LampCard } from '@/components/ui/LampCard';
import { siteConfig } from '@/lib/config';

/** How every page but the home page ends: one way on. */
export function ClosingSection() {
  return (
    <section className="bg-surface pb-section pt-4">
      <div className="shell">
        <LampCard className="px-6 py-14 sm:px-12 sm:py-20 lg:px-20">
          <h2 className="max-w-[18ch] text-display-lg text-white">
            Take the route that considers more.
          </h2>
          <p className="mt-5 max-w-[34rem] text-body-lg text-navy-200">
            SafeWalkMaps is in beta in {siteConfig.betaCities.join(' and ')}, and coming to iPhone.
          </p>
          <ButtonLink href="/#waitlist" size="lg" variant="accent" className="mt-9">
            Join the iOS waitlist
          </ButtonLink>
        </LampCard>
      </div>
    </section>
  );
}
