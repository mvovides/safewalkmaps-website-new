import { DaySheet } from '@/components/layout/DaySheet';
import { ClosingSection } from '@/components/sections/ClosingSection';
import { RouteChoiceSection } from '@/components/sections/RouteChoiceSection';
import { SafetyScoreSection } from '@/components/sections/SafetyScoreSection';
import { SignalsSection } from '@/components/sections/SignalsSection';
import { pageMeta } from '@/data/pageMeta';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export function SafetyScorePage() {
  useDocumentMeta({ ...pageMeta['/safety-score'], path: '/safety-score' });

  return (
    <>
      <SafetyScoreSection headingAs="h1" />
      <DaySheet>
        <SignalsSection />
        <RouteChoiceSection />
        <ClosingSection next={{ label: 'See the features', href: '/features' }} />
      </DaySheet>
    </>
  );
}
