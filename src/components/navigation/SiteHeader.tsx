import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { Logo } from '@/components/brand/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { homeLink, primaryLinks } from '@/data/navigation';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useNavOverDark } from '@/hooks/useNavOverDark';
import { cn } from '@/lib/cn';

import { MobileMenu } from './MobileMenu';
import { navIcons } from './navIcons';

/** Pixels scrolled before the capsule takes on its glass surface. */
const CONDENSE_AT = 12;

/** Home leads the links with its icon; the other links are words alone. */
const HomeIcon = navIcons[homeLink.icon];

type Box = { left: number; width: number };

/**
 * The floating navigation.
 *
 * One capsule on every page. At the top of a page it has no surface of its own;
 * once content moves under it, it turns to glass, light or dark to match what
 * is behind it. A soft marker (the glider) follows the pointer or the keyboard
 * between links and comes back to rest on the current page.
 */
export function SiteHeader() {
  const { pathname } = useLocation();
  const [condensed, setCondensed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // "/features/" and "/features" are the same page to the router and to us.
  const current = pathname.replace(/\/+$/, '') || '/';
  const activePath = primaryLinks.some((link) => link.path === current) ? current : null;
  const inverted = useNavOverDark();

  // The link under the pointer or holding focus; the current page otherwise.
  const [pointedPath, setPointedPath] = useState<string | null>(null);
  const gliderPath = pointedPath ?? activePath;

  const listRef = useRef<HTMLUListElement>(null);
  const [glider, setGlider] = useState<Box | null>(null);
  // Held so the glider fades out where it last sat, and so it can tell arriving
  // (appear in place) from moving (slide there).
  const lastGlider = useRef<Box | null>(null);
  const wasShown = useRef(false);
  const gliderBox = glider ?? lastGlider.current;
  const slides = wasShown.current;
  useEffect(() => {
    if (glider) lastGlider.current = glider;
    wasShown.current = glider !== null;
  }, [glider]);

  // One passive scroll listener, coalesced into a single rAF, flipping one
  // boolean — cheap enough to leave running for the whole session.
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        setCondensed(window.scrollY > CONDENSE_AT);
        frame = 0;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const measureGlider = useCallback(() => {
    const item = gliderPath
      ? listRef.current?.querySelector<HTMLElement>(`[data-path="${gliderPath}"]`)
      : null;
    setGlider(item ? { left: item.offsetLeft, width: item.offsetWidth } : null);
  }, [gliderPath]);

  useLayoutEffect(() => {
    measureGlider();
  }, [measureGlider]);

  useEffect(() => {
    window.addEventListener('resize', measureGlider);
    return () => window.removeEventListener('resize', measureGlider);
  }, [measureGlider]);

  // Measure again once the web font has loaded. The layout effect above runs
  // before it arrives, so it records fallback-font widths, and nothing else
  // would correct them. Not redundant — do not remove it.
  useEffect(() => {
    // Absent in older engines, and optional in the type lib.
    const fonts: FontFaceSet | undefined = document.fonts;
    if (!fonts) return undefined;

    let cancelled = false;
    void fonts.ready.then(() => {
      if (!cancelled) measureGlider();
    });
    return () => {
      cancelled = true;
    };
  }, [measureGlider]);

  // Close the menu on navigation, and when the screen grows wide enough for the
  // full navigation: turning a phone on its side would otherwise leave the page
  // locked behind a menu that is no longer shown.
  const showsLinks = useMediaQuery('(min-width: 768px)');
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, showsLinks]);

  return (
    <header
      ref={headerRef}
      className="site-header"
      onBlur={(event) => {
        // Tabbing out of the open menu closes it, so focus is never behind it.
        const next = event.relatedTarget;
        if (menuOpen && next && !headerRef.current?.contains(next)) setMenuOpen(false);
      }}
    >
      {/* Behind the open menu: dims the page, and closes the menu when tapped. */}
      <div
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
        className={cn(
          'fixed inset-0 -z-10 bg-navy-950/30 transition-opacity duration-base md:hidden',
          menuOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      <div
        className={cn('nav-capsule', inverted && 'on-navy')}
        data-tone={inverted ? 'dark' : 'light'}
        data-surface={menuOpen ? 'menu' : condensed ? 'glass' : 'none'}
      >
        <Link
          to="/"
          className="flex min-h-11 shrink-0 items-center rounded-pill"
          aria-label="SafeWalkMaps — home"
          onClick={() => setMenuOpen(false)}
        >
          <Logo
            variant={inverted ? 'mono-light' : 'brand'}
            className="gap-2 text-[0.9375rem]"
            markClassName="h-[1.85rem]"
          />
        </Link>

        <nav aria-label="Primary" className="ml-1 hidden md:block lg:ml-3">
          <ul
            ref={listRef}
            className="relative flex items-center"
            onPointerLeave={() => setPointedPath(null)}
            onBlur={() => setPointedPath(null)}
          >
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-y-0.5 left-0 rounded-pill duration-spring-snappy ease-spring',
                slides ? 'transition-[transform,width,opacity]' : 'transition-opacity',
                glider ? 'opacity-100' : 'opacity-0',
                inverted ? 'bg-white/13' : 'bg-navy-800/8',
              )}
              style={{
                width: gliderBox?.width ?? 0,
                transform: `translate3d(${gliderBox?.left ?? 0}px, 0, 0)`,
              }}
            />
            {primaryLinks.map((link) => (
              <li
                key={link.path}
                data-path={link.path}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'touch') setPointedPath(link.path);
                }}
                onFocus={() => setPointedPath(link.path)}
              >
                <Link
                  to={link.path}
                  aria-current={activePath === link.path ? 'page' : undefined}
                  className={cn(
                    'relative inline-flex h-10 items-center gap-1.5 rounded-pill px-3 text-body-sm font-medium transition-colors duration-base lg:px-3.5',
                    inverted
                      ? 'text-white/80 hover:text-white aria-[current]:text-white'
                      : 'text-ink-secondary hover:text-ink-primary aria-[current]:text-ink-primary',
                  )}
                >
                  {link === homeLink && (
                    <HomeIcon aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={2} />
                  )}
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <ButtonLink
            href="/#waitlist"
            variant={inverted ? 'accent' : 'primary'}
            size="sm"
            className={cn('hidden sm:inline-flex', menuOpen && 'sm:hidden')}
          >
            Join waitlist
          </ButtonLink>

          <MobileMenu open={menuOpen} onOpenChange={setMenuOpen} inverted={inverted} />
        </div>
      </div>
    </header>
  );
}
