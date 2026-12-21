import { DaySheet } from '@/components/layout/DaySheet';
import { CompareSection } from '@/components/sections/CompareSection';
import { FeatureCardsSection } from '@/components/sections/FeatureCardsSection';
import { HeroSection } from '@/components/sections/hero/HeroSection';
import { MapKeySection } from '@/components/sections/MapKeySection';
import { WaitlistSection } from '@/components/sections/WaitlistSection';
import { pageMeta } from '@/data/pageMeta';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useStaleHashRedirect } from '@/hooks/useStaleHashRedirect';

/**
 * The home page is the argument, and nothing else: the claim, what it rests on,
 * what it costs you, what else the app does, and the ask. The detail behind each
 * lives on its own page.
 */
export function HomePage() {
  useDocumentMeta({ ...pageMeta['/'], path: '/' });
  useStaleHashRedirect();

  return (
    <>
      <HeroSection />
      <DaySheet>
        <MapKeySection
          id="how-it-works"
          title="How to read a safety score"
          lede="Every map has a key. These are the five things we read off each street, and how much each one counts."
        />
        <CompareSection />
        <FeatureCardsSection />
        <WaitlistSection />
      </DaySheet>
    </>
  );
}
