import { DaySheet } from '@/components/layout/DaySheet';
import { ContactSection } from '@/components/sections/ContactSection';
import { MissionSection } from '@/components/sections/MissionSection';
import { PrivacySection } from '@/components/sections/PrivacySection';
import { pageMeta } from '@/data/pageMeta';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export function AboutPage() {
  useDocumentMeta({ ...pageMeta['/about'], path: '/about' });

  return (
    <>
      <MissionSection headingAs="h1" />
      <DaySheet>
        <PrivacySection />
        {/* No closing CTA here: the contact form is already an ask, and a second
            one stacked under it reads as noise. */}
        <ContactSection />
      </DaySheet>
    </>
  );
}
