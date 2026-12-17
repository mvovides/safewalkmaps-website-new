import { forwardRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { cn } from '@/lib/cn';

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'inverse';
type Size = 'sm' | 'md' | 'lg';

const base =
  'tappable relative inline-flex select-none items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-control font-semibold ' +
  'touch-manipulation active:scale-[0.97] motion-reduce:active:scale-100 ' +
  'disabled:pointer-events-none disabled:opacity-55';

const variants: Record<Variant, string> = {
  // Daylight and night versions of the same button: one gradient, one sweep of light.
  primary: 'btn-sweep btn-day text-white',
  accent: 'btn-sweep btn-night text-navy-900',
  secondary:
    'border border-line-strong bg-white text-navy-800 hover:border-navy-400 hover:bg-navy-50',
  ghost: 'text-ink-secondary hover:bg-surface-tertiary hover:text-navy-800',
  inverse:
    'border border-line-inverse-strong bg-white/8 text-white hover:border-white/50 hover:bg-white/14',
};

const sizes: Record<Size, string> = {
  sm: 'h-10 px-4 text-body-sm',
  md: 'h-12 px-5 text-body-sm',
  lg: 'h-14 px-7 text-body',
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

export type ButtonProps = CommonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', className, children, ...rest },
  ref,
) {
  return (
    <button ref={ref} className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </button>
  );
});

export type ButtonLinkProps = CommonProps & {
  href: string;
  /** Force an anchor tag — used for in-page hashes and external links. */
  external?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  'aria-label'?: string;
};

/**
 * Link-flavoured button.
 *
 * Internal paths route through react-router; hashes and external URLs stay as
 * plain anchors so in-page navigation and new tabs behave natively.
 */
export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(function ButtonLink(
  { href, external, variant = 'primary', size = 'md', className, children, onClick, ...rest },
  ref,
) {
  const classes = cn(base, variants[variant], sizes[size], className);
  const inner = <span className="relative inline-flex items-center gap-2">{children}</span>;

  const isExternal = external || /^https?:|^mailto:|^tel:/.test(href);
  const isHash = href.startsWith('#');

  if (isExternal || isHash) {
    return (
      <a
        ref={ref}
        href={href}
        className={classes}
        onClick={onClick}
        {...(isExternal && !href.startsWith('mailto:') && !href.startsWith('tel:')
          ? { target: '_blank', rel: 'noreferrer noopener' }
          : {})}
        {...rest}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link ref={ref} to={href} className={classes} onClick={onClick} {...rest}>
      {inner}
    </Link>
  );
});
