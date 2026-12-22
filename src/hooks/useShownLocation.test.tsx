import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Route, Routes, useNavigate } from 'react-router-dom';

import { SiteLayout } from '@/components/layout/SiteLayout';
import { emulateReducedMotion } from '@/test/reducedMotion';
import { renderWithRouter } from '@/test/renderWithRouter';

import { useShownLocation } from './useShownLocation';

/** Page code that "arrives" only when the test says so. */
function controlPreload() {
  const waiting: { pathname: string; arrive: () => void }[] = [];
  const preload = vi.fn(
    (pathname: string) =>
      new Promise<void>((resolve) => waiting.push({ pathname, arrive: resolve })),
  );
  return {
    preload,
    arrive: (pathname: string) =>
      act(async () => {
        for (const item of waiting) if (item.pathname === pathname) item.arrive();
      }),
  };
}

function Site({ preload }: { preload: (pathname: string) => Promise<unknown> }) {
  const shown = useShownLocation(preload);
  const navigate = useNavigate();
  return (
    <SiteLayout location={shown}>
      <button type="button" onClick={() => navigate(-1)}>
        back
      </button>
      <Routes location={shown}>
        <Route path="/" element={<p>home page</p>} />
        <Route path="/features" element={<p>features page</p>} />
        <Route
          path="/about"
          element={
            <section id="contact">
              <p>about page</p>
            </section>
          }
        />
      </Routes>
    </SiteLayout>
  );
}

const follow = (name: string) =>
  fireEvent.click(
    within(screen.getByRole('navigation', { name: 'Primary' })).getByRole('link', { name }),
  );

/** Installs a view transition whose DOM update the test runs by hand. */
function stubViewTransitions() {
  const updates: (() => void)[] = [];
  const start = vi.fn((update: () => void) => {
    updates.push(update);
    return { ready: Promise.resolve(), finished: Promise.resolve() };
  });
  Object.defineProperty(document, 'startViewTransition', { configurable: true, value: start });
  return { start, runUpdates: () => act(() => updates.splice(0).forEach((update) => update())) };
}

describe('useShownLocation', () => {
  let control: ReturnType<typeof controlPreload>;

  beforeEach(() => {
    control = controlPreload();
  });

  afterEach(() => {
    Reflect.deleteProperty(document, 'startViewTransition');
    vi.restoreAllMocks();
  });

  it('keeps the page up until the next one has loaded, and marks the pressed link at once', async () => {
    renderWithRouter(<Site preload={control.preload} />);
    follow('Features');

    expect(screen.getByText('home page')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Features' })[0]).toHaveAttribute(
      'aria-current',
      'page',
    );

    await control.arrive('/features');
    expect(screen.getByText('features page')).toBeInTheDocument();
    expect(screen.queryByText('home page')).not.toBeInTheDocument();
  });

  it('changes the page and its scroll position inside the view transition', async () => {
    const { start, runUpdates } = stubViewTransitions();
    const scrollTo = vi.spyOn(window, 'scrollTo');
    renderWithRouter(<Site preload={control.preload} />);
    scrollTo.mockClear();

    follow('Features');
    await control.arrive('/features');
    expect(start).toHaveBeenCalledTimes(1);
    expect(scrollTo).not.toHaveBeenCalled();
    expect(screen.getByText('home page')).toBeInTheDocument();

    runUpdates();
    expect(screen.getByText('features page')).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' });
  });

  it('arrives at a #section on another page without gliding down to it', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView');
    renderWithRouter(<Site preload={control.preload} />);

    fireEvent.click(within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Contact' }));
    await control.arrive('/about');

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(document.getElementById('contact'));
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' });
  });

  it('shows the last page asked for when links are followed quickly', async () => {
    renderWithRouter(<Site preload={control.preload} />);
    follow('Features');
    follow('About');

    await control.arrive('/features');
    expect(screen.getByText('home page')).toBeInTheDocument();
    await control.arrive('/about');
    expect(screen.getByText('about page')).toBeInTheDocument();
  });

  it('goes back at once, with no transition', async () => {
    const { start, runUpdates } = stubViewTransitions();
    renderWithRouter(<Site preload={control.preload} />);
    follow('Features');
    await control.arrive('/features');
    runUpdates();

    fireEvent.click(screen.getByRole('button', { name: 'back' }));
    expect(screen.getByText('home page')).toBeInTheDocument();
    expect(start).toHaveBeenCalledTimes(1);
  });

  it('drops a transition that Back overtakes', async () => {
    const { runUpdates } = stubViewTransitions();
    renderWithRouter(<Site preload={control.preload} />);
    follow('Features');
    await control.arrive('/features');

    fireEvent.click(screen.getByRole('button', { name: 'back' }));
    runUpdates();
    expect(screen.getByText('home page')).toBeInTheDocument();
  });

  it('swaps without a transition for a reader who prefers reduced motion', async () => {
    const { start } = stubViewTransitions();
    emulateReducedMotion();
    renderWithRouter(<Site preload={control.preload} />);
    follow('Features');
    await control.arrive('/features');

    expect(screen.getByText('features page')).toBeInTheDocument();
    expect(start).not.toHaveBeenCalled();
  });
});
