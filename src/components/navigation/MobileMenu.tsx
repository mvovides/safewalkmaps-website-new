import { useEffect, useId, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { Logo } from '@/components/brand/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { primaryLinks } from '@/data/navigation';
import { cn } from '@/lib/cn';
import { siteConfig } from '@/lib/config';

import { navIcons } from './navIcons';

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
 * Navigation on a phone: a card that unfolds out of its own button and folds
 * back into it.
 *
 * Shut, the card is clipped to the round end of the capsule around the button;
 * opening lets the clip go. While it is open the capsule folds away behind it
 * and the card carries the logo instead (index.css). It is `inert` while shut,
 * so its links stay out of the tab order without being unmounted.
 *
 * It closes when a link is chosen, on Escape, and on a press anywhere outside
 * it. The page is not locked: a press outside closes the card first.
 *
 * Modelled on the Marvian Tech phone menu, with this site's tones and links.
 */
export function MobileMenu({ open, onOpenChange, inverted = false }: MobileMenuProps) {
  const { pathname } = useLocation();
  const current = pathname.replace(/\/+$/, '') || '/';
  const menuId = useId();
  const navigationRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  // Opening hands focus to the first link, without letting the browser scroll
  // the page to bring it into view.
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    menu.toggleAttribute('inert', !open);
    if (open)
      menu.querySelector<HTMLElement>('a:not([tabindex="-1"])')?.focus({ preventScroll: true });
  }, [open]);

  // Escape closes, and focus returns to the button that opened it.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      onOpenChange(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  // A press anywhere but the card and its button closes it.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && navigationRef.current?.contains(target)) return;
      onOpenChange(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, onOpenChange]);

  const close = () => onOpenChange(false);

  return (
    <div ref={navigationRef} className="mobile-navigation md:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        className={cn(
          'menu-trigger tappable grid h-11 w-11 touch-manipulation place-items-center rounded-full active:scale-[0.94] motion-reduce:active:scale-100',
          inverted ? 'text-white' : 'text-navy-800',
        )}
      >
        <MenuGlyph open={open} />
      </button>

      <nav
        ref={menuRef}
        id="mobile-menu"
        aria-label="Mobile"
        className={cn('mobile-menu', inverted && 'on-navy')}
        data-state={open ? 'open' : 'closed'}
        data-tone={inverted ? 'dark' : 'light'}
      >
        <div className="mobile-menu__panel">
          {/* The capsule's logo folds away while the card is open; this one
              takes its place. A second way home beside the Home link, so it
              stays out of the tab order and the accessibility tree. */}
          <Link
            to="/"
            className="mobile-menu__logo"
            aria-hidden="true"
            tabIndex={-1}
            onClick={close}
          >
            <Logo
              variant={inverted ? 'mono-light' : 'brand'}
              className="gap-2 text-[0.9375rem]"
              markClassName="h-[1.85rem]"
            />
          </Link>

          <div className="mobile-menu__body">
            <ul>
              {primaryLinks.map((link) => {
                const Icon = navIcons[link.icon];
                const labelId = `${menuId}-${link.icon}`;
                return (
                  <li key={link.path}>
                    <Link
                      to={link.path}
                      className="mobile-menu__link tappable"
                      aria-current={current === link.path ? 'page' : undefined}
                      aria-labelledby={labelId}
                      aria-describedby={`${labelId}-hint`}
                      onClick={close}
                    >
                      <span className="mobile-menu__icon">
                        <Icon aria-hidden="true" strokeWidth={1.75} />
                      </span>
                      <span>
                        <span className="mobile-menu__label" id={labelId}>
                          {link.label}
                        </span>
                        <span className="mobile-menu__hint" id={`${labelId}-hint`}>
                          {link.hint}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mobile-menu__footer">
              <ButtonLink
                href="/#waitlist"
                variant={inverted ? 'accent' : 'primary'}
                onClick={close}
                className="h-13 w-full text-body"
              >
                Join the iOS waitlist
              </ButtonLink>
              <p className="mobile-menu__note">In beta in {siteConfig.betaCities.join(' and ')}</p>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}
