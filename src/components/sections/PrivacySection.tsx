import { ArrowRight, EyeOff, Link2Off, MapPinOff, UserRoundX, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

import { FadingTrail } from '@/components/illustrations/FadingTrail';
import { Section, SectionHeading } from '@/components/layout/Section';
import { IconTile } from '@/components/ui/IconTile';
import { privacyPoints, type PrivacyPoint } from '@/data/features';

const icons: Record<PrivacyPoint['id'], LucideIcon> = {
  location: MapPinOff,
  links: Link2Off,
  reports: EyeOff,
  account: UserRoundX,
};

/** What is not kept: a walk that closes up behind the walker, and the four promises under it. */
export function PrivacySection() {
  return (
    <Section id="privacy">
      <div className="grid items-center gap-9 min-[1000px]:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] min-[1000px]:gap-20">
        <SectionHeading
          reveal
          title="Your route is personal. Your privacy should be too."
          size="md"
          lede="A safety app that quietly kept a record of everywhere you walk would be a strange kind of safety app. SafeWalkMaps is built to hold as little as it can."
        />
        <div
          data-reveal="scale"
          className="h-48 overflow-hidden rounded-3xl sm:h-72 min-[1000px]:h-80"
        >
          <FadingTrail />
        </div>
      </div>

      <ul
        data-reveal-stagger
        className="mt-9 grid gap-x-12 gap-y-8 sm:mt-12 sm:grid-cols-2 min-[1000px]:mt-16 min-[1000px]:grid-cols-4 min-[1000px]:gap-x-10"
      >
        {privacyPoints.map(({ id, title, body }) => (
          <li key={id} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 min-[1000px]:block">
            <IconTile icon={icons[id]} />
            <div className="min-[1000px]:mt-5">
              <h3 className="text-body-xl font-bold max-[999px]:pt-1.5">{title}</h3>
              <p className="mt-1.5 text-ink-secondary min-[1000px]:mt-2">{body}</p>
            </div>
          </li>
        ))}
      </ul>

      <div
        data-reveal
        className="mt-10 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between sm:gap-10 min-[1000px]:mt-14"
      >
        <p className="max-w-prose text-body-sm text-ink-tertiary">
          We do not claim a security certification we do not hold, and no service can promise
          absolute security. What we can do is collect less.
        </p>
        <Link
          to="/privacy"
          className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md font-semibold text-navy-800 transition-colors duration-base hover:text-navy-600"
        >
          Read the full policy
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-base ease-out-expo group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </Section>
  );
}
