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
  xmark: <path {...line} d="m5.5 5.5 13 13m0-13-13 13" />,
  'chevron.up': <path {...line} d="m5 15 7-7 7 7" />,
  'chevron.down': <path {...line} d="m5 9 7 7 7-7" />,
  'chevron.left': <path {...line} d="m15 4.5-7.5 7.5 7.5 7.5" />,
  'chevron.right': <path {...line} d="m9 4.5 7.5 7.5L9 19.5" />,
  checkmark: <path {...line} d="m5 12.8 4.6 5L19 6.4" />,
  minus: <path {...line} d="M5 12h14" />,
  'info.circle': (
    <g {...line} strokeWidth={2}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.4" />
      <path d="M12 7.6h.01" strokeWidth={2.7} />
    </g>
  ),
  'location.fill': (
    <path
      fill="currentColor"
      d="M20.6 3.2 3.4 10.7c-1 .5-.9 1.7.2 1.8l7.6.3.3 7.7c.1 1.1 1.3 1.2 1.7.2l7.5-17.1c.2-.5-.1-.7-.1-.4Z"
    />
  ),
  location: (
    <path {...line} strokeWidth={2} d="M20 4 4.3 10.9c-.6.3-.6 1 .1 1l7.3.3.3 7.3c0 .7.8.7 1 .1Z" />
  ),
  'square.2.layers.3d': (
    <g {...line} strokeWidth={2}>
      <path d="m12 4 8.6 4.6L12 13.2 3.4 8.6Z" />
      <path d="m4.2 13.2 7.8 4.2 7.8-4.2" />
    </g>
  ),
  'moon.fill': (
    <path
      fill="currentColor"
      d="M20.3 14.6A8.9 8.9 0 0 1 9.4 3.7a.6.6 0 0 0-.8-.7 9.6 9.6 0 1 0 12.4 12.4.6.6 0 0 0-.7-.8Z"
    />
  ),
  'sun.max.fill': (
    <g {...line} strokeWidth={2.1}>
      <circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none" />
      <path d="M12 2.6v2M12 19.4v2M2.6 12h2M19.4 12h2M5.4 5.4l1.4 1.4M17.2 17.2l1.4 1.4M5.4 18.6l1.4-1.4M17.2 6.8l1.4-1.4" />
    </g>
  ),
  'figure.walk': (
    <g {...line} strokeWidth={2.5}>
      <circle cx="13.3" cy="3.7" r="2.1" fill="currentColor" stroke="none" />
      <path d="M12.2 8.3 11 13.7l3.1 3.2 1 4.8M10.9 14.5l-1.2 3.6-2.9 3.6" />
      <path d="M12 8.5 8.7 10.2l-.9 3M12.7 8.7l1.9 2.7 2.8 1" strokeWidth={2.1} />
    </g>
  ),
  'lightbulb.fill': (
    <g fill="currentColor">
      <path d="M12 2.5a6.7 6.7 0 0 0-3.9 12.1c.6.5.9 1 1 1.7h5.8c.1-.7.4-1.2 1-1.7A6.7 6.7 0 0 0 12 2.5Z" />
      <path d="M9.2 17.7h5.6v1.1a2.8 2.8 0 0 1-5.6 0Z" />
    </g>
  ),
  'person.2.fill': (
    <g fill="currentColor">
      <circle cx="8.8" cy="8" r="3.5" />
      <path d="M2.3 18.5c0-3.3 2.9-5.6 6.5-5.6s6.5 2.3 6.5 5.6c0 .7-.5 1.1-1.2 1.1H3.5c-.7 0-1.2-.4-1.2-1.1Z" />
      <circle cx="16.7" cy="8.7" r="2.8" />
      <path d="M16.9 19.6h3.7c.7 0 1.2-.4 1.2-1.1 0-2.7-2.3-4.7-5.1-4.7-.7 0-1.4.1-2 .3 1.5 1.2 2.4 2.8 2.4 4.7 0 .3 0 .6-.2.8Z" />
    </g>
  ),
  'shield.lefthalf.filled': (
    <g>
      <path
        {...line}
        strokeWidth={2}
        d="M12 3c2 1.5 4.5 2.3 7.3 2.5v5.7c0 4.6-2.8 7.9-7.3 9.8-4.5-1.9-7.3-5.2-7.3-9.8V5.5C7.5 5.3 10 4.5 12 3Z"
      />
      <path fill="currentColor" d="M12 3c-2 1.5-4.5 2.3-7.3 2.5v5.7c0 4.6 2.8 7.9 7.3 9.8Z" />
    </g>
  ),
  'bubble.left.fill': (
    <path
      fill="currentColor"
      d="M12 3.6c-5.2 0-9.3 3.3-9.3 7.5 0 2.4 1.3 4.5 3.4 5.9l-.9 3c-.2.6.4 1 .9.7l3.8-2.2c.7.1 1.4.2 2.1.2 5.2 0 9.3-3.4 9.3-7.6S17.2 3.6 12 3.6Z"
    />
  ),
  clock: (
    <g {...line} strokeWidth={2}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6.8V12l3.4 2.3" />
    </g>
  ),
  'house.fill': (
    <path
      fill="currentColor"
      d="M11.2 3.3a1.2 1.2 0 0 1 1.6 0l8.4 7.3c.7.6.3 1.7-.6 1.7h-1.2v6.5c0 .9-.7 1.6-1.6 1.6h-3.4v-5.2c0-.5-.4-.9-.9-.9h-3c-.5 0-.9.4-.9.9v5.2H6.2c-.9 0-1.6-.7-1.6-1.6v-6.5H3.4c-.9 0-1.3-1.1-.6-1.7Z"
    />
  ),
  'location.north.fill': (
    <path
      fill="currentColor"
      d="M12 2.5 19 20c.3.8-.5 1.5-1.2 1.1L12 17.8l-5.8 3.3c-.7.4-1.5-.3-1.2-1.1Z"
    />
  ),
  'mic.fill': (
    <g {...line} strokeWidth={2}>
      <rect x="8.7" y="2.8" width="6.6" height="11.4" rx="3.3" fill="currentColor" stroke="none" />
      <path d="M5.6 11.3a6.4 6.4 0 0 0 12.8 0M12 17.8v3.2M8.9 21h6.2" />
    </g>
  ),
  'exclamationmark.circle.fill': (
    <g>
      <circle cx="12" cy="12" r="9.6" fill="currentColor" />
      <path
        d="M12 6.9v6"
        stroke="var(--symbol-cut, #fff)"
        strokeWidth={2.3}
        strokeLinecap="round"
      />
      <circle cx="12" cy="16.6" r="1.4" fill="var(--symbol-cut, #fff)" />
    </g>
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
  'arrow.up.arrow.down': (
    <path {...line} strokeWidth={2.1} d="M8 20V4.5M4 8.4l4-4 4 4M16 4v15.5M12 15.6l4 4 4-4" />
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
