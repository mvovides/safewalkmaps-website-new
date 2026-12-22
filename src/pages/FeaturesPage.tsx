import { FeatureSection } from '@/components/sections/FeatureSection';
import { ClosingSection } from '@/components/sections/ClosingSection';
import { ScenariosSection } from '@/components/sections/ScenariosSection';
import { pageMeta } from '@/data/pageMeta';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export function FeaturesPage() {
  useDocumentMeta({ ...pageMeta['/features'], path: '/features' });

  return (
    <>
      <FeatureSection headingAs="h1" />
      <ScenariosSection />
      <ClosingSection next={{ label: 'Read the questions', href: '/faq' }} />
    </>
  );
}
