import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithRouter } from '@/test/renderWithRouter';

import { ClosingSection } from './ClosingSection';
import { HeroSection } from './hero/HeroSection';

function waitlistLink() {
  return screen.getAllByRole('link').find((a) => /waitlist/i.test(a.textContent ?? ''));
}

// Both ends matter. A bare `#waitlist` is wrong anywhere but the home page, but
// `/` is the case a "bare on home, absolute elsewhere" shortcut would change, so
// it is not enough to check a sub-page.
const WHERE_THE_LINK_RENDERS = ['/', '/features'];

describe('waitlist cross-links', () => {
  it.each(WHERE_THE_LINK_RENDERS)(
    'points the closing call to action at the home page waitlist from %s',
    (path) => {
      renderWithRouter(<ClosingSection />, { initialEntries: [path] });
      expect(waitlistLink()).toHaveAttribute('href', '/#waitlist');
    },
  );

  it.each(WHERE_THE_LINK_RENDERS)(
    'points the hero call to action at the home page waitlist from %s',
    (path) => {
      renderWithRouter(<HeroSection />, { initialEntries: [path] });
      expect(waitlistLink()).toHaveAttribute('href', '/#waitlist');
    },
  );

  it('offers a page to go on to beside the waitlist, only when it is given one', () => {
    const { unmount } = renderWithRouter(<ClosingSection />);
    expect(screen.getAllByRole('link')).toHaveLength(1);
    unmount();

    renderWithRouter(<ClosingSection next={{ label: 'See the features', href: '/features' }} />);
    expect(screen.getByRole('link', { name: 'See the features' })).toHaveAttribute(
      'href',
      '/features',
    );
    expect(waitlistLink()).toHaveAttribute('href', '/#waitlist');
  });

  it('asks for one thing in the hero: the waitlist', () => {
    renderWithRouter(<HeroSection />);
    const hero = screen.getByRole('region', { name: /the safer route/i });
    const links = within(hero).getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveTextContent('Join the iOS waitlist');
  });
});
