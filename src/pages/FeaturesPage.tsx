import { FeatureSection } from '@/components/sections/FeatureSection';
import { ClosingSection } from '@/components/sections/ClosingSection';
import { ScenariosSection } from '@/components/sections/ScenariosSection';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export function FeaturesPage() {
  useDocumentMeta({
    title: 'Features — SafeWalkMaps',
    description:
      'What SafeWalkMaps does on a walk: live navigation that keeps explaining itself, re-routing when the street ahead changes, shared journeys, and the situations it is built for.',
    path: '/features',
  });

  return (
    <>
      <FeatureSection headingAs="h1" />
      <ScenariosSection />
      <ClosingSection />
    </>
  );
}
