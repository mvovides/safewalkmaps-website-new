/**
 * The SafeWalkMaps design tokens, as data.
 *
 * `defaultTokens` holds the site's values: the "After dark" direction chosen on
 * 2026-12-18. The Tailwind config imports
 * this file and emits the values as CSS custom properties, so this module must
 * stay free of DOM types and `import.meta` (it is type-checked under
 * tsconfig.node.json too).
 */

export const NAVY_STEPS = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950',
] as const;
export const GREEN_STEPS = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
] as const;
export const TYPE_STEPS = [
  'display-2xl',
  'display-xl',
  'display-lg',
  'display-md',
  'display-sm',
  'body-xl',
  'body-lg',
  'body',
  'body-sm',
  'caption',
  'label',
] as const;
export const RADIUS_KEYS = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
  'phone',
  'pill',
  'control',
  'card',
] as const;
export const SHADOW_KEYS = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  'phone',
  'phoneSm',
  'green',
  'greenLg',
  'inset',
] as const;

export type NavyStep = (typeof NAVY_STEPS)[number];
export type GreenStep = (typeof GREEN_STEPS)[number];
export type TypeStep = (typeof TYPE_STEPS)[number];
export type RadiusKey = (typeof RADIUS_KEYS)[number];
export type ShadowKey = (typeof SHADOW_KEYS)[number];

/**
 * Stacks for the families the site bundles through @fontsource. Each package
 * registers its family with a " Variable" suffix — "Red Hat Text Variable", not
 * "Red Hat Text" — and a stack that leaves it out silently falls through to the
 * system font.
 */
export const FONT_STACKS = {
  redHatText: "'Red Hat Text Variable', 'Red Hat Text', system-ui, -apple-system, sans-serif",
  redHatDisplay:
    "'Red Hat Display Variable', 'Red Hat Display', system-ui, -apple-system, sans-serif",
} as const;

export type TypeStyle = { size: string; lineHeight: string; letterSpacing: string };
export type HeadingWeight = 500 | 600 | 700 | 800;

export type ThemeTokens = {
  colors: {
    scheme: 'light' | 'dark';
    navy: Record<NavyStep, string>;
    green: Record<GreenStep, string>;
    ink: { primary: string; secondary: string; tertiary: string; inverse: string };
    surface: { base: string; secondary: string; tertiary: string; navy: string; navySoft: string };
    /** Full `rgb(r g b / a)` strings: the alpha is part of the value. */
    line: { base: string; strong: string; inverse: string; inverseStrong: string };
    danger: { base: string; soft: string };
    warning: { base: string; ink: string; soft: string };
  };
  typography: {
    sans: string;
    /** Heading family; null means "same as sans". */
    display: string | null;
    mono: string;
    headingWeight: HeadingWeight;
    scale: Record<TypeStep, TypeStyle>;
  };
  radius: Record<RadiusKey, string>;
  shadows: Record<ShadowKey, string>;
  spacing: {
    section: string;
    sectionLg: string;
    gutter: string;
    shell: string;
    shellWide: string;
    prose: string;
    proseLg: string;
  };
  motion: {
    duration: { fast: string; base: string; slow: string; slower: string };
    ease: { outExpo: string; outQuint: string; inOutSoft: string; outBack: string };
    /** Multiplies the distance a scroll reveal travels. 1 = today, 0 = none. */
    revealScale: number;
  };
};

/*
 * Daylight for reading, night for the moments that matter. The navy runs from a
 * pale morning blue to the ground the opening ends on (900); the green is the
 * route's, with a brighter step (400) for dark ground. The logo does not follow
 * the palette: ShieldMark and the wordmark keep the supplied artwork's colours.
 */
