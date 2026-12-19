import { Link } from 'react-router-dom';

import { Logo } from '@/components/brand/Logo';
import { footerColumns } from '@/data/navigation';
import { siteConfig } from '@/lib/config';

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  const className = 'footer-link inline-flex min-h-11 items-center text-navy-200 hover:text-white';

  // A plain anchor for sections of the home page, so the browser does the scrolling.
  return href.includes('/#') ? (
    <a href={href} className={className}>
      {children}
    </a>
  ) : (
    <Link to={href} className={className}>
      {children}
    </Link>
  );
}

export function SiteFooter() {
  return (
    <footer
      data-nav-theme="dark"
      className="on-navy relative overflow-hidden bg-surface-navy pt-section text-white"
    >
      <div className="shell grid gap-x-10 gap-y-12 min-[1000px]:grid-cols-[minmax(0,2.2fr)_minmax(0,3fr)]">
        <div>
          <Logo variant="mono-light" className="text-[1.125rem]" markClassName="h-9" />
          <p className="mt-5 max-w-[20rem] text-navy-200">
            Walking directions that show you how each route compares, and why.
          </p>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="footer-link mt-3 inline-flex min-h-11 items-center font-semibold hover:text-green-300"
          >
            {siteConfig.contactEmail}
          </a>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-body font-bold text-white">{column.title}</h2>
              <ul className="mt-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <FooterLink href={link.href}>{link.label}</FooterLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="shell mt-12">
        <div className="flex flex-col gap-3 border-t border-line-inverse py-6 text-body-sm text-navy-200 sm:flex-row sm:justify-between sm:gap-12">
          <p className="max-w-[36rem]">
            Scores compare routes using available data. They are not a guarantee of safety. In an
            emergency, call your local emergency number.
          </p>
          <p className="shrink-0">© {new Date().getFullYear()} SafeWalkMaps</p>
        </div>
      </div>

      {/* The name once more, sunk into the ground. */}
      <p aria-hidden="true" className="footer-relief font-wordmark">
        SafeWalkMaps
      </p>
    </footer>
  );
}
