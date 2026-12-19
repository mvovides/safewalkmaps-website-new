import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { navLinks } from '@/data/navigation';
import { renderWithRouter } from '@/test/renderWithRouter';

import { SiteHeader } from './SiteHeader';

describe('SiteHeader', () => {
  it('renders every nav link as a real path', () => {
    renderWithRouter(<SiteHeader />);
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    for (const link of navLinks) {
      expect(within(nav).getByRole('link', { name: link.label })).toHaveAttribute(
        'href',
        link.path,
      );
    }
  });

  it('marks the current route as current', () => {
    renderWithRouter(<SiteHeader />, { initialEntries: ['/features'] });
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(nav).getByRole('link', { name: 'Features' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('treats an address with a trailing slash as the same page', () => {
    renderWithRouter(<SiteHeader />, { initialEntries: ['/features/'] });
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(nav).getByRole('link', { name: 'Features' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('opens the phone menu, and closes it with Escape or by tabbing out of it', () => {
    renderWithRouter(
      <>
        <SiteHeader />
        <button type="button">After</button>
      </>,
    );
    const trigger = screen.getByRole('button', { name: 'Open menu' });
    const menu = document.getElementById('mobile-menu') as HTMLElement;
    expect(menu).toHaveAttribute('inert');

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(menu).not.toHaveAttribute('inert');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();

    fireEvent.click(trigger);
    act(() => screen.getByRole('button', { name: 'After' }).focus());
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(menu).toHaveAttribute('inert');
  });

  it('marks nothing current on the home page', () => {
    renderWithRouter(<SiteHeader />);
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    for (const link of navLinks) {
      expect(within(nav).getByRole('link', { name: link.label })).not.toHaveAttribute(
        'aria-current',
      );
    }
  });

  it.each(['/', '/features'])(
    'points the waitlist button at the home page anchor from %s',
    (path) => {
      renderWithRouter(<SiteHeader />, { initialEntries: [path] });
      expect(screen.getAllByRole('link', { name: /join waitlist/i })[0]).toHaveAttribute(
        'href',
        '/#waitlist',
      );
    },
  );
});

/**
 * jsdom has no layout engine and does not load fonts, so these tests cannot say
 * how wide the glider really is. What they can pin down is the trigger: that
 * the header measures again once `document.fonts.ready` resolves, using whatever
 * the nav items measure at that moment. The real widths need a browser to check.
 */
describe('SiteHeader glider', () => {
  type Box = { left: number; width: number };

  /** Stands in for the layout engine: what each nav item "measures" right now. */
  function stubLayout(boxes: Record<string, Box>) {
    const reads: string[] = [];
    const boxOf = (element: HTMLElement) => {
      const path = element.dataset.path;
      if (path) reads.push(path);
      return path ? boxes[path] : undefined;
    };
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return boxOf(this)?.left ?? 0;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return boxOf(this)?.width ?? 0;
    });
    return { boxes, reads };
  }

  /** Installs a fake `document.fonts` whose `ready` the test resolves by hand. */
  function stubFonts() {
    let loaded!: () => void;
    const ready = new Promise<void>((resolve) => {
      loaded = resolve;
    });
    Object.defineProperty(document, 'fonts', { configurable: true, value: { ready } });
    return { load: () => act(async () => loaded()) };
  }

  const primary = () => screen.getByRole('navigation', { name: 'Primary' });

  /** Reads the box the glider is currently drawn at back out of its styles. */
  function drawnGlider(): Box {
    const glider = primary().querySelector<HTMLElement>('span[aria-hidden="true"]');
    const left = /translate3d\(([\d.]+)px, 0, 0\)/.exec(glider?.style.transform ?? '');
    if (!glider || !left) throw new Error('the glider has no box to read');
    return { left: Number(left[1]), width: parseFloat(glider.style.width) };
  }

  afterEach(() => {
    Reflect.deleteProperty(document, 'fonts');
  });

  it('measures the active item again once the web font has loaded', async () => {
    // First paint is in the fallback face, which is narrower. The web font then
    // widens this item and pushes it right.
    const { boxes } = stubLayout({ '/features': { left: 40, width: 110 } });
    const fonts = stubFonts();

    renderWithRouter(<SiteHeader />, { initialEntries: ['/features'] });
    expect(drawnGlider()).toEqual({ left: 40, width: 110 });

    boxes['/features'] = { left: 52, width: 120 };
    await fonts.load();

    expect(drawnGlider()).toEqual({ left: 52, width: 120 });
  });

  it('still renders and measures where the browser has no document.fonts', () => {
    stubLayout({ '/features': { left: 40, width: 110 } });
    Object.defineProperty(document, 'fonts', { configurable: true, value: undefined });

    expect(() => renderWithRouter(<SiteHeader />, { initialEntries: ['/features'] })).not.toThrow();
    expect(drawnGlider()).toEqual({ left: 40, width: 110 });
  });

  it('does not measure a route the visitor left while the font was loading', async () => {
    const { reads } = stubLayout({
      '/features': { left: 40, width: 110 },
      '/about': { left: 160, width: 70 },
    });
    const fonts = stubFonts();

    renderWithRouter(<SiteHeader />, { initialEntries: ['/features'] });
    const about = within(screen.getByRole('navigation', { name: 'Primary' })).getByRole('link', {
      name: 'About',
    });
    fireEvent.click(about);
    expect(about).toHaveAttribute('aria-current', 'page');
    reads.length = 0;

    await fonts.load();

    // The pending measurement for /features belongs to a closure the navigation
    // replaced. Only the current route's item should be read.
    expect(reads).toContain('/about');
    expect(reads).not.toContain('/features');
  });
  it('follows the pointer and the keyboard, and comes back to the current page', () => {
    stubLayout({ '/features': { left: 40, width: 110 }, '/about': { left: 160, width: 70 } });
    renderWithRouter(<SiteHeader />, { initialEntries: ['/features'] });
    const about = within(primary()).getByRole('link', { name: 'About' });

    fireEvent.pointerEnter(about.closest('li') as HTMLElement, { pointerType: 'mouse' });
    expect(drawnGlider()).toEqual({ left: 160, width: 70 });
    fireEvent.pointerLeave(about.closest('ul') as HTMLElement);
    expect(drawnGlider()).toEqual({ left: 40, width: 110 });

    act(() => about.focus());
    expect(drawnGlider()).toEqual({ left: 160, width: 70 });
    act(() => about.blur());
    expect(drawnGlider()).toEqual({ left: 40, width: 110 });
  });
});
