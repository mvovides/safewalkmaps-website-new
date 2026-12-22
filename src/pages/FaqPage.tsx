import { useEffect } from 'react';

import { FaqSection } from '@/components/sections/FaqSection';
import { ClosingSection } from '@/components/sections/ClosingSection';
import { faqSchema } from '@/data/faq';
import { pageMeta } from '@/data/pageMeta';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

/**
 * FAQPage structured data, present only while this page is.
 *
 * The build writes the same script into this page's HTML file, so a visitor who
 * lands here already has it. It is replaced rather than joined, and either one
 * goes when they move on to a page with no questions on it.
 */
function useFaqSchema(): void {
  useEffect(() => {
    const clear = () => {
      for (const old of document.head.querySelectorAll('script[data-faq-schema]')) old.remove();
    };
    clear();
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.faqSchema = '';
    script.textContent = JSON.stringify(faqSchema());
    document.head.appendChild(script);
    return clear;
  }, []);
}

export function FaqPage() {
  useDocumentMeta({ ...pageMeta['/faq'], path: '/faq' });
  useFaqSchema();

  return (
    <>
      <FaqSection headingAs="h1" />
      <ClosingSection next={{ label: 'How the score works', href: '/safety-score' }} />
    </>
  );
}
