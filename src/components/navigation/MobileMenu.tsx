import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { ButtonLink } from '@/components/ui/Button';
import { primaryLinks } from '@/data/navigation';
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll';
import { cn } from '@/lib/cn';
import { siteConfig } from '@/lib/config';

export type MobileMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The header is currently over a dark surface. */
  inverted?: boolean;
};

/**
 * Two lines that cross.
 *
 * Both bars share one `top` and are moved apart with `translateY`, so opening
 * the menu is a pure compositor transform, reversible along its own path.
 */
function MenuGlyph({ open }: { open: boolean }) {
  const bar =
    'absolute left-0 top-[4.5px] h-[2px] w-full rounded-full bg-current transition-transform duration-spring-snappy ease-spring';
  return (
    <span aria-hidden="true" className="relative block h-[11px] w-[18px]">
      <span className={cn(bar, open ? 'rotate-45' : '-translate-y-[3.5px]')} />
      <span className={cn(bar, open ? '-rotate-45' : 'translate-y-[3.5px]')} />
    </span>
  );
}

/**
 * Navigation on a phone.
 *
 * The menu unfolds out of the button that opens it: the panel sits behind the
 * capsule's logo and button, clipped down to a circle around the button, and
 * opening it lets the clip go. It is `inert` while shut, so its links stay out
 * of the tab order without being unmounted.
 */
export function MobileMenu({ open, onOpenChange, inverted = false }: MobileMenuProps) {
  const { pathname } = useLocation();
  const current = pathname.replace(/\/+$/, '') || '/';
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useLockBodyScroll(open);

  // Escape closes, and focus returns to the button that opened it.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onOpenChange(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    panelRef.current?.toggleAttribute('inert', !open);
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        className={cn(
          'tappable grid h-11 w-11 touch-manipulation place-items-center rounded-full active:scale-[0.94] motion-reduce:active:scale-100 md:hidden',
          inverted ? 'text-white hover:bg-white/10' : 'text-navy-800 hover:bg-navy-800/8',
        )}
      >
        <MenuGlyph open={open} />
      </button>

      <div
        id="mobile-menu"
        ref={panelRef}
        data-open={open}
        className={cn('menu-panel md:hidden', inverted ? 'menu-panel-dark' : 'menu-panel-light')}
      >
        <nav aria-label="Mobile">
          <ul>
            {primaryLinks.map((link) => (
              <li key={link.path}>
                <Link
                  to={link.path}
                  aria-current={current === link.path ? 'page' : undefined}
                  onClick={() => onOpenChange(false)}
                  className={cn(
                    'flex min-h-13 items-center rounded-lg px-3 font-display text-[1.375rem] font-bold tracking-[-0.02em] transition-colors duration-base',
                    inverted
                      ? 'text-white active:bg-white/10 aria-[current]:bg-white/10'
                      : 'text-ink-primary active:bg-navy-100 aria-[current]:bg-navy-100',
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="px-1 pb-1 pt-4">
          <ButtonLink
            href="/#waitlist"
            size="lg"
            variant={inverted ? 'accent' : 'primary'}
            onClick={() => onOpenChange(false)}
            className="w-full"
          >
            Join the iOS waitlist
          </ButtonLink>
          <p
            className={cn(
              'mt-3 text-center text-caption',
              inverted ? 'text-navy-300' : 'text-ink-tertiary',
            )}
          >
            In beta in {siteConfig.betaCities.join(' and ')}
          </p>
        </div>
      </div>
    </>
  );
}
