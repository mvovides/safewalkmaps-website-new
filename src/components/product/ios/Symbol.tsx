import type { ReactNode } from 'react';

/**
 * Glyphs for the iOS screens, each under the name of the SF Symbol it stands in for.
 *
 * Drawn for this site: Apple licenses SF Symbols for apps on its own platforms, not for
 * web pages. In SwiftUI the name goes straight into `Image(systemName:)`.
 */
const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const glyphs = {
  magnifyingglass: (
    <g {...line}>
      <circle cx="10.4" cy="10.4" r="6.6" />
      <path d="m15.4 15.4 5 5" />
    </g>
  ),
  checkmark: <path {...line} d="m5 12.8 4.6 5L19 6.4" />,
  minus: <path {...line} d="M5 12h14" />,
  'info.circle': (
    <g {...line} strokeWidth={2}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.4" />
      <path d="M12 7.6h.01" strokeWidth={2.7} />
    </g>
  ),
  location: (
    <path {...line} strokeWidth={2} d="M20 4 4.3 10.9c-.6.3-.6 1 .1 1l7.3.3.3 7.3c0 .7.8.7 1 .1Z" />
  ),
  'figure.walk': (
    <g {...line} strokeWidth={2.5}>
      <circle cx="13.3" cy="3.7" r="2.1" fill="currentColor" stroke="none" />
      <path d="M12.2 8.3 11 13.7l3.1 3.2 1 4.8M10.9 14.5l-1.2 3.6-2.9 3.6" />
      <path d="M12 8.5 8.7 10.2l-.9 3M12.7 8.7l1.9 2.7 2.8 1" strokeWidth={2.1} />
    </g>
  ),
  'house.fill': (
    <path
      fill="currentColor"
      d="M11.2 3.3a1.2 1.2 0 0 1 1.6 0l8.4 7.3c.7.6.3 1.7-.6 1.7h-1.2v6.5c0 .9-.7 1.6-1.6 1.6h-3.4v-5.2c0-.5-.4-.9-.9-.9h-3c-.5 0-.9.4-.9.9v5.2H6.2c-.9 0-1.6-.7-1.6-1.6v-6.5H3.4c-.9 0-1.3-1.1-.6-1.7Z"
    />
  ),
  'arrow.turn.up.left': (
    <path {...line} strokeWidth={2.6} d="M16 21v-8.5a4 4 0 0 0-4-4H5M9 4.5l-4 4 4 4" />
  ),
  'square.and.arrow.up': (
    <g {...line} strokeWidth={2}>
      <path d="M8.5 9.5H7a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7.5a2 2 0 0 0-2-2h-1.5" />
      <path d="M12 14.5V3.2M8.4 6.6 12 3l3.6 3.6" />
    </g>
  ),
  'exclamationmark.shield.fill': (
    <g>
      <path
        fill="currentColor"
        d="M12 2.6c2.1 1.6 4.8 2.4 7.8 2.6.4 0 .7.4.7.8v5.3c0 5-3 8.6-8 10.6a1.4 1.4 0 0 1-1 0c-5-2-8-5.6-8-10.6V6c0-.4.3-.8.7-.8 3-.2 5.7-1 7.8-2.6Z"
      />
      <path
        d="M12 7.6v5.2"
        stroke="var(--symbol-cut, #fff)"
        strokeWidth={2.3}
        strokeLinecap="round"
      />
      <circle cx="12" cy="16.4" r="1.35" fill="var(--symbol-cut, #fff)" />
    </g>
  ),
} satisfies Record<string, ReactNode>;

export type SymbolName = keyof typeof glyphs;

export type SymbolProps = {
  name: SymbolName;
  /** Point size, as in `.font(.system(size:))`. */
  size?: number;
  className?: string;
};

export function Symbol({ name, size = 17, className }: SymbolProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size * 1.18}
      height={size * 1.18}
      className={className}
      data-symbol={name}
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      {glyphs[name]}
    </svg>
  );
}
