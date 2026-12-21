import { Gauge, LockKeyhole, Mail, Smartphone, type LucideIcon } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useLocation } from 'react-router-dom';

import { Section, SectionHeading } from '@/components/layout/Section';
import { JumpLinks } from '@/components/navigation/JumpLinks';
import { Accordion } from '@/components/ui/Accordion';
import { ButtonLink } from '@/components/ui/Button';
import { IconTile } from '@/components/ui/IconTile';
import { LampCard } from '@/components/ui/LampCard';
import { faqGroups, faqItems, type FaqGroup } from '@/data/faq';
import { siteConfig } from '@/lib/config';

const icons: Record<FaqGroup, LucideIcon> = {
  score: Gauge,
  app: Smartphone,
  data: LockKeyhole,
};

const anchor = (group: FaqGroup) => `about-${group}`;

const jumpLinks = faqGroups.map(({ id, title }) => ({
  id: anchor(id),
  label: title,
  icon: icons[id],
}));

/** One row of the page: what it is about on the left, and the rest beside it. */
const row = 'grid gap-5 min-[1000px]:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] min-[1000px]:gap-16';

export type FaqSectionProps = {
  /** `h1` when this section leads its own route. */
  headingAs?: 'h1' | 'h2';
};

/**
 * The questions. The one that matters most is answered outright, in the largest
 * type on the page; the rest are grouped by what they are about.
 */
export function FaqSection({ headingAs = 'h2' }: FaqSectionProps = {}) {
  // One level at a time: the section, then a group, then a question in it.
  const GroupHeading = headingAs === 'h1' ? 'h2' : 'h3';
  const questionLevel = headingAs === 'h1' ? 'h3' : 'h4';
  // A link to one question (/faq#cost) opens it.
  const linkedId = useLocation().hash.slice(1);
  const leading = faqItems.find((item) => item.short);

  return (
    <Section id="faq" lead={headingAs === 'h1'}>
      <SectionHeading
        as={headingAs}
        title="The questions worth asking."
        lede="Including whether a high score means a route is safe. It does not, and the answer explains why we will not say otherwise."
        reveal
      />
      <JumpLinks
        links={jumpLinks}
        label="Questions on this page"
        className="-mx-1.5 mt-7 max-w-[24rem] sm:max-w-none min-[1000px]:mt-9"
      />

      {leading?.short && (
        <LampCard
          id={leading.id}
          className="mt-6 grid gap-7 px-6 pb-10 pt-9 sm:px-12 sm:pb-14 sm:pt-12 min-[1000px]:mt-8 min-[1000px]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] min-[1000px]:items-end min-[1000px]:gap-20 min-[1000px]:px-20 min-[1000px]:py-16"
        >
          <div data-reveal="fade">
            <GroupHeading className="max-w-[24ch] text-body-xl font-bold text-navy-200">
              {leading.question}
            </GroupHeading>
            <p className="mt-5 font-display font-extrabold text-white min-[1000px]:mt-8">
              <span
                data-light
                className="-ml-[0.05em] block text-[clamp(6.5rem,17vw,13rem)] leading-[0.82] tracking-[-0.06em]"
                style={{ '--play': '180ms' } as CSSProperties}
              >
                {leading.short[0]}
              </span>{' '}
              <span
                data-light
                className="mt-4 block max-w-[16ch] text-display-md min-[1000px]:mt-8"
                style={{ '--play': '480ms' } as CSSProperties}
              >
                {leading.short[1]}
              </span>
            </p>
          </div>
          <div data-reveal-stagger className="grid max-w-[36rem] gap-4 text-navy-200">
            {leading.answer.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </LampCard>
      )}

      <div className="mt-14 grid gap-12 min-[1000px]:mt-24 min-[1000px]:gap-16">
        {faqGroups.map(({ id, title }) => (
          <div key={id} id={anchor(id)} data-reveal className={row}>
            <div className="flex items-center gap-3.5 self-start min-[1000px]:sticky min-[1000px]:top-28">
              <IconTile icon={icons[id]} />
              <GroupHeading className="text-display-sm">{title}</GroupHeading>
            </div>
            <Accordion
              items={faqItems.filter((item) => item.group === id)}
              openId={linkedId}
              headingLevel={questionLevel}
            />
          </div>
        ))}

        <div data-reveal className={row}>
          <div className="flex items-center gap-3.5 self-start">
            <IconTile icon={Mail} />
            <p className="font-display text-display-sm font-bold text-ink-primary">
              Something else?
            </p>
          </div>
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between min-[1000px]:pl-7">
            <p className="max-w-[26rem] text-ink-secondary">
              Ask us something we have not covered. A person reads every message.
            </p>
            <ButtonLink href={`mailto:${siteConfig.contactEmail}`} variant="secondary">
              Email us
            </ButtonLink>
          </div>
        </div>
      </div>
    </Section>
  );
}
