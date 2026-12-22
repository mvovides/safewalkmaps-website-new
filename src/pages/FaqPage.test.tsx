import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FaqSection } from '@/components/sections/FaqSection';
import { faqGroups, faqItems } from '@/data/faq';
import { renderWithRouter } from '@/test/renderWithRouter';

import { FaqPage } from './FaqPage';

function renderPage(path = '/faq') {
  return renderWithRouter(<FaqPage />, { initialEntries: [path] });
}

/** Every question on the page, in the order it is shown. The group titles are not questions. */
function shownQuestions(container: HTMLElement): string[] {
  const faq = container.querySelector<HTMLElement>('#faq');
  if (!faq) throw new Error('the FAQ section is not on the page');
  return within(faq)
    .getAllByRole('heading')
    .map((heading) => heading.textContent?.trim() ?? '')
    .filter((text) => text.endsWith('?'));
}

function faqLd(): HTMLScriptElement | null {
  return document.head.querySelector<HTMLScriptElement>('script[data-faq-schema]');
}

describe('FaqPage', () => {
  it('renders exactly one h1', () => {
    renderPage();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('shows the accordion', () => {
    const { container } = renderPage();
    expect(container.querySelector('#faq')).toBeInTheDocument();
  });

  it('never skips a heading level', () => {
    const { container } = renderPage();
    const levels = Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((heading) =>
      Number(heading.tagName.slice(1)),
    );

    expect(levels.length).toBeGreaterThan(1);
    levels.forEach((level, index) => {
      const previous = levels[index - 1] ?? 0;
      expect(level, `heading ${index + 1} (h${level}) follows h${previous}`).toBeLessThanOrEqual(
        previous + 1,
      );
    });
  });

  it('injects FAQPage structured data while mounted', () => {
    renderPage();
    const script = faqLd();
    expect(script).not.toBeNull();
    const parsed = JSON.parse(script!.textContent ?? '{}');
    expect(parsed['@type']).toBe('FAQPage');
    expect(parsed.mainEntity[0]['@type']).toBe('Question');
  });

  it('describes every question the page shows, each with an answer', () => {
    // The structured data once sat hand-written in index.html and had drifted to
    // 8 questions against the 9 on the page. It is generated from the same data
    // now, and this holds the two together: if either side loses or gains a
    // question the other does not, the counts and the wording stop matching.
    const { container } = renderPage();
    const parsed = JSON.parse(faqLd()?.textContent ?? '{}');
    const shown = shownQuestions(container);

    expect(parsed.mainEntity).toHaveLength(faqItems.length);
    expect(parsed.mainEntity).toHaveLength(shown.length);
    parsed.mainEntity.forEach(
      (
        entity: { name: string; acceptedAnswer?: { '@type': string; text: string } },
        index: number,
      ) => {
        expect(entity.name, `question ${index + 1}`).toBe(shown[index]);
        expect(entity.acceptedAnswer?.['@type']).toBe('Answer');
        expect(entity.acceptedAnswer?.text.trim(), `answer ${index + 1}`).not.toBe('');
      },
    );
  });

  it('answers the question about safety outright, without a tap', () => {
    // The one answer nobody should miss: it may not be folded away.
    renderPage();
    const heading = screen.getByRole('heading', { name: /mean a route is safe/i });
    expect(within(heading).queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('No,').closest('p')).toHaveTextContent(
      'No, and we will not claim otherwise.',
    );
    expect(screen.getByText(/It is not a guarantee, not a prediction/)).toBeVisible();
  });

  it('puts every other question in a group, and links to each group', () => {
    const { container } = renderPage();
    const groups = faqGroups.map(({ id }) => id);
    faqItems.slice(1).forEach((item) => expect(groups, item.id).toContain(item.group));

    const links = within(
      screen.getByRole('navigation', { name: /questions on this page/i }),
    ).getAllByRole('link');
    expect(links).toHaveLength(faqGroups.length);
    links.forEach((link) =>
      expect(container.querySelector(link.getAttribute('href') ?? '')).toBeInTheDocument(),
    );
  });

  it('opens each question on its own, leaving the others as they were', () => {
    renderPage();
    const cost = screen.getByRole('button', { name: /will it cost anything/i });
    const night = screen.getByRole('button', { name: /does it work at night/i });
    expect(cost).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(cost);
    fireEvent.click(night);
    expect(cost).toHaveAttribute('aria-expanded', 'true');
    expect(night).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(cost);
    expect(cost).toHaveAttribute('aria-expanded', 'false');
    expect(night).toHaveAttribute('aria-expanded', 'true');
  });

  it('opens the question a link points at', () => {
    renderPage('/faq#cost');
    expect(screen.getByRole('button', { name: /will it cost anything/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByRole('button', { name: /does it work at night/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('injects the structured data once, however many pages have mounted before', () => {
    // A second copy would describe the same questions twice. Earlier tests in this
    // file have already mounted and unmounted the page, so a script that outlived
    // its page would be counted here.
    renderPage();
    expect(document.head.querySelectorAll('script[data-faq-schema]')).toHaveLength(1);
  });

  it('removes the structured data on unmount, so it never describes another page', () => {
    const { unmount } = renderPage();
    expect(faqLd()).not.toBeNull();
    unmount();
    expect(faqLd()).toBeNull();
  });
});

describe('FaqSection', () => {
  it('sits one level lower when it does not lead the page', () => {
    renderWithRouter(<FaqSection />);
    expect(
      screen.getByRole('heading', { level: 2, name: /questions worth asking/i }),
    ).toBeVisible();
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    // The question answered outright and the group titles, then the rest under them.
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1 + faqGroups.length);
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(faqItems.length - 1);
  });
});