export const defaultTokens: ThemeTokens = {
  colors: {
    scheme: 'light',
    navy: {
      '50': '#F3F7FB',
      '100': '#E7EEF7',
      '200': '#D3E0F0',
      '300': '#A3BCE0',
      '400': '#5E86C2', // the fastest route
      '500': '#4470B3',
      '600': '#2A5596',
      '700': '#0F3B7A',
      '800': '#072B5F', // buttons, focus ring
      '900': '#071C3B', // the night ground
      '950': '#051529',
    },
    green: {
      '50': '#E9F8F0',
      '100': '#D0F1E0',
      '200': '#A6E6C6',
      '300': '#6FE8B0', // green text on the night ground
      '400': '#35DD93', // the safer route and buttons at night
      '500': '#18B56C', // the safer route by day: graphics only on white
      '600': '#109A5B',
      '700': '#0E8450',
      '800': '#0B7746', // green text on white
      '900': '#084E2F',
    },
    ink: { primary: '#08203F', secondary: '#44597A', tertiary: '#536786', inverse: '#FFFFFF' },
    surface: {
      base: '#FFFFFF',
      secondary: '#EFF4FA',
      tertiary: '#E6EDF6',
      navy: '#071C3B',
      navySoft: '#0D2A52',
    },
    line: {
      base: 'rgb(8 32 63 / 0.14)',
      strong: 'rgb(8 32 63 / 0.28)',
      inverse: 'rgb(255 255 255 / 0.15)',
      inverseStrong: 'rgb(255 255 255 / 0.28)',
    },
    danger: { base: '#D92D20', soft: '#FEF3F2' },
    warning: { base: '#F79009', ink: '#B54708', soft: '#FFFAEB' },
  },
  typography: {
    sans: FONT_STACKS.redHatText,
    display: FONT_STACKS.redHatDisplay,
    mono: "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, monospace",
    headingWeight: 800,
    scale: {
      'display-2xl': {
        size: 'clamp(2.75rem, 7vw, 6rem)',
        lineHeight: '0.98',
        letterSpacing: '-0.035em',
      },
      'display-xl': {
        size: 'clamp(2.5rem, 5.4vw, 4.875rem)',
        lineHeight: '1',
        letterSpacing: '-0.035em',
      },
      'display-lg': {
        size: 'clamp(2rem, 4.2vw, 3.5rem)',
        lineHeight: '1.05',
        letterSpacing: '-0.035em',
      },
      'display-md': {
        size: 'clamp(1.75rem, 3.2vw, 2.625rem)',
        lineHeight: '1.1',
        letterSpacing: '-0.03em',
      },
      'display-sm': {
        size: 'clamp(1.375rem, 2.1vw, 1.75rem)',
        lineHeight: '1.2',
        letterSpacing: '-0.02em',
      },
      'body-xl': {
        size: 'clamp(1.125rem, 1.4vw, 1.3125rem)',
        lineHeight: '1.5',
        letterSpacing: '-0.005em',
      },
      'body-lg': {
        size: 'clamp(1.0625rem, 1.3vw, 1.1875rem)',
        lineHeight: '1.55',
        letterSpacing: '0',
      },
      body: { size: '1.0625rem', lineHeight: '1.6', letterSpacing: '0' },
      'body-sm': { size: '0.9375rem', lineHeight: '1.55', letterSpacing: '0' },
      caption: { size: '0.8125rem', lineHeight: '1.5', letterSpacing: '0' },
      label: { size: '0.75rem', lineHeight: '1.4', letterSpacing: '0' },
    },
  },
  radius: {
    xs: '0.375rem',
    sm: '0.5rem',
    md: '0.75rem',
    lg: '1rem',
    xl: '1.25rem',
    '2xl': '1.75rem',
    '3xl': '2.25rem',
    phone: '2.875rem',
    pill: '999px',
    control: '999px',
    card: '1.75rem',
  },
  // Flat: depth comes from the ground changing colour, not from elevation.
  shadows: {
    xs: 'none',
    sm: 'none',
    md: 'none',
    lg: 'none',
    xl: 'none',
    phone: 'none',
    phoneSm: 'none',
    green: 'none',
    greenLg: 'none',
    inset: 'none',
  },
  spacing: {
    section: 'clamp(5rem, 11vh, 9.5rem)',
    sectionLg: 'clamp(6.5rem, 15vh, 13rem)',
    gutter: 'clamp(1.25rem, 4vw, 2.5rem)',
    shell: '80rem', // 1280px content column
    shellWide: '90rem', // 1440px for full-bleed visuals
    prose: '38rem',
    proseLg: '44rem',
  },
  motion: {
    // The "expressive" intensity: longer transitions, reveals that travel further.
    duration: { fast: '180ms', base: '320ms', slow: '560ms', slower: '900ms' },
    ease: {
      outExpo: 'cubic-bezier(0.16, 1, 0.3, 1)',
      outQuint: 'cubic-bezier(0.22, 1, 0.36, 1)',
      inOutSoft: 'cubic-bezier(0.65, 0, 0.35, 1)',
      outBack: 'cubic-bezier(0.34, 1.4, 0.64, 1)',
    },
    revealScale: 1.4,
  },
};
