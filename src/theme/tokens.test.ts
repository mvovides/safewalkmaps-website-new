import { describe, expect, it } from 'vitest';

import { contrastRatio } from './color';
import { hexToChannels, kebab, tokensToCssVariables } from './cssVariables';
import { defaultTokens } from './tokens';

/** Values of the "After dark" direction chosen on 2026-12-18. */
const CHOSEN = {
  navy800: '#072B5F',
  green500: '#18B56C',
  inkSecondary: '#44597A',
  surfaceSecondary: '#EFF4FA',
  surfaceNavy: '#071C3B',
  lineStrong: 'rgb(8 32 63 / 0.28)',
  radiusLg: '1rem',
  shadowMd: 'none',
  displayXl: {
    size: 'clamp(2.5rem, 5.4vw, 4.875rem)',
    lineHeight: '1',
    letterSpacing: '-0.035em',
  },
  section: 'clamp(5rem, 11vh, 9.5rem)',
  durationBase: '320ms',
  easeOutExpo: 'cubic-bezier(0.16, 1, 0.3, 1)',
};

describe('hexToChannels', () => {
  it('converts six-digit hex to space-separated channels', () => {
    expect(hexToChannels('#062A5E')).toBe('6 42 94');
    expect(hexToChannels('#ffffff')).toBe('255 255 255');
  });

  it('expands three-digit hex', () => {
    expect(hexToChannels('#fff')).toBe('255 255 255');
  });

  it('throws on anything else', () => {
    expect(() => hexToChannels('rgb(1 2 3)')).toThrow(/hex/);
  });
});

describe('kebab', () => {
  it('turns camelCase into kebab-case', () => {
    expect(kebab('navySoft')).toBe('navy-soft');
    expect(kebab('phoneSm')).toBe('phone-sm');
    expect(kebab('base')).toBe('base');
  });
});

