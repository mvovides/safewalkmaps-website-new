import { ClosingSection } from '@/components/sections/ClosingSection';
import { MapKeySection } from '@/components/sections/MapKeySection';
import { RouteChoiceSection } from '@/components/sections/RouteChoiceSection';
import { SafetyScoreSection } from '@/components/sections/SafetyScoreSection';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export function SafetyScorePage() {
  useDocumentMeta({
    title: 'The safety score — SafeWalkMaps',
    description:
      'How SafeWalkMaps scores a walking route: the worst stretch on the way, how much of the walk sits below par, and how confident the underlying data is.',
    path: '/safety-score',
  });

  return (
    <>
      <SafetyScoreSection headingAs="h1" />
      <MapKeySection
        id="signals"
        title="Five things go into it."
        lede="Each one is read street by street, for the time you are leaving. None of them is perfect, so here is what each one cannot tell you."
        withLimits
      />
      <RouteChoiceSection />
      <ClosingSection />
    </>
  );
}
