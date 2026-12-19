import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type SectionProps = {
  id?: string;
  children: ReactNode;
  className?: string;
  /** Surface treatment. `navy` flips the section to the dark brand surface. */
  tone?: 'white' | 'secondary' | 'navy';
  /** Vertical rhythm. */
  spacing?: 'normal' | 'large' | 'none';
  /** Clears the floating navigation. For the section that opens a page. */
  lead?: boolean;
};

const tones: Record<NonNullable<SectionProps['tone']>, string> = {
  white: 'bg-surface text-ink-primary',
  secondary: 'bg-surface-secondary text-ink-primary',
  navy: 'on-navy bg-surface-navy text-white',
};

const spacings: Record<NonNullable<SectionProps['spacing']>, string> = {
  normal: 'py-section',
  large: 'py-section-lg',
  none: '',
};

export function Section({
  id,
  children,
  className,
  tone = 'white',
  spacing = 'normal',
  lead = false,
}: SectionProps) {
  return (
    <section
      id={id}
      // Tells the fixed header to invert while this surface is behind it.
      data-nav-theme={tone === 'navy' ? 'dark' : undefined}
      className={cn(
        'relative',
        tones[tone],
        spacings[spacing],
        lead && 'pt-32 sm:pt-36 lg:pt-44',
        className,
      )}
    >
      <div className="shell">{children}</div>
    </section>
  );
}

export type SectionHeadingProps = {
  title: string;
  lede?: string;
  className?: string;
  tone?: 'default' | 'inverse';
  size?: 'md' | 'lg';
  /**
   * Heading level. A section inside a page is an `h2`; the section that leads
   * a route renders its heading as that route's `h1`, so the page needs no
   * separate title block repeating it.
   */
  as?: 'h1' | 'h2';
};

/** The standard section opener: a heading, and a sentence or two under it. */
export function SectionHeading({
  title,
  lede,
  className,
  tone = 'default',
  size = 'lg',
  as: Heading = 'h2',
}: SectionHeadingProps) {
  const inverse = tone === 'inverse';
  return (
    <header className={cn('max-w-[46rem]', className)}>
      <Heading
        className={cn(
          size === 'lg' ? 'text-display-lg' : 'text-display-md',
          inverse && 'text-white',
        )}
      >
        {title}
      </Heading>
      {lede && (
        <p
          className={cn(
            'mt-5 max-w-prose text-body-lg',
            inverse ? 'text-navy-200' : 'text-ink-secondary',
          )}
        >
          {lede}
        </p>
      )}
    </header>
  );
}