describe('defaultTokens', () => {
  it('pins the values chosen for the site', () => {
    expect(defaultTokens.colors.navy['800']).toBe(CHOSEN.navy800);
    expect(defaultTokens.colors.green['500']).toBe(CHOSEN.green500);
    expect(defaultTokens.colors.ink.secondary).toBe(CHOSEN.inkSecondary);
    expect(defaultTokens.colors.surface.secondary).toBe(CHOSEN.surfaceSecondary);
    expect(defaultTokens.colors.surface.navy).toBe(CHOSEN.surfaceNavy);
    expect(defaultTokens.colors.line.strong).toBe(CHOSEN.lineStrong);
    expect(defaultTokens.radius.lg).toBe(CHOSEN.radiusLg);
    expect(defaultTokens.shadows.md).toBe(CHOSEN.shadowMd);
    expect(defaultTokens.typography.scale['display-xl']).toEqual(CHOSEN.displayXl);
    expect(defaultTokens.spacing.section).toBe(CHOSEN.section);
    expect(defaultTokens.motion.duration.base).toBe(CHOSEN.durationBase);
    expect(defaultTokens.motion.ease.outExpo).toBe(CHOSEN.easeOutExpo);
    expect(defaultTokens.radius.control).toBe('999px');
    expect(defaultTokens.radius.card).toBe('1.75rem');
    expect(defaultTokens.typography.headingWeight).toBe(800);
    expect(defaultTokens.motion.revealScale).toBe(1.4);
  });

  it('keeps every ink readable at caption size on every light surface', () => {
    const { ink, surface } = defaultTokens.colors;
    for (const text of [ink.primary, ink.secondary, ink.tertiary]) {
      for (const behind of [surface.base, surface.secondary, surface.tertiary]) {
        expect(contrastRatio(text, behind)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('names the bundled families the way their packages register them', () => {
    expect(defaultTokens.typography.sans).toMatch(/^'Red Hat Text Variable', /);
    expect(defaultTokens.typography.display).toMatch(/^'Red Hat Display Variable', /);
  });
});

describe('tokensToCssVariables', () => {
  const vars = tokensToCssVariables(defaultTokens);

  it('emits channel triplets for alpha-capable families', () => {
    expect(vars['--color-navy-800']).toBe('7 43 95');
    expect(vars['--color-green-500']).toBe('24 181 108');
    expect(vars['--color-ink-primary']).toBe('8 32 63');
    expect(vars['--color-surface']).toBe('255 255 255');
    expect(vars['--color-surface-navy-soft']).toBe('13 42 82');
    expect(vars['--color-warning-ink']).toBe('181 71 8');
    expect(vars['--color-danger-soft']).toBe('254 243 242');
  });

  it('emits line colours verbatim because their alpha is part of the value', () => {
    expect(vars['--color-line']).toBe('rgb(8 32 63 / 0.14)');
    expect(vars['--color-line-inverse-strong']).toBe('rgb(255 255 255 / 0.28)');
  });

  it('emits typography, radius, shadow, spacing and motion variables', () => {
    expect(vars['--font-sans']).toContain("'Red Hat Text Variable'");
    expect(vars['--font-display']).toContain("'Red Hat Display Variable'");
    expect(vars['--heading-weight']).toBe('800');
    expect(vars['--text-display-xl']).toBe('clamp(2.5rem, 5.4vw, 4.875rem)');
    expect(vars['--leading-display-xl']).toBe('1');
    expect(vars['--tracking-display-xl']).toBe('-0.035em');
    expect(vars['--radius-2xl']).toBe('1.75rem');
    expect(vars['--radius-control']).toBe('999px');
    expect(vars['--shadow-phone-sm']).toBe('none');
    expect(vars['--shadow-green-lg']).toBe('none');
    expect(vars['--space-section-lg']).toBe('clamp(6.5rem, 15vh, 13rem)');
    expect(vars['--width-shell']).toBe('80rem');
    expect(vars['--duration-slower']).toBe('900ms');
    expect(vars['--ease-in-out-soft']).toBe('cubic-bezier(0.65, 0, 0.35, 1)');
    expect(vars['--reveal-scale']).toBe('1.4');
    expect(vars['--color-scheme']).toBe('light');
  });

  it('derives the legacy hex variables the SVG illustrations read', () => {
    expect(vars['--brand-navy']).toBe('#072b5f');
    expect(vars['--brand-navy-bright']).toBe('#0f3b7a');
    expect(vars['--brand-navy-deep']).toBe('#071c3b');
    expect(vars['--brand-navy-darkest']).toBe('#051529');
    expect(vars['--brand-green']).toBe('#18b56c');
    expect(vars['--brand-green-light']).toBe('#6fe8b0');
    expect(vars['--brand-green-mid']).toBe('#35dd93');
    expect(vars['--brand-green-muted']).toBe('#0e8450');
    expect(vars['--brand-green-ink']).toBe('#0b7746');
    expect(vars['--surface']).toBe('#ffffff');
    expect(vars['--surface-navy']).toBe('#071c3b');
    expect(vars['--text-tertiary']).toBe('#536786');
    expect(vars['--border']).toBe('rgb(8 32 63 / 0.14)');
    expect(vars['--danger']).toBe('#d92d20');
    expect(vars['--warning']).toBe('#f79009');
  });

  it('falls back to the body family when no display family is set', () => {
    const plain = {
      ...defaultTokens,
      typography: { ...defaultTokens.typography, display: null },
    };
    expect(tokensToCssVariables(plain)['--font-display']).toBe('var(--font-sans)');
  });

  it('emits a display family verbatim when one is set', () => {
    const withDisplay = {
      ...defaultTokens,
      typography: { ...defaultTokens.typography, display: "'Manrope', sans-serif" },
    };
    expect(tokensToCssVariables(withDisplay)['--font-display']).toBe("'Manrope', sans-serif");
  });
});
