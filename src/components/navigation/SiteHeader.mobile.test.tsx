import { act, fireEvent, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithRouter } from '@/test/renderWithRouter';

import { SiteHeader } from './SiteHeader';

/** What the header is told is behind it; a test changes it, then re-renders. */
const surface = vi.hoisted(() => ({ overDark: false }));
vi.mock('@/hooks/useNavOverDark', () => ({ useNavOverDark: () => surface.overDark }));

/** How tall the page is, for the clamp against Safari's overscroll. jsdom has no layout. */
const PAGE_HEIGHT = 4000;

let scrollY = 0;
let frames: FrameRequestCallback[] = [];

beforeEach(() => {
  surface.overDark = false;
  scrollY = 0;
  frames = [];
  vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY);
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(PAGE_HEIGHT);
  // Held, not run: each test decides whether the first frame lands at all.
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    frames.push(callback);
    return frames.length;
  });
});

const capsule = () => document.querySelector<HTMLElement>('.nav-capsule');
const menu = () => document.getElementById('mobile-menu') as HTMLElement;

/** Moves the page to `y` and tells the header, as one scroll event. */
function scrollTo(y: number) {
  scrollY = y;
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
}

/** Runs the frame the header asked for when it mounted. */
function runFirstFrame() {
  act(() => frames.forEach((frame) => frame(0)));
}

describe('SiteHeader on a phone', () => {
  it('gives the capsule a surface once the page leaves the top', () => {
    renderWithRouter(<SiteHeader />);
    expect(capsule()).toHaveAttribute('data-surface', 'none');

    scrollTo(40);
    expect(capsule()).toHaveAttribute('data-surface', 'glass');
  });

  it('folds the capsule after a deliberate downward scroll', () => {
    renderWithRouter(<SiteHeader />);
    expect(capsule()).toHaveAttribute('data-mobile-state', 'expanded');

    scrollTo(72);
    expect(capsule()).toHaveAttribute('data-mobile-state', 'compact');
  });

  it('does not fold for a short scroll near the top', () => {
    renderWithRouter(<SiteHeader />);

    scrollTo(30);
    expect(capsule()).toHaveAttribute('data-mobile-state', 'expanded');
  });

  it('ignores upward jitter, and opens again on a deliberate upward scroll', () => {
    renderWithRouter(<SiteHeader />);

    scrollTo(400);
    scrollTo(394);
    expect(capsule()).toHaveAttribute('data-mobile-state', 'compact');

    scrollTo(380);
    expect(capsule()).toHaveAttribute('data-mobile-state', 'expanded');
  });

  it('starts counting again when the direction changes', () => {
    renderWithRouter(<SiteHeader />);
    scrollTo(400);
    scrollTo(380);
    expect(capsule()).toHaveAttribute('data-mobile-state', 'expanded');

    // 20px down is short of the distance it takes to fold, even though the
    // page has travelled further than that in total since it last folded.
    scrollTo(400);
    expect(capsule()).toHaveAttribute('data-mobile-state', 'expanded');
    scrollTo(420);
    expect(capsule()).toHaveAttribute('data-mobile-state', 'compact');
  });

  it('opens at the top of the page whichever way the reader is scrolling', () => {
    renderWithRouter(<SiteHeader />);
    scrollTo(400);

    scrollTo(8);
    expect(capsule()).toHaveAttribute('data-mobile-state', 'expanded');
  });

  it("stays folded through Safari's bounce at the end of the page", () => {
    renderWithRouter(<SiteHeader />);
    const end = PAGE_HEIGHT - window.innerHeight;
    scrollTo(end - 200);
    scrollTo(end);
    expect(capsule()).toHaveAttribute('data-mobile-state', 'compact');

    // The rubber band carries the page past its end and back again.
    scrollTo(end + 60);
    scrollTo(end + 20);
    scrollTo(end);
    expect(capsule()).toHaveAttribute('data-mobile-state', 'compact');
  });

  it('starts folded when the page was already scrolled before the header mounted', () => {
    scrollY = 900;
    renderWithRouter(<SiteHeader />);

    runFirstFrame();
    expect(capsule()).toHaveAttribute('data-mobile-state', 'compact');
    expect(capsule()).toHaveAttribute('data-surface', 'glass');
  });

  it('does not apply a stale folded start after the reader returned to the top', () => {
    scrollY = 72;
    renderWithRouter(<SiteHeader />);

    scrollTo(0);
    runFirstFrame();
    expect(capsule()).toHaveAttribute('data-mobile-state', 'expanded');
  });

  it('lets an upward scroll overrule the folded start', () => {
    scrollY = 72;
    renderWithRouter(<SiteHeader />);

    scrollTo(52);
    runFirstFrame();
    expect(capsule()).toHaveAttribute('data-mobile-state', 'expanded');
  });

  it('marks the capsule while the menu is open, so it folds away behind the card', () => {
    renderWithRouter(<SiteHeader />);
    expect(capsule()).toHaveAttribute('data-menu', 'closed');

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(capsule()).toHaveAttribute('data-menu', 'open');
    expect(menu()).toHaveAttribute('data-state', 'open');
  });

  it('keeps the tone the menu opened in while the page moves under it', () => {
    renderWithRouter(<SiteHeader />);
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(menu()).toHaveAttribute('data-tone', 'light');

    // A navy section slides under the header while the card is open.
    surface.overDark = true;
    scrollTo(400);
    expect(menu()).toHaveAttribute('data-tone', 'light');

    // Once it is shut, the header takes on the surface behind it again.
    fireEvent.click(screen.getByRole('button', { name: 'Close menu' }));
    expect(capsule()).toHaveAttribute('data-tone', 'dark');
    expect(menu()).toHaveAttribute('data-tone', 'dark');
  });

  it('opens the menu in the tone of the surface behind the header', () => {
    surface.overDark = true;
    renderWithRouter(<SiteHeader />);

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(menu()).toHaveAttribute('data-tone', 'dark');
  });

  it('closes the menu when the page changes', () => {
    renderWithRouter(<SiteHeader />, { initialEntries: ['/faq'] });
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));

    fireEvent.click(within(menu()).getByRole('link', { name: 'About' }));
    expect(capsule()).toHaveAttribute('data-menu', 'closed');
  });
});
