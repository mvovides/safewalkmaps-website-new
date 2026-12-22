import { fireEvent, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { primaryLinks } from '@/data/navigation';
import { renderWithRouter } from '@/test/renderWithRouter';

import { MobileMenu } from './MobileMenu';

function renderMenu(path: string) {
  return renderWithRouter(<MobileMenu open onOpenChange={() => {}} />, {
    initialEntries: [path],
  });
}

/** The menu as the header uses it: it opens and shuts itself. */
function ToggledMenu() {
  const [open, setOpen] = useState(false);
  return <MobileMenu open={open} onOpenChange={setOpen} />;
}

function renderToggledMenu() {
  renderWithRouter(
    <>
      <ToggledMenu />
      <button type="button">Outside</button>
    </>,
  );
  const trigger = screen.getByRole('button', { name: 'Open menu' });
  return { trigger, open: () => fireEvent.click(trigger) };
}

const mobileNav = () => screen.getByRole('navigation', { name: 'Mobile' });

describe('MobileMenu', () => {
  it('links every nav item to its real path', () => {
    renderMenu('/');
    for (const link of primaryLinks) {
      expect(within(mobileNav()).getByRole('link', { name: link.label })).toHaveAttribute(
        'href',
        link.path,
      );
    }
  });

  it('leads with Home, a link to the landing page', () => {
    renderMenu('/faq');
    const [home] = within(mobileNav()).getAllByRole('link');
    expect(home).toHaveAccessibleName('Home');
    expect(home).toHaveAttribute('href', '/');
  });

  it('gives every link an icon, and a hint that describes it without being part of its name', () => {
    renderMenu('/');
    for (const link of primaryLinks) {
      const item = within(mobileNav()).getByRole('link', { name: link.label });
      expect(item.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
      expect(item).toHaveAccessibleDescription(link.hint);
    }
  });

  it('heads the card with the logo without listing it as another link', () => {
    renderMenu('/');
    const logo = mobileNav().querySelector('.mobile-menu__logo');
    expect(logo).toHaveAttribute('aria-hidden', 'true');
    expect(logo).toHaveAttribute('tabindex', '-1');
    expect(within(mobileNav()).getAllByRole('link')).toHaveLength(primaryLinks.length + 1);
  });

  it.each(['/', '/features'])(
    'points the waitlist button at the home page anchor from %s',
    (path) => {
      renderMenu(path);
      expect(screen.getByRole('link', { name: /join the ios waitlist/i })).toHaveAttribute(
        'href',
        '/#waitlist',
      );
    },
  );

  it('marks the current route as current, as the desktop navigation does', () => {
    // On a phone this menu is the only navigation, so it is the only place a
    // screen reader can learn which page it is on.
    renderMenu('/features');
    expect(within(mobileNav()).getByRole('link', { name: 'Features' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it.each(primaryLinks.map((link) => link.path))(
    'marks only %s current on its own page',
    (path) => {
      renderMenu(path);
      const current = within(mobileNav())
        .getAllByRole('link')
        .filter((link) => link.getAttribute('aria-current') === 'page');
      expect(current.map((link) => link.getAttribute('href'))).toEqual([path]);
    },
  );

  it('keeps its links out of reach while shut, and focuses the first one on opening', () => {
    const { open } = renderToggledMenu();
    expect(document.getElementById('mobile-menu')).toHaveAttribute('inert');

    open();
    expect(document.getElementById('mobile-menu')).not.toHaveAttribute('inert');
    expect(within(mobileNav()).getByRole('link', { name: 'Home' })).toHaveFocus();
  });

  it('moves focus into the menu without scrolling the page', () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    const { open } = renderToggledMenu();

    open();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('closes when a link is chosen', () => {
    const { trigger, open } = renderToggledMenu();
    open();

    fireEvent.click(within(mobileNav()).getByRole('link', { name: 'Safety score' }));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes when its logo is tapped', () => {
    const { trigger, open } = renderToggledMenu();
    open();

    fireEvent.click(mobileNav().querySelector('.mobile-menu__logo') as HTMLElement);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes on a press outside it, and stays open for one inside it', () => {
    const { trigger, open } = renderToggledMenu();
    open();

    fireEvent.pointerDown(within(mobileNav()).getByText('What goes into a score'));
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Outside' }));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes on Escape and gives focus back to its button', () => {
    const { trigger, open } = renderToggledMenu();
    open();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('opens and shuts from its own button without the press counting as outside', () => {
    const { trigger, open } = renderToggledMenu();
    open();

    fireEvent.pointerDown(trigger);
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAccessibleName('Open menu');
  });

  it('leaves the page free to scroll while it is open', () => {
    const { open } = renderToggledMenu();
    open();
    expect(document.body.style.overflow).toBe('');
  });
});
