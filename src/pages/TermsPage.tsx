import { LegalPage } from '@/components/layout/LegalPage';
import { termsSections, TERMS_UPDATED } from '@/data/legal';
import { pageMeta } from '@/data/pageMeta';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export function TermsPage() {
  useDocumentMeta({ ...pageMeta['/terms'], path: '/terms' });

  return (
    <LegalPage
      title="Terms of service"
      intro="The rules of the road, in plain English. The most important section is the second one: what SafeWalkMaps is, and what it is not."
      updated={TERMS_UPDATED}
      sections={termsSections}
    />
  );
}
