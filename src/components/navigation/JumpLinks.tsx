import type { LucideIcon } from 'lucide-react';

import { IconTile } from '@/components/ui/IconTile';
import { cn } from '@/lib/cn';

export type JumpLink = {
  /** The id of the part of the page it goes to. */
  id: string;
  label: string;
  icon: LucideIcon;
};

export type JumpLinksProps = {
  links: JumpLink[];
  /** Names the navigation for assistive technology. */
  label: string;
  className?: string;
};

/**
 * The parts of a page, as a row of icons that go to them. Equal columns on a
 * phone, so every part shows at once and nothing scrolls sideways.
 */
export function JumpLinks({ links, label, className }: JumpLinksProps) {
  return (
    <nav aria-label={label} className={className}>
      <ul
        data-reveal-stagger
        className="grid gap-1 sm:flex sm:flex-wrap sm:gap-x-2 sm:gap-y-1"
        style={{ gridTemplateColumns: `repeat(${links.length}, minmax(0, 1fr))` }}
      >
        {links.map(({ id, label: text, icon }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={cn(
                'jump-link tappable flex touch-manipulation flex-col items-center gap-2 rounded-xl px-1 py-2 text-caption font-semibold text-ink-primary',
                'active:scale-[0.95] motion-reduce:active:scale-100',
                // Five labels side by side on the smallest phones.
                'max-[359px]:px-0 max-[359px]:text-[0.6875rem]',
                'sm:flex-row sm:gap-3 sm:py-1.5 sm:pl-1.5 sm:pr-4 sm:text-body-sm',
              )}
            >
              <IconTile icon={icon} />
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
